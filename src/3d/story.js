/* The home page scene. It stays behind the whole page. Scrolling moves through:
   0 the logo, 1 Build, 2 Improve, 3 Fix, 4 Scale, then 5 quiet silk behind the remaining sections. */
import { Group, Mesh, Vector3, Quaternion, Euler } from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { logo, pose } from './parts.js';
import { stage } from './stage.js';
import { silk, dust } from './silk.js';
import { clamp, ease, mix, tex, face, slab, makeLaptop, makePhone, makeWall, wipe } from './devices.js';
import { paint, fontsReady } from './screens.js';

/* One column per moment. Objects travel in from outside the frame rather than fading. */
const KEYS = {
  logoX: [0, -.6, 0, 0, 0, 0], logoY: [.12, .5, 0, 0, .5, 6], logoZ: [0, 12.5, 14, -16, 0, 0], logoS: [1.24, 1.2, 1, 1, .66, .6], logoOpen: [0, 1.7, 1.7, 0, 0, 0], logoYaw: [-.5, .5, .5, 0, 5.78, 7],
  lapX: [-1, -.12, 0, 8.5, 9, 9], lapY: [-6, -.86, -.86, -.6, -2, -2], lapYaw: [-1.6, -.45, .34, 1.4, 1.4, 1.4], lid: [0, 1, 1, 1, 1, 1],
  phoneX: [6.5, 1.5, 6.5, 7, 7, 7], phoneY: [-1.5, -.28, .8, 1, 1, 1], phoneYaw: [-3.4, -.36, 2, 2, 2, 2],
  wallX: [-9, -9, -9, 0, 0, 0], burst: [1, 1, 1, 0, 0, 0], ring: [0, 0, 0, 0, 1, 1], ringY: [0, 0, 0, 0, 0, 7],
  floor: [1, 1, 1, 1, .6, 0], silkY: [.2, .5, .2, .3, .7, .2], silkZ: [0, -1, -1, -1.4, -1.6, 1], glow: [1, .62, .62, .55, .55, .36]
};
const LAST = 5;
const at = (name, p) => { const k = KEYS[name], i = Math.min(LAST - 1, Math.floor(p)); return mix(k[i], k[i + 1], p - i); };

export function story(host) {
  const root = host.closest('.story'), panels = Array.from(root.querySelectorAll('.story__panel'));
  const phoneSize = innerWidth < 768;
  const S = stage(host, { floor: !phoneSize, glow: true }), { scene, camera, canvas } = S;
  const world = new Group(); scene.add(world);
  const cloth = silk(phoneSize), specks = dust(phoneSize ? 140 : 340);
  scene.add(cloth.group, specks.mesh);

  const mark = logo(); world.add(mark.group);
  const lapCanvas = paint('clinic'), lapCtx = lapCanvas.getContext('2d'), lapTex = tex(lapCanvas), phoneTex = tex(paint('phone')), wallTex = tex(paint('property'));
  const lap = makeLaptop(lapTex), laptop = lap.group, phone = makePhone(phoneTex).group, broken = makeWall(wallTex), wall = broken.group;
  world.add(laptop, phone, wall);

  /* Finished products circling the logo; the wall above takes slot 0 */
  const ring = new Group(), RAD = 2.6, SLOTS = 6, cardTex = ['restaurant', 'school', 'clinic', 'leads', 'restaurant'].map((n) => tex(paint(n)));
  const slots = cardTex.map((map) => {
    const g = new Group(), s = 1.9, f = face(s, s / 1.6, .06, map), e = new Mesh(new RoundedBoxGeometry(s + .04, s / 1.6 + .04, .05, 2, .02), slab);
    f.position.z = .028; const r = f.clone(); r.rotation.y = Math.PI; r.position.z = -.028; g.add(e, f, r); ring.add(g); return g;
  });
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

  let p = 0, goal = 0, px = 0, py = 0, mx = 0, my = 0, spin = 0, turn = 0, drag = null, time = 0, intro = 1, travel = 0, travelTo = 0, wide = true, dist = 10;
  let paused = false, raf = 0, last = 0;

  function measure() {
    const mid = innerHeight / 2, c = panels.map((n) => { const r = n.getBoundingClientRect(); return r.top + r.height / 2; });
    c.push(c[c.length - 1] + innerHeight * .95);
    let v = 0;
    for (let i = 0; i < c.length - 1; i++) if (mid > c[i]) v = i + clamp((mid - c[i]) / (c[i + 1] - c[i]));
    const i = Math.floor(v); goal = Math.min(LAST, i + ease((v - i - .2) / .6)); travelTo = scrollY / innerHeight;
    const on = Math.round(goal);
    panels.forEach((n, j) => n.classList.toggle('is-on', j === on));
  }

  const q = new Quaternion(), e = new Euler(), v3 = new Vector3();
  function draw() {
    const bob = Math.sin(time * .9), sway = Math.sin(time * .5), small = wide ? 0 : clamp(1 - p), between = Math.sin((p % 1) * Math.PI);
    screen(p);

    /* the studio lights glide over the polished surfaces */
    scene.environmentRotation.set(0, time * .22 + p * 1.4, 0);
    cloth.set(time, travel * .34 + intro * .9, at('glow', p) * (wide ? 1 : .8) * (1 - intro * .75));
    cloth.group.position.set(mx * -.35, at('silkY', p) + my * .15, at('silkZ', p) + between * (p < 4 ? 3.1 : 1)); cloth.group.rotation.set(0, mx * .05, -.16 + p * .09);
    specks.u.uTime.value = time; specks.u.uFlow.value = travel * .35; specks.u.uPx.value = canvas.height / 900;

    const depth = at('logoZ', p), z = depth > 0 ? depth * dist / 10.6 : depth; /* always flies past the camera, however far back it stands */
    mark.group.position.set(at('logoX', p), at('logoY', p) + bob * .05 + small * .25, z + intro * -5);
    mark.group.scale.setScalar(at('logoS', p) * (1 - small * .34));
    mark.group.rotation.set(.08 + my * .2, at('logoYaw', p) + sway * .34 + mx * .4 + turn - intro * 3.4, 0);
    pose(mark.pieces, at('logoOpen', p) + intro * 1.5);
    mark.group.visible = z < dist - 1 && z > -14 && p < 4.95;

    laptop.position.set(at('lapX', p), at('lapY', p) + bob * .02, 0);
    laptop.rotation.set(.12 + my * .05, at('lapYaw', p) + sway * .06 + mx * .14, 0);
    lap.open((at('lid', p) - .35) / .65);
    laptop.visible = p > .02 && p < 2.98;

    phone.position.set(at('phoneX', p), at('phoneY', p) - bob * .06, 1.3);
    phone.rotation.set(.05 + my * .08, at('phoneYaw', p) + mx * .18 - sway * .08, .05);
    phone.visible = p > .02 && p < 2;

    const r = at('ring', p), rot = time * .18 * r + r * 1.6 + turn, burst = at('burst', p), up = at('ringY', p);
    const place = (g, i, amount, s) => {
      const a = i / SLOTS * Math.PI * 2 + rot;
      g.position.set(Math.sin(a) * RAD, 0, Math.cos(a) * RAD).multiplyScalar(amount); g.rotation.set(0, a, 0); g.scale.setScalar(Math.max(.001, s));
    };
    ring.rotation.x = .24 * r + my * .06; ring.position.y = -.36 * r + up; ring.visible = r > .01 && p < 4.95;
    slots.forEach((g, i) => { const k = ease((r - i * .07) / .6); place(g, i + 1, .3 + .7 * k, k); });
    place(wall, 0, 1, 1);
    v3.copy(wall.position).applyEuler(ring.rotation).add(ring.position); q.setFromEuler(ring.rotation).multiply(wall.quaternion);
    e.set(.04 + my * .08, -.34 + sway * .07 + mx * .18, 0);
    wall.quaternion.setFromEuler(e).slerp(q, r);
    wall.position.set(at('wallX', p), .16 + bob * .04, 0).lerp(v3, r);
    wall.scale.setScalar(mix(1.12, .49, r));
    wall.visible = p > 2.02 && p < 4.95;
    broken.burst(burst);

    if (S.mirror) { S.mirror.material.uniforms.uShow.value = at('floor', p); S.mirror.visible = p < 4.9; }
    camera.position.set(mx * .3, .35 + my * -.2, dist - between * 1.3); camera.rotation.set(-.035, mx * .015, Math.sin(p * Math.PI * 2) * .03);
    S.render();
  }

  function frame(now) {
    raf = 0;
    const real = (now - last) / 1000, dt = Math.min(.05, real); last = now;
    S.pace(real);
    const k = (s) => 1 - Math.exp(-dt * s);
    if (!paused) time += dt;
    p += (goal - p) * k(6); travel += (travelTo - travel) * k(4); mx += (px - mx) * k(3); my += (py - my) * k(3); intro += (0 - intro) * k(1.9); turn += (spin - turn) * k(8);
    draw();
    if (!paused || Math.abs(goal - p) > .001 || Math.abs(travelTo - travel) > .002 || Math.abs(spin - turn) > .001 || intro > .002) wake();
  }
  function wake() { if (!raf && !document.hidden) raf = requestAnimationFrame(frame); }
  const resume = () => { last = performance.now(); wake(); };

  function fit() {
    const f = S.fit(); if (!f) return;
    wide = f.w >= 1024;
    /* leave room for the words: on the left on wide screens, underneath on narrow ones */
    camera.setViewOffset(f.w, f.h, wide ? -f.w * .215 : 0, wide ? 0 : f.h * .15, f.w, f.h);
    dist = wide ? Math.max(10.6, 17.2 / camera.aspect) : Math.max(13, 9.2 / camera.aspect);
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
  b.classList.add('mark3d__pause--page'); document.body.appendChild(b);

  new ResizeObserver(fit).observe(host);
  document.addEventListener('visibilitychange', resume);
  fontsReady().then(() => {
    load();
    [[phoneTex, 'phone'], [wallTex, 'property'], [cardTex[0], 'restaurant'], [cardTex[1], 'school'], [cardTex[2], 'clinic'], [cardTex[3], 'leads'], [cardTex[4], 'restaurant']].forEach(([t, n]) => { t.image = paint(n); t.needsUpdate = true; });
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
