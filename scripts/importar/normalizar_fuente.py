"""
Correcciones SISTEMÁTICAS sobre los archivos de contenido (no toca la letra):

1. Etiquetas en las líneas del libro de acordes:
   "Antífona 1:", "Antífona:", "Ant.2:" -> "Ant."   ·   "V:" -> "V."   ·   "R:" -> "R."
2. Doxología: el coro la abrevia ("Gloria al Padre..."). Por decisión del
   usuario (23-12-2026) se reemplaza por la doxología completa tal como está en
   el libro de acordes (primera variante de la parte), sin acordes.
   Cada reemplazo queda marcado con "# doxología completada desde acordes".

3. Con --ocr-auto: correcciones sistemáticas de OCR (ocr_fixes.py) en las
   líneas del libro de acordes; las líneas cambiadas se marcan " #s".
   (Domingo I se armó sin esto: sus correcciones están en correcciones_domingo.py.)

Uso: python -I scripts/importar/normalizar_fuente.py [--ocr-auto] <archivo.txt> [...]
Es idempotente.
"""

import os
import re
import sys

sys.path.insert(0, os.path.dirname(__file__))
from ocr_fixes import corregir_texto  # noqa: E402

OCR_AUTO = "--ocr-auto" in sys.argv

# "Antífona 1:", "Antífona:", "Antífona La ley…" (sin dos puntos), "Ant.2:" -> "Ant. "
# (solo la palabra completa o "Ant." con punto: "Antes de…" no se toca)
ETIQUETA_ANT = re.compile(r"^(?:Ant[íi]+fona\s*\d?\s*[:.]?|Ant\.\s*\d?\s*[:.]?)\s*(?=\S)", re.I)
ID = re.compile(r"\s+#p\d{3}\.\d{2}(\s+#[vs])?\s*$")
ACORDE = re.compile(r"\[[^\]]*\]")


def sin_acordes(t):
    return re.sub(r"\s+", " ", ACORDE.sub("", ID.sub("", t))).strip()


def procesar(ruta):
    lineas = open(ruta, encoding="utf-8").read().split("\n")

    # --- 1. etiquetas en variantes
    en_variante = False
    for i, l in enumerate(lineas):
        if l.startswith("== "):
            en_variante = False
        elif l.startswith("-- variante:"):
            en_variante = True
        elif en_variante and l and not l.startswith("#"):
            l2 = ETIQUETA_ANT.sub("Ant. ", l)
            l2 = re.sub(r"^V:\s*", "V. ", l2)
            l2 = re.sub(r"^R:\s*", "R. ", l2)
            if OCR_AUTO and not l2.startswith("~"):
                m = re.match(r"^(.*?)(\s+#p\d{3}\.\d{2}.*)$", l2)
                cuerpo, cola = (m.group(1), m.group(2)) if m else (l2, "")
                arreglado = corregir_texto(cuerpo)
                if arreglado != cuerpo and "#s" not in cola:
                    l2 = arreglado + cola + " #s"
            lineas[i] = l2

    # --- 2. doxología completa
    salida, i = [], 0
    # ubicar partes
    partes = [k for k, l in enumerate(lineas) if l.startswith("== ")] + [len(lineas)]
    cambios = 0
    for a, b in zip(partes, partes[1:]):
        bloque = lineas[a:b]
        var = next((k for k, l in enumerate(bloque) if l.startswith("-- variante:")), None)
        dox = []
        if var is not None:
            vl = bloque[var + 1:]
            ini = next((k for k, l in enumerate(vl) if re.match(r"^(\d\s+)?Gloria al Padre", sin_acordes(l))), None)
            if ini is not None:
                for l in vl[ini:]:
                    if l.startswith("#!"):
                        continue  # aviso del OCR pegado a la línea anterior
                    if l.startswith("--") or l.startswith("#"):
                        break
                    if l.strip() in ("", "~"):
                        continue
                    dox.append(sin_acordes(l))
                    if "Amén" in sin_acordes(l):
                        break
        nuevo = []
        hasta = var if var is not None else len(bloque)
        for k, l in enumerate(bloque):
            if k < hasta and sin_acordes(l).startswith("Gloria al Padre...") and dox:
                nuevo.append("# doxología completada desde acordes (el coro dice «Gloria al Padre...»)")
                nuevo += dox
                cambios += 1
            else:
                nuevo.append(l)
        salida += nuevo
    salida = lineas[:partes[0]] + salida
    open(ruta, "w", encoding="utf-8", newline="\n").write("\n".join(salida))
    print(f"{ruta}: {cambios} doxologías completadas")


for r in sys.argv[1:]:
    if r != "--ocr-auto":
        procesar(r)
