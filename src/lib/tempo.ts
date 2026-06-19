// Formatação de tempo para exibição: milissegundos → "mm:ss.cs"
// (minutos:segundos.centésimos). Usa truncamento (floor) em todos os
// níveis, então nunca há rollover indevido (ex.: 59.99x vira 59, não 60).

const pad = (n: number, width = 2): string => String(n).padStart(width, '0')

export function formatTempo(ms: number): string {
  const safe = Number.isFinite(ms) && ms > 0 ? ms : 0
  const totalCs = Math.floor(safe / 10) // centésimos totais
  const cs = totalCs % 100
  const totalSec = Math.floor(totalCs / 100)
  const s = totalSec % 60
  const m = Math.floor(totalSec / 60)
  return `${pad(m)}:${pad(s)}.${pad(cs)}`
}
