import { supabase } from '../lib/supabase'
import { DIAS, HORAS, SEMANAS } from './catalogos'
import { armarContenido, filasDesdeImportacion } from './armar'
import { oficioMock } from './mock'

export const buscarSemana = (id) => SEMANAS.find((s) => String(s.id) === String(id))
export const buscarDia = (slug) => DIAS.find((d) => d.slug === slug)
export const buscarHora = (slug) => HORAS.find((h) => h.slug === slug)

/**
 * Vista previa local (solo en desarrollo): con ?previa en la URL se lee el JSON
 * del importador desde public/previa/<dia>.json, antes de cargarlo a Supabase.
 */
async function oficioPrevia({ dia, hora }) {
  const r = await fetch(`/previa/${dia.slug}.json`)
  if (!r.ok) return null
  const { horas } = await r.json()
  const h = horas.find((x) => x.slug === hora.slug)
  if (!h) return null
  return { id: null, esEjemplo: false, esPrevia: true, partes: armarContenido(filasDesdeImportacion(h)) }
}

/**
 * Obtiene un oficio (semana + día + hora) con sus partes, líneas, variantes y acordes.
 * Si Supabase no está configurado o aún no hay contenido cargado,
 * devuelve datos de ejemplo.
 */
export async function obtenerOficio({ semana, dia, hora }) {
  if (import.meta.env.DEV && new URLSearchParams(window.location.search).has('previa')) {
    const previa = await oficioPrevia({ dia, hora })
    if (previa) return previa
  }
  if (!supabase) return oficioMock({ semana, dia, hora })

  let q = supabase.from('oficio').select('id, titulo, notas').eq('hora_id', hora.id)
  q = hora.usa_semana ? q.eq('semana_id', semana.id) : q.is('semana_id', null)
  q = hora.usa_dia ? q.eq('dia_id', dia.id) : q.is('dia_id', null)

  const { data: oficio, error } = await q.maybeSingle()
  if (error) throw error
  if (!oficio) return oficioMock({ semana, dia, hora })

  const { data: partes, error: e1 } = await supabase
    .from('oficio_parte_detalle')
    .select('*')
    .eq('oficio_id', oficio.id)
  if (e1) throw e1
  const ids = partes.map((p) => p.id)

  const [{ data: lineas, error: e2 }, { data: variantes, error: e3 }, { data: frases, error: e4 }] = await Promise.all([
    supabase
      .from('contenido_linea')
      .select(
        'id, oficio_parte_id, orden, texto, contenido_linea_acorde ( contenido_linea_id, variante_id, posicion, desplazamiento, orden, opcional, acorde_id, acorde ( * ) )',
      )
      .in('oficio_parte_id', ids),
    supabase.from('variante_cifrado').select('id, oficio_parte_id, orden, nombre, melodia, nota, transposicion').in('oficio_parte_id', ids),
    supabase
      .from('oficio_parte_melodia')
      .select('id, oficio_parte_id, orden, modo, nota, linea_desde_id, linea_hasta_id, melodia_id, melodia ( id, clave, abc, descripcion )')
      .in('oficio_parte_id', ids),
  ])
  if (e2) throw e2
  if (e3) throw e3
  if (e4) throw e4

  // Aplana la respuesta anidada en filas de tablas y arma igual que el ejemplo
  const ubicaciones = lineas.flatMap((l) => l.contenido_linea_acorde)
  const acordes = [...new Map(ubicaciones.map((u) => [u.acorde.id, u.acorde])).values()]

  return {
    ...oficio,
    esEjemplo: false,
    partes: armarContenido({
      oficio_parte: partes,
      contenido_linea: lineas,
      contenido_linea_acorde: ubicaciones,
      acorde: acordes,
      variante_cifrado: variantes,
      oficio_parte_melodia: frases,
      melodia: [...new Map(frases.map((f) => [f.melodia.id, f.melodia])).values()],
    }),
  }
}
