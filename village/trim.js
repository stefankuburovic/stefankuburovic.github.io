// Finishing touches along the GitHub and LinkedIn roads: a lit Christmas tree, wreaths, icicles, hedges, barrels, candles, light halos.
import * as T from 'three';
import { sin, cos, PI, box, cyl, ball, cone, ringGeo, rough, shade, rnd, ground } from './kit.js';
import { houses, CHURCH, ROAD_Z } from './roads.js';

export function buildTrim(kit) {
  const { add, scene } = kit, out = {}, place = (s, x, z, turn = 0, id = null) => { const g = kit.place(id, x, z, turn); if (s) g.userData.season = s; return g; };
  const front = ROAD_Z - 4.4;
  // Winter: wreaths, icicles, and a big tree in the parish quarter
  houses.forEach(({ x, w, H }, i) => {
    const big = w > 4, F = big ? 1.6 : 1.3, doorX = big ? 0 : i % 2 ? 0.75 : -0.75; place('winter', x, front, big ? 0 : sin(i * 5) * 0.05); kit.mat = kit.bare;
    for (let k = 0; k < 14; k++) add(rough(ball(0.055, 1), 0.2), shade(0x3a7a4c, 0.85 + (k % 3) * 0.15), doorX + cos(k * 0.449) * 0.16, 0.92 + sin(k * 0.449) * 0.16, F + 0.13); for (let k = 0; k < 5; k++) add(ball(0.026, 1), 0xd8332f, doorX + cos(k * 1.257 + 0.4) * 0.17, 0.92 + sin(k * 1.257 + 0.4) * 0.17, F + 0.19); add(box(0.13, 0.07, 0.04), 0xd8332f, doorX, 0.75, F + 0.18);
    const n = Math.round(w * 4.5), drop = (big ? 0.34 : 0.4); for (let k = 0; k < n; k++) add(cone(0.028, 0.1 + ((k * 7) % 5) * 0.05, 6), 0xd8eef8, -w / 2 + 0.05 + k * w / n, H - drop - ((k * 7) % 5) * 0.025, F + 0.36, [PI, 0, 0]); kit.mat = kit.plain;
  });
  place('winter', -5.4, ROAD_Z - 5.2); add(cyl(0.2, 0.28, 0.9, 10), 0x6b4a36, 0, 0.4, 0); add(box(1.1, 0.42, 1.1), 0xb8322f, 0, 0.2, 0); for (let i = 0; i < 8; i++) { const r = 1.55 - i * 0.18; for (let k = 0; k < 13; k++) { const a = k / 13 * PI * 2 + i * 0.3; add(cone(0.3 - i * 0.018, r * 0.95, 5), shade(0x2f6f45, 0.75 + (i % 3) * 0.14 + (k % 2) * 0.12), cos(a) * r * 0.5, 0.95 + i * 0.52, sin(a) * r * 0.5, [sin(a) * 1.95, 0, -cos(a) * 1.95]); } add(cone(r * 0.62, 0.95, 12), shade(0x2f6f45, 0.7), 0, 1.15 + i * 0.52, 0); }
  kit.mat = kit.bulb; for (let i = 0; i < 90; i++) { const k = i / 90, a = i * 0.62, r = 1.52 * (1 - k) + 0.1; add(ball(0.05, 1), [0xffd24a, 0xff5a4a, 0x7ad0ff, 0xfff6d8][i % 4], cos(a) * r, 0.85 + k * 4.1, sin(a) * r); } kit.mat = kit.plain; for (let i = 0; i < 26; i++) { const k = i / 26, a = i * 2.4, r = 1.45 * (1 - k) + 0.14; add(ball(0.1, 2), i % 2 ? kit.gold : 0xc4392f, cos(a) * r, 0.9 + k * 3.8, sin(a) * r); } for (let i = 0; i < 5; i++) add(cone(0.09, 0.42, 4), kit.gold, sin(i * 1.257) * 0.17, 5.5 + cos(i * 1.257) * 0.17, 0, [0, 0, -i * 1.257]);
  for (const [x, z, c, s] of [[-0.9, 0.9, 0x2f6fae, 0.5], [0.5, 1.1, 0xffc93c, 0.38], [1.1, 0.6, 0x57b08a, 0.45]]) { add(box(s, s * 0.8, s), c, x, s * 0.4, z, [0, x, 0]); add(box(s * 0.16, s * 0.82, s * 1.03), 0xfffaf0, x, s * 0.4, z, [0, x, 0]); add(box(s * 1.03, s * 0.82, s * 0.16), 0xfffaf0, x, s * 0.4, z, [0, x, 0]); }
  // Candles beside the church, as people light them
  place(null, CHURCH - 1.9, ROAD_Z - 2.7, 0, 'gh-crkva'); add(box(1, 0.08, 0.5), 0x33403f, 0, 0.75, 0); for (const a of [-0.42, 0.42]) for (const b of [-0.18, 0.18]) add(cyl(0.025, 0.025, 0.75, 6), 0x33403f, a, 0.37, b); add(box(0.92, 0.05, 0.42), 0xd9c39a, 0, 0.8, 0); add(box(1.1, 0.05, 0.62), 0x7a5a4a, 0, 1.62, 0); for (const a of [-0.48, 0.48]) add(cyl(0.02, 0.02, 0.86, 6), 0x33403f, a, 1.2, -0.22);
  for (let i = 0; i < 17; i++) { const x = -0.4 + (i % 9) * 0.1, z = -0.12 + (i / 9 | 0) * 0.2, h = 0.16 + (i * 5 % 4) * 0.05; add(cyl(0.013, 0.013, h, 6), 0xf0d48a, x, 0.82 + h / 2, z); add(cone(0.018, 0.07, 6), kit.glow, x, 0.86 + h, z); }
  // Hedges, barrels and crates between the houses
  houses.forEach(({ x, w }, i) => {
    if (w > 4) return; place(null, x, ROAD_Z - 3.35); kit.mat = kit.leaf; for (const s of [-1, 1]) for (let k = 0; k < 3; k++) add(rough(ball(0.19, 2), 0.14), shade(0x4f8a3c, 0.85 + (k % 2) * 0.2), (i % 2 ? -1 : 1) * 0.55 + s * 0.45 + k * 0.1, 0.17, -0.28); kit.mat = kit.plain;
    if (i % 3 === 0) { add(cyl(0.24, 0.24, 0.62, 14), 0x8a5c38, w / 2 + 0.32, 0.31, -0.5); for (const y of [0.12, 0.31, 0.5]) add(cyl(0.255, 0.255, 0.045, 14), 0x4a4f55, w / 2 + 0.32, y, -0.5); }
    if (i % 3 === 1) for (const [a, b, r] of [[0, 0.2, 0.1], [0.06, 0.58, -0.2]]) { add(box(0.44, 0.38, 0.4), 0xb07b4c, w / 2 + 0.3 + a, b, -0.55, [0, r, 0]); for (const y of [-0.11, 0, 0.11]) add(box(0.46, 0.05, 0.42), 0x8a5c38, w / 2 + 0.3 + a, b + y, -0.55, [0, r, 0]); }
  });
  // A soft halo at each street lamp, and its pool of light on the ground
  const c = document.createElement('canvas'); c.width = c.height = 128; const p = c.getContext('2d'), f = p.createRadialGradient(64, 64, 0, 64, 64, 64); f.addColorStop(0, 'rgba(255,214,140,1)'); f.addColorStop(0.18, 'rgba(255,196,110,.5)'); f.addColorStop(0.5, 'rgba(255,170,80,.13)'); f.addColorStop(1, 'rgba(255,150,60,0)'); p.fillStyle = f; p.fillRect(0, 0, 128, 128); const glow = new T.CanvasTexture(c); glow.colorSpace = T.SRGBColorSpace;
  const at = kit.lit, halo = new T.Points(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(at.flatMap(([x, z]) => [x, ground(x, z) + 3.05, z + 0.1]), 3)), new T.PointsMaterial({ map: glow, size: 3.4, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0.6, fog: false }));
  const pool = new T.InstancedMesh(new T.PlaneGeometry(6.4, 6.4).rotateX(-PI / 2), new T.MeshBasicMaterial({ map: glow, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0.42, fog: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }), at.length), d = new T.Object3D(); at.forEach(([x, z], i) => { d.position.set(x, ground(x, z) + 0.2, z + 0.3); d.updateMatrix(); pool.setMatrixAt(i, d.matrix); });
  for (const o of [halo, pool]) { o.raycast = () => {}; o.frustumCulled = false; o.visible = false; scene.add(o); } out.night = k => { halo.visible = pool.visible = k > 0.01; halo.material.opacity = 0.6 * k; pool.material.opacity = 0.42 * k; };
  return out;
}
