/**
 * The ground the mark stands on: a grid of columns, drawn as one
 * instanced box. The shader works out every height, so a frame costs a few
 * uniforms. `uAct` runs from 0 to 2 and blends three shapes:
 *
 * 0  a valley, low around the mark and rising like a skyline behind it
 * 1  a waveform running past the stem of the k, blue once it has played
 * 2  the outline of a payment card, which sinks once the real one lifts out
 */
import * as THREE from 'three'

const VERTEX = /* glsl */ `
attribute vec3 aCell; // x, z, and a random number from 0 to 1
uniform float uAct, uTime;
uniform float uHome, uTaken;
uniform vec2 uPlot;    // half the house's width and depth
uniform vec3 uPointer; // x, z, and how much it counts
varying vec3 vNormalUp;
varying vec2 vFace;
varying vec2 vSize;
varying float vHeight, vLit, vNear, vSolid, vDepth, vChip, vFloor;

float ease(float t) { return t * t * (3. - 2. * t); }
float stagger(float t) { return ease(clamp(t * 1.5 - aCell.z * .5, 0., 1.)); }

float wave(float x) {
  float a = sin(x * 1.7) * .45 + sin(x * 2.9 + 1.7) * .4 + sin(x * .61 + 4.) * .35;
  float swell = .6 + .4 * sin(x * .19 + 1.);
  return abs(a) * swell;
}

void main() {
  vec2 cell = aCell.xy;
  float d = length(cell);
  float toWave = stagger(clamp(uAct, 0., 1.));
  float toCard = stagger(clamp((uAct - 1.) / .68, 0., 1.));
  // Once the real card has formed on top, they all go down together, so none
  // can come up through it.
  float printed = ease(clamp((uAct - 1.68) / .09, 0., 1.));
  float sunk = ease(clamp((uAct - 1.76) / .15, 0., 1.));

  // The valley. Columns between the viewer and the mark stay low.
  float skyline = smoothstep(7., 26., d) * pow(aCell.z, 3.5) * 9.;
  skyline *= mix(1., .06, smoothstep(-6., 5., cell.y));
  float swell = .5 + .5 * sin(cell.x * .42 + uTime * .55) * sin(cell.y * .37 - uTime * .4);
  float valley = .25 + skyline + swell * .5;

  // The waveform.
  float band = exp(-cell.y * cell.y * .22);
  float wavy = .15 + wave(cell.x - uTime * 1.6) * 10. * band;
  float played = (1. - smoothstep(-.6, .4, cell.x)) * smoothstep(.12, .6, band);
  played *= smoothstep(-19., -8., cell.x); // it dies down behind the words

  // The card's outline and its chip.
  vec2 half_ = vec2(11.5, 7.5);
  vec2 q = abs(cell) - half_ + 1.2;
  float inside = 1. - step(1.2, length(max(q, 0.)) + min(max(q.x, q.y), 0.));
  float chip = step(abs(cell.x + 7.), 1.6) * step(abs(cell.y + .5), 1.1);
  float card = mix(.04 + swell * .12, 1.1 + chip * .3 * (1. - printed), inside);

  card = mix(card, .04 + swell * .12, sunk * inside);

  float h = mix(mix(valley, wavy, toWave), card, toCard);

  // The ground around the house. It gives the house its blocks.
  vec2 past_ = abs(cell) - uPlot;
  float outside = max(past_.x, past_.y);
  float toHome = stagger(clamp(uHome, 0., 1.));
  float taken = step(outside, 0.) * uTaken;
  float loose = smoothstep(.5, 4., outside);
  float home = mix(.25 + skyline * smoothstep(0., 7., outside) + swell * .35 * loose, .06, taken);
  h = mix(h, home, toHome);

  float near = exp(-dot(cell - uPointer.xy, cell - uPointer.xy) * .07) * uPointer.z;
  near *= mix(1. - inside * toCard, loose, toHome);
  h += near * mix(1.5, .35, toCard);

  float solid = inside * toCard * (1. - sunk) * (1. - toHome);
  float side = mix(.8, 1.0, solid);
  vec3 size = vec3(side, h, side);
  float lift = solid * (1.5 + .25 * sin(uTime * .8));
  vec3 world = vec3(cell.x, lift, cell.y) + vec3(position.x, position.y + .5, position.z) * size;

  vNormalUp = normal;
  vFace = normal.y > .5 ? position.xz + .5 : vec2((abs(normal.x) > .5 ? position.z : position.x) + .5, position.y + .5);
  vSize = normal.y > .5 ? vec2(side) : vec2(side, h);
  vHeight = (position.y + .5) * h;
  // The card's own light on the floor below it.
  vec2 past = max(abs(cell - vec2(0., 2.)) - vec2(8., 4.), 0.);
  float under = .5 * exp(-dot(past, past) * .05) * smoothstep(1.78, 2., uAct);
  vLit = clamp(mix(played * toWave, max(inside * (1. - chip) * (1. - sunk), under), toCard) + near * .18, 0., 1.);
  vLit = mix(vLit, taken * .4 + near * .12, toHome);
  vChip = (1. - toHome) * inside * chip * toCard * (1. - sunk);
  vFloor = (1. - inside * (1. - sunk)) * toCard * (1. - toHome);
  vNear = exp(-d * mix(.2, .3, toWave)) * (1. - toCard);
  vSolid = solid * (1. - chip * .75);
  vec4 view = viewMatrix * vec4(world, 1.);
  vDepth = d;
  gl_Position = projectionMatrix * view;
}`

const FRAGMENT = /* glsl */ `
uniform vec3 uInk, uBlue;
varying vec3 vNormalUp;
varying vec2 vFace;
varying vec2 vSize;
varying float vHeight, vLit, vNear, vSolid, vDepth, vChip, vFloor;

void main() {
  float top = step(.5, vNormalUp.y);
  float facing = abs(vNormalUp.x);
  vec3 steel = mix(vec3(.045, .063, .125), vec3(.105, .135, .235), top);
  steel = mix(steel, vec3(.065, .085, .16), facing * (1. - top));
  steel = mix(steel, vec3(.13, .165, .28), vSolid * top * .8);

  // Every column keeps a hairline, as the page does.
  vec2 edge = min(vFace, 1. - vFace) * vSize;
  vec2 px = fwidth(vFace * vSize) * 1.1;
  float line = 1. - min(smoothstep(0., px.x + .012, edge.x), smoothstep(0., px.y + .012, edge.y));
  vec3 color = mix(steel, vec3(.23, .29, .46), line * .7 * (1. - vSolid));

  color *= 1. - vFloor * .55;
  vec3 lit = mix(uBlue * .62, uBlue * 1.08, top) + line * vec3(.2, .22, .12) * (1. - vSolid);
  color = mix(color, lit, vLit);
  color = mix(color, mix(vec3(.45, .52, .7), vec3(.86, .9, 1.), top) - line * .25, vChip);
  color += uBlue * vNear * mix(.55, .3, top);
  color *= mix(smoothstep(-.6, 2.2, vHeight), 1., top);

  color = mix(color, uInk, smoothstep(17., 31., vDepth));
  gl_FragColor = vec4(color, 1.);
}`

export const INK = [5 / 255, 7 / 255, 15 / 255] as const
export const BLUE = [25 / 255, 102 / 255, 1] as const

export const createField = (reach: number) => {
  const box = new THREE.BoxGeometry(1, 1, 1)
  const geometry = new THREE.InstancedBufferGeometry()
  geometry.index = box.index
  geometry.setAttribute('position', box.getAttribute('position'))
  geometry.setAttribute('normal', box.getAttribute('normal'))

  // Seeded, so the skyline is the same one on every visit and in the posters.
  let seed = 7
  const random = () => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  const cells: number[] = []
  for (let z = -reach; z <= reach; z++) {
    for (let x = -reach; x <= reach; x++) {
      const roll = random()
      if (x * x + z * z <= reach * reach) cells.push(x, z, roll)
    }
  }
  geometry.setAttribute(
    'aCell',
    new THREE.InstancedBufferAttribute(new Float32Array(cells), 3)
  )
  geometry.instanceCount = cells.length / 3

  const uniforms = {
    uAct: { value: 0 },
    uHome: { value: 0 },
    uTaken: { value: 0 },
    uPlot: { value: new THREE.Vector2(10, 10) },
    uTime: { value: 0 },
    uPointer: { value: new THREE.Vector3() },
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
  return { mesh, uniforms }
}
