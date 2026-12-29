import * as THREE from 'three'
import {
  createPart,
  drawMark,
  during,
  type Kit,
  type Model,
  type Vec,
} from './kit'

const ROWS = ['1234567890-', 'QWERTYUIOP', 'ASDFGHJKL;', 'ZXCVBNM,.?']
const PLATEN: Vec = [0, 5.35, -2.7]
const ROLL = 0.78 // the platen's radius
const PAPER = 8.4

const TYPED = [
  'Reduce redundancy in your code by',
  'coding your design system with',
  'Tailwind CSS.',
  '',
  'As I’m primarily using Tailwind in my',
  'React projects, I couldn’t tell you a',
  'better recipe for building a UI',
]

/** A sheet that comes over the back of the platen and leans away. */
const sheet = (length: number) => {
  const geometry = new THREE.PlaneGeometry(PAPER, length, 1, 60)
  const position = geometry.getAttribute('position')
  const around = 2.2 // how much of the sheet still hugs the platen, in radians
  const radius = ROLL + 0.03
  for (let i = 0; i < position.count; i++) {
    const along = position.getY(i) + length / 2
    const angle = along / radius
    if (angle < around) {
      const a = -0.6 + angle
      position.setY(i, Math.sin(a) * radius)
      position.setZ(i, Math.cos(a) * radius)
    } else {
      const a = -0.6 + around
      const rest = along - around * radius
      // Off the platen it runs straight, with the least curl backwards.
      position.setY(i, Math.sin(a) * radius + rest * 0.95)
      position.setZ(
        i,
        Math.cos(a) * radius - rest * Math.sin(a) * 0.32 - rest * rest * 0.012
      )
    }
  }
  geometry.computeVertexNormals()
  return geometry
}

/** For Posts: a typewriter, with a post on its way out of it. */
export const createTypewriter = (kit: Kit): Model => {
  const root = new THREE.Group()

  const body = createPart()
    .box(kit.dark, [13, 0.5, 12], { at: [0, 0.2, 0.2] }, 0.2)
    // The shell, from the side: a low front, a step up, a rounded back.
    .slab(
      kit.blue,
      [
        [5.9, 0.6],
        [5.9, 1.05],
        [5.5, 1.3],
        [1.7, 2.35],
        [1.5, 3.6],
        [1.15, 4.1],
        [0.5, 4.35],
        [-1.3, 4.35],
        [-1.6, 4.1],
        [-1.7, 3.7],
        [-3.9, 3.7],
        [-4.8, 3.3],
        [-5.3, 2.4],
        [-5.4, 0.6],
      ],
      12.4,
      0.3
    )
    .slab(
      kit.navy,
      [
        [5.62, 1.2],
        [1.66, 2.3],
        [1.7, 2.52],
        [5.55, 1.45],
      ],
      10.6,
      0.05
    )
    .box(kit.chrome, [12.44, 0.1, 0.1], { at: [0, 0.92, 5.93] }, 0.04)
  for (const side of [-1, 1]) {
    body.rod(kit.rubber, 0.5, 0.35, { at: [side * 5.4, 0.12, 5] })
    body.rod(kit.rubber, 0.5, 0.35, { at: [side * 5.4, 0.12, -4.6] })
    // The ribbon spools, under their caps.
    body.rod(kit.black, 1.42, 0.12, { at: [side * 4.2, 4.38, -0.35] }, 48)
    body.rod(kit.dark, 1.22, 0.34, { at: [side * 4.2, 4.56, -0.35] }, 48)
    body.rod(kit.chrome, 1.3, 0.07, { at: [side * 4.2, 4.76, -0.35] }, 48)
    body.rod(kit.dark, 0.9, 0.03, { at: [side * 4.2, 4.81, -0.35] }, 48)
    body.rod(kit.chrome, 0.24, 0.3, { at: [side * 4.2, 4.86, -0.35] })
    for (let i = 0; i < 3; i++) {
      const a = (i * Math.PI * 2) / 3
      body.box(kit.chrome, [0.12, 0.06, 0.75], {
        at: [side * 4.2 + Math.sin(a) * 0.5, 4.8, -0.35 + Math.cos(a) * 0.5],
        turn: [0, a, 0],
      })
    }
    // The ribbon on its way to the middle.
    body.box(kit.black, [3, 0.34, 0.04], {
      at: [side * 1.95, 4.75, -1.42],
      turn: [0, side * -0.3, 0],
    })
  }
  // The type bars, fanned out in their basket.
  body.add(
    kit.black,
    new THREE.CylinderGeometry(
      2.35,
      1.7,
      0.5,
      48,
      1,
      false,
      -Math.PI / 2,
      Math.PI
    ),
    { at: [0, 4.17, -1.25] }
  )
  body.ring(
    kit.chrome,
    2.38,
    0.06,
    { at: [0, 4.42, -1.25], turn: [Math.PI / 2, 0, 0] },
    Math.PI
  )
  for (let i = 0; i < 29; i++) {
    const a = ((i - 14) / 14) * 1.36
    body.box(
      kit.steel,
      [0.055, 0.05, 1.45],
      {
        at: [Math.sin(a) * 1.35, 4.44, -1.25 + Math.cos(a) * 1.35],
        turn: [0.1, a, 0],
      },
      0.015
    )
    body.box(
      kit.chrome,
      [0.12, 0.12, 0.22],
      {
        at: [Math.sin(a) * 0.62, 4.46, -1.25 + Math.cos(a) * 0.62],
        turn: [0, a, 0],
      },
      0.03
    )
  }
  const badge = kit.drawn(512, 128, false, context => {
    context.fillStyle = '#0a1330'
    context.fillRect(0, 0, 512, 128)
    drawMark(context, 190, 14, 100, ['#ffffff', '#7ba6ff'])
  })
  body.add(badge, new THREE.PlaneGeometry(2.6, 0.65), {
    at: [0, 3.3, 1.63],
    turn: [-0.16, 0, 0],
  })
  body.box(
    kit.chrome,
    [2.8, 0.85, 0.08],
    { at: [0, 2.88, 1.56], turn: [-0.16, 0, 0] },
    0.03
  )

  // The keys, each with its letter under glass.
  const letters = kit.drawn(1024, 1024, false, context => {
    context.fillStyle = '#0a0f1d'
    context.fillRect(0, 0, 1024, 1024)
    context.fillStyle = '#ffffff'
    context.font = `600 92px ${kit.sans}`
    context.textAlign = 'center'
    context.textBaseline = 'middle'
    ROWS.flatMap(row => [...row]).forEach((letter, i) =>
      context.fillText(letter, (i % 7) * 146 + 73, Math.floor(i / 7) * 146 + 78)
    )
  })
  const keys = createPart()
  let index = 0
  ROWS.forEach((row, r) => {
    const z = 2.25 + r * 0.98
    const y = 2.68 - r * 0.27
    ;[...row].forEach((_, c) => {
      const x = (c - (row.length - 1) / 2) * 1.0 + (r % 2 ? 0.12 : -0.12)
      keys.rod(kit.steel, 0.07, 0.9, { at: [x, y - 0.45, z] }, 8)
      keys.rod(kit.black, 0.4, 0.16, { at: [x, y, z] }, 28)
      keys.ring(kit.chrome, 0.4, 0.05, {
        at: [x, y + 0.08, z],
        turn: [Math.PI / 2, 0, 0],
      })
      const face = new THREE.CircleGeometry(0.37, 24)
      const uv = face.getAttribute('uv')
      for (let i = 0; i < uv.count; i++)
        uv.setXY(
          i,
          ((index % 7) + 0.1 + uv.getX(i) * 0.8) * (146 / 1024),
          1 - (Math.floor(index / 7) + 0.9 - uv.getY(i) * 0.8) * (146 / 1024)
        )
      keys.add(letters, face, {
        at: [x, y + 0.1, z],
        turn: [-Math.PI / 2 + 0.12, 0, 0],
      })
      index++
    })
  })
  keys.box(kit.black, [6.4, 0.2, 0.55], { at: [0, 1.62, 5.95] }, 0.09)
  keys.rod(kit.steel, 0.07, 0.8, { at: [-2.4, 1.3, 5.9] }, 8)
  keys.rod(kit.steel, 0.07, 0.8, { at: [2.4, 1.3, 5.9] }, 8)

  const [, py, pz] = PLATEN
  const lying: Vec = [0, 0, Math.PI / 2]
  const carriage = createPart()
    .rod(kit.black, ROLL, 11.2, { at: PLATEN, turn: lying }, 48)
    .box(kit.steel, [13.2, 0.34, 1.3], { at: [0, py - 1.55, pz - 0.2] }, 0.1)
    .box(kit.dark, [11.6, 0.7, 0.5], { at: [0, py - 1.2, pz - 0.95] }, 0.1)
    .box(kit.navy, [9.6, 1.7, 0.12], {
      at: [0, py - 0.1, pz - 1.55],
      turn: [-0.36, 0, 0],
    })
    // The bail that holds the paper down, on its two rollers.
    .rod(kit.chrome, 0.07, 10.6, { at: [0, py + 0.42, pz + 0.92], turn: lying })
  for (const side of [-1, 1]) {
    carriage
      .box(
        kit.navy,
        [0.42, 2.2, 2.3],
        { at: [side * 5.85, py - 1.35, pz - 0.1] },
        0.18
      )
      .rod(kit.chrome, 0.3, 0.7, { at: [side * 6.3, py, pz], turn: lying })
      .rod(kit.dark, 0.72, 0.62, { at: [side * 6.8, py, pz], turn: lying }, 40)
      .rod(
        kit.chrome,
        0.5,
        0.66,
        { at: [side * 6.82, py, pz], turn: lying },
        40
      )
      .rod(kit.rubber, 0.2, 0.7, {
        at: [side * 2.4, py + 0.42, pz + 0.92],
        turn: lying,
      })
      .box(
        kit.chrome,
        [0.1, 0.12, 1.2],
        { at: [side * 5.3, py + 0.3, pz + 0.4] },
        0.04
      )
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * Math.PI * 2
      carriage.box(
        kit.dark,
        [0.6, 0.09, 0.09],
        {
          at: [
            side * 6.8,
            py + Math.sin(a) * 0.73 - 0.045,
            pz + Math.cos(a) * 0.73,
          ],
          turn: [-a, 0, 0],
        },
        0.02
      )
    }
  }
  // The lever that sends it back for a new line.
  carriage
    .wire(kit.chrome, 0.11, [
      [-6, py + 0.5, pz + 0.6],
      [-6.9, py + 0.9, pz + 1.2],
      [-7.7, py + 1, pz + 2.3],
      [-8, py + 1, pz + 3.3],
    ])
    .add(kit.chrome, new THREE.SphereGeometry(0.2, 16, 12), {
      at: [-8, py + 1, pz + 3.35],
    })

  const LENGTH = 9
  const page = kit.drawn(1024, 1097, false, context => {
    context.fillStyle = '#f4f7ff'
    context.fillRect(0, 0, 1024, 1097)
    context.fillStyle = '#16203c'
    context.font = `700 58px ${kit.mono}`
    context.fillText('Coding Your Design System', 78, 130)
    context.font = `500 37px ${kit.mono}`
    TYPED.forEach((line, i) => context.fillText(line, 78, 226 + i * 62))
  })
  const paper = new THREE.Mesh(sheet(LENGTH), page)
  paper.castShadow = true
  // It only shows above the platen, so it seems to be fed through.
  const feed = new THREE.Group()
  feed.add(paper)
  feed.position.set(0, py, pz)

  const carriageGroup = new THREE.Group()
  carriageGroup.add(carriage.build(), feed)
  const bodyGroup = body.build()
  const keysGroup = keys.build()
  root.add(bodyGroup, keysGroup, carriageGroup)

  return {
    root,
    height: 12.5,
    mold: [7.5, 7],
    pose(t, detail) {
      root.position.y = -14 * (1 - during(t, 0, 0.62))
      keysGroup.position.y = -0.9 * (1 - during(t, 0.5, 0.8))
      // The carriage slides back as the paper comes up.
      carriageGroup.position.x = 2.6 * (1 - during(t, 0.5, 0.95)) - 0.9 * detail
      const out = 0.3 + 0.42 * during(t, 0.55, 1) + 0.28 * detail
      paper.scale.set(1, out, 1)
      paper.material.map!.repeat.set(1, out)
      paper.material.map!.offset.set(0, 1 - out)
    },
  }
}
