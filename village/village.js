// The village on the hill: one group per story. Returns what moves.
import * as T from 'three';
import { sin, cos, PI, box, cyl, ball, cone, ringGeo, arch, rough, shade } from './kit.js';

export function buildVillage(kit) {
  const { add, place, part, live } = kit, v = {};

  // House
  let g = place('family', -6.6, -1.6, 0.32);
  add(box(4.2, 0.4, 3.2), 0x9a9b90, 0, 0.15, 0); for (let i = 0; i < 16; i++) add(box(0.42, 0.17, 0.06), [0x85877c, 0xadaea2, 0x92948a][i % 3], -1.9 + (i % 8) * 0.54, 0.12 + (i >> 3) * 0.18, 1.6);
  add(box(4, 2, 3), 0xfff6e6, 0, 1.1, 0); add(box(4.06, 0.12, 3.06), 0xe3d3b4, 0, 2.04, 0);
  kit.roof(0, 2.1, 0, 4.7, 3, 1.5, 0xc4492f, 0xfff6e6);
  add(cyl(0.3, 0.3, 0.08, 14), 0x3f7f8c, 2.12, 2.65, 0, [0, 0, PI / 2]); add(cyl(0.22, 0.22, 0.1, 14), kit.glow, 2.13, 2.65, 0, [0, 0, PI / 2]);
  add(box(0.5, 1.3, 0.5), 0xa8604a, 1.1, 3.2, -0.5); for (let i = 0; i < 4; i++) add(box(0.53, 0.04, 0.53), 0x8d4d3a, 1.1, 2.9 + i * 0.24, -0.5); add(box(0.64, 0.12, 0.64), 0x7c4333, 1.1, 3.88, -0.5);
  kit.door(0.1, 1.52, 0x6d3f2a, 1.55); add(box(1.5, 0.08, 0.8), 0xc4492f, 0.1, 1.86, 1.85, [0.3, 0, 0]); for (const x of [-0.55, 0.75]) add(box(0.06, 0.6, 0.06), 0x8a5c38, x, 1.6, 1.8, [-0.7, 0, 0]);
  for (const x of [-1.25, 1.4]) kit.window(x, 1.25, 1.5, { w: 0.56, h: 0.78, shutters: 0x3f7f8c, flowers: true });
  add(cyl(0.06, 0.06, 0.5, 6), 0x33403f, 0.85, 1.72, 1.62); add(cyl(0.09, 0.07, 0.18, 6), kit.glow, 0.85, 1.5, 1.72);
  add(box(1.3, 0.09, 0.4), 0x9b6b43, -1.25, 0.42, 1.95); for (const x of [-1.8, -0.7]) add(box(0.09, 0.42, 0.34), 0x7c5234, x, 0.2, 1.95);
  for (let r = 0; r < 4; r++) for (let i = 0; i < 6 - r; i++) add(cyl(0.12, 0.12, 0.7, 8), [0xb07b4c, 0x9b6b43][i % 2], 2.35, 0.13 + r * 0.21, -1 + i * 0.25 + r * 0.125, [0, 0, PI / 2]);
  v.smoke = [0, 1, 2, 3].map(() => { const m = live(add(rough(ball(0.22, 2), 0.1), new T.MeshStandardMaterial({ color: 0xffffff, transparent: true, flatShading: true }), 1.1, 4, -0.5)); m.castShadow = false; return m; });

  // Washing line: two big shirts, two small ones
  g = place('family', -2.4, -2.2, 0.1);
  for (const x of [-1.7, 1.7]) { add(cyl(0.06, 0.08, 2.1), 0x8a6242, x, 1, 0); add(box(0.06, 0.06, 0.5), 0x8a6242, x, 1.88, 0); } add(box(3.4, 0.025, 0.025), 0xffffff, 0, 1.87, 0);
  v.shirts = [[-1.15, 0.75, 0x2f6fae], [-0.28, 0.68, 0xe0607e], [0.45, 0.44, 0xffc93c], [1.08, 0.38, 0x57b08a]].map(([x, s, c]) => {
    const p = part(x, 1.87, 0, g); add(box(s * 0.72, s * 1.1, 0.06), c, 0, -s * 0.55, 0, undefined, p);
    for (const e of [-1, 1]) { add(box(s * 0.42, s * 0.34, 0.06), shade(c, 0.92), e * s * 0.45, -s * 0.24, 0, [0, 0, -e * 0.35], p); add(box(0.035, 0.13, 0.05), 0xd9b98a, e * s * 0.3, 0.02, 0.02, undefined, p); }
    add(cyl(s * 0.17, s * 0.17, 0.07, 10), shade(c, 0.7), 0, -0.02, 0, [PI / 2, 0, 0], p); add(box(s * 0.72, s * 0.12, 0.07), shade(c, 1.25), 0, -s * 0.7, 0, undefined, p); return p;
  });
  add(box(0.6, 0.3, 0.4), 0xc79a62, -0.8, 0.18, 0.6); add(box(0.5, 0.12, 0.3), 0xffffff, -0.8, 0.36, 0.6);

  // Haystack, vegetable beds, well, hens, fence
  place('village', -10.2, 1.8);
  for (let i = 0; i < 7; i++) add(rough(cyl(1.02 * cos(i * 0.2) , 1.12 * cos(i * 0.19), 0.36, 14), 0.02), [0xe8bd55, 0xdcae45, 0xf0c965][i % 3], 0, 0.15 + i * 0.28, 0, [0, i, 0]); add(cone(0.42, 0.5, 10), 0xe8bd55, 0, 2.25, 0); add(cyl(0.05, 0.05, 2.9), 0x8a6242, 0, 1.4, 0);
  add(cyl(0.03, 0.03, 1.9, 6), 0x9b6b43, 1.1, 0.9, 0.3, [0, 0, 0.35]); for (const x of [-0.1, 0, 0.1]) add(cyl(0.015, 0.02, 0.4, 5), 0x5a656b, 0.72 + x, 1.95, 0.3, [0, 0, 0.35]);
  place('village', -9.4, 4.1, 0.05); for (let r = 0; r < 3; r++) { add(box(3, 0.14, 0.34), 0x6b4a30, 0, 0.05, r * 0.42 - 0.42); for (let i = 0; i < 8; i++) { const x = -1.3 + i * 0.37, z = r * 0.42 - 0.42; if (r === 1) { add(cone(0.1, 0.3, 5), 0x5d9a42, x, 0.28, z); add(cone(0.055, 0.14, 6), 0xf08a2c, x, 0.13, z + 0.06, [PI, 0, 0]); } else { add(rough(ball(0.14, 1), 0.12), r ? 0x7fb560 : 0x9a4f7a, x, 0.2, z); for (let k = 0; k < 4; k++) add(ball(0.09, 0), r ? 0x5d9a42 : 0x6f8f4a, x + cos(k * 1.57) * 0.12, 0.14, z + sin(k * 1.57) * 0.12); } } }
  place('village', 11.2, 3.6); add(cyl(0.72, 0.78, 0.8, 14), 0xa4a69c, 0, 0.38, 0); for (let i = 0; i < 14; i++) for (let r = 0; r < 3; r++) add(box(0.27, 0.2, 0.08), [0x92948a, 0xb5b6ab, 0x85877c][(i + r) % 3], sin((i + r / 2) / 14 * 2 * PI) * 0.77, 0.16 + r * 0.25, cos((i + r / 2) / 14 * 2 * PI) * 0.77, [0, (i + r / 2) / 14 * 2 * PI, 0]); add(cyl(0.6, 0.6, 0.05, 14), 0x3b7f98, 0, 0.77, 0);
  for (const x of [-0.75, 0.75]) add(box(0.12, 2, 0.12), 0x8a5c38, x, 1, 0); add(cyl(0.09, 0.09, 1.6, 8), 0x9b6b43, 0, 1.55, 0, [0, 0, PI / 2]); kit.roof(0, 1.95, 0, 2, 1.2, 0.5, 0x8d5a3a); add(cyl(0.015, 0.015, 0.6, 4), 0xe3d3b4, 0, 1.25, 0); add(cyl(0.17, 0.13, 0.26, 10), 0x7c5234, 0, 0.98, 0);
  kit.mat = kit.bare; v.hens = [[-8.3, 0.9, 0xfffaf0], [-7.7, 2.2, 0xb5602f], [-8.9, 2.9, 0xfffaf0]].map(([x, z, c], i) => {
    const h = place('village', x, z, i * 2 + 0.6); add(ball(0.2, 2).scale(1.25, 1, 0.9), c, 0, 0.32, 0); add(cone(0.12, 0.26, 6), shade(c, 0.85), -0.25, 0.45, 0, [0, 0, 0.8]); for (const z of [-0.06, 0.06]) add(cyl(0.015, 0.015, 0.2, 4), 0xf0a030, 0, 0.1, z);
    for (const z of [-0.17, 0.17]) add(ball(0.12, 1).scale(1.2, 0.8, 0.4), shade(c, 0.9), -0.03, 0.34, z);
    const p = part(0.17, 0.42, 0, h); add(cyl(0.07, 0.1, 0.2, 7), c, 0.02, 0.06, 0, undefined, p); add(ball(0.09, 1), c, 0.04, 0.2, 0, undefined, p); add(cone(0.035, 0.1, 5), 0xf0a030, 0.15, 0.19, 0, [0, 0, -PI / 2], p); add(box(0.12, 0.08, 0.03), 0xd8332f, 0.03, 0.31, 0, undefined, p); add(ball(0.03, 0), 0xd8332f, 0.11, 0.12, 0, undefined, p); return p;
  });
  kit.mat = kit.plain; for (let i = 0; i < 6; i++) { place('village', -12 + i * 1.05, 5.9 + sin(i) * 0.08); add(box(0.15, 0.95, 0.12), 0xb98a5a, 0, 0.45, 0); add(cone(0.11, 0.12, 4), 0xa67a4c, 0, 0.98, 0, [0, PI / 4, 0]); if (i < 5) for (const y of [0.35, 0.68]) add(box(1.08, 0.1, 0.06), shade(0xb98a5a, y), 0.52, y, 0.02, [0, 0, sin(i * 3) * 0.03]); }
  v.crowns = [[-9.6, -3.4, 1.15], [0.8, -4.2, 1.15], [5.6, -5, 0.95], [12.4, -2.2, 1.2], [-13.2, -1.5, 1.2], [14.4, 3.2, 1], [-15.6, 4.2, 1.1]].map(([x, z, s], i) => kit.tree('village', x, z, s, i % 3 === 1 ? 0xd8332f : 0x6a2a68));

  kit.mat = kit.plain;
  // Bench, guitar, microphone, amplifier
  g = place('music', -0.6, 2);
  for (const z of [-0.2, 0, 0.2]) add(box(2.1, 0.08, 0.17), shade(0x9b6b43, 1 + z), 0, 0.62, z); for (const x of [-0.85, 0.85]) { add(box(0.12, 0.6, 0.1), 0x7c5234, x, 0.3, 0.2); add(box(0.12, 1.15, 0.1), 0x7c5234, x, 0.58, -0.28, [-0.08, 0, 0]); } for (const y of [0.92, 1.1]) add(box(2.1, 0.12, 0.05), 0x9b6b43, 0, y, -0.28);
  kit.mat = kit.bare; const guitar = part(-0.3, 0.66, 0.05, g); guitar.rotation.set(-0.16, 0, 0.16);
  const s = new T.Shape(); s.moveTo(0, 0); s.bezierCurveTo(0.62, -0.02, 0.6, 0.62, 0.32, 0.78); s.bezierCurveTo(0.26, 0.88, 0.46, 1.02, 0.36, 1.24); s.bezierCurveTo(0.28, 1.42, 0.1, 1.38, 0, 1.36); s.bezierCurveTo(-0.1, 1.38, -0.28, 1.42, -0.36, 1.24); s.bezierCurveTo(-0.46, 1.02, -0.26, 0.88, -0.32, 0.78); s.bezierCurveTo(-0.6, 0.62, -0.62, -0.02, 0, 0);
  const body = (d, k, c, z) => { const e = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 14 }); e.translate(0, -0.68, 0); e.scale(k, k, 1); return add(e, c, 0, 0.68, z, undefined, guitar); };
  body(0.2, 1, 0x8a4a1e, -0.1); body(0.02, 1.02, 0xf3dfc2, 0.09); body(0.02, 0.97, 0xe09a4a, 0.105);
  add(cyl(0.185, 0.185, 0.02, 24), 0xf3dfc2, 0, 0.86, 0.12, [PI / 2, 0, 0], guitar); add(cyl(0.155, 0.155, 0.02, 24), 0x2a130c, 0, 0.86, 0.126, [PI / 2, 0, 0], guitar); add(box(0.42, 0.07, 0.05), 0x3a1d12, 0, 0.36, 0.14, undefined, guitar);
  add(box(0.13, 1.3, 0.09), 0x5a3220, 0, 1.72, 0.09, undefined, guitar); add(box(0.12, 1.45, 0.02), 0x2a130c, 0, 1.64, 0.145, undefined, guitar); for (let i = 0; i < 12; i++) add(box(0.12, 0.012, 0.012), 0xd5dadd, 0, 2.3 - i * 0.105 + i * i * 0.0025, 0.158, undefined, guitar);
  add(box(0.23, 0.4, 0.07), 0x5a3220, 0, 2.52, 0.06, [-0.12, 0, 0], guitar); for (const e of [-1, 1]) for (let i = 0; i < 3; i++) add(ball(0.035, 1), 0xf3dfc2, e * 0.15, 2.4 + i * 0.12, 0.06, undefined, guitar);
  v.strings = [-2.5, -1.5, -0.5, 0.5, 1.5, 2.5].map(i => live(add(box(0.007, 2, 0.007), 0xffffff, i * 0.018, 1.37, 0.172, undefined, guitar)));
  add(cyl(0.022, 0.022, 1.7, 8), 0x33363b, 1.45, 0.88, 0.5); add(cyl(0.3, 0.34, 0.07, 18), 0x33363b, 1.45, 0.04, 0.5); add(cyl(0.016, 0.016, 0.75, 6), 0x33363b, 1.25, 1.82, 0.5, [0, 0, 1.1]); add(cyl(0.07, 0.045, 0.32, 10), 0x22252a, 0.86, 2.05, 0.5, [0, 0, 1.1]); add(ball(0.115, 2), 0x9aa3ab, 0.7, 2.13, 0.5); add(new T.TorusGeometry(0.1, 0.018, 6, 16), 0x5a656b, 0.76, 2.1, 0.5, [0, PI / 2 + 0.4, 0]);
  add(box(0.75, 0.62, 0.42), 0x2d2a2e, -1.5, 0.33, 0.35, [0, 0.25, 0]); add(box(0.65, 0.4, 0.03), 0x8d8272, -1.45, 0.26, 0.56, [0, 0.25, 0]); for (let i = 0; i < 4; i++) add(cyl(0.028, 0.028, 0.04, 8), 0xf2c230, -1.66 + i * 0.13, 0.55, 0.6 - i * 0.03, [PI / 2, 0, 0]); add(box(0.3, 0.04, 0.06), 0x5a656b, -1.6, 0.67, 0.35, [0, 0.25, 0]);
  // The button on the amplifier plays the song. The box around it is not drawn; it makes the target big enough for a finger.
  { const amp = part(-1.5, 0.64, 0.35, g); amp.rotation.y = 0.25; add(cyl(0.125, 0.14, 0.05, 22), 0xd5dadd, 0.2, 0.02, 0.06, undefined, amp); const button = live(add(cyl(0.09, 0.095, 0.08, 22), new T.MeshBasicMaterial({ color: 0xe8362f }), 0.2, 0.07, 0.06, undefined, amp)), hit = live(add(box(1.05, 1, 0.8), new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false }), 0, -0.2, 0.05, undefined, amp)); hit.castShadow = hit.receiveShadow = false; hit.userData.flat = true; v.amp = { button, hit }; }
  v.rings = [0, 1, 2].map(() => { const m = live(add(new T.TorusGeometry(0.6, 0.02, 6, 56), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false }), -0.35, 1.5, 0.35)); m.castShadow = m.receiveShadow = false; m.raycast = () => {}; return m; });

  // Barbell, a kettlebell, chalk
  place('gym', -0.6, 5.3, 0.15); for (let i = 0; i < 5; i++) add(box(2.6, 0.08, 0.19), shade(0xa9794f, 0.9 + (i % 2) * 0.15), 0, 0.05, -0.4 + i * 0.2);
  add(cyl(0.035, 0.035, 2.9, 10), 0xc7ced3, 0, 0.5, 0, [0, 0, PI / 2]); for (const x of [-0.35, 0.35]) add(cyl(0.042, 0.042, 0.4, 10), 0x7a848a, x, 0.5, 0, [0, 0, PI / 2]);
  for (const e of [-1, 1]) { for (const [r, x, w, c] of [[0.42, 0.86, 0.1, 0xc4392f], [0.42, 0.98, 0.1, 0x2f6fae], [0.31, 1.08, 0.08, 0xffc93c], [0.21, 1.16, 0.06, 0x2d3035]]) { add(cyl(r, r, w, 26), c, e * x, 0.5, 0, [0, 0, PI / 2]); add(new T.TorusGeometry(r * 0.72, 0.018, 5, 24), shade(c, 0.7), e * (x + w / 2), 0.5, 0, [0, PI / 2, 0]); } add(cyl(0.07, 0.07, 0.09, 12), 0xd5dadd, e * 1.24, 0.5, 0, [0, 0, PI / 2]); }
  add(ball(0.2, 2), 0x2d3035, 1.75, 0.2, 0.2); add(new T.TorusGeometry(0.12, 0.032, 7, 14, PI), 0x2d3035, 1.75, 0.35, 0.2);

  kit.mat = kit.plain;
  // Table with the laptop: the way to the Health Check
  place('work', 3.2, 3, -0.3); for (let i = 0; i < 4; i++) add(box(2, 0.09, 0.27), shade(0xb07b4c, 0.93 + (i % 2) * 0.12), 0, 0.95, -0.42 + i * 0.28); for (const x of [-0.85, 0.85]) { for (const z of [-0.4, 0.4]) add(box(0.1, 0.95, 0.1), 0x8a5c38, x, 0.47, z); add(box(0.07, 0.07, 0.8), 0x8a5c38, x, 0.3, 0); }
  kit.mat = kit.bare; add(box(0.98, 0.04, 0.66), 0xd5dadd, 0, 1.02, 0.12); add(box(0.86, 0.012, 0.3), 0x3a4147, 0, 1.045, 0.03); for (let r = 0; r < 4; r++) for (let k = 0; k < 11; k++) add(box(0.06, 0.016, 0.05), 0x6a747b, -0.375 + k * 0.075, 1.052, -0.08 + r * 0.07); add(box(0.28, 0.012, 0.17), 0xbfc6ca, 0, 1.045, 0.32); add(box(0.98, 0.68, 0.035), 0x9fa8ad, 0, 1.36, -0.25, [-0.2, 0, 0]);
  const c = document.createElement('canvas'); c.width = 512; c.height = 352; const p = c.getContext('2d'); p.scale(2, 2);
  p.fillStyle = '#12303a'; p.fillRect(0, 0, 256, 176); p.lineWidth = 14; p.strokeStyle = '#2c5a5c'; p.beginPath(); p.arc(76, 96, 48, 0, 7); p.stroke(); p.strokeStyle = '#8fd14f'; p.beginPath(); p.arc(76, 96, 48, -PI / 2, PI * 1.2); p.stroke(); p.fillStyle = '#fff'; p.font = '700 40px sans-serif'; p.textAlign = 'center'; p.fillText('85', 76, 110); p.textAlign = 'left'; p.font = '700 15px sans-serif'; p.fillText('ng-checkup', 14, 24);
  ['#8fd14f', '#ffc93c', '#8fd14f', '#e0607e', '#8fd14f'].forEach((f, i) => { p.fillStyle = '#2c5a5c'; p.fillRect(144, 46 + i * 23, 96, 11); p.fillStyle = f; p.fillRect(144, 46 + i * 23, 90 - ((i * 37) % 50), 11); });
  const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; add(new T.PlaneGeometry(0.9, 0.6), new T.MeshBasicMaterial({ map: tex }), 0, 1.365, -0.228, [-0.2, 0, 0]).castShadow = false;
  add(cyl(0.09, 0.08, 0.18, 14), 0xe0607e, 0.74, 1.09, 0.2); add(cyl(0.075, 0.075, 0.02, 12), 0x3a1d12, 0.74, 1.175, 0.2); add(new T.TorusGeometry(0.055, 0.014, 5, 12), 0xe0607e, 0.84, 1.09, 0.2); add(box(0.36, 0.05, 0.46), 0x5a1f52, -0.74, 1.02, 0.14, [0, 0.2, 0]); add(cyl(0.012, 0.012, 0.34, 6), 0xffc93c, -0.72, 1.06, 0.14, [PI / 2, 0, 0.5]);
  add(cyl(0.32, 0.3, 0.08, 16), 0x9b6b43, 0, 0.55, 1.15); for (let i = 0; i < 3; i++) add(cyl(0.03, 0.04, 0.55, 6), 0x7c5234, cos(i * 2.1) * 0.2, 0.27, 1.15 + sin(i * 2.1) * 0.2);

  kit.mat = kit.plain;
  // Goal, with the ball next to it
  g = place('fantasy', 3.4, -3, -0.1); for (const x of [-1.5, 1.5]) { add(cyl(0.06, 0.06, 1.7), 0xffffff, x, 0.85, 0); add(cyl(0.035, 0.035, 1.95, 6), 0xd5dadd, x, 0.85, -0.5, [0.53, 0, 0]); } add(cyl(0.06, 0.06, 3.12), 0xffffff, 0, 1.7, 0, [0, 0, PI / 2]); add(cyl(0.035, 0.035, 3, 6), 0xd5dadd, 0, 0.03, -1, [0, 0, PI / 2]);
  const pts = []; for (let i = 0; i <= 20; i++) pts.push(-1.5 + i * 0.15, 1.7, 0, -1.5 + i * 0.15, 0, -1); for (let i = 0; i <= 12; i++) pts.push(-1.5, 1.7 * i / 12, -1 + i / 12, 1.5, 1.7 * i / 12, -1 + i / 12); for (const x of [-1.5, 1.5]) for (let i = 1; i < 8; i++) pts.push(x, i * 0.21, 0, x, i * 0.21, -1 + i * 0.123, x, 0, -i / 8, x, 1.7 * (1 - i / 8), -i / 8);
  g.add(new T.LineSegments(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pts, 3)), new T.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6 })));
  add(ball(0.24, 3), 0xffffff, 2.2, 0.24, 0.5); const ico = new T.IcosahedronGeometry(0.236, 0).attributes.position, seen = new Set(); for (let i = 0; i < ico.count; i++) { const q = new T.Vector3().fromBufferAttribute(ico, i), k = q.toArray().map(n => n.toFixed(2)).join(); if (seen.has(k)) continue; seen.add(k); const m = add(cyl(0.075, 0.075, 0.03, 5), 0x22252a, 2.2 + q.x * 0.97, 0.24 + q.y * 0.97, 0.5 + q.z * 0.97); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), q.normalize()); }
  for (const [x, w, d] of [[0, 4.6, 0.07]]) add(box(w, 0.02, d), 0xffffff, x, 0.1, 0.02);

  // Hoop
  place('basketball', 8, 0.6, -0.42); add(cyl(4, 4, 0.05, 48).scale(0.72, 1, 0.5), 0xc98659, 0, 0.1, 1.2); add(new T.TorusGeometry(1.5, 0.03, 4, 40, PI).scale(1, 1, 0.2), 0xffffff, 0, 0.14, 1.3, [PI / 2, 0, 0]); for (const x of [-0.6, 0.6]) add(box(0.06, 0.02, 1.6), 0xffffff, x, 0.14, 0.5); add(box(3, 0.02, 0.06), 0xffffff, 0, 0.14, 1.3);
  add(cyl(0.09, 0.11, 3.4, 12), 0x4a5560, 0, 1.7, -0.55); add(cyl(0.2, 0.2, 1.3, 12), 0x2f6fae, 0, 0.75, -0.55); add(box(0.09, 0.09, 0.7), 0x4a5560, 0, 3.35, -0.25); add(box(0.06, 0.06, 0.85), 0x4a5560, 0, 3, -0.27, [-0.7, 0, 0]);
  add(box(1.9, 1.22, 0.05), 0x4a5560, 0, 3.45, 0.02); add(box(1.8, 1.12, 0.08), 0xffffff, 0, 3.45, 0.04); for (const y of [3.17, 3.57]) add(box(0.66, 0.05, 0.02), 0xd8432f, 0, y, 0.09); for (const x of [-0.31, 0.31]) add(box(0.05, 0.45, 0.02), 0xd8432f, x, 3.37, 0.09); add(box(0.24, 0.06, 0.2), 0xe8622c, 0, 3.05, 0.13);
  add(ringGeo(0.34, 0.03, 28), 0xe8622c, 0, 3.05, 0.5, [PI / 2, 0, 0]); const net = add(new T.CylinderGeometry(0.33, 0.19, 0.52, 12, 4, true), new T.MeshBasicMaterial({ color: 0xffffff, wireframe: true }), 0, 2.79, 0.5); net.castShadow = false;
  kit.mat = kit.bare; const bb = v.basketball = part(0.95, 0.4, 1.5); add(ball(0.26, 3), 0xe07a2c, 0, 0, 0, undefined, bb); for (const r of [[0, 0, 0], [PI / 2, 0, 0], [0, PI / 2, 0]]) add(new T.TorusGeometry(0.258, 0.009, 4, 28), 0x3a1d12, 0, 0, 0, r, bb);

  kit.mat = kit.plain;
  // Church on the hill. It stays calm: nothing here reacts to the music.
  place('faith', 8.5, -11, -0.25); const wall = 0xfffaf0, tile = 0x7a4a3a, stone = 0xd9cdb4;
  add(box(2.7, 0.5, 4), 0xa4a69c, 0, 0, 0); add(box(2.4, 2.2, 3.6), wall, 0, 1.2, 0); for (const y of [0.6, 1.5, 2.25]) add(box(2.48, 0.09, 3.68), stone, 0, y, 0);
  const deck = new T.Group(); deck.position.set(0, 2.3, 0); deck.rotation.y = PI / 2; kit.group.add(deck); const keep = kit.group; kit.group = deck; kit.dim = true; kit.roof(0, 0, 0, 3.9, 2.4, 0.95, tile, wall); kit.dim = false; kit.group = keep;
  add(cyl(0.8, 0.8, 0.12, 20), stone, 0, 3, -0.4); add(cyl(0.72, 0.72, 1.2, 20), wall, 0, 3.4, -0.4); add(cyl(0.82, 0.82, 0.1, 20), stone, 0, 4, -0.4); for (let i = 0; i < 8; i++) { const a = i * PI / 4; add(arch(0.2, 0.62, 0.06), kit.glow, sin(a) * 0.72, 3.25, -0.4 + cos(a) * 0.72, [0, a, 0]); }
  add(new T.SphereGeometry(0.84, 20, 9, 0, PI * 2, 0, PI / 2), tile, 0, 4.05, -0.4); add(ball(0.11, 2), kit.gold, 0, 4.95, -0.4); add(new T.CylinderGeometry(0.95, 0.95, 1.9, 16, 1, false, PI / 2, PI), wall, 0, 1.1, -1.75); add(new T.ConeGeometry(1.08, 0.6, 16, 1, false, PI / 2, PI), tile, 0, 2.35, -1.75);
  add(box(1.15, 3, 1.15), wall, 0, 1.6, 1.9); for (const y of [2.3, 3.1]) add(box(1.25, 0.09, 1.25), stone, 0, y, 1.9); for (const x of [-0.46, 0.46]) for (const z of [-0.46, 0.46]) add(box(0.2, 0.85, 0.2), wall, x, 3.5, 1.9 + z); add(cone(0.24, 0.36, 12), kit.gold, 0, 3.5, 1.9); add(ball(0.06, 1), 0x7a5a10, 0, 3.3, 1.9); add(box(1.25, 0.12, 1.25), stone, 0, 3.95, 1.9); add(cone(0.98, 1, 4), tile, 0, 4.5, 1.9, [0, PI / 4, 0]);
  add(arch(0.86, 1.4, 0.06), stone, 0, 0.25, 2.48); add(arch(0.66, 1.25, 0.08), 0x6d3f2a, 0, 0.25, 2.49); add(box(0.03, 1.1, 0.1), 0x3a1d12, 0, 0.8, 2.5); add(cyl(0.26, 0.26, 0.06, 20), stone, 0, 2.7, 2.48, [PI / 2, 0, 0]); add(cyl(0.19, 0.19, 0.08, 20), kit.glow, 0, 2.7, 2.49, [PI / 2, 0, 0]); for (let i = 0; i < 3; i++) add(box(1.5 - i * 0.2, 0.12, 0.3), 0xb5b6ab, 0, 0.04 + i * 0.1, 3.05 - i * 0.2);
  for (const x of [-1, 1]) for (const z of [-0.9, 0.5]) { add(arch(0.46, 1.05, 0.05), stone, x * 1.21, 0.75, z, [0, x * PI / 2, 0]); add(arch(0.32, 0.88, 0.08), kit.glow, x * 1.215, 0.82, z, [0, x * PI / 2, 0]); }
  for (const [y, z] of [[5.4, -0.4], [5.35, 1.9]]) { add(box(0.07, 0.8, 0.07), kit.gold, 0, y, z); add(box(0.46, 0.07, 0.07), kit.gold, 0, y + 0.12, z); }
  for (const [x, z, k] of [[-2.7, 0.4, 1], [2.8, -0.6, 1.1], [3.5, 1.2, 0.9], [-3.4, -1.4, 1.15]]) { add(cyl(0.09, 0.12, 0.5, 6), 0x6b4a36, x, 0, z); for (let i = 0; i < 4; i++) add(cone((0.62 - i * 0.12) * k, 1.1 * k, 9), shade(0x2f6a45, 1 + i * 0.06), x, 0.6 * k + i * 0.62 * k, z, [0, i, 0]); }

  // Swings for two children, a doghouse, beehives, a pond, a windmill
  g = place('family', -2.4, -6.4, 0.08); for (const x of [-1.7, 1.7]) for (const z of [-0.55, 0.55]) add(cyl(0.06, 0.07, 2.9, 7), 0xb5602f, x, 1.4, z * 0.55, [z * -0.38, 0, 0]); add(cyl(0.07, 0.07, 3.7, 8), 0xb5602f, 0, 2.78, 0, [0, 0, PI / 2]);
  v.swings = [[-0.8, 0xffc93c], [0.8, 0x57b08a]].map(([x, c]) => { const p = part(x, 2.75, 0, g); for (const e of [-0.24, 0.24]) add(cyl(0.012, 0.012, 1.95, 4), 0xe3d3b4, e, -0.98, 0, undefined, p); add(box(0.62, 0.07, 0.28), c, 0, -1.95, 0, undefined, p); return p; });
  place('dog', -3.3, -0.5, 0.25); add(box(1, 0.75, 1), 0xc4492f, 0, 0.4, 0); kit.roof(0, 0.75, 0, 1.25, 1, 0.45, 0x3f7f8c, 0xc4492f); add(arch(0.46, 0.6, 0.04), 0x2a130c, 0, 0.06, 0.5); add(box(0.5, 0.05, 0.12), 0xfffaf0, 0, 0.72, 0.52);
  [0xffc93c, 0x7fb0c4, 0xf3cdb8].forEach((c, i) => { place('village', -13.4 + i * 0.95, 0.2 - i * 0.35); for (const x of [-0.22, 0.22]) add(box(0.07, 0.3, 0.4), 0x7c5234, x, 0.12, 0); for (let k = 0; k < 2; k++) add(box(0.62, 0.36, 0.58), shade(c, 1 - k * 0.12), 0, 0.42 + k * 0.38, 0); add(box(0.74, 0.08, 0.7), 0xd5dadd, 0, 1.03, 0); add(box(0.3, 0.05, 0.03), 0x2a130c, 0, 0.32, 0.3); });
  v.bees = part(-12.5, 1.3, 0.2, kit.group.parent); kit.mat = kit.bare; v.beeList = [0, 1, 2, 3, 4, 5].map(i => { const p = part(0, 0, 0, v.bees); add(ball(0.05, 1).scale(1.4, 1, 1), 0xffc93c, 0, 0, 0, undefined, p); add(ball(0.035, 0), 0x22252a, 0.05, 0, 0, undefined, p); add(ball(0.035, 0).scale(0.6, 0.3, 1.8), 0xffffff, 0, 0.05, 0, undefined, p); return p; }); kit.mat = kit.plain;
  place('village', -8.6, 8.4); v.water = add(cyl(1.7, 1.7, 0.06, 30).scale(1.25, 1, 0.62), new T.MeshStandardMaterial({ color: 0x4f9fbe, roughness: 0.25, flatShading: true }), 0, 0.12, 0); v.water.userData.live = true; for (let i = 0; i < 20; i++) { const a = i / 20 * 2 * PI; add(rough(ball(0.2 + (i % 3) * 0.05, 1), 0.14), [0xa4a69c, 0x8d8f86, 0xb5b6ab][i % 3], cos(a) * 2.15, 0.08, sin(a) * 1.08); } for (let i = 0; i < 9; i++) { const x = -1.7 + (i % 3) * 0.16, z = -0.75 + i * 0.06; add(cyl(0.015, 0.02, 0.9 + (i % 4) * 0.12, 4), 0x6b9432, x, 0.45, z, [0, 0, (i - 4) * 0.03]); if (i % 2) add(cyl(0.04, 0.04, 0.2, 6), 0x6d3f2a, x, 0.95, z); }
  kit.mat = kit.bare; v.ducks = [0xfffaf0, 0x7d6a4a].map(c => { const p = part(0, 0.2, 0); add(ball(0.17, 2).scale(1.4, 0.8, 0.9), c, 0, 0, 0, undefined, p); add(ball(0.1, 2), c === 0xfffaf0 ? c : 0x2f7a4a, 0.2, 0.2, 0, undefined, p); add(cyl(0.05, 0.07, 0.16, 7), c, 0.18, 0.09, 0, undefined, p); add(box(0.12, 0.03, 0.08), 0xf0a030, 0.33, 0.19, 0, undefined, p); add(cone(0.07, 0.16, 5), c, -0.26, 0.07, 0, [0, 0, 1], p); return p; }); kit.mat = kit.plain;
  g = place('village', 0.6, -15, 0.1); g.scale.setScalar(1.25); add(cyl(0.75, 1.15, 3.6, 12), 0xfffaf0, 0, 1.6, 0); add(cyl(1.18, 1.3, 0.5, 12), 0xa4a69c, 0, 0.1, 0); add(cone(1, 1, 12), 0x7a4a3a, 0, 3.9, 0); add(arch(0.6, 1.1, 0.1), 0x6d3f2a, 0, 0.3, 1.08); add(box(0.4, 0.5, 0.1), kit.glow, 0, 2.3, 0.94); add(cyl(0.08, 0.08, 0.7, 8), 0x5a3220, 0, 3.3, 1, [PI / 2, 0, 0]);
  v.sails = part(0, 3.3, 1.35, g); for (let i = 0; i < 4; i++) { const q = new T.Group(); q.rotation.z = i * PI / 2; v.sails.add(q); add(box(0.09, 2.2, 0.06), 0x5a3220, 0, 1.1, 0, undefined, q); add(box(0.5, 1.6, 0.03), 0xfff6e6, 0.27, 1.35, 0, undefined, q); for (let k = 0; k < 5; k++) add(box(0.5, 0.04, 0.05), 0x8a5c38, 0.27, 0.6 + k * 0.38, 0.02, undefined, q); }
  return v;
}
