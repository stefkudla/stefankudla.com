import * as THREE from 'three'
import curbcheck from '@/assets/projects/curbcheck-screen.webp'
import jesus from '@/assets/projects/jesus-screen.webp'
import {
  createPart,
  during,
  roundedPlane,
  roundedSlab,
  type Kit,
  type Model,
} from './kit'

/** For Projects: a laptop with CurbCheck open, and a phone with Jesus & Friends. */
export const createDevices = (kit: Kit): Model => {
  const root = new THREE.Group()

  const base = createPart()
    .box(kit.steel, [13.6, 0.5, 9], { at: [0, 0.14, 0] }, 0.2)
    .box(kit.black, [11.8, 0.06, 4.5], { at: [0, 0.61, -1.55] }, 0.02)
    .box(kit.dark, [4.5, 0.03, 2.8], { at: [0, 0.63, 2.75] }, 0.01)
    .box(kit.steel, [4.4, 0.035, 2.7], { at: [0, 0.635, 2.75] }, 0.01)
    .rod(kit.black, 0.24, 11.6, {
      at: [0, 0.6, -4.35],
      turn: [0, 0, Math.PI / 2],
    })
    // The notch your thumb opens it with, the feet, and the ports.
    .box(kit.dark, [1.9, 0.1, 0.12], { at: [0, 0.56, 4.46] }, 0.03)
  for (const x of [-5.6, 5.6])
    for (const z of [-3.6, 3.6])
      base.rod(kit.rubber, 0.4, 0.16, { at: [x, 0.08, z] })
  for (const [z, length] of [
    [-2.9, 0.9],
    [-1.6, 0.5],
    [-0.8, 0.5],
    [0.3, 0.3],
  ])
    base.box(kit.black, [0.05, 0.16, length], { at: [-6.79, 0.3, z] }, 0.02)

  const rows = [
    Array(14).fill(1),
    [...Array(13).fill(1), 1.5],
    [1.5, ...Array(13).fill(1)],
    [1.8, ...Array(11).fill(1), 1.7],
    [2.3, ...Array(10).fill(1), 2.2],
    [1, 1, 1, 1.25, 5.2, 1.25, 1, 1, 1, 1],
  ]
  rows.forEach((keys, row) => {
    const total = keys.reduce((sum, width) => sum + width, 0)
    const unit = 11.5 / total
    let x = -5.75
    keys.forEach((width, key) => {
      const size = width * unit
      const special = row === 3 && key === keys.length - 1
      base.box(
        special ? kit.blue : kit.dark,
        [size - 0.1, 0.13, row ? 0.68 : 0.4],
        { at: [x + size / 2, 0.66, -3.5 + row * 0.79 - (row ? 0.12 : 0)] },
        0.05
      )
      x += size
    })
  })
  for (const side of [-1, 1])
    for (let i = 0; i < 22; i++)
      base.rod(
        kit.black,
        0.045,
        0.02,
        {
          at: [side * 6.35, 0.65, -3.6 + i * 0.19],
        },
        8
      )

  const lid = createPart()
    .add(kit.steel, roundedSlab(13.6, 8.9, 0.26, 0.4), { at: [0, 4.45, -0.13] })
    .add(kit.black, roundedPlane(13.3, 8.6, 0.32), { at: [0, 4.45, 0.004] })
    .add(kit.photo(curbcheck.src), roundedPlane(12.8, 8, 0.12), {
      at: [0, 4.4, 0.012],
    })
    .rod(
      kit.dark,
      0.06,
      0.02,
      { at: [0, 8.57, 0.01], turn: [Math.PI / 2, 0, 0] },
      16
    )
    .build()
  const hinge = new THREE.Group()
  hinge.position.set(0, 0.62, -4.3)
  hinge.add(lid)

  const laptop = new THREE.Group()
  laptop.add(base.build(), hinge)
  laptop.position.set(-1.6, 0, -1.2)
  laptop.rotation.y = -0.12

  const phoneBody = createPart()
    .add(kit.steel, roundedSlab(3.5, 7.4, 0.4, 0.62, 0.1))
    .add(kit.black, roundedPlane(3.36, 7.26, 0.56), { at: [0, 0, 0.203] })
    .add(kit.photo(jesus.src), roundedPlane(3.16, 6.86, 0.42), {
      at: [0, 0, 0.21],
    })
    .add(kit.black, roundedPlane(0.95, 0.26, 0.13), { at: [0, 3.12, 0.216] })
    .box(kit.steel, [0.08, 0.95, 0.16], { at: [1.77, 0.6, 0] }, 0.03)
    .box(kit.steel, [0.08, 0.5, 0.16], { at: [-1.77, 1.9, 0] }, 0.03)
    .box(kit.steel, [0.08, 0.8, 0.16], { at: [-1.77, 0.7, 0] }, 0.03)
    .build()
  const stand = createPart()
    .rod(kit.dark, [1.75, 1.85], 0.3, { at: [0, 0.15, 0] }, 48)
    .ring(kit.lit, 1.78, 0.035, { at: [0, 0.3, 0], turn: [Math.PI / 2, 0, 0] })
    .box(kit.steel, [0.7, 3.6, 0.22], {
      at: [0, 0.2, -0.62],
      turn: [-0.16, 0, 0],
    })
    .box(kit.steel, [1.7, 0.2, 0.9], { at: [0, 0.9, 0.05] }, 0.08)
    .build()
  phoneBody.position.set(0, 4.75, 0.02)
  phoneBody.rotation.x = -0.16
  const phone = new THREE.Group()
  phone.add(stand, phoneBody)
  phone.position.set(7.2, 0, 3.4)
  phone.rotation.y = -0.36

  root.add(laptop, phone)
  return {
    root,
    height: 10.5,
    mold: [9.5, 6],
    pose(t) {
      laptop.position.y = -11 * (1 - during(t, 0, 0.55))
      // It comes up closed, then opens.
      hinge.rotation.x = Math.PI / 2 - (Math.PI / 2 + 0.3) * during(t, 0.38, 1)
      phone.position.y = -10 * (1 - during(t, 0.25, 0.85))
      phoneBody.position.y = 4.75 + 1.6 * (1 - during(t, 0.6, 1))
    },
  }
}
