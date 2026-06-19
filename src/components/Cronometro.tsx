import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { formatTempo } from '../lib/tempo'
import { pipSuportado, abrirJanelaFlutuante } from '../lib/pip'

// Relógio monotônico, isolado em escopo de módulo (nunca chamado no render).
const nowMs = (): number => performance.now()

export type CronometroHandle = { zerar: () => void }

type Props = {
  // Reportado a cada frame e nas transições. O pai usa para habilitar
  // "Finalizar" e gravar o tempo atual.
  onTempoChange: (ms: number) => void
  // Legenda exibida na janela flutuante (ex.: "Poesia LEO · LEO Clube X").
  legenda?: string
}

export const Cronometro = forwardRef<CronometroHandle, Props>(function Cronometro(
  { onTempoChange, legenda },
  ref
) {
  const [ms, setMs] = useState(0)
  const [running, setRunning] = useState(false)
  const [pipWindow, setPipWindow] = useState<Window | null>(null)

  // Tempo acumulado antes da corrida atual + referência do início da corrida.
  const accumRef = useRef(0)
  const startRef = useRef(0)
  const rafRef = useRef<number | null>(null)
  const onChangeRef = useRef(onTempoChange)
  const pipRef = useRef<Window | null>(null)

  useEffect(() => {
    onChangeRef.current = onTempoChange
  })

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

  // O pai reseta o cronômetro chamando zerar() via ref (sem remontar o
  // componente — assim a janela flutuante sobrevive entre gravações).
  useImperativeHandle(ref, () => ({ zerar }))

  // Cleanup: para o loop e fecha a janela flutuante ao desmontar.
  useEffect(() => {
    return () => {
      stopLoop()
      pipRef.current?.close()
    }
  }, [])

  const fecharFlutuante = () => {
    pipRef.current?.close()
    pipRef.current = null
    setPipWindow(null)
  }

  const abrirFlutuante = async () => {
    if (!pipSuportado()) return
    const w = await abrirJanelaFlutuante(380, 220)
    if (!w) return
    pipRef.current = w
    setPipWindow(w)
    // Quando o usuário fecha a janela flutuante, voltamos ao modo embutido.
    w.addEventListener(
      'pagehide',
      () => {
        pipRef.current = null
        setPipWindow(null)
      },
      { once: true }
    )
  }

  const [mmss, cs] = formatTempo(ms).split('.')

  // Apenas o display (read-only). Renderizado embutido ou portado para a
  // janela flutuante — sem botões, para não esbarrar na delegação de eventos
  // do React entre janelas (os controles ficam sempre na janela principal).
  const display = (
    <div className={`crono-float${pipWindow ? ' is-pip' : ''}`}>
      {pipWindow && legenda && <p className="crono-float-cap">{legenda}</p>}
      <p className={`crono-display${running ? ' running' : ''}`} aria-live="off">
        {mmss}
        <span className="cs">.{cs}</span>
      </p>
    </div>
  )

  return (
    <div className="crono-stage">
      <span className="crono-corner tl" />
      <span className="crono-corner tr" />
      <span className="crono-corner bl" />
      <span className="crono-corner br" />

      {pipWindow ? (
        <div className="crono-placeholder">
          O cronômetro está na <strong>janela flutuante</strong> — controle por aqui.
        </div>
      ) : (
        display
      )}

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
        {pipSuportado() && (
          <button
            type="button"
            className="btn btn-ghost"
            onClick={pipWindow ? fecharFlutuante : abrirFlutuante}
          >
            {pipWindow ? 'Fechar janela' : 'Janela flutuante'}
          </button>
        )}
      </div>

      {pipWindow && createPortal(display, pipWindow.document.body)}
    </div>
  )
})
