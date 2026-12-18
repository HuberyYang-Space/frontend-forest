export const journeyMs = 1760

// 日月、暮光和角色共用相同的时间坐标，方向改变时保留播放位置。
export function daylight(scene: Element, hunt: boolean) {
  const voyage: Animation[] = []
  const length = journeyMs
  const track = (selector: string, frames: Keyframe[]) => {
    for (const el of scene.querySelectorAll(selector)) {
      const anim = el.animate(frames, { duration: length, fill: 'both', easing: 'linear' })
      anim.pause()
      anim.currentTime = hunt ? length : 0
      voyage.push(anim)
    }
  }
  const drift = (selector: string, from: string, to: string, at: number, end: number, night = false) => {
    const a = {
      transform: from,
      opacity: night ? 0 : 1,
    }
    const b = {
      transform: to,
      opacity: night ? 1 : 0,
    }
    track(selector, [
      a,
      { ...a, offset: at, easing: 'cubic-bezier(.38,0,.22,1)' },
      { ...b, offset: end },
      b,
    ])
  }
  const none = 'translate(0,0) rotate(0deg) scale(1)'
  track('.dusk', [
    { opacity: 0 },
    { opacity: 0.9, offset: 0.39 },
    { opacity: 0.24, offset: 0.7 },
    { opacity: 0 },
  ])
  drift('.sun', none, 'translate(12px,53px) rotate(95deg) scale(.52)', 0.04, 0.53)
  drift('.moonface', 'translate(-19px,65px) rotate(-61deg) scale(.45)', none, 0.37, 0.845, true)
  drift('[data-toy=ship] .dayPart', none, 'translate(0,26px) scale(.35)', 0.07, 0.5)
  drift('[data-toy=ship] .nightPart', 'translate(0,-24px) scale(.32)', none, 0.45, 0.82, true)
  drift('.starlight', 'translateY(14px)', none, 0.36, 0.98, true)
  drift('.reflection', 'scaleY(.985)', none, 0.49, 0.98, true)
  track('.cirrus', [
    { opacity: 0.84 },
    { opacity: 0.52, offset: 0.48 },
    { opacity: 0.12 },
  ])
  track('.flock', [
    { opacity: 0.8 },
    { opacity: 0.1, offset: 0.52 },
    { opacity: 0.46 },
  ])
  track('.suntrail', [
    { opacity: 0 },
    { opacity: 0, offset: 0.2 },
    { opacity: 0.98, offset: 0.414 },
    { opacity: 0, offset: 0.65 },
    { opacity: 0 },
  ])
  track('.splash', [
    { opacity: 0 },
    { opacity: 0, transform: 'scale(.49)', offset: 0.33 },
    { opacity: 0.94, transform: 'scale(.93)', offset: 0.548 },
    { opacity: 0, transform: 'scale(1.2) translateY(-9px)', offset: 0.78 },
    { opacity: 0 },
  ])
  track('.starpath', [
    { strokeDashoffset: 420, opacity: 0 },
    { strokeDashoffset: 420, opacity: 0, offset: 0.46 },
    { strokeDashoffset: 0, opacity: 0.86 },
  ])
  track('.shooting', [
    { opacity: 0, transform: 'translate(105px,-62px)' },
    { opacity: 0, offset: 0.51, transform: 'translate(105px,-62px)' },
    { opacity: 1, offset: 0.66 },
    { opacity: 0, transform: 'translate(-325px,127px)', offset: 0.9 },
    { opacity: 0, transform: 'translate(-325px,127px)' },
  ])
  for (const sel of ['friend', 'balloon', 'deep']) {
    const target = `[data-toy="${sel}"] `
    const animal = sel === 'friend'
    const start = animal
      ? 'translate(-21px,80px) rotate(-24deg) scale(.61)'
      : sel === 'balloon'
        ? 'translate(-12px,-97px) rotate(-14deg) scale(.38)'
        : 'translate(0,44px) scale(.32)'
    const end = animal
      ? 'translate(40px,73px) rotate(20deg) scale(.54)'
      : sel === 'balloon'
        ? 'translate(24px,-81px) rotate(13deg) scale(.51)'
        : 'translate(-26px,-59px) scale(.32)'
    drift(`${target}.dayPart`, none, end, animal ? 0.28 : 0.12, animal ? 0.625 : 0.55)
    drift(`${target}.nightPart`, start, none, animal ? 0.5 : 0.255, animal ? 0.97 : 0.733, true)
  }
  for (const [id, mid, at] of [
    ['cloud', 'translate(-16px,7px) scale(1.06,.91)', 0.3],
    ['gull', 'translate(38px,-69px) rotate(-11deg)', 0.36],
    ['palm', 'rotate(-4deg)', 0.495],
    ['ship', 'translate(34px,-9px) rotate(7deg)', 0.545],
    ['crab', 'translate(-9px,-16px) rotate(8deg)', 0.48],
    ['sub', 'translate(-8px,12px) rotate(-7deg)', 0.68],
    ['puff', 'translate(-18px,5px) scale(1.1)', 0.73],
    ['bottle', 'translateY(-27px) rotate(20deg)', 0.71],
    ['star', 'rotate(24deg)', 0.8],
  ] as const) {
    track(`[data-piece="${id}"] .turn`, [
      { transform: none, easing: 'ease-in-out' },
      { transform: mid, offset: at, easing: 'ease-in-out' },
      { transform: none },
    ])
  }

  return voyage
}
