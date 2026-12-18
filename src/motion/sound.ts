export function createSound(button: HTMLButtonElement) {
  let synthesizer: AudioContext | undefined
  let enabled = false
  function sound(notes: number[], interval = 0.09) {
    if (!enabled || !synthesizer)
      return
    const context = synthesizer
    notes.forEach((pitch, i) => {
      const oscillator = context.createOscillator()
      const gain = context.createGain()
      const start = context.currentTime + 0.02 + interval * i
      oscillator.type = 'sine'
      oscillator.frequency.value = pitch
      gain.gain.setValueAtTime(0.0001, start)
      gain.gain.exponentialRampToValueAtTime(0.064, start + 0.014)
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.46)
      oscillator.connect(gain).connect(context.destination)
      oscillator.start(start)
      oscillator.stop(start + 0.48)
    })
  }
  button.onclick = async () => {
    try {
      synthesizer ??= new AudioContext()
      enabled = !enabled
      if (enabled)
        await synthesizer.resume()
      else await synthesizer.suspend()
      button.setAttribute('aria-pressed', String(enabled))
      button.querySelector('span')!.textContent = enabled ? '音效开' : '音效关'
      sound([392, 523, 659])
    }
    catch {
      enabled = false
      button.querySelector('span')!.textContent = '音效不可用'
    }
  }

  return {
    sound,
    dispose: () => {
      void synthesizer?.close()
    },
  }
}
