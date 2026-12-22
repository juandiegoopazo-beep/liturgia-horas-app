import { useEffect, useRef } from 'react'

/**
 * Ficha de un acorde (tabla `acorde`). Por ahora casi vacía: los campos
 * digitacion / explicacion / audio_url / video_url se llenarán después.
 */
export default function AcordeModal({ acorde, onCerrar }) {
  const ref = useRef(null)

  useEffect(() => {
    const d = ref.current
    if (acorde && d && !d.open) d.showModal()
    if (!acorde && d?.open) d.close()
  }, [acorde])

  return (
    <dialog
      ref={ref}
      className="modal"
      onClose={onCerrar}
      onClick={(e) => e.target === ref.current && ref.current.close()} // clic en el fondo
    >
      {acorde && (
        <>
          <h2 className="modal-titulo">{acorde.nombre}</h2>
          {acorde.digitacion && <p className="digitacion">{acorde.digitacion}</p>}
          <p className={acorde.explicacion ? '' : 'tenue'}>{acorde.explicacion ?? 'Explicación disponible próximamente.'}</p>
          {acorde.audio_url && <audio controls src={acorde.audio_url} />}
          {acorde.video_url && (
            <a href={acorde.video_url} target="_blank" rel="noreferrer">
              Ver video
            </a>
          )}
          <form method="dialog">
            <button className="boton">Cerrar</button>
          </form>
        </>
      )}
    </dialog>
  )
}
