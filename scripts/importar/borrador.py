"""
Arma el borrador de texto de cada libro a partir del JSON de ocr_paginas.py.

- Orden de lectura respetando dos columnas.
- Quita encabezado y número de página.
- Libro de acordes: relee cada acorde (OCR restringido a caracteres de
  acordes), normaliza el nombre y lo ubica sobre la línea y palabra de
  abajo por coordenadas, generando líneas "[Acorde]texto".
  Todo lo que no se ubica con exactitud queda en la lista de avisos.

Uso:
  python -I scripts/importar/borrador.py <json_dir> <png_dir> <salida.txt> [--con-acordes]
"""

import json
import os
import re
import sys

import pytesseract
from PIL import Image

pytesseract.pytesseract.tesseract_cmd = r"C:\Program Files\Tesseract-OCR\tesseract.exe"

# ---------------------------------------------------------------------------
# Acordes
# ---------------------------------------------------------------------------

RAIZ = r"(do|re|mi|fa|sol|la|si)"
ACORDE_RE = re.compile(RAIZ + r"(#|b)?(m)?(7|maj7|sus4|sus2|dim|aug|6|9)?", re.I)
UNO = re.compile(r"^\(?" + ACORDE_RE.pattern + r"\)?$", re.I)
VARIOS = re.compile(r"\(?" + RAIZ + r"(?:#|b)?m?(?:7|maj7|sus4|sus2|dim|aug|6|9)?\)?", re.I)


def normalizar_acorde(t):
    """'do#m' -> ('Do#m', False); '(SI)' -> ('Si', True). None si no es acorde válido."""
    t = t.strip()
    m = UNO.match(t)
    if not m:
        return None
    raiz, alt, menor, ext = m.groups()
    opcional = t.startswith("(") and t.endswith(")")
    nombre = raiz.capitalize() + (alt or "") + ("m" if menor else "") + (ext or "")
    return nombre, opcional


def separar_pegados(t):
    """'simmim' -> ['sim', 'mim'] si la cadena completa es una secuencia de acordes."""
    partes = VARIOS.findall(t)
    piezas = [m.group(0) for m in VARIOS.finditer(t)]
    if piezas and "".join(piezas) == t and len(piezas) > 1:
        return piezas
    return None


def releer(img, a):
    pad = 6
    caja = img.crop((max(0, a["x0"] - pad), max(0, a["y0"] - pad), a["x1"] + pad, a["y1"] + pad))
    t = pytesseract.image_to_string(
        caja, lang="eng", config="--psm 7 -c tessedit_char_whitelist=ABDEFGILMORSabdefgilmors#()0123456789/"
    ).strip()
    return t.replace(" ", "")


def leer_acordes(pagina, img_rojo):
    """Lista de acordes {nombre, opcional, x0, x1, y0, y1, crudo} + avisos."""
    salida, avisos = [], []
    for a in pagina["acordes"]:
        lecturas = [releer(img_rojo, a), a["t"]]
        elegido = None
        for t in lecturas:
            n = normalizar_acorde(t)
            if n:
                elegido = [(n, a["x0"], a["x1"])]
                break
            piezas = separar_pegados(t)
            if piezas and all(normalizar_acorde(p) for p in piezas):
                ancho = (a["x1"] - a["x0"]) / len(t)
                x, elegido = a["x0"], []
                for p in piezas:
                    elegido.append((normalizar_acorde(p), int(x), int(x + ancho * len(p))))
                    x += ancho * len(p)
                break
        if not elegido:
            avisos.append(f"acorde ilegible «{a['t']}» / «{lecturas[0]}» en ({a['x0']},{a['y0']})")
            continue
        for (nombre, opcional), x0, x1 in elegido:
            salida.append({"nombre": nombre, "opcional": opcional, "x0": x0, "x1": x1,
                           "y0": a["y0"], "y1": a["y1"], "crudo": a["t"]})
    return salida, avisos


# ---------------------------------------------------------------------------
# Orden de lectura
# ---------------------------------------------------------------------------

def buscar_canal(palabras, ancho, alto_tipico):
    """x del canal entre columnas: la franja central que menos palabras cruzan.
    Devuelve None si la página no tiene dos columnas claras."""
    import numpy as np
    cobertura = np.zeros(ancho, dtype=int)
    for p in palabras:
        cobertura[max(0, p["x0"] - 4):p["x1"] + 4] += 1
    a, b = int(ancho * 0.38), int(ancho * 0.62)
    x = a + int(np.argmin(cobertura[a:b]))
    # debe haber bastantes palabras a ambos lados para que sean columnas
    izq = sum(1 for p in palabras if p["x1"] < x)
    der = sum(1 for p in palabras if p["x0"] > x)
    if izq < 8 or der < 8 or cobertura[x] > max(2, len(palabras) * 0.04):
        return None
    return x


def reagrupar(pag):
    """Rehace las líneas cortando en el canal entre columnas."""
    palabras = [p for l in pag["lineas"] for p in l["palabras"]]
    canal = buscar_canal(palabras, pag["ancho"], pag["alto_tipico"])
    if canal is None:
        return pag["lineas"], None
    filas = {}
    for l in pag["lineas"]:
        izq = [p for p in l["palabras"] if (p["x0"] + p["x1"]) / 2 < canal]
        der = [p for p in l["palabras"] if (p["x0"] + p["x1"]) / 2 >= canal]
        hueco = (min(p["x0"] for p in der) - max(p["x1"] for p in izq)) if izq and der else 0
        partes = [izq, der] if izq and der and hueco > pag["alto_tipico"] * 0.7 else [l["palabras"]]
        for ps in partes:
            if not ps:
                continue
            filas[id(ps)] = {
                "x0": min(p["x0"] for p in ps), "x1": max(p["x1"] for p in ps),
                "y0": min(p["y0"] for p in ps), "y1": max(p["y1"] for p in ps),
                "texto": " ".join(p["t"] for p in ps), "palabras": ps,
            }
    return sorted(filas.values(), key=lambda r: (r["y0"], r["x0"])), canal


def orden_lectura(lineas, ancho, alto, alto_tipico, canal=None):
    utiles = []
    for l in lineas:
        yc = (l["y0"] + l["y1"]) / 2
        if yc < alto * 0.05:
            continue  # encabezado de página
        if yc > alto * 0.93 and re.fullmatch(r"[\d\s]+", l["texto"]):
            continue  # número de página
        utiles.append(l)

    def tipo(l):
        if canal is not None:
            if l["x1"] <= canal + 10:
                return "izq"
            if l["x0"] >= canal - 10:
                return "der"
            return "ancha"
        if l["x1"] < ancho * 0.56:
            return "izq"
        if l["x0"] > ancho * 0.44:
            return "der"
        return "ancha"

    # una línea "der" sin columna izquierda cerca se trata como ancha
    for l in utiles:
        l["col"] = tipo(l)
    for l in utiles:
        if l["col"] == "der":
            cerca = any(o["col"] == "izq" and abs(o["y0"] - l["y0"]) < alto_tipico * 4 for o in utiles)
            if not cerca:
                l["col"] = "ancha"

    res, izq, der = [], [], []
    for l in sorted(utiles, key=lambda l: l["y0"]):
        if l["col"] == "ancha":
            res += sorted(izq, key=lambda l: l["y0"]) + sorted(der, key=lambda l: l["y0"])
            izq, der = [], []
            res.append(l)
        else:
            (izq if l["col"] == "izq" else der).append(l)
    return res + sorted(izq, key=lambda l: l["y0"]) + sorted(der, key=lambda l: l["y0"])


# ---------------------------------------------------------------------------
# Ubicar acordes sobre la letra
# ---------------------------------------------------------------------------

def ubicar(acordes, lineas, alto_tipico):
    """Asigna cada acorde a la línea de abajo y arma texto con [Acorde].
    Devuelve dict id(linea) -> (texto_cifrado, avisos) y acordes huérfanos."""
    por_linea = {id(l): [] for l in lineas}
    huerfanos = []
    for a in acordes:
        # candidatas: líneas justo debajo; preferir la que CONTIENE horizontalmente al acorde
        # (en páginas a dos columnas, la línea de la otra columna está a la misma altura)
        candidatas = []
        for l in lineas:
            dy = l["y0"] - a["y1"]
            if not (-alto_tipico * 0.3 <= dy <= alto_tipico * 1.3):
                continue
            contiene = l["x0"] - alto_tipico * 1.5 <= a["x0"] <= l["x1"] + alto_tipico * 0.5
            despues = l["x1"] < a["x0"] <= l["x1"] + alto_tipico * 3
            if contiene or despues:
                candidatas.append((0 if contiene else 1, dy, l))
        mejor = min(candidatas, key=lambda c: (c[0], c[1]))[2] if candidatas else None
        if mejor is None:
            huerfanos.append(a)
        else:
            por_linea[id(mejor)].append(a)

    resultado = {}
    tol = alto_tipico * 0.45
    for l in lineas:
        acs = sorted(por_linea[id(l)], key=lambda a: a["x0"])
        if not acs:
            continue
        palabras = sorted(l["palabras"], key=lambda p: p["x0"])
        # texto con posición de carácter de inicio de cada palabra
        texto, inicios = "", []
        for p in palabras:
            if texto:
                texto += " "
            inicios.append(len(texto))
            texto += p["t"]
        inserciones, avisos = [], []
        for a in acs:
            x = a["x0"]
            etiqueta = f"({a['nombre']})" if a["opcional"] else a["nombre"]
            pos = None
            for i, p in enumerate(palabras):
                if x < p["x0"] - tol:
                    pos = inicios[i]
                    previa = palabras[i - 1]["t"] if i else "inicio de línea"
                    avisos.append(f"«{etiqueta}» cae en el espacio entre «{previa}» y «{p['t']}»")
                    break
                if x <= p["x0"] + tol:
                    pos = inicios[i]  # exacto: inicio de palabra
                    break
                if x <= p["x1"]:
                    frac = (x - p["x0"]) / max(1, p["x1"] - p["x0"])
                    pos = inicios[i] + max(1, min(len(p["t"]) - 1, round(frac * len(p["t"]))))
                    break
            if pos is None:
                pos = len(texto)
                if x > palabras[-1]["x1"] + tol:
                    avisos.append(f"«{etiqueta}» queda después del final de la línea")
                else:
                    pos = inicios[-1] + max(1, len(palabras[-1]["t"]) - 1)
            inserciones.append((pos, etiqueta))
        cifrado = texto
        for pos, etq in sorted(inserciones, key=lambda x: -x[0]):
            cifrado = cifrado[:pos] + f"[{etq}]" + cifrado[pos:]
        resultado[id(l)] = (cifrado, avisos)
    return resultado, huerfanos


def main():
    jdir, pdir, salida = sys.argv[1], sys.argv[2], sys.argv[3]
    con_acordes = "--con-acordes" in sys.argv
    sys.path.insert(0, os.path.dirname(__file__))
    from ocr_paginas import a_imagen, capas_color  # noqa: E402
    import numpy as np  # noqa: E402

    with open(salida, "w", encoding="utf-8") as fo:
        for f in sorted(os.listdir(jdir)):
            pag = json.load(open(os.path.join(jdir, f), encoding="utf-8"))
            nombre = f.replace(".json", "")
            fo.write(f"\n=== {nombre}\n")
            if "--columnas" in sys.argv:  # corte por canal entre columnas (opcional)
                reagrupadas, canal = reagrupar(pag)
            else:
                reagrupadas, canal = pag["lineas"], None
            lineas = orden_lectura(reagrupadas, pag["ancho"], pag["alto"], pag["alto_tipico"], canal)
            cifradas, huerfanos, avisos_pag = {}, [], []
            if con_acordes and pag["acordes"]:
                rgb = np.array(Image.open(os.path.join(pdir, nombre + ".png")).convert("RGB"))
                img_rojo = a_imagen(capas_color(rgb)[0])
                acordes, avisos_pag = leer_acordes(pag, img_rojo)
                cifradas, huerfanos = ubicar(acordes, lineas, pag["alto_tipico"])
            # corte de estrofa: espacio vertical claramente mayor que el interlineado normal
            pasos = sorted(b["y0"] - a["y0"] for a, b in zip(lineas, lineas[1:])
                           if a["col"] == b["col"] and 0 < b["y0"] - a["y0"] < pag["alto_tipico"] * 4)
            paso = pasos[len(pasos) // 3] if pasos else pag["alto_tipico"] * 1.6
            previa = None
            for k, l in enumerate(lineas):
                lid = f"{nombre}.{k:02d}"
                if previa is not None and previa["col"] == l["col"] and l["y0"] - previa["y0"] > paso * 1.45:
                    fo.write("~\n")
                previa = l
                txt, avisos = cifradas.get(id(l), (l["texto"], []))
                fo.write(f"{lid} [{l['col'][0]}] {txt}\n")
                for a in avisos:
                    fo.write(f"    ! {a}\n")
            for a in huerfanos:
                fo.write(f"    ! acorde sin línea debajo: «{a['nombre']}» en ({a['x0']},{a['y0']})\n")
            for a in avisos_pag:
                fo.write(f"    ! {a}\n")
    print("ok:", salida)


if __name__ == "__main__":
    main()
