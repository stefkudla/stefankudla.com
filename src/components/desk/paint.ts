/**
 * Draws a piece of the page into a canvas, exactly where the browser has it.
 * The monitor on the desk wears this, so going up to it ends on the same
 * picture as the real page that takes over. It knows only what that page is
 * made of: plain backgrounds, rules along the bottom, text and line drawings.
 */
export const paintPage = (
  context: CanvasRenderingContext2D,
  page: HTMLElement,
  width: number
) => {
  const frame = page.getBoundingClientRect()
  const clear = (color: string) =>
    color === 'transparent' || /, 0\)$/.test(color)

  const text = (words: string, style: CSSStyleDeclaration, box: DOMRect) => {
    context.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`
    context.fillStyle = style.color
    const { fontBoundingBoxAscent: up, fontBoundingBoxDescent: down } =
      context.measureText(words)
    context.fillText(
      words,
      box.left - frame.left,
      box.top - frame.top + (box.height - up - down) / 2 + up
    )
  }

  const drawing = (svg: SVGSVGElement) => {
    const box = svg.getBoundingClientRect()
    const view = svg.viewBox.baseVal
    const size = Math.min(box.width / view.width, box.height / view.height)
    context.save()
    context.translate(
      box.left - frame.left + (box.width - view.width * size) / 2,
      box.top - frame.top + (box.height - view.height * size) / 2
    )
    context.scale(size, size)
    for (const path of svg.querySelectorAll('path')) {
      const style = getComputedStyle(path)
      const shape = new Path2D(path.getAttribute('d')!)
      if (style.fill !== 'none') {
        context.fillStyle = style.fill
        context.fill(shape)
      }
      if (style.stroke !== 'none') {
        context.strokeStyle = style.stroke
        context.lineWidth = parseFloat(style.strokeWidth)
        context.lineCap = context.lineJoin = 'round'
        context.stroke(shape)
      }
    }
    context.restore()
  }

  const paint = (element: Element) => {
    if (element instanceof SVGSVGElement) return drawing(element)
    const box = element.getBoundingClientRect()
    if (box.bottom < frame.top || box.top > frame.bottom) return
    const style = getComputedStyle(element)
    const left = box.left - frame.left
    const top = box.top - frame.top
    // On a phone the page is only the left of the monitor, so what reaches
    // the page's edge carries on to the monitor's.
    const across =
      Math.abs(box.right - frame.right) < 1 ? width - left : box.width
    if (!clear(style.backgroundColor)) {
      context.fillStyle = style.backgroundColor
      context.fillRect(left, top, across, box.height)
    }
    const rule = parseFloat(style.borderBottomWidth)
    if (rule && !clear(style.borderBottomColor)) {
      context.fillStyle = style.borderBottomColor
      context.fillRect(left, top + box.height - rule, across, rule)
    }
    context.save()
    if (style.overflowY !== 'visible') {
      context.beginPath()
      context.rect(0, top, width, box.height)
      context.clip()
    }
    if (element.matches('.line')) {
      // The number is the stylesheet's, so there's no text to read it from.
      const number = getComputedStyle(element, '::before')
      const lines = [...element.parentElement!.children]
      context.textAlign = 'right'
      text(
        String(lines.indexOf(element) + 1),
        number,
        new DOMRect(box.left + parseFloat(number.width), box.top, 0, box.height)
      )
      context.textAlign = 'left'
    }
    for (const child of element.childNodes) {
      if (child instanceof Element) paint(child)
      else if (child.nodeType === Node.TEXT_NODE && child.textContent!.trim()) {
        const range = document.createRange()
        range.selectNodeContents(child)
        text(child.textContent!, style, range.getBoundingClientRect())
      }
    }
    context.restore()
  }
  paint(page)
}
