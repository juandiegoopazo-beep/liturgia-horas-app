import { supabase } from '../lib/supabase'
import { DIAS, HORAS, SEMANAS } from './catalogos'
import { oficioMock } from './mock'

export const buscarSemana = (id) => SEMANAS.find((s) => String(s.id) === String(id))
export const buscarDia = (slug) => DIAS.find((d) => d.slug === slug)
export const buscarHora = (slug) => HORAS.find((h) => h.slug === slug)

/**
 * Obtiene un oficio (semana + día + hora) con sus partes y contenido por versión.
 * Si Supabase no está configurado o aún no hay contenido cargado,
 * devuelve datos de ejemplo.
 */
export async function obtenerOficio({ semana, dia, hora }) {
  if (!supabase) return oficioMock(hora)

  let q = supabase.from('oficio').select('id, titulo, notas').eq('hora_id', hora.id)
  q = hora.usa_semana ? q.eq('semana_id', semana.id) : q.is('semana_id', null)
  q = hora.usa_dia ? q.eq('dia_id', dia.id) : q.is('dia_id', null)

  const { data: oficio, error } = await q.maybeSingle()
  if (error) throw error
  if (!oficio) return oficioMock(hora)

  const [{ data: partes, error: e1 }, { data: contenidos, error: e2 }] = await Promise.all([
    supabase.from('oficio_parte_detalle').select('*').eq('oficio_id', oficio.id).order('orden'),
    supabase
      .from('contenido_parte')
      .select('oficio_parte_id, texto, datos, version:version_id ( slug ), oficio_parte!inner ( oficio_id )')
      .eq('oficio_parte.oficio_id', oficio.id),
  ])
  if (e1) throw e1
  if (e2) throw e2

  return {
    ...oficio,
    esEjemplo: false,
    partes: partes.map((p) => ({
      ...p,
      contenido: Object.fromEntries(
        contenidos.filter((c) => c.oficio_parte_id === p.id).map((c) => [c.version.slug, c.texto]),
      ),
    })),
  }
}
