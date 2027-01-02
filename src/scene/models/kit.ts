/**
 * What the page models are built from: a few shared materials, and parts that
 * collect any number of shapes into one mesh for each material.
 */
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { LOGO_K_PIECES, LOGO_MARK } from '@/lib/logo'

export type Vec = [number, number, number]
type Place = { at?: Vec; turn?: Vec; scale?: Vec }

/** A model stands on y = 0 with its front toward +z. */
export type Model = {
  root: THREE.Group
  /** Half the width and depth of the ground its blocks come from. */
  plot: [number, number]
  /** A screen you can go up to: its middle, facing +z, and its size. */
  screen?: {
    at: Vec
    size: [number, number]
    paint: (
      width: number,
      height: number,
      draw: (context: CanvasRenderingContext2D) => void
    ) => void
  }
  /**
   * Whether this line from the viewer meets something to press, and with `act`
   * presses it. The line is in the scene's units.
   */
  touch?: (line: THREE.Ray, act: boolean) => boolean
  /** Does what a key would, or with no key what the model does. */
  type?: (key?: string) => void
  /** Moves what was pressed on by some seconds. False once it's all at rest. */
  step?: (seconds: number) => boolean
  /** What moves by itself, in seconds. */
  live?: (time: number) => void
}

export const smooth = (t: number) => {
  const c = Math.min(1, Math.max(0, t))
  return c * c * (3 - 2 * c)
}
/** How far into the stretch from `from` to `to` a moment is, eased. */
export const during = (t: number, from: number, to: number) =>
  smooth((t - from) / (to - from))

export const createKit = (
  envMap: THREE.Texture,
  clippingPlanes: THREE.Plane[],
  onLoad: () => void
) => {
  const disposables: { dispose: () => void }[] = []
  const keep = <T extends { dispose: () => void }>(thing: T): T => {
    disposables.push(thing)
    return thing
  }
  const material = (
    color: number,
    metalness: number,
    roughness: number,
    more: THREE.MeshStandardMaterialParameters = {}
  ) =>
    keep(
      new THREE.MeshStandardMaterial({
        color,
        metalness,
        roughness,
        envMap,
        clippingPlanes,
        clipShadows: true,
        ...more,
      })
    )

  /** Paint under a clear coat, like the card on the homepage. */
  const lacquer = (color: number, emissive: number) =>
    keep(
      new THREE.MeshPhysicalMaterial({
        color,
        emissive,
        emissiveIntensity: 0.4,
        metalness: 0.35,
        roughness: 0.42,
        clearcoat: 1,
        clearcoatRoughness: 0.12,
        envMap,
        clippingPlanes,
        clipShadows: true,
      })
    )

  const materials = {
    steel: material(0xc9d4ec, 0.85, 0.28),
    chrome: material(0xffffff, 1, 0.14),
    dark: material(0x1a2338, 0.55, 0.42),
    keycap: material(0x1b1917, 0.1, 0.55),
    graphite: material(0x454039, 0.5, 0.42),
    black: material(0x080c16, 0.3, 0.55),
    rubber: material(0x101624, 0, 0.9),
    white: material(0xe8eefb, 0.05, 0.5),
    slate: material(0x33436b, 0.35, 0.42),
    blue: lacquer(0x1257f0, 0x0a37b8),
    navy: lacquer(0x0d2f86, 0x04154a),
    glass: material(0x3a66d8, 0.9, 0.12),
    lit: keep(
      new THREE.MeshBasicMaterial({
        color: 0x5b9bff,
        toneMapped: false,
        clippingPlanes,
      })
    ),
  }

  /** Something flat with a picture on it. `glow` lights itself, like a screen. */
  const printed = (map: THREE.Texture, glow: boolean) => {
    map.colorSpace = THREE.SRGBColorSpace
    map.anisotropy = 8
    keep(map)
    return glow
      ? keep(
          new THREE.MeshBasicMaterial({
            map,
            toneMapped: false,
            clippingPlanes,
          })
        )
      : material(0xffffff, 0, 0.75, { map, side: THREE.DoubleSide })
  }

  const fonts = getComputedStyle(document.documentElement)
  return {
    ...materials,
    sans: getComputedStyle(document.body).fontFamily,
    mono: `${
      fonts.getPropertyValue('--font-plex-mono') || 'monospace'
    }, monospace`,
    /** A picture from a file, which appears when it has loaded. */
    photo: (src: string) =>
      printed(new THREE.TextureLoader().load(src, onLoad), true),
    /** A picture drawn here. */
    drawn: (
      width: number,
      height: number,
      glow: boolean,
      draw: (context: CanvasRenderingContext2D) => void
    ) => {
      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height
      draw(canvas.getContext('2d')!)
      return printed(new THREE.CanvasTexture(canvas), glow)
    },
    destroy: () => disposables.forEach(thing => thing.dispose()),
  }
}

export type Kit = ReturnType<typeof createKit>

/** Draws the sk mark, `height` tall, with its top left corner at x, y. */
export const drawMark = (
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  height: number,
  [s, k]: [string, string]
) => {
  context.save()
  context.translate(x, y)
  context.scale(height / 100, height / 100)
  context.fillStyle = s
  context.fill(new Path2D(LOGO_MARK.s))
  context.fillStyle = k
  context.fill(new Path2D(LOGO_K_PIECES.stem))
  context.fill(new Path2D(LOGO_K_PIECES.arms))
  context.restore()
}

const matrix = new THREE.Matrix4()
const quaternion = new THREE.Quaternion()

export const createPart = () => {
  const shapes = new Map<THREE.Material, THREE.BufferGeometry[]>()
  const part = {
    add(
      material: THREE.Material,
      geometry: THREE.BufferGeometry,
      { at = [0, 0, 0], turn = [0, 0, 0], scale = [1, 1, 1] }: Place = {}
    ) {
      const shape = geometry.index ? geometry.toNonIndexed() : geometry.clone()
      geometry.dispose()
      for (const name of Object.keys(shape.attributes))
        if (!['position', 'normal', 'uv'].includes(name))
          shape.deleteAttribute(name)
      shape.applyMatrix4(
        matrix.compose(
          new THREE.Vector3(...at),
          quaternion.setFromEuler(new THREE.Euler(...turn)),
          new THREE.Vector3(...scale)
        )
      )
      shapes.set(material, [...(shapes.get(material) ?? []), shape])
      return part
    },
    /** A box with its edges rounded off, standing on `at`. */
    box(
      material: THREE.Material,
      [w, h, d]: Vec,
      { at = [0, 0, 0], ...place }: Place = {},
      radius = Math.min(w, h, d) * 0.18
    ) {
      const round = Math.min(radius, Math.min(w, h, d) / 2 - 0.001)
      return part.add(material, new RoundedBoxGeometry(w, h, d, 3, round), {
        at: [at[0], at[1] + h / 2, at[2]],
        ...place,
      })
    },
    /** A rod, or with two radii a cone, with its middle at `at`. */
    rod(
      material: THREE.Material,
      radius: number | [number, number],
      length: number,
      place: Place = {},
      sides = 32
    ) {
      const [top, foot] = Array.isArray(radius) ? radius : [radius, radius]
      return part.add(
        material,
        new THREE.CylinderGeometry(top, foot, length, sides),
        place
      )
    },
    ring(
      material: THREE.Material,
      radius: number,
      thick: number,
      place: Place = {},
      arc = Math.PI * 2
    ) {
      return part.add(
        material,
        new THREE.TorusGeometry(radius, thick, 10, 40, arc),
        place
      )
    },
    /** A bent rod through some points. */
    wire(material: THREE.Material, radius: number, points: Vec[]) {
      const curve = new THREE.CatmullRomCurve3(
        points.map(point => new THREE.Vector3(...point))
      )
      return part.add(
        material,
        new THREE.TubeGeometry(curve, points.length * 10, radius, 8)
      )
    },
    /** A shape spun around the y axis, from [radius, y] points. */
    spun(
      material: THREE.Material,
      points: [number, number][],
      place: Place = {}
    ) {
      return part.add(
        material,
        new THREE.LatheGeometry(
          points.map(([x, y]) => new THREE.Vector2(x, y)),
          40
        ),
        place
      )
    },
    /** A side view, as [z, y] points, carried across from -width/2. */
    slab(
      material: THREE.Material,
      points: [number, number][],
      width: number,
      bevel = 0.15,
      place: Place = {}
    ) {
      const outline = new THREE.Shape(
        points.map(([z, y]) => new THREE.Vector2(-z, y))
      )
      const shape = new THREE.ExtrudeGeometry(outline, {
        depth: width - bevel * 2,
        bevelSize: bevel,
        bevelOffset: -bevel,
        bevelThickness: bevel,
        bevelSegments: 4,
        curveSegments: 24,
      })
      shape.translate(0, 0, -width / 2 + bevel)
      shape.rotateY(Math.PI / 2)
      return part.add(material, shape, place)
    },
    /** How many points it has in a material so far. */
    count: (material: THREE.Material) =>
      (shapes.get(material) ?? []).reduce(
        (sum, shape) => sum + shape.getAttribute('position').count,
        0
      ),
    build() {
      const group = new THREE.Group()
      for (const [material, geometries] of shapes) {
        const mesh = new THREE.Mesh(mergeGeometries(geometries), material)
        geometries.forEach(geometry => geometry.dispose())
        mesh.castShadow = mesh.receiveShadow = !(
          material instanceof THREE.MeshBasicMaterial
        )
        group.add(mesh)
      }
      return group
    },
  }
  return part
}

/** A flat rectangle with rounded corners, its picture stretched across it. */
export const roundedPlane = (w: number, h: number, radius: number) => {
  const shape = new THREE.Shape()
  const [x, y] = [w / 2, h / 2]
  shape.moveTo(-x + radius, -y)
  shape.lineTo(x - radius, -y).quadraticCurveTo(x, -y, x, -y + radius)
  shape.lineTo(x, y - radius).quadraticCurveTo(x, y, x - radius, y)
  shape.lineTo(-x + radius, y).quadraticCurveTo(-x, y, -x, y - radius)
  shape.lineTo(-x, -y + radius).quadraticCurveTo(-x, -y, -x + radius, -y)
  const geometry = new THREE.ShapeGeometry(shape, 8)
  const position = geometry.getAttribute('position')
  const uv = geometry.getAttribute('uv')
  for (let i = 0; i < position.count; i++)
    uv.setXY(i, position.getX(i) / w + 0.5, position.getY(i) / h + 0.5)
  return geometry
}

/** The same rectangle with a thickness, its middle at the origin. */
export const roundedSlab = (
  w: number,
  h: number,
  depth: number,
  radius: number,
  bevel = 0.06
) => {
  const shape = new THREE.Shape()
  const [x, y] = [w / 2, h / 2]
  shape.moveTo(-x + radius, -y)
  shape.lineTo(x - radius, -y).quadraticCurveTo(x, -y, x, -y + radius)
  shape.lineTo(x, y - radius).quadraticCurveTo(x, y, x - radius, y)
  shape.lineTo(-x + radius, y).quadraticCurveTo(-x, y, -x, y - radius)
  shape.lineTo(-x, -y + radius).quadraticCurveTo(-x, -y, -x + radius, -y)
  return new THREE.ExtrudeGeometry(shape, {
    depth: depth - bevel * 2,
    bevelSize: bevel,
    bevelOffset: -bevel,
    bevelThickness: bevel,
    bevelSegments: 4,
    curveSegments: 10,
  }).translate(0, 0, -depth / 2 + bevel)
}
