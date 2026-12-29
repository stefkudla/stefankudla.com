import * as THREE from 'three'
import {
  createPart,
  during,
  roundedPlane,
  roundedSlab,
  type Kit,
  type Model,
} from './kit'
import {
  BRIGHT,
  fill,
  lines,
  NIGHT,
  PALE,
  PANEL,
  photo,
  QUIET,
  words,
} from './screens'

/** Marketing sites: a web page that comes apart into the pieces it's made of. */
export const createWebsite = (kit: Kit): Model => {
  const root = new THREE.Group()

  const frame = kit.drawn(1300, 960, true, context => {
    fill(context, NIGHT, 0, 0, 1300, 960)
    fill(context, PANEL, 0, 0, 1300, 74)
    ;['#7ba6ff', '#3f74e8', '#2a4da6'].forEach((color, i) =>
      fill(context, color, 32 + i * 36, 26, 22, 22, 11)
    )
    fill(context, NIGHT, 360, 18, 580, 38, 19)
    // Where each piece came from.
    context.strokeStyle = '#2c448c'
    context.lineWidth = 3
    context.setLineDash([12, 10])
    context.strokeRect(50, 112, 1200, 66)
    context.strokeRect(50, 214, 1200, 390)
    for (let i = 0; i < 3; i++) context.strokeRect(50 + i * 410, 640, 380, 270)
  })
  const back = createPart()
    .add(kit.steel, roundedSlab(13.4, 10, 0.4, 0.5, 0.1), { at: [0, 6.2, 0] })
    .add(frame, roundedPlane(13, 9.6, 0.32), { at: [0, 6.2, 0.21] })
    .box(kit.steel, [0.7, 1.5, 0.5], { at: [-4, 0.2, 0] })
    .box(kit.steel, [0.7, 1.5, 0.5], { at: [4, 0.2, 0] })
    .box(kit.dark, [12, 0.4, 4.4], { at: [0, 0, 0.6] }, 0.12)
    .box(kit.lit, [12.05, 0.06, 4.45], { at: [0, 0.12, 0.6] }, 0.02)
    .build()

  type Draw = (context: CanvasRenderingContext2D, w: number, h: number) => void
  /** One piece of the page: its middle, its size and how far out it comes. */
  const piece = (
    [x, y]: [number, number],
    [w, h]: [number, number],
    out: number,
    draw: Draw
  ) => {
    const face = kit.drawn(w * 100, h * 100, true, context =>
      draw(context, w * 100, h * 100)
    )
    const group = createPart()
      .add(kit.steel, roundedSlab(w, h, 0.2, 0.12, 0.05))
      .add(face, roundedPlane(w - 0.1, h - 0.1, 0.1), { at: [0, 0, 0.105] })
      .build()
    group.position.set(x, y, 0.4)
    root.add(group)
    return { group, out, y }
  }
  const pieces = [
    piece([0, 9.72], [12, 0.72], 1, (context, w, h) => {
      fill(context, PANEL, 0, 0, w, h)
      fill(context, PALE, 34, 24, 130, 24, 12)
      for (let i = 0; i < 4; i++)
        fill(context, QUIET, 560 + i * 120, 29, 80, 14, 7)
      fill(context, BRIGHT, 1050, 15, 116, 42, 8)
    }),
    piece([0, 7.1], [12, 3.9], 2.3, (context, w, h) => {
      fill(context, '#e9effd', 0, 0, w, h)
      words(context, kit.sans, 'Say what it does.', '#081028', 46, 122, 62, 800)
      words(context, kit.sans, 'Then show it.', '#1f6bff', 46, 196, 62, 800)
      lines(context, '#8ea1cd', 48, 236, 480, 2, 13)
      fill(context, BRIGHT, 48, 304, 190, 54, 8)
      fill(context, PALE, 84, 324, 118, 14, 7)
      photo(context, 680, 0, w - 680, h)
    }),
    ...[0, 1, 2].map(i =>
      piece([-4.1 + i * 4.1, 3.35], [3.8, 2.7], 3.3 + i * 0.5, (context, w) => {
        fill(context, i === 1 ? BRIGHT : PANEL, 0, 0, w, 270)
        context.fillStyle = context.strokeStyle = PALE
        context.lineWidth = 9
        // A chart, a tick, and a speech bubble.
        if (i === 0)
          [34, 58, 44, 76].forEach((tall, bar) =>
            context.fillRect(34 + bar * 24, 112 - tall, 15, tall)
          )
        else if (i === 1) {
          context.beginPath()
          context.arc(74, 74, 36, 0, Math.PI * 2)
          context.moveTo(58, 76)
          context.lineTo(70, 88)
          context.lineTo(92, 62)
          context.stroke()
        } else {
          fill(context, PALE, 34, 38, 92, 60, 14)
          context.beginPath()
          context.moveTo(56, 90)
          context.lineTo(56, 120)
          context.lineTo(86, 92)
          context.fill()
        }
        fill(context, PALE, 34, 146, 190, 18, 9)
        lines(context, i === 1 ? '#b9d0ff' : QUIET, 34, 184, 300, 3, 11)
      })
    ),
  ]

  const cursor = createPart()
    .add(
      kit.white,
      new THREE.ExtrudeGeometry(
        new THREE.Shape(
          [
            [0, 0],
            [0, -2.1],
            [0.5, -1.65],
            [0.85, -2.45],
            [1.2, -2.3],
            [0.86, -1.52],
            [1.5, -1.48],
          ].map(([x, y]) => new THREE.Vector2(x, y))
        ),
        { depth: 0.16, bevelSize: 0.05, bevelThickness: 0.05 }
      )
    )
    .build()
  root.add(back, cursor)

  let apart = 0
  const place = (sway: number) => {
    for (const { group, out } of pieces)
      group.position.z = 0.34 + out * apart * (1 + sway * 0.06)
    cursor.position.z = 0.8 + 3.4 * apart
  }
  return {
    root,
    height: 11.4,
    mold: [8, 5],
    pose(t) {
      root.position.y = -12 * (1 - during(t, 0, 0.72))
      apart = during(t, 0.5, 1)
      cursor.position.set(-2.6 - 3 * (1 - apart), 6.1 - 2 * (1 - apart), 0)
      place(0)
    },
    live: time => place(Math.sin(time * 0.8)),
  }
}
