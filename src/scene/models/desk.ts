import * as THREE from 'three'
import {
  createPart,
  during,
  roundedPlane,
  roundedSlab,
  type Kit,
  type Model,
  type Vec,
} from './kit'

const TOP = 3.7 // how high the desk is

/** What's on the screen: the way this site stores a job. */
const CODE: [number, [string, string][]][] = [
  [
    0,
    [
      ['export const ', 'p'],
      ['WORK_HISTORY', 'y'],
      [' = [', 'w'],
    ],
  ],
  [1, [['{', 'w']]],
  [
    2,
    [
      ['start', 'b'],
      [': ', 'w'],
      ["'2026-10'", 'g'],
      [',', 'w'],
    ],
  ],
  [
    2,
    [
      ['company', 'b'],
      [': ', 'w'],
      ["'Well Coded Solutions'", 'g'],
      [',', 'w'],
    ],
  ],
  [
    2,
    [
      ['role', 'b'],
      [': ', 'w'],
      ["'Founder'", 'g'],
      [',', 'w'],
    ],
  ],
  [1, [['},', 'w']]],
  [1, [['{', 'w']]],
  [
    2,
    [
      ['start', 'b'],
      [': ', 'w'],
      ["'2024-09'", 'g'],
      [',', 'w'],
    ],
  ],
  [
    2,
    [
      ['company', 'b'],
      [': ', 'w'],
      ["'Euronet Worldwide'", 'g'],
      [',', 'w'],
    ],
  ],
  [
    2,
    [
      ['role', 'b'],
      [': ', 'w'],
      ["'Lead Full Stack Developer'", 'g'],
      [',', 'w'],
    ],
  ],
  [1, [['},', 'w']]],
]
const INKS: Record<string, string> = {
  p: '#d946ef',
  y: '#fcd34d',
  w: '#dbe4f8',
  b: '#7ba6ff',
  g: '#8be0c0',
}

/** For About: a desk for writing software and for recording. */
export const createDesk = (kit: Kit): Model => {
  const root = new THREE.Group()

  const table = createPart()
    .box(kit.slate, [20, 0.45, 8.6], { at: [0, TOP - 0.45, 0] }, 0.12)
    .box(kit.lit, [19.4, 0.06, 0.05], { at: [0, TOP - 0.32, 4.3] }, 0.02)
    .box(kit.black, [10.6, 0.05, 4], { at: [-0.4, TOP, 1.9] }, 0.02)
  for (const side of [-1, 1]) {
    table.box(kit.steel, [0.5, TOP - 0.5, 0.9], { at: [side * 8.6, 0, 0] }, 0.1)
    table.box(kit.steel, [0.6, 0.25, 7.4], { at: [side * 8.6, 0, 0] }, 0.1)
  }
  table.box(kit.steel, [17, 0.4, 0.3], { at: [0, TOP - 1.3, 0] }, 0.08)
  // Drawers, on the right.
  table.box(kit.slate, [3.4, 2.7, 6.6], { at: [6, TOP - 3.15, 0] }, 0.1)
  for (let i = 0; i < 3; i++) {
    table.box(
      kit.black,
      [3.1, 0.74, 0.1],
      { at: [6, TOP - 3 + i * 0.84, 3.3] },
      0.04
    )
    table.box(
      kit.chrome,
      [1, 0.08, 0.14],
      { at: [6, TOP - 2.62 + i * 0.84, 3.4] },
      0.03
    )
  }

  const code = kit.drawn(1280, 730, true, context => {
    context.fillStyle = '#0a0e1b'
    context.fillRect(0, 0, 1280, 730)
    context.fillStyle = '#131a2e'
    context.fillRect(0, 0, 1280, 62)
    context.fillRect(0, 0, 250, 730)
    context.fillStyle = '#1966ff'
    context.fillRect(250, 58, 260, 4)
    context.font = `500 25px ${kit.mono}`
    context.fillStyle = '#dbe4f8'
    context.fillText('profile.ts', 306, 40)
    const files = [
      'src',
      '  app',
      '  components',
      '  lib',
      '    career.ts',
      '    profile.ts',
      '  scene',
      '    card.ts',
      '    desk.ts',
    ]
    files.forEach((name, i) => {
      context.fillStyle = name.includes('profile') ? '#ffffff' : '#8392b3'
      context.font = `500 20px ${kit.mono}`
      context.fillText(name, 20, 112 + i * 42)
    })
    context.font = `500 32px ${kit.mono}`
    CODE.forEach(([indent, words], i) => {
      const y = 124 + i * 54
      context.fillStyle = '#4a5878'
      context.fillText(String(i + 1).padStart(2), 272, y)
      let x = 340 + indent * 38
      for (const [word, ink] of words) {
        context.fillStyle = INKS[ink]
        context.fillText(word, x, y)
        x += context.measureText(word).width
      }
    })
  })
  const monitor = createPart()
    .add(kit.dark, roundedSlab(10.4, 6.1, 0.4, 0.22), { at: [0, 5, 0] })
    .add(kit.black, roundedPlane(10.2, 5.9, 0.16), { at: [0, 5, 0.204] })
    .add(code, new THREE.PlaneGeometry(9.9, 5.64), { at: [0, 5, 0.212] })
    .box(kit.steel, [0.9, 3.4, 0.35], { at: [0, 0.2, -0.5] }, 0.1)
    .box(kit.steel, [3.6, 0.16, 2.3], { at: [0, 0, -0.35] }, 0.07)
    .build()
  monitor.position.set(-0.6, TOP, -2.1)

  /** A studio speaker, with its cones in blue. */
  const speaker = (x: number, turn: number) => {
    const facing: Vec = [Math.PI / 2, 0, 0]
    const part = createPart()
      .box(kit.rubber, [2.5, 0.3, 2.5], {}, 0.08)
      .box(kit.dark, [2.7, 4.3, 2.6], { at: [0, 0.3, 0] }, 0.16)
      .box(kit.black, [2.5, 4.1, 0.08], { at: [0, 0.4, 1.3] }, 0.03)
      .spun(
        kit.blue,
        [
          [0.28, -0.32],
          [0.55, -0.3],
          [0.88, -0.02],
          [0.98, 0.04],
        ],
        { at: [0, 1.65, 1.36], turn: facing }
      )
      .add(kit.navy, new THREE.SphereGeometry(0.32, 24, 16), {
        at: [0, 1.65, 1.1],
      })
      .ring(kit.rubber, 1.0, 0.09, { at: [0, 1.65, 1.38] })
      .ring(kit.chrome, 1.1, 0.045, { at: [0, 1.65, 1.36] })
      .spun(
        kit.steel,
        [
          [0.2, -0.12],
          [0.42, -0.08],
          [0.6, 0.03],
        ],
        { at: [0, 3.5, 1.36], turn: facing }
      )
      .add(kit.chrome, new THREE.SphereGeometry(0.2, 20, 14), {
        at: [0, 3.5, 1.3],
      })
      .ring(kit.dark, 0.62, 0.05, { at: [0, 3.5, 1.36] })
      .box(kit.lit, [0.12, 0.12, 0.04], { at: [0.95, 0.55, 1.33] }, 0.01)
    for (const cx of [-0.95, 0.95])
      for (const y of [0.62, 2.68])
        part.rod(
          kit.chrome,
          0.07,
          0.05,
          { at: [cx, y, 1.36], turn: facing },
          12
        )
    const group = part.build()
    group.position.set(x, TOP, -1.9)
    group.rotation.y = turn
    return group
  }
  const speakers = [speaker(-7.9, 0.22), speaker(6.7, -0.22)]

  const small = createPart()
    .box(kit.steel, [6.6, 0.22, 2.3], { at: [-1, 0.05, 2] }, 0.09)
    // The mouse, and a mug of coffee.
    .add(kit.white, new THREE.SphereGeometry(0.55, 28, 18), {
      at: [3.6, 0.16, 2.2],
      scale: [0.85, 0.62, 1.35],
    })
    .box(kit.dark, [0.09, 0.1, 0.3], { at: [3.6, 0.44, 1.85] }, 0.03)
    .spun(
      kit.white,
      [
        [0, 0.02],
        [0.58, 0.02],
        [0.66, 0.1],
        [0.68, 1.45],
        [0.62, 1.5],
        [0.56, 1.42],
        [0.55, 0.2],
        [0, 0.18],
      ],
      { at: [-7.2, 0, 2.3] }
    )
    .rod(kit.black, 0.57, 0.04, { at: [-7.2, 1.2, 2.3] }, 36)
    .ring(kit.white, 0.4, 0.09, { at: [-7.88, 0.78, 2.3] }, Math.PI * 2)
  for (let r = 0; r < 4; r++) {
    const count = r === 3 ? 8 : 14
    let x = -4.12
    for (let k = 0; k < count; k++) {
      const wide = r === 3 ? (k === 3 ? 2.4 : 0.545) : 0.445
      small.box(
        r === 1 && k === 13 ? kit.blue : kit.dark,
        [wide - 0.06, 0.2, 0.44],
        { at: [x + wide / 2, 0.24, 1.23 + r * 0.51] },
        0.06
      )
      x += wide
    }
  }
  const smallGroup = small.build()
  smallGroup.position.y = TOP

  // The microphone hangs from an arm clamped to the back of the desk.
  const upright = 4.7
  const reach = 4.6
  const armBase = createPart()
    .box(kit.black, [0.9, 1.1, 1], { at: [0, -0.7, 0] }, 0.1)
    .rod(kit.chrome, 0.22, 0.9, { at: [0, 0.7, 0] })
    .rod(kit.black, 0.4, 0.3, { at: [0, 0.4, 0] })
  const beam = (part: ReturnType<typeof createPart>, length: number) => {
    for (const x of [-0.17, 0.17])
      part.box(kit.dark, [0.13, length, 0.13], { at: [x, 0, 0] }, 0.04)
    for (let i = 0; i < 16; i++)
      part.ring(kit.chrome, 0.13, 0.03, {
        at: [0, length * 0.2 + i * 0.1, 0.16],
        turn: [Math.PI / 2, 0, 0],
      })
    part.rod(kit.chrome, 0.26, 0.55, {
      at: [0, length, 0],
      turn: [0, 0, Math.PI / 2],
    })
    part.rod(kit.chrome, 0.26, 0.55, { turn: [0, 0, Math.PI / 2] })
  }
  const lowerPart = createPart()
  beam(lowerPart, upright)
  const upperPart = createPart()
  beam(upperPart, reach)
  const lower = lowerPart.build()
  const upper = upperPart.build()
  const mic = createPart()
    .rod(kit.steel, 0.58, 1.6, { at: [0, 0.8, 0] }, 40)
    .rod(kit.chrome, 0.62, 0.12, { at: [0, 1.62, 0] }, 40)
    .rod(kit.black, 0.5, 1.2, { at: [0, 2.2, 0] }, 32)
    .add(
      kit.steel,
      new THREE.SphereGeometry(0.6, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2),
      { at: [0, 2.75, 0] }
    )
    .rod(
      kit.lit,
      0.1,
      0.05,
      { at: [0, 1, 0.58], turn: [Math.PI / 2, 0, 0] },
      16
    )
    // The shock mount, two rings and the bands between.
    .ring(kit.black, 1.05, 0.08, {
      at: [0, 0.35, 0],
      turn: [Math.PI / 2, 0, 0],
    })
    .ring(kit.black, 1.05, 0.08, {
      at: [0, 1.25, 0],
      turn: [Math.PI / 2, 0, 0],
    })
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2
    mic.rod(
      kit.rubber,
      0.035,
      0.7,
      {
        at: [Math.sin(a) * 0.82, i % 2 ? 0.35 : 1.25, Math.cos(a) * 0.82],
        turn: [Math.PI / 2, a, 0],
      },
      6
    )
    mic.rod(
      kit.black,
      0.04,
      0.9,
      { at: [Math.sin(a) * 1.05, 0.8, Math.cos(a) * 1.05] },
      6
    )
  }
  // The grille's wires.
  for (let i = 0; i < 9; i++)
    mic.ring(kit.chrome, 0.6, 0.022, {
      at: [0, 1.75 + i * 0.12, 0],
      turn: [Math.PI / 2, 0, 0],
    })
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2
    mic.rod(
      kit.chrome,
      0.02,
      1.1,
      { at: [Math.sin(a) * 0.6, 2.22, Math.cos(a) * 0.6] },
      5
    )
  }
  const micGroup = mic.build()
  micGroup.rotation.z = Math.PI
  const boom = new THREE.Group()
  boom.position.set(9.2, TOP, 1)
  boom.add(armBase.build(), lower)
  lower.position.y = 1
  lower.add(upper)
  upper.position.y = upright
  upper.add(micGroup)
  micGroup.position.y = reach

  root.add(table.build(), monitor, ...speakers, smallGroup, boom)
  return {
    root,
    height: 12.8,
    mold: [10.5, 5],
    pose(t) {
      root.position.y = -15 * (1 - during(t, 0, 0.6))
      // The things on it land a moment after it.
      monitor.position.y = TOP + 3.2 * (1 - during(t, 0.35, 0.72))
      speakers.forEach((group, i) => {
        group.position.y =
          TOP + 3.8 * (1 - during(t, 0.42 + i * 0.08, 0.8 + i * 0.05))
      })
      smallGroup.position.y = TOP + 2.4 * (1 - during(t, 0.5, 0.85))
      // The arm unfolds over the desk.
      const open = during(t, 0.5, 1)
      lower.rotation.z = 0.12 * open
      upper.rotation.z = 0.1 + 1.55 * open
      // However the arm bends, the microphone hangs straight down.
      micGroup.rotation.z = Math.PI - lower.rotation.z - upper.rotation.z
    },
  }
}
