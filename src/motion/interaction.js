import { sceneEffects } from './effects'

export function bindScene(scene, motion, night, W, anchor, scale, turn) {
  const $ = s => scene.querySelector(s)
  const ship = $('#yacht')
  const move = $('#move')
  const balloon = $('#balloon')
  const tower = $('#signal')
  let dr = 0
  let start = null
  let dragged = false
  let origin = 0
  let hold = null
  let timer = 0
  let dragId
  let holdId
  function pos(x) {
    dr = Math.max(-anchor + 166 * scale, Math.min(W - anchor - 166 * scale, x))
    move.setAttribute('transform', `translate(${dr / scale} 0)`)
    $('#wheel').setAttribute('transform', `rotate(${dr * 0.67})`)
  }
  function takeHelm() {
    const [sailing] = move.getAnimations()
    if (!sailing)
      return
    // 接管入场或扬帆动画时，以当前显示的位置作为拖动起点。
    const x = new DOMMatrixReadOnly(getComputedStyle(move).transform).e
    sailing.cancel()
    pos(x * scale)
  }
  const actions = sceneEffects(scene, motion, night, () => {
    takeHelm()
    const before = dr
    pos(dr + (anchor + dr > W * 0.58
      ? -1
      : 1) * W * 0.17)
    if (!motion.matches) {
      move.animate([
        {
          transform: `translateX(${before / scale}px)`,
        },
        {
          transform: `translateX(${dr / scale}px)`,
        },
      ], {
        duration: 920,
        easing: 'ease-in-out',
      })
    }
  })
  $('#orb').onclick = () => {
    turn()
    actions.change()
  }
  $('#raincloud').onclick = actions.rain
  tower.onpointerenter = (e) => {
    if (e.pointerType === 'mouse' && !motion.matches)
      timer = setTimeout(actions.signal, 660)
  }
  tower.onpointerleave = () => clearTimeout(timer)
  tower.onclick = () => {
    clearTimeout(timer)
    actions.signal()
  }
  ship.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0)
      return
    takeHelm()
    start = e.clientX
    dragged = false
    origin = dr
    dragId = e.pointerId
    ship.setPointerCapture(dragId)
  }
  ship.onpointermove = (e) => {
    if (start !== null && e.pointerId === dragId) {
      // 往返拖动即使回到起点，也不能再触发轻点扬帆。
      dragged ||= Math.abs(start - e.clientX) >= 5
      pos(origin + (e.clientX - start) * W / scene.clientWidth)
    }
  }
  ship.onpointerup = (e) => {
    if (start === null || e.pointerId !== dragId)
      return
    actions.wind(!dragged && Math.abs(start - e.clientX) < 5)
    start = null
  }
  ship.onlostpointercapture = ship.onpointercancel = () => {
    start = null
  }
  ship.onclick = (e) => {
    if (!e.detail)
      actions.wind(true)
  }
  balloon.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0)
      return
    hold = performance.now()
    holdId = e.pointerId
    balloon.setPointerCapture(holdId)
    balloon.classList.add('filling')
  }
  balloon.onpointerup = (e) => {
    if (hold !== null && e.pointerId === holdId) {
      actions.fly(Math.min(1, (performance.now() - hold) / 940))
      hold = null
    }
  }
  balloon.onlostpointercapture = balloon.onpointercancel = () => {
    hold = null
    balloon.classList.remove('filling')
  }
  balloon.onclick = (e) => {
    if (!e.detail)
      actions.fly(0.6)
  }
  scene.onclick = (e) => {
    if (e.target.closest('[role=button]') || motion.matches)
      return
    const rect = scene.getBoundingClientRect()
    const y = (e.clientY - rect.top) * W / rect.width
    if (y >= 654 && y <= 910)
      actions.ripple((e.clientX - rect.left) * W / rect.width, y)
  }
  const gaze = $('#gaze')
  const puff = $('#puff')
  let raf = 0
  let x = 0
  let y = 0
  let prev = 0
  let targetX = 0
  let targetY = 0
  let point = null
  function aim(now) {
    raf = 0
    if (point) {
      const rect = puff.getBoundingClientRect()
      const dx = point.clientX - rect.left - rect.width / 2
      const dy = point.clientY - rect.top - rect.height * 0.63
      const len = Math.hypot(dx, dy, 74)
      targetX = dx / len * 4.9
      targetY = dy / len * 3.9
      point = null
    }
    const rate = 1 - Math.exp(-Math.max(1, now - prev) / 85)
    prev = now
    x += (targetX - x) * rate
    y += (targetY - y) * rate
    const done = Math.abs(targetX - x) + Math.abs(targetY - y) < 0.018
    gaze.setAttribute('transform', `translate(${done ? targetX : x} ${done ? targetY : y})`)
    if (!done)
      raf = requestAnimationFrame(aim)
  }
  function follow(event) {
    if (motion.matches || event?.pointerType === 'touch' || scrollY > innerHeight * 0.34)
      return
    point = event
    if (!point)
      targetX = targetY = 0
    if (!raf) {
      prev = performance.now()
      raf = requestAnimationFrame(aim)
    }
  }
  function reset() {
    clearTimeout(timer)
    timer = 0
    cancelAnimationFrame(raf)
    raf = x = y = targetX = targetY = 0
    point = null
    start = hold = null
    gaze.removeAttribute('transform')
    balloon.classList.remove('filling')
    if (dragId !== undefined && ship.hasPointerCapture(dragId))
      ship.releasePointerCapture(dragId)
    if (holdId !== undefined && balloon.hasPointerCapture(holdId))
      balloon.releasePointerCapture(holdId)
  }
  return {
    reset,
    interrupt() {
      if (start !== null || hold !== null || timer || raf || x || y)
        reset()
    },
    follow,
    letter: actions.letter,
    get offset() {
      return dr
    },
  }
}
