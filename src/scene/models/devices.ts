import * as THREE from 'three'
import curbcheck from '@/assets/projects/curbcheck-screen.webp'
import jesus from '@/assets/projects/jesus-screen.webp'
import {
  createPart,
  roundedPlane,
  roundedSlab,
  type Kit,
  type Model,
} from './kit'

/** For Projects: a laptop with CurbCheck open, and a phone with Jesus & Friends. */
export const createDevices = (kit: Kit): Model => {
  const root = new THREE.Group()

  // The laptop is 31.3 by 22.1 by 1.6 cm, at 2.3 cm to a unit.
  const WIDE = 13.6
  const DEEP = 9.62
  const DECK = 0.6 // the top of its lower half
  const off = kit.drawn(4, 4, true, context => {
    context.fillStyle = '#04060b'
    context.fillRect(0, 0, 4, 4)
  })
  const base = createPart()
    .add(
      kit.graphite,
      roundedSlab(WIDE, DEEP, 0.46, 0.5, 0.07).rotateX(-Math.PI / 2),
      { at: [0, DECK - 0.23, 0] }
    )
    // The well the keys sit in, and the trackpad with its fine gap.
    .add(off, roundedPlane(11.9, 5.05, 0.14).rotateX(-Math.PI / 2), {
      at: [0, DECK + 0.004, -1.72],
    })
    .add(kit.black, roundedPlane(5.84, 3.54, 0.2).rotateX(-Math.PI / 2), {
      at: [0, DECK + 0.004, 2.72],
    })
    .add(kit.graphite, roundedPlane(5.76, 3.46, 0.17).rotateX(-Math.PI / 2), {
      at: [0, DECK + 0.01, 2.72],
    })
    .rod(kit.black, 0.13, 11.4, {
      at: [0, DECK - 0.04, -DEEP / 2 + 0.06],
      turn: [0, 0, Math.PI / 2],
    })
    // The dip your thumb opens it with.
    .box(kit.black, [2.1, 0.09, 0.1], { at: [0, DECK - 0.1, 4.79] }, 0.03)
  for (const x of [-5.6, 5.6])
    for (const z of [-3.8, 3.8])
      base.rod(kit.rubber, 0.45, 0.16, { at: [x, 0.08, z] })
  // Its ports: power, two small ones and headphones.
  for (const [z, length] of [
    [-3.7, 0.7],
    [-2.6, 0.38],
    [-1.9, 0.38],
    [-1.1, 0.16],
  ])
    base.box(kit.black, [0.05, 0.15, length], { at: [-6.79, 0.31, z] }, 0.02)

  const rows = [
    [1.5, ...Array(13).fill(1)],
    [...Array(13).fill(1), 1.5],
    [1.5, ...Array(13).fill(1)],
    [1.8, ...Array(11).fill(1), 1.7],
    [2.3, ...Array(10).fill(1), 2.2],
    [1, 1, 1, 1.25, 5, 1.25, 1],
  ]
  const UNIT = 11.7 / 14.5
  const ROW = 0.815
  rows.forEach((keys, row) => {
    let x = -5.85
    const z = -1.72 + (row - 2.5) * ROW
    for (const width of keys) {
      base.box(
        kit.keycap,
        [width * UNIT - 0.09, 0.09, ROW - 0.09],
        { at: [x + (width * UNIT) / 2, DECK + 0.005, z] },
        0.04
      )
      x += width * UNIT
    }
  })
  // The arrows, half as tall, with up and down sharing one place.
  for (const [across, down] of [
    [0, 1],
    [1, -1],
    [1, 1],
    [2, 1],
  ])
    base.box(
      kit.keycap,
      [UNIT - 0.09, 0.09, ROW / 2 - 0.06],
      {
        at: [
          5.85 - (2.5 - across) * UNIT,
          DECK + 0.005,
          -1.72 + 2.5 * ROW + down * ROW * 0.25,
        ],
      },
      0.04
    )
  // A speaker either side of the keys.
  for (const side of [-1, 1])
    for (let i = 0; i < 30; i++)
      for (let k = 0; k < 3; k++)
        base.add(
          kit.black,
          new THREE.CircleGeometry(0.04, 6).rotateX(-Math.PI / 2),
          {
            at: [
              side * (6.18 + k * 0.13),
              DECK + 0.004,
              -4.15 + i * 0.165 + (k % 2) * 0.08,
            ],
          }
        )

  // The screen runs almost to the edge, with the camera in a notch.
  const TALL = 9.5
  const [seen, high] = [13.16, 8.225]
  const top = TALL - 0.17
  const lid = createPart()
    .add(kit.graphite, roundedSlab(WIDE, TALL, 0.17, 0.5, 0.05), {
      at: [0, TALL / 2, -0.085],
    })
    .add(off, roundedPlane(13.46, TALL - 0.14, 0.44), {
      at: [0, TALL / 2, 0.004],
    })
    .add(kit.photo(curbcheck.src), roundedPlane(seen, high, 0.1), {
      at: [0, top - 0.4 - high / 2, 0.012],
    })
    .add(
      kit.drawn(1316, 40, true, context => {
        // The bar beside the notch, in the page's own green-black.
        context.fillStyle = '#0b120f'
        context.fillRect(0, 0, 1316, 40)
        context.fillStyle = '#8b9790'
        for (const [x, width] of [
          [30, 54],
          [104, 30],
          [152, 34],
          [204, 34],
          [1130, 22],
          [1172, 22],
          [1214, 70],
        ])
          context.fillRect(x, 18, width, 5)
      }),
      new THREE.PlaneGeometry(seen, 0.4),
      { at: [0, top - 0.2, 0.011] }
    )
    .add(off, roundedPlane(1.75, 0.5, 0.12), {
      at: [0, top - 0.11, 0.016],
    })
    .add(kit.navy, new THREE.CircleGeometry(0.06, 16), {
      at: [0, top - 0.18, 0.02],
    })
    .build()
  const hinge = new THREE.Group()
  hinge.position.set(0, DECK + 0.02, -DEEP / 2 + 0.1)
  hinge.add(lid)

  const laptop = new THREE.Group()
  laptop.add(base.build(), hinge)
  laptop.position.set(-1.6, 0, -0.9)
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
  hinge.rotation.x = -0.3

  return {
    root,
    plot: [9.5, 6],
  }
}
