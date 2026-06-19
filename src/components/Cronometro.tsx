import { useEffect, useRef, useState } from 'react'
import { formatTempo } from '../lib/tempo'

// Relógio monotônico, isolado em escopo de módulo. Usado nas handlers e no
// loop de animação (nunca durante o render).
const nowMs = (): number => performance.now()

type Props = {
  // Reportado a cada frame e nas transições (pausar/zerar). O pai usa para
  // habilitar "Finalizar" e gravar o tempo atual.
  onTempoChange: (ms: number) => void
}

// Cronômetro imperativo. Para zerar de fora, o pai troca a `key` deste
// componente (remonta limpo) — evita estado de reset acoplado por efeito.
export function Cronometro({ onTempoChange }: Props) {
  const [ms, setMs] = useState(0)
  const [running, setRunning] = useState(false)

  // Tempo acumulado antes da corrida atual + referência do início da corrida.
  // Medimos com nowMs() (não somamos ticks) para evitar drift.
  const accumRef = useRef(0)
  const startRef = useRef(0)
  const rafRef = useRef<number | null>(null)
  const onChangeRef = useRef(onTempoChange)

  // Mantém a referência do callback atual sem reassinar durante o render.
  useEffect(() => {
    onChangeRef.current = onTempoChange
  })

  // Cleanup: nunca deixar um requestAnimationFrame rodando após desmontar.
  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current)
    }
  }, [])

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
    const elapsed = accumRef.current + (nowMs() - startRef.current)
    report(elapsed)
    rafRef.current = requestAnimationFrame(tick)
  }

  const iniciar = () => {
    if (running) return
    startRef.current = nowMs()
    setRunning(true)
    rafRef.current = requestAnimationFrame(tick)
  }

  const pausar = () => {
    if (!running) return
    stopLoop()
    const elapsed = accumRef.current + (nowMs() - startRef.current)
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
