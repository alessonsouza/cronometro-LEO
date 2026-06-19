import { useEffect } from 'react'
import type { TempoRegistrado } from '../lib/api'
import { formatTempo } from '../lib/tempo'

type Props = {
  resultado: TempoRegistrado
  onClose: () => void
}

export function SuccessOverlay({ resultado, onClose }: Props) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handler)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', handler)
      document.body.style.overflow = ''
    }
  }, [onClose])

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true">
      <div className="modal-panel">
        <span className="modal-corner tl" />
        <span className="modal-corner tr" />
        <span className="modal-corner bl" />
        <span className="modal-corner br" />

        <div className="success">
          <div className="success-check">✓</div>
          <p className="modal-eyebrow">Tempo registrado</p>
          <p className="success-time">{formatTempo(resultado.tempoMs)}</p>
          <p className="success-msg">
            <strong style={{ color: 'var(--champagne)' }}>{resultado.concurso.label}</strong>
          </p>
          <p className="success-detail">
            <strong>{resultado.clube.nome}</strong>
          </p>
          <div className="success-actions">
            <button type="button" className="btn btn-primary" onClick={onClose}>
              Registrar outro
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
