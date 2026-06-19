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

## PWA (instalável e offline)

O app é um PWA (`vite-plugin-pwa`): pode ser **instalado** (ícone na área de
trabalho / tela inicial) e abre em janela própria, sem a barra do navegador.
O manifest e o service worker são gerados no `build`. No Chrome/Edge, use o
ícone de instalar na barra de endereço.

## Janela flutuante (sobre os slides)

O botão **"Janela flutuante"** destaca o cronômetro numa janelinha que fica
**sempre por cima** das outras janelas (slides, etc.), via a API
**Document Picture-in-Picture**. Funciona no **Chrome/Edge no desktop** — em
navegadores sem suporte o botão simplesmente não aparece.

- A janela flutuante mostra o tempo (e a legenda concurso · clube) e **acompanha
  o cronômetro em tempo real**.
- Os **controles** (Iniciar/Pausar/Zerar/Finalizar) ficam na **janela principal**
  — isso evita uma limitação do React com eventos entre janelas. Mantenha a
  janela principal acessível (ex.: na tela do notebook) para operar.
