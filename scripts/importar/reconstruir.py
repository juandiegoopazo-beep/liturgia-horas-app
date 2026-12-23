"""
Reconstruye los archivos de contenido de Domingo I desde los borradores OCR,
aplicando en orden:
  1. generar_fuente.py   (mapa -> primer borrador)
  2. normalizar_fuente.py (etiquetas + doxología completa)
  3. aplicar_canon.py     (letra del coro revisada)
  4. correcciones_domingo_I.py (correcciones visuales de las líneas de acordes)

Uso: python -I scripts/importar/reconstruir.py <borrador_coro.txt> <borrador_acordes.txt>
"""

import os
import subprocess
import sys

AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, AQUI)
from canon_domingo_I import HORAS as CANON  # noqa: E402
from correcciones_domingo_I import CORRECCIONES  # noqa: E402

DIA = os.path.join("contenido", "semana-1", "domingo")


def py(*args):
    subprocess.run([sys.executable, "-I", *args], check=True)


def main():
    coro, acordes = sys.argv[1], sys.argv[2]
    py(os.path.join(AQUI, "generar_fuente.py"), coro, acordes, DIA, "--forzar")
    archivos = sorted(os.path.join(DIA, f) for f in os.listdir(DIA) if f.endswith(".txt"))
    py(os.path.join(AQUI, "normalizar_fuente.py"), *archivos)
    py(os.path.join(AQUI, "aplicar_canon.py"), DIA, *CANON.keys())
    for slug, cambios in CORRECCIONES.items():
        ruta = os.path.join(DIA, f"{slug}.txt")
        s = open(ruta, encoding="utf-8").read()
        for viejo, nuevo in cambios:
            n = s.count(viejo)
            if n != 1:
                raise SystemExit(f"{slug}: la corrección aparece {n} veces (debe ser 1):\n{viejo}")
            s = s.replace(viejo, nuevo)
        open(ruta, "w", encoding="utf-8", newline="\n").write(s)
        print(f"{slug}: {len(cambios)} correcciones visuales")


if __name__ == "__main__":
    main()
