// 重排会替换矢量节点。以原始色值或灯光类名为键，跨横竖屏接续进行中的 CSS 过渡。
function transitions(scene: Element) {
  return scene.getAnimations({ subtree: true }).filter((a): a is CSSTransition => 'transitionProperty' in a)
}
interface TransitionState {
  property: string
  first: string
  time: number
  duration: number
}
export function replaceScene(scene: HTMLElement, svg: string) {
  const colors = new Map<string, TransitionState>()
  for (const animation of scene.firstElementChild
    ? transitions(scene)
    : []) {
    const effect = animation.effect as KeyframeEffect
    const el = effect.target
    if (!el || !el.closest('.vista'))
      continue
    const property = animation.transitionProperty
    let selector = ''
    if (property === 'fill' || property === 'stroke' || property === 'stop-color') {
      const value = el.getAttribute(property)
      if (value)
        selector = `${el.localName}[${property}="${value}"]`
    }
    else if (property === 'opacity' && el.matches('.lit,.dim,.mist')) {
      selector = el.matches('.lit')
        ? '.lit'
        : el.matches('.dim')
          ? '.dim'
          : '.mist'
    }
    if (!selector || colors.has(selector))
      continue
    const key = property === 'stop-color'
      ? 'stopColor'
      : property
    const first = effect.getKeyframes()[0]?.[key]
    if (typeof first === 'string') {
      colors.set(selector, {
        property,
        first,
        time: Number(animation.currentTime),
        duration: Number(effect.getComputedTiming().duration),
      })
    }
  }
  scene.innerHTML = svg
  if (!colors.size)
    return
  const restore = new Map<SVGElement, TransitionState>()
  for (const [selector, entry] of colors) {
    for (const node of scene.querySelectorAll<SVGElement>(selector)) {
      node.style.setProperty(entry.property, entry.first)
      restore.set(node, entry)
    }
  }
  // 只在换色过程中发生尺寸变化时，批量提交一次起点样式。
  void scene.offsetWidth
  for (const [node, { property }] of restore) node.style.removeProperty(property)
  for (const animation of transitions(scene)) {
    const node = (animation.effect as KeyframeEffect).target as SVGElement
    const entry = restore.get(node)
    if (entry) {
      // CSS 在中途折返时会缩短过渡时长，仅恢复时间戳会让亮度回跳。
      animation.effect?.updateTiming({ duration: entry.duration })
      animation.currentTime = entry.time
    }
  }
}
