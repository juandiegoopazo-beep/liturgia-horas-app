// Arma las partes de un oficio para la vista a partir de las filas de las
// tablas (sirve igual para los datos de Supabase y para los de ejemplo).
//
// Resultado por parte:
//   { ...oficio_parte, variantes: Variante[], lineas: Linea[] }
//   Variante = { id, orden, nombre, melodia, nota }
//   Linea    = { id, orden, texto, acordes: { [variante_id]: Acorde[] }, melodias: Frase[] }   (la letra es la misma para coro y acordes)
//   Frase    = { id, orden, modo, nota, melodia: { id, clave, abc, descripcion } }   (va bajo su línea final)
//   Acorde   = { posicion, desplazamiento, orden, opcional, acorde: { id, nombre, ... } }

export function armarContenido({
  oficio_parte, contenido_linea, contenido_linea_acorde, acorde, variante_cifrado = [],
  oficio_parte_melodia = [], melodia = [],
}) {
  const melodiaPorId = new Map(melodia.map((m) => [m.id, m]))
  const frasesPorLinea = agrupar(oficio_parte_melodia, 'linea_hasta_id')
  const acordePorId = new Map(acorde.map((a) => [a.id, a]))
  const acordesPorLinea = agrupar(contenido_linea_acorde, 'contenido_linea_id')
  const lineasPorParte = agrupar(contenido_linea, 'oficio_parte_id')
  const variantesPorParte = agrupar(variante_cifrado, 'oficio_parte_id')

  const armarLinea = (l) => {
    const porVariante = {}
    for (const cla of acordesPorLinea.get(l.id) ?? []) {
      ;(porVariante[cla.variante_id] ??= []).push({
        posicion: cla.posicion,
        desplazamiento: cla.desplazamiento ?? 0,
        orden: cla.orden ?? 0,
        opcional: cla.opcional ?? false,
        acorde: acordePorId.get(cla.acorde_id),
      })
    }
    for (const lista of Object.values(porVariante)) {
      lista.sort((a, b) => a.posicion - b.posicion || a.desplazamiento - b.desplazamiento || a.orden - b.orden)
    }
    const melodias = (frasesPorLinea.get(l.id) ?? [])
      .filter((f) => melodiaPorId.has(f.melodia_id))
      .sort((a, b) => a.orden - b.orden)
      .map((f) => ({ id: f.id, orden: f.orden, modo: f.modo, nota: f.nota, melodia: melodiaPorId.get(f.melodia_id) }))
    return { id: l.id, orden: l.orden, texto: l.texto, acordes: porVariante, melodias }
  }

  return [...oficio_parte]
    .sort((a, b) => a.orden - b.orden)
    .map((op) => ({
      ...op,
      variantes: [...(variantesPorParte.get(op.id) ?? [])].sort((a, b) => a.orden - b.orden),
      lineas: [...(lineasPorParte.get(op.id) ?? [])].sort((a, b) => a.orden - b.orden).map(armarLinea),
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

/**
 * Convierte el JSON del importador (scripts/importar/importar.mjs) de una hora
 * en filas de tablas, para la vista previa local antes de cargar a Supabase.
 */
export function filasDesdeImportacion(hora, { POSTURA = {} } = {}) {
  const filas = { oficio_parte: [], contenido_linea: [], contenido_linea_acorde: [], acorde: [], variante_cifrado: [] }
  const acordes = new Map()
  let idLinea = 0
  let idVar = 0
  hora.partes.forEach((p, i) => {
    const opId = i + 1
    filas.oficio_parte.push({
      id: opId, orden: i + 1, parte_slug: p.tipo, titulo: p.titulo, antifona: null,
      postura: p.postura ?? POSTURA[p.tipo], rubrica: p.rubrica,
    })
    const ids = p.lineas.map((texto, k) => {
      const id = ++idLinea
      filas.contenido_linea.push({ id, oficio_parte_id: opId, orden: k + 1, texto })
      return id
    })
    p.variantes.forEach((v, k) => {
      const vid = ++idVar
      filas.variante_cifrado.push({ id: vid, oficio_parte_id: opId, orden: k + 1, nombre: v.nombre, melodia: v.melodia, nota: v.nota })
      for (const a of v.acordes) {
        if (!acordes.has(a.nombre)) {
          const fila = { id: acordes.size + 1, nombre: a.nombre }
          acordes.set(a.nombre, fila)
          filas.acorde.push(fila)
        }
        filas.contenido_linea_acorde.push({
          contenido_linea_id: ids[a.linea], variante_id: vid, posicion: a.posicion,
          desplazamiento: a.desplazamiento, orden: a.orden, opcional: a.opcional, acorde_id: acordes.get(a.nombre).id,
        })
      }
    })
  })
  return filas
}
