import * as THREE from 'three'
import {
  createPart,
  roundedPlane,
  roundedSlab,
  type Kit,
  type Model,
  type Vec,
} from './kit'

const TOP = 8.3 // how high the desk is, for one 21 wide

const SCREEN: [number, number] = [9.12, 5.13] // 16 by 9
const SCREEN_UP = 4.35 // its middle, above the desk
const MONITOR_X = 0.6
const MONITOR_Z = -2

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
    .box(kit.slate, [21, 0.42, 9.2], { at: [0, TOP - 0.42, 0] }, 0.1)
    .box(kit.lit, [20.4, 0.05, 0.05], { at: [0, TOP - 0.3, 4.6] }, 0.02)
    .box(kit.black, [8.6, 0.04, 3.4], { at: [3.2, TOP, 2.4] }, 0.015)
    .box(kit.steel, [15.6, 0.5, 0.3], { at: [0, TOP - 1.1, -1.2] }, 0.08)
  // Legs that go up and down, in two sections.
  for (const side of [-1, 1])
    table
      .box(kit.steel, [0.8, 0.32, 7.6], { at: [side * 8.2, 0, 0] }, 0.12)
      .box(kit.steel, [0.78, 4.4, 1.2], { at: [side * 8.2, 0.3, 0] }, 0.1)
      .box(kit.chrome, [0.6, TOP - 5, 1], { at: [side * 8.2, 4.6, 0] }, 0.08)
      .box(kit.steel, [0.9, 0.24, 6.6], { at: [side * 8.2, TOP - 0.66, 0] })
  // A set of drawers on wheels, under the right side.
  table.box(kit.slate, [3.9, 5.2, 5.6], { at: [5.2, 0.5, 0.4] }, 0.14)
  for (const x of [3.7, 6.7])
    for (const z of [-1.9, 2.7])
      table.rod(kit.black, 0.25, 0.24, {
        at: [x, 0.25, z],
        turn: [0, 0, Math.PI / 2],
      })
  for (const [y, tall] of [
    [0.75, 2.2],
    [3.1, 1.1],
    [4.35, 1.1],
  ])
    table
      .box(kit.dark, [3.6, tall, 0.12], { at: [5.2, y, 3.18] }, 0.05)
      .box(kit.chrome, [1.3, 0.09, 0.16], {
        at: [5.2, y + tall - 0.35, 3.27],
      })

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
  // The display: a thin slab of metal with an even black edge, held by one
  // folded sheet that runs down the back and out under it.
  const monitor = createPart()
    .add(kit.steel, roundedSlab(9.6, 5.62, 0.34, 0.2, 0.05), {
      at: [0, SCREEN_UP, 0],
    })
    .add(kit.black, roundedPlane(9.5, 5.52, 0.16), {
      at: [0, SCREEN_UP, 0.174],
    })
    .add(code, new THREE.PlaneGeometry(...SCREEN), {
      at: [0, SCREEN_UP, 0.182],
    })
    .rod(kit.dark, 0.05, 0.02, {
      at: [0, SCREEN_UP + 2.66, 0.18],
      turn: [Math.PI / 2, 0, 0],
    })
    .box(kit.steel, [3.1, 3.7, 0.16], {
      at: [0, 0.05, -1.05],
      turn: [0.18, 0, 0],
    })
    .box(kit.steel, [3.1, 0.14, 2.9], { at: [0, 0, -0.1] }, 0.05)
    .rod(kit.steel, 0.3, 2.5, {
      at: [0, 3.5, -0.55],
      turn: [0, 0, Math.PI / 2],
    })
    .build()
  monitor.position.set(MONITOR_X, TOP, MONITOR_Z)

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
    group.position.set(x, TOP, -2.2)
    group.scale.setScalar(0.94)
    group.rotation.y = turn
    return group
  }
  const speakers = [speaker(-6.8, 0.24), speaker(7.6, -0.24)]

  const small = createPart()
    .box(kit.steel, [5.1, 0.17, 1.9], { at: [2.1, 0.04, 2.5] }, 0.07)
    .add(kit.white, new THREE.SphereGeometry(0.42, 28, 18), {
      at: [6, 0.13, 2.6],
      scale: [0.85, 0.6, 1.4],
    })
    // Coffee.
    .spun(
      kit.white,
      [
        [0, 0.02],
        [0.42, 0.02],
        [0.48, 0.08],
        [0.5, 1.08],
        [0.45, 1.12],
        [0.41, 1.05],
        [0.4, 0.15],
        [0, 0.13],
      ],
      { at: [8.9, 0, 2.2] }
    )
    .rod(kit.black, 0.42, 0.03, { at: [8.9, 0.9, 2.2] }, 36)
    .ring(kit.white, 0.3, 0.07, { at: [8.38, 0.58, 2.2] })
    // The computer, beside the display.
    .box(kit.steel, [2.3, 1.05, 2.3], { at: [-4.5, 0.06, -2.5] }, 0.3)
    .box(kit.black, [0.34, 0.09, 0.03], { at: [-5, 0.36, -1.35] }, 0.01)
    .box(kit.black, [0.34, 0.09, 0.03], { at: [-4.45, 0.36, -1.35] }, 0.01)
    .rod(
      kit.lit,
      0.04,
      0.03,
      { at: [-3.75, 0.4, -1.35], turn: [Math.PI / 2, 0, 0] },
      12
    )
  for (let r = 0; r < 5; r++) {
    const count = r === 4 ? 8 : 14
    let x = -0.3
    for (let k = 0; k < count; k++) {
      const wide = r === 4 ? (k === 3 ? 1.9 : 0.414) : 0.343
      small.box(
        r === 2 && k === 13 ? kit.blue : kit.dark,
        [wide - 0.045, 0.14, 0.29],
        { at: [x + wide / 2, 0.19, 1.83 + r * 0.335] },
        0.04
      )
      x += wide
    }
  }
  const smallGroup = small.build()
  smallGroup.position.y = TOP

  // A MIDI keyboard: three octaves, pads, knobs and faders.
  const KEYS = 22
  const KEY = 0.31
  const wide = KEYS * KEY + 0.5
  const midiPart = createPart()
    .box(kit.dark, [wide, 0.5, 3.1], {}, 0.12)
    .box(kit.black, [wide - 0.3, 0.05, 1.7], { at: [0, 0.48, 0.6] }, 0.02)
    .box(kit.lit, [wide - 0.4, 0.04, 0.04], { at: [0, 0.5, -0.3] }, 0.01)
  for (let i = 0; i < KEYS; i++) {
    const x = (i - (KEYS - 1) / 2) * KEY
    midiPart.box(
      kit.white,
      [KEY - 0.025, 0.2, 1.6],
      { at: [x, 0.46, 0.66] },
      0.03
    )
    // Black keys come in twos and threes.
    if (i < KEYS - 1 && ![2, 6].includes(i % 7))
      midiPart.box(
        kit.black,
        [KEY * 0.56, 0.2, 1],
        { at: [x + KEY / 2, 0.6, 0.38] },
        0.04
      )
  }
  for (let i = 0; i < 8; i++) {
    midiPart.box(
      i === 2 || i === 5 ? kit.lit : kit.slate,
      [0.36, 0.1, 0.36],
      {
        at: [-2.9 + (i % 4) * 0.44, 0.48, -1.18 + Math.floor(i / 4) * 0.44],
      },
      0.04
    )
    midiPart
      .rod(kit.steel, 0.14, 0.22, { at: [-0.7 + i * 0.42, 0.58, -1.1] }, 20)
      .box(kit.black, [0.05, 0.03, 0.5], {
        at: [-0.7 + i * 0.42, 0.49, -0.62],
      })
      .box(kit.white, [0.2, 0.1, 0.12], {
        at: [-0.7 + i * 0.42, 0.5, -0.76 + ((i * 5) % 4) * 0.1],
      })
  }
  const midi = midiPart.build()
  midi.position.set(-5.5, TOP, 2.4)
  midi.rotation.y = 0.1

  // The microphone hangs from an arm clamped to the back of the desk.
  const upright = 4.4
  const reach = 3.4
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
  boom.position.set(9.8, TOP, -0.6)
  boom.add(armBase.build(), lower)
  lower.position.y = 1
  lower.add(upper)
  upper.position.y = upright
  upper.add(micGroup)
  micGroup.position.y = reach

  root.add(table.build(), monitor, ...speakers, smallGroup, midi, boom)
  lower.rotation.z = 0.12
  upper.rotation.z = 1.65
  // However the arm bends, the microphone hangs straight down.
  micGroup.scale.setScalar(0.72)
  micGroup.rotation.z = Math.PI - lower.rotation.z - upper.rotation.z
  return {
    root,
    plot: [11, 5.5],
    screen: {
      at: [MONITOR_X, TOP + SCREEN_UP, MONITOR_Z + 0.182],
      size: SCREEN,
    },
  }
}
