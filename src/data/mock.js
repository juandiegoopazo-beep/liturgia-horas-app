// Datos de EJEMPLO para revisar la navegación y el modelo.
// No es contenido real de los PDF: los acordes son inventados y los textos
// son solo fragmentos ilustrativos. Se reemplazará con la Semana I real.
//
// Se construyen como FILAS de las tablas de Supabase (contenido_parte,
// contenido_linea, acorde, contenido_linea_acorde) y luego se arman con
// el mismo código que se usa para los datos reales (armarContenido).

import { parsearCifrado } from '../lib/cifrado'
import { PARTES } from './catalogos'
import { armarContenido } from './armar'

const parte = (slug) => PARTES.find((p) => p.slug === slug)

// ---------------------------------------------------------------------
// Laudes · Domingo · Semana I (ejemplo detallado)
// Cada línea en formato "[Acorde]texto". La versión coro usa el mismo
// texto sin acordes.
// ---------------------------------------------------------------------
const LAUDES_DOMINGO_I = [
  {
    parte: 'invocacion',
    lineas: ['[Re]V. Señor, ábreme los [La]labios.', '[Sol]R. Y mi boca proclamará tu a[La]la[Re]banza.'],
  },
  {
    parte: 'himno',
    titulo: 'Himno (ejemplo)',
    lineas: [
      '[Re]Aquí va la primera línea del [Sim]himno',
      '[Sol]tal como viene en el PDF de [La]Semana [Re]I.',
      '',
      '[Re]Cada estrofa se separa con una [Sim]línea en blanco',
      '[Sol]y cada acorde queda sobre su [La7]síla[Re]ba.',
    ],
  },
  {
    parte: 'salmo',
    titulo: 'Salmo 62, 2-9',
    antifona: 'Oh Dios, tú eres mi Dios, por ti madrugo.',
    lineas: [
      '[Re]Oh Dios, tú eres mi Dios, por ti ma[Fa#m]drugo,',
      '[Sol]mi alma está sedienta de [La]ti;',
      '[Re]mi carne tiene ansia de [Sim]ti,',
      '[Sol]como tierra reseca, a[La7]gostada, sin [Re]agua.',
      '',
      '[Re]¡Cómo te contemplaba en el santu[Fa#m]ario',
      '[Sol]viendo tu fuerza y tu [La]gloria!',
    ],
  },
  {
    parte: 'lectura',
    titulo: 'Lectura breve (ejemplo)',
    lineas: ['Aquí irá el texto de la lectura breve.', 'Se lee, por eso no lleva acordes.'],
  },
  {
    parte: 'cantico-evangelico',
    titulo: 'Cántico de Zacarías (Benedictus)',
    antifona: 'Antífona del Benedictus (ejemplo).',
    lineas: [
      '[Re]Bendito sea el Señor, Dios de Is[La]rael,',
      '[Sol]porque ha visitado y redimido a su [Re]pueblo,',
      '[Re]suscitándonos una fuerza de salva[Sim]ción',
      '[Sol]en la casa de David, su [La7]sier[Re]vo.',
    ],
  },
  {
    parte: 'preces',
    lineas: [
      'Aquí irán las intenciones de las preces (ejemplo).',
      '',
      'R. [Re]Te rogamos, [La]óye[Re]nos.',
    ],
  },
  {
    parte: 'oracion-final',
    lineas: ['Aquí irá la oración final del día.', 'Por nuestro Señor Jesucristo. R. Amén.'],
  },
]

/** Convierte la definición de arriba en filas de las tablas. */
export function filasEjemplo(definicion = LAUDES_DOMINGO_I) {
  const acordes = new Map() // nombre -> fila acorde
  const filas = { oficio_parte: [], contenido_parte: [], contenido_linea: [], contenido_linea_acorde: [], acorde: [] }
  let idCP = 0
  let idL = 0

  definicion.forEach((def, i) => {
    const p = parte(def.parte)
    const opId = i + 1
    filas.oficio_parte.push({
      id: opId,
      orden: i + 1,
      parte_slug: p.slug,
      parte_nombre: p.nombre,
      titulo: def.titulo ?? p.nombre,
      antifona: def.antifona ?? null,
      postura: p.postura_default,
    })

    for (const version of ['coro', 'acordes']) {
      const cpId = ++idCP
      filas.contenido_parte.push({ id: cpId, oficio_parte_id: opId, version })
      def.lineas.forEach((cruda, j) => {
        const { texto, acordes: ac } = parsearCifrado(cruda)
        const lId = ++idL
        filas.contenido_linea.push({ id: lId, contenido_parte_id: cpId, orden: j + 1, texto })
        if (version !== 'acordes') return // coro: solo la letra
        for (const { posicion, nombre } of ac) {
          if (!acordes.has(nombre)) {
            const fila = { id: acordes.size + 1, nombre, digitacion: null, explicacion: null, audio_url: null, video_url: null }
            acordes.set(nombre, fila)
            filas.acorde.push(fila)
          }
          filas.contenido_linea_acorde.push({ contenido_linea_id: lId, posicion, acorde_id: acordes.get(nombre).id })
        }
      })
    }
  })
  return filas
}

// ---------------------------------------------------------------------
// Resto de las horas: estructura genérica de relleno
// ---------------------------------------------------------------------
const ESTRUCTURA = {
  laudes: ['invocacion', 'himno', 'salmo', 'salmo', 'salmo', 'lectura', 'cantico-evangelico', 'preces', 'oracion-final'],
  'hora-intermedia': ['invocacion', 'himno', 'salmo', 'salmo', 'salmo', 'lectura', 'oracion-final'],
  visperas: ['invocacion', 'himno', 'salmo', 'salmo', 'salmo', 'lectura', 'cantico-evangelico', 'preces', 'oracion-final'],
  completas: ['invocacion', 'himno', 'salmo', 'lectura', 'cantico-evangelico', 'oracion-final'],
  difuntos: ['invocacion', 'himno', 'salmo', 'salmo', 'lectura', 'cantico-evangelico', 'preces', 'oracion-final'],
}

function definicionGenerica(hora) {
  let n = 0
  return (ESTRUCTURA[hora.slug] ?? ESTRUCTURA.laudes).map((slug) => ({
    parte: slug,
    titulo: slug === 'salmo' ? `Salmo ${++n} (ejemplo)` : undefined,
    lineas: ['[Do]Aquí irá el [Sol]texto de esta [Lam]parte', 'tal como aparece en el [Fa]PDF.'],
  }))
}

/** Oficio de ejemplo con la misma forma que devuelve la consulta real. */
export function oficioMock({ semana, dia, hora }) {
  const esLaudesDomingoI = hora.slug === 'laudes' && semana.id === 1 && dia.id === 0
  const filas = filasEjemplo(esLaudesDomingoI ? LAUDES_DOMINGO_I : definicionGenerica(hora))
  return { id: null, esEjemplo: true, partes: armarContenido(filas) }
}
