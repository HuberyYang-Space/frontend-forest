declare module 'aplayer' {
  export interface APlayerAudio {
    artist: string
    name: string
    url: string
    cover: string
    lrc: string
  }

  interface APlayerOptions {
    container: HTMLElement
    fixed: boolean
    preload: 'metadata'
    lrcType: 3
    audio: APlayerAudio[]
  }

  export default class APlayer {
    constructor(options: APlayerOptions)
    readonly audio: HTMLAudioElement
    readonly list: { index: number, switch: (index: number) => void }
    readonly lrc: { parsed: ([number | string, string][] | undefined)[] }
    on(event: 'listswitch', handler: (event: { index: number }) => void): void
    play(): void
    toggle(): void
    seek(seconds: number): void
    destroy(): void
  }
}
