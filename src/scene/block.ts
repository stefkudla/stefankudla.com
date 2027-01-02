/**
 * How a block looks: dark steel with a hairline on every edge, or lit blue.
 * vLit is how lit it is, vAway how far it has faded into the ink, vFoot how
 * dark its foot is and vBright whether it stands out from the ground.
 */
export const FRAGMENT = /* glsl */ `
uniform vec3 uInk, uBlue;
varying vec3 vNormalUp;
varying vec2 vFace, vSize;
varying float vLit, vAway, vFoot, vBright;

void main() {
  float top = step(.5, vNormalUp.y);
  float facing = abs(vNormalUp.x);
  vec3 steel = mix(vec3(.05, .07, .14), vec3(.105, .135, .235), top);
  steel = mix(steel, vec3(.075, .1, .185), facing * (1. - top));
  steel *= mix(1., 1.5, vBright);

  vec2 edge = min(vFace, 1. - vFace) * vSize;
  vec2 px = fwidth(vFace * vSize) * 1.1;
  float line = 1. - min(smoothstep(0., px.x + .012, edge.x), smoothstep(0., px.y + .012, edge.y));
  vec3 color = mix(steel, vec3(.23, .29, .46), line * .7);

  vec3 lit = uBlue * mix(mix(.5, .74, facing), 1.12, top) + line * vec3(.22, .25, .14);
  color = mix(color, lit, vLit);
  color *= mix(vFoot, 1., top);
  gl_FragColor = vec4(mix(color, uInk, vAway), 1.);
}`
