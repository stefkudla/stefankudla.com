import * as THREE from 'three'
import { createPart, drawMark, during, type Kit, type Model } from './kit'

const W = 4.6
const WALL = 2.5 // where the round top starts
const LONG = 8.4

/** The outline of the box from the front: straight sides and a round top. */
const arch = (inset = 0) => {
  const r = W / 2 - inset
  const shape = new THREE.Shape()
  shape.moveTo(-r, inset)
  shape.lineTo(r, inset)
  shape.lineTo(r, WALL)
  shape.absarc(0, WALL, r, 0, Math.PI, false)
  shape.lineTo(-r, inset)
  return shape
}
const extrude = (shape: THREE.Shape, depth: number, bevel: number) =>
  new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelOffset: -bevel,
    bevelSegments: 3,
    curveSegments: 40,
  })

/** For Contact: a mailbox with its door open and its flag up. Press it to shut it. */
export const createMailbox = (kit: Kit): Model => {
  const root = new THREE.Group()
  const BASE = 5.4

  const post = createPart()
    .box(kit.steel, [1.15, BASE, 1.15], {}, 0.12)
    .box(kit.dark, [2.1, 0.35, 2.1], {}, 0.12)
    .box(kit.dark, [1.5, 0.35, 1.5], { at: [0, 0.35, 0] }, 0.1)
    .box(kit.steel, [1, 0.6, 6.4], { at: [0, BASE - 0.75, 0] }, 0.1)
    .box(
      kit.steel,
      [0.6, 3.2, 0.5],
      { at: [0, BASE - 3.35, 1.35], turn: [0.82, 0, 0] },
      0.08
    )
    .box(kit.dark, [4.2, 0.22, 7.8], { at: [0, BASE - 0.2, 0] }, 0.08)
  for (const z of [-2.4, -0.2, 2.4])
    post.rod(
      kit.chrome,
      0.13,
      0.1,
      { at: [-0.52, BASE - 0.45, z], turn: [0, 0, Math.PI / 2] },
      6
    )

  // A shell with a hollow you can see into.
  const shell = arch()
  shell.holes.push(new THREE.Path(arch(0.16).getPoints(40)))
  const box = createPart()
    .add(kit.blue, extrude(shell, LONG, 0.04), { at: [0, 0, -LONG / 2] })
    .add(kit.navy, extrude(arch(0.1), 0.1, 0.02), {
      at: [0, 0, -LONG / 2 + 0.02],
    })
    .add(kit.black, new THREE.ShapeGeometry(arch(0.17), 40), {
      at: [0, 0, -LONG / 2 + 0.2],
    })
    .box(kit.black, [W - 0.36, 0.04, LONG - 0.3], { at: [0, 0.16, 0] }, 0.01)
  for (const z of [-LONG / 2 + 0.1, -1.4, 1.4, LONG / 2 - 0.35]) {
    const rib = arch(-0.09)
    rib.holes.push(new THREE.Path(arch(0.04).getPoints(40)))
    box.add(kit.navy, extrude(rib, 0.24, 0.05), { at: [0, 0, z] })
  }
  const mark = kit.drawn(512, 512, false, context => {
    context.fillStyle = '#0f49d8'
    context.fillRect(0, 0, 512, 512)
    drawMark(context, 74, 108, 296, ['#ffffff', '#a9c6ff'])
  })
  box.add(mark, new THREE.PlaneGeometry(2, 2), {
    at: [-W / 2 - 0.012, 1.35, 0],
    turn: [0, -Math.PI / 2, 0],
  })
  box.rod(kit.chrome, 0.2, 0.3, {
    at: [-W / 2 - 0.1, 1.9, 2.9],
    turn: [0, 0, Math.PI / 2],
  })

  const doorPart = createPart()
    .add(kit.blue, extrude(arch(0.02), 0.14, 0.05))
    .add(kit.navy, extrude(arch(0.5), 0.06, 0.03), { at: [0, 0, 0.17] })
    .box(
      kit.chrome,
      [0.5, 0.75, 0.16],
      { at: [0, WALL + W / 2 - 1, 0.2] },
      0.06
    )
    .box(
      kit.chrome,
      [0.34, 0.2, 0.5],
      { at: [0, WALL + W / 2 - 0.5, 0.24] },
      0.06
    )
  for (const x of [-1.5, 1.5])
    doorPart.rod(kit.chrome, 0.13, 0.9, {
      at: [x, 0.02, 0],
      turn: [0, 0, Math.PI / 2],
    })
  const door = doorPart.build()
  door.position.set(0, 0.06, LONG / 2 + 0.04)

  const flagPart = createPart()
    .box(kit.white, [0.12, 3, 0.34], { at: [0, -0.2, 0] }, 0.04)
    .box(kit.white, [0.12, 1.05, 1.55], { at: [0, 1.95, -0.55] }, 0.05)
    .rod(kit.chrome, 0.28, 0.2, { turn: [0, 0, Math.PI / 2] })
  const flag = flagPart.build()
  flag.position.set(-W / 2 - 0.22, 1.9, 2.9)

  const front = kit.drawn(768, 512, false, context => {
    context.fillStyle = '#f2f6ff'
    context.fillRect(0, 0, 768, 512)
    // The striped edge that airmail has.
    for (let i = 0; i < 46; i++) {
      context.fillStyle = i % 2 ? '#1966ff' : '#a9c6ff'
      for (const y of [0, 492]) context.fillRect(i * 34 - 10, y, 18, 20)
    }
    context.fillStyle = '#16203c'
    context.font = `600 44px ${kit.sans}`
    context.fillText('Stefan Kudla', 250, 280)
    context.fillText('Las Vegas, Nevada', 250, 336)
    context.fillStyle = '#1966ff'
    context.fillRect(626, 48, 98, 120)
    drawMark(context, 640, 80, 56, ['#ffffff', '#cfe0ff'])
    context.strokeStyle = '#8fa2c8'
    context.lineWidth = 5
    for (let i = 0; i < 4; i++) {
      context.beginPath()
      for (let x = 0; x < 150; x += 6)
        context.lineTo(470 + x, 72 + i * 22 + Math.sin(x / 11) * 6)
      context.stroke()
    }
  })
  const envelope = (turn: number) =>
    createPart()
      .box(kit.white, [3.5, 0.09, 5.2], { turn: [0, 0, 0] }, 0.03)
      .add(front, new THREE.PlaneGeometry(5.1, 3.4), {
        at: [0, 0.1, 0],
        turn: [-Math.PI / 2, 0, turn],
      })
      .build()
  const letters = [
    envelope(-Math.PI / 2),
    envelope(-Math.PI / 2),
    envelope(-Math.PI / 2),
  ]
  // Where each lies with the door open, and where it waits with it shut.
  const open = [
    { y: 0.35, z: 2.1, tilt: 0.03, turn: 0.05 },
    { y: 0.62, z: 2.9, tilt: 0.1, turn: -0.07 },
    { y: 1.2, z: 4.4, tilt: 0.24, turn: 0.1 },
  ]
  const shut = [
    { y: 0.3, z: 0.6, tilt: 0, turn: 0.03 },
    { y: 0.48, z: 0.9, tilt: 0.01, turn: -0.04 },
    { y: 0.68, z: 1.2, tilt: 0.02, turn: 0.05 },
  ]

  const top = new THREE.Group()
  top.add(box.build(), door, flag, ...letters)
  top.position.y = BASE
  const postGroup = post.build()
  root.add(postGroup, top)
  root.rotation.y = 0.42

  /** How far open it is, 0 to 1. The door leads and the letters follow. */
  let amount = 1
  let aim = 1
  let jolt = 0 // how long ago the door landed, in seconds left to shake
  const pose = () => {
    door.rotation.x = 1.72 * during(amount, 0, 0.62)
    letters.forEach((letter, i) => {
      const out = during(amount, 0.34 + i * 0.06, 0.88 + i * 0.06)
      const at = (name: 'y' | 'z' | 'tilt' | 'turn') =>
        shut[i][name] + (open[i][name] - shut[i][name]) * out
      letter.position.set(0, at('y'), at('z'))
      letter.rotation.set(-at('tilt'), at('turn'), 0)
    })
    top.rotation.x = Math.sin(jolt * 38) * jolt * 0.06
  }
  pose()

  const toggle = () => {
    aim = aim ? 0 : 1
  }
  const bounds = new THREE.Box3()
  const spot = new THREE.Vector3()
  return {
    root,
    plot: [4.5, 5.5],
    touch(line, act) {
      const hit = line.intersectBox(bounds.setFromObject(top), spot) !== null
      if (hit && act) toggle()
      return hit
    },
    type: toggle,
    step(seconds) {
      if (amount === aim && !jolt) return false
      const was = amount
      const go = seconds / 0.95
      amount = aim ? Math.min(1, amount + go) : Math.max(0, amount - go)
      if (was && !amount) jolt = 0.4
      else jolt = Math.max(0, jolt - seconds)
      pose()
      return true
    },
  }
}
