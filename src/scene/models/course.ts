import * as THREE from 'three'
import {
  createPart,
  during,
  roundedPlane,
  roundedSlab,
  type Kit,
  type Model,
} from './kit'
import { BRIGHT, fill, lines, NIGHT, PALE, PANEL, play, QUIET } from './screens'

/** Learning online: a lesson on a tablet, textbooks and a graduation cap. */
export const createCourse = (kit: Kit): Model => {
  const root = new THREE.Group()

  const covers = [kit.navy, kit.white, kit.blue, kit.slate]
  const sizes = [
    [8.2, 1.3, 6],
    [7.4, 0.9, 5.4],
    [7.8, 1.2, 5.6],
    [6.8, 0.9, 5],
  ]
  const turns = [0.08, -0.1, 0.16, -0.02]
  const books = sizes.map(([w, h, d], i) => {
    const cover = covers[i]
    const page = cover === kit.white ? kit.steel : kit.white
    const book = createPart()
      .box(cover, [w, 0.13, d], {}, 0.05)
      .box(cover, [w, 0.13, d], { at: [0, h - 0.13, 0] }, 0.05)
      .box(cover, [w, h, 0.16], { at: [0, 0, d / 2 - 0.08] }, 0.07)
      .box(page, [w - 0.4, h - 0.24, d - 0.35], { at: [0, 0.12, -0.02] }, 0.02)
    const band = cover === kit.white ? kit.blue : kit.steel
    for (const x of [-w / 2 + 0.9, -w / 2 + 1.2, w / 2 - 1])
      book.box(band, [0.13, h - 0.06, 0.04], { at: [x, 0.03, d / 2 + 0.01] })
    book.box(band, [w * 0.36, h * 0.24, 0.04], {
      at: [0.1, h * 0.38, d / 2 + 0.01],
    })
    const group = book.build()
    group.rotation.y = turns[i]
    root.add(group)
    return group
  })
  const stack = new THREE.Group()
  stack.add(...books)
  stack.position.set(-4.2, 0, -1.6)

  const cap = createPart()
    .spun(kit.navy, [
      [2.02, 0],
      [2.1, 0.1],
      [1.9, 1.3],
      [0, 1.3],
    ])
    .box(
      kit.navy,
      [5.6, 0.17, 5.6],
      { at: [0, 1.3, 0], turn: [0, Math.PI / 4, 0] },
      0.06
    )
    .rod(kit.blue, 0.26, 0.16, { at: [0, 1.54, 0] })
    .wire(kit.lit, 0.055, [
      [0, 1.56, 0],
      [1.4, 1.52, 1.2],
      [2.5, 1.5, 2.05],
      [2.75, 1.2, 2.25],
      [2.78, 0.2, 2.28],
    ])
    .rod(kit.blue, 0.15, 0.3, { at: [2.78, 0.1, 2.28] })
    .rod(kit.lit, [0.13, 0.24], 0.9, { at: [2.78, -0.45, 2.28] }, 12)
    .build()
  cap.rotation.set(0.05, 0.1, -0.07)
  stack.add(cap)

  const lesson = kit.drawn(1200, 800, true, context => {
    fill(context, NIGHT, 0, 0, 1200, 800)
    fill(context, PANEL, 0, 0, 1200, 76)
    fill(context, PALE, 36, 26, 150, 24, 12)
    fill(context, QUIET, 900, 30, 110, 16, 8)
    fill(context, BRIGHT, 1050, 20, 116, 36, 18)
    play(context, 0, 0, 0)
    fill(context, '#1748bd', 36, 112, 770, 434, 14)
    fill(context, '#2464ec', 36, 330, 770, 216, 14)
    play(context, 421, 312, 66)
    fill(context, '#0a1c55', 66, 508, 710, 12, 6)
    fill(context, PALE, 66, 508, 300, 12, 6)
    fill(context, PALE, 36, 584, 430, 30, 15)
    lines(context, QUIET, 36, 642, 740, 4, 13)
    // The lessons, with the finished ones ticked.
    for (let i = 0; i < 6; i++) {
      const y = 112 + i * 110
      fill(context, i === 3 ? BRIGHT : PANEL, 842, y, 322, 92, 12)
      context.strokeStyle = i === 3 ? '#fff' : i < 3 ? '#7ba6ff' : QUIET
      context.lineWidth = 5
      context.beginPath()
      context.arc(886, y + 46, 20, 0, Math.PI * 2)
      context.stroke()
      if (i < 3) {
        context.beginPath()
        context.moveTo(877, y + 47)
        context.lineTo(884, y + 54)
        context.lineTo(896, y + 38)
        context.stroke()
      }
      fill(context, i > 3 ? QUIET : PALE, 928, y + 26, 190, 15, 7)
      fill(context, i === 3 ? '#b9d0ff' : QUIET, 928, y + 54, 110, 11, 5)
    }
  })
  const tablet = createPart()
    .add(kit.steel, roundedSlab(11.6, 8, 0.36, 0.6, 0.1))
    .add(kit.black, roundedPlane(11.4, 7.8, 0.52), { at: [0, 0, 0.185] })
    .add(lesson, roundedPlane(10.7, 7.13, 0.16), { at: [0, 0, 0.195] })
    .build()
  const easel = createPart()
    .box(kit.steel, [5, 0.24, 4.6], { at: [0, 0, -1] }, 0.1)
    .box(kit.steel, [1.2, 5.4, 0.28], {
      at: [0, 0.1, -1.5],
      turn: [-0.24, 0, 0],
    })
    .box(kit.steel, [5, 0.24, 0.9], { at: [0, 0.75, 0.42] }, 0.08)
    .box(kit.steel, [1.2, 0.9, 0.3], { at: [0, 0.1, 0.2] }, 0.08)
    .build()
  tablet.position.set(0, 4.9, -0.45)
  tablet.rotation.x = -0.24
  const reader = new THREE.Group()
  reader.add(easel, tablet)
  reader.position.set(3.8, 0, 2.2)
  reader.rotation.y = -0.2

  const pen = createPart()
    .rod(kit.blue, 0.2, 5, {}, 6)
    .rod(kit.steel, 0.21, 0.4, { at: [0, 2.6, 0] }, 6)
    .rod(kit.white, [0.2, 0.05], 0.75, { at: [0, -2.86, 0] }, 6)
    .rod(kit.black, [0.05, 0.01], 0.2, { at: [0, -3.32, 0] }, 6)
    .build()
  pen.rotation.set(0, 0.35, Math.PI / 2)
  pen.position.set(-3.6, 0.2, 4.6)

  root.add(stack, reader, pen)
  return {
    root,
    height: 9.5,
    mold: [10, 6],
    pose(t) {
      let foot = 0
      books.forEach((book, i) => {
        const up = during(t, i * 0.05, 0.5 + i * 0.08)
        book.position.y = foot - 7 * (1 - up)
        book.rotation.y = turns[i] - (1 - up) * 0.5
        foot += sizes[i][1]
      })
      cap.position.y = foot - 8 * (1 - during(t, 0.2, 0.78))
      cap.rotation.y = 0.1 + 1.6 * (1 - during(t, 0.3, 1))
      reader.position.y = -10.5 * (1 - during(t, 0.12, 0.85))
      pen.position.y = 0.2 - 1.5 * (1 - during(t, 0.6, 1))
    },
  }
}
