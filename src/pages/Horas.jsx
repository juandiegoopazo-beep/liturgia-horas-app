import { Link, useParams } from 'react-router-dom'
import { horasDelDia, nombreHora } from '../data/catalogos'
import { buscarDia, buscarSemana } from '../data/api'
import NoEncontrado from './NoEncontrado'

const NOTA = {
  completas: 'Ciclo semanal',
  difuntos: 'Oficio propio',
}

export default function Horas() {
  const params = useParams()
  const semana = buscarSemana(params.semana)
  const dia = buscarDia(params.dia)
  if (!semana || !dia) return <NoEncontrado />

  return (
    <>
      <h1>
        {dia.nombre} <span className="tenue">· Semana {semana.nombre}</span>
      </h1>
      <ul className="lista">
        {horasDelDia(dia).map((h) => (
          <li key={h.id}>
            <Link to={`/semana/${semana.id}/${dia.slug}/${h.slug}`} className="tarjeta fila">
              <span>{nombreHora(h, dia)}</span>
              {NOTA[h.slug] && <span className="tenue chico">{NOTA[h.slug]}</span>}
            </Link>
          </li>
        ))}
      </ul>
    </>
  )
}
