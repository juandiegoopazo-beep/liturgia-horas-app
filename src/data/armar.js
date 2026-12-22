// Arma las partes de un oficio para la vista a partir de las filas de las
// tablas (sirve igual para los datos de Supabase y para los de ejemplo).
//
// Resultado por parte:
//   { ...oficio_parte, lineas: Linea[] }   (las mismas para coro y acordes)
//   Linea = { id, orden, texto, acordes: [{ posicion, orden, acorde: {id, nombre, ...} }] }

export function armarContenido({ oficio_parte, contenido_linea, contenido_linea_acorde, acorde }) {
  const acordePorId = new Map(acorde.map((a) => [a.id, a]))

  const acordesPorLinea = agrupar(contenido_linea_acorde, 'contenido_linea_id')
  const lineasPorParte = agrupar(contenido_linea, 'oficio_parte_id')

  const armarLinea = (l) => ({
    id: l.id,
    orden: l.orden,
    texto: l.texto,
    acordes: (acordesPorLinea.get(l.id) ?? [])
      .map((cla) => ({ posicion: cla.posicion, orden: cla.orden, acorde: acordePorId.get(cla.acorde_id) }))
      .sort((a, b) => a.posicion - b.posicion || a.orden - b.orden),
  })

  return [...oficio_parte]
    .sort((a, b) => a.orden - b.orden)
    .map((op) => ({
      ...op,
      lineas: (lineasPorParte.get(op.id) ?? []).sort((a, b) => a.orden - b.orden).map(armarLinea),
    }))
}

function agrupar(filas, clave) {
  const mapa = new Map()
  for (const f of filas) {
    const lista = mapa.get(f[clave]) ?? []
    lista.push(f)
    mapa.set(f[clave], lista)
  }
  return mapa
}
