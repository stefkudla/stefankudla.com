import * as THREE from 'three'
import {
  createPart,
  during,
  roundedPlane,
  roundedSlab,
  type Kit,
  type Model,
} from './kit'
import { BRIGHT, fill, NIGHT, PALE, PANEL, QUIET, words } from './screens'

/** Paying by phone on a casino floor: a wallet app, a card reader and chips. */
export const createPayments = (kit: Kit): Model => {
  const root = new THREE.Group()

  const wallet = kit.drawn(560, 1200, true, context => {
    fill(context, NIGHT, 0, 0, 560, 1200)
    words(context, kit.sans, 'Wallet', PALE, 44, 150, 54, 800)
    fill(context, PANEL, 456, 104, 60, 60, 30)
    const card = context.createLinearGradient(40, 200, 520, 520)
    card.addColorStop(0, '#4d8dff')
    card.addColorStop(1, '#1250e0')
    context.fillStyle = card
    context.beginPath()
    context.roundRect(40, 200, 480, 300, 28)
    context.fill()
    fill(context, PALE, 78, 296, 74, 56, 10)
    for (let i = 0; i < 4; i++)
      for (let dot = 0; dot < 4; dot++)
        fill(context, '#cfe0ff', 80 + i * 104 + dot * 20, 430, 11, 11, 6)
    // The mark for paying without touching.
    context.strokeStyle = PALE
    context.lineWidth = 9
    context.lineCap = 'round'
    for (let i = 0; i < 3; i++) {
      context.beginPath()
      context.arc(410, 270, 18 + i * 20, -0.75, 0.75)
      context.stroke()
    }
    ;['Add', 'Pay', 'Cash out'].forEach((label, i) => {
      const x = 40 + i * 166
      fill(context, i === 1 ? BRIGHT : PANEL, x, 540, 148, 120, 22)
      context.textAlign = 'center'
      words(context, kit.sans, label, PALE, x + 74, 611, 29, 700)
      context.textAlign = 'left'
    })
    for (let i = 0; i < 4; i++) {
      const y = 712 + i * 108
      fill(context, PANEL, 40, y, 72, 72, 20)
      fill(context, i % 2 ? '#7ba6ff' : BRIGHT, 62, y + 22, 28, 28, 14)
      fill(context, PALE, 136, y + 16, 180 - i * 18, 16, 8)
      fill(context, QUIET, 136, y + 46, 120, 12, 6)
      fill(context, PALE, 430, y + 28, 90, 16, 8)
    }
  })
  const phone = createPart()
    .add(kit.steel, roundedSlab(5.3, 11, 0.56, 0.85, 0.13))
    .add(kit.black, roundedPlane(5.08, 10.78, 0.76), { at: [0, 0, 0.285] })
    .add(wallet, roundedPlane(4.8, 10.3, 0.6), { at: [0, 0, 0.295] })
    .add(kit.black, roundedPlane(1.35, 0.36, 0.18), { at: [0, 4.72, 0.302] })
    .box(kit.steel, [0.1, 1.4, 0.22], { at: [2.66, 0.8, 0] }, 0.04)
    .box(kit.steel, [0.1, 0.9, 0.22], { at: [-2.66, 1.3, 0] }, 0.04)
    .build()
  phone.rotation.set(-0.1, 0.24, -0.1)

  const prompt = kit.drawn(480, 340, true, context => {
    fill(context, '#0d3cb8', 0, 0, 480, 340)
    context.strokeStyle = '#fff'
    context.lineWidth = 15
    context.lineCap = 'round'
    for (let i = 0; i < 4; i++) {
      context.beginPath()
      context.arc(186, 122, 14 + i * 27, -0.72, 0.72)
      context.stroke()
    }
    context.textAlign = 'center'
    words(context, kit.sans, 'Tap to pay', '#fff', 240, 292, 50, 700)
  })
  const LEAN = 0.62 // how far back the reader's face lies
  const body = createPart()
    .slab(
      kit.dark,
      [
        [4, 0],
        [4, 1],
        [-2.6, 5.7],
        [-3.4, 5.3],
        [-3.4, 0],
      ],
      5.4,
      0.3
    )
    .build()
  const face = createPart()
    .box(kit.black, [4.6, 2.9, 0.14], { at: [0, 1.0, 0] }, 0.05)
    .add(prompt, roundedPlane(4.2, 2.55, 0.12), { at: [0, 2.45, 0.15] })
  for (let row = 0; row < 4; row++)
    for (let key = 0; key < 3; key++)
      face.box(
        row === 3 && key === 2
          ? kit.blue
          : row === 3 && !key
          ? kit.slate
          : kit.white,
        [1.22, 0.56, 0.28],
        { at: [-1.5 + key * 1.5, 0.22 - row * 0.8, 0] },
        0.1
      )
  const pad = face.build()
  pad.position.set(0, 3.42, 1.02)
  pad.rotation.x = -(Math.PI / 2 - LEAN)
  const reader = new THREE.Group()
  reader.add(body, pad)
  reader.position.set(4.3, 0, 0.6)
  reader.rotation.y = -0.24

  // The signal between them.
  const waves = [0, 1, 2].map(() => {
    const wave = createPart()
      .ring(kit.lit, 1, 0.045, { turn: [0, 0, -0.8] }, 1.6)
      .build()
    wave.position.set(1.5, 8, 1.6)
    root.add(wave)
    return wave
  })

  const chip = (colour: THREE.Material, edge: THREE.Material) => {
    const part = createPart()
      .rod(colour, 1.25, 0.34, { at: [0, 0.17, 0] }, 48)
      .ring(edge, 0.86, 0.035, {
        at: [0, 0.34, 0],
        turn: [Math.PI / 2, 0, 0],
      })
      .rod(edge, 0.5, 0.36, { at: [0, 0.18, 0] }, 6)
    for (let i = 0; i < 8; i++) {
      const turn = (i / 8) * Math.PI * 2
      part.box(
        edge,
        [0.36, 0.345, 0.3],
        {
          at: [Math.sin(turn) * 1.125, 0, Math.cos(turn) * 1.125],
          turn: [0, turn, 0],
        },
        0.03
      )
    }
    return part.build()
  }
  const kinds = [
    chip(kit.blue, kit.white),
    chip(kit.white, kit.blue),
    chip(kit.navy, kit.white),
  ]
  const chips = (
    [
      [-7.2, 1.6, 7, 0],
      [-5.6, 4.3, 4, 1],
      [-8.3, 4.6, 2, 2],
      [-2.4, 5.2, 1, 0],
    ] as const
  ).flatMap(([x, z, count, kind], pile) =>
    Array.from({ length: count }, (_, i) => {
      const one = kinds[(kind + (i % 4 === 3 ? 1 : 0)) % 3].clone()
      one.position.set(
        x + Math.sin(i * 2.3) * 0.07,
        0,
        z + Math.cos(i * 3.1) * 0.07
      )
      one.rotation.y = i * 0.7
      root.add(one)
      return { one, y: i * 0.345, late: pile * 0.06 + i * 0.03 }
    })
  )

  root.add(phone, reader)
  let ready = 0
  const pulse = (time: number) =>
    waves.forEach((wave, i) => {
      const on = (time * 0.45 + i / 3) % 1
      wave.scale.setScalar(
        Math.max(0.001, ready * (0.5 + on * 1.5) * Math.min(1, (1 - on) * 5))
      )
    })
  return {
    root,
    height: 12,
    mold: [10.2, 7],
    pose(t) {
      phone.position.set(-2.4, 5.9 - 13 * (1 - during(t, 0, 0.7)), -0.6)
      reader.position.y = -7 * (1 - during(t, 0.18, 0.75))
      for (const { one, y, late } of chips)
        one.position.y = y - 4.5 * (1 - during(t, 0.25 + late, 0.6 + late))
      ready = during(t, 0.85, 1)
      pulse(0.2)
    },
    live: time => pulse(time + 0.45),
  }
}
