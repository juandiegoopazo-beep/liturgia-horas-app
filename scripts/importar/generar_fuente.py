"""
Genera el primer borrador de los archivos de contenido a partir del mapa y
de los borradores OCR. Después esos archivos se corrigen a mano.

Uso:
  python -I scripts/importar/generar_fuente.py <borrador_coro.txt> <borrador_acordes.txt> <carpeta_salida> --mapa semana1_lunes

NO sobrescribe archivos existentes (para no perder correcciones manuales),
salvo con --forzar.
"""

import os
import re
import sys

import importlib

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "mapas"))


def cargar_mapa():
    nombre = sys.argv[sys.argv.index("--mapa") + 1] if "--mapa" in sys.argv else "semana1_domingo"
    return importlib.import_module(nombre).HORAS


def leer_borrador(ruta):
    """Lista ordenada de (id, texto). Los cortes de estrofa son (None, '~')."""
    out = []
    for ln in open(ruta, encoding="utf-8"):
        ln = ln.rstrip("\n")
        if ln == "~":
            out.append((None, "~"))
            continue
        if ln.startswith("    ! ") and out and out[-1][0]:
            out[-1] = (out[-1][0], out[-1][1] + "\n#! " + ln[6:])  # aviso del OCR pegado a su línea
            continue
        m = re.match(r"^(p\d{3}\.\d{2}) \[\w\] (.*)$", ln)
        if m:
            out.append((m.group(1), m.group(2)))
    return out


def rango(lineas, r):
    ini, fin = r.split("-")
    ids = [i for i, _ in lineas]
    a = ids.index(ini)
    if fin in ids:
        b = ids.index(fin)
    else:  # "p008.99" = hasta el final de esa página
        pag = fin.split(".")[0]
        b = max(k for k, i in enumerate(ids) if i and i.startswith(pag))
    sel = lineas[a:b + 1]
    # sin cortes de estrofa al principio o al final
    while sel and sel[0][0] is None:
        sel = sel[1:]
    while sel and sel[-1][0] is None:
        sel = sel[:-1]
    return sel


def formatear(sel):
    res = []
    for i, t in sel:
        if i is None:
            res.append(t)
            continue
        texto, *avisos = t.split("\n")
        res.append(f"{texto}  #{i}")
        res += avisos
    return res


def main():
    HORAS = cargar_mapa()
    coro, acordes = leer_borrador(sys.argv[1]), leer_borrador(sys.argv[2])
    salida = sys.argv[3]
    forzar = "--forzar" in sys.argv
    os.makedirs(salida, exist_ok=True)
    for h in HORAS:
        ruta = os.path.join(salida, f"{h['slug']}.txt")
        if os.path.exists(ruta) and not forzar:
            print("existe, no se toca:", ruta)
            continue
        out = [f"# {h['titulo']}", f"# Fuente: {h['fuente']}", "# Formato: ver scripts/importar/LEEME.md", ""]
        for p in h["partes"]:
            out.append(f"== {p['tipo']} | {p['titulo']} | {p['postura']}")
            out.append("rubrica:")
            for r in p["coro"]:
                out += formatear(rango(coro, r))
            for v in p["variantes"]:
                cab = f"-- variante: {v['nombre']}"
                if v.get("melodia"):
                    cab += f" | melodia: {v['melodia']}"
                out.append(cab)
                for r in v["acordes"]:
                    out += formatear(rango(acordes, r))
            out.append("")
        open(ruta, "w", encoding="utf-8", newline="\n").write("\n".join(out) + "\n")
        print("escrito:", ruta, len(out), "líneas")


if __name__ == "__main__":
    main()
