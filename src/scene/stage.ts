/**
 * Draws the homepage's scene: the "sk" mark with its s pale and its k lit,
 * hard-edged and hairlined like the field of columns it stands on. This file only draws; `components/Stage`
 * decides when, and how far along the story is.
 */
import * as THREE from 'three'
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js'
import { LOGO_K_PIECES } from '@/lib/logo'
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
const GROUND = 0.5 // how high the columns stand under the mark
const PLAYHEAD = 0.4 // how much of its width the stem keeps as a playhead
const FACE = new THREE.Color(0x2f74ff)
const SIDE = new THREE.Color(0x1650d6)
const LINE = new THREE.Color(0xa9c5ff)
const WHITE = new THREE.Color(0xffffff)
const SHADE = new THREE.Color(0xa9c2f5)

/**
 * The logo's s redrawn in straight cuts, on the same stroke and height, so in
 * 3D it's as sharp as the k beside it. Only the scene uses it.
 */
const CUT_S =
  'M11,32.7H52V47.7H20L17.5,50.2V55.6L20,58.1H41L52,69.1V87.5L41,98.5H0V83.5H32L34.5,81V75.6L32,73.1H11L0,62.1V43.7Z'

/** The arms run a little into the stem, so they are shallower than it. */
const PIECES = {
  s: { d: CUT_S, depth: 14 },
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

/**
 * Shades each side by the way it points, as a drawing would: lit from above,
 * darkest underneath. The faces stay flat color.
 */
const shade = (geometry: THREE.BufferGeometry) => {
  const normal = geometry.getAttribute('normal')
  const colors = new Float32Array(normal.count * 3)
  for (let i = 0; i < normal.count; i++) {
    const across = Math.abs(normal.getZ(i)) > 0.5
    const tone = across ? 1 : 0.72 + normal.getY(i) * 0.28 - normal.getX(i) * 0.12
    colors.fill(Math.min(1, tone), i * 3, i * 3 + 3)
  }
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))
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
  const field = createField(reach)
  scene.add(field.mesh)

  // Letters are cut off at the ground, or they'd show between the columns
  // while they sink.
  renderer.localClippingEnabled = true
  const clippingPlanes = [new THREE.Plane(new THREE.Vector3(0, 1, 0), -GROUND)]

  const flat = { clippingPlanes, toneMapped: false }
  const paint = (color: THREE.ColorRepresentation) =>
    new THREE.MeshBasicMaterial({
      color,
      vertexColors: true,
      // Pushed back a touch, so the hairlines on the edges stay whole.
      polygonOffset: true,
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 1,
      ...flat,
    })
  const pale = [paint(0xe6ecfb), paint(0x6f7fa8)]
  const face = paint(FACE)
  const side = paint(SIDE)
  const paleLine = new THREE.LineBasicMaterial({ color: 0xffffff, ...flat })
  const litLine = new THREE.LineBasicMaterial({ color: LINE, ...flat })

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
    const geometry = new THREE.ExtrudeGeometry(SVGLoader.createShapes(paths[0]), {
      depth,
      bevelEnabled: false,
    })
    geometry.translate(-STEM_X, -FOOT, -depth / 2)
    // Half a turn, not a mirror, so the faces keep pointing outward.
    geometry.rotateX(Math.PI)
    geometry.scale(SCALE, SCALE, SCALE)
    shade(geometry)
    pieces[name] = new THREE.Mesh(geometry, name === 's' ? pale : [face, side])
    pieces[name].add(
      new THREE.LineSegments(
        new THREE.EdgesGeometry(geometry),
        name === 's' ? paleLine : litLine
      )
    )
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
  glow.scale.set(4, 14, 1)
  glow.position.set(0, 5.5, -1.4)
  scene.add(glow, mark)

  // The mark standing up, and lying in the corner of the card.
  const upright = new THREE.Quaternion()
  const laid = new THREE.Quaternion().setFromEuler(
    new THREE.Euler(-Math.PI / 2, 0, 0)
  )
  const standing = new THREE.Vector3(0, GROUND, 0)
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
    yaw.set(0, (0.08 + Math.sin(time * 0.42 + 1.2) * 0.26 + spin) * (1 - toWave), 0)
    mark.quaternion.copy(upright.setFromEuler(yaw)).slerp(laid, toCard)
    mark.position.copy(standing).lerp(lying, toCard)
    mark.scale.setScalar(1 - toCard * 0.68)
    pieces.s.position.set(-away * 3, -away * 13, 0)
    pieces.arms.position.set(away * 3, -away * 13, 0)
    pieces.s.visible = pieces.arms.visible = away < 0.99
    pieces.stem.scale.x = 1 - away * (1 - PLAYHEAD)
    mark.position.y += toCard * 0.25 * Math.sin(time * 0.8)
    face.color.lerpColors(FACE, WHITE, toCard)
    side.color.lerpColors(SIDE, SHADE, toCard)
    const beat = 0.4 + 0.3 * Math.exp(-since * 2.2)
    // The glow stays put, so it's out before the mark leaves for the card.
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
        if ('geometry' in object) (object as THREE.Mesh).geometry.dispose()
      })
      renderer.dispose()
    },
  }
}

export type Scene = NonNullable<ReturnType<typeof createScene>>
