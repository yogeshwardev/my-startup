/* 3D for the Benzo site. The home page gets the scroll story; inner pages get one object beside the title.
   Source file. The site serves the bundled copy in assets/js/mark3d.js; see README "3D" to rebuild it. */
import { logo, pose } from './parts.js';
import { stage } from './stage.js';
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
    return { group, yaw: -.4, y: -.93, look: .1, wide: true, set(v) {
      open(1 - clamp((v - .35) / .6));
      const w = b ? Math.round(clamp(1.15 - v * 2.6) * 120) / 120 : 0;
      if (w !== was) { was = w; if (b) wipe(g, a, b, w); else g.drawImage(a, 0, 0); map.needsUpdate = true; }
    } };
  }
  if (kind === 'phone') {
    const map = tex(paint('phone')), { group } = makePhone(map); group.scale.setScalar(1.5);
    fontsReady().then(() => { map.image = paint('phone'); map.needsUpdate = true; refresh(); });
    return { group, yaw: -.4, y: .55, look: .4, set(v) { group.rotation.y += v * .4; } };
  }
  if (kind === 'wall') {
    const map = tex(paint('property')), { group, burst } = makeWall(map);
    fontsReady().then(() => { map.image = paint('property'); map.needsUpdate = true; refresh(); });
    return { group, yaw: -.36, y: .32, look: .25, wide: true, set: burst };
  }
  const { group, pieces } = logo();
  group.scale.setScalar(.8);
  return { group, yaw: -.45, y: .3, look: .25, set: () => pose(pieces, 0) };
}

function badge(host) {
  const S = stage(host, { floor: true }), { scene, camera, canvas } = S;
  const item = subject(host.dataset.show || 'logo', () => { draw(); wake(); }), group = item.group;
  group.position.y = item.y; scene.add(group);

  const now = { open: still ? 0 : 1.05, yaw: item.yaw - (still ? 0 : .5), pitch: 0 }, to = { open: 0, yaw: item.yaw, pitch: 0 };
  let dist = 11, scroll = 0, px = 0, drag = null, turn = 0, raf = 0, last = 0, seen = true;
  const draw = () => {
    item.set(now.open); group.rotation.set(now.pitch, now.yaw, group.rotation.z);
    scene.environmentRotation.set(0, px * .25, 0);
    camera.position.set(0, 1.5, dist); camera.lookAt(0, item.look, 0);
    S.render();
  };
  function frame(t) {
    raf = 0;
    const real = (t - last) / 1000, dt = Math.min(.05, real); last = t; S.pace(real);
    to.open = 0; to.yaw = item.yaw + px * .12 + scroll * .5 + turn; to.pitch = 0;
    for (const k in now) now[k] += (to[k] - now[k]) * (1 - Math.exp(-dt * (k === 'open' ? 2.4 : 4)));
    draw();
    for (const k in now) if (Math.abs(to[k] - now[k]) > .0006) { wake(); break; }
  }
  function wake() { if (!raf && !still && seen && !document.hidden) raf = requestAnimationFrame(frame); }
  new ResizeObserver(() => {
    const f = S.fit(); if (!f) return;
    dist = Math.max(item.wide ? 10.4 : 10.8, 16.5 / camera.aspect);
    camera.setViewOffset(f.w, f.h, -Math.min(400, f.w * .25), 0, f.w, f.h);
    camera.updateProjectionMatrix(); draw(); wake();
  }).observe(host);
  const resume = () => { last = performance.now(); wake(); };
  new IntersectionObserver((en) => { seen = en[en.length - 1].isIntersecting; if (seen) resume(); }).observe(host);
  document.addEventListener('visibilitychange', resume);
  const area = host.closest('section');
  addEventListener('scroll', () => { scroll = Math.min(1, scrollY / (area.offsetTop + area.offsetHeight)); if (scroll < 1) wake(); }, { passive: true });
  area.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; px = e.clientX / innerWidth * 2 - 1; wake(); });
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
