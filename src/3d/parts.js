/* Shared pieces: the logo solids, the studio lighting and the easing used by both 3D scenes. */
import { Scene, Mesh, Shape, ExtrudeGeometry, MeshPhysicalMaterial, MeshBasicMaterial, BoxGeometry, PMREMGenerator, DirectionalLight, Color, Group } from 'three';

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

/* A flat picture of the logo, used to place the cubes: white pieces in red, ribbon in green */
export function drawLogo(g, w, h, unit) {
  g.translate(w / 2, h / 2);
  [[TOP, '#f00'], [BOTTOM, '#f00'], [RIBBON, '#0f0']].forEach(([cmds, fill]) => {
    g.beginPath();
    cmds.forEach(([c, ...p]) => { const q = p.map((v, i) => (i % 2 ? -Y(v) : X(v)) / unit); if (c === 'M') g.moveTo(...q); else if (c === 'L') g.lineTo(...q); else g.bezierCurveTo(...q); });
    g.closePath(); g.fillStyle = fill; g.fill();
  });
}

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
  box('#2f6bff', 9, [4, .8, .1], [3, -6, 2]);
  box('#2a3444', 1, [14, 14, .1], [0, 0, 10]);
  const p = new PMREMGenerator(renderer);
  const env = p.fromScene(s, 0.02).texture;
  p.dispose();
  return env;
}

export function light(scene, renderer) {
  scene.environment = studio(renderer);
  const key = new DirectionalLight('#ffffff', 2.4); key.position.set(-3, 3, 8); scene.add(key);
  const warm = new DirectionalLight('#3d7bff', 3); warm.position.set(4, -5, 1.5); scene.add(warm);
}

export function logo() {
  const white = new MeshPhysicalMaterial({ color: '#ffffff', roughness: .34, metalness: .05, clearcoat: .8, clearcoatRoughness: .16 });
  const blue = new MeshPhysicalMaterial({ color: '#4583dc', roughness: .3, metalness: .08, clearcoat: 1, clearcoatRoughness: .08 });
  const group = new Group();
  const pieces = [solid(TOP, .62, white), solid(RIBBON, .86, blue), solid(BOTTOM, .62, white)];
  pieces.forEach((p) => group.add(p));
  return { group, pieces };
}

/* Where each piece goes when taken apart: x, y, z, rx, ry, rz */
export const APART = [
  [-0.3, 0.75, 0.5, 0.35, -0.5, 0.12],
  [0.55, 0.0, 1.0, -0.15, 0.6, -0.16],
  [-0.25, -0.75, -0.3, -0.4, -0.35, -0.1]
];
export function pose(pieces, open) {
  pieces.forEach((p, i) => { const s = APART[i]; p.position.set(s[0] * open, s[1] * open, s[2] * open); p.rotation.set(s[3] * open, s[4] * open, s[5] * open); });
}
