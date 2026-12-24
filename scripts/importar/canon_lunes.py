"""
Letra canónica (coro) de Lunes I. Ver canon_domingo.py para los criterios.

Elementos: texto literal, "~", "DOX", R(rango) = líneas del OCR del coro,
J(rango) = renglones de prosa unidos en una línea. A las líneas del OCR se
aplican ocr_fixes.FIXES_COMUNES + FIXES (de este día), todas verificadas
contra la imagen.
"""

from canon_domingo import BENEDICTUS, MAGNIFICAT, PADRE_NUESTRO, RUB_HIMNO, INV_VISPERAS


def R(r):
    return ("R", r)


def J(r):
    return ("J", r)


# Errores de OCR del coro de este día, verificados contra la imagen
FIXES = [
    (r"porque él Lo hizo", "porque él lo hizo"),
    (r'^2"No endurezcáis', '2 "No endurezcáis'),
    (r"descanso \[a \.$", "descanso' \"."),
    (r"fuego ala tierra", "fuego a la tierra"),
    (r"^1 TÚ no eres", "1 Tú no eres"),
    (r"^4ni el arrogante", "4 ni el arrogante"),
    (r"^\. los que aman", "los que aman"),
    (r"con tuira", "con tu ira"),
    (r"según mijusticia", "según mi justicia"),
    (r"^1tú que sondeas", "1 tú que sondeas"),
    (r"^\+Bendito eres", "+ Bendito eres"),
    (r"^\+Por este Hijo", "+ Por este Hijo"),
    (r"^\+el que no presta", "+ el que no presta"),
    (r"De la carta de Santiago 1, 197-20\.26", "De la carta de Santiago 1, 19-20.26"),
    (r"más preciosos que el aro,", "más preciosos que el oro,"),
    (r"como a su fin, Por nuestro", "como a su fin. Por nuestro"),
    (r"de Los siglos", "de los siglos"),  # doxología copiada del OCR de acordes (p078.24)
    (r"reinas y reinarás en todo siglo\. A-—a- mén$", "reinas y reinarás en todo siglo. A-—a- mén."),
]

ORACION_FINAL_RUB = "«Oremos» y «Amén» se cantan (solo en partitura)."
DESPEDIDA = [
    "V. Bendigamos al Señor.", "R. Demos gracias a Dios.", "~",
    "V. El Señor está con nosotros.", "R. Y con nuestros hermanos ausentes.",
]
RUB_PRECES = "Kyrie y respuesta a las preces: solo en partitura en el libro de coro (letra transcrita)."
RUB_EVANG = (
    "(De pie, vueltos hacia el altar; señal de la cruz al comenzar). La antífona se toma del domingo de la semana "
    "del año correspondiente; en caso de no contar con ella, se sugiere la de aquí (solo en partitura: letra transcrita)."
)

ANT_INV = "Ant. Entremos a la presencia del Señor * dándole gracias."
ANT_L1 = "Ant. A ti te suplico, Señor; * por la mañana escucharás mi voz."
ANT_L2 = "Ant. Alabamos, Dios nuestro, * tu nombre glorioso."
ANT_L3 = "Ant. Postraos ante el Señor * en el atrio sagrado."
ANT_BEN = "Ant. Bendito sea el Señor, Dios nuestro."
ANT_HI = "Ant. La ley del Señor alegra el corazón * y da luz a los ojos."
ANT_V1 = "Ant. El Señor * se complace en los justos."
ANT_V2 = "Ant. Dichosos los limpios de corazón, * porque ellos verán a Dios."
ANT_V3 = "Ant. Dios nos ha destinado * en la persona de Cristo a ser sus hijos."
ANT_MAG = "Ant. Proclama mi alma la grandeza del Señor, porque Dios ha mirado mi humillación."

HORAS = {
    "laudes": [
        ("(Señal de la cruz sobre los labios)", ["V. Señor, abre mis labios", "R. Y mi boca proclamará tu alabanza."]),
        ("El coro no trae la doxología aquí; se agrega la del libro de acordes (mismo criterio que en los demás salmos).", [
            ANT_INV, "~", R("p037.08-p038.07"), "~",
            "Gloria al Padre y al Hijo,", "y al Espíritu Santo.",
            "Como era en el principio ahora y siempre,", "por los siglos de los siglos. Amén.", "~",
            ANT_INV,
        ]),
        ("Si no es la primera oración del día. (Señal de la cruz)", INV_VISPERAS),
        (RUB_HIMNO, [
            "En el nombre del Padre, del Hijo y del Espíritu,", "salimos de la noche y estrenamos la aurora;",
            "saludamos el gozo de la luz que nos llega", "resucitada y resucitadora.", "~",
            R("p038.17-p038.24"), "~", R("p039.00-p039.07"),
        ]),
        (None, [ANT_L1, "~", R("p039.11-p040.12"), "~", "DOX", "~", ANT_L1]),
        ("Bendito sea Dios, Padre de nuestro Señor Jesucristo. (Ef 1, 3)", [
            ANT_L2, "~", R("p040.20-p041.02"), "~", "DOX", "~", ANT_L2]),
        ("Vino una voz del cielo que decía: «Este es mi Hijo, el amado, mi predilecto». (Mt 3, 17)", [
            ANT_L3, "~", R("p041.10-p042.03"), "~", "DOX", "~", ANT_L3]),
        ("De la segunda carta a los Tesalonicenses 3, 10-13", [J("p042.08-p042.11")]),
        ("(Sentados; de pie y con inclinación para el Gloria)", [
            "V. Bendito el Señor / por siempre.", "R. Bendito el Señor / por siempre.",
            "V. El único que hace maravillas.", "R. Por siempre.",
            "V. Gloria al Padre, y al Hijo, / y al Espíritu Santo.", "R. Bendito el Señor / por siempre.",
        ]),
        (RUB_EVANG, [ANT_BEN, "~", *BENEDICTUS, "~", ANT_BEN]),
        (RUB_PRECES, ["Kyrie eleison.", "Christe eleison.", "Kyrie eleison.", "~",
                      "Respuesta a las preces: Atiende, Señor, a tu Iglesia."]),
        PADRE_NUESTRO,
        (ORACION_FINAL_RUB, ["Oremos.", J("p043.18-p043.20"), "~", *DESPEDIDA]),
    ],
    "hora-intermedia": [
        ("(Señal de la cruz)", INV_VISPERAS),
        (RUB_HIMNO, [
            "Tú que riges potente el universo,", "la alternancia de tiempos y sucesos;",
            "de ti viene el fulgor de la mañana", "y tú das plenitud al mediodía.", "~",
            R("p044.10-p044.17"),
        ]),
        ("Sed perfectos como vuestro Padre celestial es perfecto. (Mt 5, 48). "
         "No se repite la antífona (primer y segundo salmo de la Hora Intermedia).", [
            ANT_HI, "~", R("p045.06-p046.02"), "~", "DOX"]),
        ("Mirad que el juez está a las puertas. (Sant 5, 9). No se repite la antífona.", [
            R("p046.06-p046.06"), R("p046.09-p046.31"), "~", "DOX"]),
        ("Mirad que el juez está a las puertas. (Sant 5, 9)", [
            R("p047.02-p047.02"), R("p047.05-p047.20"), "~", "DOX", "~", ANT_HI]),
        ("De la carta de Santiago 1, 19-20.26", [J("p047.25-p047.28")]),
        ("(Sentados; de pie para el Gloria)", [
            "V. Bendigo al Señor en todo momento.", "R. Su alabanza está siempre en mi boca."]),
        PADRE_NUESTRO,
        (ORACION_FINAL_RUB, ["Oremos.", J("p048.09-p048.12"), "~", *DESPEDIDA]),
    ],
    "visperas": [
        ("(Señal de la cruz)", INV_VISPERAS),
        (RUB_HIMNO, [
            "Inmenso Creador del firmamento,", "que al cielo señalaste sus fronteras,",
            "separando las aguas que fluían,", "para que juntas no se confundieran.", "~",
            R("p049.09-p049.12"), "~", R("p049.13-p049.16"), "~", R("p049.17-p049.20"), "~", R("p050.00-p050.03"),
        ]),
        ("Dichosos los que tienen hambre y sed de ser justos, porque ellos quedarán saciados. (Mt 5, 6)", [
            ANT_V1, "~", R("p050.11-p050.27"), "~", "DOX", "~", ANT_V1]),
        ("Os habéis acercado al monte de Sión, ciudad del Dios vivo. (Hb 12, 22)", [
            ANT_V2, "~", R("p051.06-p051.20"), "~", "DOX", "~", ANT_V2]),
        (None, [ANT_V3, "~", R("p052.04-p052.04"), R("p052.06-p052.29"), "~", "DOX", "~", ANT_V3]),
        ("De la 1 carta de san Pablo a los Colosenses", [J("p053.02-p053.07")]),
        ("(Sentados; de pie y con inclinación para el Gloria)", [
            "V. Sáname Señor, porque he pecado contra ti.", "R. Sáname Señor, porque he pecado contra ti.",
            "V. Yo dije Señor, ten misericordia.", "R. Porque he pecado contra ti.",
            "V. Gloria al Padre y al Hijo y al Espíritu Santo.", "R. Sáname Señor, porque he pecado contra ti.",
        ]),
        (RUB_EVANG, [ANT_MAG, "~", *MAGNIFICAT, "~", ANT_MAG]),
        (None, [
            J("p053.19-p053.20"), R("p053.21-p053.21"), "~",
            R("p053.22-p053.23"), "~", R("p053.24-p053.25"), "~", R("p053.26-p053.27"), "~",
            R("p054.00-p054.01"), "~", J("p054.02-p054.03"), "~", J("p054.04-p054.06"), "~",
            "(Se pueden añadir algunas intenciones libres.)", "~",
            R("p054.08-p054.09"), "~", R("p054.10-p054.10"),
        ]),
        PADRE_NUESTRO,
        (ORACION_FINAL_RUB, ["Oremos.", J("p054.25-p054.28"), "~", *DESPEDIDA]),
    ],
}

# Cortes de estrofa que el borrador no detectó (renglón normal después de uno ancho, o inicio
# de página: el libro no parte estrofas entre páginas). Verificados en la imagen.
CORTES = {
    # Invitatorio (mismos cortes que el de Domingo)
    "p037.18", "p037.22", "p038.00", "p038.02", "p038.04",
    # Salmo 5, Cántico 1 Cro 29, Salmo 28
    "p039.22", "p040.00", "p040.23", "p040.27", "p040.29", "p041.00", "p041.17", "p042.00",
    # Hora Intermedia: Salmo 18 B, Salmo 7
    "p045.10", "p046.00", "p046.19", "p046.26", "p046.30", "p047.08",
    # Vísperas: Salmo 10, Salmo 14, Cántico de Efesios
    "p050.14", "p050.18", "p051.16", "p052.22", "p052.25",
}
