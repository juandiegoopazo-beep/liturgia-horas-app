import { Link } from 'react-router-dom'
import { SEMANAS } from '../data/catalogos'

// Solo la Semana I tiene material por ahora (PDF de coro y acordes).
const DISPONIBLES = new Set([1])

export default function Semanas() {
  return (
    <>
      <h1>Semana del salterio</h1>
      <ul className="grilla grilla-semanas">
        {SEMANAS.map((s) => (
          <li key={s.id}>
            <Link to={`/semana/${s.id}`} className="tarjeta tarjeta-semana">
              <span className="numero">{s.nombre}</span>
              <span className="detalle">{DISPONIBLES.has(s.id) ? 'Semana' : 'Próximamente'}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  )
}
