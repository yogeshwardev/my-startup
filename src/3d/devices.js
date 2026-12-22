/* The 3D objects shared by the home story and the inner pages: laptop, phone and the screen that falls to pieces. */
import {
  Group, Mesh, InstancedMesh, Object3D, Shape, ShapeGeometry, ExtrudeGeometry, PlaneGeometry,
  MeshPhysicalMaterial, MeshStandardMaterial, MeshBasicMaterial, CanvasTexture, SRGBColorSpace
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
export const mix = (a, b, t) => a + (b - a) * t;
export const tex = (c) => { const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t; };

const metal = new MeshPhysicalMaterial({ color: '#aeb6c6', metalness: 1, roughness: .26 });
const black = new MeshStandardMaterial({ color: '#0a0b0e', roughness: .45, metalness: .2 });
export const slab = new MeshStandardMaterial({ color: '#1b2030', roughness: .5 });

function rounded(w, h, r) {
  const s = new Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  return s;
}
export function face(w, h, r, map) {
  const g = new ShapeGeometry(rounded(w, h, r), 10), p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + .5, p.getY(i) / h + .5);
  return new Mesh(g, new MeshBasicMaterial({ map, toneMapped: false }));
}

export function makeLaptop(map) {
  const group = new Group(), lid = new Group(), o = new Object3D();
  group.add(new Mesh(new RoundedBoxGeometry(3.5, .11, 2.3, 4, .05), metal));
  const pad = new Mesh(new PlaneGeometry(1.05, .62), new MeshStandardMaterial({ color: '#a4abb8', metalness: .7, roughness: .45 }));
  pad.rotation.x = -Math.PI / 2; pad.position.set(0, .057, .74); group.add(pad);
  const keys = new InstancedMesh(new RoundedBoxGeometry(.19, .03, .17, 2, .012), black, 70);
  for (let i = 0; i < 70; i++) { o.position.set(-1.45 + (i % 14) * .223, .062, -.72 + Math.floor(i / 14) * .225); o.updateMatrix(); keys.setMatrixAt(i, o.matrix); }
  group.add(keys);
  const shell = new Mesh(new RoundedBoxGeometry(3.5, 2.26, .07, 4, .034), metal); shell.position.set(0, 1.13, 0);
  const bezel = new Mesh(new ShapeGeometry(rounded(3.44, 2.2, .06), 8), black); bezel.position.set(0, 1.13, .037);
  const screen = face(3.28, 2.05, .03, map); screen.position.set(0, 1.14, .04);
  /* a sheet of glass, so the studio lights slide across the screen */
  const glass = new Mesh(new PlaneGeometry(3.28, 2.05), new MeshPhysicalMaterial({ color: '#000', metalness: 0, roughness: .08, clearcoat: 1, transparent: true, opacity: .16 })); glass.position.set(0, 1.14, .043);
  lid.add(shell, bezel, screen, glass); lid.position.set(0, .06, -1.12); group.add(lid);
  return { group, open(v) { lid.rotation.x = mix(Math.PI / 2 - .02, -.2, ease(v)); } };
}

export function makePhone(map) {
  const group = new Group();
  const body = new ExtrudeGeometry(rounded(.96, 1.98, .16), { depth: .06, bevelEnabled: true, bevelThickness: .025, bevelSize: .025, bevelSegments: 4, curveSegments: 14 }); body.translate(0, 0, -.03);
  const glass = new Mesh(new ShapeGeometry(rounded(.96, 1.98, .16), 12), black); glass.position.z = .057;
  const screen = face(.9, 1.86, .13, map); screen.position.z = .06;
  group.add(new Mesh(body, metal), glass, screen);
  return { group };
}

export function makeWall(map) {
  const group = new Group(), tiles = [], COLS = 5, ROWS = 4, W = 3.9, H = W / 1.6, w = W / COLS, h = H / ROWS;
  const mat = new MeshBasicMaterial({ map, toneMapped: false });
  for (let i = 0; i < COLS * ROWS; i++) {
    const cx = i % COLS, cy = Math.floor(i / COLS), front = new PlaneGeometry(w, h), uv = front.attributes.uv;
    for (let n = 0; n < 4; n++) uv.setXY(n, (cx + uv.getX(n)) / COLS, (cy + uv.getY(n)) / ROWS);
    const t = new Group(), f = new Mesh(front, mat); f.position.z = .031;
    t.add(new Mesh(new RoundedBoxGeometry(w, h, .06, 1, .002), slab), f); group.add(t);
    const r = (n) => { const v = Math.sin(i * 91.7 + n * 47.3) * 43758.5; return (v - Math.floor(v)) * 2 - 1; };
    const hx = -W / 2 + w * (cx + .5), hy = -H / 2 + h * (cy + .5);
    tiles.push({ t, hx, hy, d: [hx * .9 + r(1) * .8, hy * .9 + r(2) * .7, r(3) * 2.4, r(4) * 1.6, r(5) * 1.8, r(6) * 1.2], lag: (r(7) + 1) / 2 });
  }
  return {
    group,
    burst(v) {
      tiles.forEach(({ t, hx, hy, d, lag }) => {
        const b = 1 - ease((1 - v - lag * .35) / .65);
        t.position.set(hx + d[0] * b, hy + d[1] * b, d[2] * b); t.rotation.set(d[3] * b, d[4] * b, d[5] * b);
      });
    }
  };
}

/* Old site on the left of the line, new site wiped over it. v: 0 = old, 1 = new */
export function wipe(ctx, before, after, v) {
  const w = Math.round(ease(v) * 1280);
  ctx.drawImage(before, 0, 0);
  if (w > 0) ctx.drawImage(after, 0, 0, w, 800, 0, 0, w, 800);
  if (w > 0 && w < 1280) { ctx.fillStyle = '#5b95e3'; ctx.fillRect(w - 5, 0, 10, 800); }
}
