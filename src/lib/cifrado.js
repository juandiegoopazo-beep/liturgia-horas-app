// Utilidades para letra + acordes.
//
// Formato de entrada "en línea" (estilo ChordPro), cómodo para escribir y
// para cargar el contenido de los PDF:
//     "[Sol]Oh Dios, tú eres mi Di[Re]os"
// se convierte al formato de la base de datos:
//   posicion      = índice de la PALABRA (desde 0)
//   desplazamiento = caracteres desde el inicio de esa palabra (0 = inicio)
//     { texto: 'Oh Dios, tú eres mi Dios',
//       acordes: [{ posicion: 0, desplazamiento: 0, orden: 0, nombre: 'Sol', opcional: false },
//                 { posicion: 5, desplazamiento: 2, orden: 0, nombre: 'Re',  opcional: false }] }
//
// Un acorde entre paréntesis, "[(Si)]", es opcional.

/** Palabras de una línea (separadas por espacios). */
export const palabrasDe = (texto) => texto.split(/\s+/).filter(Boolean)

/**
 * "[Sol]Oh [Re]Dios" → { texto, acordes, avisos }
 *
 * - Un acorde sobre un espacio va al inicio de la palabra siguiente (y se avisa).
 * - Un acorde después de la última palabra queda "al final" (posicion = cantidad de palabras).
 * - Varios acordes sobre la misma palabra se numeran con `orden` (0, 1, …).
 * - El texto se normaliza a un solo espacio entre palabras.
 */
export function parsearCifrado(linea) {
  // 1) separa acordes del texto, recordando la posición de carácter de cada uno
  const marcas = []
  let texto = ''
  let ultimo = 0
  const re = /\[([^\]]+)\]/g
  let m
  while ((m = re.exec(linea))) {
    texto += linea.slice(ultimo, m.index)
    const crudo = m[1].trim()
    const opcional = /^\(.*\)$/.test(crudo)
    marcas.push({ nombre: opcional ? crudo.slice(1, -1).trim() : crudo, opcional, car: texto.length })
    ultimo = re.lastIndex
  }
  texto += linea.slice(ultimo)

  // 2) ubica cada acorde en una palabra (+ desplazamiento dentro de ella)
  const palabras = [...texto.matchAll(/\S+/g)].map((p) => ({ ini: p.index, fin: p.index + p[0].length, txt: p[0] }))
  const acordes = []
  const avisos = []
  const usados = new Map()
  for (const { nombre, opcional, car } of marcas) {
    let posicion = palabras.findIndex((p) => p.fin > car)
    let desplazamiento = 0
    if (posicion === -1) {
      posicion = palabras.length
    } else if (car > palabras[posicion].ini) {
      desplazamiento = car - palabras[posicion].ini
    } else if (car < palabras[posicion].ini && posicion > 0 && car > palabras[posicion - 1].fin) {
      avisos.push(`«${nombre}» estaba entre «${palabras[posicion - 1].txt}» y «${palabras[posicion].txt}»; se ubicó al inicio de «${palabras[posicion].txt}».`)
    }
    const orden = usados.get(posicion) ?? 0
    usados.set(posicion, orden + 1)
    acordes.push({ posicion, desplazamiento, orden, nombre, opcional })
  }

  return { texto: palabras.map((p) => p.txt).join(' '), acordes, avisos }
}

/** Inverso de parsearCifrado: { texto, acordes } → "[Sol]Oh [Re]Dios" (útil para editar). */
export function serializarCifrado(texto, acordes = []) {
  const palabras = palabrasDe(texto)
  const porPalabra = new Map()
  for (const a of [...acordes].sort((x, y) => x.posicion - y.posicion || (x.orden ?? 0) - (y.orden ?? 0))) {
    const lista = porPalabra.get(a.posicion) ?? []
    lista.push(a)
    porPalabra.set(a.posicion, lista)
  }
  const etiqueta = (a) => {
    const nombre = a.acorde?.nombre ?? a.nombre
    return `[${a.opcional ? `(${nombre})` : nombre}]`
  }
  const partes = palabras.map((p, i) => {
    let s = p
    // insertar de atrás hacia adelante para no correr los índices
    for (const a of [...(porPalabra.get(i) ?? [])].sort((x, y) => (y.desplazamiento ?? 0) - (x.desplazamiento ?? 0) || (y.orden ?? 0) - (x.orden ?? 0))) {
      const d = Math.min(a.desplazamiento ?? 0, s.length)
      s = s.slice(0, d) + etiqueta(a) + s.slice(d)
    }
    return s
  })
  const finales = (porPalabra.get(palabras.length) ?? []).map(etiqueta).join('')
  return (partes.join(' ') + finales).trimEnd()
}

/**
 * Prepara una línea para mostrarla con cifrado.
 *
 * Devuelve una lista de palabras; cada palabra es una lista de trozos que
 * empiezan donde hay un acorde (así el acorde queda sobre la sílaba exacta
 * y la línea solo pasa a la siguiente entre palabras).
 *
 * @param {string} texto
 * @param {{ posicion: number, desplazamiento?: number, orden?: number, opcional?: boolean, acorde: { nombre: string } }[]} acordes
 * @returns {{ trozos: { texto: string, acordes: object[], reservar: boolean }[] }[]}
 */
export function agruparPorPalabra(texto, acordes = []) {
  const palabras = palabrasDe(texto)
  const n = Math.max(palabras.length, ...acordes.map((a) => a.posicion + 1))
  const ordenados = [...acordes].sort(
    (a, b) => a.posicion - b.posicion || (a.desplazamiento ?? 0) - (b.desplazamiento ?? 0) || (a.orden ?? 0) - (b.orden ?? 0),
  )

  const resultado = []
  for (let i = 0; i < n; i++) {
    const palabra = palabras[i] ?? ''
    const deEsta = ordenados.filter((a) => a.posicion === i)
    // cortes dentro de la palabra
    const cortes = [...new Set([0, ...deEsta.map((a) => Math.min(a.desplazamiento ?? 0, palabra.length))])].sort((a, b) => a - b)
    const trozos = cortes.map((c, k) => ({
      texto: palabra.slice(c, cortes[k + 1] ?? palabra.length),
      acordes: deEsta
        .filter((a) => Math.min(a.desplazamiento ?? 0, palabra.length) === c)
        .map((a) => ({ ...a.acorde, opcional: a.opcional ?? false })),
      reservar: false,
    }))
    resultado.push({ trozos })
  }

  // un acorde reserva su ancho si chocaría con el acorde siguiente
  const planos = resultado.flatMap((p, i) => p.trozos.map((t, k) => ({ t, i, k })))
  planos.forEach(({ t }, j) => {
    if (!t.acordes.length) return
    let distancia = t.texto.length
    for (let s = j + 1; s < planos.length; s++) {
      if (planos[s].t.acordes.length) break
      distancia += planos[s].t.texto.length + (planos[s].i !== planos[s - 1].i ? 1 : 0)
    }
    const siguiente = planos.slice(j + 1).find((x) => x.t.acordes.length)
    if (!siguiente) return
    const ancho = t.acordes.reduce((s, a) => s + a.nombre.length + (a.opcional ? 2 : 0) + 1, 0)
    t.reservar = ancho > distancia + 1
  })
  return resultado
}
