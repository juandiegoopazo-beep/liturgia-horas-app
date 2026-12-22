// Utilidades para letra + acordes.
//
// Formato de entrada "en línea" (estilo ChordPro), cómodo para escribir y
// para cargar después el contenido de los PDF:
//     "[Sol]Oh Dios, tú eres mi [Re]Dios"
// se convierte en el formato de la base de datos:
//     { texto: 'Oh Dios, tú eres mi Dios', acordes: [{ posicion: 0, nombre: 'Sol' }, { posicion: 20, nombre: 'Re' }] }

/** "[Sol]Oh [Re]Dios" → { texto, acordes: [{ posicion, nombre }] } */
export function parsearCifrado(linea) {
  const acordes = []
  let texto = ''
  const re = /\[([^\]]+)\]/g
  let ultimo = 0
  let m
  while ((m = re.exec(linea))) {
    texto += linea.slice(ultimo, m.index)
    acordes.push({ posicion: texto.length, nombre: m[1].trim() })
    ultimo = re.lastIndex
  }
  texto += linea.slice(ultimo)
  return { texto, acordes }
}

/**
 * Divide una línea en palabras y cada palabra en trozos que empiezan donde
 * hay un acorde. Así el acorde queda sobre la letra exacta y la línea puede
 * hacer salto de línea entre palabras (nunca dentro de una palabra) en pantallas chicas.
 *
 * @param {string} texto
 * @param {{ posicion: number, acorde: object }[]} acordes
 * @returns {{ trozos: { texto: string, acorde: object|null }[], espacio: boolean }[]}
 */
export function segmentarLinea(texto, acordes = []) {
  const orden = [...acordes].sort((a, b) => a.posicion - b.posicion)
  const largo = Math.max(texto.length, ...orden.map((a) => a.posicion))
  const t = texto.padEnd(largo, ' ')

  // 1) Trozos: cortes en cada posición de acorde
  // El acorde "flota" sobre la letra sin empujarla, salvo que choque con el
  // siguiente acorde: ahí reserva su ancho (estimado en caracteres).
  const porPosicion = new Map(
    orden.map((a, i) => {
      const siguiente = orden[i + 1]?.posicion ?? Infinity
      const reservar = siguiente - a.posicion < (a.acorde?.nombre?.length ?? 0) + 1
      return [a.posicion, { ...a.acorde, reservar }]
    }),
  )
  const cortes = [...new Set([0, ...porPosicion.keys(), t.length])].sort((a, b) => a - b)
  const trozos = []
  for (let i = 0; i < cortes.length - 1; i++) {
    trozos.push({ texto: t.slice(cortes[i], cortes[i + 1]), acorde: porPosicion.get(cortes[i]) ?? null })
  }
  // acorde al final de la línea (posicion === largo del texto)
  if (porPosicion.has(t.length)) trozos.push({ texto: '', acorde: porPosicion.get(t.length) })

  // 2) Palabras: agrupa trozos, separando en los espacios
  const palabras = []
  let actual = { trozos: [], espacio: false }
  const cerrar = () => {
    if (actual.trozos.length) palabras.push(actual)
    actual = { trozos: [], espacio: false }
  }
  for (const trozo of trozos) {
    const partes = trozo.texto.split(/(\s+)/).filter((p) => p !== '')
    if (!partes.length) partes.push('') // trozo vacío con acorde (fin de línea)
    let acorde = trozo.acorde
    for (const parte of partes) {
      if (/^\s+$/.test(parte)) {
        cerrar()
        // espacio (con acorde si el acorde cayó justo en el espacio)
        palabras.push({ trozos: [{ texto: ' '.repeat(parte.length), acorde }], espacio: true })
      } else {
        actual.trozos.push({ texto: parte, acorde })
      }
      acorde = null
    }
  }
  cerrar()
  return palabras
}
