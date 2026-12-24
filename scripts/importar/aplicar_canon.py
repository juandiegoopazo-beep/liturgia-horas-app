"""
Reemplaza la letra canónica (bloque del coro) de cada parte de un archivo de
contenido por la versión revisada del módulo canon_<dia>.py. Las variantes
(líneas del libro de acordes) no se tocan.

En el canon, cada parte es (rúbrica, [elementos]); un elemento puede ser:
  - un texto literal (una línea),
  - "~" (corte de estrofa), "DOX" (doxología ya completada en el archivo),
  - R("pNNN.LL-pNNN.LL"): líneas tomadas del borrador OCR del coro, a las que se
    aplican las correcciones sistemáticas de OCR (FIXES comunes + FIXES del día).

Uso: python -I scripts/importar/aplicar_canon.py <carpeta_dia> <borrador_coro.txt> --canon canon_lunes <slug> [...]
"""

import importlib
import os
import re
import sys

sys.path.insert(0, os.path.dirname(__file__))
from ocr_fixes import corregir_texto  # noqa: E402
from generar_fuente import leer_borrador, rango  # noqa: E402

MARCA_DOX = "# doxología completada desde acordes (el coro dice «Gloria al Padre...»)"


def expandir(elementos, coro, fixes_dia, cortes=(), sin_cortes=()):
    out = []
    for e in elementos:
        if isinstance(e, tuple) and e and e[0] == "R":
            for i, t in rango(coro, e[1]):
                if i is None:
                    out.append("~")
                else:
                    # corte de estrofa que el borrador no detectó (lista CORTES del canon del día)
                    if i in cortes and out and out[-1] != "~":
                        out.append("~")
                    # corte falso (espacio de diagramación dentro de una estrofa: lista SIN_CORTES)
                    if i in sin_cortes and out and out[-1] == "~":
                        out.pop()
                    out.append(corregir_texto(t.split("\n")[0], fixes_dia))
        elif isinstance(e, tuple) and e and e[0] == "J":
            # prosa: se unen los renglones (cortes de página/ancho) en una sola línea
            partes = [t.split("\n")[0].strip() for i, t in rango(coro, e[1]) if i is not None]
            out.append(corregir_texto(" ".join(partes), fixes_dia))
        else:
            out.append(e)
    return out


def aplicar(ruta, partes_canon, coro, fixes_dia, cortes=(), sin_cortes=()):
    lineas = open(ruta, encoding="utf-8").read().split("\n")
    inicios = [k for k, l in enumerate(lineas) if l.startswith("== ")]
    if len(inicios) != len(partes_canon):
        raise SystemExit(f"{ruta}: {len(inicios)} partes en el archivo, {len(partes_canon)} en el canon")
    salida = lineas[:inicios[0]]
    for n, (a, b) in enumerate(zip(inicios, inicios[1:] + [len(lineas)])):
        bloque = lineas[a:b]
        var = next((k for k, l in enumerate(bloque) if l.startswith("-- variante:")), len(bloque))
        canon_viejo = bloque[2:var]
        dox = []
        if MARCA_DOX in canon_viejo:
            k = canon_viejo.index(MARCA_DOX)
            for l in canon_viejo[k + 1:]:
                if l == "~" or "#p" in l or l.startswith("#"):
                    break  # la doxología completada no lleva id de origen
                dox.append(l)
                if "Amén" in l:
                    break
        ids = sorted({m for l in canon_viejo for m in re.findall(r"#(p\d{3})\.\d{2}", l)})
        rubrica, elementos = partes_canon[n]
        salida.append(bloque[0])
        salida.append(f"rubrica: {rubrica}" if rubrica else "rubrica:")
        salida.append(f"# letra revisada; origen OCR coro: {', '.join(ids) or '—'}")
        for l in expandir(elementos, coro, fixes_dia, cortes, sin_cortes):
            if l == "DOX":
                if not dox:
                    raise SystemExit(f"{ruta}: parte {n} pide DOX pero no hay doxología completada")
                salida.append(MARCA_DOX)
                salida += [corregir_texto(d, fixes_dia) for d in dox]
            else:
                salida.append(l)
        salida += bloque[var:]
        if salida[-1] != "":
            salida.append("")
    open(ruta, "w", encoding="utf-8", newline="\n").write("\n".join(salida))
    print(f"{ruta}: {len(inicios)} partes actualizadas")


def main():
    carpeta, borrador_coro = sys.argv[1], sys.argv[2]
    i = sys.argv.index("--canon")
    modulo = importlib.import_module(sys.argv[i + 1])
    slugs = sys.argv[3:i] + sys.argv[i + 2:]
    coro = leer_borrador(borrador_coro)
    for slug in slugs:
        aplicar(os.path.join(carpeta, f"{slug}.txt"), modulo.HORAS[slug], coro, getattr(modulo, "FIXES", []),
                getattr(modulo, "CORTES", ()), getattr(modulo, "SIN_CORTES", ()))


if __name__ == "__main__":
    main()
