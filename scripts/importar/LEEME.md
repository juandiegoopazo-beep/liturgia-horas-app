# Importación del contenido desde los PDF

Los dos libros (coro y acordes) son PDF **sin texto extraíble**: se leen con OCR
(Tesseract, español) y se revisan contra la imagen. Los PDF van en `fuente_pdf/`
(ignorado por git).

## Flujo

1. **OCR por página** → JSON con líneas, palabras y acordes con coordenadas
   `python -I scripts/importar/ocr_paginas.py <pngs> <json> [--con-acordes]`
   - rojo = acordes, verde = notas de melodía (se ignoran), oscuro = letra
   - los pentagramas se detectan y su letra silabeada / acordes se descartan
2. **Borrador** → texto en orden de lectura; en el libro de acordes cada acorde
   se ubica por coordenada sobre la sílaba de abajo (`[Acorde]texto`)
   `python -I scripts/importar/borrador.py <json> <pngs> <salida.txt> [--con-acordes]`
3. **Archivos fuente** (`contenido/semana-N/<dia>/<hora>.txt`), reconstruidos con
   `python -I scripts/importar/reconstruir.py <borrador_coro.txt> <borrador_acordes.txt> --dia <dia> [--ocr-auto]`, que aplica:
   - `mapas/semana1_<dia>.py` — qué líneas forman cada parte y variante
   - `normalizar_fuente.py` — etiquetas ("Antífona 1:" → "Ant.") y doxología completa
   - `canon_<dia>.py` — letra del coro revisada (y lo transcrito desde partitura); sus `FIXES` y los de
     `ocr_fixes.py` (palabras pegadas) se aplican a las líneas del OCR y a la doxología copiada
   - `correcciones_<dia>.py` — correcciones visuales de las líneas de acordes (`#v`)
   - el canon puede declarar `CORTES` (ids antes de los cuales va un corte de estrofa que el
     borrador no detectó: renglón normal tras uno ancho, o inicio de página)
4. **Importador** → filas + lista de revisión
   `node scripts/importar/importar.mjs contenido/semana-1/domingo <salida>`
   - la letra es la del coro; una línea de acordes solo se usa si su texto es
     idéntico (se ignoran espacios, "/" y el número de tono inicial del coro)
   - todo lo que no calza queda en `<dia>-revision.md`
5. **Carga** → un bloque `DO` por hora (reejecutable: reemplaza la hora)
   `node scripts/importar/generar_carga_compacta.mjs <dia.json> <semana_id> <dia_id> <salida>`
6. **Verificación** → huellas md5 de texto y acordes, para comparar con la base
   `node scripts/importar/huellas.mjs <dia.json>`

Herramientas de revisión: `recortes.py` (hoja con recortes de líneas por id) y
`verificar_acordes.py` (acordes que el OCR pudo perder).

## Formato de los archivos fuente

```
== <tipo> | <título> | <de_pie|sentado>
rubrica: <texto>
<línea de letra (coro)>          ~ = corte de estrofa
-- variante: <nombre> | melodia: <notas>
[Acorde]línea del libro de acordes  #pNNN.LL   (página.línea del PDF; #v = corregida a mano)
#! aviso del OCR
```
