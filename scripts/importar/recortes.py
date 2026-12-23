"""
Recorta líneas del libro (por id del borrador, ej. coro:p012.24) y arma una
hoja de revisión visual con cada recorte rotulado.

Uso:
  python -I scripts/importar/recortes.py <ocr_dir> <salida.png> coro:p012.24 acordes:p008.16 ...
  (ocr_dir contiene json/<libro>/pNNN.json y <libro>/pNNN.png)

Un id con "+N" agrega N líneas siguientes: coro:p014.07+8
"""

import json
import os
import sys

from PIL import Image, ImageDraw

sys.path.insert(0, os.path.dirname(__file__))
from borrador import orden_lectura  # noqa: E402


def lineas_pagina(ocr, libro, pag):
    d = json.load(open(os.path.join(ocr, "json", libro, f"{pag}.json"), encoding="utf-8"))
    return orden_lectura(d["lineas"], d["ancho"], d["alto"], d["alto_tipico"]), d


def main():
    ocr, salida, *ids = sys.argv[1:]
    recortes = []
    for ref in ids:
        libro, resto = ref.split(":")
        extra = 0
        if "+" in resto:
            resto, n = resto.split("+")
            extra = int(n)
        pag, k = resto.split(".")
        lineas, d = lineas_pagina(ocr, libro, pag)
        sel = lineas[int(k):int(k) + extra + 1]
        if not sel:
            continue
        x0 = max(0, min(l["x0"] for l in sel) - 30)
        x1 = min(d["ancho"], max(l["x1"] for l in sel) + 30)
        y0 = max(0, min(l["y0"] for l in sel) - (70 if libro == "acordes" else 20))  # incluye acordes de arriba
        y1 = min(d["alto"], max(l["y1"] for l in sel) + 15)
        img = Image.open(os.path.join(ocr, libro, f"{pag}.png")).convert("RGB").crop((x0, y0, x1, y1))
        escala = 0.5 if libro == "acordes" else 0.6
        img = img.resize((int(img.width * escala), int(img.height * escala)))
        recortes.append((ref, img))

    ancho = max(i.width for _, i in recortes) + 10
    alto = sum(i.height + 26 for _, i in recortes)
    hoja = Image.new("RGB", (ancho, alto), "white")
    dib = ImageDraw.Draw(hoja)
    y = 0
    for ref, img in recortes:
        dib.rectangle([0, y, ancho, y + 22], fill=(230, 230, 250))
        dib.text((6, y + 5), ref, fill=(0, 0, 120))
        hoja.paste(img, (5, y + 24))
        y += img.height + 26
    hoja.save(salida)
    print(salida, hoja.size)


if __name__ == "__main__":
    main()
