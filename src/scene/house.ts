/**
 * Stefan's studio, for the end of the homepage's scene: the same house as in the
 * career on the About page, built out of the columns the card came from.
 */
import * as THREE from 'three'
import { createBlocks } from './models/blocks'
import { createKit } from './models/kit'
import { createOffice } from './models/office'
import { studio, type Strip } from './studio'

const LOW = 0.25 // how high the ground is under it

const LIGHTS: Strip[] = [
  [0xdfe8ff, 8, [3, 12], [-10, 6, 5]],
  [0xdfe8ff, 6, [12, 3], [0, 11, 2]],
  [0x1966ff, 7, [3, 12], [10, 3, -2]],
  [0xdfe8ff, 2, [10, 5], [4, 4, 11]],
  [0x8fa6d8, 0.9, [16, 8], [-4, 1, 12]],
]

export const createHouse = (
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
  small: boolean
) => {
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFShadowMap
  renderer.shadowMap.autoUpdate = false

  // It's dark until the house is there, so it never falls on the mark or card.
  const sun = new THREE.DirectionalLight(0xdfe8ff, 0)
  sun.position.set(-9, 20, 10)
  sun.castShadow = true
  sun.shadow.mapSize.setScalar(small ? 1024 : 2048)
  Object.assign(sun.shadow.camera, {
    left: -17,
    right: 17,
    top: 17,
    bottom: -17,
    near: 1,
    far: 70,
  })
  sun.shadow.bias = -0.0006
  sun.shadow.normalBias = 0.03
  scene.add(sun)

  const build = () => {
    const environment = studio(renderer, LIGHTS)
    const surface = new THREE.Plane()
    const kit = createKit(environment, [surface], () => {})
    const model = createOffice(kit)
    const stand = new THREE.Group()
    stand.position.y = LOW
    stand.add(model.root)
    const blocks = createBlocks(model.root, surface, LOW)
    stand.add(blocks.mesh)
    const shade = new THREE.Mesh(
      new THREE.PlaneGeometry(40, 30),
      new THREE.ShadowMaterial({ color: 0x02030a, opacity: 0.75 })
    )
    shade.rotation.x = -Math.PI / 2
    shade.position.y = 0.03
    shade.receiveShadow = true
    stand.add(shade)
    stand.visible = false
    scene.add(stand)
    return { environment, kit, model, stand, blocks, shade }
  }
  let house: ReturnType<typeof build> | undefined
  // It's a few pages down, so it's built once everything else has started.
  const soon = setTimeout(() => (house ??= build()), 1500)
  let frames = 0

  return {
    /** `after` is how far past the card it is. Returns the blocks it has taken. */
    draw(after: number, time: number) {
      if (!after) {
        if (house) house.stand.visible = false
        return 0
      }
      house ??= build()
      const { blocks, model, stand } = house
      const built = Math.min(1, Math.max(0, (after - 0.42) / 0.54))
      blocks.build(built)
      stand.visible = built > 0
      sun.intensity = built > 0 ? 2.2 : 0
      // A phone draws the shadows every other frame. They're half the work.
      renderer.shadowMap.needsUpdate =
        built > 0 && (!small || frames++ % 2 === 0)
      model.live?.(time)
      return blocks.taken(built)
    },
    destroy() {
      clearTimeout(soon)
      if (!house) return
      house.shade.material.dispose()
      house.blocks.destroy()
      house.kit.destroy()
      house.environment.dispose()
    },
  }
}
