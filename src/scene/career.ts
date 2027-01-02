/**
 * Draws the walk through the work history: a street with a model for the kind
 * of work each job was, in order. Act 0 is the whole street and act 1 on is a
 * job each. As you leave the first view they all come apart into blocks, and
 * then each is built from the ground's blocks as you reach it.
 */
import * as THREE from 'three'
import type { Work } from '@/lib/profile'
import { FRAGMENT } from './block'
import { BLUE, INK } from './field'
import { createBlocks, type Blocks } from './models/blocks'
import { createBuilder } from './models/builder'
import { createContent } from './models/content'
import { createCourse } from './models/course'
import { createKit, smooth, type Kit, type Model } from './models/kit'
import { createOffice } from './models/office'
import { createPayments } from './models/payments'
import { createWebsite } from './models/website'
import { createRenderer, fitTo, FOV, type Scene } from './renderer'
import { studio, type Strip } from './studio'

/** Each model, and how much height the picture takes in to fit it, or on a
 * `phone` if it's too wide for one. `look`
 * is the middle of the picture, across and up, where that isn't the usual. */
const MODELS: Record<
  Work,
  {
    create: (kit: Kit) => Model
    tall: number
    phone?: number
    look?: [number, number]
  }
> = {
  courses: { create: createCourse, tall: 23.5 },
  websites: { create: createWebsite, tall: 21 },
  content: { create: createContent, tall: 24 },
  builder: { create: createBuilder, tall: 22.5 },
  payments: { create: createPayments, tall: 25, look: [-1.4, 5.6] },
  studio: { create: createOffice, tall: 21.5, phone: 28.5, look: [-0.2, 3.7] },
}

const GAP = 27 // columns from one model to the next
const LOW = 0.25
const PATH = 8 // the row of columns that lights up as you go

const LIGHTS: Strip[] = [
  [0xdfe8ff, 8, [3, 12], [-10, 6, 5]],
  [0xdfe8ff, 6, [12, 3], [0, 11, 2]],
  [0x1966ff, 7, [3, 12], [10, 3, -2]],
  [0xdfe8ff, 2, [10, 5], [4, 4, 11]],
  [0x8fa6d8, 0.9, [16, 8], [-4, 1, 12]],
]

const vertex = (count: number) => /* glsl */ `
attribute vec4 aCell;    // x, z, height, and which model it's nearest
uniform float uAct, uTime, uFade;
uniform vec3 uFocus, uPointer;
uniform vec3 uPlot[${count}]; // half its width and depth, and how many blocks it has taken
varying vec3 vNormalUp;
varying vec2 vFace, vSize;
varying float vLit, vAway, vFoot, vBright;

void main() {
  vec2 at = aCell.xy;
  float height = aCell.z;
  vec3 plot = uPlot[int(aCell.w)];
  vec2 past = abs(vec2(at.x - aCell.w * ${GAP.toFixed(1)}, at.y)) - plot.xy;
  float outside = max(past.x, past.y);

  // Around the models the ground breathes. Under them it lies still.
  float loose = smoothstep(.5, 4., outside);
  float d = length(at - uFocus.xz);
  float swell = .5 + .5 * sin(at.x * .42 + uTime * .55) * sin(at.y * .37 - uTime * .4);
  float near = exp(-dot(at - uPointer.xy, at - uPointer.xy) * .07) * uPointer.z;
  height += (swell * .35 + near * 1.1) * loose;

  float path = 1. - step(.5, abs(at.y - ${PATH.toFixed(1)}));
  float lit = path * smoothstep(.6, -.6, at.x - uFocus.x) * smoothstep(0., .8, uAct);
  lit = max(lit, near * .12 * loose);

  // Where a model is going up, the ground gives its blocks and glows.
  float taken = step(outside, 0.) * plot.z;
  height = mix(height, .06, taken);
  lit = max(lit, taken * .4);
  vec3 size = vec3(.8, height, .8);

  vec3 corner = vec3(position.x, position.y + .5, position.z) * size;
  vNormalUp = normal;
  vFace = normal.y > .5 ? position.xz + .5 : vec2((abs(normal.x) > .5 ? position.z : position.x) + .5, position.y + .5);
  vSize = normal.y > .5 ? size.xz : size.xy;
  vLit = clamp(lit, 0., 1.);
  vBright = 0.;
  vFoot = smoothstep(-.6, 2.2, corner.y);
  // The ground runs out into the dark, never to an edge.
  vAway = max(smoothstep(uFade * .4, uFade, d), smoothstep(13., 21., at.y));
  gl_Position = projectionMatrix * viewMatrix * vec4(vec3(at.x, 0., at.y) + corner, 1.);
}`

type Actor = {
  model: Model
  stand: THREE.Group
  blocks: Blocks
  shade: THREE.Mesh
}

export const createCareer = (
  canvas: HTMLCanvasElement,
  jobs: Work[],
  small: boolean
): Scene | null => {
  const renderer = createRenderer(canvas)
  if (!renderer) return null
  renderer.setClearColor(new THREE.Color().setRGB(...INK), 0)
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.localClippingEnabled = true
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFShadowMap

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(FOV, 1, 1, 320)
  const last = jobs.length - 1

  // The ground, all in one draw.
  const cells: number[] = []
  let seed = 7
  const side = small ? 16 : 34
  for (let z = small ? -22 : -30; z <= 21; z++)
    for (let x = -side; x <= last * GAP + side; x++) {
      seed = (seed * 16807) % 2147483647
      const roll = seed / 2147483647
      const nearest = Math.min(last, Math.max(0, Math.round(x / GAP)))
      const far = smooth((-z - 11) / 9)
      cells.push(x, z, LOW + far * roll ** 3 * 8, nearest)
    }
  const box = new THREE.BoxGeometry(1, 1, 1)
  const geometry = new THREE.InstancedBufferGeometry()
  geometry.index = box.index
  geometry.setAttribute('position', box.getAttribute('position'))
  geometry.setAttribute('normal', box.getAttribute('normal'))
  geometry.setAttribute(
    'aCell',
    new THREE.InstancedBufferAttribute(new Float32Array(cells), 4)
  )
  geometry.instanceCount = cells.length / 4

  const uniforms = {
    uAct: { value: 0 },
    uTime: { value: 0 },
    uFade: { value: 60 },
    uFocus: { value: new THREE.Vector3() },
    uPointer: { value: new THREE.Vector3() },
    uPlot: { value: jobs.map(() => new THREE.Vector3(10, 7, 0)) },
    uInk: { value: new THREE.Vector3(...INK) },
    uBlue: { value: new THREE.Vector3(...BLUE) },
  }
  const ground = new THREE.Mesh(
    geometry,
    new THREE.ShaderMaterial({
      vertexShader: vertex(jobs.length),
      fragmentShader: FRAGMENT,
      uniforms,
    })
  )
  ground.frustumCulled = false

  const sun = new THREE.DirectionalLight(0xdfe8ff, 2.2)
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
  // The ones before and after stand back in the dark.
  const fog = new THREE.Fog(new THREE.Color().setRGB(...INK), 50, 90)
  scene.fog = fog
  scene.add(ground, sun, sun.target)

  const environment = studio(renderer, LIGHTS)
  const shadow = new THREE.ShadowMaterial({
    color: 0x02030a,
    opacity: 0.75,
    fog: false,
  })
  const kits: Kit[] = []
  const actors: Actor[] = []

  /** Builds the next model. One a frame, so that the page never stalls. */
  const buildNext = () => {
    const index = actors.length
    // Each has its own, because each is built at its own time.
    const surface = new THREE.Plane()
    const kit = createKit(environment, [surface], () => {})
    const model = MODELS[jobs[index]].create(kit)
    const stand = new THREE.Group()
    stand.position.set(index * GAP, LOW, 0)
    stand.add(model.root)
    const blocks = createBlocks(model.root, surface, LOW)
    stand.add(blocks.mesh)
    const shade = new THREE.Mesh(new THREE.PlaneGeometry(GAP, 24), shadow)
    shade.rotation.x = -Math.PI / 2
    shade.position.set(index * GAP, LOW + 0.03, 0)
    shade.receiveShadow = true
    scene.add(stand, shade)
    uniforms.uPlot.value[index].set(...model.plot, 0)
    kits.push(kit)
    actors.push({ model, stand, blocks, shade })
  }

  /** Where the camera stands for an act, and what it looks at. */
  const middle = (last * GAP) / 2
  const view = (
    look: THREE.Vector3,
    from: [number, number, number],
    tall: number,
    fade: number
  ) => ({
    look,
    fade,
    at: new THREE.Vector3(...from)
      .setLength(tall / 2 / Math.tan(THREE.MathUtils.degToRad(FOV / 2)))
      .add(look),
  })
  const views = [
    small
      ? view(new THREE.Vector3(GAP * 0.7, 4, 0), [-0.7, 0.42, 1], 34, 80)
      : view(new THREE.Vector3(middle - 2, 5, 0), [-1, 0.44, 0.5], 50, 170),
    ...jobs.map((job, i) => {
      const { tall, phone = tall, look: [x, y] = [0, 4.7] } = MODELS[job]
      return view(
        new THREE.Vector3(i * GAP + x, y, 0),
        [i % 2 ? -0.5 : -0.3, 0.4, 1],
        small ? phone : tall,
        46
      )
    }),
  ]
  const look = new THREE.Vector3()
  // A phone draws the shadows every other frame. They're half the work.
  renderer.shadowMap.autoUpdate = !small
  let frames = 0

  return {
    draw({ act, time, pointer }) {
      renderer.shadowMap.needsUpdate = frames++ % 2 === 0
      if (actors.length < jobs.length) buildNext()

      const from = Math.min(views.length - 2, Math.floor(act))
      const step = smooth(act - from)
      const [a, b] = [views[from], views[from + 1]]
      look.lerpVectors(a.look, b.look, step)
      camera.position.lerpVectors(a.at, b.at, step)
      camera.position
        .sub(look)
        .applyAxisAngle(
          THREE.Object3D.DEFAULT_UP,
          pointer.x * -0.12 + Math.sin(time * 0.25) * 0.035
        )
        .add(look)
      camera.position.y -= pointer.y * 1.6
      camera.lookAt(look)
      const away = camera.position.distanceTo(look)
      fog.near = away + 12
      fog.far = away + 12 + a.fade + (b.fade - a.fade) * step

      sun.target.position.set(look.x, 0, 0)
      sun.position.set(look.x - 9, 20, 10)

      actors.forEach(({ model, stand, blocks, shade }, i) => {
        const job = i + 1
        const built =
          act < 0.4
            ? 1 - Math.min(1, Math.max(0, (act - 0.04) / 0.34))
            : Math.min(1, Math.max(0, (act - job + 0.72) / 0.68))
        blocks.build(built)
        uniforms.uPlot.value[i].z = blocks.taken(built)
        stand.visible = shade.visible =
          built > 0 && (act < 1 || Math.abs(act - job) < 2.2)
        if (built > 0.5) model.live?.(time)
      })

      uniforms.uAct.value = act
      uniforms.uTime.value = time
      uniforms.uFocus.value.copy(look)
      uniforms.uFade.value = a.fade + (b.fade - a.fade) * step
      uniforms.uPointer.value.set(
        look.x + pointer.x * 14,
        pointer.y * 8 + 5,
        pointer.weight
      )
      renderer.render(scene, camera)
    },
    resize: fitTo(renderer, camera),
    destroy() {
      scene.traverse(object => {
        if (object instanceof THREE.Mesh) object.geometry.dispose()
      })
      ground.material.dispose()
      shadow.dispose()
      actors.forEach(({ blocks }) => blocks.destroy())
      kits.forEach(kit => kit.destroy())
      environment.dispose()
      renderer.dispose()
    },
  }
}
