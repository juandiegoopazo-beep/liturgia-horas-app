// Lee los archivos de contenido (contenido/semana-N/<dia>/<hora>.txt), alinea
// los acordes de cada variante con la letra del coro y produce:
//   - <salida>/<dia>.json   filas listas para insertar
//   - <salida>/<dia>-revision.md   resumen + casos para revisar a mano
//
// Reglas (no se adivina nada):
//   * La letra (contenido_linea) es la del coro.
//   * Una línea del libro de acordes se usa solo si, sin acordes, su texto es
//     IDÉNTICO a una línea del coro (o a varias consecutivas, si el libro de
//     acordes las juntó). Solo se ignoran espacios repetidos y la marca "/".
//   * Si el texto difiere, esos acordes NO se cargan y el caso va a revisión.
//
// Uso: node scripts/importar/importar.mjs <carpeta_contenido_dia> <carpeta_salida>

import fs from 'node:fs'
import path from 'node:path'
import { parsearCifrado } from '../../src/lib/cifrado.js'

const ACORDE_VALIDO = /^(Do|Re|Mi|Fa|Sol|La|Si)(#|b)?(m)?(7|maj7|sus4|sus2|dim|aug|6|9)?$/

// ---------------------------------------------------------------------------
// Lectura del formato fuente
// ---------------------------------------------------------------------------

function leerArchivo(ruta) {
  const hora = { slug: path.basename(ruta, '.txt'), titulo: '', partes: [], avisos: [] }
  let parte = null
  let variante = null
  let ultimaId = null
  for (const crudo of fs.readFileSync(ruta, 'utf8').split(/\r?\n/)) {
    if (crudo.startsWith('#! ')) {
      hora.avisos.push({ id: ultimaId, parte: parte?.titulo, tipo: 'ocr', texto: crudo.slice(3) })
      continue
    }
    if (crudo.startsWith('# ')) {
      if (!hora.titulo) hora.titulo = crudo.slice(2)
      continue
    }
    if (crudo.startsWith('== ')) {
      const [tipo, titulo, postura] = crudo.slice(3).split('|').map((s) => s.trim())
      parte = { tipo, titulo, postura, rubrica: null, lineas: [], variantes: [] }
      hora.partes.push(parte)
      variante = null
      continue
    }
    if (!parte || crudo.trim() === '') continue
    if (crudo.startsWith('rubrica:')) {
      const r = crudo.slice(8).trim()
      parte.rubrica = r || null
      continue
    }
    if (crudo.startsWith('-- variante:')) {
      const campos = crudo.slice(12).split('|').map((s) => s.trim())
      variante = { nombre: campos[0], melodia: null, nota: null, lineas: [] }
      for (const c of campos.slice(1)) {
        const [k, ...v] = c.split(':')
        if (k.trim() === 'melodia') variante.melodia = v.join(':').trim()
        if (k.trim() === 'nota') variante.nota = v.join(':').trim()
      }
      parte.variantes.push(variante)
      continue
    }
    // "#v" al final = línea corregida a mano tras revisar la imagen (se informa en la revisión)
    const visual = /\s#v\s*$/.test(crudo)
    const automatica = /\s#s\s*$/.test(crudo)
    const sinV = crudo.replace(/\s#[vs]\s*$/, '')
    const m = sinV.match(/^(.*?)\s+#(p\d{3}\.\d{2})\s*$/)
    const texto = (m ? m[1] : sinV).trimEnd()
    const id = m ? m[2] : null
    ultimaId = id ?? ultimaId
    if (variante) {
      if (texto !== '~') variante.lineas.push({ id, texto })
      if (automatica) {
        hora.avisos.push({ id, parte: parte.titulo, variante: variante.nombre, tipo: 'ocr-auto', texto: `Línea de acordes con corrección sistemática de OCR (palabras pegadas): «${texto}»` })
      }
      if (visual) {
        hora.avisos.push({ id, parte: parte.titulo, variante: variante.nombre, tipo: 'corregida', texto: `Línea de acordes corregida en revisión visual (error de OCR): «${texto}»` })
      }
    } else {
      parte.lineas.push({ id, texto: texto === '~' ? '' : texto })
    }
  }
  // sin líneas en blanco al inicio/final ni repetidas
  for (const p of hora.partes) {
    p.lineas = p.lineas.filter((l, i, a) => l.texto !== '' || (i > 0 && i < a.length - 1 && a[i - 1].texto !== ''))
  }
  return hora
}

// ---------------------------------------------------------------------------
// Alineación
// ---------------------------------------------------------------------------

const normalizar = (s) => s.replace(/\s\/\s/g, ' ').replace(/\s+/g, ' ').trim()

// Número de tono al inicio de la línea ("1 Desde ahora…"): el coro lo trae y el libro de acordes a veces no.
// Por decisión del usuario (23-12-2026) no cuenta como diferencia de contenido.
const TONO = /^\d\s+/
const sinTono = (s) => s.replace(TONO, '')

/** Para una línea del coro: mapa índice de palabra normalizada -> índice de palabra real
 *  (saltando "/" y, si se pide, el número de tono inicial). */
function mapaPalabras(texto, saltarTono = false) {
  const reales = texto.split(/\s+/).filter(Boolean)
  const mapa = []
  reales.forEach((w, i) => {
    if (w === '/') return
    if (saltarTono && i === 0 && /^\d$/.test(w)) return
    mapa.push(i)
  })
  return mapa
}

function similitud(a, b) {
  const pa = new Set(a.toLowerCase().split(' '))
  const pb = b.toLowerCase().split(' ')
  const comunes = pb.filter((w) => pa.has(w)).length
  return comunes / Math.max(pa.size, pb.length, 1)
}

function alinearVariante(parte, variante, avisos) {
  const canon = parte.lineas.map((l, i) => ({ i, norm: normalizar(l.texto) })).filter((c) => c.norm)
  const usadas = new Set()
  const ubicados = [] // { linea, posicion, desplazamiento, orden, nombre, opcional }
  let puntero = 0

  // cola de renglones ya analizados; un renglón puede partirse en dos (ver 2b)
  const cola = variante.lineas.map((vl) => ({ id: vl.id, ...parsearCifrado(vl.texto), nuevo: true }))
  while (cola.length) {
    const vl = cola.shift()
    const { texto, acordes } = vl
    const norm = normalizar(texto)
    if (!acordes.length && !norm) continue
    if (vl.nuevo) {
      for (const a of vl.avisos) avisos.push({ id: vl.id, parte: parte.titulo, variante: variante.nombre, tipo: 'posicion', texto: a })
    }

    // 1) misma línea (buscando primero hacia adelante)
    const orden = [...canon.slice(puntero), ...canon.slice(0, puntero)]
    let destino = orden.find((c) => !usadas.has(c.i) && c.norm === norm) ?? orden.find((c) => c.norm === norm)
    let grupo = destino ? [destino] : null
    // 1b) el coro trae número de tono y el libro de acordes no
    if (!grupo && !TONO.test(norm)) {
      destino = orden.find((c) => !usadas.has(c.i) && TONO.test(c.norm) && sinTono(c.norm) === norm) ??
        orden.find((c) => TONO.test(c.norm) && sinTono(c.norm) === norm)
      if (destino) grupo = [{ ...destino, norm: sinTono(destino.norm), tono: true }]
    }

    // 2) varias líneas del coro juntas en una del libro de acordes
    if (!grupo) {
      for (let k = 0; k < canon.length && !grupo; k++) {
        let acum = ''
        for (let n = k; n < Math.min(canon.length, k + 4); n++) {
          acum = acum ? `${acum} ${canon[n].norm}` : canon[n].norm
          if (n > k && acum === norm) grupo = canon.slice(k, n + 1)
          if (acum.length >= norm.length) break
        }
      }
    }

    // 2b) el renglón del libro de acordes EMPIEZA con una línea completa del coro (y sigue con otra cosa):
    //     se separa; el resto se procesa como un renglón nuevo
    if (!grupo) {
      const prefijo = [...orden.filter((c) => !usadas.has(c.i)), ...orden]
        .find((c) => c.norm.split(' ').length >= 3 && norm.startsWith(`${c.norm} `))
      if (prefijo) {
        const n = prefijo.norm.split(' ').length
        const palabras = texto.split(/\s+/).filter(Boolean)
        cola.unshift({
          id: vl.id,
          texto: palabras.slice(n).join(' '),
          acordes: acordes.filter((a) => a.posicion >= n).map((a) => ({ ...a, posicion: a.posicion - n })),
          avisos: [],
          nuevo: false,
        })
        grupo = [prefijo]
        vl.acordes = acordes.filter((a) => a.posicion < n)
      }
    }

    if (!grupo) {
      if (acordes.length) {
        const parecida = [...canon].sort((a, b) => similitud(norm, b.norm) - similitud(norm, a.norm))[0]
        const sim = parecida ? similitud(norm, parecida.norm) : 0
        avisos.push({
          textoAcordes: texto,
          id: vl.id, parte: parte.titulo, variante: variante.nombre, tipo: sim >= 0.5 ? 'texto' : 'sin-par',
          texto: sim >= 0.5
            ? `Texto distinto entre ediciones — coro: «${parte.lineas[parecida.i].texto}» · acordes: «${texto}». Sus ${acordes.length} acorde(s) no se cargan.`
            : `Línea del libro de acordes sin equivalente en el coro: «${texto}». Sus ${acordes.length} acorde(s) no se cargan.`,
        })
      }
      continue
    }

    // repartir los acordes entre las líneas del grupo
    let base = 0
    for (const c of grupo) {
      const nPal = c.norm.split(' ').length
      const mapa = mapaPalabras(parte.lineas[c.i].texto, c.tono)
      for (const a of vl.acordes) {
        const esUltima = c === grupo[grupo.length - 1]
        if (a.posicion >= base && (a.posicion < base + nPal || (esUltima && a.posicion === base + nPal))) {
          const local = a.posicion - base
          const posicion = local < mapa.length ? mapa[local] : parte.lineas[c.i].texto.split(/\s+/).filter(Boolean).length
          ubicados.push({ linea: c.i, posicion, desplazamiento: a.desplazamiento, nombre: a.nombre, opcional: a.opcional })
        }
      }
      usadas.add(c.i)
      base += nPal
    }
    puntero = canon.findIndex((c) => c.i === grupo[grupo.length - 1].i) + 1
  }

  // validar nombres, descartar duplicados exactos (el OCR a veces lee dos veces el mismo acorde)
  // y numerar `orden` por palabra
  const validos = []
  const vistos = new Set()
  for (const u of ubicados) {
    const clave = `${u.linea}:${u.posicion}:${u.desplazamiento}:${u.nombre}`
    if (vistos.has(clave)) continue
    vistos.add(clave)
    if (!ACORDE_VALIDO.test(u.nombre)) {
      avisos.push({ parte: parte.titulo, variante: variante.nombre, tipo: 'acorde', texto: `Acorde no reconocido «${u.nombre}» en «${parte.lineas[u.linea].texto}»; no se carga.` })
      continue
    }
    validos.push(u)
  }
  validos.sort((a, b) => a.linea - b.linea || a.posicion - b.posicion || a.desplazamiento - b.desplazamiento)
  const cuenta = new Map()
  for (const u of validos) {
    const k = `${u.linea}:${u.posicion}`
    u.orden = cuenta.get(k) ?? 0
    cuenta.set(k, u.orden + 1)
  }
  return validos
}

// ---------------------------------------------------------------------------

function main() {
  const [carpeta, salida] = process.argv.slice(2)
  const dia = path.basename(carpeta)
  const archivos = fs.readdirSync(carpeta).filter((f) => f.endsWith('.txt')).sort()
  const horas = []
  let avisos = []
  for (const f of archivos) {
    const h = leerArchivo(path.join(carpeta, f))
    for (const a of h.avisos) avisos.push({ hora: h.slug, ...a })
    for (const p of h.partes) {
      for (const v of p.variantes) {
        const av = []
        v.acordes = alinearVariante(p, v, av)
        for (const a of av) avisos.push({ hora: h.slug, ...a })
        delete v.lineas
      }
      p.lineas = p.lineas.map((l) => l.texto)
    }
    delete h.avisos
    horas.push(h)
  }

  fs.mkdirSync(salida, { recursive: true })
  fs.writeFileSync(path.join(salida, `${dia}.json`), JSON.stringify({ dia, horas }, null, 1))

  // resumen
  const nombres = new Set()
  let partes = 0, lineas = 0, acordes = 0, variantes = 0
  const filas = []
  for (const h of horas) {
    let hp = 0, hl = 0, ha = 0, hv = 0
    for (const p of h.partes) {
      hp++
      hl += p.lineas.filter(Boolean).length
      for (const v of p.variantes) {
        hv++
        ha += v.acordes.length
        v.acordes.forEach((a) => nombres.add(a.nombre))
      }
    }
    partes += hp; lineas += hl; acordes += ha; variantes += hv
    filas.push(`| ${h.titulo} | ${hp} | ${hl} | ${hv} | ${ha} |`)
  }
  // "Ale lu u ya" silabeado en las invocaciones: un caso repetido en todas las horas; se agrupa
  const esAleluya = (a) => (a.tipo === 'texto' || a.tipo === 'sin-par') && /(^|\s)(Ale\s?lu|Al\s?e\s?lu|u\s+ya)/i.test(a.textoAcordes ?? '')
  const aleluya = avisos.filter(esAleluya)
  avisos = avisos.filter((a) => !esAleluya(a))
  if (aleluya.length) {
    avisos.unshift({
      tipo: 'texto', hora: [...new Set(aleluya.map((a) => a.hora))].join(', '),
      texto: `Invocación inicial: el coro dice «Amén. (Aleluya)» y el libro de acordes «Ale lu u ya» silabeado (${aleluya.length} renglones). Los acordes de ese final no se cargan; el resto de la invocación sí.`,
    })
  }
  const porTipo = {}
  for (const a of avisos) porTipo[a.tipo] = (porTipo[a.tipo] ?? 0) + 1

  const md = [
    `# Revisión · ${dia}`,
    '',
    '| Hora | Partes | Líneas | Variantes | Acordes |',
    '|---|---|---|---|---|',
    ...filas,
    `| **Total** | **${partes}** | **${lineas}** | **${variantes}** | **${acordes}** |`,
    '',
    `Acordes distintos (${nombres.size}): ${[...nombres].sort().join(', ')}`,
    '',
    `## Casos para revisar (${avisos.length})`,
    '',
    ...Object.entries(porTipo).map(([t, n]) => `- ${t}: ${n}`),
    '',
    ...avisos.map((a) => `- [${a.hora}${a.id ? ` · ${a.id}` : ''}] ${a.parte ?? ''}${a.variante ? ` (${a.variante})` : ''} — ${a.tipo}: ${a.texto}`),
  ]
  fs.writeFileSync(path.join(salida, `${dia}-revision.md`), md.join('\n') + '\n')
  console.log(md.slice(0, 12 + Object.keys(porTipo).length).join('\n'))
}

main()
