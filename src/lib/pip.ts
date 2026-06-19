// Helpers do Document Picture-in-Picture — a "janela flutuante" que fica
// sempre por cima das outras janelas (slides, etc.). Suportado no Chrome/Edge
// desktop; em outros navegadores `pipSuportado()` retorna false.

export function pipSuportado(): boolean {
  return typeof window !== 'undefined' && 'documentPictureInPicture' in window
}

export async function abrirJanelaFlutuante(
  width: number,
  height: number
): Promise<Window | null> {
  const dpip = window.documentPictureInPicture
  if (!dpip) return null

  const w = await dpip.requestWindow({ width, height })

  // A janela PiP nasce vazia: copiamos os estilos do app para ela.
  for (const node of Array.from(
    document.querySelectorAll('style, link[rel="stylesheet"]')
  )) {
    w.document.head.appendChild(node.cloneNode(true))
  }

  w.document.documentElement.lang = 'pt-BR'
  w.document.title = 'Cronômetro LEO'

  const body = w.document.body
  body.style.margin = '0'
  body.style.minHeight = '100vh'
  body.style.background = '#0a0a0c'
  body.style.display = 'flex'
  body.style.alignItems = 'center'
  body.style.justifyContent = 'center'

  return w
}
