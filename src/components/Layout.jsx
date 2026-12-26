import { Link, Outlet, useParams } from 'react-router-dom'
import { buscarDia, buscarHora, buscarSemana } from '../data/api'
import { nombreHora } from '../data/catalogos'

function Migas() {
  const { semana, dia, hora } = useParams()
  const s = semana && buscarSemana(semana)
  const d = dia && buscarDia(dia)
  const h = hora && buscarHora(hora)
  if (!s) return null

  const migas = [
    { to: '/', label: 'Inicio' },
    { to: `/semana/${s.id}`, label: `Semana ${s.nombre}` },
    d && { to: `/semana/${s.id}/${d.slug}`, label: d.nombre },
    h && { to: null, label: nombreHora(h, d) },
  ].filter(Boolean)

  return (
    <nav className="migas" aria-label="Ruta">
      {migas.map((m, i) => {
        const ultima = i === migas.length - 1
        return (
          <span key={m.label}>
            {ultima || !m.to ? <span aria-current="page">{m.label}</span> : <Link to={m.to}>{m.label}</Link>}
            {!ultima && <span className="sep" aria-hidden="true">›</span>}
          </span>
        )
      })}
    </nav>
  )
}

export default function Layout() {
  return (
    <div className="app">
      <header className="cabecera">
        <Link to="/" className="marca">
          <span className="cruz" aria-hidden="true">✠</span>
          <span>
            <strong>Liturgia de las Horas</strong>
            <small>Movimiento Apostólico Manquehue</small>
          </span>
        </Link>
      </header>
      <main className="contenido">
        <Migas />
        <Outlet />
      </main>
    </div>
  )
}
