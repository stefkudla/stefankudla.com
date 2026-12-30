import * as THREE from 'three'
import {
  createPart,
  roundedPlane,
  roundedSlab,
  type Kit,
  type Model,
} from './kit'
import { BRIGHT, fill, NIGHT, PALE, PANEL, QUIET, words } from './screens'

/** Digital payments: money going from a phone to a slot machine and a table. */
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
    fill(context, BRIGHT, 40, 540, 480, 104, 24)
    context.textAlign = 'center'
    words(context, kit.sans, 'Send to game', '#fff', 280, 606, 42, 700)
    context.textAlign = 'left'
    // Where it can go: a machine, a table, and back again.
    ;['Slot machine', 'Table game', 'Cash out'].forEach((label, i) => {
      const y = 686 + i * 146
      fill(context, i ? PANEL : '#1c3a94', 40, y, 480, 122, 22)
      fill(context, i ? '#20336f' : BRIGHT, 64, y + 28, 66, 66, 18)
      context.strokeStyle = context.fillStyle = PALE
      context.lineWidth = 6
      if (i === 0) words(context, kit.sans, '7', PALE, 83, y + 77, 46, 800)
      else {
        context.beginPath()
        if (i === 1) context.arc(97, y + 61, 18, 0, Math.PI * 2)
        else {
          context.moveTo(97, y + 44)
          context.lineTo(97, y + 78)
          context.moveTo(83, y + 65)
          context.lineTo(97, y + 79)
          context.lineTo(111, y + 65)
        }
        context.stroke()
      }
      words(context, kit.sans, label, PALE, 158, y + 57, 32, 700)
      fill(context, QUIET, 158, y + 76, 170, 12, 6)
    })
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

  // The slot machine.
  const reels = kit.drawn(900, 720, true, context => {
    fill(context, NIGHT, 0, 0, 900, 720)
    const glow = context.createLinearGradient(0, 0, 0, 130)
    glow.addColorStop(0, '#2f7bff')
    glow.addColorStop(1, '#1244c4')
    context.fillStyle = glow
    context.fillRect(0, 0, 900, 120)
    context.textAlign = 'center'
    context.textBaseline = 'middle'
    words(context, kit.sans, 'Jackpot', '#fff', 450, 64, 62, 800)
    const symbols = ['7', '◆', '7', '★', '7', '●', '◆', '7', '★']
    for (let reel = 0; reel < 3; reel++) {
      const x = 40 + reel * 280
      const paper = context.createLinearGradient(0, 150, 0, 590)
      paper.addColorStop(0, '#7e93c9')
      paper.addColorStop(0.5, '#ffffff')
      paper.addColorStop(1, '#7e93c9')
      context.fillStyle = paper
      context.beginPath()
      context.roundRect(x, 150, 260, 440, 16)
      context.fill()
      context.save()
      context.clip()
      for (let row = -1; row < 2; row++) {
        const symbol = row ? symbols[(reel * 3 + row + 10) % 9] : '7'
        const tint = symbol === '7' ? '#1257f0' : '#0b1f5e'
        words(
          context,
          kit.sans,
          symbol,
          tint,
          x + 130,
          378 + row * 172,
          168,
          800
        )
      }
      context.restore()
    }
    fill(context, '#5b9bff', 24, 366, 852, 7)
    fill(context, PANEL, 40, 618, 400, 72, 14)
    fill(context, BRIGHT, 460, 618, 400, 72, 14)
    words(context, kit.sans, 'Credits', PALE, 240, 656, 36, 700)
    words(context, kit.sans, 'Money in', '#fff', 660, 656, 36, 700)
  })
  const topper = kit.drawn(900, 330, true, context => {
    const sky = context.createLinearGradient(0, 0, 900, 330)
    sky.addColorStop(0, '#0d3cb8')
    sky.addColorStop(1, '#3f8bff')
    context.fillStyle = sky
    context.fillRect(0, 0, 900, 330)
    context.textAlign = 'center'
    context.textBaseline = 'middle'
    words(context, kit.sans, '777', '#fff', 450, 176, 250, 800)
  })
  const cabinet = createPart()
    .slab(
      kit.navy,
      [
        [2, 0],
        [2, 4],
        [3.1, 4.5],
        [3.1, 5],
        [1.7, 5.5],
        [0.9, 9.7],
        [1.5, 10],
        [1.3, 12.6],
        [-2.2, 12.6],
        [-2.2, 0],
      ],
      6.2,
      0.18
    )
    .box(kit.dark, [6.6, 0.4, 4.9], { at: [0, 0, 0] }, 0.1)
    .box(kit.black, [5.2, 2.9, 0.1], { at: [0, 0.85, 2] }, 0.04)
    .box(kit.steel, [5.4, 0.12, 0.16], { at: [0, 3.78, 2.02] })
    .box(kit.steel, [5.4, 0.12, 0.16], { at: [0, 0.76, 2.02] })
    .add(topper, new THREE.PlaneGeometry(5.5, 2.05), {
      at: [0, 11.35, 1.42],
      turn: [-0.077, 0, 0],
    })
    .rod(kit.steel, 0.34, 0.3, { at: [0, 12.75, -0.4] })
    .rod(kit.lit, 0.3, 0.7, { at: [0, 13.2, -0.4] })
    // The lever, for the look of it.
    .rod(kit.steel, 0.42, 0.5, {
      at: [3.3, 5.6, 0],
      turn: [0, 0, Math.PI / 2],
    })
    .rod(kit.chrome, 0.13, 3.2, { at: [3.6, 7.1, 0.3], turn: [0.2, 0, 0] })
    .add(kit.white, new THREE.SphereGeometry(0.46, 24, 16), {
      at: [3.6, 8.8, 0.65],
    })
  for (const x of [-2.95, 2.95])
    cabinet
      .box(kit.lit, [0.1, 3.9, 0.1], {
        at: [x, 7.58 - 1.95, 1.42],
        turn: [-0.188, 0, 0],
      })
      .box(kit.lit, [0.1, 2.9, 0.1], { at: [x, 0.85, 2.02] })
  const belly = kit.drawn(700, 380, true, context => {
    fill(context, '#0a1c55', 0, 0, 700, 380)
    ;[0, 1, 2, 3].forEach(i =>
      fill(
        context,
        ['#123a9e', '#1a54d8', '#3f82ff', '#bcd3ff'][i],
        130 + i * 55,
        60 + i * 33,
        440 - i * 110,
        260 - i * 66,
        20
      )
    )
  })
  cabinet.add(belly, new THREE.PlaneGeometry(4.9, 2.65), {
    at: [0, 2.3, 2.07],
  })
  const face = createPart()
    .add(kit.black, roundedSlab(5.7, 4.25, 0.14, 0.2, 0.04))
    .add(reels, roundedPlane(5.35, 3.95, 0.12), { at: [0, 0, 0.08] })
    .build()
  face.position.set(0, 7.6, 1.42)
  face.rotation.x = -0.188
  // The buttons lie along the sloping deck.
  const deck = createPart()
  for (let i = 0; i < 4; i++)
    deck.box(
      i % 2 ? kit.white : kit.blue,
      [0.72, 0.2, 0.6],
      { at: [-2.3 + i * 0.95, 0, 0] },
      0.08
    )
  deck
    .rod(kit.steel, 0.62, 0.16, { at: [2.05, 0.06, 0] })
    .rod(kit.lit, 0.5, 0.26, { at: [2.05, 0.1, 0] })
  const buttons = deck.build()
  buttons.position.set(0, 5.28, 2.45)
  buttons.rotation.x = 0.343
  const machine = new THREE.Group()
  machine.add(cabinet.build(), face, buttons)
  machine.position.set(5, 0, -2)
  machine.rotation.y = -0.34

  // The table: half round, the players' side toward us.
  const RIM = 4.4
  const TOP = 2.3
  const felt = kit.drawn(1000, 1000, false, context => {
    fill(context, '#1550dc', 0, 0, 1000, 1000)
    context.strokeStyle = '#cfe0ff'
    context.lineWidth = 7
    for (const radius of [215, 250]) {
      context.beginPath()
      context.arc(500, 500, radius, 0, Math.PI)
      context.stroke()
    }
    for (let i = 0; i < 5; i++) {
      const turn = ((i + 0.5) / 5) * Math.PI
      context.beginPath()
      context.arc(
        500 + Math.cos(turn) * 350,
        500 + Math.sin(turn) * 350,
        50,
        0,
        Math.PI * 2
      )
      context.stroke()
    }
  })
  const half = (radius: number, height: number) =>
    new THREE.CylinderGeometry(
      radius,
      radius,
      height,
      48,
      1,
      false,
      -Math.PI / 2,
      Math.PI
    )
  const game = createPart()
    .add(kit.navy, half(RIM, 0.6), { at: [0, TOP - 0.32, 0] })
    .box(kit.navy, [RIM * 2, 0.6, 0.2], { at: [0, TOP - 0.62, -0.05] })
    .add(felt, new THREE.CircleGeometry(RIM - 0.2, 48, Math.PI, Math.PI), {
      at: [0, TOP, 0],
      turn: [-Math.PI / 2, 0, 0],
    })
    .ring(
      kit.black,
      RIM - 0.05,
      0.27,
      { at: [0, TOP, 0], turn: [Math.PI / 2, 0, 0] },
      Math.PI
    )
    .ring(
      kit.lit,
      RIM + 0.02,
      0.04,
      { at: [0, TOP - 0.5, 0], turn: [Math.PI / 2, 0, 0] },
      Math.PI
    )
    .rod(kit.steel, [0.7, 1], TOP - 0.6, { at: [0, (TOP - 0.6) / 2, 1.5] })
    .rod(kit.dark, [1.9, 2.1], 0.24, { at: [0, 0.12, 1.5] })
    // The box the cards are dealt from.
    .box(
      kit.black,
      [1.2, 0.7, 1],
      { at: [-3.1, TOP, 0.5], turn: [0, 0.3, 0] },
      0.12
    )
  const cards = (
    [
      ['A', -0.2, 0.75, 0.12],
      ['K', 0.5, 0.8, -0.1],
      ['10', 2.35, 2.35, -0.5],
    ] as const
  ).map(([label, x, z, turn], i) => {
    const print = kit.drawn(200, 280, false, context => {
      fill(context, '#f4f7ff', 0, 0, 200, 280)
      context.textAlign = 'center'
      context.textBaseline = 'middle'
      words(context, kit.sans, label, '#1257f0', 100, 145, 130, 800)
    })
    const card = createPart()
      .add(print, roundedPlane(0.95, 1.33, 0.1), {
        turn: [-Math.PI / 2, 0, 0],
      })
      .build()
    card.position.set(x, TOP + 0.03 + i * 0.012, z)
    card.rotation.y = turn
    return card
  })
  const table = new THREE.Group()
  table.add(game.build(), ...cards)
  table.position.set(-1.5, 0, 2.5)
  table.rotation.y = -0.16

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
  const piles = [
    [-1.15, 2.95, 5, 0],
    [-2.6, 2.1, 3, 1],
    [1.1, 2.95, 2, 2],
    [1.7, 0.6, 6, 0],
    [2.6, 0.55, 4, 2],
    [3.4, 0.6, 5, 1],
  ]
  for (const [x, z, count, kind] of piles)
    for (let i = 0; i < count; i++) {
      const one = kinds[(kind + (i % 4 === 3 ? 1 : 0)) % 3].clone()
      one.scale.setScalar(0.36)
      one.position.set(x, TOP + i * 0.126, z)
      one.rotation.y = i * 0.7
      table.add(one)
    }

  phone.position.set(-6.6, 5.9, -1.4)
  root.add(phone, machine, table)

  // The money, on its way to each.
  const routes = [
    [new THREE.Vector3(-4, 8.4, -0.4), new THREE.Vector3(3.4, 9.6, 0.4)],
    [new THREE.Vector3(-4, 5, 0), new THREE.Vector3(-1, TOP + 0.8, 4)],
  ].map(([from, to], i) => {
    const middle = from.clone().lerp(to, 0.5)
    middle.y += i ? 1.8 : 3
    return new THREE.QuadraticBezierCurve3(from, middle, to)
  })
  const coin = createPart()
    .rod(kit.lit, 0.4, 0.14, { turn: [Math.PI / 2, 0, 0] })
    .ring(kit.white, 0.4, 0.05)
    .build()
  const coins = routes.flatMap((route, i) =>
    Array.from({ length: i ? 3 : 5 }, (_, n, count = i ? 3 : 5) => {
      const one = coin.clone()
      root.add(one)
      return { one, route, start: n / count }
    })
  )
  const send = (time: number) => {
    for (const { one, route, start } of coins) {
      const along = (time * 0.16 + start) % 1
      route.getPoint(along, one.position)
      one.rotation.y = 0.3 + Math.sin(along * Math.PI * 2) * 0.6
      one.scale.setScalar(
        Math.max(0.001, Math.min(1, Math.sin(along * Math.PI) * 3))
      )
    }
  }
  send(0)

  return {
    root,
    plot: [10.2, 7],
    live: send,
  }
}
