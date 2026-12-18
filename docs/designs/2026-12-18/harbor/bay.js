;(() => {
  const $ = s => document.querySelector(s)
  const $$ = s => [
    ...document.querySelectorAll(s),
  ]
  const page = document.body
  let hunt = false
  let voyage = []
  const journeyMs = 1760
  const logs = [
    new Set(),
    new Set(['shining']),
  ]
  const kept = [
    'won',
    'unsealed',
    'illuminated',
    'ready',
    'shining',
    'treasure',
  ]
  const hero = $('#hero')
  const enter = $('#enter')
  const header = $('header')
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const scene = document.createElement('div')
  const title = document.createElement('div')
  const fx = document.createElement('div')
  const tags = ['balloon', 'bottle', 'shell']
  const found = new Set()
  const played = new Set()
  const keys = new Set()
  const colors = [
    '#ff6d88',
    '#ffda3d',
    '#9bfbce',
    '#fffad5',
    '#ff9254',
    '#b8a4ff',
  ]
  const tracks = new Map()
  const later = new Map()
  const toy = id => $(`[data-toy="${id}"]`)
  const flag = (key, value) => page.classList.toggle(key, value)
  const has = key => page.classList.contains(key)
  const toggle = key => page.classList.toggle(key)
  const random = (from, to) => from + Math.random() * (to - from)
  const element = (x, y) => `translate(${x}px,${y}px)`
  const icon = (name, size = 20) => {
    const paths = {
      book: 'M2 6l7-3 6 3 7-3v15l-7 3-6-3-7 3zM9 3v15m6-12v15',
      play: 'M8 7h8q4 0 5 6l1 5q0 4-4 2l-3-3H9l-3 3q-4 2-4-2l1-5q1-6 5-6Zm4 0V4h4V2M6 12h4m-2-2v4m7-1h.1m2-2h.1',
      repeat: 'M4 10a8 8 0 1 1 1 7M4 4v6h6',
      x: 'M5 5l14 14M19 5L5 19',
      notes:
        'M9 18V6l12-3v12M9 10l12-3M9 18a3 2.5 0 1 1-6 0 3 2.5 0 1 1 6 0m12-3a3 2.5 0 1 1-6 0 3 2.5 0 1 1 6 0',
      star: 'm12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.9-6.2-3.3-6.2 3.3L7 14.2 2 9.3l6.9-1Z',
      compass: 'M22 12A10 10 0 1 1 2 12a10 10 0 1 1 20 0ZM8 16l3-6 5-2-3 6z',
      gem: 'M2 9l5-6h10l5 6-10 12zm0 0h20M12 3l-4 6 4 12 4-12z',
      chest: 'M3 12V8q0-4 4-4h10q4 0 4 4v12H3zm0-1h7m4 0h7m-11-1h4v5h-4zM7 11V4m10 7V4',
      wave: 'M2 7q3-4 7 0t7 0q3-4 6-1M2 13q3-4 7 0t7 0q3-4 6-1M2 19q3-4 7 0t7 0q3-4 6-1',
    }
    return `<svg width="${size}" height="${
      size
    }" viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" fill="none" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="${
      paths[name]
    }"/></svg>`
  }

  scene.className = 'journey'
  fx.className = 'fx'
  fx.setAttribute('aria-hidden', 'true')
  title.className = 'wordmark'
  title.innerHTML = `<h1 aria-label="前端森林">${[...'前端森林']
    .map((c, i) => `<span role="button" tabindex="0" aria-label="弹奏${c}字" data-key="${i}">${c}</span>`)
    .join('')}</h1><p>前端资源一站式导航</p>`
  enter.firstChild.nodeValue = '潜入资源海 '
  title.append(enter)
  hero.replaceChildren(title, scene)
  $('.intro h1').innerHTML = '海底资源库<span>!</span>'
  $('.search').setAttribute('aria-label', '搜索资源或网页')
  $('.search').insertAdjacentHTML(
    'beforebegin',
    `<button class="bayMenu" aria-haspopup="dialog" aria-controls="logbook">${icon(
      hunt ? 'book' : 'play',
    )}<span>${hunt ? '藏宝图' : '玩一玩'}</span>${'<strong></strong>'}</button>`,
  )
  page.insertAdjacentHTML(
    'beforeend',
    `<div id="message" role="status"></div><dialog id="logbook" aria-labelledby="book-title"><div class="paper"><button class="close" aria-label="关闭">${icon(
      'x',
    )}</button><div class="shipLog">${icon(hunt ? 'book' : 'play', 26)}<h2 id="book-title">${
      hunt ? '月光寻宝湾' : '晴空游乐湾'
    }</h2></div><p class="rules"></p><div class="tips"></div><div class="extras"><button class="restart">${icon(
      'repeat',
      17,
    )}重播入场</button><button class="tunes" aria-pressed="false">${icon(
      'notes',
      18,
    )}<span>音效关</span></button></div><button class="clear">重新开始</button></div></dialog>`,
  )
  const book = $('#logbook')
  const menu = $('.bayMenu')
  const note = $('#message')
  const letters = $$('[data-key]')
  const pageTitle = $('#book-title')
  const logIcon = $('.shipLog svg')
  const sunTitle = ['点击太阳，进入月光寻宝湾', '点击月亮，回到晴空游乐湾']
  flag('night', hunt)
  history.scrollRestoration = 'manual'
  scrollTo(0, 0)

  function once(name, delay, fn) {
    clearTimeout(later.get(name))
    later.set(
      name,
      setTimeout(() => {
        later.delete(name)
        fn()
      }, delay),
    )
  }
  function say(message, ms = 2200) {
    note.textContent = message
    once('message', ms, () => {
      note.textContent = ''
    })
  }
  function play(el, frames, time = 560, delay = 0, ease = 'cubic-bezier(.22,.77,.24,1)') {
    if (!el || motion.matches)
      return
    tracks.get(el)?.cancel()
    const anim = el.animate(frames, {
      duration: time,
      delay,
      easing: ease,
      fill: 'backwards',
    })
    tracks.set(el, anim)
    anim.onfinish = anim.oncancel = () => {
      if (tracks.get(el) === anim)
        tracks.delete(el)
    }
    return anim
  }
  const bounce = (id, steps, ms = 700) => {
    const end = steps.at(-1).includes('360deg')
      ? []
      : ['none']
    return play(
      toy(id)?.querySelector('.squash'),
      [
        'none',
        ...steps,
        ...end,
      ].map(transform => ({ transform })),
      ms,
      0,
      'ease-in-out',
    )
  }
  function center(node) {
    const b = node.getBoundingClientRect()
    return {
      x: b.x + b.width / 2,
      y: b.y + b.height / 2 + scrollY - header.offsetHeight,
      w: b.width,
      h: b.height,
    }
  }
  const spot = id => center(toy(id).querySelector('.tap'))
  let synthesizer
  let enabled = false
  function sound(notes, interval = 0.09) {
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
  $('.tunes').onclick = async () => {
    try {
      synthesizer ??= new (window.AudioContext || window.webkitAudioContext)()
      enabled = !enabled
      if (enabled)
        await synthesizer.resume()
      else await synthesizer.suspend()
      $('.tunes').setAttribute('aria-pressed', String(enabled))
      $('.tunes span').textContent = enabled ? '音效开' : '音效关'
      sound([392, 523, 659])
    }
    catch {
      enabled = false
      $('.tunes span').textContent = '音效不可用'
    }
  }
  let H = 0
  let distance = 1
  let layers = []
  let previous = -1
  let raf = 0
  let mobile = false
  let currentWidth = 0
  function draw() {
    const p = Math.min(1, Math.max(0, scrollY / distance))
    flag('parked', scrollY > distance * 1.48)
    if (p === previous)
      return
    previous = p
    // 用滚动进度控制让路和归位，手动折返时沿原路径返回。
    const step = motion.matches ? 0 : p
    const t = Math.min(1, step / 0.26)
    const room = t * t * (3 - 2 * t)
    for (const [node, x, y, dx, dy] of layers) {
      node.style.transform = element(step * x + room * dx, (step * y + room * dy) * H)
    }
    title.style.translate = `0 ${motion.matches
      ? 0
      : p * distance * 0.145}px`
  }
  // 共用一条可反向播放的时间轴，连点时从当前画面折返。
  function buildJourney() {
    for (const a of voyage) a.cancel()
    voyage = []
    const length = journeyMs
    const track = (selector, frames) => {
      for (const el of scene.querySelectorAll(selector)) {
        const anim = el.animate(frames, { duration: length, fill: 'both', easing: 'linear' })
        anim.pause()
        anim.currentTime = hunt ? length : 0
        voyage.push(anim)
      }
    }
    const drift = (selector, from, to, at, end, night = false) => {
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
    ]) {
      track(`[data-piece="${id}"] .turn`, [
        { transform: none, easing: 'ease-in-out' },
        { transform: mid, offset: at, easing: 'ease-in-out' },
        { transform: none },
      ])
    }
  }
  function changeWatch() {
    const from = Number(hunt)
    for (const key of kept) {
      if (has(key))
        logs[from].add(key)
      else logs[from].delete(key)
    }
    hunt = !hunt
    flag('night', hunt)
    for (const key of kept) flag(key, logs[Number(hunt)].has(key))
    flag('rain', false)
    note.textContent = ''
    refreshLog()
    update()
    play(
      $('.bayMenu svg'),
      [
        { transform: 'rotate(-85deg) scale(.4)', opacity: 0.1 },
        { transform: 'rotate(14deg) scale(1.12)', opacity: 1 },
        { transform: 'rotate(0) scale(1)' },
      ],
      780,
    )
    for (const a of voyage) {
      const destination = hunt ? journeyMs : 0
      if (motion.matches || a.currentTime === destination) {
        a.pause()
        a.currentTime = destination
        continue
      }
      a.updatePlaybackRate(hunt
        ? 1
        : -1)
      a.play()
    }
    sound(hunt
      ? [659, 523, 392]
      : [392, 523, 659], 0.15)
    if (motion.matches)
      say(hunt ? '月光寻宝湾 · 打开藏宝图找线索' : '晴空游乐湾 · 航海志已打开白天的记录')
    if (!hunt && played.size >= 5 && !has('won')) {
      once('win', motion.matches ? 0 : 1690, () => {
        if (!hunt && !has('won'))
          celebration()
      })
    }
  }
  function render() {
    distance = hero.offsetHeight
    currentWidth = hero.clientWidth
    const ratio = currentWidth / distance
    mobile = ratio < 1.08
    const W = mobile ? 800 : 1600
    H = mobile
      ? Math.max(1080, Math.min(1560, 800 / ratio))
      : Math.max(720, Math.min(1060, 1600 / ratio))
    scene.innerHTML = window.coralScene({
      W,
      H,
      M: mobile,
      screenWidth: currentWidth,
      unit: Math.min(currentWidth / W, distance / H),
    })
    scene.append(fx)
    buildJourney()
    const offsets = {
      puff: mobile
        ? [-0.035, -0.022]
        : [-0.051, -0.018],
      star: mobile
        ? [0.06, 0.016]
        : [0.013, 0.007],
      bottle: mobile
        ? [0.108, -0.062]
        : [0.027, -0.025],
    }
    layers = $$('.vista [data-move]').map((el) => {
      const id = el.querySelector('.toy')?.dataset.toy
      const [dx, dy] = offsets[id] || [0, 0]
      return [
        el,
        ...el.dataset.move.split(',').map(Number),
        dx * W,
        dy,
      ]
    })
    previous = -1
    draw()
    update()
  }
  function halt() {
    cancelAnimationFrame(raf)
    raf = 0
  }
  function ride(target, done) {
    halt()
    note.textContent = ''
    const from = scrollY
    const delta = target - from
    if (motion.matches || Math.abs(delta) < 3) {
      scrollTo(0, target)
      draw()
      done?.()
      return
    }
    const start = performance.now()
    const duration = Math.max(640, Math.min(1500, 1330 * Math.sqrt(Math.abs(delta) / distance)))
    function step(now) {
      const t = Math.min(1, Math.max(0, (now - start) / duration))
      scrollTo(0, from + delta * (t * t * t * (10 + t * (6 * t - 15))))
      draw()
      if (t < 1) {
        raf = requestAnimationFrame(step)
      }
      else {
        raf = 0
        done?.()
      }
    }
    raf = requestAnimationFrame(step)
  }
  function entrance() {
    const pieces = $$('.piece')
    for (let i = pieces.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[pieces[i], pieces[j]] = [pieces[j], pieces[i]]
    }
    play(
      title,
      [
        { opacity: 0, transform: 'translateY(32px) scale(.89)' },
        { opacity: 1, transform: 'translateY(-6px) scale(1.02)', offset: 0.73 },
        { transform: 'none' },
      ],
      500,
    )
    let delay = 370
    for (const piece of pieces) {
      const high = ['cloud', 'balloon', 'sun', 'gull'].includes(piece.dataset.piece)
      const x = random(-50, 50)
      const angle = random(-20, 20)
      play(
        piece,
        [
          { opacity: 0, transform: `${element(x, high
            ? -78
            : 69)} rotate(${angle}deg) scale(.28)` },
          { opacity: 1, offset: 0.46 },
          { opacity: 1, transform: 'translateY(-6px) scale(1.07)', offset: 0.74 },
          { opacity: 1, transform: 'none' },
        ],
        620,
        delay,
      )
      delay += random(55, 89)
    }
  }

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
    if (motion.matches || fx.childElementCount >= 118)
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
    const r = mobile
      ? radius * 0.64
      : radius
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + random(-0.12, 0.12)
      const d = random(r * 0.58, r * 1.24)
      const dx = d * Math.cos(a)
      const dy = d * Math.sin(a)
      const size = random(10, 23) * (mobile ? 0.78 : 1)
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
          { transform: `scale(${mobile ? 2.8 : 4.5})`, opacity: 0 },
        ],
        980,
        205 * i,
      )
    }
  }
  function rain({ x, y, w, h }) {
    const drop = mobile ? 95 : 154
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
    const length = mobile ? 76 : 145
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
    if (motion.matches || fx.childElementCount >= 114)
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
    const dist = mobile ? 110 : 189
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
  function celebration() {
    flag('won', true)
    if (hunt) {
      flag('treasure', true)
      flag('ready', false)
    }
    update()
    const x = currentWidth
    const y = Math.min(Math.max(distance * 0.782, scrollY + distance * 0.61), distance * 1.175)
    say(hunt ? '找到海湾王冠！小树船长戴上啦。' : '鲸鱼巡游！小树船长戴上了王冠。', 3150)
    sound([392, 523, 659, 784, 1046, 1318], 0.105)
    const width = Math.min(x * 0.38, 240, distance * 0.25)
    if (hunt) {
      starlit()
    }
    else {
      fly(
        'happywhale',
        x * 0.5 - width * 0.5,
        y - width * 0.46,
        width,
        `${element(x * 0.61, 29)} rotate(-15deg)`,
        `${element(0, -distance * 0.053)} rotate(4deg)`,
        `${element(-x * 0.66, 35)} rotate(-20deg)`,
        3100,
      )
    }
    if (!motion.matches && !hunt) {
      for (let i = 0; i < 6; i++) {
        const s = { x: random(0.08, 0.92) * x, y: random(-0.16, 0.12) * distance + y }
        pop(s, i % 2
          ? 'star'
          : 'bubble', 10, 119, i * 324)
      }
    }
  }
  function update() {
    const n = found.size
    menu.setAttribute(
      'aria-label',
      hunt
        ? `藏宝图，已找到 ${n} 条线索，共 3 条`
        : '航海志，查看玩法和重播入场',
    )
    if (!hunt) {
      $('.bayMenu strong').textContent = has('won')
        ? '✓'
        : `${Math.min(5, played.size)}/5`
      for (const tag of tags) {
        toy(tag).classList.remove('lit')
        toy(tag).removeAttribute('aria-pressed')
      }
      toy('deep').setAttribute('aria-label', '点亮珊瑚礁的水母')
    }
    else {
      toy('deep').removeAttribute('aria-pressed')
      $('.bayMenu strong').textContent = has('won')
        ? '✓'
        : `${n}/3`
      for (const tag of tags) {
        toy(tag).classList.toggle('lit', found.has(tag))
        toy(tag).setAttribute('aria-pressed', String(found.has(tag)))
      }
      flag('ready', n === 3 && !has('won'))
      toy('deep').setAttribute(
        'aria-label',
        has('won')
          ? '再次庆祝'
          : n === 3
            ? '打开深海宝箱'
            : '查看深海宝箱线索',
      )
    }
    const states = {
      sun: 'night',
      tower: 'shining',
      sub: 'sonar',
      crab: 'cool',
    }
    if (!hunt)
      Object.assign(states, { shell: 'unsealed', deep: 'illuminated' })
    for (const [id, key] of Object.entries(states)) toy(id).setAttribute('aria-pressed', String(has(key)))
    toy('sun').setAttribute('aria-label', sunTitle[Number(hunt)])
    toy('sun').querySelector('title').textContent = sunTitle[Number(hunt)]
    toy('friend').setAttribute('aria-label', hunt ? '问问章鱼船长' : '让小鲸鱼喷水')
    toy('balloon').setAttribute('aria-label', hunt ? '点亮星灯' : '放飞树苗气球')
    toy('bottle').setAttribute('aria-label', hunt ? '打开漂流瓶' : '读海上来信')
    toy('tower').setAttribute('aria-label', has('shining')
      ? '关闭灯塔'
      : '点亮灯塔')
  }
  function collect(id, pos) {
    const known = found.has(id)
    found.add(id)
    if (id === 'shell')
      flag('unsealed', true)
    if (!known) {
      pop(pos, 'star', 13, 97)
      play(
        menu,
        [
          { transform: 'scale(1)' },
          { transform: 'scale(1.15) rotate(-3deg)' },
          { transform: 'none' },
        ],
        460,
      )
      sound([523, 659, 784])
    }
    const clues = { balloon: '星灯点亮了', bottle: '收到了藏宝信', shell: '找到月光珍珠' }
    const next = tags.find(t => !found.has(t))
    const hints = { balloon: '抬头找找星灯', bottle: '水面下有一封信', shell: '下潜后找找粉色的贝壳' }
    if (has('won'))
      say('再敲一下宝箱，可以重看星光加冕。')
    else say(`${clues[id]} · ${found.size}/3  ${next ? hints[next] : '去海底打开宝箱吧！'}`, 2950)
  }

  enter.onclick = (event) => {
    ride($('main').offsetTop - header.offsetHeight, () => {
      if (event.detail === 0)
        $('.rail [aria-pressed=true]')?.focus({ preventScroll: true })
    })
  }
  $('.brand').onclick = $('.return').onclick = () => ride(0)
  for (const type of [
    'wheel',
    'touchstart',
    'pointerdown',
    'keydown',
  ])
    addEventListener(type, halt, { passive: true })
  addEventListener('scroll', draw, { passive: true })
  motion.addEventListener('change', () => {
    buildJourney()
    halt()
    for (const a of tracks.values()) a.cancel()
    fx.replaceChildren()
    flag('coronation', false)
    previous = -1
    draw()
  })
  addEventListener('resize', () => {
    if (
      !hero.clientWidth
      || !hero.offsetHeight
      || (currentWidth === hero.clientWidth && distance === hero.offsetHeight)
    ) {
      return
    }
    halt()
    render()
  })
  refreshLog()
  render()
  entrance()

  const tunes = [392, 440, 523, 587]
  const swings = ['rotate(14deg) scale(1.1)', 'rotate(-12deg)', 'rotate(7deg)']
  const lettersFromSea = [
    '漂流瓶 01  螃蟹借走了我的太阳镜。——小树',
    '漂流瓶 02  灯塔亮着的时候，海鸥会多飞一圈。',
    '漂流瓶 03  小树船长说，四个字藏着一首歌。',
    '漂流瓶 04  海底水母是个爱变色的小夜灯。',
  ]
  let letterNo = 0
  function ringLetter(node) {
    const i = Number(node.dataset.key)
    const pos = center(node)
    const color = colors[(i + 2) % colors.length]
    play(
      node,
      [
        { translate: '0 0' },
        { translate: '0 -.15em', color, offset: 0.32 },
        { translate: '0 .05em', offset: 0.7 },
        { translate: '0 0' },
      ],
      490,
      0,
      'ease-out',
    )
    pop({ x: pos.x, y: pos.y - pos.h * 0.28 }, 'note', 4, 90)
    keys.add(i)
    if (keys.size === 4) {
      keys.clear()
      flag('song', !has('song'))
      sound([...tunes, 784, 659, 523], 0.1)
      letters.forEach((span, j) =>
        play(span, [
          { translate: '0 0' },
          { translate: '0 -.12em' },
          { translate: '0 0' },
        ], 490, j * 90),
      )
      pop(spot('sub'), 'star', 10, 143)
      bounce('sub', ['rotate(-12deg) translateY(-32px)', 'rotate(8deg) scale(1.06)', 'translateY(-16px)'])
      say('四个音符都找到啦，船长跟着唱了起来。')
    }
    else {
      sound([tunes[i]])
    }
  }
  function dropNut(from) {
    const to = spot('crab')
    const dx = to.x - from.x
    const dy = to.y - from.y
    particle(
      'nut',
      from.x,
      from.y,
      mobile ? 13 : 22,
      [
        { transform: 'scale(.8)', opacity: 0 },
        {
          transform: element(dx * 0.21, -24),
          opacity: 1,
          offset: 0.23,
        },
        {
          transform: element(dx * 0.86, dy - 20),
          offset: 0.59,
        },
        {
          transform: element(dx * 1.16, dy - 55),
          offset: 0.78,
        },
        { transform: `${element(dx * 1.46, dy)} rotate(160deg)`, opacity: 0 },
      ],
      1100,
    )
    once('crab', motion.matches ? 0 : 625, () => {
      flag('cool', true)
      bounce(
        'crab',
        ['translate(22px,-38px) rotate(21deg)', 'translate(8px,0)', 'translate(-6px,-14px)'],
        600,
      )
      pop(spot('crab'), 'star', 6, 60)
      update()
    })
  }
  function activate(id) {
    const target = toy(id)
    const piece = target.closest('.piece')
    tracks.get(piece)?.finish()
    const pos = spot(id)
    const silent = motion.matches
    const fresh = !hunt && id !== 'sun' && !played.has(id)
    if (fresh)
      played.add(id)
    target.classList.remove('ping')
    if (id !== 'sun' && (!hunt || !tags.includes(id))) {
      sound([
        random(355, 465),
        random(610, 760),
      ])
    }
    if (silent)
      say(target.getAttribute('aria-label'))
    switch (id) {
      case 'sun': {
        changeWatch()
        return
      }
      case 'cloud':
        flag('rain', true)
        bounce(id, ['scale(1.13,.83)', 'scale(.95,1.07)', 'rotate(6deg)'])
        rain(pos)
        once('cloud', 6000, () => flag('rain', false))
        break
      case 'balloon':
        if (hunt) {
          bounce(id, ['rotate(30deg)', 'rotate(-22deg) scale(1.25)', 'rotate(14deg)'])
          meteor(currentWidth * 0.54, distance * 0.082)
        }
        else {
          bounce(
            id,
            [
              'translate(20px,-67px) rotate(11deg)',
              'translate(42px,-107px) rotate(12deg)',
              'translate(20px,-30px) rotate(-5deg)',
            ],
            1650,
          )
          pop(pos, 'star', 8, 94, 160)
        }
        break
      case 'gull':
        bounce(
          id,
          [
            'translate(-56px,-42px) rotate(-38deg)',
            'translate(-38px,-170px) rotate(-170deg)',
            'translate(35px,-92px) rotate(-305deg)',
            'rotate(-360deg)',
          ],
          1270,
        )
        pop(pos, 'star', 5, 75)
        if (has('shining')) {
          once('gull', 1240, () => {
            bounce(
              id,
              ['translateY(-84px) rotate(95deg)', 'translateY(-50px) rotate(280deg)', 'rotate(360deg)'],
              980,
            )
          })
        }
        break
      case 'tower':
        toggle('shining')
        bounce(id, ['rotate(-3deg)', 'rotate(4deg)'], 510)
        pop({ ...pos, y: pos.y - pos.h * 0.2 }, 'star', 7, 85)
        if (has('shining')) {
          bounce('ship', ['translate(20px,-7px) rotate(7deg)', 'rotate(-6deg)'])
          if (has('night'))
            meteor(currentWidth * 0.75, distance * 0.09)
        }
        if (silent) {
          say(has('shining')
            ? '灯塔亮了'
            : '灯塔熄灭')
        }
        break
      case 'ship':
        bounce(
          id,
          [
            'translate(48px,-24px) rotate(10deg)',
            'translate(114px,3px) rotate(-8deg)',
            'translate(58px,-17px) rotate(7deg)',
          ],
          1580,
        )
        pop({ ...pos, y: pos.y + pos.h * 0.36 }, 'bubble', 9, 85)
        break
      case 'palm':
        bounce(id, ['rotate(-9deg)', 'rotate(10deg)', 'rotate(-6deg)'])
        dropNut(pos)
        break
      case 'crab':
        toggle('cool')
        bounce(
          id,
          ['translate(-32px,-23px) rotate(-8deg)', 'translate(32px,-9px) rotate(15deg)', 'translateY(-19px)'],
          770,
        )
        pop(pos, 'star', 6, 69)
        break
      case 'friend':
        bounce(
          id,
          hunt
            ? ['scale(.94,1.22) rotate(-18deg)', 'translateY(-30px) rotate(26deg)', 'rotate(-9deg)']
            : ['translateY(-30px) rotate(9deg)', 'rotate(-7deg)', 'translateY(-8px)'],
          1020,
        )
        if (hunt) {
          if (found.size < 3) {
            say(
              [
                '船长提示  星灯、漂流瓶、珍珠贝，找到哪一个都算。',
                '船长提示  剩下的线索在藏宝图里。',
                '还差一个！点开藏宝图，我带你去找。',
              ][found.size],
              3100,
            )
          }
          else {
            say(has('won')
              ? '船长向你敬礼！'
              : '水下的宝箱在发光。')
          }
          pop(pos, 'note', 9, 130)
        }
        else {
          leap(pos)
        }
        break
      case 'sub':
        toggle('sonar')
        bounce(id, ['rotate(-14deg) scale(1.1)', 'rotate(12deg)', 'rotate(-7deg)'])
        rings(pos)
        shoal({ ...pos, y: pos.y + pos.h * 0.27 })
        sound([784, 659, 523])
        break
      case 'puff':
        bounce(
          id,
          [
            'scale(.77)',
            'scale(1.55)',
            'scale(1.42) rotate(-7deg)',
            'scale(1.6) rotate(12deg)',
            'scale(.87)',
          ],
          1390,
        )
        pop(pos, 'bubble', 9, 85, 520)
        break
      case 'star':
        bounce(
          id,
          ['translateY(-40px) rotate(150deg)', 'translateY(-66px) rotate(298deg)', 'rotate(360deg)'],
          860,
        )
        pop(pos, 'star', 10, 92)
        break
      case 'bottle':
        bounce(id, swings)
        if (!hunt) {
          say(lettersFromSea[letterNo++ % lettersFromSea.length], 3150)
          pop(pos, 'star', 6, 77)
        }
        break
      case 'shell':
        bounce(id, ['scale(1.17,.85)', 'scale(.93,1.16)'])
        if (!hunt && toggle('unsealed'))
          pop(pos, 'star', 12, 88)
        break
      case 'deep':
        bounce(id, swings)
        if (hunt) {
          if (found.size === 3) {
            celebration()
          }
          else {
            say(`还差 ${3 - found.size} 条线索，点导航栏的藏宝图查看。`, 2550)
            play(
              menu,
              [
                { transform: 'none' },
                { transform: 'rotate(-6deg)' },
                { transform: 'rotate(5deg)' },
                { transform: 'none' },
              ],
              610,
            )
          }
        }
        else {
          const lit = toggle('illuminated')
          if (lit)
            shoal(pos, 8)
          pop(pos, 'bubble')
          if (silent)
            say(lit ? '水母亮了' : '水母睡着了')
        }
    }
    if (hunt && tags.includes(id))
      collect(id, pos)
    if (fresh && played.size === 5) {
      once('win', silent ? 0 : 460, () => {
        if (!hunt && !has('won'))
          celebration()
      })
    }
    update()
  }

  function refreshLog() {
    const label = hunt ? '藏宝图' : '航海志'
    $('.bayMenu span').textContent = label
    const art = icon(hunt ? 'book' : 'compass')
    $('.bayMenu svg').outerHTML = art
    logIcon.innerHTML = $('.bayMenu svg').innerHTML
    pageTitle.textContent = hunt ? '月光寻宝湾' : '晴空游乐湾'
  }
  function guide() {
    const n = found.size
    $('.rules').textContent = hunt
      ? has('won')
        ? '海湾王冠归船长啦。再点一次宝箱，可以重看星光加冕。'
        : '找到三条线索就能打开海底宝箱，顺序不限。点下方线索，我带你去找。'
      : has('won')
        ? '船长戴上王冠啦。试试轻敲四个标题字，或者去海底点亮水母。'
        : `拜访 5 位不同的海湾伙伴，看看谁会来接你。已拜访 ${played.size} 位。点太阳可出发寻宝。`
    const items = hunt
      ? [
          [
            'balloon',
            'star',
            '星灯',
            '看一眼空中摇晃的金色灯笼',
          ],
          [
            'bottle',
            'compass',
            '漂流瓶',
            '海面下，星星旁边漂着一封信',
          ],
          [
            'shell',
            'gem',
            '月光珍珠',
            '海底的粉色贝壳里藏着什么？',
          ],
          [
            'deep',
            'chest',
            '深海宝箱',
            has('won')
              ? '再看一次星光加冕'
              : n === 3
                ? '集齐了！快去海底开箱'
                : `找到 ${n} / 3 条线索`,
          ],
        ]
      : [
          [
            'cloud',
            'wave',
            '云朵会下雨',
            '雨过天晴，彩虹就会架起来',
          ],
          ['palm', 'star', '摇一摇椰子树', '留意树下的螃蟹'],
          [
            'sub',
            'compass',
            '小树的潜艇',
            '发出声呐，叫鱼群来集合',
          ],
          ['deep', 'gem', '海底小夜灯', '戳一下水母，看看它的颜色'],
        ]
    $('.tips').innerHTML = items
      .map(([id, symbol, name, text]) => {
        const done = hunt
          ? (id === 'deep'
              ? has('won')
              : found.has(id))
          : played.has(id)
        return `<button data-find="${id}" data-done="${done}"><span class="postage">${icon(
          symbol,
        )}</span><span>${name}<small>${text}</small></span><b aria-label="${done ? '已发现' : '前往'}">${
          done ? '✓' : '→'
        }</b></button>`
      })
      .join('')
    book.showModal()
  }
  function locate(id) {
    book.close()
    const end = id === 'shell' || id === 'deep'
    const target = end
      ? distance
      : id === 'sub' && !motion.matches && scrollY > distance * 0.85
        ? distance
        : 0
    ride(target, () => {
      const item = toy(id)
      const at = spot(id)
      item.focus({ preventScroll: true })
      item.classList.add('ping')
      rings(at, 2)
      once(`hint-${id}`, 3000, () => item.classList.remove('ping'))
    })
  }
  function replay(reset = false) {
    if (book.open)
      book.close()
    const other = $('dialog[open]')
    if (other)
      other.close()
    halt()
    for (const anim of tracks.values()) anim.cancel()
    for (const timeout of later.values()) clearTimeout(timeout)
    later.clear()
    fx.replaceChildren()
    note.textContent = ''
    flag('rain', false)
    flag('coronation', false)
    $$('.toy.ping').forEach(t => t.classList.remove('ping'))
    if (reset) {
      logs[0].clear()
      logs[1] = new Set(['shining'])
      hunt = false
      flag('night', false)
      refreshLog()
      buildJourney()
      found.clear()
      played.clear()
      letterNo = 0
      keys.clear()
      for (const key of [
        'won',
        'unsealed',
        'illuminated',
        'ready',
        'cool',
        'sonar',
        'song',
        'treasure',
        'shining',
      ])
        flag(key, false)
      flag('night', false)
    }
    else if (!hunt && played.size >= 5 && !has('won')) {
      once('win', 1900, () => {
        if (!hunt)
          celebration()
      })
    }
    scrollTo(0, 0)
    draw()
    update()
    entrance()
    if (motion.matches)
      say(reset ? '已重新开始。' : '已回到海面，已按系统设置减少动效。')
  }
  menu.onclick = guide
  $('.close').onclick = () => book.close()
  book.onclick = (e) => {
    if (e.target === book)
      book.close()
  }
  $('.restart').onclick = () => replay()
  $('.clear').onclick = () => replay(true)
  $('.tips').onclick = (e) => {
    const choice = e.target.closest('[data-find]')
    if (choice)
      locate(choice.dataset.find)
  }
  book.addEventListener('keydown', (e) => {
    if (e.key === '/')
      e.stopPropagation()
  })
  addEventListener('message', (e) => {
    if (e.source !== parent || parent === window)
      return
    if (e.data === 'bay-replay')
      replay()
    if (e.data === 'bay-reset')
      replay(true)
  })
  function aim(node) {
    const target = node.closest('[data-toy],[data-key]')
    if (!target)
      return false
    if (target.hasAttribute('data-key'))
      ringLetter(target)
    else activate(target.dataset.toy)
    return true
  }
  hero.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ')
      return
    if (!e.target.closest('[data-toy],[data-key]'))
      return
    e.preventDefault()
    if (!e.repeat)
      aim(e.target)
  })
  hero.addEventListener('click', (e) => {
    if (e.target.closest('button') || aim(e.target))
      return
    const x = e.clientX
    const y = e.clientY + scrollY - header.offsetHeight
    if (y > distance * 0.58) {
      pop({ x, y }, 'bubble', 6, 58)
      rings({ x, y }, 1)
      if (y > distance * 0.81)
        shoal({ x, y }, 3)
    }
    else if (has('night')) {
      meteor(x, y)
    }
    else {
      pop({ x, y }, 'star', 6, 56)
    }
  })
  let pointerFrame = 0
  let last = 0
  hero.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch' || motion.matches || pointerFrame || has('parked') || has('paused'))
      return
    pointerFrame = requestAnimationFrame((t) => {
      pointerFrame = 0
      const x = e.clientX
      const y = e.clientY + scrollY - header.offsetHeight
      const move = `${(x / currentWidth - 0.5) * 7}px ${(y / distance - 0.5) * 6}px`
      for (const pupil of $$('.eyes,.pilot')) pupil.style.translate = move
      if (y < distance * 0.822 || t - last < 100 || e.target.closest('[data-toy]'))
        return
      last = t
      particle(
        'bubble',
        x,
        y,
        random(6, 14),
        [
          { opacity: 0.8, transform: 'scale(.44)' },
          { opacity: 0, transform: `${element(random(-22, 22), -68)} scale(1.1)` },
        ],
        980,
      )
    })
  })
  hero.addEventListener('pointerleave', () => {
    for (const pupil of $$('.eyes,.pilot')) pupil.style.translate = ''
  })
  document.addEventListener('visibilitychange', () => flag('paused', document.hidden))
  new IntersectionObserver(entries =>
    flag('parked', !entries[0].isIntersecting || scrollY > distance * 1.48),
  ).observe(scene)

  function starlit() {
    if (motion.matches || has('coronation'))
      return
    const source = spot('deep')
    const target = spot('sub')
    const width = Math.max(38, Math.min(80, currentWidth * 0.08))
    const endX = target.x - source.x
    const endY = target.y - target.h * 0.19 - source.y
    const lift = Math.min(distance * 0.066, 69)
    const crown = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
    crown.setAttribute('viewBox', '-41 -37 82 60')
    crown.innerHTML = '<use href="#crown"/>'
    crown.style.cssText = `width:${width}px;left:${source.x - width * 0.5}px;top:${
      source.y - width * 0.48
    }px;filter:drop-shadow(0 0 8px #ffe787)`
    fx.append(crown)
    flag('coronation', true)
    const anim = crown.animate(
      [
        { transform: 'scale(.1)', opacity: 0 },
        { transform: `${element(0, -lift * 0.68)} scale(1.18) rotate(16deg)`, offset: 0.26, opacity: 1 },
        { transform: `${element(endX * 0.52, -lift)} rotate(-12deg)`, offset: 0.61, opacity: 1 },
        { transform: `${element(endX, endY)} scale(.61)`, offset: 0.96, opacity: 1 },
        { transform: `${element(endX, endY)} scale(.43)`, opacity: 0 },
      ],
      {
        duration: 1450,
        delay: 185,
        fill: 'both',
        easing: 'ease-in-out',
      },
    )
    anim.onfinish = anim.oncancel = () => crown.remove()
    once('coronation', 1570, () => {
      flag('coronation', false)
      bounce('sub', ['scale(1.12) rotate(4deg)', 'rotate(-6deg)'])
      sound([1046, 1318, 1568])
      rings(target, 2)
    })
    pop(source, 'coin', 12, 118, 250)
    for (let i = 0; i < 22; i++) {
      const t = i / 21
      const x = source.x + (currentWidth * 0.035 - source.x) * t
      const y = target.y + Math.sin(t * 9 + 0.63) * distance * 0.045
      pop({ x, y }, 'star', 3, 39, 870 + i * 56)
    }
  }

  // 共用目录负责跳转，彩蛋仅响应悬停和焦点。
  const visitor = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  visitor.id = 'visiting'
  visitor.setAttribute('viewBox', '-56 -60 112 85')
  visitor.setAttribute('aria-hidden', 'true')
  const cards = $('#cards')
  function peek(e) {
    if (motion.matches || e.pointerType === 'touch')
      return
    const card = e.target.closest('article')
    if (!card || visitor.parentElement === card)
      return
    card.append(visitor)
    const n = Array.prototype.indexOf.call(cards.children, card)
    visitor.innerHTML = [
      '<use href="#bud" transform="translate(0 22) scale(.89)"/>',
      '<use href="#fish" transform="translate(0 -15) rotate(-16) scale(1.1)"/>',
      '<use href="#sparkle" transform="translate(0 -20) rotate(12) scale(.96)"/>',
    ][(n + Number(hunt)) % 3]
    visitor.style.opacity = 1
    play(
      visitor,
      [
        { opacity: 0, transform: 'translateY(15px) scale(.56)' },
        { opacity: 1, transform: 'translateY(-4px) rotate(8deg)', offset: 0.68 },
        { opacity: 1, transform: 'none' },
      ],
      330,
      95,
    )
  }
  function leave(e) {
    const card = e.target.closest('article')
    if (!card || card.contains(e.relatedTarget) || visitor.parentElement !== card)
      return
    tracks.get(visitor)?.cancel()
    visitor.remove()
  }
  cards.addEventListener('pointerover', peek)
  cards.addEventListener('pointerout', leave)
  cards.addEventListener('focusin', peek)
  cards.addEventListener('focusout', leave)
  let category = $('.choose b').textContent
  const updates = new MutationObserver(() => {
    const next = $('.choose b').textContent
    if (next === category)
      return
    category = next
    if (motion.matches || scrollY > distance * 1.25)
      return
    const p = spot('sub')
    if (p.y + header.offsetHeight - scrollY < 0)
      return
    bounce('sub', ['translateY(-12px) rotate(-8deg)', 'rotate(5deg)'], 530)
    pop({ x: p.x + p.w * 0.42, y: p.y }, hunt ? 'star' : 'bubble', 6, 62)
    if (hunt)
      meteor(currentWidth * 0.5, distance * 1.07)
    else shoal({ x: currentWidth * 0.44, y: distance * 1.063 }, 3)
  })
  updates.observe($('.choose b'), { childList: true })
})()
