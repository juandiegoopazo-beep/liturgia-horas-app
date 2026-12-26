import { useEffect, useId, useRef, useState } from 'react'
import { notasDeVisual, reproducir } from '../lib/reproductor'

/**
 * Partitura de una frase musical (notación ABC guardada como texto).
 * - Colapsada por defecto: botón «♪ ver partitura».
 * - Al abrir: abcjs dibuja el pentagrama (se carga solo la primera vez).
 * - ▶ toca cada nota con un tono senoidal de referencia (Web Audio, sin conexión)
 *   y un cursor marca la nota que suena.
 *
 * @param {{ melodia: { abc: string, descripcion?: string }, nota?: string, transposicion?: number, abiertaInicial?: boolean }} props
 */
export default function Partitura({ melodia, nota, transposicion = 0, abiertaInicial = false }) {
  const [abierta, setAbierta] = useState(abiertaInicial)
  const idPanel = useId()
  return (
    <div className="partitura">
      <button
        type="button"
        className="partitura-boton"
        aria-expanded={abierta}
        aria-controls={idPanel}
        onClick={() => setAbierta((a) => !a)}
      >
        <span aria-hidden="true">♪</span> {abierta ? 'ocultar partitura' : 'ver partitura'}
      </button>
      {abierta && <Panel id={idPanel} melodia={melodia} nota={nota} transposicion={transposicion} />}
    </div>
  )
}

// ¿Las notas tienen barras? (sin barras abcjs no puede partir la frase en renglones)
const tieneBarras = (abc) =>
  abc
    .split('\n')
    .filter((l) => !/^[A-Za-z]:/.test(l))
    .some((l) => l.includes('|'))

// Un solo sonido a la vez en toda la página
let detenerActual = null

function Panel({ id, melodia, nota, transposicion }) {
  const contenedor = useRef(null)
  const visual = useRef(null)
  const [estado, setEstado] = useState('cargando') // cargando | listo | sonando | error
  const detener = useRef(() => {})

  useEffect(() => {
    let vigente = true
    let observador = null
    const dibujar = (abcjs) => {
      const el = contenedor.current
      if (!el) return
      // Las notas nunca se aprietan bajo su ancho natural (así la letra no se monta). Si la frase no cabe
      // en el panel: se parte en renglones por las barras y/o se achica el dibujo completo.
      const ancho = Math.max(200, Math.floor(el.parentElement.clientWidth) - 4)
      const COMODA = 0.78 // escala buscada al partir en renglones
      const MINIMA = 0.65 // escala mínima legible
      const dibujarCon = (staffwidth, { partir = false } = {}) =>
        abcjs.renderAbc(el, melodia.abc, {
          add_classes: true,
          visualTranspose: transposicion,
          foregroundColor: 'currentColor',
          staffwidth,
          ...(partir ? { wrap: { minSpacing: 1.6, maxSpacing: 2.8, preferredMeasuresPerLine: 4 } } : {}),
          minPadding: 6,
          // no estirar la línea: las notas quedan a su distancia natural según la letra
          format: { vocalfont: 'sans-serif 13', annotationfont: 'sans-serif 12', stretchlast: false },
          paddingtop: 4, paddingbottom: 4, paddingleft: 0, paddingright: 0,
        })[0]
      // borde derecho del contenido dibujado, en unidades de abcjs (sin escala)
      const derecha = () => {
        const caja = el.querySelector('svg')?.getBBox()
        return caja ? caja.x + caja.width : 0
      }
      let v = dibujarCon(ancho)
      const natural = derecha()
      el.dataset.ajuste = 'natural'
      let sw = ancho
      if (natural > ancho) {
        sw = Math.ceil(natural) + 4
        if (natural > ancho / COMODA && tieneBarras(melodia.abc)) {
          // renglones: se agranda el ancho de referencia hasta que ningún renglón se salga
          sw = Math.floor(ancho / COMODA)
          for (let k = 0; k < 4; k++) {
            v = dibujarCon(sw, { partir: true })
            const d = derecha()
            if (d <= sw + 1) break
            sw = Math.ceil(d) + 4
          }
          el.dataset.ajuste = 'renglones'
        } else {
          v = dibujarCon(sw)
          el.dataset.ajuste = 'linea'
        }
      }
      // Se achica el dibujo entero (notas y letra por igual) para que quepa; nunca bajo MINIMA:
      // si así tampoco cabe, el panel se desplaza horizontalmente.
      const escala = Math.max(MINIMA, Math.min(1, ancho / sw))
      const svg = el.querySelector('svg')
      if (svg && escala < 1) {
        const w = Number(svg.getAttribute('width')) || sw
        const h = Number(svg.getAttribute('height')) || svg.getBBox().height
        svg.setAttribute('viewBox', `0 0 ${w} ${h}`)
        svg.setAttribute('width', String(Math.ceil(w * escala)))
        svg.setAttribute('height', String(Math.ceil(h * escala)))
        // abcjs fija en el contenedor el alto sin escalar y overflow oculto: se ajustan a la escala
        el.style.height = `${Math.ceil(h * escala)}px`
        el.style.width = `${Math.ceil(w * escala)}px`
        el.style.overflow = 'visible'
        if (ancho / sw < MINIMA) el.dataset.ajuste += '-desplaza'
      }
      el.dataset.medidas = `${ancho}/${Math.round(natural)}`
      v.setUpAudio({})
      visual.current = { abcjs, v }
    }
    import('abcjs')
      .then((mod) => {
        if (!vigente || !contenedor.current) return
        const abcjs = mod.default ?? mod
        dibujar(abcjs)
        setEstado('listo')
        // si cambia el ancho (giro del teléfono), se vuelve a dibujar (salvo mientras suena)
        let ultimo = contenedor.current.parentElement.clientWidth
        observador = new ResizeObserver(() => {
          const w = contenedor.current?.parentElement.clientWidth
          if (!w || Math.abs(w - ultimo) < 24 || detenerActual) return
          ultimo = w
          dibujar(abcjs)
        })
        observador.observe(contenedor.current.parentElement)
      })
      .catch(() => vigente && setEstado('error'))
    return () => {
      vigente = false
      observador?.disconnect()
      detener.current()
    }
  }, [melodia.abc, transposicion])

  const tocar = () => {
    if (estado === 'sonando') { detener.current(); return }
    if (!visual.current) return
    if (detenerActual) detenerActual()
    const { abcjs, v } = visual.current
    const Ctx = window.AudioContext || window.webkitAudioContext
    if (!Ctx) { setEstado('error'); return }
    const notas = notasDeVisual(abcjs, v)
    if (!notas.length) return
    const ctx = new Ctx({ latencyHint: 'interactive' })
    const marcadas = []
    const desmarcar = () => { marcadas.splice(0).forEach((el) => el.classList.remove('sonando')) }
    const log = window.__partituraLog // prueba de sincronía (solo si existe)
    const parar = reproducir({
      ctx,
      notas,
      transposicion,
      alMarcar: (i, info) => {
        desmarcar()
        if (i < 0) return
        for (const el of notas[i].elementos) { el.classList.add('sonando'); marcadas.push(el) }
        if (Array.isArray(log)) log.push({ clave: melodia.clave, i, ...info,
          latencia: (ctx.outputLatency || 0) + (ctx.baseLatency || 0) })
        // si la partitura se desplaza horizontalmente (teléfono), el panel sigue a la nota que suena
        const panel = contenedor.current?.parentElement
        const nota = notas[i].elementos[0]
        if (panel && nota && panel.scrollWidth > panel.clientWidth) {
          const p = panel.getBoundingClientRect()
          const n = nota.getBoundingClientRect()
          if (n.left < p.left + 16 || n.right > p.right - 16) {
            panel.scrollTo({ left: panel.scrollLeft + n.left - p.left - p.width / 3, behavior: 'smooth' })
          }
        }
      },
      alTerminar: () => {
        desmarcar()
        setTimeout(() => ctx.close().catch(() => {}), 200)
        if (detenerActual === parar) detenerActual = null
        detener.current = () => {}
        setEstado('listo')
      },
    })
    detener.current = parar
    detenerActual = parar
    setEstado('sonando')
  }

  return (
    <div id={id} className="partitura-panel">
      <div className="partitura-fila">
        <button
          type="button"
          className="partitura-play"
          onClick={tocar}
          disabled={estado === 'cargando' || estado === 'error'}
          aria-label={estado === 'sonando' ? 'Detener' : 'Tocar las notas'}
          title={estado === 'sonando' ? 'Detener' : 'Tocar las notas (tono de referencia)'}
        >
          {estado === 'sonando' ? '■' : '▶'}
        </button>
        <div className="partitura-pentagrama" aria-label={melodia.descripcion || 'Partitura'}>
          <div ref={contenedor} />
        </div>
      </div>
      {estado === 'cargando' && <p className="tenue chico">Cargando partitura…</p>}
      {estado === 'error' && <p className="aviso error chico">No se pudo mostrar o tocar la partitura.</p>}
      {nota && <p className="partitura-nota">{nota}</p>}
    </div>
  )
}
