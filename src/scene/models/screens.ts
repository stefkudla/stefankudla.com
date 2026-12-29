/** Pictures for the career models' screens. They're made up, not real products. */

type Context = CanvasRenderingContext2D
export const NIGHT = '#081028'
export const PANEL = '#13204a'
export const BRIGHT = '#1f6bff'
export const PALE = '#dfe8ff'
export const QUIET = '#5f78b8'

export const fill = (
  context: Context,
  color: string,
  x: number,
  y: number,
  w: number,
  h: number,
  radius = 0
) => {
  context.fillStyle = color
  context.beginPath()
  context.roundRect(x, y, w, h, radius)
  context.fill()
}

/** Lines of writing, too small to read. */
export const lines = (
  context: Context,
  color: string,
  x: number,
  y: number,
  w: number,
  count: number,
  thick = 12
) => {
  for (let i = 0; i < count; i++)
    fill(
      context,
      color,
      x,
      y + i * thick * 2.2,
      w * (i === count - 1 ? 0.6 : 1 - (i % 3) * 0.06),
      thick,
      thick / 2
    )
}

export const words = (
  context: Context,
  font: string,
  text: string,
  color: string,
  x: number,
  y: number,
  size: number,
  weight = 700
) => {
  context.font = `${weight} ${size}px ${font}`
  context.fillStyle = color
  context.fillText(text, x, y)
}

export const play = (
  context: Context,
  x: number,
  y: number,
  radius: number
) => {
  context.fillStyle = PALE
  context.beginPath()
  context.arc(x, y, radius, 0, Math.PI * 2)
  context.fill()
  context.fillStyle = BRIGHT
  context.beginPath()
  context.moveTo(x - radius * 0.32, y - radius * 0.45)
  context.lineTo(x + radius * 0.52, y)
  context.lineTo(x - radius * 0.32, y + radius * 0.45)
  context.fill()
}

/** A picture of hills under a sun, standing in for any photo. */
export const photo = (
  context: Context,
  x: number,
  y: number,
  w: number,
  h: number
) => {
  context.save()
  context.beginPath()
  context.rect(x, y, w, h)
  context.clip()
  const sky = context.createLinearGradient(0, y, 0, y + h)
  sky.addColorStop(0, '#2f7bff')
  sky.addColorStop(1, '#0c2c86')
  context.fillStyle = sky
  context.fillRect(x, y, w, h)
  context.fillStyle = PALE
  context.beginPath()
  context.arc(x + w * 0.72, y + h * 0.32, h * 0.13, 0, Math.PI * 2)
  context.fill()
  for (const [color, points] of [
    ['#0f3aa8', [0, 0.75, 0.3, 0.42, 0.62, 0.85, 1, 0.55]],
    ['#081f63', [0, 0.95, 0.4, 0.7, 0.75, 0.88, 1, 0.74]],
  ] as const) {
    context.fillStyle = color
    context.beginPath()
    context.moveTo(x, y + h)
    for (let i = 0; i < points.length; i += 2)
      context.lineTo(x + points[i] * w, y + points[i + 1] * h)
    context.lineTo(x + w, y + h)
    context.fill()
  }
  context.restore()
}
