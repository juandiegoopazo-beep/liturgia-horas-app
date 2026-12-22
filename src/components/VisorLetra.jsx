import { segmentarLinea } from '../lib/cifrado'

/**
 * Muestra las líneas de una parte.
 * - version "coro": solo contenido_linea.texto
 * - version "acordes": cada acorde sobre la letra exacta (contenido_linea_acorde.posicion)
 *
 * @param {{ lineas: object[], conAcordes: boolean, onAcorde?: (acorde) => void }} props
 */
export default function VisorLetra({ lineas, conAcordes, onAcorde }) {
  if (!lineas?.length) return <p className="tenue chico">Sin contenido para esta versión.</p>

  return (
    <div className={`letra ${conAcordes ? 'letra-acordes' : 'letra-coro'}`}>
      {lineas.map((l) => {
        if (!l.texto && !(conAcordes && l.acordes.length)) {
          return <div key={l.id} className="linea-blanco" aria-hidden="true" />
        }
        if (!conAcordes || !l.acordes.length) {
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
  const palabras = segmentarLinea(linea.texto, linea.acordes)
  return (
    <p className="linea linea-cifrada">
      {palabras.map((palabra, i) => (
        <span key={i} className={palabra.espacio ? 'espacio' : 'palabra'}>
          {palabra.trozos.map((t, j) => (
            <span key={j} className={`trozo${t.acorde?.reservar ? ' reservar' : ''}`}>
              <span className="acorde-ancla">
                {t.acorde && (
                  <button type="button" className="acorde" onClick={() => onAcorde?.(t.acorde)}>
                    {t.acorde.nombre}
                  </button>
                )}
              </span>
              <span className="silaba">{t.texto}</span>
            </span>
          ))}
        </span>
      ))}
    </p>
  )
}
