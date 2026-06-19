// Cópia front da constante CONCURSOS do backend (portal-leo-clube).
// Os slugs são o contrato com o servidor — mantenha sincronizado.
// O backend também expõe `cronometro.listarConcursos`; usamos esta lista
// para exibição imediata sem round-trip, com o servidor como validação final.

export type Concurso = { slug: string; label: string }

export const CONCURSOS: readonly Concurso[] = [
  { slug: 'poesia-leo', label: 'Poesia LEO' },
  { slug: 'oratoria-leo', label: 'Oratória LEO' },
  { slug: 'uniforme-leo', label: 'Uniforme LEO' },
  { slug: 'garoto-leo', label: 'Garoto LEO' },
  { slug: 'garota-leo', label: 'Garota LEO' },
  { slug: 'show-leo', label: 'Show LEO' },
  { slug: 'show-leao', label: 'Show LEÃO' },
  { slug: 'mbp-inedita', label: 'MBP Inédita' },
  { slug: 'parodia-leo', label: 'Paródia LEO' },
  { slug: 'expo-leo', label: 'EXPO LEO' },
]
