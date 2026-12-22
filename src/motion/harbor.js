import { coralScene } from './art'
import { daylight } from './daylight'
import { animatePart, flourish, startVoyage } from './effects'
import { bindScene } from './interaction'
import { replaceScene } from './sceneColors'
import { createSound } from './sound'

export function mountHarbor(root, status) {
  const $ = s => root.querySelector(s)
  const lifetime = new AbortController()
  const listen = (el, type, fn, options = {}) => el.addEventListener(type, fn, {
    ...options,
    signal: lifetime.signal,
  })
  const hero = $('#hero')
  const header = $('header')
  const main = $('main')
  const intro = $('.intro')
  const scene = $('#scene')
  const title = $('#sign')
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const restoration = history.scrollRestoration
  history.scrollRestoration = 'manual'
  scrollTo(0, 0)
  const face = daylight(scene, motion, status === 500)
  let W = 0
  let height = 0
  let depth = 0
  let distance = 0
  let landed = false
  let anchor
  let scale
  let controls
  let voyage
  const notes = createSound()
  let layers = []
  let raf = 0
  let route = 0
  let previous = -1
  const point = (x, y) => `${x.toFixed(1)} ${y.toFixed(1)}`
  const night = () => root.classList.contains('night')
  // 只在星空实际渐隐时继续闪烁。快速折返可能取消过渡，甚至不会触发过渡。
  for (const type of ['transitionrun', 'transitionend', 'transitioncancel']) {
    listen(scene, type, (e) => {
      if (e.target.id === 'stars' && e.propertyName === 'opacity')
        e.target.classList.toggle('fading', type === 'transitionrun')
    })
  }
  function turn() {
    const dark = root.classList.toggle('night')
    face.turn(dark)
    $('#orb').setAttribute('aria-label', dark ? '切回白昼' : '切换夜色')
    if (!motion.matches) {
      animatePart($('#flight'), [
        {
          transform: 'none',
        },
        {
          transform: 'translateY(19px) rotate(6deg)',
        },
        {
          transform: 'none',
        },
      ], 1590)
      animatePart($('#disc'), [
        {
          transform: 'none',
        },
        {
          transform: 'translateY(19px) scale(.9) rotate(-5deg)',
        },
        {
          transform: 'none',
        },
      ], 1510)
      animatePart($('#birds'), [
        {
          transform: 'none',
        },
        {
          transform: 'translate(-77px,-42px)',
        },
        {
          transform: 'none',
        },
      ], 2800)
    }
  }
  function measureLanding() {
    const y = scrollY
    const gap = main.getBoundingClientRect().top - header.getBoundingClientRect().bottom
    // 拖动滚动条或焦点跳转离开落点后，不再随窗口大小校准。
    if (landed && Math.abs(y - distance) > 1)
      landed = false
    distance = y + gap
    if (landed && Math.abs(gap) > 1)
      scrollTo(0, distance)
  }
  function render() {
    const h = hero.offsetHeight
    const width = hero.clientWidth
    const extra = intro?.offsetHeight ?? 0
    if (!width || !h)
      return
    if (route || landed)
      measureLanding()
    if (W === width * 900 / h && height === h && depth === extra)
      return
    height = h
    W = width * 900 / h
    depth = extra
    scene.style.height = `${h + extra + 2}px`
    const art = coralScene(W, extra * 900 / h, night(), status)
    const focus = scene.contains(document.activeElement)
      ? document.activeElement.id
      : null
    voyage?.cancel()
    controls?.reset()
    replaceScene(scene, art.svg)
    anchor = art.anchor
    scale = art.scale
    layers = Array.from(scene.querySelectorAll('[data-y]'), o => [o, +o.dataset.x, +o.dataset.y])
    face.refresh()
    controls = bindScene(scene, motion, night, W, anchor, scale, turn)
    if (focus) {
      scene.querySelector(`#${focus}`)?.focus({
        preventScroll: true,
      })
    }
    previous = -1
    paint()
  }
  function stopEffects() {
    voyage?.cancel()
    controls.reset()
    // CSS 常驻动画由 off 或减少动态效果的媒体查询控制，只清掉临时交互。
    for (const part of [scene, title].filter(Boolean)) {
      for (const animation of part.getAnimations({ subtree: true })) {
        if (!('animationName' in animation || 'transitionProperty' in animation))
          animation.cancel()
      }
    }
  }
  function paint() {
    raf = 0
    const y = window.scrollY
    const f = Math.max(0, Math.min(1, y / height))
    const v = motion.matches ? 0 : f
    root.classList.toggle('scrolled', y > 32)
    scene.classList.toggle('underway', y > 0)
    const off = document.hidden || y > height + depth
    if (scene.classList.contains('off') !== off) {
      scene.classList.toggle('off', off)
      if (off)
        stopEffects()
    }
    if (!title)
      return
    if (title.inert !== (f > 0.35))
      title.inert = f > 0.35
    if (previous === v)
      return
    previous = v
    title.style.transform = `translateY(${v * height * 0.2}px)`
    title.style.opacity = Math.max(0, 1 - v * 2.75)
    const phase = Math.sin(Math.PI * v)
    for (const [o, x, y] of layers) {
      const near = y < -124
      let dx = x * (v + (near ? 0.26 : 0.084) * phase)
      let dy = y * v
      if (y === -48) {
        dy += phase * 18
        dx = Math.min(dx, Math.max(0, W - anchor - controls.offset - 151 * scale))
      }
      if (y === -190)
        dy -= phase * 46
      if (y === -139)
        dy -= phase * 25
      const zoom = near && x !== 0
        ? 1 + phase * 0.063
        : 1
      o.setAttribute('transform', `translate(${point(dx + (1 - zoom) * W / 2, dy + (1 - zoom) * 800)}) scale(${zoom})`)
    }
  }
  function stop() {
    cancelAnimationFrame(route)
    route = 0
    landed = false
  }
  function go(down) {
    stop()
    if (down)
      measureLanding()
    const duration = down ? 1350 : 1650
    const from = scrollY
    let expected = from
    const start = performance.now()
    function frame(now) {
      // 拖滚动条、浏览器定位或焦点跳转也能打断自动下潜。
      if (Math.abs(scrollY - expected) > 1) {
        route = 0
        paint()
        return
      }
      const to = down ? distance : 0
      const f = motion.matches
        ? 1
        : Math.max(0, Math.min(1, (now - start) / duration))
      expected = from + (to - from) * (1 - Math.cos(f * Math.PI)) / 2
      scrollTo(0, expected)
      paint()
      if (f < 1) {
        route = requestAnimationFrame(frame)
      }
      else {
        route = 0
        landed = down
      }
    }
    if (motion.matches)
      frame(start)
    else route = requestAnimationFrame(frame)
  }
  if (!status) {
    listen($('#enter'), 'click', () => go(true))
    for (const button of [
      $('.brand'),
      $('.return'),
    ]) listen(button, 'click', () => go(false))
    for (const e of [
      'touchstart',
      'wheel',
      'pointerdown',
      'keydown',
    ]) {
      listen(window, e, (event) => {
        stop()
        if (!event.target.closest?.('#yacht'))
          voyage?.hurry()
      }, {
        passive: true,
      })
    }
    listen(window, 'scroll', () => {
      controls.interrupt()
      if (!raf && !route)
        raf = requestAnimationFrame(paint)
    }, {
      passive: true,
    })
  }
  listen(document, 'visibilitychange', paint)
  listen(motion, 'change', () => {
    stopEffects()
    face.turn(night())
    paint()
  })
  listen(scene, 'keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      if (!e.repeat)
        e.target.onclick?.(e)
    }
  })
  listen(document, 'pointermove', e => controls.follow(e), { passive: true })
  listen(document.documentElement, 'pointerleave', () => controls.follow(null))
  listen(window, 'blur', stopEffects)
  root.querySelectorAll('[data-key]').forEach((b, i) => {
    listen(b, 'click', () => {
      notes.play(i)
      flourish(b, i, motion)
      controls.letter(i)
    })
    listen(b, 'keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        if (!e.repeat)
          b.click()
      }
    })
  })
  if (!status) {
  // 共用目录负责跳转，彩蛋仅响应悬停和焦点。
    const visitor = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
    visitor.id = 'visiting'
    visitor.setAttribute('viewBox', '-56 -60 112 85')
    visitor.setAttribute('aria-hidden', 'true')
    const cards = $('#cards')
    function peek(e) {
      if (motion.matches || e.pointerType === 'touch' || (e.type === 'focusin' && !e.target.matches(':focus-visible')))
        return
      const card = e.target.closest('article')
      if (!card || visitor.parentElement === card)
        return
      visitor.getAnimations().forEach(a => a.cancel())
      card.append(visitor)
      const n = Array.prototype.indexOf.call(cards.children, card)
      visitor.innerHTML = ['<use href="#bud" transform="translate(0 22) scale(.89)"/>', '<use href="#fish" transform="translate(0 -15) rotate(-16) scale(1.1)"/>', '<use href="#sparkle" transform="translate(0 -20) rotate(12) scale(.96)"/>'][(n + Number(root.classList.contains('night'))) % 3]
      visitor.style.opacity = 1
      visitor.animate([
        {
          opacity: 0,
          transform: 'translateY(15px) scale(.56)',
        },
        {
          opacity: 1,
          transform: 'translateY(-4px) rotate(8deg)',
          offset: 0.68,
        },
        {
          opacity: 1,
          transform: 'none',
        },
      ], {
        duration: 330,
        delay: 95,
        easing: 'cubic-bezier(.22,.77,.24,1)',
        fill: 'backwards',
      })
    }
    function leave(e) {
      const card = e.target.closest('article')
      if (!card || card.contains(e.relatedTarget) || visitor.parentElement !== card)
        return
      visitor.getAnimations().forEach(a => a.cancel())
      visitor.remove()
    }
    listen(cards, 'pointerover', peek)
    listen(cards, 'pointerout', leave)
    listen(cards, 'focusin', peek)
    listen(cards, 'focusout', leave)
  }
  render()
  if (!status && !motion.matches && !document.hidden && !scrollY)
    voyage = startVoyage(root, layers, W, scale)
  const observer = new ResizeObserver(render)
  for (const el of [hero, header, intro].filter(Boolean)) observer.observe(el)
  return {
    destroy() {
      stopEffects()
      stop()
      cancelAnimationFrame(raf)
      notes.dispose()
      face.stop()
      observer.disconnect()
      lifetime.abort()
      history.scrollRestoration = restoration
    },
  }
}
