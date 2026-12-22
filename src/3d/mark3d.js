/* Benzo 3D mark: the logo as three solid pieces that act out Build / Improve / Fix / Scale.
   Source file. The site serves the bundled copy in assets/js/mark3d.js; see README "3D logo" to rebuild it. */
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, Shape, ExtrudeGeometry, MeshPhysicalMaterial,
  MeshBasicMaterial, BoxGeometry, PMREMGenerator, DirectionalLight, Color, NeutralToneMapping
} from 'three';

const TAU = Math.PI * 2;
const STEP_SECONDS = 3.8;
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Outlines traced from assets/img/logo-mark.png (pixel coordinates, y down). */
const X = (x) => (x - 257) / 200;
const Y = (y) => (313 - y) / 200;
function outline(cmds) {
  const s = new Shape();
  cmds.forEach(([c, ...p]) => {
    const q = p.map((v, i) => (i % 2 ? Y(v) : X(v)));
    if (c === 'M') s.moveTo(...q); else if (c === 'L') s.lineTo(...q); else s.bezierCurveTo(...q);
  });
  return s;
}
const TOP = [['M', 4, 5], ['L', 330, 5], ['C', 405, 5, 462, 62, 462, 137], ['C', 462, 195, 425, 243, 372, 261], ['L', 4, 120]];
const RIBBON = [['M', 4, 120], ['L', 412, 276], ['C', 470, 297, 510, 350, 510, 418], ['C', 510, 482, 480, 540, 440, 576], ['C', 430, 585, 420, 580, 424, 566], ['C', 427, 558, 427, 552, 427, 545], ['C', 427, 505, 400, 470, 360, 455], ['L', 85, 350], ['C', 35, 331, 4, 290, 4, 245]];
const BOTTOM = [['M', 178, 387], ['L', 360, 455], ['C', 400, 470, 427, 505, 427, 545], ['C', 428, 565, 426, 580, 418, 595], ['C', 390, 612, 355, 621, 325, 621], ['L', 4, 621], ['L', 4, 525], ['C', 4, 480, 35, 440, 85, 423]];

function solid(cmds, depth, material) {
  const bevel = 0.05;
  const g = new ExtrudeGeometry(outline(cmds), { depth: depth - bevel * 2, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel - 0.008, bevelSegments: 5, curveSegments: 40 });
  g.translate(0, 0, -(depth - bevel * 2) / 2);
  return new Mesh(g, material);
}

/* A dark studio with softboxes, used only for reflections. */
function studio(renderer) {
  const s = new Scene();
  const box = (color, power, size, pos) => {
    const m = new Mesh(new BoxGeometry(...size), new MeshBasicMaterial({ color: new Color(color).multiplyScalar(power) }));
    m.position.set(...pos); m.lookAt(0, 0, 0); s.add(m);
  };
  box('#ffffff', 9, [5, 3, .1], [-3, 6, 4]);
  box('#dbe8ff', 5, [1.2, 7, .1], [7, 1, 2]);
  box('#5b95e3', 6, [6, 2, .1], [-6, -1, -4]);
  box('#ff8a1f', 7, [4, .8, .1], [3, -6, 2]);
  box('#2a3444', 1, [14, 14, .1], [0, 0, 10]);
  const p = new PMREMGenerator(renderer);
  const env = p.fromScene(s, 0.02).texture;
  p.dispose();
  return env;
}

const spring = (v, k, c) => ({ x: v, v: 0, to: v, k, c, step(dt) { this.v += ((this.to - this.x) * this.k - this.v * this.c) * dt; this.x += this.v * dt; return Math.abs(this.v) > 1e-3 || Math.abs(this.to - this.x) > 1e-3; } });

/* Where each piece goes when taken apart: x, y, z, rx, ry, rz */
const APART = [
  [-0.3, 0.75, 0.5, 0.35, -0.5, 0.12],
  [0.55, 0.0, 1.0, -0.15, 0.6, -0.16],
  [-0.25, -0.75, -0.3, -0.4, -0.35, -0.1]
];
const LOOSE = [0.42, -0.2, 0.55, 0.05, 0.3, -0.24];

function mount(host, { cycle }) {
  let renderer;
  try { renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' }); } catch (e) { return false; }
  renderer.toneMapping = NeutralToneMapping;
  const canvas = renderer.domElement;
  canvas.setAttribute('aria-hidden', 'true');
  host.appendChild(canvas);

  const scene = new Scene();
  scene.environment = studio(renderer);
  const camera = new PerspectiveCamera(30, 1, .1, 50);
  const key = new DirectionalLight('#ffffff', 2.4); key.position.set(-3, 3, 8); scene.add(key);
  const warm = new DirectionalLight('#ff8a1f', 2.2); warm.position.set(4, -5, 1.5); scene.add(warm);

  const white = new MeshPhysicalMaterial({ color: '#ffffff', roughness: .34, metalness: .05, clearcoat: .8, clearcoatRoughness: .16 });
  const blue = new MeshPhysicalMaterial({ color: '#4583dc', roughness: .3, metalness: .08, clearcoat: 1, clearcoatRoughness: .08 });
  const root = new Group();
  const parts = [solid(TOP, .62, white), solid(RIBBON, .86, blue), solid(BOTTOM, .62, white)];
  parts.forEach((p) => root.add(p));
  scene.add(root);

  const far = still ? 0 : 1.05;
  const pieces = APART.map((a, i) => a.map((v) => spring(v * far, i === 1 ? 46 : 38, i === 1 ? 8.5 : 9)));
  const yaw = spring(still ? -.5 : -1.5, 14, 6.5);
  const pitch = spring(.14, 30, 9);
  const size = spring(1, 40, 8);

  let mode = 0, t = 0, turns = 0, scroll = 0, px = 0, py = 0, dragYaw = 0, drag = null;
  let paused = still, onScreen = true, last = 0, raf = 0, ratio = Math.min(devicePixelRatio || 1, 1.75), slow = 0;
  const words = cycle ? Array.from(document.querySelectorAll('.hero h1 span')) : [];
  const mark = () => words.forEach((w, i) => w.classList.toggle('is-on', i === mode));
  const setMode = (m) => { mode = m; t = 0; if (m === 1) turns += 1; mark(); };

  function targets() {
    const open = cycle ? Math.min(1, scroll * 1.15) : Math.min(.55, scroll * .7);
    pieces.forEach((axes, i) => {
      const wait = .75 + i * .22;
      const apart = cycle && mode === 0 && t < wait && !paused ? 1 : open;
      const loose = cycle && mode === 2 && i === 1 && t > .25 && t < 1.7 && !paused;
      axes.forEach((s, a) => { s.to = APART[i][a] * apart + (loose ? LOOSE[a] : 0); });
    });
    size.to = cycle && mode === 3 && !paused ? (t < .7 ? .74 : t < 2.6 ? 1.14 : 1) : 1;
    yaw.to = -.5 + turns * TAU + px * .4 + dragYaw + scroll * 1.1;
    pitch.to = .14 + py * .22;
  }

  function draw() {
    parts.forEach((p, i) => {
      const s = pieces[i].map((q) => q.x);
      p.position.set(s[0], s[1], s[2]); p.rotation.set(s[3], s[4], s[5]);
    });
    root.rotation.set(pitch.x, yaw.x, 0);
    root.scale.setScalar(size.x);
    renderer.render(scene, camera);
  }

  function frame(now) {
    raf = 0;
    const dt = Math.min(.05, (now - last) / 1000 || .016); last = now;
    /* On slower devices, trade sharpness for smoothness */
    slow = dt > .026 ? slow + 1 : Math.max(0, slow - 2);
    if (slow > 40 && ratio > .8) { ratio = Math.max(.8, ratio * .8); slow = 0; fit(); }
    if (cycle && !paused && !drag) { t += dt; if (t > STEP_SECONDS) setMode((mode + 1) % 4); }
    targets();
    let moving = false;
    for (let n = 0; n < 4; n++) {
      pieces.forEach((axes) => axes.forEach((s) => { moving = s.step(dt / 4) || moving; }));
      [yaw, pitch, size].forEach((s) => { moving = s.step(dt / 4) || moving; });
    }
    draw();
    if (moving || (cycle && !paused)) wake();
  }
  function wake() {
    if (raf || !onScreen || document.hidden) return;
    if (still) { targets(); [yaw, pitch, size, ...pieces.flat()].forEach((s) => { s.x = s.to; }); draw(); return; }
    raf = requestAnimationFrame(frame);
  }
  const resume = () => { last = performance.now(); wake(); };

  function fit() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(ratio);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.position.z = Math.max(9.8, 8.8 / camera.aspect);
    camera.updateProjectionMatrix();
    draw(); wake();
  }
  new ResizeObserver(fit).observe(host);
  new IntersectionObserver((e) => { onScreen = e[e.length - 1].isIntersecting; if (onScreen) resume(); }).observe(host);
  document.addEventListener('visibilitychange', resume);

  if (!still) {
    const area = host.closest('section');
    addEventListener('scroll', () => { scroll = Math.max(0, Math.min(1, scrollY / (area.offsetTop + area.offsetHeight))); wake(); }, { passive: true });
    if (matchMedia('(hover: hover)').matches) area.addEventListener('pointermove', (e) => { px = e.clientX / innerWidth * 2 - 1; py = e.clientY / innerHeight * 2 - 1; wake(); });
  }
  canvas.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, from: dragYaw }; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', (e) => { if (drag) { dragYaw = drag.from + (e.clientX - drag.x) * .011; wake(); } });
  const drop = () => { if (!drag) return; drag = null; dragYaw = Math.round(dragYaw / TAU) * TAU; wake(); };
  canvas.addEventListener('pointerup', drop);
  canvas.addEventListener('pointercancel', drop);

  if (cycle && !still) {
    mark();
    words.forEach((w, i) => w.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && !paused && mode !== i) { setMode(i); wake(); } }));
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'mark3d__pause';
    const label = () => { b.setAttribute('aria-label', paused ? 'Play animation' : 'Pause animation'); b.classList.toggle('is-paused', paused); };
    b.addEventListener('click', () => { paused = !paused; label(); resume(); });
    label(); host.appendChild(b);
  }
  fit();
  requestAnimationFrame(() => host.classList.add('is-ready'));
  return true;
}

document.querySelectorAll('[data-mark3d]').forEach((host) => {
  if (!mount(host, { cycle: host.dataset.mark3d === 'cycle' })) host.classList.add('is-flat');
});
