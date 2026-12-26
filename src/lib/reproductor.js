// Reproducción de una frase con tono senoidal de referencia y cursor sincronizado.
//
// Una sola fuente de tiempo: el reloj del AudioContext.
// - El sonido se programa por adelantado en ese reloj (precisión de muestra).
// - El cursor NO usa temporizadores: en cada cuadro (requestAnimationFrame) se calcula
//   qué instante del audio se está OYENDO (getOutputTimestamp, que incluye la latencia de
//   salida) y se marca la nota cuyo intervalo programado lo contiene.

export const ADELANTO = 0.1 // s entre el arranque y la primera nota (margen para programar)
const SILENCIO = 0.04 // s de silencio al final de cada nota (separa notas repetidas)
const VOLUMEN = 0.25

/**
 * Notas de una partitura ya dibujada por abcjs, con su momento exacto (ms desde el inicio).
 * Duración: la escrita, sin pisar la nota siguiente.
 */
export function notasDeVisual(abcjs, v) {
  const msPorRedonda = (4 * 60000) / (v.getBpm() || 100)
  const eventos = new abcjs.TimingCallbacks(v, {}).noteTimings.filter((e) => e.type === 'event' && e.midiPitches?.length)
  return eventos.map((e, k) => {
    const escrita = e.midiPitches[0].duration * msPorRedonda
    const hastaSiguiente = k + 1 < eventos.length ? eventos[k + 1].milliseconds - e.milliseconds : escrita
    return { ms: e.milliseconds, msDur: Math.min(escrita, hastaSiguiente), pitch: e.midiPitches[0].pitch, elementos: (e.elements ?? []).flat() }
  })
}

/** Frecuencia (Hz) de una altura MIDI, con transposición en semitonos. */
export const frecuencia = (pitch, transposicion = 0) => 440 * 2 ** ((pitch + transposicion - 69) / 12)

/**
 * Programa las notas en el contexto de audio.
 * @param {BaseAudioContext} ctx
 * @param {AudioNode} destino
 * @param {{ ms: number, msDur: number, pitch: number }[]} notas  tiempos relativos al inicio de la frase
 * @param {number} t0  instante (reloj de audio) en que suena la primera nota
 * @returns {{ ini: number, fin: number, nodos: {o: OscillatorNode, g: GainNode}[] }[]}
 */
export function programar(ctx, destino, notas, t0, transposicion = 0) {
  return notas.map((n) => {
    const ini = t0 + n.ms / 1000
    const fin = ini + n.msDur / 1000
    const dur = Math.max(0.06, fin - ini - SILENCIO)
    const o = ctx.createOscillator()
    const g = ctx.createGain()
    o.type = 'sine'
    o.frequency.value = frecuencia(n.pitch, transposicion)
    g.gain.setValueAtTime(0, ini)
    g.gain.linearRampToValueAtTime(VOLUMEN, ini + 0.01)
    g.gain.setValueAtTime(VOLUMEN, ini + dur - 0.02)
    g.gain.linearRampToValueAtTime(0, ini + dur)
    o.connect(g).connect(destino)
    o.start(ini)
    o.stop(ini + dur + 0.01)
    return { ini, fin, nodos: [{ o, g }] }
  })
}

/**
 * Instante del reloj de audio que se está oyendo ahora (performance.now() = ahoraMs).
 * getOutputTimestamp relaciona el reloj de audio con performance.now() en el punto de salida
 * (después de la latencia del dispositivo). Si no está disponible, se descuenta la latencia declarada.
 */
export function tiempoOido(ctx, ahoraMs) {
  const ts = typeof ctx.getOutputTimestamp === 'function' ? ctx.getOutputTimestamp() : null
  if (ts && ts.contextTime > 0 && ts.performanceTime > 0) {
    return ts.contextTime + (ahoraMs - ts.performanceTime) / 1000
  }
  return ctx.currentTime - (ctx.outputLatency || 0) - (ctx.baseLatency || 0)
}

/** Índice de la nota que suena en el instante t (o -1 si ninguna). Intervalos [ini, siguiente ini). */
export function notaEn(tiempos, t) {
  let lo = 0
  let hi = tiempos.length - 1
  if (!tiempos.length || t < tiempos[0].ini || t >= tiempos[hi].fin) return -1
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1
    if (tiempos[mid].ini <= t) lo = mid
    else hi = mid - 1
  }
  return lo
}

/**
 * Toca la frase y mueve el cursor.
 * @param {{ ctx: AudioContext, notas: {ms, msDur, pitch, elementos}[], transposicion?: number,
 *           alMarcar?: (i: number, info: object) => void, alTerminar?: () => void }} op
 * @returns {() => void} detener
 */
export function reproducir({ ctx, notas, transposicion = 0, alMarcar, alTerminar }) {
  let vivo = true
  let raf = 0
  let actual = -1
  let tiempos = []
  const detener = () => {
    if (!vivo) return
    vivo = false
    cancelAnimationFrame(raf)
    const t = ctx.currentTime
    for (const { nodos } of tiempos) {
      for (const { o, g } of nodos) {
        try {
          g.gain.cancelScheduledValues(t)
          g.gain.setValueAtTime(0, t)
          o.stop(t + 0.01)
        } catch {
          /* ya terminó */
        }
      }
    }
    alMarcar?.(-1, null)
    alTerminar?.()
  }
  ctx.resume().then(() => {
    if (!vivo) return
    const t0 = ctx.currentTime + ADELANTO
    tiempos = programar(ctx, ctx.destination, notas, t0, transposicion)
    const fin = tiempos[tiempos.length - 1].fin
    const cuadro = (ahoraMs) => {
      if (!vivo) return
      const t = tiempoOido(ctx, ahoraMs)
      const i = notaEn(tiempos, t)
      if (i !== actual && i !== -1) {
        actual = i
        alMarcar?.(i, { programado: tiempos[i].ini, oido: t, ahoraMs })
      }
      if (t >= fin) { detener(); return }
      raf = requestAnimationFrame(cuadro)
    }
    raf = requestAnimationFrame(cuadro)
  })
  return detener
}
