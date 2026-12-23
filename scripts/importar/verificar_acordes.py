"""
Control de completitud: detecta acordes que el OCR pudo PERDER.

Para cada renglón de tinta roja (fuera de los pentagramas) cuenta los grupos
de tinta separados por espacios (= acordes impresos) y los compara con los
acordes que leyó el OCR en ese renglón. Si no coinciden, lista el renglón y
la línea de letra de abajo para revisarla contra la imagen.

Uso: python -I scripts/importar/verificar_acordes.py <ocr_dir> [pNNN ...]
"""

import json
import os
import re
import sys

import numpy as np
from PIL import Image

sys.path.insert(0, os.path.dirname(__file__))
from borrador import VARIOS, orden_lectura  # noqa: E402
from ocr_paginas import capas_color  # noqa: E402


def contar_tokens(t):
    piezas = [m.group(0) for m in VARIOS.finditer(t)]
    return len(piezas) if piezas and "".join(piezas) == t else 1


def revisar(ocr, pag):
    d = json.load(open(os.path.join(ocr, "json", "acordes", f"{pag}.json"), encoding="utf-8"))
    rojo = capas_color(np.array(Image.open(os.path.join(ocr, "acordes", f"{pag}.png")).convert("RGB")))[0]
    alto = d["alto_tipico"]
    # fuera de pentagramas (incluye la franja de acordes de partitura arriba)
    for z in d["pentagramas"]:
        sep = (z["y1"] - z["y0"]) / 12
        rojo[max(0, int(z["y0"] - 3.5 * sep)):int(z["y1"]), max(0, z["x0"] - 150):z["x1"] + 20] = False
    filas = rojo.sum(axis=1) > 0
    bandas, ini = [], None
    for y, f in enumerate(filas):
        if f and ini is None:
            ini = y
        if not f and ini is not None:
            if y - ini >= alto * 0.5:
                bandas.append((ini, y))
            ini = None
    lineas = orden_lectura(d["lineas"], d["ancho"], d["alto"], alto)
    problemas = []
    for y0, y1 in bandas:
        cols = rojo[y0:y1].any(axis=0)
        xs = np.where(cols)[0]
        grupos, actual = [], [xs[0], xs[0]] if len(xs) else None
        for x in xs[1:]:
            if x - actual[1] > alto * 0.55:
                grupos.append(actual)
                actual = [x, x]
            else:
                actual[1] = x
        if actual:
            grupos.append(actual)
        grupos = [g for g in grupos if g[1] - g[0] > alto * 0.35]
        leidos = sum(contar_tokens(a["t"]) for a in d["acordes"] if y0 - 5 <= (a["y0"] + a["y1"]) / 2 <= y1 + 5)
        if len(grupos) != leidos:
            debajo = next((k for k, l in enumerate(lineas) if 0 <= l["y0"] - y1 <= alto * 1.5), None)
            problemas.append((pag, f"{pag}.{debajo:02d}" if debajo is not None else "—", len(grupos), leidos, y0))
    return problemas


def main():
    ocr = sys.argv[1]
    pags = sys.argv[2:] or sorted(f[:-5] for f in os.listdir(os.path.join(ocr, "json", "acordes")))
    total = []
    for p in pags:
        total += revisar(ocr, p)
    for pag, lid, g, l, y in total:
        print(f"{lid}\timpresos={g}\tleídos={l}\t(y={y})")
    print(f"# renglones con diferencia: {len(total)}")


if __name__ == "__main__":
    main()
