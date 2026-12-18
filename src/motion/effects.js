export const colors = [
  '#ff6d88',
  '#ffda3d',
  '#9bfbce',
  '#fffad5',
  '#ff9254',
  '#b8a4ff',
]
export const random = (from, to) => from + Math.random() * (to - from)
export const element = (x, y) => `translate(${x}px,${y}px)`
export function createEffects(fx, isMobile, paused) {
  // 特效都跟随场景坐标，滚动期间不会贴在屏幕上。
  function particle(
    kind,
    x,
    y,
    size,
    frames,
    time,
    delay = 0,
    ink = colors[Math.floor(Math.random() * colors.length)],
    height = size,
  ) {
    if (paused() || fx.childElementCount >= 118)
      return
    const bit = document.createElement('i')
    bit.className = kind
    bit.style.cssText = `left:${x - size / 2}px;top:${y - height / 2}px;width:${size}px;height:${
      height
    }px;--tone:${ink}`
    if (kind === 'note') {
      bit.textContent = Math.random() > 0.5
        ? '♪'
        : '♫'
    }
    fx.append(bit)
    const anim = bit.animate(frames, {
      duration: time,
      delay,
      fill: 'both',
      easing: 'linear',
    })
    anim.onfinish = anim.oncancel = () => bit.remove()
  }
  function pop({ x, y }, kind = 'star', count = 8, radius = 90, delay = 0) {
    const r = isMobile()
      ? radius * 0.64
      : radius
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + random(-0.12, 0.12)
      const d = random(r * 0.58, r * 1.24)
      const dx = d * Math.cos(a)
      const dy = d * Math.sin(a)
      const size = random(10, 23) * (isMobile()
        ? 0.78
        : 1)
      particle(
        kind,
        x,
        y,
        size,
        [
          { transform: 'scale(.05)', opacity: 0 },
          { transform: `${element(dx * 0.55, dy * 0.55)} scale(1.12)`, opacity: 1, offset: 0.3 },
          {
            transform: `${element(dx, dy + (kind === 'bubble'
              ? -39
              : 17))} rotate(70deg) scale(.22)`,
            opacity: 0,
          },
        ],
        random(520, 930),
        delay + random(0, 85),
      )
    }
  }
  function rings({ x, y }, n = 3) {
    for (let i = 0; i < n; i++) {
      particle(
        'ring',
        x,
        y,
        74,
        [
          { transform: 'scale(.25)', opacity: 0 },
          { transform: 'scale(1.22)', opacity: 0.95, offset: 0.35 },
          { transform: `scale(${isMobile()
            ? 2.8
            : 4.5})`, opacity: 0 },
        ],
        980,
        205 * i,
      )
    }
  }
  function rain({ x, y, w, h }) {
    const drop = isMobile()
      ? 95
      : 154
    for (let i = 0; i < 29; i++) {
      const dx = random(-0.4, 0.4) * w
      particle(
        'drop',
        x + dx,
        y + h * 0.2,
        4,
        [
          { opacity: 0, transform: 'translateY(0)' },
          { opacity: 1, offset: 0.23 },
          {
            opacity: 0,
            transform: element(-9, drop),
          },
        ],
        random(450, 670),
        i * 29,
        '#4aa1f6',
        random(11, 19),
      )
    }
  }
  function leap({ x, y, h, w }) {
    for (let i = 0; i < 24; i++) {
      const d = random(0.04, 0.66) * w * (i % 2
        ? -1
        : 1)
      const high = h * random(0.8, 1.5)
      particle(
        'bubble',
        x - w * 0.17,
        y - h * 0.41,
        random(7, 17),
        [
          { transform: 'scale(.15)', opacity: 1 },
          {
            transform: element(d * 0.27, -high * 0.84),
            offset: 0.32,
          },
          {
            transform: element(d * 0.48, -high),
            offset: 0.47,
          },
          {
            transform: element(d * 0.72, -high * 0.83),
            offset: 0.67,
          },
          { transform: `${element(d, h * 0.18)} scale(.4)`, opacity: 0 },
        ],
        random(860, 1200),
        100 + i * 12,
      )
    }
  }
  function meteor(x, y) {
    const length = isMobile()
      ? 76
      : 145
    particle(
      'meteor',
      x,
      y,
      length,
      [
        { opacity: 0, transform: 'rotate(-28deg) scaleX(.2)' },
        { opacity: 1, transform: `${element(-length * 0.75, length * 0.4)} rotate(-28deg)`, offset: 0.35 },
        { opacity: 0, transform: `${element(-length * 2.6, length * 1.38)} rotate(-28deg) scaleX(.3)` },
      ],
      940,
      0,
      '#fff79e',
      4,
    )
  }
  function fly(kind, x, y, width, start, via, end, time, delay = 0) {
    if (paused() || fx.childElementCount >= 114)
      return
    const ship = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
    const whale = kind === 'happywhale'
    ship.setAttribute('viewBox', whale ? '-149 -157 320 249' : '-38 -25 93 57')
    ship.style.cssText = `width:${width}px;left:${x}px;top:${y}px;overflow:visible`
    ship.innerHTML = `<use href="#${kind}"/>${
      whale
        ? '<use href="#bud" transform="translate(-30,-72) scale(.68)"/><use href="#crown" transform="translate(-30,-128) scale(.78)"/>'
        : ''
    }`
    fx.append(ship)
    const anim = ship.animate(
      [
        { transform: start, opacity: 0 },
        { opacity: 1, offset: 0.09 },
        { transform: via, opacity: 1, offset: 0.5 },
        { opacity: 1, offset: 0.9 },
        { transform: end, opacity: 0 },
      ],
      {
        duration: time,
        delay,
        fill: 'both',
        easing: 'ease-in-out',
      },
    )
    anim.onfinish = anim.oncancel = () => ship.remove()
  }
  function shoal({ x, y }, count = 6) {
    const dist = isMobile()
      ? 110
      : 189
    for (let i = 0; i < count; i++) {
      const row = random(-35, 32)
      fly(
        'fish',
        x,
        y + row,
        random(20, 45),
        `${element(dist, 0)} scale(.25)`,
        `${element(-6, row)} rotate(-12deg)`,
        `${element(-dist, 0)} scale(.6)`,
        random(1350, 1850),
        i * 108,
      )
    }
  }

  return {
    particle,
    pop,
    rings,
    rain,
    leap,
    meteor,
    fly,
    shoal,
  }
}
