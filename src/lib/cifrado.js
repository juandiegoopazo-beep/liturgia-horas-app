// Utilidades para letra + acordes.
//
// Formato de entrada "en línea" (estilo ChordPro), cómodo para escribir y
// para cargar después el contenido de los PDF:
//     "[Sol]Oh Dios, tú eres mi [Re]Dios"
// se convierte al formato de la base de datos, con posición = ÍNDICE DE PALABRA:
//     { texto: 'Oh Dios, tú eres mi Dios',
//       acordes: [{ posicion: 0, orden: 0, nombre: 'Sol' }, { posicion: 5, orden: 0, nombre: 'Re' }] }

/** Palabras de una línea (separadas por espacios). */
export const palabrasDe = (texto) => texto.split(/\s+/).filter(Boolean)

/**
 * "[Sol]Oh [Re]Dios" → { texto, acordes: [{ posicion, orden, nombre }], avisos: string[] }
 *
 * - Un acorde antes de una palabra (o en el espacio previo) va sobre esa palabra.
 * - Un acorde después de la última palabra queda "al final" (posicion = cantidad de palabras).
 * - Un acorde a mitad de palabra se mueve al inicio de esa palabra y se informa en `avisos`.
 * - Varios acordes sobre la misma palabra se numeran con `orden` (0, 1, …).
 * - El texto se normaliza a un solo espacio entre palabras.
 */
export function parsearCifrado(linea) {
  // 1) separa acordes del texto, recordando la posición de carácter de cada uno
  const marcas = []
  let texto = ''
  let ultimo = 0
  const re = /\[([^\]]+)\]/g
  let m
  while ((m = re.exec(linea))) {
    texto += linea.slice(ultimo, m.index)
    marcas.push({ nombre: m[1].trim(), car: texto.length })
    ultimo = re.lastIndex
  }
  texto += linea.slice(ultimo)

  // 2) ubica cada acorde en una palabra
  const palabras = [...texto.matchAll(/\S+/g)].map((p) => ({ ini: p.index, fin: p.index + p[0].length, txt: p[0] }))
  const acordes = []
  const avisos = []
  const usados = new Map()
  for (const { nombre, car } of marcas) {
    let posicion = palabras.findIndex((p) => p.fin > car)
    if (posicion === -1) posicion = palabras.length
    else if (car > palabras[posicion].ini) {
      avisos.push(`«${nombre}» estaba a mitad de «${palabras[posicion].txt}»; se ubicó al inicio de la palabra.`)
    }
    const orden = usados.get(posicion) ?? 0
    usados.set(posicion, orden + 1)
    acordes.push({ posicion, orden, nombre })
  }

  return { texto: palabras.map((p) => p.txt).join(' '), acordes, avisos }
}

/** Inverso de parsearCifrado: { texto, acordes } → "[Sol]Oh [Re]Dios" (útil para editar). */
export function serializarCifrado(texto, acordes = []) {
  const grupos = agruparPorPalabra(texto, acordes.map((a) => ({ ...a, acorde: a.acorde ?? { nombre: a.nombre } })))
  return grupos
    .map((g) => g.acordes.map((a) => `[${a.nombre}]`).join('') + g.texto)
    .join(' ')
    .trimEnd()
}

/**
 * Agrupa una línea por palabra para mostrarla con cifrado.
 *
 * @param {string} texto
 * @param {{ posicion: number, orden?: number, acorde: { nombre: string } }[]} acordes
 * @returns {{ texto: string, acordes: object[], reservar: boolean }[]}
 *   reservar = el acorde no cabe sobre su palabra y chocaría con el siguiente,
 *   así que la palabra debe ocupar el ancho del acorde.
 */
export function agruparPorPalabra(texto, acordes = []) {
  const palabras = palabrasDe(texto)
  const n = Math.max(palabras.length, ...acordes.map((a) => a.posicion + 1))
  const grupos = Array.from({ length: n }, (_, i) => ({ texto: palabras[i] ?? '', acordes: [], reservar: false }))

  const ordenados = [...acordes].sort((a, b) => a.posicion - b.posicion || (a.orden ?? 0) - (b.orden ?? 0))
  for (const a of ordenados) grupos[a.posicion].acordes.push(a.acorde)

  grupos.forEach((g, i) => {
    if (!g.acordes.length || !grupos[i + 1]?.acordes.length) return
    const anchoAcordes = g.acordes.reduce((s, a) => s + a.nombre.length + 1, 0) // estimado en caracteres
    g.reservar = anchoAcordes > g.texto.length + 1
  })
  return grupos
}
