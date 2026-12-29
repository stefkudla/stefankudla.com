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
import {
  BRIGHT,
  fill,
  lines,
  NIGHT,
  PALE,
  PANEL,
  photo,
  QUIET,
} from './screens'

/** A headless CMS: one store of content, feeding every screen. */
export const createContent = (kit: Kit): Model => {
  const root = new THREE.Group()

  const rack = createPart()
    .box(kit.navy, [5.4, 10, 5], { at: [0, 0.3, 0] }, 0.25)
    .box(kit.black, [4.7, 9.2, 0.1], { at: [0, 0.7, 2.48] }, 0.04)
  for (const x of [-2, 2])
    for (const z of [-1.8, 1.8])
      rack.rod(kit.rubber, 0.35, 0.4, { at: [x, 0.2, z] })
  // Its drawers: each holds one kind of content.
  for (let row = 0; row < 6; row++) {
    const y = 0.95 + row * 1.48
    rack
      .box(kit.slate, [4.4, 1.3, 0.3], { at: [0, y, 2.5] }, 0.07)
      .box(kit.steel, [1.5, 0.12, 0.2], { at: [-1, y + 0.36, 2.72] }, 0.05)
      .box(kit.white, [1.5, 0.34, 0.04], { at: [-1, y + 0.68, 2.65] }, 0.01)
    for (let i = 0; i < 9; i++)
      rack.box(kit.black, [0.08, 0.8, 0.04], {
        at: [0.35 + i * 0.13, y + 0.25, 2.65],
      })
    rack.rod(kit.lit, 0.08, 0.06, {
      at: [1.85, y + 0.86, 2.66],
      turn: [Math.PI / 2, 0, 0],
    })
  }
  for (let i = 0; i < 12; i++)
    rack.box(kit.black, [0.04, 0.12, 3.6], { at: [-2.7, 5 + i * 0.32, 0] })
  const store = rack.build()
  store.position.set(-6, 0, -1.4)
  store.rotation.y = 0.12
  // One drawer stands open, with its cards showing.
  const drawer = createPart()
    .box(kit.slate, [4.4, 1.3, 0.3], { at: [0, 0, 0] }, 0.07)
    .box(kit.steel, [1.5, 0.12, 0.2], { at: [-1, 0.36, 0.22] }, 0.05)
    .box(kit.white, [1.5, 0.34, 0.04], { at: [-1, 0.68, 0.15] }, 0.01)
    .box(kit.dark, [4, 0.1, 2.9], { at: [0, 0.1, -1.5] })
    .box(kit.dark, [0.1, 0.8, 2.9], { at: [-2, 0.1, -1.5] })
    .box(kit.dark, [0.1, 0.8, 2.9], { at: [2, 0.1, -1.5] })
  for (let i = 0; i < 8; i++)
    drawer.box(
      i % 3 === 1 ? kit.blue : kit.white,
      [3.4, 1.05 + (i % 2) * 0.12, 0.07],
      { at: [0, 0.2, -0.5 - i * 0.3], turn: [-0.14, 0, 0] },
      0.02
    )
  const open = drawer.build()
  store.add(open)

  /** The same article, laid out for whatever it's on. */
  const article = (w: number, h: number) =>
    kit.drawn(w, h, true, context => {
      const wide = w > h
      const edge = w * 0.07
      fill(context, NIGHT, 0, 0, w, h)
      fill(context, PANEL, 0, 0, w, h * 0.08)
      fill(context, PALE, edge, h * 0.028, w * 0.16, h * 0.026, 6)
      const picture = wide ? w * 0.44 : w - edge * 2
      photo(context, edge, h * 0.15, picture, wide ? h * 0.62 : h * 0.3)
      const x = wide ? edge * 1.7 + picture : edge
      const y = wide ? h * 0.15 : h * 0.5
      const room = w - x - edge
      const line = wide ? h * 0.024 : h * 0.014
      fill(context, PALE, x, y, room, line * 2, line)
      fill(context, PALE, x, y + line * 3, room * 0.7, line * 2, line)
      lines(context, QUIET, x, y + line * 7, room, wide ? 6 : 8, line)
      fill(
        context,
        BRIGHT,
        x,
        y + line * (wide ? 22 : 27),
        room * 0.4,
        line * 3,
        6
      )
    })
  const screen = (w: number, h: number, radius: number, border: number) =>
    createPart()
      .add(kit.steel, roundedSlab(w, h, 0.32, radius, 0.08))
      .add(kit.black, roundedPlane(w - 0.16, h - 0.16, radius - 0.06), {
        at: [0, 0, 0.165],
      })
      .add(
        article(Math.round(w * 110), Math.round(h * 110)),
        roundedPlane(
          w - border,
          h - border,
          Math.max(0.06, radius - border / 2)
        ),
        { at: [0, 0, 0.175] }
      )
      .build()
  const devices = (
    [
      {
        size: [8, 5.2],
        at: [2.6, 0, -2.6],
        up: 5.2,
        turn: -0.06,
        radius: 0.24,
      },
      { size: [3.7, 5.2], at: [8, 0, 0.4], up: 3.4, turn: -0.3, radius: 0.34 },
      { size: [2, 4.2], at: [2.7, 0, 3.6], up: 2.7, turn: -0.12, radius: 0.38 },
    ] as const
  ).map(({ size: [w, h], at, up, turn, radius }) => {
    const group = new THREE.Group()
    const face = screen(w, h, radius, 0.36)
    face.position.y = up
    face.rotation.x = -0.1
    group.add(
      face,
      createPart()
        .box(kit.steel, [w * 0.42, 0.18, 2], { at: [0, 0, -0.3] }, 0.07)
        .box(kit.steel, [0.7, up, 0.2], {
          at: [0, 0.05, -0.5],
          turn: [-0.04, 0, 0],
        })
        .build()
    )
    group.position.set(at[0], at[1], at[2])
    group.rotation.y = turn
    root.add(group)
    return group
  })

  // A cable to each, with the content going along it.
  const routes: Vec[][] = [
    [
      [-3.4, 0.14, -1.6],
      [-1.6, 0.14, -1],
      [0.4, 0.14, -1.9],
      [2.4, 0.14, -2.7],
    ],
    [
      [-3.4, 0.14, -0.6],
      [-0.6, 0.14, 0.5],
      [4, 0.14, 0.2],
      [7.8, 0.14, 0.4],
    ],
    [
      [-3.4, 0.14, 0.4],
      [-1.8, 0.14, 2.4],
      [0.6, 0.14, 2.6],
      [2.5, 0.14, 3.4],
    ],
  ]
  const cables = createPart()
  routes.forEach(route => cables.wire(kit.blue, 0.13, route))
  const wiring = cables.build()
  const parcels = routes.map(route => {
    const curve = new THREE.CatmullRomCurve3(
      route.map(point => new THREE.Vector3(...point))
    )
    const parcel = createPart()
      .box(kit.lit, [0.62, 0.42, 0.62], { at: [0, -0.1, 0] }, 0.08)
      .build()
    root.add(parcel)
    return { curve, parcel }
  })
  root.add(store, wiring)

  let ready = 0
  const send = (time: number) =>
    parcels.forEach(({ curve, parcel }, i) => {
      const along = (time * 0.28 + i * 0.37 + 0.3) % 1
      curve.getPoint(along, parcel.position)
      parcel.scale.setScalar(
        Math.max(0.001, ready * Math.min(1, Math.sin(along * Math.PI) * 4))
      )
      parcel.position.y += 0.1
    })
  return {
    root,
    height: 10.3,
    mold: [10.5, 6],
    pose(t) {
      store.position.y = -11 * (1 - during(t, 0, 0.6))
      const out = during(t, 0.55, 1)
      open.position.set(0, 0.95 + 4 * 1.48, 2.51 + 1.9 * out)
      devices.forEach((device, i) => {
        device.position.y =
          -9 * (1 - during(t, 0.2 + i * 0.09, 0.75 + i * 0.09))
      })
      wiring.position.y = -0.6 * (1 - during(t, 0.6, 0.85))
      ready = during(t, 0.85, 1)
      send(0)
    },
    live: send,
  }
}
