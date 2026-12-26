// Hoja de comparación (solo en desarrollo): cada frase transcrita, dibujada con
// abcjs desde la base, junto al recorte del libro de coro. Los recortes están en
// public/previa/partituras/ (ignorado por git: material del Movimiento).
import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import Partitura from '../components/Partitura'

export default function CompararPartituras() {
  const [melodias, setMelodias] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    const listo = (data) => {
      window.__melodias = data // para la prueba automática
      setMelodias(data)
    }
    // ?fuente=archivo: lee las melodías del archivo del repositorio (para revisar antes de cargar a la base)
    const params = new URLSearchParams(window.location.search)
    const filtro = params.get('claves')?.split(',')
    const filtrar = (data) => (filtro ? data.filter((m) => filtro.includes(m.clave)) : data)
    if (params.get('fuente') === 'archivo') {
      import('../../contenido/partituras/semana-1/domingo.json')
        .then((mod) => listo(filtrar(Object.entries(mod.default.melodias).map(([clave, m], k) => ({ id: k + 1, clave, ...m })))))
        .catch(setError)
    } else {
      supabase
        .from('melodia')
        .select('id, clave, abc, descripcion, fuente, revisado')
        .order('id')
        .then(({ data, error: e }) => (e ? setError(e) : listo(filtrar(data))))
    }
    // Para la prueba automática de sincronía (scripts de prueba con navegador)
    Promise.all([import('abcjs'), import('../lib/reproductor')]).then(([a, r]) => {
      window.__prueba = { abcjs: a.default ?? a, reproductor: r }
    })
  }, [])

  return (
    <>
      <h1>
        Partituras <span className="tenue">· hoja de comparación</span>
      </h1>
      <p className="tenue chico">
        Arriba: recorte del libro de coro. Abajo: la transcripción guardada en la base (notación ABC), con
        el mismo componente que usa la app. ▶ toca cada nota con un tono de referencia.
      </p>
      {error && <p className="aviso error">No se pudieron leer las melodías: {error.message}</p>}
      {!melodias && !error && <p className="tenue">Cargando…</p>}
      <ol className="comparar">
        {melodias?.map((m) => (
          <li key={m.id} className="comparar-item">
            <h2>{m.descripcion}</h2>
            <p className="tenue chico">
              {m.fuente} · <code>{m.clave}</code> · {m.revisado ? 'revisada' : 'por revisar'}
            </p>
            <img src={`/previa/partituras/${m.clave}.png`} alt={`Libro de coro: ${m.fuente}`} loading="lazy" />
            <Partitura melodia={m} abiertaInicial />
          </li>
        ))}
      </ol>
    </>
  )
}
