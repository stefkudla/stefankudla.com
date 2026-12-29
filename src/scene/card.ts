/**
 * The payment card the scene ends on. The columns gather into its outline, then
 * sink away as it lifts out of them. Its face is drawn into two small canvases,
 * one for color and one for how the surface takes the light.
 */
import * as THREE from 'three'

// A bank card's proportions, just inside the columns' outline.
const WIDTH = 22.8
const HEIGHT = WIDTH / 1.586
const CORNER = 0.85
const THICK = 0.26
const BEVEL = 0.07
const PIXELS = 1536 // across the face
const UNIT = PIXELS / WIDTH

/** Where the "sk" lands on the face, from its center. */
const MARK = new THREE.Vector3(7.7, -5.35, THICK + BEVEL)

type Draw = (
  context: CanvasRenderingContext2D,
  paint: (color: string, surface: string) => void
) => void

/** Green is roughness and blue is metalness, as three.js reads them. */
const finish = (rough: number, metal: number) =>
  `rgb(0 ${rough * 255} ${metal * 255})`

const BLUE = '#1257f5'
const SATIN = finish(0.3, 0.6)

const drawFace: Draw = (c, paint) => {
  const w = WIDTH
  const h = HEIGHT
  paint(BLUE, SATIN)
  c.fillRect(0, 0, w, h)

  // The song from the panel before, printed matte across the whole face.
  paint('#0f4be0', finish(0.5, 0.3))
  for (let x = 0.3; x < w; x += 0.34) {
    const wave =
      Math.abs(
        Math.sin(x * 0.9) * 0.45 +
          Math.sin(x * 1.7 + 1.7) * 0.4 +
          Math.sin(x * 0.37 + 4) * 0.35
      ) *
      (0.35 + 0.65 * Math.sin((x / w) * Math.PI))
    const tall = 0.3 + wave * h * 0.92
    c.fillRect(x, (h - tall) / 2, 0.17, tall)
  }

  // The chip: a plate, then the gaps between its contacts.
  const chip = { x: 2.55, y: 5.35, w: 3.1, h: 2.4 }
  paint('#dfe6f7', finish(0.2, 0.9))
  c.beginPath()
  c.roundRect(chip.x, chip.y, chip.w, chip.h, 0.42)
  c.fill()
  paint('#5d6b92', finish(0.6, 0.6))
  c.lineWidth = 0.075
  c.beginPath()
  c.roundRect(chip.x + 1, chip.y + 0.55, 1.1, 1.3, 0.25)
  for (const y of [0.8, 1.6]) {
    c.moveTo(chip.x, chip.y + y)
    c.lineTo(chip.x + 1, chip.y + y)
    c.moveTo(chip.x + 2.1, chip.y + y)
    c.lineTo(chip.x + chip.w, chip.y + y)
  }
  c.moveTo(chip.x + 1.55, chip.y)
  c.lineTo(chip.x + 1.55, chip.y + 0.55)
  c.moveTo(chip.x + 1.55, chip.y + 1.85)
  c.lineTo(chip.x + 1.55, chip.y + chip.h)
  c.stroke()

  // Tap to pay.
  paint('#ffffff', finish(0.35, 0.1))
  c.lineWidth = 0.17
  c.lineCap = 'round'
  for (const r of [0.55, 1, 1.45]) {
    c.beginPath()
    c.arc(6.15, 6.55, r, -0.75, 0.75)
    c.stroke()
  }

  c.font = `600 1.05px ${getComputedStyle(document.body).fontFamily}`
  c.fillText('Stefan Kudla', 2.5, h - 1.75)
}

/** Runs the drawing twice: once in its colors, once in its surfaces. */
const faceTextures = () =>
  (['color', 'surface'] as const).map(kind => {
    const canvas = document.createElement('canvas')
    canvas.width = PIXELS
    canvas.height = Math.round(HEIGHT * UNIT)
    const context = canvas.getContext('2d')!
    context.scale(UNIT, UNIT)
    drawFace(context, (color, surface) => {
      context.fillStyle = context.strokeStyle =
        kind === 'color' ? color : surface
    })
    const texture = new THREE.CanvasTexture(canvas)
    texture.anisotropy = 8
    if (kind === 'color') texture.colorSpace = THREE.SRGBColorSpace
    return texture
  })

const outline = () => {
  const x = WIDTH / 2 - BEVEL
  const y = HEIGHT / 2 - BEVEL
  const r = CORNER
  return new THREE.Shape()
    .moveTo(-x + r, -y)
    .lineTo(x - r, -y)
    .absarc(x - r, -y + r, r, -Math.PI / 2, 0, false)
    .lineTo(x, y - r)
    .absarc(x - r, y - r, r, 0, Math.PI / 2, false)
    .lineTo(-x + r, y)
    .absarc(-x + r, y - r, r, Math.PI / 2, Math.PI, false)
    .lineTo(-x, -y + r)
    .absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5, false)
}

const smooth = (t: number) => {
  const c = Math.min(1, Math.max(0, t))
  return c * c * (3 - 2 * c)
}

export const createCard = (envMap: THREE.Texture) => {
  const geometry = new THREE.ExtrudeGeometry(outline(), {
    depth: THICK,
    bevelThickness: BEVEL,
    bevelSize: BEVEL,
    bevelSegments: 3,
    curveSegments: 14,
  })
  const spot = geometry.getAttribute('position')
  const uv = geometry.getAttribute('uv')
  for (let i = 0; i < spot.count; i++) {
    uv.setXY(i, spot.getX(i) / WIDTH + 0.5, spot.getY(i) / HEIGHT + 0.5)
  }

  const [map, surface] = faceTextures()
  const face = new THREE.MeshStandardMaterial({
    map,
    roughnessMap: surface,
    metalnessMap: surface,
    roughness: 1,
    metalness: 1,
    // Part of the color is its own, so it's the site's blue in any light.
    emissive: 0xffffff,
    emissiveMap: map,
    emissiveIntensity: 0.66,
    envMap,
    toneMapped: false,
  })
  const edge = new THREE.MeshStandardMaterial({
    color: 0x6ea0ff,
    metalness: 0.7,
    roughness: 0.25,
    envMap,
    toneMapped: false,
  })
  const mesh = new THREE.Mesh(geometry, [face, edge])
  const turn = new THREE.Euler()

  return {
    mesh,
    /** Lifts the card out of the columns, and tips it toward the pointer. */
    place(act: number, time: number, x: number, y: number) {
      const up = smooth((act - 1.7) / 0.3)
      mesh.visible = act > 1.68
      mesh.position.set(
        0,
        2 + up * (3.2 + 0.3 * Math.sin(time * 0.8)),
        up * 0.6
      )
      turn.set(
        -Math.PI / 2 + up * (0.42 + y * 0.12 + 0.025 * Math.sin(time * 0.6)),
        up * (x * 0.16 + 0.035 * Math.sin(time * 0.47 + 1)),
        up * -0.06
      )
      mesh.quaternion.setFromEuler(turn)
      mesh.updateMatrixWorld()
    },
    /** Where the mark sits on the card right now. */
    seat: (target: THREE.Vector3) => mesh.localToWorld(target.copy(MARK)),
    destroy() {
      for (const item of [map, surface, envMap, face, edge]) item.dispose()
    },
  }
}
