// 表情连续插值，快速折返时从当前弧度继续，避免两套眼睛重叠。
export function daylight(scene: HTMLElement, reduce: MediaQueryList, initialNight = false) {
  let mood = Number(initialNight)
  let frame = 0
  const $ = (s: string) => scene.querySelector<SVGElement>(s)!
  const clamp = (n: number) => Math.min(1, Math.max(0, n))
  function expression(t: number) {
    const arch = -12 + 20 * t
    $('#eyelids').setAttribute('d', `M-25 0q6.5 ${arch} 13 0 M12 0q6.5 ${arch} 13 0`)
    const s = 10 - t * 4
    const y = 10 + 2 * t
    $('#smile').setAttribute('d', `M${-s} ${y}Q0 ${y + 3 + 3 * t} ${s} ${y}Q0 ${y + 30 - 24 * t} ${-s} ${y}Z`)
    $('#tongue').setAttribute('d', `M-6 ${y + 10}q6 -5 12 0q-6 6 -12 0`)
    $('#tongue').style.opacity = String(clamp(1 - 5 * t))
    $('#expression').setAttribute('transform', `translate(0 ${t * 2})`)
  }
  function stop() {
    cancelAnimationFrame(frame)
  }
  function turn(night: boolean) {
    stop()
    const from = mood
    const to = Number(night)
    const start = performance.now()
    function step(now: number) {
      const f = reduce.matches
        ? 1
        : clamp((now - start) / 1110)
      mood = from + (to - from) * f * f * (3 - 2 * f)
      expression(mood)
      if (f < 1)
        frame = requestAnimationFrame(step)
    }
    step(start)
  }
  return {
    turn,
    refresh: () => expression(mood),
    stop,
  }
}
