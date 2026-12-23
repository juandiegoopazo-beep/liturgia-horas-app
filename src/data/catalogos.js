// Copia local de los catálogos (idéntica a supabase/migrations/*_catalogos.sql).
// Se usa como respaldo offline y cuando Supabase no está configurado.

export const SEMANAS = [
  { id: 1, nombre: 'I' },
  { id: 2, nombre: 'II' },
  { id: 3, nombre: 'III' },
  { id: 4, nombre: 'IV' },
]

export const DIAS = [
  { id: 0, slug: 'domingo', nombre: 'Domingo' },
  { id: 1, slug: 'lunes', nombre: 'Lunes' },
  { id: 2, slug: 'martes', nombre: 'Martes' },
  { id: 3, slug: 'miercoles', nombre: 'Miércoles' },
  { id: 4, slug: 'jueves', nombre: 'Jueves' },
  { id: 5, slug: 'viernes', nombre: 'Viernes' },
  { id: 6, slug: 'sabado', nombre: 'Sábado' },
]

export const HORAS = [
  { id: 6, slug: 'primeras-visperas', nombre: 'I Vísperas', orden: 0, usa_semana: true, usa_dia: true, solo_dia: 0 },
  { id: 1, slug: 'laudes', nombre: 'Laudes', orden: 1, usa_semana: true, usa_dia: true },
  { id: 2, slug: 'hora-intermedia', nombre: 'Hora Intermedia', orden: 2, usa_semana: true, usa_dia: true },
  { id: 3, slug: 'visperas', nombre: 'Vísperas', orden: 3, usa_semana: true, usa_dia: true },
  { id: 4, slug: 'completas', nombre: 'Completas', orden: 4, usa_semana: false, usa_dia: true },
  { id: 5, slug: 'difuntos', nombre: 'Oficio de difuntos', orden: 5, usa_semana: false, usa_dia: false },
]

export const PARTES = [
  { id: 1, slug: 'invocacion', nombre: 'Invocación', postura_default: 'de_pie', orden_sugerido: 1 },
  { id: 2, slug: 'himno', nombre: 'Himno', postura_default: 'de_pie', orden_sugerido: 2 },
  { id: 3, slug: 'salmo', nombre: 'Salmo', postura_default: 'sentado', orden_sugerido: 3 },
  { id: 4, slug: 'lectura', nombre: 'Lectura', postura_default: 'sentado', orden_sugerido: 4 },
  { id: 5, slug: 'cantico-evangelico', nombre: 'Cántico evangélico', postura_default: 'de_pie', orden_sugerido: 5 },
  { id: 6, slug: 'preces', nombre: 'Preces', postura_default: 'de_pie', orden_sugerido: 6 },
  { id: 7, slug: 'oracion-final', nombre: 'Oración final', postura_default: 'de_pie', orden_sugerido: 7 },
  { id: 8, slug: 'invitatorio', nombre: 'Invitatorio', postura_default: 'de_pie', orden_sugerido: 2 },
  { id: 9, slug: 'responsorio-breve', nombre: 'Responsorio breve', postura_default: 'sentado', orden_sugerido: 4 },
  { id: 10, slug: 'padre-nuestro', nombre: 'Padre Nuestro', postura_default: 'de_pie', orden_sugerido: 7 },
]

/** Horas que existen ese día (I Vísperas solo el domingo). */
export const horasDelDia = (dia) => HORAS.filter((h) => h.solo_dia == null || h.solo_dia === dia.id)

/** Nombre a mostrar: el domingo, "Vísperas" son las II Vísperas. */
export const nombreHora = (hora, dia) => (hora.slug === 'visperas' && dia?.id === 0 ? 'II Vísperas' : hora.nombre)

export const VERSIONES = [
  { id: 1, slug: 'coro', nombre: 'Coro', descripcion: 'Edición con notación para el coro' },
  { id: 2, slug: 'acordes', nombre: 'Acordes', descripcion: 'Edición con cifrado para instrumentistas' },
]

export const POSTURA_LABEL = { de_pie: 'De pie', sentado: 'Sentado' }
