/**
 * Draws the homepage's scene: the SK monogram in steel with one lit stem,
 * standing on the field of columns. This file only draws; `components/Stage`
 * decides when, and how far along the story is.
 */
import * as THREE from 'three'
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js'
import { LOGO_PIECES, type LogoPiece } from '@/lib/logo'
import { BLUE, createField } from './field'

export type Frame = {
  /** 0 the monogram, 1 the waveform, 2 the card, and anything between. */
  act: number
  /** Seconds of motion so far. Pausing stops it. */
  time: number
  /** Seconds since the last ring of light left the stem. */
  since: number
  /** The pointer over the picture, -1 to 1 on each axis, and how much it counts. */
  pointer: { x: number; y: number; weight: number }
  /** Extra turn of the monogram, in radians, after a click. */
  spin: number
}

/** Where the picture sits in the canvas, in CSS pixels: its center and its height. */
export type Placement = { x: number; y: number; height: number }

const FOV = 30 // degrees, top to bottom of the picture
const SCALE = 11 / 4060 // the monogram stands 11 columns tall
const STEM_X = 2180
const FOOT = 530
const STEM = new THREE.Color(0x5b9bff)
const WHITE = new THREE.Color(0xffffff)

type View = { at: [number, number, number]; look: [number, number, number] }
const VIEWS: View[] = [
  { at: [-6, 6.4, 34], look: [1.1, 5, 0] },
  { at: [10, 9, 36], look: [0, 3.9, 0] },
  { at: [-13, 43, 40], look: [0, 0.6, 0] },
]

const smooth = (t: number) => {
  const c = Math.min(1, Math.max(0, t))
  return c * c * (3 - 2 * c)
}

/** A dark studio with a few strip lights, for the steel to reflect. */
const studio = (renderer: THREE.WebGLRenderer) => {
  const room = new THREE.Scene()
  room.background = new THREE.Color(0x05070f)
  const strip = (
    color: number,
    power: number,
    size: [number, number],
    at: [number, number, number]
  ) => {
    const light = new THREE.Mesh(
      new THREE.PlaneGeometry(...size),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(color).multiplyScalar(power),
        side: THREE.DoubleSide,
      })
    )
    light.position.set(...at)
    light.lookAt(0, 0, 0)
    room.add(light)
  }
  strip(0xdfe8ff, 9, [2, 12], [-9, 4, 5])
  strip(0xdfe8ff, 5, [10, 1.6], [2, 10, 3])
  strip(0xdfe8ff, 7, [9, 9], [0, 12, 0])
  strip(0x1966ff, 9, [2.5, 12], [10, 2, -2])
  strip(0xdfe8ff, 2.2, [2.4, 12], [6, 3, 9])
  strip(0x8fa6d8, 0.7, [14, 8], [-2, 1, 12])
  strip(0x1966ff, 2, [12, 1.6], [0, -8, 6])
  const generator = new THREE.PMREMGenerator(renderer)
  const texture = generator.fromScene(room, 0.03).texture
  generator.dispose()
  return texture
}

/** A soft upright glow, drawn once into a small canvas. */
const glowTexture = () => {
  const canvas = document.createElement('canvas')
  canvas.width = 64
  canvas.height = 256
  const context = canvas.getContext('2d')!
  const image = context.createImageData(64, 256)
  for (let y = 0; y < 256; y++) {
    for (let x = 0; x < 64; x++) {
      const across = Math.abs(x - 31.5) / 32
      const past = Math.max(0, Math.abs(y - 127.5) / 128 - 0.72) / 0.28
      const far = Math.min(1, Math.hypot(across, past))
      const i = (y * 64 + x) * 4
      image.data.set([255, 255, 255, 255 * Math.pow(1 - far, 2.6)], i)
    }
  }
  context.putImageData(image, 0, 0)
  return new THREE.CanvasTexture(canvas)
}

/** Null where there is no graphics chip: a software renderer can't keep up. */
const createRenderer = (canvas: HTMLCanvasElement) => {
  try {
    const context = canvas.getContext('webgl2', {
      alpha: true,
      antialias: true,
      failIfMajorPerformanceCaveat: true,
      powerPreference: 'high-performance',
    })
    if (!context) return null
    const info = context.getExtension('WEBGL_debug_renderer_info')
    const chip = info
      ? String(context.getParameter(info.UNMASKED_RENDERER_WEBGL))
      : ''
    if (/swiftshader|llvmpipe|software|basic render/i.test(chip)) return null
    return new THREE.WebGLRenderer({ canvas, context, alpha: true })
  } catch {
    return null
  }
}

export const createScene = (canvas: HTMLCanvasElement, reach: number) => {
  const renderer = createRenderer(canvas)
  if (!renderer) return null
  renderer.setClearColor(0x000000, 0)
  renderer.toneMapping = THREE.ACESFilmicToneMapping

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(FOV, 1, 1, 140)
  const environment = studio(renderer)
  const field = createField(reach)
  scene.add(field.mesh)

  const steel = new THREE.MeshStandardMaterial({
    color: 0xb9c6e6,
    metalness: 1,
    roughness: 0.24,
    envMap: environment,
  })
  const lit = new THREE.MeshBasicMaterial({
    color: STEM,
    toneMapped: false,
  })

  const mark = new THREE.Group()
  const pieces = {} as Record<LogoPiece, THREE.Mesh>
  const loader = new SVGLoader()
  for (const [name, d] of Object.entries(LOGO_PIECES) as [LogoPiece, string][]) {
    const { paths } = loader.parse(
      `<svg xmlns="http://www.w3.org/2000/svg"><path d="${d}"/></svg>`
    )
    const geometry = new THREE.ExtrudeGeometry(paths[0].toShapes(), {
      depth: name === 'stem' ? 420 : 560,
      bevelThickness: 34,
      bevelSize: 26,
      bevelOffset: -26,
      bevelSegments: 4,
      curveSegments: 28,
    })
    geometry.translate(-STEM_X, -FOOT, name === 'stem' ? -210 : -280)
    geometry.scale(SCALE, SCALE, SCALE)
    pieces[name] = new THREE.Mesh(geometry, name === 'stem' ? lit : steel)
    mark.add(pieces[name])
  }

  const glow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTexture(),
      color: new THREE.Color().setRGB(...BLUE, THREE.SRGBColorSpace),
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      transparent: true,
      toneMapped: false,
    })
  )
  glow.scale.set(5.5, 16, 1)
  glow.position.set(0, 5.5, -1.4)
  scene.add(glow, mark)

  // The monogram standing up, and lying in the corner of the card.
  const upright = new THREE.Quaternion()
  const flat = new THREE.Quaternion().setFromEuler(
    new THREE.Euler(-Math.PI / 2, 0, 0)
  )
  const standing = new THREE.Vector3(0, 0.2, 0)
  const lying = new THREE.Vector3(6.3, 2.8, 5)
  const yaw = new THREE.Euler()
  const at = new THREE.Vector3()
  const look = new THREE.Vector3()
  const goal = new THREE.Vector3()

  const draw = ({ act, time, since, pointer, spin }: Frame) => {
    const { uniforms } = field
    uniforms.uAct.value = act
    uniforms.uTime.value = time
    uniforms.uSince.value = since

    // The view, eased between the act it left and the one it's going to.
    const from = Math.min(1, Math.floor(act))
    const step = smooth(act - from)
    at.set(...VIEWS[from].at).lerp(goal.set(...VIEWS[from + 1].at), step)
    look.set(...VIEWS[from].look).lerp(goal.set(...VIEWS[from + 1].look), step)
    at.x += pointer.x * 2.6
    at.y -= pointer.y * 1.4
    camera.position.copy(at)
    camera.lookAt(look)
    uniforms.uPointer.value.set(
      look.x + pointer.x * 13,
      pointer.y * 9 + 3,
      pointer.weight
    )

    // The letters sink away to leave the stem as a playhead, then come back.
    const toWave = smooth(act * 1.5)
    const toCard = smooth((act - 1.15) / 0.85)
    const away = toWave * (1 - toCard)
    yaw.set(0, (0.42 + Math.sin(time * 0.42 + 1.2) * 0.3 + spin) * (1 - toWave), 0)
    mark.quaternion.copy(upright.setFromEuler(yaw)).slerp(flat, toCard)
    mark.position.copy(standing).lerp(lying, toCard)
    mark.scale.setScalar(1 - toCard * 0.68)
    pieces.sTop.position.set(-away * 3, -away * 13, 0)
    pieces.sBottom.position.set(-away * 3, -away * 9, 0)
    pieces.k.position.set(away * 3, -away * 13, 0)
    for (const name of ['sTop', 'sBottom', 'k'] as const) {
      pieces[name].visible = away < 0.99
    }
    mark.position.y += toCard * 0.25 * Math.sin(time * 0.8)
    lit.color.lerpColors(STEM, WHITE, toCard)
    const beat = 0.8 + 0.25 * Math.exp(-since * 2.2)
    glow.material.opacity = beat * (1 - toCard)

    renderer.render(scene, camera)
  }

  return {
    draw,
    resize(width: number, height: number, ratio: number, place: Placement) {
      renderer.setPixelRatio(ratio)
      renderer.setSize(width, height, false)
      const half = Math.tan(THREE.MathUtils.degToRad(FOV / 2))
      camera.fov = THREE.MathUtils.radToDeg(
        2 * Math.atan((half * height) / place.height)
      )
      camera.aspect = width / height
      camera.setViewOffset(
        width,
        height,
        width / 2 - place.x,
        height / 2 - place.y,
        width,
        height
      )
    },
    destroy() {
      scene.traverse(object => {
        if (object instanceof THREE.Mesh) object.geometry.dispose()
      })
      environment.dispose()
      renderer.dispose()
    },
  }
}

export type Scene = NonNullable<ReturnType<typeof createScene>>
