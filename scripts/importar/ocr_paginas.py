"""
OCR de las páginas del libro (coro o acordes) a JSON estructurado.

Para cada página:
  1. Separa por color: rojo = acordes, verde = notas de melodía (se ignoran),
     oscuro = letra.
  2. Detecta pentagramas (5 líneas horizontales largas) y enmascara el
     sistema completo (acordes de arriba, notas, letra silabeada y notas
     verdes de abajo). Las partituras se omiten en esta carga.
  3. OCR (Tesseract, español) de la letra y de los acordes por separado,
     con coordenadas de cada palabra.
  4. Agrupa palabras en segmentos de línea; un hueco horizontal grande
     separa columnas.

Salida: <salida>/<libro>/pNNN.json  con  {pagina, ancho, alto, lineas:[...], acordes:[...], pentagramas:[...]}

Uso:
  python -I scripts/importar/ocr_paginas.py <carpeta_png> <carpeta_salida> [--con-acordes]

Requiere TESSDATA_PREFIX apuntando a una carpeta con spa.traineddata.
"""

import json
import os
import sys
from concurrent.futures import ThreadPoolExecutor

import numpy as np
import pytesseract
from PIL import Image

pytesseract.pytesseract.tesseract_cmd = r"C:\Program Files\Tesseract-OCR\tesseract.exe"


# ---------------------------------------------------------------------------
# Color
# ---------------------------------------------------------------------------

def capas_color(rgb):
    r, g, b = (rgb[..., i].astype(int) for i in range(3))
    rojo = (r > 150) & (g < 110) & (b < 110) & (r - g > 70)
    verde = (g > 90) & (r < 120) & (b < 120) & (g - r > 40)
    oscuro = (r < 140) & (g < 140) & (b < 140) & ~rojo & ~verde
    return rojo, verde, oscuro


def a_imagen(mascara):
    """Máscara booleana -> imagen blanco/negro para OCR (texto negro)."""
    return Image.fromarray(np.where(mascara, 0, 255).astype(np.uint8))


# ---------------------------------------------------------------------------
# Pentagramas
# ---------------------------------------------------------------------------

def detectar_pentagramas(gris):
    """Devuelve sistemas [(y_top, y_bottom, x0, x1, separacion)].
    Usa un umbral claro: en el libro de coro las líneas del pentagrama son grises."""
    oscuro = gris < 200
    alto, ancho = oscuro.shape
    filas = []
    for y in range(alto):
        fila = oscuro[y]
        if fila.sum() < ancho * 0.25:
            continue
        # tramo continuo más largo
        d = np.diff(np.concatenate([[0], fila.astype(np.int8), [0]]))
        ini, fin = np.where(d == 1)[0], np.where(d == -1)[0]
        largo = (fin - ini).max() if len(ini) else 0
        if largo > ancho * 0.25:
            k = int(np.argmax(fin - ini))
            filas.append((y, ini[k], fin[k]))
    # fusiona filas contiguas (una línea de pentagrama mide varios px)
    lineas = []
    for y, x0, x1 in filas:
        if lineas and y - lineas[-1][1] <= 2:
            lineas[-1][1] = y
        else:
            lineas.append([y, y, x0, x1])
    centros = [((a + b) / 2, x0, x1) for a, b, x0, x1 in lineas]
    # agrupa de a 5 con separación regular
    sistemas, i = [], 0
    while i + 4 < len(centros):
        grupo = centros[i:i + 5]
        seps = np.diff([c[0] for c in grupo])
        if seps.min() > 8 and seps.max() < 60 and seps.max() - seps.min() < 6:
            sep = float(seps.mean())
            sistemas.append((grupo[0][0], grupo[-1][0], min(c[1] for c in grupo), max(c[2] for c in grupo), sep))
            i += 5
        else:
            i += 1
    return sistemas


def bandas_sistema(s):
    """Bandas de un sistema (pentagrama):
    - nucleo:  las 5 líneas y las notas (se tapan en la imagen antes del OCR)
    - letra:   letra silabeada bajo el pentagrama y notas verdes (líneas descartadas)
    - acordes: acordes de partitura sobre el pentagrama (acordes descartados)"""
    top, bottom, x0, x1, sep = s
    return {
        "x0": int(x0), "x1": int(x1), "sep": sep,
        "nucleo": (int(top - 0.6 * sep), int(bottom + 0.6 * sep)),
        "letra": (top - 3.0 * sep, bottom + 5.0 * sep),
        "acordes": (top - 6.0 * sep, bottom + 1.0 * sep),
    }


# ---------------------------------------------------------------------------
# OCR con coordenadas
# ---------------------------------------------------------------------------

def ocr_palabras(img, psm=11):
    d = pytesseract.image_to_data(img, lang="spa", config=f"--psm {psm}", output_type=pytesseract.Output.DICT)
    out = []
    for i, t in enumerate(d["text"]):
        t = t.strip()
        if not t:
            continue
        out.append({
            "t": t,
            "x0": d["left"][i], "y0": d["top"][i],
            "x1": d["left"][i] + d["width"][i], "y1": d["top"][i] + d["height"][i],
            "conf": float(d["conf"][i]),
        })
    return out


def agrupar_lineas(palabras, alto_tipico):
    """Agrupa palabras en segmentos de línea (misma altura, huecos chicos)."""
    palabras = sorted(palabras, key=lambda p: ((p["y0"] + p["y1"]) / 2, p["x0"]))
    filas = []
    for p in palabras:
        yc = (p["y0"] + p["y1"]) / 2
        for f in filas:
            if abs(f["yc"] - yc) < alto_tipico * 0.55:
                f["ps"].append(p)
                f["yc"] = np.mean([(q["y0"] + q["y1"]) / 2 for q in f["ps"]])
                break
        else:
            filas.append({"yc": yc, "ps": [p]})
    segmentos = []
    for f in filas:
        ps = sorted(f["ps"], key=lambda p: p["x0"])
        actual = [ps[0]]
        for p in ps[1:]:
            hueco = p["x0"] - actual[-1]["x1"]
            if hueco > alto_tipico * 2.2:  # hueco grande = otra columna
                segmentos.append(actual)
                actual = [p]
            else:
                actual.append(p)
        segmentos.append(actual)
    res = []
    for s in segmentos:
        res.append({
            "x0": min(p["x0"] for p in s), "x1": max(p["x1"] for p in s),
            "y0": min(p["y0"] for p in s), "y1": max(p["y1"] for p in s),
            "texto": " ".join(p["t"] for p in s),
            "palabras": s,
        })
    return sorted(res, key=lambda r: (r["y0"], r["x0"]))


def procesar(ruta_png, con_acordes):
    rgb = np.array(Image.open(ruta_png).convert("RGB"))
    alto, ancho = rgb.shape[:2]
    rojo, verde, oscuro = capas_color(rgb)

    gris = np.array(Image.fromarray(rgb).convert("L"))
    sistemas = [bandas_sistema(x) for x in detectar_pentagramas(gris)]
    for z in sistemas:
        y0, y1 = z["nucleo"]
        xa, xb = max(0, z["x0"] - 140), min(ancho, z["x1"] + 20)
        oscuro[max(0, y0):y1, xa:xb] = False
        rojo[max(0, y0):y1, xa:xb] = False

    def en_banda(item, banda):
        yc = (item["y0"] + item["y1"]) / 2
        for z in sistemas:
            a, b = z[banda]
            if a <= yc <= b and item["x1"] > z["x0"] - 150 and item["x0"] < z["x1"] + 20:
                return True
        return False

    palabras = ocr_palabras(a_imagen(oscuro))
    alturas = sorted(p["y1"] - p["y0"] for p in palabras) or [40]
    alto_tipico = alturas[len(alturas) // 2]
    todas = agrupar_lineas(palabras, alto_tipico)
    lineas = [l for l in todas if not en_banda(l, "letra")]
    descartadas = [l["texto"] for l in todas if en_banda(l, "letra")]

    acordes, acordes_partitura = [], []
    if con_acordes:
        for a in ocr_palabras(a_imagen(rojo)):
            (acordes_partitura if en_banda(a, "acordes") else acordes).append(a)

    return {
        "pagina": os.path.basename(ruta_png),
        "ancho": ancho, "alto": alto, "alto_tipico": alto_tipico,
        "pentagramas": [{"y0": int(z["letra"][0]), "y1": int(z["letra"][1]), "x0": z["x0"], "x1": z["x1"]} for z in sistemas],
        "lineas": lineas,
        "lineas_partitura": descartadas,
        "acordes": acordes,
        "acordes_partitura": [a["t"] for a in acordes_partitura],
    }


def main():
    carpeta, salida = sys.argv[1], sys.argv[2]
    con_acordes = "--con-acordes" in sys.argv
    os.makedirs(salida, exist_ok=True)
    pngs = sorted(f for f in os.listdir(carpeta) if f.endswith(".png"))

    def uno(f):
        r = procesar(os.path.join(carpeta, f), con_acordes)
        with open(os.path.join(salida, f.replace(".png", ".json")), "w", encoding="utf-8") as fo:
            json.dump(r, fo, ensure_ascii=False, indent=1)
        return f, len(r["lineas"]), len(r["acordes"]), len(r["pentagramas"])

    with ThreadPoolExecutor(6) as ex:
        for f, nl, na, np_ in ex.map(uno, pngs):
            print(f"{f}: {nl} líneas, {na} acordes, {np_} pentagramas")


if __name__ == "__main__":
    main()
