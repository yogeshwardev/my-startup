/* The home page scene. Scrolling moves through five moments:
   0 the finished product, 1 Build, 2 Improve, 3 Fix, 4 Scale. */
import { Group, Mesh } from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { logo, pose } from './parts.js';
import { stage, FLOOR } from './stage.js';
import { clamp, ease, mix, tex, face, slab, makeLaptop, makePhone, makeWall, wipe } from './devices.js';
import { paint, fontsReady } from './screens.js';

/* One column per moment. Objects travel in from outside the frame rather than fading. */
const KEYS = {
  logoZ: [-16, -16, -16, -16, 0], logoYaw: [-7, -7, -7, -7, -.45],
  lapX: [0, -.35, 0, 9, 9], lapYaw: [-.42, .36, 5.94, 4.4, 4.4],
  phoneX: [7, 1.75, 7, 7, 7], phoneYaw: [-6.6, -.3, 3, 3, 3],
  wallX: [-9, -9, -9, 0, 0], burst: [1, 1, 1, 0, 0], ring: [0, 0, 0, 0, 1]
};
const LAST = 4;
const at = (name, p) => { const k = KEYS[name], i = Math.min(LAST - 1, Math.floor(p)); return mix(k[i], k[i + 1], p - i); };

export function story(host) {
  const root = host.closest('.story'), panels = Array.from(root.querySelectorAll('.story__panel'));
  const phoneSize = innerWidth < 768;
  const S = stage(host, { floor: !phoneSize, centre: innerWidth < 1024 }), { scene, camera, canvas } = S;
  const world = new Group(); scene.add(world);
  const mark = logo(); world.add(mark.group);
  const lapCanvas = paint('clinic'), lapCtx = lapCanvas.getContext('2d'), lapTex = tex(lapCanvas), phoneTex = tex(paint('phone')), wallTex = tex(paint('property'));
  const lap = makeLaptop(lapTex), laptop = lap.group, phone = makePhone(phoneTex).group, broken = makeWall(wallTex), wall = broken.group;
  world.add(laptop, phone, wall);

  /* "Scale": the repaired screen steps back beside a second product, with the logo standing between them */
  const nextTex = tex(paint('leads')), next = new Group();
  { const w = 3.3, h = w / 1.6, front = face(w, h, .06, nextTex); front.position.z = .032; next.add(new Mesh(new RoundedBoxGeometry(w + .04, h + .04, .06, 2, .02), slab), front); }
  world.add(next);

  /* Laptop screen: clinic site in "Build", then the old site wiped into the new one in "Improve" */
  const REEL = ['clinic', 'school', 'restaurant', 'leads', 'property'], HOLD = 3.4;
  let shots = {}, shown = '';
  const load = () => { shots = { reel: REEL.map(paint), old: paint('oldsite'), neu: paint('restaurant') }; shown = ''; };
  load();
  /* Hero and "Build": the screen runs through the demo products. "Improve": an old site is wiped into its new version. */
  function screen(p) {
    const old = p > 1.5, t = Math.max(0, time - 1.5) / HOLD, n = Math.floor(t);
    const w = Math.round((old ? clamp((p - 1.68) / .27) : ease((t - n - .74) / .26)) * 160) / 160, id = old + ':' + n + ':' + w;
    if (id === shown) return; shown = id;
    if (old) wipe(lapCtx, shots.old, shots.neu, w);
    else if (w > 0) wipe(lapCtx, shots.reel[n % REEL.length], shots.reel[(n + 1) % REEL.length], w);
    else lapCtx.drawImage(shots.reel[n % REEL.length], 0, 0);
    lapTex.needsUpdate = true;
  }

  let p = 0, goal = 0, px = 0, py = 0, mx = 0, my = 0, spin = 0, turn = 0, drag = null, time = 0, intro = 1, wide = true, seen = true, dist = 10;
  let paused = false, raf = 0, last = 0;

  function measure() {
    const mid = innerHeight / 2, c = panels.map((n) => { const r = n.getBoundingClientRect(); return r.top + r.height / 2; });
    let v = 0;
    for (let i = 0; i < c.length - 1; i++) if (mid > c[i]) v = i + clamp((mid - c[i]) / (c[i + 1] - c[i]));
    const i = Math.floor(v); goal = Math.min(LAST, i + ease((v - i - .2) / .6));
    const on = Math.round(goal);
    panels.forEach((n, j) => n.classList.toggle('is-on', j === on));
  }

  function draw() {
    const sway = Math.sin(time * .7), between = Math.sin((p % 1) * Math.PI);
    screen(p);
    scene.environmentRotation.set(0, mx * .25 + sway * .12, 0);

    const z = at('logoZ', p);
    mark.group.position.set(0, FLOOR + .74, z + .9); mark.group.scale.setScalar(.45);
    mark.group.rotation.set(0, at('logoYaw', p) + sway * .4 + mx * .3 + turn, 0);
    pose(mark.pieces, 0);
    mark.group.visible = z > -14;

    laptop.position.set(at('lapX', p), FLOOR + .07, 0);
    laptop.rotation.set(0, at('lapYaw', p) + sway * .13 + mx * .16 - intro * 1.6 + (p < 2 ? turn : 0), 0);
    lap.open(clamp(1 - intro * 1.05) * (p > 1 && p < 2 ? 1 - .93 * between ** 2 : 1)); /* closes, turns right round, opens on the next site */
    laptop.visible = p < 2.98;

    phone.position.set(at('phoneX', p), FLOOR + 1.02, 1.15);
    phone.rotation.set(-.06, at('phoneYaw', p) + mx * .2 - sway * .16, 0);
    phone.visible = p > .02 && p < 2;

    const r = at('ring', p), size = mix(1.12, .8, r), tall = (o) => FLOOR + .02 + o * 1.05;
    wall.position.set(at('wallX', p) - 1.85 * r, tall(mix(1.29, size, r)), -1.3 * r);
    wall.rotation.set(0, mix(-.34, .42, r) + sway * .1 + mx * .16, 0);
    wall.scale.setScalar(size); wall.visible = p > 2.02;
    broken.burst(at('burst', p));
    next.position.set(1.85 + (1 - r) * 7, tall(.8), -1.3); next.rotation.set(0, -.42 + sway * .1 + mx * .16, 0); next.scale.setScalar(.8); next.visible = r > .01;

    camera.position.set(mx * .35, 1.5 + my * -.3, dist - between * 1.1); camera.lookAt(mx * .05, .28, 0);
    S.render();
  }

  function frame(now) {
    raf = 0;
    const real = (now - last) / 1000, dt = Math.min(.05, real); last = now;
    S.pace(real);
    const k = (s) => 1 - Math.exp(-dt * s);
    if (!paused) time += dt;
    p += (goal - p) * k(5); mx += (px - mx) * k(3); my += (py - my) * k(3); intro += (0 - intro) * k(2.1); turn += (spin - turn) * k(8);
    draw();
    if (!paused || Math.abs(goal - p) > .001 || Math.abs(spin - turn) > .001 || intro > .002) wake();
  }
  function wake() { if (!raf && seen && !document.hidden) raf = requestAnimationFrame(frame); }
  const resume = () => { last = performance.now(); wake(); };

  function fit() {
    const f = S.fit(); if (!f) return;
    wide = f.w >= 1024;
    /* leave room for the words: on the left on wide screens, underneath on narrow ones */
    if (wide) { camera.setViewOffset(f.w, f.h, -f.w * .215, 0, f.w, f.h); dist = Math.max(10.6, 17.2 / camera.aspect); } else {
      /* the scene takes whatever height the tallest text block leaves above it */
      const free = Math.max(120, f.h - 92 - Math.max(...panels.map((n) => n.querySelector('.story__text').offsetHeight)));
      camera.setViewOffset(f.w, f.h, 0, (f.h - free) / 2 - 6, f.w, f.h);
      dist = Math.max(9.2 / camera.aspect, 2.9 * f.h / (.536 * free));
    }
    camera.updateProjectionMatrix();
    measure(); draw(); wake();
  }

  addEventListener('scroll', () => { measure(); wake(); }, { passive: true });
  addEventListener('pointermove', (ev) => {
    if (drag !== null) { spin = drag.from + (ev.clientX - drag.x) * .01; wake(); return; }
    if (ev.pointerType === 'mouse') { px = ev.clientX / innerWidth * 2 - 1; py = ev.clientY / innerHeight * 2 - 1; wake(); }
  }, { passive: true });
  canvas.addEventListener('pointerdown', (ev) => { drag = { x: ev.clientX, from: spin }; canvas.setPointerCapture(ev.pointerId); });
  const drop = () => { if (drag) { drag = null; turn -= Math.round(spin / (Math.PI * 2)) * Math.PI * 2; spin = 0; wake(); } };
  canvas.addEventListener('pointerup', drop); canvas.addEventListener('pointercancel', drop);

  const b = document.createElement('button');
  b.type = 'button'; b.className = 'mark3d__pause'; b.setAttribute('aria-label', 'Pause animation');
  b.addEventListener('click', () => { paused = !paused; b.setAttribute('aria-label', paused ? 'Play animation' : 'Pause animation'); b.classList.toggle('is-paused', paused); resume(); });
  host.appendChild(b);
  new IntersectionObserver((en) => { seen = en[en.length - 1].isIntersecting; if (seen) resume(); }).observe(host);

  new ResizeObserver(fit).observe(host);
  document.addEventListener('visibilitychange', resume);
  fontsReady().then(() => {
    load();
    [[phoneTex, 'phone'], [wallTex, 'property'], [nextTex, 'leads']].forEach(([t, n]) => { t.image = paint(n); t.needsUpdate = true; });
    warm(); wake();
  });
  /* Draw everything once, unseen, so nothing stutters the first time it scrolls into view */
  function warm() {
    const back = [];
    world.traverse((o) => { back.push([o, o.visible, o.frustumCulled]); o.visible = true; o.frustumCulled = false; });
    S.render(); back.forEach(([o, v, c]) => { o.visible = v; o.frustumCulled = c; });
  }
  fit(); warm(); draw();
  requestAnimationFrame(() => host.classList.add('is-ready'));
}
