const pitches = [392, 440, 523.25, 587.33]

export function createSound() {
  let context: AudioContext | undefined
  function play(i: number) {
    try {
      context ??= new AudioContext()
      if (context.state === 'suspended')
        void context.resume().catch(() => {})
      const start = context.currentTime
      const oscillator = context.createOscillator()
      const gain = context.createGain()
      oscillator.frequency.value = pitches[i]
      gain.gain.setValueAtTime(0.0001, start)
      gain.gain.exponentialRampToValueAtTime(0.055, start + 0.016)
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.49)
      oscillator.connect(gain).connect(context.destination)
      oscillator.start(start)
      oscillator.stop(start + 0.52)
    }
    catch {
      // 浏览器禁用音频时仍保留画面联动。
    }
  }
  return {
    play,
    dispose: () => context?.close(),
  }
}
