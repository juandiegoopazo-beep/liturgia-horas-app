"""
Reemplaza la letra canónica (bloque del coro) de cada parte de un archivo de
contenido por la versión corregida de canon_domingo_I.py. Las variantes
(líneas del libro de acordes) no se tocan.

Uso: python -I scripts/importar/aplicar_canon.py <carpeta_dia> <slug_hora> [...]
"""

import os
import re
import sys

sys.path.insert(0, os.path.dirname(__file__))
from canon_domingo_I import HORAS  # noqa: E402


def aplicar(ruta, partes_canon):
    lineas = open(ruta, encoding="utf-8").read().split("\n")
    inicios = [k for k, l in enumerate(lineas) if l.startswith("== ")]
    if len(inicios) != len(partes_canon):
        raise SystemExit(f"{ruta}: {len(inicios)} partes en el archivo, {len(partes_canon)} en el canon")
    salida = lineas[:inicios[0]]
    for n, (a, b) in enumerate(zip(inicios, inicios[1:] + [len(lineas)])):
        bloque = lineas[a:b]
        var = next((k for k, l in enumerate(bloque) if l.startswith("-- variante:")), len(bloque))
        canon_viejo = bloque[2:var]
        # doxología ya completada (si la hay)
        dox = []
        if "# doxología completada desde acordes (el coro dice «Gloria al Padre...»)" in canon_viejo:
            k = canon_viejo.index("# doxología completada desde acordes (el coro dice «Gloria al Padre...»)")
            for l in canon_viejo[k + 1:]:
                if l == "~" or "#p" in l or l.startswith("#"):
                    break  # la doxología completada no lleva id de origen
                dox.append(l)
                if "Amén" in l:
                    break
        # ids de origen del bloque viejo, para trazabilidad
        ids = sorted({m for l in canon_viejo for m in re.findall(r"#(p\d{3})\.\d{2}", l)})
        rubrica, nuevas = partes_canon[n]
        salida.append(bloque[0])
        salida.append(f"rubrica: {rubrica}" if rubrica else "rubrica:")
        salida.append(f"# letra revisada; origen OCR coro: {', '.join(ids) or '—'}")
        for l in nuevas:
            if l == "DOX":
                if not dox:
                    raise SystemExit(f"{ruta}: parte {n} pide DOX pero no hay doxología completada")
                salida.append("# doxología completada desde acordes (el coro dice «Gloria al Padre...»)")
                salida += dox
            else:
                salida.append(l)
        salida += bloque[var:]
        if salida[-1] != "":
            salida.append("")
    open(ruta, "w", encoding="utf-8", newline="\n").write("\n".join(salida))
    print(f"{ruta}: {len(inicios)} partes actualizadas")


carpeta = sys.argv[1]
for slug in sys.argv[2:]:
    aplicar(os.path.join(carpeta, f"{slug}.txt"), HORAS[slug])
