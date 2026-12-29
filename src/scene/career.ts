/**
 * Draws the walk through the work history: a street with a model for the kind
 * of work each job was, in order. Act 0 is the whole street and act 1 on is a
 * job each. As you leave the first view they all go back into the ground, and
 * then each rises out of its mold as you reach it, like the homepage's card.
 */
import * as THREE from 'three'
import type { Work } from '@/lib/profile'
import { FRAGMENT } from './block'
import { BLUE, INK } from './field'
import { createBuilder } from './models/builder'
import { createContent } from './models/content'
import { createCourse } from './models/course'
import { createKit, during, smooth, type Kit, type Model } from './models/kit'
import { createOffice } from './models/office'
import { createPayments } from './models/payments'
import { createWebsite } from './models/website'
import { createRenderer, fitTo, FOV, type Scene } from './renderer'
import { studio, type Strip } from './studio'

/** Each model, and how much height the picture takes in to fit it. */
const MODELS: Record<Work, { create: (kit: Kit) => Model; tall: number }> = {
  courses: { create: createCourse, tall: 23.5 },
  websites: { create: createWebsite, tall: 21 },
  content: { create: createContent, tall: 24 },
  builder: { create: createBuilder, tall: 22.5 },
  payments: { create: createPayments, tall: 23 },
  studio: { create: createOffice, tall: 24 },
}

const GAP = 27 // columns from one model to the next
const LOW = 0.25
const MOLD = 1.4 // how high a mold stands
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
uniform float uAct, uTime, uSince, uFade;
uniform vec3 uFocus, uPointer;
uniform vec3 uMold[${count}]; // half its width and depth, and how far up it is
varying vec3 vNormalUp;
varying vec2 vFace, vSize;
varying float vLit, vAway, vFoot, vBright;

void main() {
  vec2 at = aCell.xy;
  float height = aCell.z;
  vec3 molded = uMold[int(aCell.w)];
  vec2 past = abs(vec2(at.x - aCell.w * ${GAP.toFixed(1)}, at.y)) - molded.xy;
  float outside = max(past.x, past.y);

  // Around the models the ground breathes. Under them it lies still.
  float loose = smoothstep(.5, 4., outside);
  float d = length(at - uFocus.xz);
  float ring = exp(-pow((d - uSince * 15.) * .42, 2.)) * exp(-uSince * .75);
  float swell = .5 + .5 * sin(at.x * .42 + uTime * .55) * sin(at.y * .37 - uTime * .4);
  float near = exp(-dot(at - uPointer.xy, at - uPointer.xy) * .07) * uPointer.z;
  height += (swell * .35 + ring * 1.1 + near * 1.1) * loose;

  float path = 1. - step(.5, abs(at.y - ${PATH.toFixed(1)}));
  float lit = path * smoothstep(.6, -.6, at.x - uFocus.x) * smoothstep(0., .8, uAct);
  lit = max(lit, ring * .5 + near * .12 * loose);

  // In a mold they close up, stand level and light.
  float mold = step(outside, 0.) * molded.z;
  height = mix(height, ${MOLD.toFixed(2)}, mold);
  lit = max(lit, mold);
  float side = mix(.8, 1., mold);
  vec3 size = vec3(side, height, side);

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
  surface: THREE.Plane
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
    uSince: { value: 9 },
    uFade: { value: 60 },
    uFocus: { value: new THREE.Vector3() },
    uPointer: { value: new THREE.Vector3() },
    uMold: { value: jobs.map(() => new THREE.Vector3(10, 7, 0)) },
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
    // Each has its own surface: nothing of it shows below its mold's top.
    const surface = new THREE.Plane(new THREE.Vector3(0, 1, 0), -LOW)
    const kit = createKit(environment, [surface], () => {})
    const model = MODELS[jobs[index]].create(kit)
    const stand = new THREE.Group()
    stand.position.set(index * GAP, LOW, 0)
    stand.add(model.root)
    const shade = new THREE.Mesh(new THREE.PlaneGeometry(GAP, 24), shadow)
    shade.rotation.x = -Math.PI / 2
    shade.position.x = index * GAP
    shade.receiveShadow = true
    scene.add(stand, shade)
    uniforms.uMold.value[index].set(...model.mold, 0)
    kits.push(kit)
    actors.push({ model, stand, surface, shade })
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
    ...jobs.map((job, i) =>
      view(
        new THREE.Vector3(i * GAP, 4.7, 0),
        [i % 2 ? -0.5 : -0.3, 0.4, 1],
        MODELS[job].tall,
        46
      )
    ),
  ]
  const look = new THREE.Vector3()

  return {
    draw({ act, time, since, pointer, spin }) {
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

      const sinking = during(act, 0.08, 0.36)
      actors.forEach(({ model, stand, surface, shade }, i) => {
        const job = i + 1
        const { root, height, pose, live } = model
        const here = Math.min(1, Math.max(0, (act - job + 0.62) / 0.58))
        const mold =
          act < 0.36
            ? during(act, 0, 0.1)
            : Math.max(
                1 - during(act, 0.36, 0.5),
                during(act, job - 0.82, job - 0.64)
              ) *
              (1 - during(act, job - 0.26, job - 0.02))
        uniforms.uMold.value[i].z = mold
        const top = LOW + 0.02 + (MOLD - LOW) * mold
        surface.constant = -top
        shade.position.y = top + 0.02

        const first = act < 0.36
        stand.visible = shade.visible =
          (first || here > 0.001) && (act < 1 || Math.abs(act - job) < 2.2)
        if (!stand.visible) return
        root.position.y = 0
        pose(first ? 1 : here, 0)
        if (first || here === 1) live?.(time)
        // On the way out of the first view they go down whole.
        if (first) root.position.y -= height * 1.15 * sinking
        stand.rotation.y = spin
      })

      uniforms.uAct.value = act
      uniforms.uTime.value = time
      uniforms.uSince.value = since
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
      kits.forEach(kit => kit.destroy())
      environment.dispose()
      renderer.dispose()
    },
  }
}
