/* 3D for the Benzo site. The home page gets the scroll story; inner pages get the logo on its own.
   Source file. The site serves the bundled copy in assets/js/mark3d.js; see README "3D" to rebuild it. */
import { WebGLRenderer, Scene, PerspectiveCamera, NeutralToneMapping } from 'three';
import { light, logo, pose } from './parts.js';
import { story } from './story.js';

const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

function badge(host) {
  const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.toneMapping = NeutralToneMapping;
  const canvas = renderer.domElement;
  canvas.setAttribute('aria-hidden', 'true');
  host.appendChild(canvas);
  const scene = new Scene(), camera = new PerspectiveCamera(30, 1, .1, 50);
  light(scene, renderer);
  const { group, pieces } = logo();
  scene.add(group);

  const now = { open: still ? 0 : 1.05, yaw: still ? -.5 : -1.5, pitch: .14 }, to = { open: 0, yaw: -.5, pitch: .14 };
  let scroll = 0, px = 0, py = 0, drag = null, turn = 0, raf = 0, last = 0;
  const draw = () => { pose(pieces, now.open); group.rotation.set(now.pitch, now.yaw, 0); renderer.render(scene, camera); };
  function frame(t) {
    raf = 0;
    const dt = Math.min(.05, (t - last) / 1000); last = t;
    to.open = scroll * .5; to.yaw = -.5 + px * .4 + scroll + turn; to.pitch = .14 + py * .2;
    let moving = false;
    for (const k in now) { now[k] += (to[k] - now[k]) * (1 - Math.exp(-dt * 4)); if (Math.abs(to[k] - now[k]) > .001) moving = true; }
    draw(); if (moving) wake();
  }
  function wake() { if (!raf && !still) raf = requestAnimationFrame(frame); }
  new ResizeObserver(() => {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75)); renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.position.z = Math.max(9.8, 8.8 / camera.aspect); camera.updateProjectionMatrix(); draw(); wake();
  }).observe(host);
  const area = host.closest('section');
  addEventListener('scroll', () => { scroll = Math.min(1, scrollY / (area.offsetTop + area.offsetHeight)); if (scroll < 1) wake(); }, { passive: true });
  area.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; px = e.clientX / innerWidth * 2 - 1; py = e.clientY / innerHeight * 2 - 1; wake(); });
  canvas.addEventListener('pointerdown', (e) => { drag = e.clientX; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', (e) => { if (drag !== null) { turn = (e.clientX - drag) * .011; wake(); } });
  ['pointerup', 'pointercancel'].forEach((n) => canvas.addEventListener(n, () => { drag = null; now.yaw -= Math.round(turn / 6.2832) * 6.2832; turn = 0; wake(); }));
  requestAnimationFrame(() => host.classList.add('is-ready'));
}

document.querySelectorAll('[data-mark3d]').forEach((host) => {
  try { (host.dataset.mark3d === 'story' && !still ? story : badge)(host); } catch (e) {
    host.classList.add('is-flat');
    const s = host.closest('.story'); if (s) s.classList.remove('is-live');
  }
});
