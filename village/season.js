// Four seasons: what is visible, what colour things are, and what falls from the sky.
import * as T from 'three';
import { sin, cos, PI, rnd, ground, box, cyl, ball, cone, rough, shade, MID, TURN } from './kit.js';

const look = {
  winter: { sky: [0x86b7d6, 0x0a1a2a, 0xf0ebe2, 0x3f6f78], snow: 1, land: 0xecf5ff, night: 0x86a9b8, far: [0xdfe9ee, 0x3a6470], farther: [0xeaf1f4, 0x4a7681], fog: [0xe9f0f3, 0x3f6f78], bush: [0x8d7a66, 0x74614f, 1], bloom: [0xffffff, 0xffffff, 0], road: 0xe4dccb, blade: 0xcfc7a4, blades: 0.22, sun: 0xfffaf4, cobble: 1.5 },
  spring: { sky: [0x68c0ea, 0x071a22, 0xfde6d6, 0x2c6a6b], snow: 0, land: 0xaed65a, night: 0x44824c, far: [0xb4d892, 0x1f5250], farther: [0xcce6bd, 0x28605f], fog: [0xe8eec4, 0x2c6a6b], bush: [0x7dbb4a, 0x9bd05c, 0.7], bloom: [0xffd9e6, 0xffffff, 1], road: 0xd2ab78, blade: 0xe6ffb0, blades: 1, sun: 0xfff0cf, cobble: 1 },
  summer: { sky: [0x55b2e4, 0x071a22, 0xfbe2b0, 0x2c6a6b], snow: 0, land: 0xa3c450, night: 0x3f7a4a, far: [0xa9c98a, 0x1c4a50], farther: [0xc3dcb8, 0x24595c], fog: [0xe6e6b8, 0x2c6a6b], bush: [0xffffff, 0xffffff, 0], bloom: [0xffffff, 0xffffff, 0], road: 0xd9b884, blade: 0xffffff, blades: 1, sun: 0xffe3b0, cobble: 1 },
  autumn: { sky: [0x7fb0ca, 0x1a1a26, 0xfbd094, 0x5a5a50], snow: 0, land: 0xc9b356, night: 0x6b7044, far: [0xd6b878, 0x4a4f40], farther: [0xe2d0a4, 0x565c4c], fog: [0xf2dcb0, 0x4d6157], bush: [0xd9822b, 0xb8432a, 1], bloom: [0xe8a32e, 0xcf5a2a, 1], road: 0xc79f6a, blade: 0xffcf80, blades: 0.8, sun: 0xffd295, cobble: 0.95 },
};

/** Things that stand in the village and on the roads during one season only. */
export function buildSeasonal(kit, { houses, slots, lamps, stopXs, ROAD_Z }) {
  const { add, part } = kit, place = (s, x, z, turn = 0, id = null) => { const g = kit.place(id, x, z, turn); g.userData.season = s; return g; }, bulbs = [0xff5a4a, 0xffd24a, 0x5ad07a, 0x5ab0ff];
  const chain = (x0, y0, z0, x1, y1, z1, n, sag = 0.35) => { kit.mat = kit.bulb; for (let i = 0; i <= n; i++) { const k = i / n; add(ball(0.055, 1), bulbs[i % 4], x0 + (x1 - x0) * k, y0 + (y1 - y0) * k - sag * 4 * k * (1 - k), z0 + (z1 - z0) * k); } kit.mat = kit.plain; };

  // Winter: a snowman, a sledge, lights along the eaves and between the street lamps, icicles, swept snow
  place('winter', 4.9, 6, 0.15); kit.mat = kit.bare; [[0.62, 0.5], [0.45, 1.3], [0.32, 1.93]].forEach(([r, y]) => add(rough(ball(r, 3), 0.02), 0xf6fafc, 0, y, 0)); add(cone(0.055, 0.4, 8), 0xf08a2c, 0, 1.93, 0.45, [PI / 2, 0, 0]); for (const x of [-0.11, 0.11]) add(ball(0.04, 1), 0x22252a, x, 2.04, 0.28); for (let i = 0; i < 5; i++) add(ball(0.025, 1), 0x22252a, (i - 2) * 0.06, 1.8 + (i - 2) ** 2 * 0.014, 0.29); for (const y of [1.15, 1.35, 1.52]) add(ball(0.045, 1), 0x22252a, 0, y, 0.44 - (y - 1.3) * 0.12); add(cyl(0.22, 0.22, 0.38, 16), 0x22252a, 0, 2.42, 0); add(cyl(0.37, 0.37, 0.05, 18), 0x22252a, 0, 2.23, 0); add(cyl(0.225, 0.225, 0.08, 16), 0xd8332f, 0, 2.3, 0); add(new T.TorusGeometry(0.31, 0.08, 7, 20), 0xd8332f, 0, 1.67, 0, [PI / 2, 0, 0]); add(box(0.15, 0.55, 0.07), 0xd8332f, 0.2, 1.4, 0.36, [0, 0, 0.12]); for (const s of [-1, 1]) { add(cyl(0.02, 0.035, 0.95, 5), 0x6b4a36, s * 0.78, 1.5, 0, [0, 0, -s * 0.9]); for (const e of [-0.5, 0.4]) add(cyl(0.012, 0.018, 0.25, 4), 0x6b4a36, s * 1.13, 1.82, 0, [0, 0, -s * 0.9 + e]); }
  for (const z of [-0.22, 0.22]) { add(box(1.5, 0.05, 0.05), 0xd8332f, 1.9, 0.1, z); add(cyl(0.025, 0.025, 0.4, 5), 0xd8332f, 2.75, 0.24, z, [0, 0, -0.9]); for (const x of [1.4, 2.3]) add(box(0.05, 0.25, 0.05), 0xd8332f, x, 0.22, z); } for (const z of [-0.2, 0, 0.2]) add(box(1.4, 0.04, 0.16), 0xc79a62, 1.85, 0.36, z); kit.mat = kit.plain;
  place('winter', -6.6, -1.6, 0.32); chain(-2.3, 2, 1.98, 2.3, 2, 1.98, 24, 0.08); kit.mat = kit.bare; for (let i = 0; i < 15; i++) add(cone(0.035, 0.16 + (i * 7 % 5) * 0.05, 5), 0xd8eef8, -2.2 + i * 0.315, 1.82, 1.9, [PI, 0, 0]); add(new T.TorusGeometry(0.2, 0.06, 7, 16), 0x2f6a45, 0.1, 1.25, 1.66); for (let i = 0; i < 6; i++) add(ball(0.03, 1), 0xd8332f, 0.1 + cos(i * 1.05) * 0.2, 1.25 + sin(i * 1.05) * 0.2, 1.72); kit.mat = kit.plain;
  lamps.slice(1).forEach((x, i) => { const w = lamps[i] - x; if (w > 5) return; place('winter', x, ROAD_Z - 1.75); const r = ROAD_Z - 1.75 - MID, a = w / TURN; chain(r * sin(a), 2.95, r * (cos(a) - 1), 0, 2.95, 0, Math.round(w * 2.6)); });
  for (let i = 0; i < slots.length; i++) { place('winter', slots[i], ROAD_Z - 1.75); if (i % 3 === 0) { kit.mat = kit.bare; add(rough(ball(0.7, 2), 0.1).scale(1.5, 0.45, 0.7), 0xf4f8fb, 0, 0.05, 3.4); kit.mat = kit.plain; } }
  stopXs.forEach((x, i) => { place('winter', x, ROAD_Z + 2); kit.mat = kit.bare; for (const e of [-3, 0.4, 3.2]) add(rough(ball(0.6, 2), 0.12).scale(1.9, 0.42, 0.7), 0xf4f8fb, e, 0.02, (i % 2) * 0.2); kit.mat = kit.plain; });

  // Spring: tulip beds, lambs, eggs in the grass
  const tulips = (n, w) => { const c = [0xe0405e, 0xffc93c, 0xf08ac0, 0xffffff]; for (let i = 0; i < n; i++) { const x = -w / 2 + (i % (n / 2)) * w / (n / 2 - 1), z = i < n / 2 ? 0 : 0.25; add(cyl(0.018, 0.018, 0.34, 4), 0x5d9a42, x, 0.17, z); add(ball(0.085, 1).scale(0.85, 1.25, 0.85), c[(i * 3) % 4], x, 0.4, z); for (const s of [-1, 1]) add(cone(0.035, 0.26, 4), 0x6aa648, x + s * 0.05, 0.14, z, [0, 0, -s * 0.35]); } };
  place('spring', 4.7, 6.4); tulips(20, 3); place('spring', -9.4, 5.1); tulips(16, 2.6);
  const lambs = [[6.6, 4.9, 0.5], [5.2, 5.2, 2.6], [-1.6, 9.8, 1]].map(([x, z, r]) => { const g = place('spring', x, z, r); for (const [a, b, c, s] of [[0, 0.42, 0, 0.27], [-0.2, 0.44, 0.05, 0.22], [0.18, 0.45, -0.04, 0.22], [0, 0.58, 0, 0.2]]) add(rough(ball(s, 2), 0.12), 0xfffdf6, a, b, c); for (const x of [-0.17, 0.17]) for (const z of [-0.1, 0.1]) add(cyl(0.03, 0.03, 0.26, 6), 0x3a3230, x, 0.12, z); const h = part(0.38, 0.62, 0, g); add(ball(0.13, 2).scale(1.25, 1, 0.9), 0x3a3230, 0.04, 0, 0, undefined, h); add(ball(0.1, 1), 0xfffdf6, -0.03, 0.12, 0, undefined, h); for (const s of [-1, 1]) add(ball(0.06, 1).scale(0.6, 0.5, 1.5), 0x3a3230, -0.03, 0.03, s * 0.15, undefined, h); return h; });
  houses.forEach(({ x, w }, i) => { if (w > 4) return; place('spring', x + (i % 2 ? 0.75 : -0.75) + 0.9 * (i % 2 ? 1 : -1), ROAD_Z - 2.7); tulips(6, 0.6); });

  // Summer: sunflowers, a parasol with watermelon, cafe tables
  const sunflower = (x, z, h) => { add(cyl(0.035, 0.05, h, 6), 0x5d9a42, x, h / 2, z); for (const s of [-1, 1]) add(ball(0.16, 1).scale(1.3, 0.25, 0.7), 0x5d9a42, x + s * 0.17, h * 0.5 + s * 0.1, z, [0, 0, s * 0.5]); for (let i = 0; i < 12; i++) add(cone(0.055, 0.2, 4), 0xffc93c, x + cos(i * 0.524) * 0.24, h + sin(i * 0.524) * 0.24, z + 0.05, [0, 0, i * 0.524 - PI / 2]); add(cyl(0.17, 0.17, 0.07, 14), 0x5a3220, x, h, z + 0.06, [PI / 2, 0, 0]); };
  place('summer', -9.4, 5.2); for (let i = 0; i < 4; i++) sunflower(-1.9 + i * 0.5, 0, 1.1 + (i % 3) * 0.2);
  const parasol = c => { add(cyl(0.035, 0.035, 2.3, 7), 0xfffaf0, 0, 1.15, 0); for (let i = 0; i < 8; i++) add(new T.ConeGeometry(1.15, 0.5, 2, 1, false, i * PI / 4, PI / 4), i % 2 ? 0xfffaf0 : c, 0, 2.3, 0); add(cyl(0.5, 0.5, 0.06, 18), 0xb07b4c, 0, 0.72, 0); };
  place('summer', 4.9, 6); parasol(0xe0405e); add(ball(0.24, 2).scale(1.3, 1, 1), 0x3f8a3c, -0.12, 0.95, 0); add(new T.CylinderGeometry(0.24, 0.24, 0.08, 14, 1, false, 0, PI), 0xe0405e, 0.28, 0.8, 0.12, [PI / 2, 0, 0.3]); for (const x of [-1, 1]) { add(box(0.5, 0.06, 0.5), 0xb07b4c, x, 0.42, 0); add(box(0.06, 0.5, 0.5), 0xb07b4c, x * 1.25, 0.65, 0); for (const z of [-0.2, 0.2]) add(cyl(0.025, 0.025, 0.42, 5), 0x7c5234, x, 0.2, z); }
  slots.forEach((x, i) => { if (i % 3 === 1) { place('summer', x - 1.2, ROAD_Z + 2.6); parasol([0x2f6fae, 0xffc93c, 0x57b08a][i % 3]); } }); stopXs.forEach((x, i) => { if (i % 3 === 1) { place('summer', x + 3.6, ROAD_Z + 2.7); parasol(0xe8622c); } });

  // Autumn: pumpkins, leaf piles, a rake
  const pumpkin = (x, z, r) => { for (let i = 0; i < 7; i++) add(ball(r * 0.55, 1).scale(0.8, 1.15, 0.8), i % 2 ? 0xe8782a : 0xf08a2c, x + cos(i * 0.9) * r * 0.45, r * 0.55, z + sin(i * 0.9) * r * 0.45); add(cyl(r * 0.08, r * 0.13, r * 0.4, 6), 0x5d7a35, x, r * 1.25, z, [0, 0, 0.2]); };
  const leaves = r => { for (let i = 0; i < 46; i++) { const a = i * 2.4, k = Math.sqrt(i / 46) * r; add(box(0.17, 0.02, 0.13), [0xd9822b, 0xb8432a, 0xe8b53a, 0x9a5a2a][i % 4], cos(a) * k, 0.05 + (r - k) * 0.42, sin(a) * k, [rnd() - 0.5, a, rnd() - 0.5]); } };
  place('autumn', 4.9, 6); pumpkin(0, 0, 0.55); pumpkin(0.85, 0.3, 0.38); pumpkin(-0.7, 0.4, 0.32); place('autumn', 1.4, 7); leaves(0.95); place('autumn', -8.9, 5.3); pumpkin(0, 0, 0.42); pumpkin(0.8, 0.1, 0.32); pumpkin(-1, 0, 0.35); place('autumn', -8.9, -1.4); leaves(0.9);
  houses.forEach(({ x, w }, i) => { if (w > 4) return; place('autumn', x + (i % 2 ? 0.75 : -0.75) + 0.8 * (i % 2 ? 1 : -1), ROAD_Z - 2.8); pumpkin(0, 0, 0.3); if (i % 2) { place('autumn', x + 2, ROAD_Z + 2.5); leaves(0.8); } }); stopXs.forEach((x, i) => { place('autumn', x + 3.4, ROAD_Z + 2.4); i % 2 ? leaves(0.9) : pumpkin(0, 0, 0.4); });
  return { lambs };
}

/** Snowflakes, petals or leaves in a box around the camera's subject. */
export function createWeather(scene) {
  const N = 620, d = new T.Object3D(), seed = Array.from({ length: N }, () => [rnd(), rnd(), rnd(), rnd()]);
  const mesh = new T.InstancedMesh(new T.CircleGeometry(0.07, 5), new T.MeshBasicMaterial({ side: T.DoubleSide, fog: false }), N), c = new T.Color(); mesh.frustumCulled = false; mesh.raycast = () => {}; scene.add(mesh);
  const kinds = { winter: { n: N, speed: 1.5, drift: 0.7, spin: 0, size: 0.9, colors: [0xffffff] }, spring: { n: 110, speed: 0.6, drift: 1.4, spin: 1.5, size: 1.1, colors: [0xffc4d8, 0xffffff, 0xffe3ec] }, summer: { n: 0 }, autumn: { n: 130, speed: 0.9, drift: 1.6, spin: 2, size: 1.7, colors: [0xd9822b, 0xb8432a, 0xe8b53a] } }; let k = kinds.summer;
  return {
    set(season) { k = kinds[season]; mesh.count = k.n; for (let i = 0; i < k.n; i++) mesh.setColorAt(i, c.set(k.colors[i % k.colors.length])); if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true; },
    move(t, look, wind) { if (!k.n) return; const fall = (v, m) => ((v % m) + m) % m; for (let i = 0; i < k.n; i++) { const [a, b, e, f] = seed[i], x = fall(a * 44 + t * 0.4 * k.drift - look.x, 44) - 22 + look.x + sin(t * 0.8 + f * 9) * k.drift * (0.6 + wind), y = 15 - fall(b * 17 + t * k.speed * (0.7 + f * 0.6), 17), z = fall(e * 44 - look.z, 44) - 22 + look.z; d.position.set(x, look.y + y - 4, z); d.rotation.set(t * k.spin * (0.5 + a) + f * 6, f * 6 * (k.spin ? 1 : 0), t * k.spin * b); d.scale.setScalar(k.size * (0.6 + f * 0.7)); d.updateMatrix(); mesh.setMatrixAt(i, d.matrix); } mesh.instanceMatrix.needsUpdate = true; },
  };
}
export const seasonLook = look;
