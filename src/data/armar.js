// Arma las partes de un oficio para la vista a partir de las filas de las
// tablas (sirve igual para los datos de Supabase y para los de ejemplo).
//
// Resultado por parte:
//   { ...oficio_parte, contenido: { coro: Linea[], acordes: Linea[] } }
//   Linea = { id, orden, texto, acordes: [{ posicion, acorde: {id, nombre, ...} }] }

export function armarContenido({ oficio_parte, contenido_parte, contenido_linea, contenido_linea_acorde, acorde }) {
  const acordePorId = new Map(acorde.map((a) => [a.id, a]))

  const acordesPorLinea = new Map()
  for (const cla of contenido_linea_acorde) {
    const lista = acordesPorLinea.get(cla.contenido_linea_id) ?? []
    lista.push({ posicion: cla.posicion, acorde: acordePorId.get(cla.acorde_id) })
    acordesPorLinea.set(cla.contenido_linea_id, lista)
  }

  const lineasPorContenido = new Map()
  for (const l of contenido_linea) {
    const lista = lineasPorContenido.get(l.contenido_parte_id) ?? []
    lista.push({ ...l, acordes: (acordesPorLinea.get(l.id) ?? []).sort((a, b) => a.posicion - b.posicion) })
    lineasPorContenido.set(l.contenido_parte_id, lista)
  }

  return [...oficio_parte]
    .sort((a, b) => a.orden - b.orden)
    .map((op) => ({
      ...op,
      contenido: Object.fromEntries(
        contenido_parte
          .filter((cp) => cp.oficio_parte_id === op.id)
          .map((cp) => [cp.version, (lineasPorContenido.get(cp.id) ?? []).sort((a, b) => a.orden - b.orden)]),
      ),
    }))
}
