"""
Letra canónica (coro) de Martes I. Ver canon_domingo.py para los criterios.

Elementos: texto literal, "~", "DOX", R(rango) = líneas del OCR del coro,
J(rango) = renglones de prosa unidos en una línea. A las líneas del OCR se
aplican ocr_fixes.FIXES_COMUNES + FIXES (de este día), todas verificadas
contra la imagen.

Se dejan como están en el libro impreso (no son errores de OCR):
"es, y no invocan al Señor?" (Sal 13), "El Señor esté con nosotros" (Hora
Intermedia), "tu Hijo.. Amén" (Laudes), "que dan vida,de toda cosa" (himno de
Vísperas).
"""

from canon_domingo import BENEDICTUS, MAGNIFICAT, PADRE_NUESTRO, RUB_HIMNO, INV_VISPERAS


def R(r):
    return ("R", r)


def J(r):
    return ("J", r)


# Errores de OCR del coro de este día, verificados contra la imagen
FIXES = [
    (r"porque él Lo hizo", "porque él lo hizo"),
    (r'^"No endurezcáis el corazón como en Meribá$', '"No endurezcáis el corazón como en Meribá,'),
    (r"^4le hará", "4 le hará"),
    (r"^4va a entrar", "4 va a entrar"),
    (r"^\+él azota", "+ él azota"),
    (r"^\+Si volvéis", "+ Si volvéis"),
    (r"^\+Yo le doy", "+ Yo le doy"),
    (r"verguenza", "vergüenza"),
    (r"ojos y Útiles a tu designio", "ojos y útiles a tu designio"),
    (r"acudamos a nuestro Padre$", "acudamos a nuestro Padre:"),
    # indicación "REP. ANT." (repetir antífona) del libro de acordes copiada en la doxología
    (r" REP\.ANT\.,?$", ""),
]

# Cortes de estrofa que el borrador no detectó (renglón normal después de uno ancho, o
# inicio de página: este libro no parte estrofas entre páginas). Verificados en la imagen.
CORTES = {
    # Invitatorio
    "p055.15", "p055.21", "p055.25", "p056.00", "p056.02",
    # Salmo 23
    "p057.18", "p057.20", "p058.00",
    # Cántico de Tobías
    "p058.23", "p059.00", "p059.26",
    # Salmo 32
    "p060.19", "p060.23", "p060.27", "p061.00", "p061.02", "p061.08", "p061.12",
    # Hora Intermedia: Salmo 118, Salmo 12, Salmo 13
    "p065.11", "p066.00", "p066.25", "p067.00",
    # Vísperas: himno, Salmo 19, Cántico del Apocalipsis
    "p068.13", "p068.17", "p069.00", "p069.24", "p070.00", "p071.18",
}

# Cortes falsos: espacio de diagramación (pie de página) dentro de una estrofa de 4 versos.
SIN_CORTES = {"p056.23", "p057.03"}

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

ANT_INV = "Ant. Al Señor, al gran rey * venid adorémosle."
ANT_L1 = "Ant. El hombre de manos inocentes y puro corazón * subirá al monte del Señor."
ANT_L2 = "Ant. Ensalzad con vuestras obras * al rey de los siglos."
ANT_L3 = "Ant. El Señor * merece la alabanza de los buenos."
ANT_BEN = "Ant. El Señor nos suscitó una fuerza de salvación, según lo había predicho por boca de sus profetas."
ANT_HI = "Ant. Dichoso el que anda * por los senderos del Señor."
ANT_V1 = "Ant. El Señor * da la victoria a su Ungido."
ANT_V2 = "Ant. Al son de instrumentos * cantaremos tu poder."
ANT_V3 = "Ant. Has hecho de nosotros Señor * un reino de sacerdotes para nuestro Dios."
ANT_MAG = "Ant. Se alegra mi espíritu en Dios mi salvador."

HORAS = {
    "laudes": [
        ("(Señal de la cruz sobre los labios)", ["V. Señor, abre mis labios", "R. Y mi boca proclamará tu alabanza."]),
        (None, [
            ANT_INV, "~", R("p055.10-p055.10"), R("p055.12-p055.27"), R("p056.00-p056.07"), "~",
            "DOX", "~", ANT_INV,
        ]),
        ("Si no es la primera oración del día. (Señal de la cruz)", INV_VISPERAS),
        (RUB_HIMNO, [
            "Oh Jesús tú eres fuente de la vida,", "y la luz que hacia el Padre nos conduce:",
            "que en la nueva jornada de trabajo,", "a tu Paz se dirijan nuestros pasos.", "~",
            R("p056.20-p056.23"), "~", R("p057.00-p057.03"),
        ]),
        ("Las puertas del cielo se abren ante Cristo, que como hombre sube al cielo. (S. Ireneo)", [
            ANT_L1, "~", R("p057.14-p058.11"), "~", "DOX", "~", ANT_L1]),
        ("Bendito sea Dios, Padre de nuestro Señor Jesucristo, que en su gran misericordia nos ha hecho nacer "
         "de nuevo para una esperanza viva. (1 Pe 1, 3)", [
            ANT_L2, "~", R("p058.21-p058.25"), R("p059.00-p059.29"), "~", "DOX", "~", ANT_L2]),
        ("Por la Palabra empezaron a existir todas las cosas. (Jn 1, 3)", [
            ANT_L3, "~", R("p060.05-p061.17"), "~", "DOX", "~", ANT_L3]),
        ("De la carta de san Pablo a los Romanos 13, 11b. 12-13a", [J("p061.22-p061.24")]),
        ("(Sentados; de pie y con inclinación para el Gloria)", [
            "V. Dios mío mi escudo y peña / en que me amparo.", "R. Dios mío mi escudo y peña / en que me amparo.",
            "V. Mi alcázar mi libertador.", "R. en que me amparo.",
            "V. Gloria al Padre, y al Hijo, / y al Espíritu Santo.", "R. Dios mío mi escudo y peña / en que me amparo.",
        ]),
        (RUB_EVANG, [ANT_BEN, "~", *BENEDICTUS, "~", ANT_BEN]),
        (RUB_PRECES, ["Kyrie eleison.", "Christe eleison.", "Kyrie eleison.", "~",
                      "Respuesta a las preces: Señor, escúchanos."]),
        PADRE_NUESTRO,
        (ORACION_FINAL_RUB, ["Oremos.", J("p063.16-p063.19"), "~", *DESPEDIDA]),
    ],
    "hora-intermedia": [
        ("(Señal de la cruz)", INV_VISPERAS),
        (RUB_HIMNO, [
            "Tú que riges potente el universo,", "la alternancia de tiempos y sucesos;",
            "de ti viene el fulgor de la mañana", "y tú das plenitud al mediodía.", "~",
            R("p064.10-p064.17"),
        ]),
        ("El amor de Dios consiste en guardar sus mandamientos. (1 Jn 5, 3). "
         "No se repite la antífona (primer y segundo salmo de la Hora Intermedia).", [
            ANT_HI, "~", R("p065.03-p065.18"), "~", "DOX"]),
        ("El Dios de la esperanza os colme de todo gozo. (Rm 15, 13). No se repite la antífona.", [
            R("p065.24-p066.07"), "~", "DOX"]),
        ("Donde abundó el pecado, sobreabundó la gracia. (Rm 5, 20)", [
            R("p066.13-p067.03"), "~", "DOX", "~", ANT_HI]),
        ("Del libro de los Proverbios 3, 13-15", [J("p067.08-p067.10")]),
        ("(Sentados; de pie para el Gloria)", [
            "V. Te gusta un corazón sincero.", "R. En mi interior me inculcas sabiduría."]),
        PADRE_NUESTRO,
        (ORACION_FINAL_RUB, ["Oremos.", J("p067.20-p067.23"), "~",
                             "V. Bendigamos al Señor.", "R. Demos gracias a Dios.", "~",
                             "V. El Señor esté con nosotros.", "R. Y con nuestros hermanos ausentes."]),
    ],
    "visperas": [
        ("(Señal de la cruz)", INV_VISPERAS),
        (RUB_HIMNO, [
            "Oh Creador fecundo de la tierra,", "que contuviste el ímpetu del agua,",
            "y separándola de este suelo,", "al mundo diste firme consistencia.", "~",
            R("p068.09-p069.03"),
        ]),
        ("Cuando invoquen el nombre del Señor se salvarán. (Hch 2, 21)", [
            ANT_V1, "~", R("p069.13-p070.07"), "~", "DOX", "~", ANT_V1]),
        ("El Señor resucitado recibió la vida, años que se prolongan sin término. (S. Ireneo)", [
            ANT_V2, "~", R("p070.15-p070.30"), "~", "DOX", "~", ANT_V2]),
        (None, [ANT_V3, "~", R("p071.07-p071.20"), "~", "DOX", "~", ANT_V3]),
        ("De la primera carta de san Juan 3, 1-2", [J("p071.26-p072.01")]),
        ("(Sentados; de pie y con inclinación para el Gloria)", [
            "V. Tu palabra Señor es eterna, / más estable que el cielo.",
            "R. Tu palabra Señor es eterna, / más estable que el cielo.",
            "V. Tu fidelidad de generación en generación", "R. más estable que el cielo.",
            "V. Gloria al Padre, y al Hijo, / y al Espíritu Santo.",
            "R. Tu palabra Señor es eterna, / más estable que el cielo.",
        ]),
        (RUB_EVANG, [ANT_MAG, "~", *MAGNIFICAT, "~", ANT_MAG]),
        ("Respuesta cantada (solo en partitura): «Señor, escúchanos».", [
            J("p072.20-p072.21"), R("p072.22-p072.22"), "~",
            J("p072.23-p072.24"), J("p072.25-p072.26"), "~",
            R("p072.27-p072.27"), J("p072.28-p072.29"), "~",
            R("p072.30-p072.31"), "~", R("p072.32-p072.33"), "~",
            J("p073.00-p073.01"), "~", J("p073.02-p073.04"), "~",
            "(Se pueden añadir algunas intenciones libres.)", "~",
            R("p073.06-p073.07"), "~", R("p073.08-p073.08"),
        ]),
        PADRE_NUESTRO,
        (ORACION_FINAL_RUB, ["Oremos.", J("p073.24-p073.28"), "~", *DESPEDIDA]),
    ],
}
