/* The home page scene. Scrolling moves through five moments:
   0 the logo, 1 Build (laptop and phone arrive), 2 Improve (an old site becomes a new one),
   3 Fix (a broken screen snaps together), 4 Scale (the finished products circle the logo). */
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, InstancedMesh, Object3D, Shape, ShapeGeometry, ExtrudeGeometry, PlaneGeometry,
  MeshPhysicalMaterial, MeshStandardMaterial, MeshBasicMaterial, CanvasTexture, SRGBColorSpace, NeutralToneMapping, DoubleSide, Vector3, Quaternion, Euler
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { light, logo, pose } from './parts.js';
import { paint, fontsReady } from './screens.js';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
const mix = (a, b, t) => a + (b - a) * t;

/* One row per moment. Objects travel in from outside the frame rather than fading. */
const KEYS = {
  markX: [0, .6, .6, 0, 0], markY: [0, 8, 8, 8, .42], markZ: [0, -2, -3, -3, 0], markS: [1.12, 1, 1, .7, .62], markOpen: [0, .9, 1, .4, 0], markYaw: [-.5, -.35, .3, 2.6, 5.78],
  lapX: [-1, -.15, 0, 7.5, 9], lapY: [-5.2, -.92, -.92, -.6, -2], lapYaw: [-1.3, -.42, .3, 1.3, 1.3], lid: [0, 1, 1, 1, 1],
  phoneX: [5.5, 1.75, 5.5, 7, 7], phoneY: [-1.5, -.45, .6, 1, 1], phoneYaw: [-2.4, -.34, 1.5, 1.5, 1.5],
  wallX: [-9, -8.5, -8, 0, 0], burst: [1, 1, 1, 0, 0], ring: [0, 0, 0, 0, 1]
};
const at = (name, p) => { const k = KEYS[name], i = Math.min(3, Math.floor(p)); return mix(k[i], k[i + 1], p - i); };

function rounded(w, h, r) {
  const s = new Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  return s;
}
function face(w, h, r, map) {
  const g = new ShapeGeometry(rounded(w, h, r), 10), p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + .5, p.getY(i) / h + .5);
  return new Mesh(g, new MeshBasicMaterial({ map, toneMapped: false }));
}

export function story(host) {
  const root = host.closest('.story');
  const panels = Array.from(root.querySelectorAll('.story__panel'));
  const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.toneMapping = NeutralToneMapping;
  const canvas = renderer.domElement;
  canvas.setAttribute('aria-hidden', 'true');
  host.appendChild(canvas);

  const scene = new Scene(), camera = new PerspectiveCamera(30, 1, .1, 60), world = new Group();
  scene.add(world);
  light(scene, renderer);

  const tex = (c) => { const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t; };
  const metal = new MeshPhysicalMaterial({ color: '#c3c9d4', metalness: .85, roughness: .32 });
  const black = new MeshStandardMaterial({ color: '#0a0b0e', roughness: .45, metalness: .2 });

  const mark = logo();
  world.add(mark.group);

  /* Laptop */
  const laptop = new Group(), lid = new Group(), lapCanvas = paint('clinic'), lapCtx = lapCanvas.getContext('2d'), lapTex = tex(lapCanvas);
  laptop.add(new Mesh(new RoundedBoxGeometry(3.5, .11, 2.3, 4, .05), metal));
  const pad = new Mesh(new PlaneGeometry(1.05, .62), new MeshStandardMaterial({ color: '#a4abb8', metalness: .7, roughness: .45 })); pad.rotation.x = -Math.PI / 2; pad.position.set(0, .057, .74); laptop.add(pad);
  const keys = new InstancedMesh(new RoundedBoxGeometry(.19, .03, .17, 2, .012), black, 70), o = new Object3D();
  for (let i = 0; i < 70; i++) { o.position.set(-1.45 + (i % 14) * .223, .062, -.72 + Math.floor(i / 14) * .225); o.updateMatrix(); keys.setMatrixAt(i, o.matrix); }
  laptop.add(keys);
  const shell = new Mesh(new RoundedBoxGeometry(3.5, 2.26, .07, 4, .034), metal); shell.position.set(0, 1.13, 0);
  const bezel = new Mesh(new ShapeGeometry(rounded(3.44, 2.2, .06), 8), black); bezel.position.set(0, 1.13, .037);
  const lapScreen = face(3.28, 2.05, .03, lapTex); lapScreen.position.set(0, 1.14, .04);
  lid.add(shell, bezel, lapScreen); lid.position.set(0, .06, -1.12); laptop.add(lid);
  world.add(laptop);

  /* Phone */
  const phone = new Group();
  const body = new ExtrudeGeometry(rounded(.96, 1.98, .16), { depth: .06, bevelEnabled: true, bevelThickness: .025, bevelSize: .025, bevelSegments: 4, curveSegments: 14 }); body.translate(0, 0, -.03);
  const glass = new Mesh(new ShapeGeometry(rounded(.96, 1.98, .16), 12), black); glass.position.z = .057;
  const phoneTex = tex(paint('phone')), phoneScreen = face(.9, 1.86, .13, phoneTex); phoneScreen.position.z = .06;
  phone.add(new Mesh(body, metal), glass, phoneScreen);
  world.add(phone);

  /* The screen that arrives in pieces */
  const wall = new Group(), wallTex = tex(paint('property')), tiles = [], COLS = 5, ROWS = 4, WW = 3.9, WH = WW / 1.6;
  const back = new MeshStandardMaterial({ color: '#1b2030', roughness: .5 });
  const tileMat = new MeshBasicMaterial({ map: wallTex, toneMapped: false });
  for (let i = 0; i < COLS * ROWS; i++) {
    const cx = i % COLS, cy = Math.floor(i / COLS), w = WW / COLS, h = WH / ROWS;
    const front = new PlaneGeometry(w, h), uv = front.attributes.uv;
    for (let n = 0; n < 4; n++) uv.setXY(n, (cx + uv.getX(n)) / COLS, (cy + uv.getY(n)) / ROWS);
    const t = new Group(), f = new Mesh(front, tileMat), b = new Mesh(new RoundedBoxGeometry(w, h, .06, 1, .002), back);
    f.position.z = .031; t.add(b, f); wall.add(t);
    const r = (n) => { const v = Math.sin(i * 91.7 + n * 47.3) * 43758.5; return (v - Math.floor(v)) * 2 - 1; };
    const hx = -WW / 2 + w * (cx + .5), hy = -WH / 2 + h * (cy + .5);
    tiles.push({ t, hx, hy, d: [hx * .9 + r(1) * .8, hy * .9 + r(2) * .7, r(3) * 2.4, r(4) * 1.6, r(5) * 1.8, r(6) * 1.2], lag: (r(7) + 1) / 2 });
  }
  world.add(wall);

  /* Finished products circling the logo; the wall above takes slot 0 */
  const ring = new Group(), RAD = 2.5, SLOTS = 6, cardTex = ['restaurant', 'school', 'clinic', 'leads', 'restaurant'].map((n) => tex(paint(n)));
  const slots = cardTex.map((map) => { const g = new Group(), s = 1.75, f = face(s, s / 1.6, .06, map), e = new Mesh(new RoundedBoxGeometry(s + .04, s / 1.6 + .04, .05, 2, .02), back); f.position.z = .028; const r = f.clone(); r.rotation.y = Math.PI; r.position.z = -.028; g.add(e, f, r); ring.add(g); return g; });
  world.add(ring);

  /* Laptop screen: clinic site in "Build", then the old site wiped into the new one in "Improve" */
  let shots = {}, shown = '';
  const load = () => { shots = { a: paint('clinic'), old: paint('oldsite'), neu: paint('restaurant') }; shown = ''; };
  load();
  function screen(p) {
    const old = p > 1.3, w = old ? Math.round(ease((p - 1.55) / .38) * 160) * 8 : -1, id = old + ':' + w;
    if (id === shown) return; shown = id;
    if (!old) lapCtx.drawImage(shots.a, 0, 0);
    else {
      lapCtx.drawImage(shots.old, 0, 0);
      if (w > 0) { lapCtx.drawImage(shots.neu, 0, 0, w, 800, 0, 0, w, 800); if (w < 1280) { lapCtx.fillStyle = '#ff8a1f'; lapCtx.fillRect(w - 5, 0, 10, 800); } }
    }
    lapTex.needsUpdate = true;
  }

  let p = 0, goal = 0, px = 0, py = 0, mx = 0, my = 0, spin = 0, turn = 0, drag = null, time = 0, intro = 1;
  let paused = false, visible = true, raf = 0, last = 0, ratio = Math.min(devicePixelRatio || 1, 1.75), slow = 0, wide = true;

  function measure() {
    const mid = innerHeight / 2, c = panels.map((n) => { const r = n.getBoundingClientRect(); return r.top + r.height / 2; });
    let v = 0;
    for (let i = 0; i < c.length - 1; i++) if (mid > c[i]) v = i + clamp((mid - c[i]) / (c[i + 1] - c[i]));
    const i = Math.floor(v); goal = Math.min(4, i + ease((v - i - .2) / .6));
    const on = Math.round(goal);
    panels.forEach((n, j) => n.classList.toggle('is-on', j === on));
  }

  const q = new Quaternion(), e = new Euler(), v3 = new Vector3();
  function draw() {
    const bob = Math.sin(time * .9), sway = Math.sin(time * .6);
    screen(p);
    const small = wide ? 0 : clamp(1 - p); /* on phones the headline sits right under the logo */
    mark.group.position.set(at('markX', p), at('markY', p) + bob * .04 + small * .62, at('markZ', p));
    mark.group.scale.setScalar(at('markS', p) * (1 - small * .36));
    mark.group.rotation.set(.12 + my * .16, at('markYaw', p) + sway * .16 + mx * .3 + turn - intro * 1.1, 0);
    pose(mark.pieces, at('markOpen', p) + intro);

    laptop.position.set(at('lapX', p), at('lapY', p) + bob * .03, 0);
    laptop.rotation.set(.2 + my * .06, at('lapYaw', p) + sway * .04 + mx * .12, 0);
    lid.rotation.x = mix(Math.PI / 2 - .02, -.2, ease((at('lid', p) - .35) / .65));
    laptop.visible = p > .02 && p < 2.98;

    phone.position.set(at('phoneX', p), at('phoneY', p) - bob * .06, 1.3);
    phone.rotation.set(.06 + my * .08, at('phoneYaw', p) + mx * .16 - sway * .05, .05);
    phone.visible = p > .02 && p < 2;

    const r = at('ring', p), rot = time * .16 * r + r * 1.6 + turn, burst = at('burst', p);
    const place = (g, i, amount, size) => {
      const a = i / SLOTS * Math.PI * 2 + rot;
      g.position.set(Math.sin(a) * RAD, 0, Math.cos(a) * RAD).multiplyScalar(amount); g.rotation.set(0, a, 0); g.scale.setScalar(Math.max(.001, size));
    };
    ring.rotation.x = .3 * r + my * .06; ring.position.y = -.45 * r; ring.visible = r > .01;
    slots.forEach((g, i) => { const k = ease((r - i * .07) / .6); place(g, i + 1, .3 + .7 * k, k); });

    /* the wall eases from centre stage into slot 0 */
    place(wall, 0, 1, 1);
    v3.copy(wall.position).applyEuler(ring.rotation).add(ring.position); q.setFromEuler(ring.rotation).multiply(wall.quaternion);
    e.set(.08 + my * .08, -.3 + sway * .05 + mx * .16, 0);
    wall.quaternion.setFromEuler(e).slerp(q, r);
    wall.position.set(at('wallX', p), .05 + bob * .04, 0).lerp(v3, r);
    wall.scale.setScalar(mix(1.1, .455, r));
    wall.visible = p > 2.02;
    tiles.forEach(({ t, hx, hy, d, lag }) => {
      const b = 1 - ease((1 - burst - lag * .35) / .65);
      t.position.set(hx + d[0] * b, hy + d[1] * b, d[2] * b); t.rotation.set(d[3] * b, d[4] * b, d[5] * b);
    });
    renderer.render(scene, camera);
  }

  function frame(now) {
    raf = 0;
    const real = (now - last) / 1000, dt = Math.min(.05, real); last = now;
    if (real < .5) { slow = real > .028 ? slow + 1 : Math.max(0, slow - 2); if (slow > 30 && ratio > .8) { ratio = Math.max(.8, ratio * .8); slow = 0; fit(); } }
    const k = (s) => 1 - Math.exp(-dt * s);
    if (!paused) time += dt;
    p += (goal - p) * k(7); mx += (px - mx) * k(4); my += (py - my) * k(4); intro += (0 - intro) * k(2.6); turn += (spin - turn) * k(8);
    draw();
    if (!paused || Math.abs(goal - p) > .001 || Math.abs(spin - turn) > .001 || intro > .001) wake();
  }
  function wake() { if (!raf && visible && !document.hidden) raf = requestAnimationFrame(frame); }
  const resume = () => { last = performance.now(); wake(); };

  function fit() {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    renderer.setPixelRatio(ratio); renderer.setSize(w, h, false);
    camera.aspect = w / h;
    wide = w >= 1024;
    /* leave room for the words: on the left on wide screens, underneath on narrow ones */
    camera.setViewOffset(w, h, wide ? -w * .215 : 0, wide ? h * .01 : h * .235, w, h);
    camera.position.set(0, 0, wide ? Math.max(11, 17.5 / camera.aspect) : Math.max(14, 9.6 / camera.aspect));
    camera.updateProjectionMatrix();
    measure(); draw(); wake();
  }

  addEventListener('scroll', () => { measure(); wake(); }, { passive: true });
  root.addEventListener('pointermove', (ev) => {
    if (drag !== null) { spin = drag.from + (ev.clientX - drag.x) * .01; wake(); return; }
    if (ev.pointerType === 'mouse') { px = ev.clientX / innerWidth * 2 - 1; py = ev.clientY / innerHeight * 2 - 1; wake(); }
  });
  canvas.addEventListener('pointerdown', (ev) => { drag = { x: ev.clientX, from: spin }; canvas.setPointerCapture(ev.pointerId); });
  const drop = () => { if (drag) { drag = null; const full = Math.round(spin / (Math.PI * 2)) * Math.PI * 2; turn -= full; spin = 0; wake(); } };
  canvas.addEventListener('pointerup', drop); canvas.addEventListener('pointercancel', drop);

  const b = document.createElement('button');
  b.type = 'button'; b.className = 'mark3d__pause'; b.setAttribute('aria-label', 'Pause animation');
  b.addEventListener('click', () => { paused = !paused; b.setAttribute('aria-label', paused ? 'Play animation' : 'Pause animation'); b.classList.toggle('is-paused', paused); resume(); });
  host.appendChild(b);

  new ResizeObserver(fit).observe(host);
  new IntersectionObserver((en) => { visible = en[en.length - 1].isIntersecting; if (visible) resume(); }).observe(host);
  document.addEventListener('visibilitychange', resume);

  /* Redraw the screens once the web fonts are in */
  fontsReady().then(() => {
    load();
    [[phoneTex, 'phone'], [wallTex, 'property'], [cardTex[0], 'restaurant'], [cardTex[1], 'school'], [cardTex[2], 'clinic'], [cardTex[3], 'leads'], [cardTex[4], 'restaurant']].forEach(([t, n]) => { t.image = paint(n); t.needsUpdate = true; });
    wake();
  });
  fit();
  requestAnimationFrame(() => host.classList.add('is-ready'));
}
