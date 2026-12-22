/* Renderer, studio reflections, mirror floor and glow shared by every 3D scene on the site. */
import { WebGLRenderer, Scene, PerspectiveCamera, NeutralToneMapping, Color, Vector2, PlaneGeometry, HalfFloatType, WebGLRenderTarget } from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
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

export function stage(host, { floor = false, glow = true } = {}) {
  const renderer = new WebGLRenderer({ antialias: !glow, alpha: false, powerPreference: 'high-performance' });
  renderer.toneMapping = NeutralToneMapping;
  const canvas = renderer.domElement;
  canvas.setAttribute('aria-hidden', 'true');
  host.appendChild(canvas);
  const scene = new Scene(), camera = new PerspectiveCamera(30, 1, .1, 60);
  scene.background = new Color('#000');
  light(scene, renderer);

  let mirror = null, composer = null, bloom = null, ratio = Math.min(devicePixelRatio || 1, 1.5), slow = 0, w = 1, h = 1;
  if (floor) {
    mirror = new Reflector(new PlaneGeometry(40, 20), { textureWidth: 640, textureHeight: 400, shader: MIRROR, multisample: 0 });
    mirror.material.transparent = true; mirror.rotation.x = -Math.PI / 2; mirror.position.y = -1.32; scene.add(mirror);
  }
  if (glow) {
    composer = new EffectComposer(renderer, new WebGLRenderTarget(4, 4, { type: HalfFloatType, samples: 4 }));
    composer.addPass(new RenderPass(scene, camera));
    bloom = new UnrealBloomPass(new Vector2(4, 4), .34, .7, 1); composer.addPass(bloom);
    composer.addPass(new OutputPass());
  }
  const size = () => {
    renderer.setPixelRatio(ratio); renderer.setSize(w, h, false);
    if (composer) { composer.setPixelRatio(ratio); composer.setSize(w, h); bloom.setSize(w * ratio * .5, h * ratio * .5); }
  };
  return {
    renderer, canvas, scene, camera, mirror,
    fit() { w = canvas.clientWidth; h = canvas.clientHeight; if (!w || !h) return null; camera.aspect = w / h; size(); return { w, h }; },
    render() { if (composer) composer.render(); else renderer.render(scene, camera); },
    /* When a device cannot keep up: lower the sharpness, then drop the mirror, then the glow */
    pace(seconds) {
      if (seconds > .4) return;
      slow = seconds > .027 ? slow + 1 : Math.max(0, slow - 1.5);
      if (slow < 28) return;
      slow = 0;
      if (ratio > 1) ratio = Math.max(1, ratio * .8); else if (mirror) { scene.remove(mirror); mirror.dispose(); mirror = null; } else if (composer) { composer.dispose(); composer = null; } else if (ratio > .7) ratio *= .85; else return;
      size();
    }
  };
}
