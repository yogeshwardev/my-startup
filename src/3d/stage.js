/* Renderer, studio backdrop, lighting and polished floor shared by every 3D scene on the site. */
import { WebGLRenderer, Scene, PerspectiveCamera, NeutralToneMapping, CanvasTexture, SRGBColorSpace, PlaneGeometry } from 'three';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';
import { light } from './parts.js';

const MIRROR = {
  name: 'Floor',
  uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, uShow: { value: 1 } },
  vertexShader: 'uniform mat4 textureMatrix; varying vec4 vR; varying vec3 vW; void main() { vR = textureMatrix * vec4(position, 1.); vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uShow; varying vec4 vR; varying vec3 vW;
    void main() { vec2 p = vR.xy / vR.w; vec3 c = vec3(0.); float s = .0022 + max(0., vW.z + 4.) * .0002;
      for (int x = -2; x <= 2; x++) for (int y = -2; y <= 2; y++) c += min(texture2D(tDiffuse, p + vec2(float(x), float(y) * 1.7) * s).rgb, vec3(1.));
      float fade = smoothstep(4.2, 0., vW.z) * smoothstep(-12., -3., vW.z) * smoothstep(9., 3., abs(vW.x));
      gl_FragColor = vec4(c / 25. * .42, fade * uShow);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`
};

export const FLOOR = -1;

/* A dark studio wall: a soft pool of grey light behind the subject, black at the edges so it meets the page */
function backdrop(cx) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 320;
  const g = c.getContext('2d'), d = g.createImageData(512, 320);
  for (let y = 0, i = 0; y < 320; y++) for (let x = 0; x < 512; x++, i += 4) {
    const r = Math.hypot((x / 512 - cx) / .5, (y / 320 - .42) / .55), v = Math.max(0, 1 - r) ** 1.6 * 34 + Math.random();
    d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255;
  }
  g.putImageData(d, 0, 0);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; return t;
}

export function stage(host, { floor = false, centre = false } = {}) {
  const renderer = new WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
  renderer.toneMapping = NeutralToneMapping;
  const canvas = renderer.domElement;
  canvas.setAttribute('aria-hidden', 'true');
  host.appendChild(canvas);
  const scene = new Scene(), camera = new PerspectiveCamera(30, 1, .1, 60);
  scene.background = backdrop(centre ? .5 : .7);
  light(scene, renderer);

  let mirror = null, ratio = Math.min(devicePixelRatio || 1, 2), slow = 0, w = 1, h = 1;
  if (floor) {
    mirror = new Reflector(new PlaneGeometry(40, 20), { textureWidth: 640, textureHeight: 400, shader: MIRROR, multisample: 0 });
    mirror.material.transparent = true; mirror.rotation.x = -Math.PI / 2; mirror.position.y = FLOOR; scene.add(mirror);
  }
  const size = () => {
    renderer.setPixelRatio(ratio); renderer.setSize(w, h, false);
  };
  return {
    renderer, canvas, scene, camera, mirror,
    fit() { w = canvas.clientWidth; h = canvas.clientHeight; if (!w || !h) return null; camera.aspect = w / h; size(); return { w, h }; },
    render() { renderer.render(scene, camera); },
    /* When a device cannot keep up: lower the sharpness, then drop the floor reflection */
    pace(seconds) {
      if (seconds > .4) return;
      slow = seconds > .027 ? slow + 1 : Math.max(0, slow - 1.5);
      if (slow < 28) return;
      slow = 0;
      if (ratio > 1) ratio = Math.max(1, ratio * .8); else if (mirror) { scene.remove(mirror); mirror.dispose(); mirror = null; } else if (ratio > .7) ratio *= .85; else return;
      size();
    }
  };
}
