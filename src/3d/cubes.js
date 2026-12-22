/* The logo built from a few thousand small cubes. All movement runs on the graphics card:
   scatter 0 = the logo, 1 = cubes drifting through space around the scene. */
import { InstancedMesh, BoxGeometry, MeshStandardMaterial, InstancedBufferAttribute, Matrix4, Color, Vector3 } from 'three';
import { drawLogo } from './parts.js';

export function cubeLogo(small) {
  const STEP = small ? .078 : .06, W = Math.ceil(2.62 / STEP), H = Math.ceil(3.2 / STEP);
  /* read the shape from a tiny picture of the logo: red = white pieces, green = ribbon */
  const c = document.createElement('canvas'); c.width = W * 4; c.height = H * 4;
  const g = c.getContext('2d', { willReadFrequently: true }); drawLogo(g, W * 4, H * 4, STEP / 4);
  const px = g.getImageData(0, 0, W * 4, H * 4).data;
  const kind = (x, y) => { if (x < 0 || y < 0 || x >= W || y >= H) return 0; const i = ((y * 4 + 2) * W * 4 + x * 4 + 2) * 4; return px[i + 1] > 128 ? 2 : px[i] > 128 ? 1 : 0; };
  const home = [], kinds = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const k = kind(x, y); if (!k) continue;
    const edge = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => kind(x + a, y + b) !== k), deep = k === 2 ? 5 : 3;
    for (let z = -deep; z <= deep; z++) if (edge || Math.abs(z) === deep) { home.push((x - W / 2 + .5) * STEP, (H / 2 - y - .5) * STEP, z * STEP); kinds.push(k); }
  }
  const n = kinds.length, far = new Float32Array(n * 3), rnd = new Float32Array(n * 4), m = new Matrix4(), col = new Color();
  const size = STEP * .94, mat = new MeshStandardMaterial({ roughness: .32, metalness: .15 });
  const mesh = new InstancedMesh(new BoxGeometry(size, size, size), mat, n);
  for (let i = 0; i < n; i++) {
    const a = Math.random() * 6.283, r = 2.5 + Math.random() ** .7 * 8;
    far.set([Math.cos(a) * r, (Math.random() - .5) * 9, Math.sin(a) * r - 3.5], i * 3);
    rnd.set([Math.random(), Math.random(), Math.random(), Math.random()], i * 4);
    mesh.setMatrixAt(i, m);
    const v = .86 + Math.random() * .14; mesh.setColorAt(i, kinds[i] === 2 ? col.set('#3f80e6').multiplyScalar(v) : col.set('#f3f6fb').multiplyScalar(v));
  }
  mesh.geometry.setAttribute('aHome', new InstancedBufferAttribute(new Float32Array(home), 3));
  mesh.geometry.setAttribute('aFar', new InstancedBufferAttribute(far, 3));
  mesh.geometry.setAttribute('aRnd', new InstancedBufferAttribute(rnd, 4));
  mesh.frustumCulled = false;
  const u = { uScatter: { value: 1 }, uTime: { value: 0 }, uFlow: { value: 0 }, uQuiet: { value: 0 }, uMouse: { value: new Vector3(9, 9, 0) } };
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = `attribute vec3 aHome, aFar; attribute vec4 aRnd; uniform float uScatter, uTime, uFlow, uQuiet; uniform vec3 uMouse;
      mat3 spinAbout(vec3 a, float r) { float c = cos(r), s = sin(r), t = 1. - c; return mat3(t*a.x*a.x+c, t*a.x*a.y+s*a.z, t*a.x*a.z-s*a.y, t*a.x*a.y-s*a.z, t*a.y*a.y+c, t*a.y*a.z+s*a.x, t*a.x*a.z+s*a.y, t*a.y*a.z-s*a.x, t*a.z*a.z+c); }
      vec2 turn(vec2 p, float r) { float c = cos(r), s = sin(r); return vec2(c*p.x - s*p.y, s*p.x + c*p.y); }
      ` + s.vertexShader
      .replace('#include <beginnormal_vertex>', `
        float d = smoothstep(0., 1., clamp(uScatter * 1.7 - aRnd.x * .7, 0., 1.));
        vec2 off = aHome.xy - uMouse.xy; float near = exp(-dot(off, off) * 3.) * uMouse.z * (1. - d);
        vec3 out3 = aFar; out3.xz = turn(out3.xz + vec2(0., 3.5), uTime * .03 + uFlow) - vec2(0., 3.5); out3.z = mix(out3.z, -4. - abs(out3.z + 3.5), uQuiet); out3.y += sin(uTime * .4 + aRnd.y * 6.3) * .25;
        vec3 at = mix(aHome, out3, d);
        at.xz = turn(at.xz, d * (1. - d) * 5.);
        at.z += sin(aHome.x * 2.2 + aHome.y * 2.8 - uTime * 1.6) * .05 * (1. - d) + near * (.5 + aRnd.y * .9) * sign(aHome.z + .001);
        at.xy += normalize(off + .0001) * near * .28;
        mat3 spin = spinAbout(normalize(aRnd.yzw - .5), d * (3. + aRnd.x * 6. + uTime * .5) + near * 2.);
        /* while a scene is being read only a few cubes stay, far behind it */
        float big = mix(1., (.3 + aRnd.w * .6) * mix(1., step(.95, aRnd.z), uQuiet), d);
        vec3 objectNormal = spin * normal;
        #ifdef USE_INSTANCING_COLOR
          vColor.rgb *= mix(1., .38, d);
        #endif`)
      .replace('#include <begin_vertex>', 'vec3 transformed = spin * (position * big) + at;');
  };
  return { mesh, u };
}
