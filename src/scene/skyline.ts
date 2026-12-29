/**
 * Draws the city behind each page's title. Every page arranges the same
 * columns its own way, and going to another page sends a wave across that
 * rearranges them. Between pages it's still, so nothing needs drawing.
 */
import * as THREE from 'three'
import { FRAGMENT } from './block'
import { BLUE, INK } from './field'
import { createRenderer, fitTo, FOV } from './renderer'

export type Layout =
  | 'valley'
  | 'projects'
  | 'posts'
  | 'post'
  | 'about'
  | 'contact'

const HALF = 22 // columns either side of the middle
const BACK = -20
const FRONT = 13

const VERTEX = /* glsl */ `
attribute vec3 aCell;            // x, z, and a random number
attribute vec2 aFrom, aTo;       // height, and how lit
uniform float uMove;
varying vec3 vNormalUp;
varying vec2 vFace, vSize;
varying float vLit, vAway, vFoot, vBright;

void main() {
  // The wave runs from the left, a little ragged at its edge.
  float t = clamp(uMove * 1.9 - (aCell.x + 22.) / 44. * .75 - aCell.z * .15, 0., 1.);
  float moved = t * t * (3. - 2. * t);
  float crest = sin(t * 3.14159);
  vec2 state = mix(aFrom, aTo, moved);
  vec3 size = vec3(.8, state.x + crest * crest * .9, .8);
  vec3 corner = vec3(position.x, position.y + .5, position.z) * size;
  vNormalUp = normal;
  vFace = normal.y > .5 ? position.xz + .5 : vec2((abs(normal.x) > .5 ? position.z : position.x) + .5, position.y + .5);
  vSize = normal.y > .5 ? size.xz : vec2(.8, size.y);
  vLit = clamp(state.y + crest * .45, 0., 1.);
  vBright = smoothstep(.5, 1.6, state.x) * .7;
  vFoot = smoothstep(-.6, 1.8, corner.y);
  float d = length(aCell.xy - vec2(0., -2.));
  vAway = max(smoothstep(13., 23., d), smoothstep(6., 13., aCell.y));
  gl_Position = projectionMatrix * viewMatrix * vec4(vec3(aCell.x, 0., aCell.y) + corner, 1.);
}`

type Column = { x: number; z: number; roll: number }
const LOW = 0.25

/** Whether a column stands in a block with this middle and half size. */
const within = ({ x, z }: Column, cx: number, cz: number, w: number, d = w) =>
  Math.abs(x - cx) <= w && Math.abs(z - cz) <= d

/** Each gives a column its height, and how lit it is. */
const LAYOUTS: Record<Layout, (column: Column) => [number, number?]> = {
  // Low in the middle and rising around it, as on the homepage.
  valley: ({ x, z, roll }) => {
    const far = Math.min(1, Math.max(0, (Math.hypot(x, z) - 6) / 14))
    return [LOW + far * roll ** 3 * 8 * (z > 0 ? 0.1 : 1)]
  },
  // Things that have been built, and the latest one lit.
  projects: column => {
    if (within(column, -7, -3, 2)) return [3.2]
    if (within(column, 0, -6, 2, 1)) return [6.5]
    if (within(column, 1, 2, 2)) return [2.6, 1]
    if (within(column, 8, -2, 1, 3)) return [4.4]
    if (within(column, -4, 4, 1)) return [1.2]
    if (within(column, 8, 5, 2, 1)) return [1.4]
    return [LOW]
  },
  // Lines of writing, with a heading over each few.
  posts: ({ x, z }) => {
    const line = z + 10
    if (line < 0 || line > 17 || line % 2 || x < -10) return [LOW]
    const heading = line % 6 === 0
    const length = heading ? 9 : 20 - ((line * 7) % 6)
    if (x + 10 >= length) return [LOW]
    return heading ? [1.9, line === 6 ? 1 : 0] : [0.85]
  },
  // One sheet of it, up close.
  post: column => {
    if (!within(column, 0, -1, 8, 7)) return [LOW]
    const { x, z } = column
    if (z === -6 && x > -7 && x < 3) return [2.6, 1]
    if (z > -4 && z < 5 && z % 2 === 0 && x > -7 && x < 6 - (z & 4))
      return [1.8]
    return [1.1]
  },
  // A skyline, for the walk through the work history below it.
  about: column => {
    const towers = [3, 11, 3.6, 2.4, 6]
    for (const [i, height] of towers.entries())
      if (within(column, i * 5 - 11, -3, 1)) return [height]
    if (within(column, 14, -3, 1)) return [1.2, 1]
    return [LOW + (column.z < -9 ? column.roll ** 3 * 5 : 0)]
  },
  // Rings going out from one lit point.
  contact: ({ x, z }) => {
    const d = Math.hypot(x, z + 1)
    if (d < 1.6) return [4.6, 1]
    return [LOW + (1 + Math.cos(d * 1.45)) * 1.1 * Math.exp(-d * 0.07)]
  },
}

export const createSkyline = (canvas: HTMLCanvasElement) => {
  const renderer = createRenderer(canvas)
  if (!renderer) return null
  renderer.setClearColor(0x000000, 0)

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
  const state = () =>
    new THREE.InstancedBufferAttribute(new Float32Array(columns.length * 2), 2)
  const from = state()
  const to = state()
  geometry.setAttribute('aFrom', from)
  geometry.setAttribute('aTo', to)
  geometry.instanceCount = columns.length

  const uniforms = {
    uMove: { value: 1 },
    uInk: { value: new THREE.Vector3(...INK) },
    uBlue: { value: new THREE.Vector3(...BLUE) },
  }
  const mesh = new THREE.Mesh(
    geometry,
    new THREE.ShaderMaterial({
      vertexShader: VERTEX,
      fragmentShader: FRAGMENT,
      uniforms,
    })
  )
  mesh.frustumCulled = false
  const scene = new THREE.Scene()
  scene.add(mesh)

  const look = new THREE.Vector3(0, 1.6, -1)
  const camera = new THREE.PerspectiveCamera(FOV, 1, 1, 140)
  camera.position.set(-17, 21, 36).setLength(46).add(look)
  camera.lookAt(look)

  const fill = (attribute: THREE.InstancedBufferAttribute, layout: Layout) => {
    columns.forEach((column, i) => {
      const [height, lit = 0] = LAYOUTS[layout](column)
      attribute.setXY(i, height, lit)
    })
    attribute.needsUpdate = true
  }

  return {
    /** Sets off from where the columns are now, or from the layout `start`. */
    arrange(layout: Layout, start?: Layout) {
      if (start) fill(from, start)
      else {
        // The same sum as the shader's, so a second click can't make them jump.
        columns.forEach(({ x, roll }, i) => {
          const t = Math.min(
            1,
            Math.max(
              0,
              uniforms.uMove.value * 1.9 -
                ((x + HALF) / 44) * 0.75 -
                roll * 0.15
            )
          )
          const moved = t * t * (3 - 2 * t)
          const crest = Math.sin(t * Math.PI)
          const mix = (a: number, b: number) => a + (b - a) * moved
          from.setXY(
            i,
            mix(from.getX(i), to.getX(i)) + crest * crest * 0.9,
            Math.min(1, mix(from.getY(i), to.getY(i)) + crest * 0.45)
          )
        })
        from.needsUpdate = true
      }
      fill(to, layout)
    },
    /** `move` is how much of the change has happened, 0 to 1. */
    draw(move: number) {
      uniforms.uMove.value = move
      renderer.render(scene, camera)
    },
    resize: fitTo(renderer, camera),
    destroy() {
      geometry.dispose()
      mesh.material.dispose()
      renderer.dispose()
    },
  }
}

export type City = NonNullable<ReturnType<typeof createSkyline>>
