import * as THREE from 'three'
import {
  createPart,
  during,
  roundedPlane,
  roundedSlab,
  type Kit,
  type Model,
} from './kit'
import {
  BRIGHT,
  fill,
  lines,
  NIGHT,
  PALE,
  PANEL,
  photo,
  QUIET,
  words,
} from './screens'

const UPPER = 5.6
const FORE = 5.2

/** An AI website builder: a robot arm putting a page together from a prompt. */
export const createBuilder = (kit: Kit): Model => {
  const root = new THREE.Group()

  const canvas = kit.drawn(1100, 900, true, context => {
    fill(context, NIGHT, 0, 0, 1100, 900)
    context.fillStyle = '#1d3170'
    for (let x = 30; x < 1100; x += 40)
      for (let y = 30; y < 760; y += 40) context.fillRect(x, y, 4, 4)
    // What someone asked for, which the arm is building.
    fill(context, PANEL, 40, 782, 1020, 84, 42)
    words(context, kit.sans, 'A website for my bakery', PALE, 84, 836, 36, 500)
    fill(context, '#7ba6ff', 510, 804, 4, 42)
    fill(context, BRIGHT, 990, 796, 56, 56, 28)
    context.strokeStyle = '#fff'
    context.lineWidth = 6
    context.beginPath()
    context.moveTo(1018, 840)
    context.lineTo(1018, 810)
    context.moveTo(1006, 822)
    context.lineTo(1018, 809)
    context.lineTo(1030, 822)
    context.stroke()
  })
  const board = createPart()
    .add(kit.steel, roundedSlab(11.4, 9.4, 0.4, 0.45, 0.1), {
      at: [0, 5.7, 0],
    })
    .add(canvas, roundedPlane(11, 9, 0.28), { at: [0, 5.7, 0.21] })
    .box(kit.steel, [0.7, 1.2, 0.5], { at: [-3.4, 0.2, 0] })
    .box(kit.steel, [0.7, 1.2, 0.5], { at: [3.4, 0.2, 0] })
    .box(kit.dark, [9.6, 0.36, 3], {}, 0.1)
    .build()

  type Draw = (context: CanvasRenderingContext2D, w: number, h: number) => void
  const tile = (w: number, h: number, draw: Draw) => {
    const face = kit.drawn(w * 100, h * 100, true, context =>
      draw(context, w * 100, h * 100)
    )
    return createPart()
      .add(kit.blue, roundedSlab(w, h, 0.36, 0.14, 0.06))
      .add(face, roundedPlane(w - 0.14, h - 0.14, 0.1), { at: [0, 0, 0.185] })
      .build()
  }
  const card: Draw = (context, w, h) => {
    fill(context, PANEL, 0, 0, w, h)
    photo(context, 0, 0, w, h * 0.5)
    fill(context, PALE, 26, h * 0.6, w * 0.5, 17, 8)
    lines(context, QUIET, 26, h * 0.76, w - 60, 2, 11)
  }
  const [header, hero, first, second, held] = [
    tile(10, 0.8, (context, w, h) => {
      fill(context, PALE, 0, 0, w, h)
      fill(context, '#081028', 34, 30, 130, 22, 11)
      for (let i = 0; i < 3; i++)
        fill(context, '#8ea1cd', 640 + i * 110, 33, 72, 14, 7)
    }),
    tile(10, 3, (context, w, h) => {
      photo(context, 0, 0, w, h)
      fill(context, '#fff', 50, 78, 420, 36, 18)
      fill(context, '#fff', 50, 130, 300, 36, 18)
      fill(context, BRIGHT, 50, 200, 160, 50, 8)
    }),
    tile(3.15, 2.5, card),
    tile(3.15, 2.5, card),
    tile(3.15, 2.5, card),
  ]
  const slots: [THREE.Group, number, number][] = [
    [header, 0, 9.45],
    [hero, 0, 7.35],
    [first, 3.42, 4.4],
    [second, 0, 4.4],
  ]
  for (const [group, x, y] of slots) group.position.set(x, y, 0.4)

  const page = new THREE.Group()
  page.add(board, header, hero, first, second)
  page.position.set(2.2, 0, -2.4)
  page.rotation.y = -0.14

  // The arm: a turntable, two links, and a wrist holding the last tile.
  const stand = createPart()
    .rod(kit.dark, [2, 2.3], 0.7, { at: [0, 0.35, 0] }, 48)
    .ring(kit.lit, 2.02, 0.05, { at: [0, 0.7, 0], turn: [Math.PI / 2, 0, 0] })
    .build()
  const turret = createPart()
    .rod(kit.white, [1.35, 1.6], 1, { at: [0, 1.2, 0] }, 48)
    .box(kit.white, [0.5, 2, 1.7], { at: [-0.85, 1.4, 0] }, 0.2)
    .box(kit.white, [0.5, 2, 1.7], { at: [0.85, 1.4, 0] }, 0.2)
    .rod(kit.blue, 0.72, 2.4, {
      at: [0, 2.6, 0],
      turn: [0, 0, Math.PI / 2],
    })
    .build()
  const link = (length: number, thick: number) =>
    createPart()
      .box(kit.white, [thick, length, thick * 1.25], {}, thick * 0.3)
      .box(kit.blue, [thick + 0.06, length * 0.36, thick * 0.6], {
        at: [0, length * 0.3, 0],
      })
      .rod(kit.dark, thick * 0.72, thick * 1.5, {
        at: [0, length, 0],
        turn: [0, 0, Math.PI / 2],
      })
      .rod(kit.steel, thick * 0.4, thick * 1.62, {
        at: [0, length, 0],
        turn: [0, 0, Math.PI / 2],
      })
      .wire(kit.rubber, 0.09, [
        [thick * 0.6, 0.5, -thick * 0.5],
        [thick * 0.75, length * 0.5, -thick * 1.05],
        [thick * 0.6, length - 0.2, -thick * 0.5],
      ])
      .build()
  const upper = link(UPPER, 1.05)
  const fore = link(FORE, 0.82)
  const wrist = createPart()
    .rod(kit.steel, 0.36, 0.9, { at: [0, 0, 0.45], turn: [Math.PI / 2, 0, 0] })
    .box(kit.dark, [1.5, 0.5, 0.4], { at: [0, -0.25, 1] }, 0.1)
    .rod(kit.rubber, [0.34, 0.24], 0.3, {
      at: [-0.55, 0, 1.3],
      turn: [Math.PI / 2, 0, 0],
    })
    .rod(kit.rubber, [0.34, 0.24], 0.3, {
      at: [0.55, 0, 1.3],
      turn: [Math.PI / 2, 0, 0],
    })
    .build()
  turret.add(upper)
  upper.position.y = 2.6
  upper.add(fore)
  fore.position.y = UPPER
  fore.add(wrist)
  wrist.position.y = FORE
  const arm = new THREE.Group()
  arm.add(stand, turret)
  arm.position.set(-7.2, 0, 3.2)
  root.add(page, arm, held)

  const slot = new THREE.Vector3()
  const facing = new THREE.Vector3()
  const flat = new THREE.Quaternion()
  const spin = new THREE.Quaternion()
  /** Bends the arm so that it holds the tile `out` in front of its slot. */
  const reach = (out: number) => {
    page.updateMatrix()
    slot.set(-3.42, 4.4, 0.4 + out).applyMatrix4(page.matrix)
    held.position.copy(slot)
    held.quaternion.copy(page.quaternion)
    // It holds the tile by its back edge, from the front and to the left.
    facing.set(-0.9, 0.5, 1.75).applyQuaternion(page.quaternion).add(slot)
    facing.sub(arm.position)
    const turn = Math.atan2(facing.x, facing.z)
    const far = Math.hypot(facing.x, facing.z)
    const high = facing.y - 2.6
    const span = Math.min(UPPER + FORE - 0.01, Math.hypot(far, high))
    const lift = Math.atan2(far, high)
    const bend = Math.acos(
      (UPPER ** 2 + span ** 2 - FORE ** 2) / (2 * UPPER * span)
    )
    const elbow = Math.acos(
      (UPPER ** 2 + FORE ** 2 - span ** 2) / (2 * UPPER * FORE)
    )
    turret.rotation.y = turn
    upper.rotation.x = lift - bend
    fore.rotation.x = Math.PI - elbow
    // The wrist faces the page whatever the arm does.
    flat
      .setFromEuler(new THREE.Euler(0, turn, 0))
      .multiply(
        spin.setFromEuler(
          new THREE.Euler(upper.rotation.x + fore.rotation.x, 0, 0)
        )
      )
      .invert()
    wrist.quaternion
      .copy(flat)
      .multiply(page.quaternion)
      .multiply(spin.setFromEuler(new THREE.Euler(0, Math.PI, 0)))
  }

  let there = 0
  return {
    root,
    height: 11,
    mold: [9.5, 6.5],
    pose(t) {
      page.position.y = -11.5 * (1 - during(t, 0, 0.55))
      arm.position.y = -12 * (1 - during(t, 0.1, 0.65))
      slots.forEach(([group], i) => {
        const on = during(t, 0.4 + i * 0.08, 0.62 + i * 0.09)
        group.position.z = 0.4 + (1 - on) * 3
        group.scale.setScalar(Math.max(0.001, on))
      })
      there = during(t, 0.55, 1)
      reach(1 + (1 - there) * 3)
      if (t < 0.65) held.position.y += arm.position.y * 0.5
    },
    live: time => reach(1 + (1 - there) * 3 + Math.sin(time * 0.9) * 0.45),
  }
}
