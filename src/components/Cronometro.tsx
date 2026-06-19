import { useEffect, useRef, useState } from 'react'
import { formatTempo } from '../lib/tempo'

type Props = {
  // Reportado a cada frame e nas transições (pausar/zerar). O pai usa para
  // habilitar "Finalizar" e gravar o tempo atual.
  onTempoChange: (ms: number) => void
  // Quando este número muda, o cronômetro zera (usado pelo pai após gravar).
  resetSignal?: number
}

export function Cronometro({ onTempoChange, resetSignal = 0 }: Props) {
  const [ms, setMs] = useState(0)
  const [running, setRunning] = useState(false)

  // Tempo acumulado antes da corrida atual + referência do início da corrida.
  // Medimos com performance.now() (não somamos ticks) para evitar drift.
  const accumRef = useRef(0)
  const startRef = useRef(0)
  const rafRef = useRef<number | null>(null)
  const onChangeRef = useRef(onTempoChange)
  onChangeRef.current = onTempoChange

  const stopLoop = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }
  }

  const report = (value: number) => {
    setMs(value)
    onChangeRef.current(value)
  }

  const tick = () => {
    const elapsed = accumRef.current + (performance.now() - startRef.current)
    report(elapsed)
    rafRef.current = requestAnimationFrame(tick)
  }

  const iniciar = () => {
    if (running) return
    startRef.current = performance.now()
    setRunning(true)
    rafRef.current = requestAnimationFrame(tick)
  }

  const pausar = () => {
    if (!running) return
    stopLoop()
    const elapsed = accumRef.current + (performance.now() - startRef.current)
    accumRef.current = elapsed
    setRunning(false)
    report(elapsed)
  }

  const zerar = () => {
    stopLoop()
    accumRef.current = 0
    startRef.current = 0
    setRunning(false)
    report(0)
  }

  // Cleanup: nunca deixar um rAF rodando após desmontar.
  useEffect(() => stopLoop, [])

  // Reset disparado pelo pai (após gravar com sucesso).
  useEffect(() => {
    if (resetSignal === 0) return
    zerar()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetSignal])

  const [mmss, cs] = formatTempo(ms).split('.')

  return (
    <div className="crono-stage">
      <span className="crono-corner tl" />
      <span className="crono-corner tr" />
      <span className="crono-corner bl" />
      <span className="crono-corner br" />

      <p className={`crono-display${running ? ' running' : ''}`} aria-live="off">
        {mmss}
        <span className="cs">.{cs}</span>
      </p>

      <div className="crono-controls">
        {running ? (
          <button type="button" className="btn btn-primary" onClick={pausar}>
            Pausar
          </button>
        ) : (
          <button type="button" className="btn btn-primary" onClick={iniciar}>
            {ms > 0 ? 'Retomar' : 'Iniciar'}
          </button>
        )}
        <button
          type="button"
          className="btn btn-ghost"
          onClick={zerar}
          disabled={ms === 0 && !running}
        >
          Zerar
        </button>
      </div>
    </div>
  )
}
