// Datos de EJEMPLO para revisar la navegación y el modelo.
// No es contenido litúrgico real: se reemplazará con los PDF de la Semana I.

import { PARTES } from './catalogos'

const parte = (slug) => PARTES.find((p) => p.slug === slug)

// Estructura típica por hora (solo para maqueta)
const ESTRUCTURA = {
  laudes: ['invocacion', 'himno', 'salmo', 'salmo', 'salmo', 'lectura', 'cantico-evangelico', 'preces', 'oracion-final'],
  'hora-intermedia': ['invocacion', 'himno', 'salmo', 'salmo', 'salmo', 'lectura', 'oracion-final'],
  visperas: ['invocacion', 'himno', 'salmo', 'salmo', 'salmo', 'lectura', 'cantico-evangelico', 'preces', 'oracion-final'],
  completas: ['invocacion', 'himno', 'salmo', 'lectura', 'cantico-evangelico', 'oracion-final'],
  difuntos: ['invocacion', 'himno', 'salmo', 'salmo', 'lectura', 'cantico-evangelico', 'preces', 'oracion-final'],
}

const TEXTO = {
  coro: (nombre) =>
    `[Ejemplo · Coro] Aquí irá el texto de «${nombre}» con su notación para el coro, tal como aparece en el PDF.`,
  acordes: (nombre) =>
    `[Ejemplo · Acordes]\n   Do          Sol\nAquí irá el texto de «${nombre}»\n   Lam         Fa\ncon el cifrado para instrumentistas.`,
}

/** Devuelve un oficio de ejemplo con la misma forma que la consulta real. */
export function oficioMock(hora) {
  const slugs = ESTRUCTURA[hora.slug] ?? ESTRUCTURA.laudes
  let nSalmo = 0
  return {
    id: null,
    esEjemplo: true,
    partes: slugs.map((slug, i) => {
      const p = parte(slug)
      const titulo = slug === 'salmo' ? `Salmo ${++nSalmo} (ejemplo)` : p.nombre
      return {
        id: `mock-${i}`,
        orden: i + 1,
        parte_slug: p.slug,
        parte_nombre: p.nombre,
        titulo,
        antifona: slug === 'salmo' ? 'Antífona de ejemplo.' : null,
        postura: p.postura_default,
        contenido: { coro: TEXTO.coro(titulo), acordes: TEXTO.acordes(titulo) },
      }
    }),
  }
}
