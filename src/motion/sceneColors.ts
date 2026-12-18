// 重排会替换矢量节点。以原始色值或灯光类名为键，跨横竖屏接续进行中的 CSS 过渡。
function transitions(scene: Element) {
  return scene.getAnimations({ subtree: true }).filter((a): a is CSSTransition => 'transitionProperty' in a)
}
export function replaceScene(scene: HTMLElement, svg: string) {
  const colors = new Map<string, { property: string, first: string, time: number }>()
  for (const animation of transitions(scene)) {
    const effect = animation.effect as KeyframeEffect
    const el = effect.target
    if (!el || !el.closest('.vista'))
      continue
    const property = animation.transitionProperty
    let selector = ''
    if (property === 'fill' || property === 'stop-color') {
      const value = el.getAttribute(property)
      if (value)
        selector = `${el.localName}[${property}="${value}"]`
    }
    else if (property === 'opacity' && el.matches('.beam,.light')) {
      selector = el.matches('.beam')
        ? '.beam'
        : '.light'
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
      })
    }
  }
  scene.innerHTML = svg
  if (!colors.size)
    return
  const restore = new Map<SVGElement, { property: string, time: number }>()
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
    if (entry)
      animation.currentTime = entry.time
  }
}
