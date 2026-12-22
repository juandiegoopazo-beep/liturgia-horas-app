import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { POSTURA_LABEL, VERSIONES } from '../data/catalogos'
import { buscarDia, buscarHora, buscarSemana, obtenerOficio } from '../data/api'
import NoEncontrado from './NoEncontrado'
import VisorLetra from '../components/VisorLetra'
import AcordeModal from '../components/AcordeModal'

const CLAVE_VERSION = 'liturgia.version'

function leerVersion() {
  // ?v=acordes / ?v=coro en la URL tiene prioridad (enlaces compartidos)
  const deUrl = new URLSearchParams(window.location.search).get('v')
  if (VERSIONES.some((v) => v.slug === deUrl)) return deUrl
  try {
    return localStorage.getItem(CLAVE_VERSION) || 'coro'
  } catch {
    return 'coro'
  }
}

export default function Oficio() {
  const params = useParams()
  const semana = buscarSemana(params.semana)
  const dia = buscarDia(params.dia)
  const hora = buscarHora(params.hora)

  const [version, setVersion] = useState(leerVersion)
  const [acordeAbierto, setAcordeAbierto] = useState(null)
  const clave = `${params.semana}/${params.dia}/${params.hora}`
  const [resultado, setResultado] = useState({ clave: null, oficio: null, error: null })
  // Si el resultado guardado es de otra ruta, estamos cargando la nueva
  const estado = resultado.clave === clave ? { cargando: false, ...resultado } : { cargando: true }

  useEffect(() => {
    if (!semana || !dia || !hora) return
    let vigente = true
    obtenerOficio({ semana, dia, hora })
      .then((oficio) => vigente && setResultado({ clave, oficio, error: null }))
      .catch((error) => vigente && setResultado({ clave, oficio: null, error }))
    return () => {
      vigente = false
    }
  }, [clave, semana, dia, hora])

  if (!semana || !dia || !hora) return <NoEncontrado />

  const cambiarVersion = (v) => {
    setVersion(v)
    try {
      localStorage.setItem(CLAVE_VERSION, v)
    } catch {
      /* sin almacenamiento: no pasa nada */
    }
  }

  const subtitulo = hora.usa_dia
    ? `${dia.nombre}${hora.usa_semana ? ` · Semana ${semana.nombre}` : ''}`
    : 'Oficio propio'

  return (
    <>
      <h1>
        {hora.nombre} <span className="tenue">· {subtitulo}</span>
      </h1>

      <div className="selector-version" role="radiogroup" aria-label="Versión">
        {VERSIONES.map((v) => (
          <button
            key={v.slug}
            role="radio"
            aria-checked={version === v.slug}
            className={version === v.slug ? 'activo' : ''}
            onClick={() => cambiarVersion(v.slug)}
            title={v.descripcion}
          >
            {v.nombre}
          </button>
        ))}
      </div>

      {estado.cargando && <p className="tenue">Cargando…</p>}
      {estado.error && <p className="aviso error">No se pudo cargar el oficio: {estado.error.message}</p>}

      {estado.oficio && (
        <>
          {estado.oficio.esEjemplo && (
            <p className="aviso">Datos de ejemplo: el contenido real aún no está cargado.</p>
          )}
          <ol className="partes">
            {estado.oficio.partes.map((p) => (
              <li key={p.id} className={`parte parte-${p.parte_slug}`}>
                <div className="parte-cabecera">
                  <h2>{p.titulo}</h2>
                  <span className={`postura postura-${p.postura}`}>{POSTURA_LABEL[p.postura]}</span>
                </div>
                {p.antifona && (
                  <p className="antifona">
                    <em>Ant.</em> {p.antifona}
                  </p>
                )}
                <VisorLetra
                  lineas={p.contenido[version]}
                  conAcordes={version === 'acordes'}
                  onAcorde={setAcordeAbierto}
                />
              </li>
            ))}
          </ol>
        </>
      )}

      <AcordeModal acorde={acordeAbierto} onCerrar={() => setAcordeAbierto(null)} />
    </>
  )
}
