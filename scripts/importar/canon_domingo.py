"""
Letra canónica (coro) de Domingo I, corregida tras revisión visual.

Base: OCR del libro de coro. Cambios respecto del OCR, todos verificados
contra la imagen de la página:
  - errores de separación del OCR ("Á ti"->"A ti", "2a voz"->"2 a voz",
    "1Atigrito"->"1 A ti grito", "4enel"->"4 en el", "alos"->"a los",
    "lsrael"->"Israel", "Túeres"->"Tú eres", "Tufidelidad"->"Tu fidelidad"…)
  - marcas V. / R. que el OCR no leyó
  - antífonas que el libro parte en dos renglones -> una línea "Ant. …"
  - encabezados, posturas y epígrafes -> rúbrica de la parte
  - prosa (lectura, preces, oración) -> renglones unidos por oración
  - partes que solo están en partitura -> letra transcrita de las sílabas
    (marcado en la rúbrica)
La doxología completa la agrega normalizar_fuente.py desde el libro de acordes.

Cada parte: (rúbrica, [líneas]); "~" = corte de estrofa. "DOX" = mantener
la doxología ya completada en el archivo.
"""

INV_VISPERAS = [
    "V. Dios mío, ven en mi auxilio.",
    "R. Señor, date prisa en socorrerme.",
    "Gloria al Padre, y al Hijo, y al Espíritu Santo.",
    "Como era en el principio, ahora y siempre",
    "por los siglos de los siglos. Amén. (Aleluya)",
]

PADRE_NUESTRO = (
    "Solo en partitura en ambos libros: letra transcrita de las sílabas. "
    "En el libro de acordes hay dos versiones (MIM y REM) cuyos acordes están sobre el pentagrama y no se cargaron.",
    [
        "Padre nuestro que estás en el cielo, santificado sea tu nombre, venga a nosotros tu reino,",
        "hágase tu voluntad en la tierra como en el cielo. Danos hoy nuestro pan de cada día,",
        "perdona nuestras ofensas, como también nosotros perdonamos a los que nos ofenden;",
        "no nos dejes caer en la tentación, y líbranos del mal.",
    ],
)

ORACION_DOMINICAL = (
    "Señor Dios, que unes en un mismo sentir los corazones de los que te aman, impulsa a tu pueblo a amar "
    "lo que pides y a desear lo que prometes, para que, en medio de la inestabilidad de las cosas humanas, "
    "estén firmemente anclados nuestros corazones en el deseo de la verdadera felicidad. Por Cristo nuestro Señor."
)

ORACION_FINAL = (
    "La oración conclusiva se toma del domingo correspondiente. En caso de no contar con ella, se sugiere la siguiente. "
    "«Oremos» y «Amén» se cantan (solo en partitura).",
    [
        "Oremos.",
        ORACION_DOMINICAL,
        "Amén.",
        "~",
        "V. Bendigamos al Señor.",
        "R. Demos gracias a Dios.",
        "~",
        "V. El Señor está con nosotros.",
        "R. Y con nuestros hermanos ausentes.",
    ],
)

MAGNIFICAT = [
    "Proclama mi alma la grandeza del Señor,",
    "se alegra mi espíritu en Dios mi salvador;",
    "porque ha mirado la humillación de su esclava.",
    "~",
    "1 Desde ahora me felicitarán todas las generaciones",
    "3 porque el Poderoso ha hecho obras grandes por mí:",
    "Su nombre es santo",
    "y su misericordia llega a sus fieles",
    "de generación en generación.",
    "~",
    "Él hace proezas con su brazo:",
    "dispersa a los soberbios de corazón,",
    "derriba del trono a los poderosos",
    "~",
    "enaltece a los humildes,",
    "a los hambrientos los colma de bienes",
    "y a los ricos los despide vacíos.",
    "~",
    "1 Auxilia a Israel su siervo,",
    "3 acordándose de su misericordia",
    "1 -como lo había prometido a nuestros padres-",
    "3 en favor de Abraham y su descendencia por siempre.",
    "~",
    "DOX",
]

ANT_MAGNIFICAT = "Ant. Donde están dos o tres reunidos en mi nombre, allí estoy yo en medio de ellos. Aleluya."
RUB_MAGNIFICAT = (
    "(De pie, vueltos hacia el altar; señal de la cruz al comenzar). La antífona se toma del domingo correspondiente; "
    "en caso de no contar con ella, se sugiere la de aquí (solo en partitura: letra transcrita)."
)

RUB_HIMNO = (
    "La primera estrofa está solo en partitura en ambos libros: letra transcrita de las sílabas "
    "(sus acordes están sobre el pentagrama y no se cargaron)."
)

HORAS = {
    "primeras-visperas": [
        ("(Señal de la cruz)", INV_VISPERAS),
        (RUB_HIMNO, [
            "Oh Creador de todo cuanto existe,", "Tú que guías los tiempos y sus signos:", "la semana que hoy su curso acaba", "vuelve a la eternidad de donde vino.", "~",
            "De luz y gloria al día lo revistes", "con el brillo del sol resplandeciente",
            "y apacientas en el jardín del sueño", "al hombre hacia la noche y el silencio.", "~",
            "Oh Dios eterno, a ti solo adoramos", "y de tu eternidad himno entonamos;",
            "a ti, Señor, hoy día devolvemos", "el tiempo recibido de tu mano.", "~",
            "A ti con todo el ser pertenecemos", "con la sangre de Cristo nos compraste;",
            "haz que siempre en la vida con pureza", "y amor filial podamos alabarte.", "~",
            "Y cuando en torno nuestro se oscurezca", "nuestra luz, nuestro guía sé tú mismo;",
            "que ninguna luz falsa nos engañe", "haciéndonos errar en el camino.", "~",
            "De ti también, Jesús, hoy suplicamos", "el perdón y la gracia a tus creyentes;",
            "nuestra fe y esperanza permanezcan", "en el quieto descanso de tu muerte.", "~",
            "Desde la Cruz tu mano nos bendiga", "y acompañe a lo largo del camino,",
            "y al final escuchemos tu saludo:", "“La paz sea contigo, peregrino”", "~",
            "Al Creador y Padre omnipotente,", "al Señor de los tiempos, Jesucristo,",
            "y al que en todo momento nos consuela,", "la gloria y alabanza por los siglos.", "Amén.",
        ]),
        ("El humo del incienso subió a la presencia de Dios, de mano del ángel, en representación de las oraciones de los santos. (Ap 8, 4)", [
            "Ant. Suba mi oración, Señor, * como incienso en tu presencia.", "~",
            "Señor, te estoy llamando, ven de prisa,", "escucha mi voz cuándo te llamo.",
            "Suba mi oración como incienso en tu presencia,", "el alzar de mis manos, como ofrenda de la tarde", "~",
            "Coloca, Señor, una guardia en mi boca,", "un centinela a la puerta de mis labios;",
            "no dejes inclinarse mi corazón a la maldad,", "a cometer crímenes y delitos;", "~",
            "1 ni que con los hombres malvados,", "4 participe en banquetes.", "~",
            "1 Que el justo me golpee, que el bueno me reprenda,",
            "2 pero que el ungiento del impío no perfume mi cabeza;", "4 yo opondré mi oración a su malicia.", "~",
            "Sus jefes cayeron despeñados,", "aunque escucharon mis palabras amables;",
            "como una piedra de molino, rota por tierra,", "están esparcidos nuestros huesos a la boca de la tumba.", "~",
            "Señor, mis ojos están vueltos a ti,", "en ti me refugio, no me dejes indefenso;",
            "guárdame del lazo que me han tendido,", "de la trampa de los malhechores.", "~",
            "DOX", "~",
            "Ant. Suba mi oración, Señor, * como incienso en tu presencia.",
        ]),
        ("Todo lo que describe el salmo se realizó en el Señor durante su pasión. (S. Hilario)", [
            "Ant. Tú eres mi refugio y mi heredad, Señor, * en el país de la vida.", "~",
            "1 A voz en grito clamo al Señor,", "2 a voz en grito suplico al Señor;",
            "+ desahogo ante él mis afanes, +", "3 expongo ante él mi angustia,", "4 mientras me va faltando el aliento.", "~",
            "1 Pero tú conoces mis senderos,", "2 y que en el camino por donde avanzo", "4 me han escondido una trampa.", "~",
            "Me vuelvo a la derecha y miro:", "nadie me hace caso;", "no tengo adónde huir,", "nadie mira por mi vida.", "~",
            "1 A ti grito, Señor;", "2 te digo: “Tú eres mi refugio", "4 y mi heredad en el país de la vida”.", "~",
            "Atiende a mis clamores,", "que estoy agotado;", "líbrame de mis perseguidores,", "que son más fuertes que yo.", "~",
            "Sácame de la prisión,", "y daré gracias a tu nombre", "me rodearán los justos", "cuando me devuelvas tu favor.", "~",
            "DOX", "~",
            "Ant. Tú eres mi refugio y mi heredad, Señor, * en el país de la vida.",
        ]),
        (None, [
            "Ant. El Señor Jesús se rebajó; * por eso Dios lo levantó sobre todo por los siglos de los siglos.", "~",
            "Cristo, a pesar de su condición divina,", "no hizo alarde de su categoría de Dios;",
            "al contrario, se anonadó a sí mismo,", "y tomó la condición de esclavo", "pasando por uno de tantos.", "~",
            "1 Y así, actuando como un hombre cualquiera,", "2 se rebajó hasta someterse incluso a la muerte", "3 y una muerte de cruz.", "~",
            "1 Por eso Dios lo levantó sobre todo", "2 y le concedió el Nombre sobre todo nombre”;",
            "3 de modo que al nombre de Jesús toda rodilla se doble", "4 en el cielo, en la tierra, en el abismo",
            "+ y toda lengua proclame: +", "5 Jesucristo es Señor, para gloria de Dios Padre.", "~",
            "DOX", "~",
            "Ant. El Señor Jesús se rebajó; * por eso Dios lo levantó sobre todo por los siglos de los siglos.",
        ]),
        ("De la carta de san Pablo a los Romanos 11, 33-36", [
            "¡Qué abismo de riqueza es la sabiduría y ciencia de Dios! ¡Qué insoldables son sus juicios y qué irrastreables sus caminos! "
            "¿Quién ha conocido jamás la mente del Señor? ¿Quién ha sido su consejero? ¿Quién le ha dado primero, para que él le devuelva? "
            "Él es origen, camino y término de todo. A él la gloria por los siglos. Amén.",
        ]),
        ("(Sentados; de pie y con inclinación para el Gloria)", [
            "V. Cuántas son / tus obras, Señor.", "R. Cuántas son / tus obras, Señor.",
            "V. Y todas las hiciste con sabiduría.", "R. tus obras, Señor.",
            "V. Gloria al Padre, y al Hijo, / y al Espíritu Santo.", "R. Cuántas son / tus obras, Señor.",
        ]),
        (RUB_MAGNIFICAT, [ANT_MAGNIFICAT, "~", *MAGNIFICAT, "~", ANT_MAGNIFICAT]),
        (None, [
            "Glorifiquemos a Dios, Padre, Hijo y Espíritu Santo, y supliquémosle diciendo:",
            "Escucha a tu pueblo, Señor.", "~",
            "Padre todopoderoso, haz que abunde en la tierra la justicia", "—y que tu pueblo se alegre en la paz.", "~",
            "Que todos los pueblos entren a formar parte en tu reino", "—y que el pueblo judío sea salvado.", "~",
            "Que los esposos cumplan tu voluntad, vivan en concordia", "—y que sean siempre fieles en su mutuo amor.", "~",
            "Recompensa, Señor, a nuestros bienhechores", "—y concédeles la vida eterna.", "~",
            "Por el Papa N., por nuestro obispo N. y sus intenciones. (Si no hay otra petición por ellos)", "~",
            "Bendice y santifica al Movimiento Manquehue, a los monasterios de la Congregación Benedictina Inglesa "
            "y a todos los que en el mundo sirven según la Regla de san Benito.", "~",
            "(Se pueden añadir algunas intenciones libres.)", "~",
            "Acoge con amor a los que han muerto víctimas del odio, la violencia y la guerra", "—y dales un descanso eterno.", "~",
            "Movidos por el Espíritu Santo, dirijamos al Padre la oración que Cristo nos enseñó:",
        ]),
        PADRE_NUESTRO,
        ORACION_FINAL,
    ],
}

BENEDICTUS = [
    "Bendito sea el Señor, Dios de Israel,", "porque ha visitado y redimido a su pueblo,",
    "suscitándonos una fuerza de salvación", "en la casa de David, su siervo,",
    "según lo había predicho desde antiguo", "por boca de sus santos profetas.", "~",
    "1 Es la salvación que nos libra de nuestros enemigos", "2 y de la mano de todos los que nos odian;",
    "1 ha realizado así la misericordia que tuvo", "con nuestros padres, +", "recordando su santa alianza",
    "2 y el juramento que juró a nuestro padre Abraham.", "~",
    "Para concedernos que, libres de temor,", "arrancados de la mano de los enemigos,",
    "le sirvamos con santidad y justicia,", "en su presencia, todos nuestros días.", "~",
    "1 Y a ti, niño, te llamarán profeta del Altísimo, +", "porque irás delante del Señor",
    "2 a preparar sus caminos,", "1 anunciando a su pueblo la salvación,", "2 el perdón de sus pecados.", "~",
    "Por la entrañable misericordia de nuestro Dios,", "nos visitará el sol que nace de lo alto,",
    "para iluminar a los que viven en tiniebla", "y en sombra de muerte,",
    "para guiar nuestros pasos", "por el camino de la paz.", "~",
    "DOX",
]
ANT_BENEDICTUS = "Ant. Señor, ¿a quién vamos a acudir? Tú tienes palabras de vida eterna. Aleluya."

HORAS["laudes"] = [
    ("(Señal de la cruz sobre los labios)", [
        "V. Señor, abre mis labios",
        "R. Y mi boca proclamará tu alabanza.",
    ]),
    (None, [
        "Ant. Venid, aclamemos al Señor, * demos vítores a la Roca que nos salva. Aleluya.", "~",
        "Venid, aclamemos al Señor,", "demos vítores a la Roca que nos salva;",
        "entremos a su presencia dándole gracias,", "aclamándolo con cantos.", "~",
        "Porque el Señor es un Dios grande,", "soberano de todos los dioses:",
        "tiene en su mano las simas de la tierra,", "son suyas las cumbres de los montes.", "~",
        "1 Suyo es el mar, porque él lo hizo,", "4 la tierra firme que modelaron sus manos.", "~",
        "Venid, postrémonos por tierra,", "bendiciendo al Señor, creador nuestro.",
        "Porque él es nuestro Dios.", "y nosotros su pueblo, el rebaño que él guía.", "~",
        "1 Ojalá escuchéis hoy su voz:", "2 \"No endurezcáis el corazón como en Meribá,", "4 como el día de Masá en el desierto:", "~",
        "1 cuando vuestros padres me pusieron a prueba,", "4 y dudaron de mí, aunque habían visto mis obras.", "~",
        "1 Durante cuarenta años", "4 aquella generación me repugnó, y dije:", "~",
        "'Es un pueblo de corazón extraviado,", "que no reconoce mi camino;",
        "por eso he jurado en mi cólera", "que no entrarán en mi descanso' \".", "~",
        "DOX", "~",
        "Ant. Venid, aclamemos al Señor, * demos vítores a la Roca que nos salva. Aleluya.",
    ]),
    ("(Señal de la cruz)", INV_VISPERAS),
    (RUB_HIMNO, [
        "Ya la aurora del día resplandece,", "la luz santa del día del Señor,", "consagrado, Jesús, por el misterio", "de la gloria de tu Resurrección.", "~",
        "Resucita, Señor, junto contigo", "nuestras almas para la eterna vida",
        "de la muerte segunda liberados", "nuestros cuerpos también para ti vivan.", "~",
        "Cuando vengas en gloria sobre nubes,", "a tu encuentro salgamos, Jesucristo,",
        "y reinemos de todo pueblo y lengua", "vencedores, contigo por los siglos.", "~",
        "Nuestro cuerpo mortal se transfigure,", "contemplando la gloria de tu rostro,",
        "y veamos en él a Dios el Padre,", "pues tú eres su resplandor glorioso.", "~",
        "Sea nuestro cantar en este día,", "una sola alabanza de tu Nombre,",
        "y vivamos con paz y acción de gracias", "por tu inmensa bondad hacia los hombres.", "~",
        "Hoy nos llamas, Jesús, hacia tu mesa,", "para darnos el Pan de tu Palabra,",
        "y formados por ella como hermanos,", "admitirnos al signo de tu Alianza.", "~",
        "A ti damos la gloria, Jesucristo,", "que de entre los muertos resurgiste,",
        "a tu Padre y al Espíritu Santo,", "por los siglos y siglos infinitos.", "Amén.",
    ]),
    ("Madruga por Dios todo el que rechaza las obras de las tinieblas.", [
        "Ant. Por ti madrugo, Dios mío, * para contemplar tu fuerza y tu gloria. Aleluya. (No en Cuaresma)", "~",
        "¡Oh Dios!, tú eres mi Dios, por ti madrugo,", "mi alma está sedienta de ti;",
        "mi carne tiene ansia de ti,", "como tierra reseca, agostada, sin agua.", "~",
        "¡Cómo te contemplaba en el santuario", "viendo tu fuerza y tu gloria!",
        "Tu gracia vale más que la vida,", "te alabarán mis labios.", "~",
        "Toda mi vida te bendeciré", "y alzaré las manos invocándote.",
        "Me saciaré de manjares exquisitos,", "y mis labios te alabarán jubilosos.", "~",
        "En el lecho me acuerdo de ti", "y velando medito en ti,",
        "porque fuiste mi auxilio,", "y a la sombra de tus alas canto con júbilo;", "~",
        "1 mi alma está unida a ti", "4 y tu diestra me sostiene.", "~",
        # el coro no trae doxología aquí; por decisión del usuario (23-12-2026) se agrega la del libro de acordes
        # (p019.23-26, verificada contra la imagen), igual que en los demás salmos
        "Gloria al Padre y al Hijo,", "Y al Espíritu Santo.",
        "Como era en el principio, ahora y siempre.", "Por los siglos de los siglos. Amén.", "~",
        "Ant. Por ti madrugo, Dios mío, * para contemplar tu fuerza y tu gloria. Aleluya.",
    ]),
    ("Alabad al Señor, sus siervos todos. (Ap 19, 5)", [
        "Ant. En medio de las llamas, los tres jóvenes, unánimes, cantaban: * “Bendito sea el Señor.” Aleluya.", "~",
        "Creaturas todas del Señor, bendecid al Señor,", "ensalzadlo con himnos por los siglos.", "~",
        "Ángeles del Señor, bendecid al Señor;", "cielos, bendecid al Señor.", "~",
        "Aguas del espacio, bendecid al Señor;", "ejércitos del Señor, bendecid al Señor.", "~",
        "Sol y luna, bendecid al Señor;", "astros del cielo, bendecid al Señor.", "~",
        "Lluvia y rocío, bendecid al Señor;", "vientos todos, bendecid al Señor.", "~",
        "Fuego y calor, bendecid al Señor;", "fríos y heladas, bendecid al Señor.", "~",
        "Rocíos y nevadas, bendecid al Señor;", "témpanos y hielos, bendecid al Señor.", "~",
        "Hijos de los hombres, bendecid al Señor;", "bendiga Israel al Señor.", "~",
        "Sacerdotes del Señor, bendecid al Señor;", "siervos del Señor, bendecid al Señor.", "~",
        "Almas y espíritus justos, bendecid al Señor;", "santos y humildes de corazón, bendecid al Señor.", "~",
        "Ananías, Azarías y Misael, bendecid al Señor,", "ensalzadlo con himnos por los siglos.", "~",
        "Bendigamos al Padre, al Hijo y al Espíritu Santo,", "ensalcémoslo con himnos por los siglos.", "~",
        "Bendito el Señor en la bóveda del cielo,", "alabado y glorioso y ensalzado por los siglos.", "~",
        "Escarchas y nieves, bendecid al Señor;", "noche y día, bendecid al Señor.", "~",
        "Luz y tinieblas, bendecid al Señor;", "rayos y nubes, bendecid al Señor.", "~",
        "Bendiga la tierra al Señor,", "ensálcelo con himnos por los siglos.", "~",
        "Montes y cumbres, bendecid al Señor;", "cuanto germina en la tierra, bendiga al Señor.", "~",
        "Manantiales, bendecid al Señor;", "mares y ríos, bendecid al Señor.", "~",
        "Cetáceos y peces, bendecid al Señor;", "aves del cielo, bendecid al Señor.", "~",
        "Fieras y ganados, bendecid al Señor,", "ensalzadlo con himnos por los siglos.", "~",
        "Ant. En medio de las llamas, los tres jóvenes, unánimes, cantaban: * “Bendito sea el Señor.” Aleluya.",
    ]),
    ("Los hijos de la Iglesia, nuevo pueblo de Dios, se alegran en su Rey, Cristo, el Señor. (Hesiquio)", [
        "Ant. Que el pueblo de Dios * se alegre por su Rey. Aleluya.", "~",
        "Cantad al Señor un cántico nuevo,", "resuene su alabanza en la asamblea de los fieles;",
        "que se alegre Israel por su Creador,", "los hijos de Sion por su Rey.", "~",
        "Alabad su nombre con danzas,", "cantadle con tambores y cítaras;",
        "porque el Señor ama a su pueblo", "y adorna con la victoria a los humildes.", "~",
        "Que los fieles festejen su gloria", "y canten jubilosos en filas:",
        "con vítores a Dios en la boca", "y espadas de dos filos en las manos:", "~",
        "para tomar venganza de los pueblos", "y aplicar el castigo a las naciones,",
        "sujetando a los reyes con argollas,", "a los nobles con esposas de hierro.", "~",
        "1 Ejecutar la sentencia dictada", "4 es un honor para todos sus fieles.", "~",
        "DOX", "~",
        "Ant. Que el pueblo de Dios * se alegre por su Rey. Aleluya.",
    ]),
    ("Del libro de la Apocalipsis 7, 10.12", [
        "¡La salvación es de nuestro Dios, que está sentado en el trono, y del Cordero! La bendición, y la gloria, "
        "y la sabiduría, y la acción de gracias, y el honor, el poder, y la fuerza, son de nuestro Dios por los siglos de los siglos. Amén.",
    ]),
    ("(Sentados; de pie y con inclinación para el Gloria)", [
        "V. Cristo, Hijo de Dios vivo, / ten piedad de nosotros.", "R. Cristo, Hijo de Dios vivo, / ten piedad de nosotros.",
        "V. Tú que estás sentado a la derecha del Padre.", "R. ten piedad de nosotros.",
        "V. Gloria al Padre, y al Hijo, / y al Espíritu Santo.", "R. Cristo, Hijo de Dios vivo, / ten piedad de nosotros.",
    ]),
    ("(De pie, vueltos hacia el altar; señal de la cruz al comenzar). La antífona se toma del domingo de la semana del año "
     "correspondiente; en caso de no contar con ella, se sugiere la de aquí (solo en partitura: letra transcrita).",
     [ANT_BENEDICTUS, "~", *BENEDICTUS, "~", ANT_BENEDICTUS]),
    ("Kyrie y respuesta a las preces: solo en partitura en el libro de coro (letra transcrita).", [
        "Kyrie eleison.", "Christe eleison.", "Kyrie eleison.", "~",
        "Respuesta a las preces: Por tu victoria, sálvanos, Señor.",
    ]),
    PADRE_NUESTRO,
    ORACION_FINAL,
]

ANT_117 = "Ant. Es bueno refugiarse en el Señor, * porque es eterna su misericordia. Aleluya."

HORAS["hora-intermedia"] = [
    ("(Señal de la cruz)", INV_VISPERAS),
    (RUB_HIMNO, [
        "Tú que riges potente el universo,", "la alternancia de tiempos y sucesos;", "de ti viene el fulgor de la mañana", "y tú das plenitud al mediodía.", "~",
        "Líbranos del ardor de la discordia,", "del calor de este fuego pernicioso,",
        "da salud a los cuerpos fatigados", "y la paz verdadera a nuestras almas.", "~",
        "Gloria a ti, Padre Santo Omnipotente,", "y a Jesús Redentor del Universo,",
        "al Espíritu, vida de los hombres,", "que en todo lugar reináis y tiempo.",
    ]),
    ("Jesús es la piedra que desechasteis vosotros, los arquitectos, y que se ha convertido en piedra angular. (Hch 4, 11). "
     "No se repite la antífona (en la Hora Intermedia, ni después del primer ni del segundo salmo).", [
        ANT_117, "~",
        "Dad gracias al Señor porque es bueno,", "porque es eterna su misericordia.", "~",
        "Diga la casa de Israel:", "eterna es su misericordia.", "~",
        "Diga la casa de Aarón:", "eterna es su misericordia.", "~",
        "Digan los fieles del Señor:", "eterna es su misericordia.", "~",
        "En el peligro grité al Señor:", "y me escuchó, poniéndome a salvo.", "~",
        "El Señor está conmigo: no temo;", "¿qué podrá hacerme el hombre?",
        "El Señor está conmigo y me auxilia,", "veré la derrota de mis adversarios.", "~",
        "Mejor es refugiarse en el Señor", "que fiarse de los hombres,",
        "mejor es refugiarse en el Señor", "que confiar en los magnates.", "~",
        "DOX",
    ]),
    ("No se repite la antífona.", [
        "Todos los pueblos me rodeaban,", "en el nombre del Señor los rechacé;",
        "me rodeaban cerrando el cerco,", "en el nombre del Señor los rechacé;",
        "me rodeaban como avispas,", "ardiendo como fuego en las zarzas,", "en el nombre del Señor los rechacé.", "~",
        "Empujaban y empujaban para derribarme,", "pero el Señor me ayudó;",
        "el Señor es mi fuerza y mi energía,", "él es mi salvación.", "~",
        "Escuchad: hay cantos de victoria", "en las tiendas de los justos:",
        "+“La diestra del Señor es poderosa, +", "la diestra del Señor es excelsa,", "la diestra del Señor es poderosa.”", "~",
        "No he de morir, viviré", "para contar las hazañas del Señor.",
        "Me castigó, me castigó el Señor,", "pero no me entregó a la muerte.", "~",
        "DOX",
    ]),
    (None, [
        "Abridme las puertas del triunfo,", "y entraré para dar gracias al Señor.",
        "Ésta es la puerta del Señor:", "los vencedores entrarán por ella.", "~",
        "Te doy gracias porque me escuchaste", "y fuiste mi salvación.",
        "La piedra que desecharon los arquitectos", "es ahora la piedra angular.", "~",
        "Es el Señor quien lo ha hecho,", "ha sido un milagro patente.",
        "Éste es el día en que actuó el Señor:", "sea nuestra alegría y nuestro gozo.", "~",
        "Señor, danos la salvación;", "Señor, danos prosperidad.", "~",
        "+ Bendito el que viene en nombre del Señor, +", "os bendecimos desde la casa del Señor;",
        "el Señor es Dios: él nos ilumina.", "~",
        "Ordenad una procesión con ramos", "hasta los ángulos del altar.", "~",
        "Tú eres mi Dios, te doy gracias;", "Dios mío, yo te ensalzo.", "~",
        "Dad gracias al Señor porque es bueno,", "porque es eterna su misericordia.", "~",
        "DOX", "~",
        ANT_117,
    ]),
    ("De la carta de san Pablo a los Gálatas 6,8", [
        "Lo que uno siembre, eso cosechará. El que siembre en su carne, de la carne cosechará corrupción; "
        "el que siembre en el Espíritu, del Espíritu cosechará vida eterna.",
    ]),
    ("(Sentados; de pie para el Gloria)", [
        "V. Tu palabra, Señor, es eterna.",
        "R. Tu fidelidad de generación en generación.",
    ]),
    PADRE_NUESTRO,
    ORACION_FINAL,
]

ANT_109 = "Ant. Desde Sión extenderá el Señor el poder de su cetro, * y reinará eternamente. Aleluya."
ANT_113 = "Ant. En presencia del Señor * se estremece la tierra. Aleluya."
ANT_AP19 = "Ant. Reina el Señor, nuestro Dios, * dueño de todo. Aleluya."

HORAS["visperas"] = [
    (None, INV_VISPERAS),
    (RUB_HIMNO, [
        "Hacedor de la luz, Tú que creaste", "la que brilla en los días de este tiempo,", "y por medio de sus primeros rayos,", "diste origen al universo entero.", "~",
        "Tú, que nos ordenaste llamar “día”", "a la tarde y mañana juntamente",
        "al venir ya las sombras de la noche", "oye nuestra oración y nuestro canto.", "~",
        "A tu pueblo en el día fuiste nube", "y en la noche radiante luz de fuego:",
        "no permitas que a causa del pecado,", "de la luz que eres Tú nos apartemos.", "~",
        "Tu Palabra, Señor, sea la fuerza", "contra todo peligro y todo daño;",
        "y al llamar a las puertas de tu cielo", "que la vida en premio recibamos.", "~",
        "Nuestra voz oye, Padre bondadoso,", "que en unión de tu hijo Jesucristo",
        "y el Espíritu Santo, vida nuestra,", "reinas y reinarás en todo siglo. Amén.",
    ]),
    ("Salmo cantado: en ambos libros está solo en partitura; letra transcrita de las sílabas, con los roles del libro de coro. "
     "El libro de acordes agrega: «Él debe reinar hasta poner todos sus enemigos bajo sus pies. (1 Co 15, 25)».", [
        ANT_109, "~",
        "(Salmista I) Oráculo del Señor a mi Señor:", "(Salmista II) Siéntate a mi derecha,",
        "(Todos) Desde Sión extenderá el Señor el poder de tu cetro:", "somete en la batalla a tus enemigos.", "~",
        "(Salmista II) \"Eres príncipe desde el día de tu nacimiento,", "entre esplendores sagrados;",
        "yo mismo te engendré como rocío,", "antes de la aurora.\"", "~",
        "(Salmista I) El Señor lo ha jurado y no se arrepiente:", "(Salmista II) \"Tú eres sacerdote eterno",
        "según el rito de Melquisedec.\"", "~",
        "(Todos) El Señor a tu derecha, el día de su ira,", "quebrantará a los reyes.", "~",
        "(Salmista I) En su camino beberá del torrente,", "por eso levantará la cabeza.", "~",
        ANT_109,
    ]),
    ("Reconoced también vosotros, los que renunciasteis al mundo, habéis salido de Egipto. (S. Agustín)", [
        ANT_113, "~",
        "Cuando Israel salió de Egipto,", "los hijos de Jacob de un pueblo balbuciente,",
        "Judá fue su santuario,", "Israel fue su dominio.", "~",
        "El mar, al verlos, huyó,", "el Jordán se echó atrás;",
        "los montes saltaron como carneros;", "las colinas, cómo corderos.", "~",
        "¿Qué te pasa, mar, que huyes,", "y a ti, Jordán, que te echas atrás?",
        "¿Y a vosotros, montes, que saltáis como carneros;", "colinas, que saltáis como corderos?", "~",
        "En presencia del Señor se estremece la tierra,", "en presencia del Dios de Jacob;",
        "que transforma las peñas en estanques,", "el pedernal en manantiales de agua.", "~",
        "DOX", "~",
        ANT_113,
    ]),
    ("Cántico cantado: en ambos libros está solo en partitura; letra transcrita de las sílabas, con los roles del libro de coro "
     "(el «Aleluya, aleluya» inicial lo repiten todos). Aviso para Cuaresma: este cántico no se reza en Cuaresma; "
     "se reemplaza por el cántico de 1 Pe 2.", [
        ANT_AP19, "~",
        "(Todos) Aleluya, aleluya.", "~",
        "(Solista) La salvación y la gloria y el poder son de nuestro Dios.",
        "(Todos) Aleluya. Porque sus juicios son verdaderos y justos. Aleluya.", "~",
        "(Solista) Alabad al Señor, sus siervos todos.",
        "(Todos) Aleluya. Los que le teméis, pequeños y grandes. Aleluya.", "~",
        "(Solista) Porque reina el Señor, nuestro Dios, dueño de todo.",
        "(Todos) Aleluya. Alegrémonos y gocemos y démosle gracias. Aleluya.", "~",
        "(Solista) Llegó la boda del Cordero.",
        "(Todos) Aleluya. Su esposa se ha embellecido. Aleluya.", "~",
        "(Todos) Aleluya. Aleluya.", "~",
        ANT_AP19,
    ]),
    ("Cántico en Cuaresma (reemplaza al cántico de Ap 19). Las antífonas son propias de los domingos I y V de Cuaresma.", [
        "Dom. I Cuar. Ya veis que subimos a Jerusalén * y todas las cosas que fueron escritas acerca del Hijo del hombre van a tener ya su cumplimiento.",
        "Dom. V Cuar. Él fue herido por nuestras rebeldías, * triturado por nuestros crímenes, por sus llagas hemos sido curados.", "~",
        "1 Cristo padeció por nosotros", "3 dejándonos un ejemplo", "4 para que sigamos sus huellas.", "~",
        "Él no cometió pecado", "ni encontraron engaño en su boca;",
        "cuando le insultaban,", "no devolvía el insulto;", "~",
        "1 en su pasión no profería amenazas", "4 al contrario, se ponía en manos del que juzga justamente.", "~",
        "Cargado con nuestros pecados subió al leño,", "para que, muertos al pecado,",
        "vivamos para la justicia.", "Sus heridas nos han curado.", "~",
        "DOX", "~",
        ANT_AP19,
    ]),
    ("De la 2 carta de san Pablo a los Corintios", [
        "Bendito sea Dios, Padre de nuestro señor Jesucristo, Padre de misericordia y Dios de todo consuelo; "
        "él nos consuela en todas nuestras luchas, para poder nosotros consolar a los que están en toda tribulación, "
        "mediante el consuelo con que nosotros somos consolados por Dios.",
    ]),
    ("(Sentados; de pie y con inclinación para el Gloria)", [
        "V. Bendito eres, Señor, / en la bóveda del cielo.", "R. Bendito eres, Señor, / en la bóveda del cielo.",
        "V. Digno de gloria y alabanza por los siglos.", "R. En la bóveda del cielo.",
        "V. Gloria al Padre, y al Hijo, / y al Espíritu Santo.", "R. Bendito eres, Señor, / en la bóveda del cielo.",
    ]),
    (RUB_MAGNIFICAT, [ANT_MAGNIFICAT, "~", *MAGNIFICAT, "~", ANT_MAGNIFICAT]),
    (None, [
        "Adoremos a Cristo, Señor nuestro y cabeza de la Iglesia, y digámosle confiadamente:",
        "Venga a nosotros tu reino, Señor.", "~",
        "Señor, amigo de los hombres, haz de tu Iglesia instrumento de concordia y unidad entre ellos",
        "—y signo de salvación para todos los pueblos.", "~",
        "Protege con tu brazo poderoso al Papa y a todos los obispos:", "—concédeles trabajar en unidad, amor y paz.", "~",
        "A los cristianos concédenos vivir íntimamente unidos a ti, nuestro Maestro,",
        "—y dar testimonio en nuestras vidas de la llegada de tu reino.", "~",
        "Concede, Señor, al mundo el don de la paz", "—y haz que en todos los pueblos reine la justicia y el bienestar.", "~",
        "Bendice y santifica al Movimiento Manquehue, a los monasterios de la Congregación Benedictina Inglesa "
        "y a todos los que en el mundo sirven según la Regla de san Benito.", "~",
        "(Se pueden añadir algunas intenciones libres.)", "~",
        "Otorga a los que han muerto una resurrección gloriosa",
        "—y haz que los que aún vivimos en este mundo gocemos un día con ellos de la felicidad eterna.", "~",
        "Terminemos nuestra oración con las palabras del Señor:",
    ]),
    PADRE_NUESTRO,
    ORACION_FINAL,
]
