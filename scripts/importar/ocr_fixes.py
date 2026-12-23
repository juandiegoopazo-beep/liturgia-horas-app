"""
Correcciones SISTEMÁTICAS de errores típicos del OCR (palabras pegadas).

Todas fueron verificadas varias veces contra la imagen en Domingo I: el
libro siempre dice "a ti", "en el", "Es la", "Israel", "mi alma"… y el OCR
junta las palabras. Solo se aplican si la palabra NO tiene un acorde dentro
(en ese caso la línea se corrige a mano tras mirar la imagen).

Las líneas del libro de acordes modificadas se marcan con " #s" y el
importador las informa en la lista de revisión.
"""

import re

FIXES_COMUNES = [
    (r"\bati\b", "a ti"),
    (r"\bAti\b", "A ti"),
    (r"\benel\b", "en el"),
    (r"\bEsla\b", "Es la"),
    (r"\blsrael\b", "Israel"),
    (r"\bmialma\b", "mi alma"),
    (r"\balos\b", "a los"),
    (r"\bavoz\b", "a voz"),
    (r"\bTúeres\b", "Tú eres"),
    (r"\btuira\b", "tu ira"),
    (r"\blaviolencia\b", "la violencia"),
    (r"\bmijusticia\b", "mi justicia"),
]


def corregir_texto(texto, fixes_dia=()):
    """Aplica las correcciones a un texto (letra o línea con [acordes])."""
    for patron, nuevo in list(FIXES_COMUNES) + list(fixes_dia):
        texto = re.sub(patron, nuevo, texto)
    return texto
