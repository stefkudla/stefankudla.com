/**
 * Builds a model out of the ground's blocks. The model is measured into a grid
 * of small blocks, each the color of the part it stands for. They leave the
 * ground, stack up from the bottom into a rough version of it, and then turn
 * into the real thing as a line of light goes up through them.
 */
import * as THREE from 'three'
import { BLUE, INK } from '../field'
import { smooth } from './kit'

const SIZE = 0.5 // the side of a block, in columns
const STEP = 0.3 // how far apart the surface is sampled

const VERTEX = /* glsl */ `
attribute vec4 aBlock; // where it ends up, and a random number
attribute vec3 aColor;
uniform float uBuild, uSweep, uTall;
varying vec3 vNormalUp, vColor;
varying vec2 vFace;
varying float vLit, vSide;

float ease(float t) { t = clamp(t, 0., 1.); return t * t * (3. - 2. * t); }

void main() {
  float roll = aBlock.w;
  float other = fract(roll * 37.3);
  float late = .42 * (aBlock.y / uTall * .78 + roll * .22);
  float t = clamp((uBuild - late) / .3, 0., 1.);
  float up = ease(t * 1.35);
  float over = ease(t * 1.45 - .45);

  // It starts as a block of the ground, somewhere near, and goes up first.
  vec3 start = vec3(floor(aBlock.x * 1.25 + (roll - .5) * 7. + .5), 0., floor(aBlock.z * 1.3 + (other - .5) * 7. + .5));
  vec3 at = vec3(mix(start.x, aBlock.x, over), aBlock.y * up + sin(up * 3.14159) * .8, mix(start.z, aBlock.z, over));

  // Once the light has passed, the real thing is there instead.
  float left = smoothstep(uSweep - .7, uSweep + .1, aBlock.y);
  float side = mix(.8, ${(SIZE * 0.96).toFixed(
    2
  )}, up) * smoothstep(0., .08, t) * left;

  // It turns over once on the way.
  float turn = (1. - over) * 1.5708 * (other > .5 ? 1. : -1.);
  float c = cos(turn), s = sin(turn);
  mat3 tumble = mat3(c, s, 0., -s, c, 0., 0., 0., 1.);
  vNormalUp = tumble * normal;
  vFace = uv;
  vSide = side;
  vColor = aColor;
  vLit = max((1. - over) * .85, exp(-abs(aBlock.y - uSweep) * 1.6) * step(.001, uSweep));
  gl_Position = projectionMatrix * modelViewMatrix * vec4(at + tumble * (position * side), 1.);
}`

const FRAGMENT = /* glsl */ `
uniform vec3 uInk, uBlue;
varying vec3 vNormalUp, vColor;
varying vec2 vFace;
varying float vLit, vSide;

void main() {
  float light = .72 + .4 * max(vNormalUp.y, 0.) - .22 * abs(vNormalUp.x);
  vec2 edge = min(vFace, 1. - vFace) * vSide;
  vec2 px = fwidth(vFace * vSide) * 1.1;
  float line = 1. - min(smoothstep(0., px.x + .01, edge.x), smoothstep(0., px.y + .01, edge.y));
  vec3 color = max(vColor, vec3(.05, .07, .14)) * light;
  color = mix(color, color * .6 + vec3(.1, .14, .26), line * .6);
  vec3 lit = uBlue * light * 1.1 + line * vec3(.2, .24, .16);
  gl_FragColor = vec4(mix(color, lit, vLit), 1.);
}`

type Texel = (u: number, v: number) => ArrayLike<number>

/** Reads a material's color, or its picture's, as red, green and blue. */
const reader = (material: THREE.Material): Texel => {
  const { color, map } = material as THREE.MeshStandardMaterial
  const { r, g, b } = color.getRGB({ r: 0, g: 0, b: 0 }, THREE.SRGBColorSpace)
  const plain = [r, g, b]
  if (!map) return () => plain
  const image = map.image as HTMLImageElement | HTMLCanvasElement | undefined
  const unloaded = [0.05, 0.08, 0.16]
  if (!image?.width) return () => unloaded
  // Small, so that each block gets the average of what's behind it.
  const side = 32
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = side
  const context = canvas.getContext('2d')!
  context.drawImage(image, 0, 0, side, side)
  const { data } = context.getImageData(0, 0, side, side)
  const texel = [0, 0, 0]
  const cell = (t: number) =>
    Math.min(side - 1, Math.max(0, Math.floor(t * side)))
  return (u, v) => {
    const i = (cell(1 - v) * side + cell(u)) * 4
    for (let n = 0; n < 3; n++) texel[n] = data[i + n] / 255
    return texel
  }
}

const SPAN = 128 // more blocks than any model is wide

/**
 * Measures a model, as it stands in its parent: where its blocks are, and the
 * average color of the surface in each. It goes over every triangle, so it
 * keeps to plain numbers.
 */
const measure = (root: THREE.Object3D) => {
  const blocks = new Map<number, number[]>() // red, green, blue, weight
  root.updateWorldMatrix(true, true)
  const local = new THREE.Matrix4()
  if (root.parent) local.copy(root.parent.matrixWorld).invert()
  const place = new THREE.Matrix4()
  const corner = new THREE.Vector3()

  root.traverse(object => {
    if (!(object instanceof THREE.Mesh)) return
    const material = object.material as THREE.MeshStandardMaterial
    const read = reader(material)
    // A thin screen shares its blocks with the case behind it, and wins.
    const importance = material.map ? 40 : 1
    const geometry = object.geometry as THREE.BufferGeometry
    const { position, uv } = geometry.attributes
    place.multiplyMatrices(local, object.matrixWorld)
    const points = new Float32Array(position.count * 3)
    for (let i = 0; i < position.count; i++)
      corner
        .fromBufferAttribute(position, i)
        .applyMatrix4(place)
        .toArray(points, i * 3)

    const count = geometry.index?.count ?? position.count
    const vertex = (i: number) => (geometry.index ? geometry.index.getX(i) : i)
    for (let i = 0; i < count; i += 3) {
      const [i0, i1, i2] = [vertex(i), vertex(i + 1), vertex(i + 2)]
      const [a, b, c] = [i0 * 3, i1 * 3, i2 * 3]
      const [ax, ay, az] = [points[a], points[a + 1], points[a + 2]]
      const [bx, by, bz] = [
        points[b] - ax,
        points[b + 1] - ay,
        points[b + 2] - az,
      ]
      const [cx, cy, cz] = [
        points[c] - ax,
        points[c + 1] - ay,
        points[c + 2] - az,
      ]
      const area = Math.hypot(
        by * cz - bz * cy,
        bz * cx - bx * cz,
        bx * cy - by * cx
      )
      const longest = Math.sqrt(
        Math.max(
          bx * bx + by * by + bz * bz,
          cx * cx + cy * cy + cz * cz,
          (bx - cx) ** 2 + (by - cy) ** 2 + (bz - cz) ** 2
        )
      )
      const n = Math.max(1, Math.ceil(longest / STEP))
      const weight = (area / (n * n) + 1e-6) * importance
      for (let j = 0; j < n; j++)
        for (let k = 0; k < n - j; k++) {
          const u = (j + 1 / 3) / n
          const v = (k + 1 / 3) / n
          const y = Math.floor((ay + by * u + cy * v) / SIZE)
          if (y < 0) continue
          const x = Math.floor((ax + bx * u + cx * v) / SIZE) + SPAN / 2
          const z = Math.floor((az + bz * u + cz * v) / SIZE) + SPAN / 2
          const key = (y * SPAN + z) * SPAN + x
          let block = blocks.get(key)
          if (!block) blocks.set(key, (block = [0, 0, 0, 0]))
          const w = 1 - u - v
          const color = read(
            uv.getX(i0) * w + uv.getX(i1) * u + uv.getX(i2) * v,
            uv.getY(i0) * w + uv.getY(i1) * u + uv.getY(i2) * v
          )
          block[0] += color[0] * weight
          block[1] += color[1] * weight
          block[2] += color[2] * weight
          block[3] += weight
        }
    }
  })
  return [...blocks].map(([key, [r, g, b, weight]]) => ({
    at: [
      ((key % SPAN) - SPAN / 2 + 0.5) * SIZE,
      (Math.floor(key / SPAN / SPAN) + 0.5) * SIZE,
      ((Math.floor(key / SPAN) % SPAN) - SPAN / 2 + 0.5) * SIZE,
    ],
    color: [r / weight, g / weight, b / weight],
  }))
}

/**
 * `surface` is what the model's materials are clipped by: it hides whatever
 * is still blocks. `foot` is how high the model stands in the scene.
 */
export const createBlocks = (
  root: THREE.Object3D,
  surface: THREE.Plane,
  foot: number
) => {
  const box = new THREE.BoxGeometry(1, 1, 1)
  const geometry = new THREE.InstancedBufferGeometry()
  geometry.index = box.index
  for (const name of ['position', 'normal', 'uv'])
    geometry.setAttribute(name, box.getAttribute(name))

  const uniforms = {
    uBuild: { value: 0 },
    uSweep: { value: 0 },
    uTall: { value: 1 },
    uInk: { value: new THREE.Vector3(...INK) },
    uBlue: { value: new THREE.Vector3(...BLUE) },
  }
  const material = new THREE.ShaderMaterial({
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    uniforms,
  })
  const mesh = new THREE.Mesh(geometry, material)
  mesh.frustumCulled = false
  mesh.visible = false

  /** Again once a picture has loaded, for its colors. */
  const paint = () => {
    const blocks = measure(root)
    let seed = 7
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
    const instanced = (name: string, values: number[], length: number) =>
      geometry.setAttribute(
        name,
        new THREE.InstancedBufferAttribute(new Float32Array(values), length)
      )
    instanced(
      'aBlock',
      blocks.flatMap(({ at }) => [...at, random()]),
      4
    )
    instanced(
      'aColor',
      blocks.flatMap(({ color }) => color),
      3
    )
    geometry.instanceCount = blocks.length
    uniforms.uTall.value = blocks.reduce(
      (tall, { at }) => Math.max(tall, at[1]),
      1
    )
  }
  paint()

  surface.normal.set(0, -1, 0)
  return {
    mesh,
    paint,
    /** 0 is nothing yet, 1 is the finished model. */
    build(amount: number) {
      const sweep =
        amount <= 0.5
          ? 0
          : Math.min(1, (amount - 0.5) / 0.48) * (uniforms.uTall.value + 1.2)
      uniforms.uBuild.value = amount
      uniforms.uSweep.value = sweep
      mesh.visible = amount > 0 && amount < 1
      root.visible = amount > 0.5
      surface.constant = amount < 1 ? foot + sweep : 1e4
    },
    /** How much the ground gives up its blocks at this moment. */
    taken: (amount: number) =>
      smooth(amount / 0.12) * (1 - smooth((amount - 0.55) / 0.4)),
    destroy() {
      geometry.dispose()
      material.dispose()
    },
  }
}

export type Blocks = ReturnType<typeof createBlocks>
