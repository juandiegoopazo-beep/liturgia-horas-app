import { agruparPorPalabra } from '../lib/cifrado'

/**
 * Muestra las líneas de una parte (las mismas para ambas vistas).
 * - vista "coro":    solo contenido_linea.texto
 * - vista "acordes": texto + acordes de contenido_linea_acorde sobre su palabra
 *
 * @param {{ lineas: object[], conAcordes: boolean, onAcorde?: (acorde) => void }} props
 */
export default function VisorLetra({ lineas, conAcordes, onAcorde }) {
  if (!lineas?.length) return <p className="tenue chico">Sin contenido todavía.</p>

  return (
    <div className={`letra ${conAcordes ? 'letra-acordes' : 'letra-coro'}`}>
      {lineas.map((l) => {
        const cifrada = conAcordes && l.acordes.length > 0
        if (!l.texto && !cifrada) return <div key={l.id} className="linea-blanco" aria-hidden="true" />
        if (!cifrada) {
          return (
            <p key={l.id} className="linea">
              {l.texto}
            </p>
          )
        }
        return <LineaConAcordes key={l.id} linea={l} onAcorde={onAcorde} />
      })}
    </div>
  )
}

function LineaConAcordes({ linea, onAcorde }) {
  const palabras = agruparPorPalabra(linea.texto, linea.acordes)
  return (
    <p className="linea linea-cifrada">
      {palabras.map((p, i) => (
        <span key={i} className="palabra">
          {p.trozos.map((t, k) => (
            <span key={k} className={`trozo${t.reservar ? ' reservar' : ''}`}>
              <span className="acorde-ancla">
                {t.acordes.length > 0 && (
                  <span className="acordes">
                    {t.acordes.map((a, j) => (
                      <button
                        key={j}
                        type="button"
                        className={`acorde${a.opcional ? ' opcional' : ''}`}
                        title={a.opcional ? 'Acorde opcional' : undefined}
                        onClick={() => onAcorde?.(a)}
                      >
                        {a.opcional ? `(${a.nombre})` : a.nombre}
                      </button>
                    ))}
                  </span>
                )}
              </span>
              <span className="texto-palabra">{t.texto}</span>
            </span>
          ))}
        </span>
      ))}
    </p>
  )
}
