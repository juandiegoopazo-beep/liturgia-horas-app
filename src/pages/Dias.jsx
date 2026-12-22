import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { DIAS } from '../data/catalogos'
import { buscarSemana } from '../data/api'
import NoEncontrado from './NoEncontrado'

export default function Dias() {
  const semana = buscarSemana(useParams().semana)
  const [hoy] = useState(() => new Date().getDay()) // 0 = domingo, igual que dia_semana.id
  if (!semana) return <NoEncontrado />

  return (
    <>
      <h1>Semana {semana.nombre}</h1>
      <ul className="lista">
        {DIAS.map((d) => (
          <li key={d.id}>
            <Link to={`/semana/${semana.id}/${d.slug}`} className="tarjeta fila">
              <span>{d.nombre}</span>
              {d.id === hoy && <span className="etiqueta">Hoy</span>}
            </Link>
          </li>
        ))}
      </ul>
    </>
  )
}
