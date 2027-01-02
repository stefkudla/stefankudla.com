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

const SPACE = -1 // the long key at the front, where a key's number goes

// The paper, in the model's units, and the print on it, in its picture's pixels.
const SIDE = 1024
const UNIT = SIDE / PAPER
const PITCH = 43.2 // one letter's width
const COLUMNS = 20
const MARGIN = 80
const LINE = 0.74
const HEAD = 0.95 // down to the first line
const STRIKE = 0.72 // from the sheet's end up to where the letters land
const LONGEST = 8.4

const TYPED = [
  'Coding Your Design',
  'System',
  '',
  'Reduce redundancy in',
  'your code by coding',
  'your design system',
  'with Tailwind CSS.',
]

/** How much of the sheet is out when this line is being typed. */
const lengthAt = (line: number) => HEAD + line * LINE + STRIKE

/**
 * Shapes a sheet with this much of it fed through: around the platen, over the
 * back of it, and leaning away.
 */
const shape = (geometry: THREE.PlaneGeometry, length: number) => {
  const position = geometry.getAttribute('position')
  const uv = geometry.getAttribute('uv')
  const around = 2.2 // how much of the sheet still hugs the platen, in radians
  const radius = ROLL + 0.03
  const rows = position.count / 2
  for (let i = 0; i < position.count; i++) {
    const up = 1 - Math.floor(i / 2) / (rows - 1)
    const along = up * length
    const angle = along / radius
    uv.setY(i, 1 - ((1 - up) * length) / PAPER)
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
  position.needsUpdate = uv.needsUpdate = true
  geometry.computeVertexNormals()
}

/**
 * For Posts: a typewriter, with a post on its way out of it. It types: each key
 * can be pressed, and prints on the paper.
 */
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
  const metals = [kit.steel, kit.black, kit.chrome, letters]
  /** Each key's place, and which points of each material are its own. */
  const spots: { letter: string; at: THREE.Vector3; points: number[][] }[] = []
  let index = 0
  ROWS.forEach((row, r) => {
    const z = 2.25 + r * 0.98
    const y = 2.68 - r * 0.27
    ;[...row].forEach((letter, c) => {
      const before = metals.map(keys.count)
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
      spots.push({
        letter,
        at: new THREE.Vector3(x, y + 0.1, z),
        points: metals.map((metal, m) => [before[m], keys.count(metal)]),
      })
      index++
    })
  })
  const bar = metals.map(keys.count)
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
    .rod(kit.chrome, 0.07, 10.6, { at: [0, py + 0.95, pz + 0.42], turn: lying })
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
        at: [side * 2.4, py + 0.95, pz + 0.42],
        turn: lying,
      })
      .box(
        kit.chrome,
        [0.1, 0.12, 1.2],
        { at: [side * 5.3, py + 0.84, pz - 0.1] },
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

  let ink!: CanvasRenderingContext2D
  const print = (letter: string, column: number, line: number) => {
    // No two strikes are quite the same.
    ink.globalAlpha = 0.84 + Math.random() * 0.16
    ink.fillText(
      letter,
      MARGIN + column * PITCH,
      (HEAD + line * LINE) * UNIT + (Math.random() - 0.5) * 3
    )
    ink.globalAlpha = 1
  }
  const blank = () => {
    ink.fillStyle = '#f4f7ff'
    ink.fillRect(0, 0, SIDE, SIDE)
    ink.fillStyle = '#16203c'
  }
  const page = kit.drawn(SIDE, SIDE, false, context => {
    ink = context
    ink.font = `600 72px ${kit.mono}`
    blank()
    TYPED.forEach((text, line) =>
      [...text].forEach((letter, column) => print(letter, column, line))
    )
  })
  const sheet = new THREE.PlaneGeometry(PAPER, 1, 1, 60)
  const paper = new THREE.Mesh(sheet, page)
  paper.castShadow = true
  paper.frustumCulled = false
  // It only shows above the platen, so it seems to be fed through.
  const feed = new THREE.Group()
  feed.add(paper)
  feed.position.set(0, py, pz)

  const carriageGroup = new THREE.Group()
  carriageGroup.add(carriage.build(), feed)
  const bodyGroup = body.build()
  const keysGroup = keys.build()

  // The one type bar that's up, from its place in the basket to the paper.
  const hammer = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 1), kit.steel)
  hammer.geometry.translate(0, 0, 0.5)
  hammer.visible = false
  hammer.frustumCulled = false
  const foot = new THREE.Vector3()
  const head = new THREE.Vector3()
  const mouth = new THREE.Vector3(0, 5.3, -1.86)

  root.add(bodyGroup, keysGroup, carriageGroup, hammer)

  /** Each material's points, as they were, to press some of them down. */
  const layers = metals.map(metal => {
    const mesh = keysGroup.children.find(
      child => (child as THREE.Mesh).material === metal
    ) as THREE.Mesh
    const position = mesh.geometry.getAttribute(
      'position'
    ) as THREE.BufferAttribute
    return { position, still: position.array.slice() }
  })
  const sink = (key: number, depth: number) =>
    layers.forEach(({ position, still }, i) => {
      const [from, to] =
        key === SPACE ? [bar[i], position.count] : spots[key].points[i]
      if (from === to) return
      for (let n = from; n < to; n++) position.setY(n, still[n * 3 + 1] - depth)
      position.addUpdateRange(from * 3, (to - from) * 3)
      position.needsUpdate = true
    })

  let line = TYPED.length
  let column = 0
  let length = lengthAt(line)
  let fresh = 0 // how far along changing the sheet is, in seconds
  let pause = 0 // until the next letter can go
  let begun = false // the carriage waits in the middle until someone types
  let strike = 0
  const waiting: string[] = []
  const down = new Map<number, number>() // each pressed key, and for how long
  shape(sheet, length)

  const keyFor = (letter: string) =>
    letter === ' '
      ? SPACE
      : spots.findIndex(spot => spot.letter === letter.toUpperCase())

  const turnLine = () => {
    column = 0
    line++
    pause = 0.24
    if (lengthAt(line) > LONGEST) {
      fresh = 0.001
      line = 0
    }
  }
  const next = () => {
    const letter = waiting[0]
    begun = true
    if (letter === '\n') {
      waiting.shift()
      return turnLine()
    }
    if (column === COLUMNS) return turnLine()
    waiting.shift()
    const key = keyFor(letter)
    if (letter !== ' ') {
      print(letter, column, line)
      page.map!.needsUpdate = true
      strike = 0.11
      const fan = (((Math.max(key, 0) * 11) % 29) / 14 - 1) * 1.36
      foot.set(Math.sin(fan) * 2, 4.44, -1.25 + Math.cos(fan) * 2)
    }
    column++
    pause = 0.055
  }

  const type = (letter?: string) => {
    if (!letter || waiting.length > 80) return
    const key = letter === '\n' ? undefined : keyFor(letter)
    if (key !== undefined && (key >= 0 || key === SPACE) && letter !== '\n') {
      if (letter === ' ' || key !== SPACE) down.set(key, 0)
    }
    waiting.push(letter)
  }

  const spot = new THREE.Vector3()
  const end = new THREE.Vector3()
  return {
    root,
    plot: [7.5, 7],
    touch(ray, act) {
      const scale = root.getWorldScale(end).x
      let best = 0.72 * scale // nearer than the gap between two keys
      let found: string | undefined
      for (const { letter, at } of spots) {
        const far = ray.distanceToPoint(root.localToWorld(spot.copy(at)))
        if (far < best) [best, found] = [far, letter]
      }
      for (let x = -3; x <= 3; x += 0.5) {
        const far = ray.distanceToPoint(
          root.localToWorld(spot.set(x, 1.8, 5.95))
        )
        if (far < best) [best, found] = [far, ' ']
      }
      // The lever takes it to a new line.
      for (const at of [1.2, 2.3, 3.3]) {
        spot.set(-6.9 - (at - 1.2) * 0.52, py + 1, pz + at)
        const far = ray.distanceToPoint(carriageGroup.localToWorld(spot))
        if (far < best) [best, found] = [far, '\n']
      }
      if (found && act) type(found)
      return !!found
    },
    type,
    step(seconds) {
      pause = Math.max(0, pause - seconds)
      if (!pause && !fresh && waiting.length) next()

      for (const [key, time] of down) {
        const now = time + seconds
        // Down at once, and back up a little slower.
        sink(key, 0.3 * Math.min(1, now / 0.03) * (1 - during(now, 0.07, 0.2)))
        if (now > 0.2) down.delete(key)
        else down.set(key, now)
      }

      strike = Math.max(0, strike - seconds)
      hammer.visible = strike > 0
      if (strike) {
        const up = Math.min(1, strike / 0.07)
        head.lerpVectors(foot, mouth, 0.45 + 0.55 * up)
        head.y += Math.sin(up * Math.PI) * 0.6
        hammer.position.copy(foot)
        hammer.scale.z = foot.distanceTo(head)
        root.localToWorld(head)
        hammer.lookAt(head)
      }

      // Each letter lands in the middle, so the carriage moves under it.
      const aim = begun
        ? PAPER / 2 - (MARGIN + (column + 0.5) * PITCH) / UNIT
        : 0
      const { position } = carriageGroup
      const off = aim - position.x
      position.x =
        Math.abs(off) < 0.004 ? aim : aim - off * Math.exp(-seconds * 26)

      if (fresh) {
        // Out goes the full sheet, and a clean one comes in.
        fresh += seconds
        const gone = Math.min(1, fresh / 0.5)
        paper.position.y = gone * gone * 16
        if (gone === 1) {
          fresh = 0
          pause = 0.3
          paper.position.y = 0
          length = 0.2
          blank()
          page.map!.needsUpdate = true
          shape(sheet, length)
        }
      } else if (length !== lengthAt(line)) {
        const rest = lengthAt(line) - length
        length =
          rest < 0.004
            ? lengthAt(line)
            : length + rest * (1 - Math.exp(-seconds * 16))
        shape(sheet, length)
      }

      return !!(
        waiting.length ||
        down.size ||
        strike ||
        fresh ||
        position.x !== aim ||
        length !== lengthAt(line)
      )
    },
  }
}
