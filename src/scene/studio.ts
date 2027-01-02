import * as THREE from 'three'

/** A light's color, power, size, place and roll. They all face the middle. */
export type Strip = [
  number,
  number,
  [number, number],
  [number, number, number],
  number?
]

/** A dark studio with a few strip lights, for the metal to reflect. */
export const studio = (renderer: THREE.WebGLRenderer, strips: Strip[]) => {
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
