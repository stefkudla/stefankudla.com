/**
 * Draws the homepage's scene: the "sk" mark with its s in steel and its k
 * lit, standing on the field of columns. This file only draws; `components/Stage`
 * decides when, and how far along the story is.
 */
import * as THREE from 'three'
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js'
import { LOGO_K_PIECES, LOGO_MARK } from '@/lib/logo'
import { createCard } from './card'
import { BLUE, createField } from './field'

export type Frame = {
  /** 0 the mark, 1 the waveform, 2 the card, and anything between. */
  act: number
  /** Seconds of motion so far. Pausing stops it. */
  time: number
  /** Seconds since the last ring of light left the stem. */
  since: number
  /** The pointer over the picture, -1 to 1 on each axis, and how much it counts. */
  pointer: { x: number; y: number; weight: number }
  /** Extra turn of the mark, in radians, after a click. */
  spin: number
}

/** Where the picture sits in the canvas, in CSS pixels: its center and its height. */
export type Placement = { x: number; y: number; height: number }

const FOV = 30 // degrees, top to bottom of the picture
const SCALE = 11 / 98.5 // the mark stands 11 columns tall
const STEM_X = 67.98 // the middle of the k's stem, which everything turns around
const FOOT = 98.5 // the logo's y points down, so its foot is the larger number
const PLAYHEAD = 0.4 // how much of its width the stem keeps as a playhead
const EMBLEM = 0.32 // the mark's size on the card
const FACE = new THREE.Color(0x5b9bff)
const SIDE = new THREE.Color(0x1d57d8)
const WHITE = new THREE.Color(0xffffff)
const SHADE = new THREE.Color(0xa9c2f5)

/** The arms run a little into the stem, so they are shallower than it. */
const PIECES = {
  s: { d: LOGO_MARK.s, depth: 14 },
  stem: { d: LOGO_K_PIECES.stem, depth: 14 },
  arms: { d: LOGO_K_PIECES.arms, depth: 12.6 },
}
type Piece = keyof typeof PIECES

type View = { at: [number, number, number]; look: [number, number, number] }
const VIEWS: View[] = [
  { at: [-5, 6.4, 34], look: [-0.5, 5, 0] },
  { at: [10, 9, 36], look: [0, 3.9, 0] },
  { at: [-13, 43, 40], look: [0, 0.6, 0] },
]

const smooth = (t: number) => {
  const c = Math.min(1, Math.max(0, t))
  return c * c * (3 - 2 * c)
}

/** A light's color, power, size, place and roll. They all face the middle. */
type Strip = [
  number,
  number,
  [number, number],
  [number, number, number],
  number?
]

const STEEL_LIGHTS: Strip[] = [
  [0xdfe8ff, 9, [2, 12], [-9, 4, 5]],
  [0xdfe8ff, 5, [10, 1.6], [2, 10, 3]],
  [0xdfe8ff, 7, [9, 9], [0, 12, 0]],
  [0x1966ff, 9, [2.5, 12], [10, 2, -2]],
  [0xdfe8ff, 2.2, [2.4, 12], [6, 3, 9]],
  [0x8fa6d8, 0.7, [14, 8], [-2, 1, 12]],
  [0x1966ff, 2, [12, 1.6], [0, -8, 6]],
]

/** Thin and overhead, so the card shows a sheen that moves, not a wash. */
const CARD_LIGHTS: Strip[] = [
  [0xdfe8ff, 11, [0.8, 18], [2.4, 10, 0], 0.5],
  [0xdfe8ff, 5, [0.35, 18], [3.9, 10, 0], 0.5],
  [0x5b9bff, 2.5, [3, 14], [-9, 5, -4]],
  [0xdfe8ff, 5, [14, 2], [0, 2, 11]],
]

/** A dark studio with a few strip lights, for the metal to reflect. */
const studio = (renderer: THREE.WebGLRenderer, strips: Strip[]) => {
  const room = new THREE.Scene()
  room.background = new THREE.Color(0x05070f)
  for (const [color, power, size, at, roll = 0] of strips) {
    const light = new THREE.Mesh(
      new THREE.PlaneGeometry(...size),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(color).multiplyScalar(power),
        side: THREE.DoubleSide,
      })
    )
    light.position.set(...at)
    light.lookAt(0, 0, 0)
    light.rotateZ(roll)
    room.add(light)
  }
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
  const environment = studio(renderer, STEEL_LIGHTS)
  const field = createField(reach)
  const card = createCard(studio(renderer, CARD_LIGHTS), SCALE * EMBLEM, [
    STEM_X,
    FOOT,
  ])
  scene.add(field.mesh, card.mesh)

  // Letters are cut off at the ground, or they'd show between the columns
  // while they sink.
  renderer.localClippingEnabled = true
  const clippingPlanes = [new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)]

  const steel = new THREE.MeshStandardMaterial({
    clippingPlanes,
    // Pale and only half metal, so it stays the white half of the logo
    // whichever light it turns toward.
    color: 0xe6ecfb,
    metalness: 0.45,
    roughness: 0.34,
    envMapIntensity: 1.55,
    envMap: environment,
  })
  const glowing = { clippingPlanes, toneMapped: false }
  const face = new THREE.MeshBasicMaterial({ color: FACE, ...glowing })
  const side = new THREE.MeshBasicMaterial({ color: SIDE, ...glowing })

  const mark = new THREE.Group()
  const pieces = {} as Record<Piece, THREE.Mesh>
  const loader = new SVGLoader()
  for (const [name, { d, depth }] of Object.entries(PIECES) as [
    Piece,
    { d: string; depth: number }
  ][]) {
    const { paths } = loader.parse(
      `<svg xmlns="http://www.w3.org/2000/svg"><path d="${d}"/></svg>`
    )
    const geometry = new THREE.ExtrudeGeometry(
      SVGLoader.createShapes(paths[0]),
      {
        depth,
        bevelThickness: 0.9,
        bevelSize: 0.7,
        bevelOffset: -0.7,
        bevelSegments: 4,
        curveSegments: 28,
      }
    )
    geometry.translate(-STEM_X, -FOOT, -depth / 2)
    // Half a turn, not a mirror, so the faces keep pointing outward.
    geometry.rotateX(Math.PI)
    geometry.scale(SCALE, SCALE, SCALE)
    pieces[name] = new THREE.Mesh(geometry, name === 's' ? steel : [face, side])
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

  // The mark standing up, and lying in the corner of the card.
  const upright = new THREE.Quaternion()
  const standing = new THREE.Vector3(0, 0.2, 0)
  const lying = new THREE.Vector3()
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

    // The letters sink away to leave the stem as a playhead.
    const toWave = smooth(act * 1.5)
    const toCard = smooth((act - 1.25) / 0.45)
    const open = smooth((act - 1.42) / 0.3)
    // The stem lifts clear of the columns, and the whole mark comes to rest on
    // the card just as the card does.
    const rise = 4.5 * smooth((act - 1) / 0.4)
    const gap = 2.2 * (1 - smooth((act - 1.66) / 0.34))
    card.place(
      act,
      time,
      pointer.x * pointer.weight,
      pointer.y * pointer.weight
    )
    yaw.set(
      0,
      (0.08 + Math.sin(time * 0.42 + 1.2) * 0.26 + spin) * (1 - toWave),
      0
    )
    mark.quaternion
      .copy(upright.setFromEuler(yaw))
      .slerp(card.mesh.quaternion, toCard)
    mark.position.copy(standing)
    mark.position.y += rise
    mark.position.lerp(card.seat(lying, gap), toCard)
    const size = 1 - toCard * (1 - EMBLEM)
    // On the card it's a low emblem, not a block.
    mark.scale.set(size, size, size * (1 - toCard * 0.7))
    if (act < 1) {
      pieces.s.position.set(-toWave * 3, -toWave * 13, 0)
      pieces.arms.position.set(toWave * 3, -toWave * 13, 0)
      pieces.s.scale.x = pieces.arms.scale.x = 1
    } else {
      // Now they open out sideways from behind the stem, while it's in the air.
      pieces.s.position.set(0, 0, 0)
      pieces.arms.position.set(0, 0, 0)
      pieces.s.scale.x = pieces.arms.scale.x = Math.max(open, 0.001)
    }
    pieces.s.visible = pieces.arms.visible = act < 1 ? toWave < 0.99 : open > 0
    pieces.stem.scale.x = 1 - toWave * (1 - open) * (1 - PLAYHEAD)
    face.color.lerpColors(FACE, WHITE, toCard)
    side.color.lerpColors(SIDE, SHADE, toCard)
    const beat = 0.8 + 0.25 * Math.exp(-since * 2.2)
    glow.position.y = 5.5 + rise
    glow.material.opacity = beat * (1 - smooth((act - 1.1) / 0.3))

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
      card.destroy()
      environment.dispose()
      renderer.dispose()
    },
  }
}

export type Scene = NonNullable<ReturnType<typeof createScene>>
