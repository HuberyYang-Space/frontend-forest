// 旧版浏览器缺少原生模态框，保留键盘退出、焦点约束和返回焦点。
const fallback = new WeakMap<HTMLDialogElement, () => void>()
export function openDialog(dialog: HTMLDialogElement) {
  if (dialog.hasAttribute('open'))
    return
  if (typeof dialog.showModal === 'function') {
    dialog.showModal()
    return
  }
  const returnTo = document.activeElement
  dialog.setAttribute('open', '')
  dialog.classList.add('fallback')
  dialog.setAttribute('role', 'dialog')
  dialog.setAttribute('aria-modal', 'true')
  const focusables = () =>
    Array.from(
      dialog.querySelectorAll<HTMLElement>('a[href],button:enabled,input:enabled,[tabindex="0"]'),
    ).filter(item => item.getClientRects().length)
  function keydown(e: KeyboardEvent) {
    if (e.key === 'Escape') {
      e.preventDefault()
      closeDialog(dialog)
    }
    if (e.key !== 'Tab')
      return
    const items = focusables()
    const from = items.indexOf(document.activeElement as HTMLElement)
    if (from < 0 || (e.shiftKey
      ? from === 0
      : from === items.length - 1)) {
      e.preventDefault()
      items[e.shiftKey
        ? items.length - 1
        : 0]?.focus()
    }
  }
  const outside = (e: Event) => {
    if (!dialog.contains(e.target as Node)) {
      e.preventDefault()
      e.stopPropagation()
      closeDialog(dialog)
    }
  }
  document.addEventListener('keydown', keydown, true)
  document.addEventListener('click', outside, true)
  fallback.set(dialog, () => {
    document.removeEventListener('keydown', keydown, true)
    document.removeEventListener('click', outside, true)
    dialog.removeAttribute('open')
    fallback.delete(dialog)
    if (returnTo instanceof HTMLElement)
      returnTo.focus({ preventScroll: true })
  })
  focusables()[0]?.focus()
}
export function closeDialog(dialog: HTMLDialogElement) {
  const close = fallback.get(dialog)
  if (close)
    close()
  else if (dialog.hasAttribute('open'))
    dialog.close()
}
