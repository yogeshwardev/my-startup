/* 3D for the Benzo site. The home page gets the scroll story; inner pages get the logo on its own.
   Source file. The site serves the bundled copy in assets/js/mark3d.js; see README "3D" to rebuild it. */
import { Group } from 'three';
import { logo, pose } from './parts.js';
import { stage } from './stage.js';
import { silk, dust } from './silk.js';
import { story } from './story.js';
import { makeLaptop, makePhone, makeWall, tex, wipe, clamp } from './devices.js';
import { paint, fontsReady } from './screens.js';

const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* What stands beside the page title. open runs 1 (arriving) to 0 (settled) and rises again as you scroll away. */
function subject(name, refresh) {
  const [kind, screen] = name.split(':');
  if (kind === 'laptop') {
    const c = paint(screen === 'redesign' ? 'oldsite' : screen), map = tex(c), g = c.getContext('2d'), { group, open } = makeLaptop(map);
    let a = paint(screen === 'redesign' ? 'oldsite' : screen), b = screen === 'redesign' ? paint('restaurant') : null, was = -1;
    fontsReady().then(() => { a = paint(screen === 'redesign' ? 'oldsite' : screen); if (b) b = paint('restaurant'); was = -1; refresh(); });
    return { group, yaw: -.45, y: -.9, wide: true, set(v) {
      open(1 - clamp((v - .35) / .6));
      const w = b ? Math.round(clamp(1.15 - v * 2.6) * 120) / 120 : 0;
      if (w !== was) { was = w; if (b) wipe(g, a, b, w); else g.drawImage(a, 0, 0); map.needsUpdate = true; }
    } };
  }
  if (kind === 'phone') {
    const map = tex(paint('phone')), { group } = makePhone(map); group.scale.setScalar(2);
    fontsReady().then(() => { map.image = paint('phone'); map.needsUpdate = true; refresh(); });
    return { group, yaw: -.5, y: 0, set(v) { group.position.y = -v * 1.2; group.rotation.z = .08 + v * .5; } };
  }
  if (kind === 'wall') {
    const map = tex(paint('property')), { group, burst } = makeWall(map);
    fontsReady().then(() => { map.image = paint('property'); map.needsUpdate = true; refresh(); });
    return { group, yaw: -.4, y: 0, wide: true, set: burst };
  }
  const { group, pieces } = logo();
  return { group, yaw: -.5, y: 0, set: (v) => pose(pieces, v) };
}

function badge(host) {
  const S = stage(host, { glow: true }), { scene, camera, canvas } = S;
  const phone = innerWidth < 768, cloth = silk(phone), specks = dust(phone ? 60 : 160);
  scene.add(cloth.group, specks.mesh);
  const item = host.dataset.show === 'silk' ? { group: new Group(), yaw: 0, y: 0, set() {} } : subject(host.dataset.show || 'logo', () => { draw(); wake(); }), group = item.group;
  group.position.y = item.y; scene.add(group);

  const now = { open: still ? 0 : 1.05, yaw: item.yaw - (still ? 0 : 1.3), pitch: .14 }, to = { open: 0, yaw: item.yaw, pitch: .14 };
  let scroll = 0, px = 0, py = 0, drag = null, turn = 0, raf = 0, last = 0, time = 3, seen = true;
  const draw = () => {
    item.set(now.open); group.rotation.set(now.pitch, now.yaw + Math.sin(time * .5) * .16, group.rotation.z);
    scene.environmentRotation.set(0, time * .22, 0);
    cloth.set(time, scroll * .8, .8); cloth.group.position.set(1.5, .2 + scroll, -.6); cloth.group.rotation.z = .12;
    specks.u.uTime.value = time; specks.u.uFlow.value = scroll; specks.u.uPx.value = canvas.height / 900;
    S.render();
  };
  function frame(t) {
    raf = 0;
    const real = (t - last) / 1000, dt = Math.min(.05, real); last = t; S.pace(real); time += dt;
    to.open = scroll * .5; to.yaw = item.yaw + px * .4 + scroll + turn; to.pitch = .14 + py * .2;
    for (const k in now) now[k] += (to[k] - now[k]) * (1 - Math.exp(-dt * (k === 'open' ? 2.4 : 4)));
    draw(); wake();
  }
  function wake() { if (!raf && !still && seen && !document.hidden && !paused) raf = requestAnimationFrame(frame); }
  let paused = false;
  new ResizeObserver(() => {
    const f = S.fit(); if (!f) return;
    const wide = f.w >= 1100;
    group.visible = wide;
    camera.position.z = item.wide ? Math.max(10.5, 9.4 * 1.6 / camera.aspect * 1.3) : 11.8;
    camera.setViewOffset(f.w, f.h, wide ? -Math.min(400, f.w * .28) : 0, 0, f.w, f.h);
    camera.updateProjectionMatrix(); draw(); wake();
  }).observe(host);
  const resume = () => { last = performance.now(); wake(); };
  new IntersectionObserver((en) => { seen = en[en.length - 1].isIntersecting; if (seen) resume(); }).observe(host);
  document.addEventListener('visibilitychange', resume);
  if (!still) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'mark3d__pause'; b.setAttribute('aria-label', 'Pause animation');
    b.addEventListener('click', () => { paused = !paused; b.setAttribute('aria-label', paused ? 'Play animation' : 'Pause animation'); b.classList.toggle('is-paused', paused); resume(); });
    host.appendChild(b);
  }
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
    const s = host.closest('.story'); if (s) s.classList.remove('is-live'); document.body.classList.remove('has-scene');
  }
});
