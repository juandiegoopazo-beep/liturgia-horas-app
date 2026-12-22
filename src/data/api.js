import { supabase } from '../lib/supabase'
import { DIAS, HORAS, SEMANAS } from './catalogos'
import { armarContenido } from './armar'
import { oficioMock } from './mock'

export const buscarSemana = (id) => SEMANAS.find((s) => String(s.id) === String(id))
export const buscarDia = (slug) => DIAS.find((d) => d.slug === slug)
export const buscarHora = (slug) => HORAS.find((h) => h.slug === slug)

/**
 * Obtiene un oficio (semana + día + hora) con sus partes, líneas y acordes.
 * Si Supabase no está configurado o aún no hay contenido cargado,
 * devuelve datos de ejemplo.
 */
export async function obtenerOficio({ semana, dia, hora }) {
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

  const { data: contenidos, error: e2 } = await supabase
    .from('contenido_parte')
    .select(
      `id, oficio_parte_id, version:version_id ( slug ),
       contenido_linea ( id, contenido_parte_id, orden, texto,
         contenido_linea_acorde ( contenido_linea_id, posicion, acorde_id, acorde ( * ) ) )`,
    )
    .in(
      'oficio_parte_id',
      partes.map((p) => p.id),
    )
  if (e2) throw e2

  // Aplana la respuesta anidada en filas de tablas y arma igual que el ejemplo
  const lineas = contenidos.flatMap((c) => c.contenido_linea)
  const ubicaciones = lineas.flatMap((l) => l.contenido_linea_acorde)
  const acordes = [...new Map(ubicaciones.map((u) => [u.acorde.id, u.acorde])).values()]

  return {
    ...oficio,
    esEjemplo: false,
    partes: armarContenido({
      oficio_parte: partes,
      contenido_parte: contenidos.map((c) => ({ id: c.id, oficio_parte_id: c.oficio_parte_id, version: c.version.slug })),
      contenido_linea: lineas,
      contenido_linea_acorde: ubicaciones,
      acorde: acordes,
    }),
  }
}
