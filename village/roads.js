// The way down, the crossroads, the GitHub road (left) and the LinkedIn road (right).
import * as T from 'three';
import { sin, cos, PI, box, cyl, ball, cone, ringGeo, rough, shade, rnd, ground, arch, gable, bend, LAP } from './kit.js';
import { stops } from './data.js';
import { buildStops, stopX, GAP } from './stops.js';

export const ROAD_Z = 30, END = stopX(stops.length - 1) + 9;
/** Street lamps stand between the buildings, never in front of a screen or a sign. */
export const lamps = [-5.7, -15.3, -24, -28, -31.9, -35.8, -39.8, -44.1, -48.1, -54.3, -59.1, -65.3, -68.6, -72.5, -76.3, -80.1, -84, -89, -94];
/** Evenly spaced places along the GitHub road, for benches and other street furniture. */
export const slots = Array.from({ length: 16 }, (_, i) => -10.5 - i * 4.7);
// The buildings, quarter by quarter. floors and roof give each its own height; stop is the card it opens.
export const houses = [
  { stop: 'ng-checkup', name: 'ng-checkup', x: -18.2, w: 4.4, floors: 6, prop: 'clock', wall: 0xfff6e6, roof: 0xc4492f },
  { stop: 'plugins', name: 'VS Code', x: -26, floors: 2, prop: 'code', wall: 0xc9e0e8, roof: 0x3f6f7c },
  { stop: 'plugins', name: 'Chrome', x: -29.9, floors: 1, prop: 'browser', wall: 0xf3e0a0, roof: 0xb5602f, tall: true },
  { stop: 'plugins', name: 'WebStorm', x: -33.8, floors: 2, prop: 'plug', wall: 0xf3cdb8, roof: 0x5a4a7a },
  { stop: 'plugins', name: 'GitHub Action', x: -37.7, floors: 1, prop: 'lights', wall: 0xd9e8c4, roof: 0x3a4147, tall: true },
  { stop: 'parohija', name: 'Моја Парохија', x: -46.2, floors: 2, prop: 'app', wall: 0xf3cdb8, roof: 0x7b1e2b },
  { stop: 'packages', name: 'ng-signal-toast', x: -70.6, floors: 2, prop: 'toast', wall: 0xfff6e6, roof: 0xb5602f, tall: true },
  { stop: 'packages', name: 'ng-signal-select', x: -74.4, floors: 1, prop: 'mast', wall: 0xc9e0e8, roof: 0xc4492f },
  { stop: 'packages', name: 'ng-number-field', x: -78.2, floors: 1, prop: 'digits', wall: 0xf3e0a0, roof: 0x3f6f7c, tall: true },
  { stop: 'packages', name: 'ng-phone-input', x: -82, floors: 1, prop: 'phone', wall: 0xd9e8c4, roof: 0x7a4a3a },
].map(h => ({ w: 2.9, ...h, H: h.floors * 1.5 + (h.floors === 1 ? 0.75 : 0.2), rise: h.tall ? 1.5 : 1.15 }));
export const CHURCH = -56.6, SCREEN = [-10.6, 7.6], BOARDS = { parohija: -51.2, crkva: -62.2 };

export function buildRoads(kit) {
  const { add, place, part } = kit, out = { places: {}, turning: [], swaying: [], rolling: [] };
  const earth = 0xd9b884;
  const path = kit.road([[-5.75, 0.6], [-5.4, 2.6], [-4.6, 5], [-3, 7.6], [0.4, 10.6], [3, 14], [2, 18], [-1.6, 21.6], [-1, 25.6], [0, 30]], 1.25, earth);
  const trail = kit.road([[-5.4, 2], [-3.2, 0.5], [1.2, 0.3], [5, -1.4], [6.9, -4], [8, -7.6]], 0.7, earth, 0.05);
  // Both roads leave the crossroads and meet again in front of the stage
  const arc = (from, to) => Array.from({ length: 60 }, (_, i) => bend(from + (to - from) * i / 59, ROAD_Z)), MEET = END + 9; kit.road(arc(-0.4, MEET - LAP), 2.7, 0x9b9a8c); kit.road(arc(0.4, MEET), 2.7, 0x59616a);
  const nearRoad = (x, z) => Math.abs(z - ROAD_Z) < 1.9; const worn = [...path.getSpacedPoints(60), ...trail.getSpacedPoints(40)];
  out.path = path; out.nearRoad = (x, z) => nearRoad(x, z) || ((x - 7.6) / 3.3) ** 2 + ((z - 1.7) / 2.3) ** 2 < 1 || (x < -7.6 && x > -11.2 && z > 3.3 && z < 4.9) || worn.some(p => Math.hypot(p.x - x, p.z - z) < 0.85);

  // Cobbles on one road, a painted line on the other, lamps on both
  const stone = kit.paint(box(0.42, 0.1, 0.3), 0xffffff), cob = new T.InstancedMesh(stone, new T.MeshStandardMaterial({ flatShading: true, roughness: 0.95 }), 1960), d = new T.Object3D(), col = new T.Color();
  for (let i = 0; i < 1960; i++) { const r = i % 8, x = -2 - Math.floor(i / 8) * 0.4 - (r % 2) * 0.2, z = ROAD_Z - 1.12 + r * 0.32, [X, Z, a] = bend(x, z); d.position.set(X, ground(X, Z) + 0.06 + rnd() * 0.03, Z); d.rotation.y = a + (rnd() - 0.5) * 0.2; d.updateMatrix(); cob.setMatrixAt(i, d.matrix); cob.setColorAt(i, col.setScalar(0.42 + rnd() * 0.25)); } out.cobbles = cob.material; out.earth = [path.material, trail.material]; cob.receiveShadow = true; cob.raycast = () => {}; kit.scene.add(cob);
  const run = place(null, 0, ROAD_Z); for (let x = 3; x < END; x += 1.7) { add(box(0.8, 0.02, 0.09), 0xfff6e6, x, 0.13, 0); for (const z of [-1.25, 1.25]) add(box(1.98, 0.12, 0.14), 0xc9ccc6, x, 0.06, z); } kit.curve(run, ROAD_Z);
  for (const x of lamps) kit.lampPost(x, ROAD_Z - 1.75); for (let i = 0; i < stops.length; i++) kit.lampPost(stopX(i) + GAP / 2, ROAD_Z - 1.75);

  // Signpost at the crossroads
  const sign = out.sign = place('cross', 0, ROAD_Z - 2.6); out.taps = []; add(cyl(0.11, 0.14, 4.4, 8), 0x8a5c38, 0, 2.2, 0); add(cone(0.2, 0.25, 8), 0x6d3f2a, 0, 4.5, 0); for (let i = 0; i < 7; i++) add(rough(ball(0.26, 1), 0.12), 0xa4a69c, cos(i * 0.9) * 0.36, 0.08, sin(i * 0.9) * 0.36);
  const arm = (s, y, bg, text) => { add(box(2.3, 0.58, 0.09), bg, s * 1.2, y, 0.12); add(cyl(0.41, 0.41, 0.09, 3), bg, s * 2.44, y, 0.12, [PI / 2, s > 0 ? PI / 2 : -PI / 2, 0]); kit.board(text, 2.1, 0.5, { bg: '#' + bg.toString(16).padStart(6, '0'), fg: '#ffffff', x: s * 1.24, y, z: 0.175, size: 0.7 }); };
  arm(-1, 3.75, 0x24292f, 'GitHub'); arm(1, 3.05, 0x0a66c2, 'LinkedIn'); add(box(1.5, 0.42, 0.08), 0x8a5c38, 0, 2.3, 0.12); kit.board('Село · Village', 1.4, 0.36, { bg: '#8a5c38', y: 2.3, z: 0.17 });
  // Each board leads where it says. The boxes are not drawn; they make the targets big enough for a finger.
  for (const [to, x, y, w, h] of [['gh', -1.45, 3.75, 2.8, 0.8], ['li', 1.45, 3.05, 2.8, 0.8], ['village', 0, 2.3, 1.7, 0.62]]) { const tap = kit.live(add(box(w, h, 0.4), new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false }), x, y, 0.15)); tap.castShadow = tap.receiveShadow = false; Object.assign(tap.userData, { flat: true, to }); out.taps.push(tap); }

  // GitHub road: three quarters, each on its own paving and behind its own gate
  const props = {
    app() { const c = document.createElement('canvas'); c.width = 180; c.height = 340; const p = c.getContext('2d'); p.fillStyle = '#fbf7f0'; p.fillRect(0, 0, 180, 340); p.fillStyle = '#7b1e2b'; p.fillRect(0, 0, 180, 84); p.fillStyle = '#fff'; p.font = '800 25px "Alegreya Sans",sans-serif'; p.fillText('Славе 2026', 16, 50); [['Сретеновић', '#2f6fae'], ['Петровић', '#2f7a4a'], ['Николић', '#b48a3a']].forEach(([n, k], i) => { p.fillStyle = '#fff'; p.fillRect(12, 98 + i * 78, 156, 66); p.fillStyle = '#2b1230'; p.font = '700 19px "Alegreya Sans",sans-serif'; p.fillText(n, 22, 124 + i * 78); p.fillStyle = k; p.fillRect(22, 136 + i * 78, 112, 14); }); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; add(box(0.78, 1.42, 0.12), 0x22252a, 0.2, 0.74, 0.1, [-0.08, 0, 0]); add(new T.PlaneGeometry(0.69, 1.29), new T.MeshBasicMaterial({ map: t }), 0.2, 0.745, 0.166, [-0.08, 0, 0]).castShadow = false; },
    clock() { add(cyl(0.6, 0.6, 0.1, 28), 0xffffff, 0, 8.1, 1.72, [PI / 2, 0, 0]); add(new T.TorusGeometry(0.6, 0.09, 7, 32, PI * 1.7), 0x6dbb3a, 0, 8.1, 1.8, [0, 0, PI / 2 - PI * 1.7]); kit.board('85', 0.7, 0.5, { bg: '#ffffff', fg: '#2b1230', y: 8.1, z: 1.785, size: 0.95 }); },
    toast() { const p = part(0.2, 0.55, 0); out.turning.push(p); add(box(0.8, 0.7, 0.18), 0xf0c27a, 0, 0.1, 0, undefined, p); for (const x of [-0.22, 0.22]) add(cyl(0.23, 0.23, 0.18, 14), 0xf0c27a, x, 0.45, 0, [PI / 2, 0, 0], p); add(box(0.9, 0.78, 0.13), 0xa8672e, 0, 0.09, 0, undefined, p); for (const x of [-0.22, 0.22]) add(cyl(0.29, 0.29, 0.13, 14), 0xa8672e, x, 0.46, 0, [PI / 2, 0, 0], p); add(box(0.28, 0.22, 0.24), 0xffe27a, 0, 0.18, 0.03, [0, 0, 0.3], p); },
    code() { for (const [s, x] of [[-1, -0.25], [1, 0.75]]) for (const e of [-1, 1]) add(box(0.6, 0.14, 0.14), 0x2f7fc0, x, 0.65 + e * 0.2, 0, [0, 0, -s * e * 0.75]); add(box(0.12, 0.95, 0.12), 0xffc93c, 0.25, 0.65, 0, [0, 0, -0.3]); },
    mast() { for (const x of [-0.25, 0.25]) add(cyl(0.03, 0.04, 2.2, 6), 0xd8432f, 0.2 + x * 0.55, 1.1, 0, [0, 0, x * 0.22]); for (let i = 0; i < 5; i++) add(box(0.34 - i * 0.05, 0.03, 0.03), 0xffffff, 0.2, 0.3 + i * 0.4, 0); add(ball(0.08, 1), kit.glow, 0.2, 2.3, 0); for (const r of [0.25, 0.42]) for (const s of [0, PI]) add(new T.TorusGeometry(r, 0.022, 5, 12, 1.2), 0x2f6fae, 0.2, 2.3, 0, [0, 0, s - 0.6]); },
    digits() { [['1', 0xe0607e, -0.2, 0.27], ['2', 0x2f6fae, 0.4, 0.27], ['3', 0x57b08a, 0.1, 0.8]].forEach(([t, c, x, y]) => { add(box(0.52, 0.52, 0.52), c, x, y, 0); kit.board(t, 0.44, 0.44, { bg: '#' + c.toString(16).padStart(6, '0'), x, y, z: 0.27, size: 0.9 }); }); },
    phone() { add(box(0.95, 0.12, 0.95), 0xa82a24, 0.2, 0.06, 0); for (const x of [-0.38, 0.38]) for (const z of [-0.38, 0.38]) add(box(0.12, 1.9, 0.12), 0xd8332f, 0.2 + x, 1, z); for (const [x, z, r] of [[0, 0.38, 0], [0.38, 0, 1], [-0.38, 0, 1]]) { add(box(0.66, 1.6, 0.04), 0xbfe3ee, 0.2 + x, 1, z, [0, r * PI / 2, 0]); for (let i = 0; i < 4; i++) add(box(0.66, 0.04, 0.07), 0xd8332f, 0.2 + x, 0.5 + i * 0.36, z, [0, r * PI / 2, 0]); } add(box(0.95, 0.26, 0.95), 0xd8332f, 0.2, 2, 0); add(ball(0.42, 2).scale(1, 0.4, 1), 0xa82a24, 0.2, 2.14, 0); kit.board('PHONE', 0.76, 0.17, { bg: '#fffaf0', fg: '#2b1230', x: 0.2, y: 2, z: 0.485, size: 0.85 }); },
    browser() { add(box(1.3, 0.95, 0.1), 0xffffff, 0.2, 1.05, 0); add(box(1.3, 0.2, 0.12), 0x4a5560, 0.2, 1.45, 0); [0xd8332f, 0xffc93c, 0x57b08a].forEach((c, i) => add(cyl(0.045, 0.045, 0.14, 10), c, -0.32 + i * 0.13, 1.45, 0.01, [PI / 2, 0, 0])); for (let i = 0; i < 3; i++) add(box(0.9 - i * 0.2, 0.09, 0.12), 0xa9c4cc, 0.05 - i * 0.08, 1.18 - i * 0.2, 0.01); for (const x of [-0.25, 0.65]) add(cyl(0.04, 0.04, 0.65, 6), 0x8a5c38, x, 0.3, 0); },
    lights() { add(cyl(0.06, 0.08, 1.5, 8), 0x33403f, 0.2, 0.75, 0); add(box(0.5, 1.25, 0.36), 0x22252a, 0.2, 1.75, 0); [0x5a2420, 0x5a4a1c, 0x35d07a].forEach((c, i) => add(cyl(0.15, 0.15, 0.06, 18), i === 2 ? new T.MeshBasicMaterial({ color: c }) : c, 0.2, 2.12 - i * 0.37, 0.2, [PI / 2, 0, 0])); add(box(1, 0.4, 0.06), 0x2f7a4a, 0.2, 0.75, 0.12); kit.board('✓ merge', 0.94, 0.34, { bg: '#2f7a4a', fg: '#ffffff', x: 0.2, y: 0.75, z: 0.16, size: 0.75 }); },
    plug() { add(box(0.5, 0.6, 0.36), 0x5a1f52, 0.2, 0.75, 0); for (const x of [-0.12, 0.12]) add(box(0.07, 0.3, 0.07), 0xd5dadd, 0.2 + x, 1.2, 0); add(cyl(0.06, 0.06, 0.5, 8), 0x33363b, 0.2, 0.25, 0); add(new T.TorusGeometry(0.35, 0.05, 6, 16, PI), 0x33363b, -0.15, 0.05, 0); },
  };
  // After the real one: banded stone, round arches under the gable, a bell tower with a dome
  const church = (id, x) => {
    const wall = 0xe9e0cc, band = 0xc9b99a, roof = 0x7a5a4a; place(id, x, ROAD_Z - 4.6);
    add(box(3.5, 0.4, 3.4), 0xa4a69c, 0, 0.1, 0); add(box(2.5, 3.3, 3), wall, -0.35, 1.7, 0); for (let i = 0; i < 6; i++) add(box(2.54, 0.12, 3.04), band, -0.35, 0.65 + i * 0.5, 0); add(gable(2.5, 0.95, 3), wall, -0.35, 3.35, 0);
    for (const s of [-1, 1]) { add(box(1.68, 0.12, 3.3), roof, -0.35 + s * 0.68, 3.86, 0, [0, 0, -s * 0.65]); add(box(1.62, 0.13, 0.12), 0xfffaf0, -0.35 + s * 0.66, 3.78, 1.6, [0, 0, -s * 0.65]); }
    for (let i = 0; i < 5; i++) { const h = 0.42 + (2 - Math.abs(i - 2)) * 0.16; add(arch(0.36, h, 0.06), 0xfffaf0, -1.19 + i * 0.42, 2.95, 1.51); add(arch(0.24, h - 0.1, 0.07), band, -1.19 + i * 0.42, 2.98, 1.52); }
    add(cyl(0.36, 0.36, 0.06, 24), 0xfffaf0, -0.35, 2.42, 1.52, [PI / 2, 0, 0]); add(cyl(0.27, 0.27, 0.08, 24), kit.glow, -0.35, 2.42, 1.53, [PI / 2, 0, 0]); for (let i = 0; i < 4; i++) add(box(0.03, 0.54, 0.1), 0x8a7a5a, -0.35, 2.42, 1.54, [0, 0, i * PI / 4]);
    add(arch(1, 1.75, 0.08), 0xfffaf0, -0.35, 0.25, 1.52); add(arch(0.74, 1.5, 0.1), 0x6d3f2a, -0.35, 0.25, 1.54); add(box(0.03, 1.3, 0.12), 0x3a1d12, -0.35, 0.9, 1.55); for (const s of [-1, 1]) { add(arch(0.36, 1.05, 0.08), 0xfffaf0, -0.35 + s * 0.88, 0.75, 1.51); add(arch(0.24, 0.9, 0.1), kit.glow, -0.35 + s * 0.88, 0.8, 1.52); } for (let i = 0; i < 2; i++) add(box(1.5 - i * 0.25, 0.12, 0.35), 0xb5b6ab, -0.35, 0.04 + i * 0.12, 1.95 - i * 0.2);
    add(box(1.15, 4.6, 1.15), wall, 1.35, 2.3, -0.7); for (let i = 0; i < 9; i++) add(box(1.19, 0.1, 1.19), band, 1.35, 0.55 + i * 0.5, -0.7); add(box(1.32, 0.14, 1.32), 0xfffaf0, 1.35, 4.65, -0.7);
    for (const a of [-0.42, 0.42]) for (const b of [-0.42, 0.42]) add(cyl(0.1, 0.1, 0.95, 10), wall, 1.35 + a, 5.15, -0.7 + b); add(cone(0.22, 0.34, 12), kit.gold, 1.35, 5.2, -0.7); add(box(1.25, 0.14, 1.25), 0xfffaf0, 1.35, 5.68, -0.7); add(cyl(0.5, 0.52, 0.5, 16), wall, 1.35, 5.98, -0.7); add(new T.SphereGeometry(0.58, 18, 8, 0, PI * 2, 0, PI / 2), roof, 1.35, 6.22, -0.7);
    for (const [cx, cy, cz] of [[-0.35, 4.75, 1.4], [1.35, 7.1, -0.7]]) { add(box(0.07, 0.7, 0.07), kit.gold, cx, cy, cz); add(box(0.4, 0.07, 0.07), kit.gold, cx, cy + 0.12, cz); }
    place(id, x + 1.35, ROAD_Z - 2.3); add(box(1.3, 0.72, 0.08), 0x7b1e2b, 0, 1.55, 0); kit.board('Вождовачка', 1.2, 0.3, { bg: '#7b1e2b', y: 1.7, z: 0.05, size: 0.8 }); kit.board('црква', 1.2, 0.3, { bg: '#7b1e2b', y: 1.4, z: 0.05, size: 0.8 }); for (const s of [-0.5, 0.5]) add(cyl(0.04, 0.05, 1.3, 6), 0x8a5c38, s, 0.6, 0);
    out.places[id] = [x, 7.9, ROAD_Z - 4.4, 5.6];
  };
  // Paving and gates
  const slab = kit.paint(box(0.86, 0.1, 0.86), 0xffffff), gate = (x, text, bg) => {
    place(null, x, ROAD_Z - 2.5); for (const s of [-1, 1]) { add(box(0.5, 0.5, 0.5), 0xa4a69c, s * 1.75, 0.2, 0); add(cyl(0.11, 0.14, 3.7, 8), 0x8a5c38, s * 1.75, 1.95, 0); add(ball(0.17, 1), kit.gold, s * 1.75, 3.9, 0); }
    add(box(3.9, 0.12, 0.3), 0x6d3f2a, 0, 3.72, 0); add(box(3.3, 0.66, 0.1), bg, 0, 3.22, 0); kit.board(text, 3.15, 0.56, { bg: '#' + bg.toString(16).padStart(6, '0'), fg: '#ffffff', y: 3.22, z: 0.06, size: 0.7 });
  };
  for (const [from, to, tone] of [[-40, -5.6, 0xd9cdb4], [-66, -43.6, 0xd8c0b0], [-84.4, -68.4, 0xc3ccd0]]) {
    const cols = Math.floor((to - from) / 0.9), m = new T.InstancedMesh(slab, out.cobbles, cols * 4); let n = 0;
    for (let a = 0; a < cols; a++) for (let b = 0; b < 4; b++) { const x = from + 0.45 + a * 0.9, z = ROAD_Z - 1.95 - b * 0.9, [X, Z, t] = bend(x, z); d.position.set(X, ground(X, Z) + 0.03 + rnd() * 0.02, Z); d.rotation.y = t; d.updateMatrix(); m.setMatrixAt(n, d.matrix); m.setColorAt(n++, col.set(tone).multiplyScalar(0.72 + ((a + b) % 2) * 0.12 + rnd() * 0.08)); }
    m.receiveShadow = true; m.raycast = () => {}; kit.scene.add(m);
  }
  gate(-22.6, 'ng-checkup', 0x3f7a2a); gate(-42, 'Парохија · Parish', 0x7b1e2b); gate(-67.2, 'npm', 0xb8322f);

  church('gh-crkva', CHURCH);
  houses.forEach(({ stop, name, x, w, floors, wall, roof, H, rise, prop }, i) => {
    const id = 'gh-' + stop, big = w > 4, D = big ? 3.2 : 2.6, F = D / 2; place(id, x, ROAD_Z - 4.4, big ? 0 : sin(i * 5) * 0.05);
    add(box(w + 0.16, 0.36, D + 0.16), 0x9a9b90, 0, 0.1, 0); add(box(w, H, D), wall, 0, H / 2, 0); for (const sx of [-1, 1]) for (let k = 0; k < (H - 0.75) / 0.36; k++) add(box(k % 2 ? 0.3 : 0.2, 0.2, 0.06), shade(wall, 0.86), sx * (w / 2 - 0.12), 0.45 + k * 0.36, F + 0.01);
    for (let f = 1; f < floors; f++) add(box(w + 0.1, 0.1, D + 0.1), shade(wall, 0.85), 0, f * 1.5 + 0.12, 0);
    kit.roof(0, H, 0, w + 0.5, D, rise, roof, wall); add(box(0.36, 0.9, 0.36), 0xa8604a, w * 0.28, H + 1.05, -0.5); add(box(0.46, 0.09, 0.46), 0x7c4333, w * 0.28, H + 1.52, -0.5);
    const doorX = big ? 0 : i % 2 ? 0.75 : -0.75; kit.door(doorX, F + 0.01, [0x3f7f8c, 0x6d3f2a, 0x5a1f52, 0x2f6a45][i % 4], 1.2);
    for (const wx of big ? [-1.4, 1.4] : [-doorX]) kit.window(wx, 0.95, F, { w: 0.62, h: 0.64, flowers: true, shutters: floors === 1 ? shade(roof, 0.9) : 0 });
    for (let f = 1; f < floors; f++) for (const wx of big ? [-1.5, -0.5, 0.5, 1.5] : [-0.75, 0.75]) if (!big || f < 4 || Math.abs(wx) > 1) kit.window(wx, f * 1.5 + 0.78, F, { w: 0.5, h: 0.7, frame: 0xfffaf0 });
    add(box(w * 0.86, 0.36, 0.09), 0x6d3f2a, 0, 1.58, F + 0.1); kit.board(name, w * 0.82, 0.3, { y: 1.58, z: F + 0.155, size: 0.78 });
    if (floors === 1) { add(box(0.7, 0.6, 0.6), wall, 0, H + 0.42, 0.85); kit.window(0, H + 0.45, 1.16, { w: 0.34, h: 0.36 }); add(box(0.9, 0.08, 0.8), roof, 0, H + 0.78, 0.9, [0.15, 0, 0]); }
    if (big) { for (const s of [-1, 1]) { add(cyl(0.035, 0.045, 1.9, 7), 0xfffaf0, s * 1.9, H + rise * 0.4 + 0.9, 0.7); const p = part(s * 1.9, H + rise * 0.4 + 1.6, 0.7); add(box(0.8, 0.45, 0.03), s < 0 ? 0x6dbb3a : 0xffc93c, 0.42, 0, 0, undefined, p); out.turning.push(p); } }
    if (!big) place(id, x + (i % 2 ? -1.5 : 1.3), ROAD_Z - 2.35, 0.05); props[prop]();
    place(id, x, ROAD_Z - 3.6); if (!big) kit.picket(w / 2 + 0.2, 0, 4);
  });
  const tower = houses[0], mid = stop => { const h = houses.filter(h => h.stop === stop); return (h[0].x + h.at(-1).x) / 2; };
  out.places['gh-ng-checkup'] = [tower.x, tower.H + 2.4, ROAD_Z - 4.4, tower.H]; out.places['gh-parohija'] = [mid('parohija'), 5.6, ROAD_Z - 4.4, 3.2]; for (const s of ['plugins', 'packages']) out.places['gh-' + s] = [mid(s), 5.6, ROAD_Z - 4.4, 3.2];

  // Fountain in the parish quarter
  place('gh-parohija', -41.6 - 0.1, ROAD_Z - 5.4); add(cyl(1.15, 1.25, 0.5, 20), 0xb5b6ab, 0, 0.25, 0); add(cyl(1, 1, 0.06, 20), 0x5fb0cc, 0, 0.5, 0); add(cyl(0.16, 0.24, 1.2, 10), 0xc9c4b4, 0, 0.8, 0); add(cyl(0.6, 0.3, 0.2, 16), 0xb5b6ab, 0, 1.4, 0); add(cyl(0.52, 0.52, 0.04, 16), 0x5fb0cc, 0, 1.51, 0); add(ball(0.16, 1), kit.gold, 0, 1.75, 0);
  // A cat that lives on the ng-toast roof
  const nap = houses.find(h => h.prop === 'toast'), roofY = nap.H + nap.rise + 0.2; place('gh-packages', nap.x, ROAD_Z - 4.4); const cat = part(-0.7, roofY, 0); add(ball(0.2, 2).scale(1, 1.25, 0.9), 0x2d2a2e, 0, 0.2, 0, undefined, cat); add(ball(0.15, 2), 0x2d2a2e, 0.03, 0.52, 0.05, undefined, cat); for (const x of [-0.08, 0.1]) { add(cone(0.055, 0.12, 4), 0x2d2a2e, 0.02 + x, 0.67, 0.05, undefined, cat); add(ball(0.022, 0), 0xffe27a, 0.02 + x * 0.65, 0.54, 0.19, undefined, cat); } add(new T.TorusGeometry(0.2, 0.035, 6, 14, 3.4), 0x2d2a2e, -0.22, 0.12, 0, undefined, cat); out.swaying.push(cat);


  buildStops(kit, out, ROAD_Z);
  return out;
}
