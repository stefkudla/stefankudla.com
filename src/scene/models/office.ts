import * as THREE from 'three'
import { createPart, roundedPlane, type Kit, type Model, type Vec } from './kit'
import { words } from './screens'

const FLOOR = 0.3
const WALL = 2.4 // how far forward the front wall is
const LOW = 1 // where the roof's two halves meet, across
const LEFT = -6.8
const RIGHT = 7.2

/** The underside of the roof, which rises both ways from where it folds. */
const eaves = (x: number) =>
  3.35 + (x < LOW ? (LOW - x) * 0.19 : (x - LOW) * 0.2)

/** Well Coded Solutions: a mid-century house in Las Vegas, at dusk. */
export const createOffice = (kit: Kit): Model => {
  const root = new THREE.Group()

  /** A flat shape in the wall's plane, with a picture stretched across it. */
  const pane = (points: [number, number][]) => {
    const geometry = new THREE.ShapeGeometry(
      new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)))
    )
    geometry.computeBoundingBox()
    const { min, max } = geometry.boundingBox!
    const position = geometry.getAttribute('position')
    const uv = geometry.getAttribute('uv')
    for (let i = 0; i < position.count; i++)
      uv.setXY(
        i,
        (position.getX(i) - min.x) / (max.x - min.x),
        (position.getY(i) - min.y) / (max.y - min.y)
      )
    return geometry
  }

  // The room behind the glass: a desk, a lounge chair and round lamps.
  const inside = kit.drawn(1400, 840, true, context => {
    const light = context.createLinearGradient(0, 0, 0, 840)
    light.addColorStop(0, '#dce8ff')
    light.addColorStop(0.55, '#a9c6ff')
    light.addColorStop(1, '#4c86f5')
    context.fillStyle = light
    context.fillRect(0, 0, 1400, 840)
    context.fillStyle = '#12307e'
    for (const [x, y, size] of [
      [330, 420, 58],
      [480, 350, 40],
      [1010, 440, 52],
    ]) {
      context.fillRect(x - 2, 0, 4, y)
      context.fillStyle = '#fff'
      context.beginPath()
      context.arc(x, y, size, 0, Math.PI * 2)
      context.fill()
      context.fillStyle = '#12307e'
    }
    // The desk, on legs that lean out.
    context.fillRect(150, 660, 420, 18)
    context.lineWidth = 12
    context.lineCap = 'round'
    context.strokeStyle = '#12307e'
    const line = (...points: number[]) => {
      context.beginPath()
      for (let i = 0; i < points.length; i += 2)
        context.lineTo(points[i], points[i + 1])
      context.stroke()
    }
    line(190, 670, 165, 836)
    line(530, 670, 555, 836)
    context.fillRect(280, 510, 180, 112)
    context.fillRect(362, 620, 16, 44)
    // The chair.
    context.lineWidth = 34
    context.lineJoin = 'round'
    line(1130, 560, 1080, 730, 920, 716)
    context.lineWidth = 10
    line(1070, 740, 1100, 836)
    line(940, 730, 915, 836)
  })

  const house = createPart()
  /** The walls, up to the roof, from one side to the other. */
  const body = new THREE.ExtrudeGeometry(
    new THREE.Shape(
      (
        [
          [LEFT, FLOOR],
          [RIGHT, FLOOR],
          [RIGHT, eaves(RIGHT)],
          [LOW, eaves(LOW)],
          [LEFT, eaves(LEFT)],
        ] as const
      ).map(([x, y]) => new THREE.Vector2(x, y))
    ),
    { depth: 5.4, bevelEnabled: false }
  ).translate(0, 0, WALL - 5.4)
  house
    .box(kit.slate, [17.4, FLOOR, 10], { at: [0, 0, 0.8] }, 0.06)
    .add(kit.navy, body)

  // The roof: two thin wings with a lit line under the front edge.
  for (const [from, to] of [
    [LEFT - 2.1, LOW],
    [LOW, RIGHT + 1.5],
  ]) {
    const rise = eaves(to) - eaves(from)
    const long = Math.hypot(to - from, rise)
    const turn: Vec = [0, 0, Math.atan2(rise, to - from)]
    const middle = (from + to) / 2
    const under = (eaves(from) + eaves(to)) / 2
    house
      .box(
        kit.white,
        [long + 0.1, 0.34, 8.8],
        { at: [middle, under, 0.4], turn },
        0.06
      )
      .box(
        kit.lit,
        [long - 0.2, 0.05, 0.05],
        { at: [middle, under + 0.02, 4.81], turn },
        0.02
      )
  }

  // Glass from the floor to the roof, and round the corner.
  const GLASS = 0
  house.add(
    inside,
    pane([
      [LEFT + 0.1, FLOOR],
      [GLASS, FLOOR],
      [GLASS, eaves(GLASS)],
      [LEFT + 0.1, eaves(LEFT + 0.1)],
    ]),
    { at: [0, 0, WALL + 0.02] }
  )
  const side = 4.6
  const tall = eaves(LEFT) - FLOOR
  house.add(inside, new THREE.PlaneGeometry(side, tall), {
    at: [LEFT - 0.02, FLOOR + tall / 2, WALL - side / 2],
    turn: [0, -Math.PI / 2, 0],
  })
  for (let i = 0; i <= 4; i++) {
    const x = LEFT + (i / 4) * (GLASS - LEFT)
    house.box(kit.dark, [0.13, eaves(x) - FLOOR, 0.2], {
      at: [x, FLOOR, WALL + 0.05],
    })
  }
  for (const back of [side / 2, side])
    house.box(kit.dark, [0.2, tall, 0.13], {
      at: [LEFT - 0.05, FLOOR, WALL - back],
    })
  house
    .box(kit.dark, [GLASS - LEFT, 0.12, 0.18], {
      at: [(LEFT + GLASS) / 2, 3.1, WALL + 0.05],
    })
    .box(kit.dark, [0.18, 0.12, side], {
      at: [LEFT - 0.05, 3.1, WALL - side / 2],
    })

  // The front door, the one bright thing on the wall.
  house
    .box(kit.blue, [1.35, 2.8, 0.14], { at: [1, FLOOR, WALL + 0.08] }, 0.04)
    .rod(kit.chrome, 0.1, 0.12, {
      at: [1.42, 1.7, WALL + 0.2],
      turn: [Math.PI / 2, 0, 0],
    })
  for (let i = 0; i < 3; i++)
    house.box(kit.lit, [0.42, 0.42, 0.04], {
      at: [1, 1.05 + i * 0.66, WALL + 0.14],
    })

  // A screen of breeze blocks, with light coming through.
  const BLOCK = 0.86
  const square = new THREE.Shape()
  const half = BLOCK / 2 - 0.015
  square.moveTo(-half, -half)
  square.lineTo(half, -half).lineTo(half, half).lineTo(-half, half)
  for (const [x, y] of [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ]) {
    // Four petals, a quarter of a circle each.
    const petal = new THREE.Path()
    petal.moveTo(x * 0.035, y * 0.035)
    petal.quadraticCurveTo(x * 0.035, y * 0.38, x * 0.38, y * 0.38)
    petal.quadraticCurveTo(x * 0.38, y * 0.035, x * 0.035, y * 0.035)
    square.holes.push(petal)
  }
  const block = new THREE.ExtrudeGeometry(square, {
    depth: 0.16,
    bevelEnabled: false,
    curveSegments: 5,
  })
  const [across, up] = [6, 4]
  const start = 2.45
  for (let i = 0; i < across; i++)
    for (let k = 0; k < up; k++)
      house.add(kit.white, block.clone(), {
        at: [start + (i + 0.5) * BLOCK, FLOOR + (k + 0.5) * BLOCK, WALL + 0.55],
      })
  block.dispose()
  house.add(kit.lit, new THREE.PlaneGeometry(across * BLOCK, up * BLOCK), {
    at: [start + (across * BLOCK) / 2, FLOOR + (up * BLOCK) / 2, WALL + 0.3],
  })

  // Thin posts hold the wide eaves, and a chimney goes up through the roof.
  for (const x of [LEFT - 1.5, -2.6, LOW + 0.95])
    house.rod(kit.steel, 0.085, eaves(x) - FLOOR, {
      at: [x, (eaves(x) + FLOOR) / 2, 4.2],
    })
  house.box(kit.slate, [1.9, 6.7, 1.2], { at: [3.9, 0, -0.9] }, 0.06)
  house.box(kit.white, [2.2, 0.18, 1.5], { at: [3.9, 6.7, -0.9] }, 0.05)

  // The pool, in the shape they all were.
  const kidney = (grow: number) =>
    new THREE.ShapeGeometry(
      new THREE.Shape(
        Array.from({ length: 48 }, (_, i) => {
          const turn = (i / 48) * Math.PI * 2
          const dent = 0.62 * Math.exp(-((turn - Math.PI / 2) ** 2) * 2.2)
          return new THREE.Vector2(
            Math.cos(turn) * (3.5 + grow),
            Math.sin(turn) * (1.45 + grow) - dent
          )
        })
      )
    ).rotateX(-Math.PI / 2)
  const water = kit.drawn(8, 8, true, context => {
    context.fillStyle = '#2f7bff'
    context.fillRect(0, 0, 8, 8)
  })
  house
    .box(kit.slate, [17.4, 0.16, 4.4], { at: [0, 0, 7.6] }, 0.05)
    .add(kit.lit, kidney(0.16), { at: [-3.9, 0.175, 7.6] })
    .add(water, kidney(0), { at: [-3.9, 0.19, 7.6] })
  // Steps from the path to the door.
  for (let i = 0; i < 3; i++)
    house.box(
      kit.white,
      [2, 0.1, 0.95],
      { at: [1, i === 0 ? FLOOR : 0.16, 5 + i * 1.45] },
      0.03
    )

  const sign = kit.drawn(1200, 200, true, context => {
    context.fillStyle = '#060b1c'
    context.fillRect(0, 0, 1200, 200)
    context.textAlign = 'center'
    context.shadowColor = '#5b9bff'
    context.shadowBlur = 24
    words(context, kit.sans, 'Well Coded Solutions', '#fff', 600, 134, 100, 700)
  })
  const board = createPart()
    .box(kit.black, [5.9, 1.12, 0.3], { at: [0, 0.16, 0] }, 0.05)
    .box(kit.lit, [5.9, 0.05, 0.34], { at: [0, 1.28, 0] }, 0.02)
    .add(sign, roundedPlane(5.7, 0.95, 0.04), { at: [0, 0.72, 0.16] })
    .build()
  board.position.set(5.4, 0, 8.4)

  const palm = (height: number, lean: number) => {
    const part = createPart()
    const top = new THREE.Vector3()
    for (let i = 0; i < 12; i++) {
      const up = i / 12
      top.set(lean * up * up, height * up, 0)
      part.rod(kit.slate, [0.32 - up * 0.1, 0.25 - up * 0.1], height / 11, {
        at: [top.x, top.y + height / 24, 0],
        turn: [0, 0, -lean * up * 0.16],
      })
    }
    // Each frond is a strip that arches over and narrows to its tip.
    for (let i = 0; i < 11; i++) {
      const turn = (i / 11) * Math.PI * 2 + 0.2
      const long = 3 + (i % 3) * 0.35
      const droop = 1.5 + (i % 2) * 0.8
      const frond = new THREE.PlaneGeometry(1, 1, 4, 14)
      const position = frond.getAttribute('position')
      for (let p = 0; p < position.count; p++) {
        const side = position.getX(p)
        const along = position.getY(p) + 0.5
        const wide = Math.sin(Math.min(1, along * 1.15 + 0.08) * Math.PI) * 0.75
        position.setXYZ(
          p,
          side * wide,
          along * 1.3 -
            along * along * (1.3 + droop) -
            Math.abs(side) * wide * 0.7,
          along * long
        )
      }
      frond.computeVertexNormals()
      const under = frond.clone().scale(-1, 1, 1)
      under.computeVertexNormals()
      const at: [number, number, number] = [lean, height, 0]
      part.add(kit.blue, frond, { at, turn: [0, turn, 0] })
      part.add(kit.navy, under, { at, turn: [0, turn, 0] })
    }
    return part.build()
  }
  const palms = (
    [
      [8.9, -2.4, 10.2, 0.8],
      [-9.4, 1.4, 7.8, -0.6],
    ] as const
  ).map(([x, z, height, lean]) => {
    const tree = palm(height, lean)
    tree.position.set(x, 0, z)
    root.add(tree)
    return tree
  })

  root.add(house.build(), board)
  return {
    root,
    plot: [10.5, 10],
    live(time) {
      palms.forEach((tree, i) => {
        tree.rotation.z = Math.sin(time * 0.7 + i * 2) * 0.012
      })
    },
  }
}
