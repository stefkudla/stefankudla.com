/** What every scene on the site shares: the renderer and how it's framed. */
import * as THREE from 'three'

export type Frame = {
  /** Which panel's moment it is, from 0, and anything between two. */
  act: number
  /** Seconds of motion so far. Pausing stops it. */
  time: number
  /** The pointer over the picture, -1 to 1 on each axis, and how much it counts. */
  pointer: { x: number; y: number; weight: number }
}

/** Where the picture sits in the canvas, in CSS pixels: its center and its height. */
export type Placement = { x: number; y: number; height: number }

export type Scene = {
  draw: (frame: Frame) => void
  resize: (
    width: number,
    height: number,
    ratio: number,
    place: Placement
  ) => void
  destroy: () => void
}

export const FOV = 30 // degrees, top to bottom of the picture

/** Null where there is no graphics chip: a software renderer can't keep up. */
export const createRenderer = (canvas: HTMLCanvasElement) => {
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

/** Fills the canvas, with the picture's FOV exactly where the still sits. */
export const fitTo =
  (
    renderer: THREE.WebGLRenderer,
    camera: THREE.PerspectiveCamera
  ): Scene['resize'] =>
  (width, height, ratio, place) => {
    // Setting the size clears the canvas, so only when it's a new one.
    const { width: w, height: h } = renderer.domElement
    if (w !== Math.floor(width * ratio) || h !== Math.floor(height * ratio)) {
      renderer.setPixelRatio(ratio)
      renderer.setSize(width, height, false)
    }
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
  }
