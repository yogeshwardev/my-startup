/* The home page scene. Scrolling moves through five moments:
   0 the logo, 1 Build (laptop and phone arrive), 2 Improve (an old site becomes a new one),
   3 Fix (a broken screen snaps together), 4 Scale (the finished products circle the logo). */
import { WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, Vector2, Vector3, Raycaster, Plane, NeutralToneMapping, Quaternion, Euler } from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { light } from './parts.js';
import { cubeLogo } from './cubes.js';
import { clamp, ease, mix, tex, face, slab, makeLaptop, makePhone, makeWall, wipe } from './devices.js';
import { paint, fontsReady } from './screens.js';

/* One row per moment. Objects travel in from outside the frame rather than fading. */
const KEYS = {
  scatter: [0, 1, 1, 1, 0], logoY: [0, 0, 0, 0, .42], logoS: [1.12, 1.1, 1.1, 1.1, .62], logoYaw: [-.5, 0, 0, 0, 5.78],
  lapX: [-1, -.15, 0, 7.5, 9], lapY: [-5.2, -.92, -.92, -.6, -2], lapYaw: [-1.3, -.42, .3, 1.3, 1.3], lid: [0, 1, 1, 1, 1],
  phoneX: [5.5, 1.75, 5.5, 7, 7], phoneY: [-1.5, -.45, .6, 1, 1], phoneYaw: [-2.4, -.34, 1.5, 1.5, 1.5],
  wallX: [-9, -8.5, -8, 0, 0], burst: [1, 1, 1, 0, 0], ring: [0, 0, 0, 0, 1]
};
const at = (name, p) => { const k = KEYS[name], i = Math.min(3, Math.floor(p)); return mix(k[i], k[i + 1], p - i); };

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

  const cubes = cubeLogo(innerWidth < 768);
  world.add(cubes.mesh);
  const lapCanvas = paint('clinic'), lapCtx = lapCanvas.getContext('2d'), lapTex = tex(lapCanvas), phoneTex = tex(paint('phone')), wallTex = tex(paint('property'));
  const lap = makeLaptop(lapTex), laptop = lap.group, phone = makePhone(phoneTex).group, broken = makeWall(wallTex), wall = broken.group;
  world.add(laptop, phone, wall);

  /* Finished products circling the logo; the wall above takes slot 0 */
  const ring = new Group(), RAD = 2.5, SLOTS = 6, cardTex = ['restaurant', 'school', 'clinic', 'leads', 'restaurant'].map((n) => tex(paint(n)));
  const slots = cardTex.map((map) => { const g = new Group(), s = 1.75, f = face(s, s / 1.6, .06, map), e = new Mesh(new RoundedBoxGeometry(s + .04, s / 1.6 + .04, .05, 2, .02), slab); f.position.z = .028; const r = f.clone(); r.rotation.y = Math.PI; r.position.z = -.028; g.add(e, f, r); ring.add(g); return g; });
  world.add(ring);

  /* Laptop screen: clinic site in "Build", then the old site wiped into the new one in "Improve" */
  let shots = {}, shown = '';
  const load = () => { shots = { a: paint('clinic'), old: paint('oldsite'), neu: paint('restaurant') }; shown = ''; };
  load();
  function screen(p) {
    const old = p > 1.3, w = old ? Math.round(clamp((p - 1.55) / .38) * 160) / 160 : -1, id = old + ':' + w;
    if (id === shown) return; shown = id;
    if (old) wipe(lapCtx, shots.old, shots.neu, w); else lapCtx.drawImage(shots.a, 0, 0);
    lapTex.needsUpdate = true;
  }

  let p = 0, goal = 0, px = 0, py = 0, mx = 0, my = 0, spin = 0, turn = 0, drag = null, time = 0, intro = 1;
  let paused = false, visible = true, raf = 0, last = 0, ratio = Math.min(devicePixelRatio || 1, 1.75), slow = 0, wide = true, dist = 11;

  function measure() {
    const mid = innerHeight / 2, c = panels.map((n) => { const r = n.getBoundingClientRect(); return r.top + r.height / 2; });
    let v = 0;
    for (let i = 0; i < c.length - 1; i++) if (mid > c[i]) v = i + clamp((mid - c[i]) / (c[i + 1] - c[i]));
    const i = Math.floor(v); goal = Math.min(4, i + ease((v - i - .2) / .6));
    const on = Math.round(goal);
    panels.forEach((n, j) => n.classList.toggle('is-on', j === on));
  }

  /* where the mouse points on the logo, in the logo's own space */
  const ray = new Raycaster(), flat = new Plane(), hit = new Vector3(), ndc = new Vector2(), normal = new Vector3();
  let hover = 0, hoverTo = 0;
  function aim() {
    hover += (hoverTo - hover) * .12;
    const m = cubes.mesh; m.updateMatrixWorld(); camera.updateMatrixWorld();
    ray.setFromCamera(ndc, camera);
    flat.setFromNormalAndCoplanarPoint(normal.set(0, 0, 1).transformDirection(m.matrixWorld), m.position);
    if (ray.ray.intersectPlane(flat, hit)) { m.worldToLocal(hit); cubes.u.uMouse.value.set(hit.x, hit.y, hover); }
  }

  const q = new Quaternion(), e = new Euler(), v3 = new Vector3();
  function draw() {
    const bob = Math.sin(time * .9), sway = Math.sin(time * .6);
    screen(p);
    const small = wide ? 0 : clamp(1 - p); /* on phones the headline sits right under the logo */
    const logoMesh = cubes.mesh, scatter = clamp(at('scatter', p) + intro);
    logoMesh.position.set(0, at('logoY', p) + bob * .04 + small * .62, 0);
    logoMesh.scale.setScalar(at('logoS', p) * (1 - small * .36));
    logoMesh.rotation.set((.12 + my * .16) * (1 - scatter), at('logoYaw', p) + (sway * .16 + mx * .3 + turn) * (1 - scatter) + mx * .06, 0);
    cubes.u.uScatter.value = scatter; cubes.u.uTime.value = time; cubes.u.uFlow.value = p * .55 + intro * .8;
    cubes.u.uQuiet.value = intro > 0 ? 0 : 1 - ease(Math.sin((p % 1) * Math.PI) * 1.6);
    aim();

    /* the camera pushes in and rolls a little between scenes */
    const between = Math.sin((p % 1) * Math.PI);
    camera.position.set(mx * .25, my * -.18, dist - between * 1.4); camera.rotation.set(0, 0, Math.sin(p * Math.PI * 2) * .035);

    laptop.position.set(at('lapX', p), at('lapY', p) + bob * .03, 0);
    laptop.rotation.set(.2 + my * .06, at('lapYaw', p) + sway * .04 + mx * .12, 0);
    lap.open((at('lid', p) - .35) / .65);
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
    broken.burst(burst);
    renderer.render(scene, camera);
  }

  function frame(now) {
    raf = 0;
    const real = (now - last) / 1000, dt = Math.min(.05, real); last = now;
    if (real < .5) { slow = real > .028 ? slow + 1 : Math.max(0, slow - 2); if (slow > 30 && ratio > .8) { ratio = Math.max(.8, ratio * .8); slow = 0; fit(); } }
    const k = (s) => 1 - Math.exp(-dt * s);
    if (!paused) time += dt;
    p += (goal - p) * k(7); mx += (px - mx) * k(4); my += (py - my) * k(4); intro = Math.max(0, intro - dt / 2.4); turn += (spin - turn) * k(8);
    draw();
    if (!paused || Math.abs(goal - p) > .001 || Math.abs(spin - turn) > .001 || intro > 0) wake();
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
    dist = wide ? Math.max(11, 17.5 / camera.aspect) : Math.max(14, 9.6 / camera.aspect);
    camera.updateProjectionMatrix();
    measure(); draw(); wake();
  }

  addEventListener('scroll', () => { measure(); wake(); }, { passive: true });
  root.addEventListener('pointermove', (ev) => {
    if (drag !== null) { spin = drag.from + (ev.clientX - drag.x) * .01; wake(); return; }
    if (ev.pointerType === 'mouse') { px = ev.clientX / innerWidth * 2 - 1; py = ev.clientY / innerHeight * 2 - 1; }
    const r = canvas.getBoundingClientRect(); ndc.set((ev.clientX - r.left) / r.width * 2 - 1, 1 - (ev.clientY - r.top) / r.height * 2); hoverTo = 1; wake();
  });
  root.addEventListener('pointerleave', () => { hoverTo = 0; });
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
