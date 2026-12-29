/**
 * Draws the walk through the work history: a skyline with a tower for each
 * job, in order, and one floor for each month there. Act 0 is the whole
 * skyline and act 1 on is a tower each. A tower's floors light as you arrive,
 * and the blue line on the ground is how far along you are.
 *
 * The last tower is the job that's still being built, so it has a crane.
 */
import * as THREE from 'three'
import { BLUE, INK } from './field'
import { createRenderer, fitTo, FOV, type Scene } from './renderer'

const GAP = 13 // columns from one tower to the next
const STOREY = 0.36
const PATH = 5 // the row of columns that lights up as you go
const PLANNED = 9 // floors still to come on the last tower

const VERTEX = /* glsl */ `
attribute vec3 aAt;    // the middle of the box's foot
attribute vec3 aSize;
attribute vec4 aKind;  // turn, tower number or -1 for ground, order in the tower, random
uniform float uAct, uTime, uSince, uFade, uFront;
uniform vec3 uFocus, uPointer;
varying vec3 vNormalUp;
varying vec2 vFace, vSize;
varying float vLit, vAway, vFoot, vFloor;

float ease(float t) { t = clamp(t, 0., 1.); return t * t * (3. - 2. * t); }

void main() {
  vec3 at = aAt;
  vec3 size = aSize;
  bool ground = aKind.y < -.5;
  float d = length(at.xz - uFocus.xz);
  float ring = exp(-pow((d - uSince * 13.) * .42, 2.)) * exp(-uSince * .75);
  float lit = 0.;

  if (ground) {
    float swell = .5 + .5 * sin(at.x * .42 + uTime * .55) * sin(at.z * .37 - uTime * .4);
    float near = exp(-dot(at.xz - uPointer.xy, at.xz - uPointer.xy) * .07) * uPointer.z;
    size.y += swell * .35 + ring * 1.1 + near * 1.1;
    float path = 1. - step(.5, abs(at.z - ${PATH.toFixed(1)}));
    lit = path * smoothstep(.6, -.6, at.x - uFocus.x) * smoothstep(.0, .8, uAct);
    lit = max(lit, ring * .5 + near * .12);
  } else {
    float here = uAct - aKind.y;
    // Floors light from the ground up, and stay faintly lit once passed.
    lit = ease((here * 1.5 - .25 - aKind.z) * 5.);
    lit *= 1. - .82 * ease((here - 1.1) * 1.6);
    // From afar, before the walk starts, they all glow a little.
    lit = max(lit, .5 * (1. - ease(uAct * 1.6)));
    float wave = exp(-pow(aKind.z * 1.3 - .15 - fract(uTime * .16) * 1.6, 2.) * 60.);
    lit += wave * .3 * ease(here * 2. - 1.) * (1. - ease((here - 1.1) * 1.6));
  }

  vec3 corner = vec3(position.x, position.y + .5, position.z) * size;
  float c = cos(aKind.x), s = sin(aKind.x);
  corner.xz = mat2(c, s, -s, c) * corner.xz;
  vec3 turned = normal;
  turned.xz = mat2(c, s, -s, c) * turned.xz;

  vNormalUp = turned;
  vFace = normal.y > .5 ? position.xz + .5 : vec2((abs(normal.x) > .5 ? position.z : position.x) + .5, position.y + .5);
  vSize = normal.y > .5 ? size.xz : vec2(abs(normal.x) > .5 ? size.z : size.x, size.y);
  vLit = clamp(lit, 0., 1.2);
  vFloor = ground ? 0. : 1.;
  vFoot = ground ? smoothstep(-.6, 2.2, corner.y) : 1.;
  // The ground runs out into the dark, never to an edge.
  vAway = max(smoothstep(uFade * .45, uFade, d), smoothstep(uFront - 7., uFront, at.z));
  gl_Position = projectionMatrix * viewMatrix * vec4(at + corner, 1.);
}`

const FRAGMENT = /* glsl */ `
uniform vec3 uInk, uBlue;
varying vec3 vNormalUp;
varying vec2 vFace, vSize;
varying float vLit, vAway, vFoot, vFloor;

void main() {
  float top = step(.5, vNormalUp.y);
  float facing = abs(vNormalUp.x);
  vec3 steel = mix(vec3(.05, .07, .14), vec3(.105, .135, .235), top);
  steel = mix(steel, vec3(.075, .1, .185), facing * (1. - top));
  steel *= mix(1., 1.5, vFloor);

  vec2 edge = min(vFace, 1. - vFace) * vSize;
  vec2 px = fwidth(vFace * vSize) * 1.1;
  float line = 1. - min(smoothstep(0., px.x + .012, edge.x), smoothstep(0., px.y + .012, edge.y));
  vec3 color = mix(steel, vec3(.23, .29, .46), line * .7);

  vec3 lit = uBlue * mix(mix(.5, .74, facing), 1.12, top) + line * vec3(.22, .25, .14);
  color = mix(color, lit, vLit);
  color *= mix(vFoot, 1., top);
  gl_FragColor = vec4(mix(color, uInk, vAway), 1.);
}`

type Floor = { x?: number; z?: number; w: number; d: number; turn?: number }

/** Each takes how high up the tower a floor is, 0 to 1, and its number. */
const SHAPES: ((up: number, floor: number) => Floor)[] = [
  () => ({ w: 4.6, d: 3.6 }),
  up => {
    const step = up < 0.45 ? 0 : up < 0.75 ? 1 : 2
    return { w: 4.8 - step * 1.1, d: 4.8 - step * 1.1 }
  },
  up => ({ w: 3.9, d: 3.9, turn: up * 1.2 }),
  (_, floor) => {
    const side = Math.floor(floor / 3) % 2 ? 0.5 : -0.5
    return { w: 4.4, d: 4.4, x: side, z: -side }
  },
  up => ({ w: 5 - up * 1.7, d: 5 - up * 1.7, turn: up > 0.72 ? 0.785 : 0 }),
]
const SITE: Floor = { w: 4.8, d: 4.8 }

const smooth = (t: number) => {
  const c = Math.min(1, Math.max(0, t))
  return c * c * (3 - 2 * c)
}

type Point = [number, number, number]

/** The twelve edges of a box standing on `at`, as pairs of points. */
const edges = ([x, y, z]: Point, [w, h, d]: Point): Point[] => {
  const corner = (i: number): Point => [
    x + (i & 1 ? w : -w) / 2,
    y + (i & 2 ? h : 0),
    z + (i & 4 ? d : -d) / 2,
  ]
  return Array.from({ length: 8 }, (_, i) => i).flatMap(i =>
    [1, 2, 4]
      .filter(bit => !(i & bit))
      .flatMap(bit => [corner(i), corner(i | bit)])
  )
}

const lines = (points: Point[], opacity: number) =>
  new THREE.LineSegments(
    new THREE.BufferGeometry().setFromPoints(
      points.map(point => new THREE.Vector3(...point))
    ),
    new THREE.LineBasicMaterial({
      color: 0x7ba6ff,
      transparent: true,
      opacity,
      depthWrite: false,
    })
  )

/** A tower crane, drawn in lines like a plan. Its jib turns about the mast. */
const createCrane = (height: number) => {
  const mast: Point[] = []
  for (let y = 0; y < height; y += 0.8)
    mast.push(...edges([0, y, 0], [0.5, 0.8, 0.5]))
  const jib: Point[] = []
  for (let x = -2.4; x < 7; x += 0.8)
    jib.push(...edges([x + 0.4, height, 0], [0.8, 0.45, 0.45]))
  jib.push([0, height + 1.7, 0], [6.6, height + 0.45, 0])
  jib.push([0, height + 1.7, 0], [-2.4, height + 0.45, 0])
  jib.push([0, height + 0.45, 0], [0, height + 1.7, 0])
  jib.push([4.8, height, 0], [4.8, height - 2.2, 0])
  jib.push(...edges([4.8, height - 2.6, 0], [1.6, 0.36, 1.2]))
  jib.push(...edges([-2.2, height - 0.7, 0], [0.9, 0.8, 0.6]))
  const arm = lines(jib, 1)
  const crane = lines(mast, 0.85)
  crane.add(arm)
  return { crane, arm }
}

export const createCareer = (
  canvas: HTMLCanvasElement,
  floors: number[],
  small: boolean
): Scene | null => {
  const renderer = createRenderer(canvas)
  if (!renderer) return null
  renderer.setClearColor(new THREE.Color().setRGB(...INK), 0)

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(FOV, 1, 1, 260)
  const last = floors.length - 1
  const middle = (last * GAP) / 2

  // Every box in one draw: the towers' floors, then the ground.
  const at: number[] = []
  const size: number[] = []
  const kind: number[] = []
  floors.forEach((count, tower) => {
    for (let floor = 0; floor < count; floor++) {
      const up = count > 1 ? floor / (count - 1) : 1
      const {
        x = 0,
        z = 0,
        w,
        d,
        turn = 0,
      } = tower === last ? SITE : SHAPES[tower % SHAPES.length](up, floor)
      at.push(tower * GAP + x, 0.3 + floor * STOREY, z)
      size.push(w, STOREY * 0.86, d)
      kind.push(turn, tower, up, 0)
    }
  })
  let seed = 7
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const [side, back, front] = small ? [18, -20, 13] : [30, -28, 17]
  for (let z = back; z <= front; z++) {
    for (let x = -side; x <= last * GAP + side; x++) {
      const roll = random()
      const tower = Math.min(last, Math.max(0, Math.round(x / GAP)))
      const plaza = Math.abs(x - tower * GAP) <= 3 && Math.abs(z) <= 3
      const far = smooth((-z - 9) / 12)
      at.push(x, 0, z)
      size.push(0.8, plaza ? 0.05 : 0.2 + far * roll ** 3.5 * 8, 0.8)
      kind.push(0, -1, 0, roll)
    }
  }

  const box = new THREE.BoxGeometry(1, 1, 1)
  const geometry = new THREE.InstancedBufferGeometry()
  geometry.index = box.index
  geometry.setAttribute('position', box.getAttribute('position'))
  geometry.setAttribute('normal', box.getAttribute('normal'))
  const instanced = (name: string, values: number[], length: number) =>
    geometry.setAttribute(
      name,
      new THREE.InstancedBufferAttribute(new Float32Array(values), length)
    )
  instanced('aAt', at, 3)
  instanced('aSize', size, 3)
  instanced('aKind', kind, 4)
  geometry.instanceCount = at.length / 3

  const uniforms = {
    uAct: { value: 0 },
    uTime: { value: 0 },
    uSince: { value: 9 },
    uFade: { value: 60 },
    uFront: { value: front },
    uFocus: { value: new THREE.Vector3() },
    uPointer: { value: new THREE.Vector3() },
    uInk: { value: new THREE.Vector3(...INK) },
    uBlue: { value: new THREE.Vector3(...BLUE) },
  }
  const city = new THREE.Mesh(
    geometry,
    new THREE.ShaderMaterial({
      vertexShader: VERTEX,
      fragmentShader: FRAGMENT,
      uniforms,
    })
  )
  city.frustumCulled = false

  const built = 0.3 + floors[last] * STOREY
  const planned = lines(
    Array.from({ length: PLANNED }, (_, i) =>
      edges([0, built + i * STOREY, 0], [SITE.w, STOREY * 0.86, SITE.d])
    ).flat(),
    0.55
  )
  const { crane, arm } = createCrane(built + PLANNED * STOREY + 3)
  crane.position.set(last * GAP + 3.2, 0, -3.2)
  planned.position.x = last * GAP
  scene.add(city, planned, crane)

  /** Where the camera stands for an act, and what it looks at. */
  const views = [
    {
      look: new THREE.Vector3(middle + 6, 6, 0),
      from: [-0.3, 0.42, 1],
      tall: 46,
    },
    ...floors.map((count, tower) => {
      const height =
        tower === last ? built + PLANNED * STOREY + 3 : count * STOREY
      return {
        look: new THREE.Vector3(tower * GAP, height * 0.46, 0),
        // From the last tower you look back over all the others.
        from: tower === last ? [1, 0.34, 0.62] : [-0.42, 0.4, 1],
        tall: height * 1.12 + 7,
      }
    }),
  ].map(({ look, from, tall }) => ({
    look,
    fade: 34 + tall * 0.6,
    at: new THREE.Vector3(...from)
      .setLength(tall / 2 / Math.tan(THREE.MathUtils.degToRad(FOV / 2)))
      .add(look),
  }))
  // The first view takes in every tower, and the last looks back over them.
  views[0].fade = 95
  views[views.length - 1].fade = 75

  const look = new THREE.Vector3()

  return {
    draw({ act, time, since, pointer, spin }) {
      const from = Math.min(views.length - 2, Math.floor(act))
      const step = smooth(act - from)
      const [a, b] = [views[from], views[from + 1]]
      look.lerpVectors(a.look, b.look, step)
      camera.position.lerpVectors(a.at, b.at, step)
      camera.position
        .sub(look)
        .applyAxisAngle(
          THREE.Object3D.DEFAULT_UP,
          pointer.x * -0.12 + Math.sin(time * 0.25) * 0.035 + spin
        )
        .add(look)
      camera.position.y -= pointer.y * 1.6
      camera.lookAt(look)

      uniforms.uAct.value = act
      uniforms.uTime.value = time
      uniforms.uSince.value = since
      uniforms.uFocus.value.copy(look)
      uniforms.uFade.value = a.fade + (b.fade - a.fade) * step
      uniforms.uPointer.value.set(
        look.x + pointer.x * 11,
        pointer.y * 7 + 3,
        pointer.weight
      )
      arm.rotation.y = 3.6 + Math.sin(time * 0.3) * 0.7
      renderer.render(scene, camera)
    },
    resize: fitTo(renderer, camera),
    destroy() {
      scene.traverse(object => {
        if (
          object instanceof THREE.Mesh ||
          object instanceof THREE.LineSegments
        )
          object.geometry.dispose()
      })
      renderer.dispose()
    },
  }
}
