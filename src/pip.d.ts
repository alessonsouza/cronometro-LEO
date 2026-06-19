// Tipos do Document Picture-in-Picture (ainda fora da lib.dom padrão do TS).
export {}

declare global {
  interface DocumentPictureInPictureOptions {
    width?: number
    height?: number
  }
  interface DocumentPictureInPicture {
    requestWindow(options?: DocumentPictureInPictureOptions): Promise<Window>
    readonly window: Window | null
  }
  interface Window {
    readonly documentPictureInPicture?: DocumentPictureInPicture
  }
}
