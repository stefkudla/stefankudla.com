import * as THREE from 'three'
import { createPart, during, type Kit, type Model } from './kit'
import { words } from './screens'

/** Well Coded Solutions: a small studio in Las Vegas with its lights on. */
export const createOffice = (kit: Kit): Model => {
  const root = new THREE.Group()

  const room = (
    w: number,
    h: number,
    draw: (c: CanvasRenderingContext2D) => void
  ) =>
    kit.drawn(w, h, true, context => {
      const light = context.createLinearGradient(0, 0, 0, h)
      light.addColorStop(0, '#bcd3ff')
      light.addColorStop(1, '#4c86f5')
      context.fillStyle = light
      context.fillRect(0, 0, w, h)
      draw(context)
    })
  /** A desk with a screen and someone's chair, seen through the window. */
  const desk = (
    context: CanvasRenderingContext2D,
    x: number,
    floor: number
  ) => {
    context.fillStyle = '#12307e'
    context.fillRect(x, floor - 90, 190, 10)
    context.fillRect(x + 10, floor - 80, 8, 80)
    context.fillRect(x + 172, floor - 80, 8, 80)
    context.fillRect(x + 50, floor - 176, 100, 66)
    context.fillRect(x + 94, floor - 112, 12, 24)
    context.beginPath()
    context.roundRect(x + 72, floor - 74, 56, 40, 10)
    context.fill()
    context.fillRect(x + 97, floor - 36, 6, 30)
  }
  const inside = room(900, 400, context => {
    for (const x of [140, 450, 760]) {
      context.fillStyle = '#12307e'
      context.fillRect(x - 1, 0, 3, 60)
      context.fillStyle = '#fff'
      context.beginPath()
      context.arc(x, 74, 20, 0, Math.PI * 2)
      context.fill()
    }
    desk(context, 60, 400)
    desk(context, 355, 400)
    desk(context, 650, 400)
  })
  const upstairs = room(300, 260, context => {
    context.fillStyle = '#2b62d6'
    for (let i = 0; i < 9; i++) context.fillRect(0, i * 13, 300, 5)
  })

  const walls = createPart()
    .box(kit.slate, [14.4, 0.4, 10], { at: [0, 0, 0.4] }, 0.1)
    .box(kit.navy, [12.6, 4.6, 7.6], { at: [0, 0.4, -0.4] }, 0.1)
    .box(kit.slate, [12.6, 4.4, 7.6], { at: [0, 5, -0.4] }, 0.1)
    .box(kit.white, [13, 0.34, 8], { at: [0, 4.86, -0.4] }, 0.08)
    .box(kit.white, [13, 0.6, 8], { at: [0, 9.3, -0.4] }, 0.1)
    .box(kit.dark, [12.2, 0.1, 7.2], { at: [0, 9.86, -0.4] })
    .box(kit.lit, [13.04, 0.07, 8.04], { at: [0, 9.36, -0.4] }, 0.02)
    // The shop window and the door.
    .add(inside, new THREE.PlaneGeometry(7.6, 3.3), { at: [-1.9, 2.55, 3.43] })
    .add(
      room(200, 400, () => {}),
      new THREE.PlaneGeometry(1.6, 3.5),
      {
        at: [4.1, 2.35, 3.43],
      }
    )
    .box(kit.steel, [0.12, 0.9, 0.18], { at: [3.55, 1.9, 3.62] })
    .box(kit.steel, [2.4, 0.14, 1.3], { at: [4.1, 0.4, 4.1] })
  for (const x of [-5.75, -3.2, -0.62, 1.95])
    walls.box(kit.steel, [0.14, 3.5, 0.2], { at: [x, 0.82, 3.45] })
  for (const y of [0.76, 4.18])
    walls.box(kit.steel, [7.84, 0.16, 0.22], { at: [-1.9, y, 3.45] })
  for (const x of [3.22, 4.98])
    walls.box(kit.steel, [0.16, 3.8, 0.22], { at: [x, 0.5, 3.45] })
  walls.box(kit.steel, [1.9, 0.16, 0.22], { at: [4.1, 4.14, 3.45] })
  // Side windows, which the camera also sees.
  for (const z of [-2.4, 0.9])
    for (const y of [2.6, 7.2])
      walls
        .add(upstairs, new THREE.PlaneGeometry(2.1, 1.9), {
          at: [-6.33, y, z],
          turn: [0, -Math.PI / 2, 0],
        })
        .box(kit.steel, [0.2, 0.14, 2.3], { at: [-6.36, y - 1.05, z] })
        .box(kit.steel, [0.2, 0.14, 2.3], { at: [-6.36, y + 0.93, z] })
        .box(kit.steel, [0.2, 2, 0.1], { at: [-6.36, y - 1, z] })
  // On the roof.
  walls
    .box(kit.steel, [2.6, 1.3, 2], { at: [3.4, 9.9, -2] }, 0.12)
    .rod(kit.dark, 0.7, 0.1, { at: [3.4, 11.24, -2] })
    .box(kit.steel, [1.4, 0.8, 1.4], { at: [0.4, 9.9, -2.4] }, 0.1)
  const house = walls.build()

  const sign = kit.drawn(1100, 230, true, context => {
    context.fillStyle = '#0b1b4d'
    context.fillRect(0, 0, 1100, 230)
    context.textAlign = 'center'
    context.shadowColor = '#5b9bff'
    context.shadowBlur = 24
    words(context, kit.sans, 'Well Coded Solutions', '#fff', 550, 146, 88, 700)
  })
  const board = createPart()
    .box(kit.steel, [10.4, 2.4, 0.3], { at: [0, 0, 0] }, 0.08)
    .add(sign, new THREE.PlaneGeometry(10.1, 2.11), { at: [0, 1.2, 0.16] })
    .build()
  board.position.z = 3.56

  // A striped awning, hinged on the wall.
  const stripes = createPart()
  const STRIPE = 0.84
  for (let i = 0; i < 10; i++)
    stripes
      .box(
        i % 2 ? kit.white : kit.blue,
        [STRIPE, 0.09, 2.5],
        { at: [(i - 4.5) * STRIPE, 0, 1.25] },
        0.03
      )
      .box(
        i % 2 ? kit.white : kit.blue,
        [STRIPE, 0.5, 0.08],
        { at: [(i - 4.5) * STRIPE, -0.44, 2.48] },
        0.03
      )
  const awning = stripes.build()
  awning.position.set(-1.9, 4.75, 3.4)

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
      [8.4, 1.6, 9.6, 0.9],
      [-8.6, 2.8, 7.2, -0.7],
    ] as const
  ).map(([x, z, height, lean]) => {
    const tree = palm(height, lean)
    tree.position.set(x, 0, z)
    root.add(tree)
    return tree
  })

  root.add(house, board, awning)
  return {
    root,
    height: 11.4,
    mold: [10, 6.5],
    pose(t) {
      house.position.y = -12 * (1 - during(t, 0, 0.7))
      board.position.y = 6 + house.position.y - 2.6 * (1 - during(t, 0.55, 0.9))
      board.visible = t > 0.4
      awning.position.y = 4.75 + house.position.y
      awning.rotation.x = 1.45 - 1.05 * during(t, 0.65, 1)
      palms.forEach((tree, i) => {
        tree.position.y = -13 * (1 - during(t, 0.2 + i * 0.08, 0.88 + i * 0.1))
      })
    },
    live(time) {
      palms.forEach((tree, i) => {
        tree.rotation.z = Math.sin(time * 0.7 + i * 2) * 0.012
      })
    },
  }
}
