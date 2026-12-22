/* Flowing satin ribbons, taken from the ribbon in the Benzo logo. Shape and shading both run on the graphics card. */
import { Group, Mesh, PlaneGeometry, ShaderMaterial, DoubleSide, Color, Points, BufferGeometry, BufferAttribute, AdditiveBlending } from 'three';

const VERT = `
uniform float uTime, uSeed, uWidth, uLift, uTwist, uFlow; varying vec3 vN, vP; varying vec2 vUv;
vec3 at(float u, float v) {
  float t = uTime * .22 + uFlow, x = (u - .5) * 30.;
  float s = uSeed;
  vec3 c = vec3(x,
    sin(x * .23 + t * 1.1 + s) * 1.7 + sin(x * .11 - t * .7 + s * 2.) * 1.3 + uLift,
    cos(x * .19 - t * .8 + s * 1.7) * 1.8 + sin(x * .37 + t * .5 + s) * .6);
  float a = uTwist * (sin(x * .16 + t * .9 + s * 3.) * 1.5 + x * .1 + t * .5);
  float w = uWidth * (.72 + .28 * sin(x * .21 + s + t * .6));
  vec3 across = vec3(sin(a * .5) * .25, cos(a), sin(a));
  vec3 fold = vec3(0., -sin(a), cos(a));
  float ripple = sin(v * 3.4 + x * .55 + t * 2.2 + s) * .22 + sin(v * 7.5 - x * .8 + t * 1.7) * .085 + sin(v * 13. + x * 1.3 - t * 1.3) * .028;
  return c + across * v * w + fold * ripple * w * .62;
}
void main() {
  vUv = uv; float u = uv.x, v = uv.y * 2. - 1.;
  vec3 p = at(u, v), du = at(u + .002, v) - p, dv = at(u, v + .012) - p;
  vec4 mv = modelViewMatrix * vec4(p, 1.);
  vN = normalize(normalMatrix * cross(du, dv)); vP = mv.xyz; gl_Position = projectionMatrix * mv;
}`;
const FRAG = `
uniform vec3 uDeep, uMid, uShine; uniform float uGlow; varying vec3 vN, vP; varying vec2 vUv;
float soft(vec3 r, vec3 d, float k) { return pow(max(dot(r, normalize(d)), 0.), k); }
void main() {
  vec3 v = normalize(-vP), n = normalize(vN); if (dot(n, v) < 0.) n = -n;
  vec3 r = reflect(-v, n);
  float face = dot(n, v), key = max(dot(n, normalize(vec3(-.45, .75, .5))), 0.);
  vec3 c = mix(uDeep, uMid, smoothstep(.05, .95, key * .85 + pow(face, 3.) * .25));
  c += uMid * 1.1 * soft(r, vec3(-.5, .8, .35), 5.);
  c += uShine * (1.5 * soft(r, vec3(-.35, .85, .4), 26.) + .9 * soft(r, vec3(.8, .25, .55), 34.) + .35 * soft(r, vec3(.1, -.8, .5), 14.));
  c += uMid * pow(1. - face, 3.) * .75;
  c *= .93 + .07 * sin(vUv.y * 900.);
  float ends = smoothstep(0., .1, vUv.x) * smoothstep(1., .9, vUv.x), far = smoothstep(-24., -9., vP.z);
  gl_FragColor = vec4(c * uGlow * ends * mix(.12, 1., far), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export function silk(light = false) {
  const group = new Group(), ribbons = [];
  const add = (seed, width, lift, twist, z, deep, mid, shine) => {
    const u = { uTime: { value: 0 }, uFlow: { value: 0 }, uGlow: { value: 1 }, uSeed: { value: seed }, uWidth: { value: width }, uLift: { value: lift }, uTwist: { value: twist }, uDeep: { value: new Color(deep) }, uMid: { value: new Color(mid) }, uShine: { value: new Color(shine) } };
    const m = new Mesh(new PlaneGeometry(1, 1, light ? 150 : 280, light ? 26 : 44), new ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: u, side: DoubleSide }));
    m.frustumCulled = false; m.position.z = z; group.add(m); ribbons.push(u);
  };
  add(0.4, 1.9, .5, 1, -5.2, '#01061a', '#1552d8', '#b9d4ff');
  add(3.1, 1.3, -1.7, .85, -7.6, '#02040f', '#0b2f8f', '#7fa9ff');
  if (!light) add(5.6, .34, 1.2, 1.3, -3.6, '#0b1020', '#7d93bd', '#ffffff');
  return { group, set(time, flow, glow) { ribbons.forEach((u, i) => { u.uTime.value = time; u.uFlow.value = flow * (1 + i * .25); u.uGlow.value = glow; }); } };
}

/* Fine drifting light specks, for depth */
export function dust(n) {
  const p = new Float32Array(n * 3), s = new Float32Array(n), g = new BufferGeometry();
  for (let i = 0; i < n; i++) { p.set([(Math.random() - .5) * 18, (Math.random() - .5) * 10, Math.random() * -9 + 4], i * 3); s[i] = Math.random(); }
  g.setAttribute('position', new BufferAttribute(p, 3)); g.setAttribute('aS', new BufferAttribute(s, 1));
  const u = { uTime: { value: 0 }, uFlow: { value: 0 }, uPx: { value: 1 } };
  const m = new Points(g, new ShaderMaterial({ transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: u,
    vertexShader: `attribute float aS; uniform float uTime, uFlow, uPx; varying float vA; void main() { vec3 p = position; p.y = mod(p.y + uTime * (.05 + aS * .1) + uFlow * (1. + aS) + 5., 10.) - 5.; p.x += sin(uTime * .3 + aS * 40.) * .3; vec4 mv = modelViewMatrix * vec4(p, 1.); vA = (.25 + .75 * abs(sin(uTime * .7 + aS * 60.))) * smoothstep(1., 4., -mv.z); gl_PointSize = uPx * (5. + pow(aS, 6.) * 46.) / -mv.z * 2.2; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `varying float vA; void main() { float d = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(vec3(.5, .72, 1.) * smoothstep(1., 0., d) * vA * .55, 1.); }` }));
  m.frustumCulled = false;
  return { mesh: m, u };
}
