/**
 * Draws the scene behind each page's title: a field of columns, and on it a
 * model of what the page is about. Going to another page sends a wave across.
 * The old model comes apart into blocks and the new one is built from them.
 * After that nothing moves by itself.
 */
import * as THREE from 'three'
import { FRAGMENT } from './block'
import { BLUE, INK } from './field'
import { createBlocks, type Blocks } from './models/blocks'
import { createDesk } from './models/desk'
import { createDevices } from './models/devices'
import { createKit, during, smooth, type Kit, type Model } from './models/kit'
import { createMailbox } from './models/mailbox'
import { createTypewriter } from './models/typewriter'
import { createRenderer, fitTo, FOV } from './renderer'
import { studio, type Strip } from './studio'

const HALF = 22 // columns either side of the middle
const BACK = -20
const FRONT = 13
const LOW = 0.25
const GONE = 0.34 // when the old model has come apart
const START = 0.24 // when the new one starts going up

type Column = { x: number; z: number; roll: number }
type Ground = (column: Column) => number

/** Flat where the model stands, with a low city some way behind it. */
const city =
  (tall: number): Ground =>
  ({ z, roll }) =>
    LOW + smooth((-z - 9) / 6) * roll ** 3 * tall

type Page = {
  ground: Ground
  model?: (kit: Kit) => Model
  scale?: number
  /** Which version of the model, from 0 to 1. */
  detail?: number
}
export type Layout =
  | 'valley'
  | 'projects'
  | 'posts'
  | 'post'
  | 'about'
  | 'contact'

const PAGES: Record<Layout, Page> = {
  // Low in the middle and rising around it, as on the homepage.
  valley: {
    ground: ({ x, z, roll }) => {
      const far = Math.min(1, Math.max(0, (Math.hypot(x, z) - 6) / 14))
      return LOW + far * roll ** 3 * 8 * (z > 0 ? 0.1 : 1)
    },
  },
  projects: { ground: city(4), model: createDevices, scale: 1 },
  posts: { ground: city(3), model: createTypewriter, scale: 0.84 },
  // A single post is the same typewriter, further down the page.
  post: { ground: city(3), model: createTypewriter, scale: 0.84, detail: 1 },
  about: { ground: city(6), model: createDesk, scale: 0.76 },
  // Rings going out from the mailbox.
  contact: {
    ground: ({ x, z }) => {
      const d = Math.hypot(x, z)
      return LOW + smooth((d - 5) / 3) * (1 + Math.cos(d * 1.45)) * 0.42
    },
    model: createMailbox,
    scale: 0.92,
  },
}

const LIGHTS: Strip[] = [
  [0xdfe8ff, 8, [3, 12], [-10, 6, 5]],
  [0xdfe8ff, 6, [12, 3], [0, 11, 2]],
  [0x1966ff, 7, [3, 12], [10, 3, -2]],
  [0xdfe8ff, 2, [10, 5], [4, 4, 11]],
  [0x8fa6d8, 0.9, [16, 8], [-4, 1, 12]],
]

const VERTEX = /* glsl */ `
attribute vec3 aCell;    // x, z, and a random number
attribute float aFrom, aTo;
attribute float aLit;    // how lit it was when it set off
uniform float uMove;
uniform vec3 uPlot;      // half its width and depth, and how many blocks it has taken
varying vec3 vNormalUp;
varying vec2 vFace, vSize;
varying float vLit, vAway, vFoot, vBright;

void main() {
  // The wave runs from the left, a little ragged at its edge.
  float t = clamp(uMove * 1.9 - (aCell.x + 22.) / 44. * .75 - aCell.z * .15, 0., 1.);
  float moved = t * t * (3. - 2. * t);
  float crest = sin(t * 3.14159);
  float height = mix(aFrom, aTo, moved);
  vBright = smoothstep(.5, 1.6, height) * .7;

  // Where the model is going up, the ground gives its blocks and glows.
  vec2 past = abs(aCell.xy) - uPlot.xy;
  float taken = step(max(past.x, past.y), 0.) * uPlot.z;
  height = mix(height + crest * crest * .9, .06, taken);
  vec3 size = vec3(.8, height, .8);

  vec3 corner = vec3(position.x, position.y + .5, position.z) * size;
  vNormalUp = normal;
  vFace = normal.y > .5 ? position.xz + .5 : vec2((abs(normal.x) > .5 ? position.z : position.x) + .5, position.y + .5);
  vSize = normal.y > .5 ? size.xz : size.xy;
  vLit = clamp(max(aLit * (1. - moved) + crest * .45, taken * .4), 0., 1.);
  vFoot = smoothstep(-.6, 1.8, corner.y);
  float d = length(aCell.xy - vec2(0., -2.));
  vAway = max(smoothstep(13., 23., d), smoothstep(7., 13., aCell.y));
  gl_Position = projectionMatrix * viewMatrix * vec4(vec3(aCell.x, 0., aCell.y) + corner, 1.);
}`

/** A model on the field: how far it has arrived, and where that started. */
type Actor = {
  model: Model
  kit: Kit
  blocks: Blocks
  scale: number
  here: number
  from: number
  detail: number
  detailFrom: number
}

export const createSkyline = (
  canvas: HTMLCanvasElement,
  small: boolean,
  onChange: () => void
) => {
  const renderer = createRenderer(canvas)
  if (!renderer) return null
  renderer.setClearColor(0x000000, 0)
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.localClippingEnabled = true
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFShadowMap

  const columns: Column[] = []
  let seed = 7
  for (let z = BACK; z <= FRONT; z++)
    for (let x = -HALF; x <= HALF; x++) {
      seed = (seed * 16807) % 2147483647
      columns.push({ x, z, roll: seed / 2147483647 })
    }

  const box = new THREE.BoxGeometry(1, 1, 1)
  const geometry = new THREE.InstancedBufferGeometry()
  geometry.index = box.index
  geometry.setAttribute('position', box.getAttribute('position'))
  geometry.setAttribute('normal', box.getAttribute('normal'))
  geometry.setAttribute(
    'aCell',
    new THREE.InstancedBufferAttribute(
      new Float32Array(columns.flatMap(({ x, z, roll }) => [x, z, roll])),
      3
    )
  )
  const perColumn = (name: string) => {
    const attribute = new THREE.InstancedBufferAttribute(
      new Float32Array(columns.length),
      1
    )
    geometry.setAttribute(name, attribute)
    return attribute
  }
  const from = perColumn('aFrom')
  const to = perColumn('aTo')
  const lit = perColumn('aLit')
  geometry.instanceCount = columns.length

  const uniforms = {
    uMove: { value: 1 },
    uPlot: { value: new THREE.Vector3() },
    uInk: { value: new THREE.Vector3(...INK) },
    uBlue: { value: new THREE.Vector3(...BLUE) },
  }
  const field = new THREE.Mesh(
    geometry,
    new THREE.ShaderMaterial({
      vertexShader: VERTEX,
      fragmentShader: FRAGMENT,
      uniforms,
    })
  )
  field.frustumCulled = false

  const environment = studio(renderer, LIGHTS)

  const sun = new THREE.DirectionalLight(0xdfe8ff, 2.2)
  sun.position.set(-9, 20, 10)
  sun.castShadow = true
  sun.shadow.mapSize.setScalar(small ? 1024 : 2048)
  Object.assign(sun.shadow.camera, {
    left: -16,
    right: 16,
    top: 16,
    bottom: -16,
    near: 1,
    far: 60,
  })
  sun.shadow.bias = -0.0006
  sun.shadow.normalBias = 0.03
  const shade = new THREE.Mesh(
    new THREE.PlaneGeometry(60, 40),
    new THREE.ShadowMaterial({ color: 0x02030a, opacity: 0.75 })
  )
  shade.rotation.x = -Math.PI / 2
  shade.position.y = LOW + 0.03
  shade.receiveShadow = true

  const stand = new THREE.Group()
  stand.position.y = LOW
  const scene = new THREE.Scene()
  scene.add(field, sun, shade, stand)

  const look = new THREE.Vector3(0, 4.4, -0.5)
  const camera = new THREE.PerspectiveCamera(FOV, 1, 1, 140)
  const stood = new THREE.Vector3(-15, 15, 36).setLength(41).add(look)
  camera.position.copy(stood)
  camera.lookAt(look)
  const screen = new THREE.Vector3()
  const facing = new THREE.Vector3()

  // Models are built the first time their page is visited, then kept.
  const actors = new Map<(kit: Kit) => Model, Actor>()
  let lead: Actor | undefined
  let detail = 0

  const actorFor = (page: Page) => {
    if (!page.model) return undefined
    let actor = actors.get(page.model)
    if (!actor) {
      const surface = new THREE.Plane()
      const kit = createKit(environment, [surface], () => {
        blocks.paint()
        onChange()
      })
      const model = page.model(kit)
      const scale = page.scale ?? 1
      model.root.scale.setScalar(scale)
      const holder = new THREE.Group()
      holder.add(model.root)
      stand.add(holder)
      model.pose?.(page.detail ?? 0)
      const blocks = createBlocks(model.root, surface, LOW)
      holder.add(blocks.mesh)
      actor = {
        model,
        kit,
        blocks,
        scale,
        here: 0,
        from: 0,
        detail: 0,
        detailFrom: 0,
      }
      actors.set(page.model, actor)
    }
    return actor
  }

  return {
    /** Sets off from where everything is now, or from the ground `start`. */
    arrange(layout: Layout, start?: Layout) {
      const move = uniforms.uMove.value
      columns.forEach((column, i) => {
        if (start) {
          from.setX(i, PAGES[start].ground(column))
          lit.setX(i, 0)
        } else {
          // The same sum as the shader's, so a second click can't make them jump.
          const t = Math.min(
            1,
            Math.max(
              0,
              move * 1.9 - ((column.x + HALF) / 44) * 0.75 - column.roll * 0.15
            )
          )
          const moved = smooth(t)
          const crest = Math.sin(t * Math.PI)
          from.setX(
            i,
            from.getX(i) * (1 - moved) +
              to.getX(i) * moved +
              crest * crest * 0.9
          )
          lit.setX(i, Math.min(1, lit.getX(i) * (1 - moved) + crest * 0.45))
        }
        to.setX(i, PAGES[layout].ground(column))
      })
      from.needsUpdate = to.needsUpdate = lit.needsUpdate = true

      const page = PAGES[layout]
      const next = actorFor(page)
      for (const actor of actors.values()) {
        if (start) actor.here = 0
        actor.from = actor.here
        actor.detailFrom = actor.detail
      }
      lead = next
      detail = page.detail ?? 0
      if (next)
        uniforms.uPlot.value.set(
          next.model.plot[0] * next.scale,
          next.model.plot[1] * next.scale,
          0
        )
    },
    /** The model's screen, for whoever knows what's on it. */
    screen: () => lead?.model.screen,
    /**
     * Goes `near` to the model's screen, 0 to 1. At 1 the camera is square to
     * it, and a page of `width` by `height` pixels in the middle of a picture
     * `tall` pixels high lies exactly over the screen, from its top left.
     */
    approach(near: number, width: number, height: number, tall: number) {
      const target = lead?.model.screen
      if (!lead || !target) return
      const [across, down] = target.size.map(side => side * lead!.scale)
      const pixel = across / Math.max(width, (height * across) / down)
      screen
        .set(...target.at)
        .multiplyScalar(lead.scale)
        .setY(target.at[1] * lead.scale + LOW)
      screen.x += (width * pixel - across) / 2
      screen.y -= (height * pixel - down) / 2
      const away =
        (tall * pixel) / 2 / Math.tan(THREE.MathUtils.degToRad(FOV / 2))
      camera.position
        .copy(stood)
        .lerp(facing.copy(screen).setZ(screen.z + away), near)
      camera.lookAt(facing.lerpVectors(look, screen, near))
    },
    /**
     * `move` is how much of the change has happened, 0 to 1, and `yaw` how far
     * the model has turned toward the pointer.
     */
    draw(move: number, yaw: number) {
      uniforms.uMove.value = move
      const ramp = (from: number, to: number) =>
        Math.min(1, Math.max(0, (move - from) / (to - from)))
      uniforms.uPlot.value.z = 0
      for (const actor of actors.values()) {
        const { model, blocks, from } = actor
        if (actor !== lead) {
          actor.here = from * (1 - ramp(0, GONE))
        } else {
          // One that's already here, or half built, carries on from there.
          actor.here =
            from > 0 ? from + (1 - from) * ramp(0, 0.7) : ramp(START, 1)
          actor.detail =
            from > 0
              ? actor.detailFrom +
                (detail - actor.detailFrom) * during(move, 0.1, 0.9)
              : detail
          uniforms.uPlot.value.z = blocks.taken(actor.here)
        }
        blocks.build(actor.here)
        if (!actor.here) continue
        model.pose?.(actor.detail)
        model.root.parent!.rotation.y = yaw
      }
      renderer.render(scene, camera)
    },
    resize: fitTo(renderer, camera),
    destroy() {
      scene.traverse(object => {
        if (object instanceof THREE.Mesh) object.geometry.dispose()
      })
      field.material.dispose()
      shade.material.dispose()
      for (const { blocks, kit } of actors.values()) {
        blocks.destroy()
        kit.destroy()
      }
      environment.dispose()
      renderer.dispose()
    },
  }
}

export type City = NonNullable<ReturnType<typeof createSkyline>>
