# Cronômetro LEO

Cronômetro dos concursos artísticos da XXVII Conferência do Distrito LEO LD-8.
Tela única onde o operador seleciona o **clube** e o **concurso**, cronometra a
apresentação e, ao **finalizar**, grava o tempo no banco.

Espelha a stack e a identidade visual do projeto `passeios-leo` (React 19 + Vite +
TypeScript) e consome o servidor tRPC do `portal-leo-clube` (router `cronometro`),
de onde vêm os clubes (`clubes_ld8`).

## Desenvolvimento

```bash
bun install
bun run dev        # Vite em http://localhost:5175
bun run build      # tsc -b && vite build
bun run lint
```

O servidor tRPC (`portal-leo-clube`, porta 3000) precisa estar rodando e com a
tabela `concurso_tempos` aplicada (`bun tsx packages/db/src/apply-cronometro.ts`).

## Configuração

`VITE_API_URL` aponta para o servidor tRPC (padrão `http://localhost:3000`).
Em produção é um **build arg** do Docker (o Vite embute a URL no bundle).

## Concursos

Lista fixa (`src/lib/concursos.ts`), espelho da constante `CONCURSOS` do backend:
Poesia LEO, Oratória LEO, Uniforme LEO, Garoto LEO, Garota LEO, Show LEO,
Show LEÃO, MBP Inédita, Paródia LEO, EXPO LEO.
