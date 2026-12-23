"""
Reconstruye los archivos de contenido de un día desde los borradores OCR,
aplicando en orden:
  1. generar_fuente.py    (mapas/semana1_<dia>.py -> primer borrador)
  2. normalizar_fuente.py (etiquetas + doxología completa [+ OCR automático])
  3. aplicar_canon.py     (canon_<dia>.py: letra del coro revisada)
  4. correcciones_<dia>.py (correcciones visuales de las líneas de acordes)

Uso: python -I scripts/importar/reconstruir.py <borrador_coro.txt> <borrador_acordes.txt> --dia lunes [--ocr-auto]
(Domingo I: --dia domingo, sin --ocr-auto.)
"""

import importlib
import os
import subprocess
import sys

AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, AQUI)


def py(*args):
    subprocess.run([sys.executable, "-I", *args], check=True)


def main():
    coro, acordes = sys.argv[1], sys.argv[2]
    dia = sys.argv[sys.argv.index("--dia") + 1] if "--dia" in sys.argv else "domingo"
    auto = ["--ocr-auto"] if "--ocr-auto" in sys.argv else []
    carpeta = os.path.join("contenido", "semana-1", dia)
    canon = importlib.import_module(f"canon_{dia}")
    correcciones = importlib.import_module(f"correcciones_{dia}").CORRECCIONES

    py(os.path.join(AQUI, "generar_fuente.py"), coro, acordes, carpeta, "--mapa", f"semana1_{dia}", "--forzar")
    archivos = sorted(os.path.join(carpeta, f) for f in os.listdir(carpeta) if f.endswith(".txt"))
    py(os.path.join(AQUI, "normalizar_fuente.py"), *auto, *archivos)
    py(os.path.join(AQUI, "aplicar_canon.py"), carpeta, coro, "--canon", f"canon_{dia}", *canon.HORAS.keys())
    for slug, cambios in correcciones.items():
        ruta = os.path.join(carpeta, f"{slug}.txt")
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
