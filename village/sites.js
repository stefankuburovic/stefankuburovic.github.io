// The places that carry the serious pages: the Angular clinic, the case-study signs, billboards, the song stage, and the contact steps.
import * as T from 'three';
import { sin, cos, PI, abs, max, box, cyl, ball, cone, ringGeo, rough, shade, rnd, ground, bend } from './kit.js';
import { stops } from './data.js';
import { ROAD_Z, END, SCREEN, BOARDS } from './roads.js';
import { createScreen, createSlides } from './screen.js';
import { stopX } from './stops.js';
import { figure, looks } from './details.js';

export const CLINIC = [19, -2.5], STEPS = [-21.5, -2], STAGE = [END + 9, ROAD_Z - 5];
const hex = c => '#' + c.toString(16).padStart(6, '0');

export function buildSites(kit) {
  const { add, place, part } = kit, out = {}, manager = new T.LoadingManager(), loader = new T.TextureLoader(manager).setPath(new URL('.', import.meta.url).href); out.ready = new Promise(done => { manager.onLoad = done; setTimeout(done, 8000); });
  const shieldShape = k => { const s = new T.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(0.6 * k, 0.35 * k, 0.55 * k, 1.05 * k); s.lineTo(0, 1.25 * k); s.lineTo(-0.55 * k, 1.05 * k); s.quadraticCurveTo(-0.6 * k, 0.35 * k, 0, 0); return s; };
  const shield = (k, d, c, x, y, z, parent) => add(new T.ExtrudeGeometry(shieldShape(k), { depth: d, bevelEnabled: false }), c, x, y, z, undefined, parent);
  /** A real screenshot on a roadside billboard. */
  const billboard = (src, x, z, w, lift, turn = 0, ratio = 1100 / 690, id = null) => {
    const h = w / ratio, g = place(id, x, z, turn); add(box(w + 0.3, h + 0.3, 0.14), 0x4a3428, 0, lift + h / 2, 0); add(box(w + 0.6, 0.12, 0.6), 0x8a5c38, 0, lift - 0.18, 0.2);
    for (const s of [-1, 1]) { add(cyl(0.09, 0.12, lift + 0.4, 8), 0x6d3f2a, s * w * 0.36, lift / 2, -0.05); add(cyl(0.05, 0.05, 0.5, 6), 0x33403f, s * w * 0.3, lift + h + 0.3, 0.25, [0.9, 0, 0]); add(ball(0.1, 1), kit.glow, s * w * 0.3, lift + h + 0.42, 0.46); }
    const t = src.isTexture ? src : loader.load(src, () => out.loaded?.()); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; const m = add(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t }), 0, lift + h / 2, 0.08); m.castShadow = false; return g;
  };

  // The clinic: an app on the lift, and a ring that scans it
  place('health', ...CLINIC, -0.12); const white = 0xfdfaf2, teal = 0x2f7f86;
  add(box(8.6, 0.3, 5.4), 0xb5b6ab, 0, 0, 0.6); add(box(3.4, 2.7, 3), white, -2.1, 1.45, -0.5); kit.roof(-2.1, 2.75, -0.5, 3.9, 3, 1.35, teal, white); kit.group.userData.id = 'health'; kit.string(-0.2, 3.02, 1.16, 3.75, 3.02, 1.16); kit.string(3.75, 3.02, -2.1, 3.75, 3.02, 1.16);
  for (const [w, h, x, y, z, d] of [[4, 0.28, 1.7, 3, -0.5, 3.2], [4, 2.8, 1.7, 1.5, -1.95, 0.14]]) add(box(w, h, d), h > 1 ? 0xdfe9e6 : teal, x, y, z); for (const x of [3.55]) for (const z of [-1.8, 0.9]) add(box(0.22, 2.9, 0.22), white, x, 1.5, z);
  for (let i = 0; i < 9; i++) add(box(0.4, 0.05, 0.5), i % 2 ? 0xffc93c : 0x33403f, 0.1 + i * 0.4, 0.17, 0.95);
  add(box(1.05, 1.5, 0.12), teal, -2.9, 0.95, 1.02); add(box(0.8, 0.7, 0.14), kit.glow, -2.9, 1.25, 1.03); add(box(1.2, 0.95, 0.1), 0xffffff, -1.4, 1.55, 1.02); add(box(1.05, 0.8, 0.12), kit.glow, -1.4, 1.55, 1.03); add(box(0.05, 0.8, 0.15), 0xffffff, -1.4, 1.55, 1.03); add(box(1.6, 0.09, 0.42), 0x9b6b43, -1.4, 0.5, 1.5); for (const x of [-2, -0.8]) add(box(0.1, 0.35, 0.34), 0x7c5234, x, 0.3, 1.5);
  const cross = out.cross = part(-2.1, 5.1, 0.6); add(box(0.42, 1.3, 0.3), 0x3f9a4a, 0, 0, 0, undefined, cross); add(box(1.3, 0.42, 0.3), 0x3f9a4a, 0, 0, 0, undefined, cross); add(cyl(0.05, 0.05, 1, 6), 0x5a656b, -2.1, 4.2, 0.4);
  for (const x of [0.75, 2.75]) { add(box(0.18, 2.5, 0.22), 0xd8432f, x, 1.4, -0.5); add(box(0.7, 0.1, 0.18), 0xd8432f, x + (x < 1 ? 0.35 : -0.35), 1.02, -0.2); }
  const app = out.app = part(1.75, 1.1, -0.35); shield(1.05, 0.34, 0xc4392f, 0, 0, 0, app); const half = shieldShape(0.86); add(new T.ExtrudeGeometry(half, { depth: 0.06, bevelEnabled: false }), 0xe0607e, 0, 0.11, 0.32, undefined, app); for (const s of [-1, 1]) add(box(0.12, 0.72, 0.07), 0xffffff, s * 0.16, 0.66, 0.42, [0, 0, s * 0.42], app); add(box(0.34, 0.1, 0.07), 0xffffff, 0, 0.55, 0.42, undefined, app); add(box(0.5, 0.16, 0.05), 0xfaf0d8, 0.3, 0.98, 0.42, [0, 0, -0.6], app); add(box(0.16, 0.5, 0.05), 0xfaf0d8, 0.3, 0.98, 0.43, [0, 0, -0.6], app);
  const ring = out.ring = kit.live(new T.Mesh(new T.TorusGeometry(0.98, 0.05, 8, 40), new T.MeshBasicMaterial({ color: 0x7dffb0 }))); ring.rotation.x = PI / 2; ring.position.set(1.75, 1.6, -0.2); kit.group.add(ring);
  { const c = document.createElement('canvas'); c.width = 360; c.height = 220; const p = c.getContext('2d'); p.fillStyle = '#12303a'; p.fillRect(0, 0, 360, 220); p.strokeStyle = '#7dffb0'; p.lineWidth = 7; p.lineJoin = 'round'; p.beginPath(); [[14, 130], [90, 130], [112, 92], [132, 176], [160, 40], [186, 196], [206, 130], [250, 130], [266, 104], [282, 130], [346, 130]].forEach(([x, y], i) => i ? p.lineTo(x, y) : p.moveTo(x, y)); p.stroke(); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; add(box(1.14, 0.74, 0.08), 0x33403f, 3.05, 2.25, -1.82); add(new T.PlaneGeometry(1.04, 0.64), new T.MeshBasicMaterial({ map: t }), 3.05, 2.25, -1.77).castShadow = false; }
  // Four plinths, one per thing the client gets
  [0xe0607e, 0x2f7fc0, 0x57b08a, 0xffc93c].forEach((c, i) => {
    place('health', CLINIC[0] - 3.3 + i * 2.2, CLINIC[1] + 5 + 0.25 * abs(i - 1.5), (1.5 - i) * 0.08); add(box(1.35, 0.9, 1), 0xf4ead8, 0, 0.4, 0); add(box(1.5, 0.12, 1.14), c, 0, 0.9, 0); kit.board(String(i + 1), 0.62, 0.62, { bg: hex(c), fg: i === 3 ? '#2b1230' : '#ffffff', y: 0.45, z: 0.51, size: 0.85 }); const p = part(0, 1.02, 0); (out.show ??= []).push(p);
    if (i === 0) { add(box(0.85, 1.05, 0.1), 0xffffff, 0, 0.55, 0, undefined, p); add(new T.TorusGeometry(0.2, 0.05, 6, 24, PI * 1.6), 0x57b08a, 0, 0.75, 0.07, [0, 0, -0.6], p); for (let k = 0; k < 3; k++) add(box(0.6 - k * 0.12, 0.06, 0.04), [0x2f7fc0, 0xe0607e, 0xffc93c][k], -k * 0.06, 0.38 - k * 0.13, 0.06, undefined, p); }
    if (i === 1) { add(ringGeo(0.34, 0.07), 0x33403f, -0.05, 0.75, 0, undefined, p); add(cyl(0.32, 0.32, 0.04, 22), 0xbfe3ee, -0.05, 0.75, 0, [PI / 2, 0, 0], p); add(cyl(0.06, 0.08, 0.6, 8), 0x8a5c38, 0.32, 0.26, 0, [0, 0, 0.65], p); }
    if (i === 2) for (let k = 0; k < 4; k++) add(box(0.27, 0.25 + k * 0.25, 0.5), shade(c, 0.8 + k * 0.1), -0.42 + k * 0.28, 0.125 + k * 0.125, 0, undefined, p);
    if (i === 3) { for (const [x, y, w, k, s] of [[-0.14, 0.74, 0.85, 0xffffff, -1], [0.22, 0.32, 0.7, 0x2f7f86, 1]]) { add(box(w, 0.4, 0.14), k, x, y, s * 0.06, undefined, p); add(cone(0.1, 0.2, 3), k, x + s * w * 0.3, y - 0.27, s * 0.06, [PI, 0, 0], p); for (let d = 0; d < 3; d++) add(ball(0.045, 1), k === 0xffffff ? 0x33403f : 0xffffff, x - 0.16 + d * 0.16, y, s * 0.06 + 0.08, undefined, p); } }
  });
  billboard('diff.jpg', CLINIC[0] + 6.6, CLINIC[1] - 1.6, 4.2, 1.6, -0.3);

  // Billboards on the GitHub road
  const north = ROAD_Z - 5.4; billboard('parohija-sr.jpg', BOARDS.parohija, north, 5.6, 1.5, 0.05, 1275 / 800, 'gh-parohija');  billboard('toast.jpg', -76.3, ROAD_Z - 8.4, 5, 4.4, 0, undefined, 'gh-packages'); billboard('history.jpg', -31.9, ROAD_Z - 8.4, 5, 4.4, 0, undefined, 'gh-plugins');
  const screen = createScreen(loader.load('report-long.jpg', t => { out.loaded?.(); })); billboard(screen.map, SCREEN[0], north, SCREEN[1], 1.5, 0, 1024 / 640, 'gh-ng-checkup');

  // The church billboard: five real pages of the site, turned by hand or by themselves
  const slides = out.slides = createSlides([1, 2, 3, 4, 5].map(i => loader.load(`crkva-${i}.jpg`))), board = billboard(slides.map, BOARDS.crkva, north, 5.8, 1.95, 0.05, 1100 / 690, 'gh-crkva');
  const tabs = ['Почетна', 'Богослужења', 'Календар', 'Парохије', 'Ризница'].map((t, i) => { const x = (i - 2) * 1.17; add(box(1.12, 0.46, 0.12), 0x7b1e2b, x, 1.4, 0.24); const m = kit.board(t, 1.06, 0.4, { bg: '#7b1e2b', fg: '#ffffff', x, y: 1.4, z: 0.305, size: 0.5 }); m.userData.tap = () => slides.go(i); return m; });
  const mark = kit.live(add(box(1.06, 0.07, 0.14), new T.MeshBasicMaterial({ color: 0xffc93c }), -2.34, 1.13, 0.25)); for (const m of board.children) if (m.material?.map === slides.map) m.userData.tap = hit => slides.go((slides.now + (hit.uv.x < 0.3 ? 4 : 1)) % 5);

  // BMOFFICE24 in numbers, on signs along the road
  const bm = stopX(stops.findIndex(s => s.id === 'bmoffice'));
  [['133 → 0', 0xc4392f], ['ESLint 163 → 0', 0x2f6fae], ['Vitest 313', 0x2f7a4a], ['NgRx 0', 0x5a1f52]].forEach(([t, c], i) => { place('li-bmoffice', bm - 3.9 + i * 2.6, ROAD_Z + 2.5); for (const s of [-0.8, 0.8]) add(cyl(0.05, 0.06, 1.1, 6), 0x5a656b, s, 0.5, 0); add(box(2.3, 0.78, 0.1), 0xffffff, 0, 1.25, 0); add(box(2.2, 0.68, 0.12), c, 0, 1.25, 0.01); kit.board(t, 2.1, 0.6, { bg: hex(c), fg: '#ffffff', y: 1.25, z: 0.08, size: 0.72 }); });

  // The stage. The bars are the real sound.
  place('songs', ...STAGE); add(cyl(9.5, 9.8, 0.16, 40).scale(1, 1, 0.75), 0xcdb48c, 0, 0.02, 3.2); add(box(9.4, 0.8, 4.6), 0x5a3a2a, 0, 0.45, -0.6); for (let i = 0; i < 12; i++) add(box(0.76, 0.07, 4.7), shade(0xb07b4c, 0.92 + (i % 3) * 0.08), -4.29 + i * 0.78, 0.88, -0.6); for (let i = 0; i < 3; i++) add(box(1.6, 0.26, 0.34), 0x8a5c38, 0, 0.66 - i * 0.26, 1.9 + i * 0.32);
  add(box(9, 4.6, 0.12), 0x5a1f52, 0, 3.2, -2.75); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) add(cyl(0.2, 0.24, 4.6, 8), shade(0xa82a44, 0.85 + (i % 2) * 0.2), s * (4.45 - i * 0.3), 3.2, -2.55);
  for (const x of [-4.6, 4.6]) for (const z of [-2.7, 1.5]) { for (const a of [-0.12, 0.12]) for (const b of [-0.12, 0.12]) add(cyl(0.035, 0.035, 5.2, 5), 0xd5dadd, x + a, 3.4, z + b); for (let i = 0; i < 9; i++) add(box(0.3, 0.03, 0.3), 0xaab3b8, x, 1.1 + i * 0.56, z); }
  for (const z of [-2.7, 1.5]) for (const y of [5.85, 6.1]) add(box(9.6, 0.06, 0.06), 0xd5dadd, 0, y, z); add(box(10, 0.14, 4.9), 0x33254a, 0, 6.22, -0.6); add(box(10, 0.5, 0.12), 0xffc93c, 0, 6.2, 1.85); kit.mat = kit.bulb; for (let i = 0; i < 25; i++) add(ball(0.07, 1), i % 2 ? 0xffffff : 0xfff0a0, -4.7 + i * 0.392, 6.2, 1.95); kit.mat = kit.plain;
  out.beams = [-3, -1, 1, 3].map((x, i) => { add(cyl(0.16, 0.22, 0.4, 10), 0x22252a, x, 5.65, 1.2, [0.6, 0, 0]); const p = part(x, 5.5, 1.1), m = kit.live(new T.Mesh(new T.ConeGeometry(0.85, 4.8, 20, 1, true).translate(0, -2.4, 0), new T.MeshBasicMaterial({ color: [0xffd24a, 0xff8ab0, 0x8ad0ff, 0xa0f0b0][i], transparent: true, opacity: 0.16, depthWrite: false, side: T.DoubleSide }))); m.raycast = () => {}; m.castShadow = false; p.add(m); return p; });
  for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { add(box(1.1, 1.2, 0.8), 0x22252a, s * 3.9, 1.55 + i * 1.24, 0.9); add(cyl(0.38, 0.38, 0.06, 20), 0x4a4f55, s * 3.9, 1.42 + i * 1.24, 1.31, [PI / 2, 0, 0]); add(cyl(0.16, 0.16, 0.09, 14), 0xffc93c, s * 3.9, 1.42 + i * 1.24, 1.32, [PI / 2, 0, 0]); add(cyl(0.15, 0.15, 0.06, 14), 0x4a4f55, s * 3.9, 1.95 + i * 1.24, 1.31, [PI / 2, 0, 0]); }
  add(cyl(0.025, 0.025, 1.4, 8), 0xd5dadd, 0.9, 1.6, 0.9); add(cyl(0.28, 0.32, 0.06, 18), 0x33363b, 0.9, 0.94, 0.9); add(cyl(0.08, 0.05, 0.26, 10), 0x22252a, 0.9, 2.4, 0.95, [0.7, 0, 0]); add(ball(0.1, 1), 0xaab3b8, 0.9, 2.5, 1.05); add(cyl(0.3, 0.3, 0.08, 16), 0x9b6b43, -0.7, 1.55, 0.6); for (let i = 0; i < 3; i++) add(cyl(0.03, 0.04, 0.65, 6), 0x7c5234, -0.7 + cos(i * 2.1) * 0.2, 1.22, 0.6 + sin(i * 2.1) * 0.2);
  const colors = [0xe0405e, 0xff8a3c, 0xffc93c, 0x57b08a, 0x2f9fd0, 0x8a6fe0]; out.bars = Array.from({ length: 24 }, (_, i) => { const m = kit.live(add(box(0.22, 1, 0.16).translate(0, 0.5, 0), new T.MeshBasicMaterial({ color: colors[i >> 2] }), -3.22 + i * 0.28, 1, -2.4)); m.castShadow = false; return m; });
  const giant = out.guitar = part(0, 7.1, 1.2); giant.rotation.z = -0.5; for (const [r, y, z, c, d] of [[0.72, 0, 0, 0xd8832f, 0.3], [0.55, 0.85, 0, 0xd8832f, 0.3], [0.62, 0, 0.16, 0xf0a850, 0.05], [0.46, 0.85, 0.16, 0xf0a850, 0.05], [0.2, 0.62, 0.2, 0x2a130c, 0.04]]) add(cyl(r, r, d, 26), c, 0, y, z, [PI / 2, 0, 0], giant); add(box(0.2, 2, 0.12), 0x3a1d12, 0, 2, 0.18, undefined, giant); add(box(0.32, 0.55, 0.12), 0x5a3220, 0, 3.2, 0.16, undefined, giant); add(box(0.5, 0.1, 0.08), 0x3a1d12, 0, -0.25, 0.22, undefined, giant); for (let i = 0; i < 4; i++) add(box(0.015, 3.1, 0.02), 0xffffff, -0.05 + i * 0.034, 1.35, 0.26, undefined, giant);
  // The audience is one instanced mesh; each guest hops to the beat
  const d = new T.Object3D(), crowd = looks.map((l, k) => { const m = new T.InstancedMesh(figure(kit, ...l, true), kit.bare, 5); m.castShadow = true; m.frustumCulled = false; m.raycast = () => {}; kit.scene.add(m); return m; }), seats = Array.from({ length: 30 }, (_, i) => [STAGE[0] - 6.4 + (i % 10) * 1.36 + ((i / 10) | 0) * 0.5 + rnd() * 0.4, STAGE[1] + 5 + ((i / 10) | 0) * 1.2 + rnd() * 0.4, 0.8 + rnd() * 0.35, rnd() * 6.3]);
  out.dance = (t, beat) => { seats.forEach(([fx, fz, s, p], i) => { const [x, z, a] = bend(fx, fz); d.position.set(x, ground(x, z) + 0.12 + max(0, sin(t * 5 + p)) * (0.05 + beat * 0.9), z); d.rotation.set(0, a + PI + 0.25 * sin(t * 1.3 + p), 0.05 * sin(t * 2.2 + p)); d.scale.setScalar(s); d.updateMatrix(); crowd[i % 6].setMatrixAt((i / 6) | 0, d.matrix); }); crowd.forEach(m => m.instanceMatrix.needsUpdate = true); };

  // Contact: Angular versions as steps, and a letter on its way into the box
  place('contact', ...STEPS, 0.1); ['11', '14', '17', '20', '22'].forEach((v, i) => { const h = 0.6 + i * 0.62, c = [0x8a8f96, 0xb5602f, 0xc4392f, 0xc43a78, 0x7a3fc0][i], x = -3.5 + i * 1.32; add(box(1.28, h, 1.7), c, x, h / 2, 0); add(box(1.32, 0.1, 1.76), shade(c, 1.3), x, h, 0); kit.board(v, 0.95, 0.5, { bg: hex(c), fg: '#ffffff', x, y: h - 0.36, z: 0.86, size: 0.95 }); });
  add(cyl(0.04, 0.05, 1.7, 7), 0xfffaf0, 2.05, 3.95, -0.3); const flag = out.flag = part(2.05, 4.45, -0.3); add(box(0.95, 0.56, 0.04), 0xffc93c, 0.5, 0, 0, undefined, flag); add(ball(0.08, 1), kit.gold, 2.05, 4.84, -0.3);
  add(cyl(0.16, 0.2, 1.3, 10), 0x8a5c38, 4.3, 0.65, 0.8); add(box(1.25, 0.8, 1.7), 0xd8332f, 4.3, 1.65, 0.8); add(cyl(0.625, 0.625, 1.7, 22, 1).rotateX(PI / 2), 0xd8332f, 4.3, 2.05, 0.8); add(box(0.8, 0.12, 0.06), 0x3a1018, 4.3, 2.1, 1.66); add(box(0.7, 0.45, 0.04), 0xffffff, 4.3, 1.62, 1.67); add(box(0.08, 0.7, 0.12), 0xffc93c, 4.97, 2.2, 0.4); add(box(0.08, 0.28, 0.4), 0xffc93c, 4.97, 2.48, 0.52);
  const mail = out.mail = part(4.3, 2.1, 2); add(box(0.8, 0.52, 0.05), 0xffffff, 0, 0, 0, undefined, mail); for (const s of [-1, 1]) add(box(0.48, 0.03, 0.02), 0xc9b99a, s * 0.19, 0.09, 0.035, [0, 0, s * 0.62], mail); add(cyl(0.07, 0.07, 0.03, 12), 0xd8332f, 0, -0.04, 0.035, [PI / 2, 0, 0], mail);

  out.animate = (t, beat, bins, still, look) => {
    if (look.z > 18 && look.x < 0 && look.x > -34) screen.draw(t, still); if (look.z > 18 && look.x < -30 && look.x > -80) { slides.draw(t, still); mark.position.x += ((slides.now - 2) * 1.17 - mark.position.x) * (still ? 1 : 0.18); }
    out.cross.rotation.y = still ? 0 : t * 0.8; out.app.position.y = 1.1 + 0.05 * sin(t * 1.5); out.ring.position.y = 1.75 + (still ? 0 : 0.75 * sin(t * 1.4)); out.show.forEach((p, i) => p.rotation.y = still ? 0 : 0.35 * sin(t * 0.9 + i)); out.flag.rotation.y = 0.35 * sin(t * 2.4);
    out.bars.forEach((m, i) => m.scale.y = max(0.12, bins ? bins[i * 2 + 1] / 255 * 3.6 : 0.5 + 0.35 * sin(t * 1.6 + i * 0.5))); out.beams.forEach((b, i) => { b.rotation.z = 0.35 * sin(t * 0.7 + i * 1.4); b.rotation.x = -0.25 + 0.2 * sin(t * 0.5 + i); }); out.guitar.rotation.z = -0.5 + 0.05 * sin(t * 1.1) + beat * 0.25 * sin(t * 8); out.dance(t, beat);
    const k = still ? 0.55 : (t * 0.22) % 1, f = Math.min(1, k * 1.35); out.mail.position.set(4.3 + 3.6 * (1 - f) * cos(f * 5), 2.1 + 4.2 * (1 - f) + 0.15 * sin(t * 3), 1.75 + 2.4 * (1 - f)); out.mail.rotation.set(0.3 * sin(t * 2), 0, (1 - f) * 0.6 * sin(t * 2.5)); out.mail.scale.setScalar(k > 0.74 ? max(0.001, 1 - (k - 0.74) * 6) : 1);
  };
  return out;
}
