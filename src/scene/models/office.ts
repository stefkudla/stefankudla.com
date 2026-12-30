import * as THREE from 'three'
import {
  createPart,
  roundedPlane,
  roundedSlab,
  type Kit,
  type Model,
} from './kit'
import { words } from './screens'

/** Well Coded Solutions: a studio in Las Vegas, some years from now. */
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

  /** A flat rounded shape lying down, its foot at `y`. */
  const plate = (w: number, d: number, height: number, radius: number) =>
    roundedSlab(w, d, height, radius, Math.min(0.05, height / 4))
      .rotateX(-Math.PI / 2)
      .translate(0, height / 2, 0)

  // The lobby: a long low room, glass all along the front.
  const lobby = createPart()
    .add(kit.dark, plate(14.6, 10.4, 0.3, 1.6), { at: [0, 0, 0.6] })
    .add(kit.lit, plate(14.66, 10.46, 0.06, 1.62), { at: [0, 0.14, 0.6] })
    .add(kit.glass, plate(12.4, 7, 2.9, 1.2), { at: [0, 0.3, -0.4] })
    .add(kit.white, plate(13.8, 8.8, 0.36, 1.8), { at: [0, 3.2, 0] })
    .add(kit.lit, plate(13.86, 8.86, 0.07, 1.82), { at: [0, 3.24, 0] })
    .add(inside, new THREE.PlaneGeometry(9.4, 2.5), { at: [0, 1.72, 3.13] })
    .box(kit.steel, [3.2, 0.12, 1.6], { at: [0, 0.3, 4.2] })
  for (let i = 0; i <= 8; i++)
    lobby.box(kit.steel, [0.09, 2.8, 0.16], {
      at: [-4.7 + i * 1.175, 0.4, 3.16],
    })
  // The roof reaches out over the door, on two leaning legs.
  for (const x of [-6, 6])
    lobby.rod(kit.white, [0.16, 0.1], 3.2, {
      at: [x, 1.7, 3.5],
      turn: [0.16, 0, x > 0 ? -0.12 : 0.12],
    })
  // Still water along the front.
  lobby
    .add(kit.lit, plate(4.9, 2.1, 0.05, 0.5), { at: [-4.4, 0.3, 4.4] })
    .add(kit.glass, plate(4.7, 1.9, 0.09, 0.45), { at: [-4.4, 0.3, 4.4] })

  // The tower: every floor turns a little further than the one under it.
  const FLOORS = 11
  const STOREY = 0.84
  const tower = createPart()
  const light = room(80, 80, () => {})
  for (let floor = 0; floor < FLOORS; floor++) {
    const turn = floor * 0.135 - 0.3
    const size = 1 - Math.abs(floor - 4) * 0.012 - floor * 0.02
    const [w, d] = [7.6 * size, 5.8 * size]
    const y = 3.56 + floor * STOREY
    const place = { turn: [0, turn, 0] as [number, number, number] }
    tower
      .add(kit.glass, plate(w, d, STOREY - 0.08, 1.1), {
        at: [0, y, 0],
        ...place,
      })
      .add(kit.white, plate(w + 0.42, d + 0.42, 0.1, 1.28), {
        at: [0, y + STOREY - 0.1, 0],
        ...place,
      })
    tower.add(kit.lit, plate(w + 0.46, d + 0.46, 0.045, 1.3), {
      at: [0, y + STOREY - 0.13, 0],
      ...place,
    })
    // Windows down all four sides, some with someone still at work.
    const [c, s] = [Math.cos(turn), Math.sin(turn)]
    for (const [side, wide, deep] of [
      [0, w, d],
      [1, d, w],
      [2, w, d],
      [3, d, w],
    ]) {
      const count = Math.round((wide - 2.2) / 0.68)
      const step = (wide - 2.2) / count
      const facing = (side * Math.PI) / 2
      for (let i = 0; i <= count; i++) {
        const across = -(wide - 2.2) / 2 + i * step
        const put = (sideways: number, out: number): [number, number] => {
          const x = sideways * Math.cos(facing) + out * Math.sin(facing)
          const z = -sideways * Math.sin(facing) + out * Math.cos(facing)
          return [x * c + z * s, -x * s + z * c]
        }
        const [fx, fz] = put(across, deep / 2 + 0.04)
        tower.box(
          kit.steel,
          [0.07, STOREY - 0.12, 0.14],
          { at: [fx, y, fz], turn: [0, turn + facing, 0] },
          0.02
        )
        if (i === count || (i * 7 + floor * 5 + side * 3) % 4 > 1) continue
        const [lx, lz] = put(across + step / 2, deep / 2 + 0.015)
        tower.add(light, new THREE.PlaneGeometry(step - 0.1, STOREY - 0.24), {
          at: [lx, y + (STOREY - 0.12) / 2, lz],
          turn: [0, turn + facing, 0],
        })
      }
    }
  }
  const high = tower.build()
  high.position.set(1.7, 0, -0.9)

  const spire = createPart()
    .add(kit.white, plate(3.4, 2.6, 0.3, 0.9))
    .rod(kit.steel, [0.03, 0.12], 1.8, { at: [0, 1.1, 0] })
    .rod(kit.lit, 0.09, 0.16, { at: [0, 2.05, 0] })
    .build()
  spire.position.set(1.7, 3.56 + FLOORS * STOREY, -0.9)
  spire.rotation.y = FLOORS * 0.135 - 0.3

  // A tilted ring in the air around it, with cars going round.
  const loop = createPart()
    .ring(kit.white, 6, 0.17, { turn: [Math.PI / 2, 0, 0] })
    .ring(kit.lit, 6.19, 0.05, { turn: [Math.PI / 2, 0, 0] })
    .ring(kit.lit, 5.81, 0.05, { turn: [Math.PI / 2, 0, 0] })
  for (let i = 0; i < 5; i++) {
    const turn = (i / 5) * Math.PI * 2
    loop.box(
      kit.blue,
      [1.3, 0.42, 0.62],
      {
        at: [Math.sin(turn) * 6, 0.06, Math.cos(turn) * 6],
        turn: [0, turn, 0],
      },
      0.18
    )
    loop.box(
      kit.lit,
      [0.8, 0.14, 0.66],
      {
        at: [Math.sin(turn) * 6, 0.24, Math.cos(turn) * 6],
        turn: [0, turn, 0],
      },
      0.05
    )
  }
  const ring = loop.build()
  const orbit = new THREE.Group()
  orbit.add(ring)
  orbit.position.set(1.7, 9.3, -0.9)
  orbit.rotation.set(0.2, 0, -0.16)

  const sign = kit.drawn(1200, 170, true, context => {
    context.fillStyle = '#060b1c'
    context.fillRect(0, 0, 1200, 170)
    context.textAlign = 'center'
    context.shadowColor = '#5b9bff'
    context.shadowBlur = 26
    words(context, kit.sans, 'Well Coded Solutions', '#fff', 600, 118, 96, 700)
  })
  const board = createPart()
    .add(kit.lit, roundedSlab(9.9, 1.56, 0.12, 0.3), { at: [0, 0.73, 0] })
    .add(kit.black, roundedSlab(9.8, 1.46, 0.24, 0.26), { at: [0, 0.73, 0] })
    .add(sign, roundedPlane(9.6, 1.3, 0.2), { at: [0, 0.73, 0.125] })
    .build()
  board.position.set(-0.6, 3.6, 3.7)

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

  root.add(lobby.build(), high, spire, orbit, board)
  return {
    root,
    plot: [10, 6.5],
    live(time) {
      ring.rotation.y = time * 0.16
      palms.forEach((tree, i) => {
        tree.rotation.z = Math.sin(time * 0.7 + i * 2) * 0.012
      })
    },
  }
}
