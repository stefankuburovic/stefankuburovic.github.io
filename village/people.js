// The family in front of the house, and the Pekingese. Smooth shading, so faces read as faces.
import * as T from 'three';
import { sin, cos, PI, box, cyl, ball, cone, ringGeo, shade, rough } from './kit.js';

const sphere = (r, a = 24, b = 18) => new T.SphereGeometry(r, a, b);
/** A capsule between two points. */
const limb = (a, b, r, r2 = r) => { const A = new T.Vector3(...a), B = new T.Vector3(...b), l = A.distanceTo(B), g = new T.CylinderGeometry(r2, r, l, 14, 1, true); const merged = [g, sphere(r, 14, 10).translate(0, -l / 2, 0), sphere(r2, 14, 10).translate(0, l / 2, 0)]; const m = new T.Matrix4().compose(A.clone().add(B).multiplyScalar(0.5), new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), B.clone().sub(A).normalize()), new T.Vector3(1, 1, 1)); return merged.map(x => x.applyMatrix4(m)); };
const lathe = pts => new T.LatheGeometry(pts.map(([r, y]) => new T.Vector2(r, y)), 26);

export function buildPeople(kit) {
  const { add, place, part } = kit, out = { bodies: [], heads: [] }, skin = 0xf2c7a0;
  const put = (list, c, p) => list.forEach(g => add(g, c, 0, 0, 0, undefined, p));

  /** One person about 1.55 high before scaling. arms: hand positions, left and right. */
  function person({ x, z, turn = 0, s = 1, top, low, hair, style, dress, arms, belly = 0, stripes, lean = 0 }) {
    const g = place('family', x, z, turn); g.scale.setScalar(s); kit.mat = kit.soft; const b = part(0, 0, 0, g); out.bodies.push(b);
    for (const e of [-1, 1]) { // legs and shoes
      put(limb([e * 0.095, 0.1, 0], [e * 0.085, 0.62, 0], 0.062, 0.085), dress ? 0x4a3a52 : low, b); add(sphere(0.085).scale(0.95, 0.72, 1.55), 0x5a3524, e * 0.1, 0.055, 0.045, undefined, b); add(box(0.15, 0.03, 0.25), 0xf4ead8, e * 0.1, 0.015, 0.045, undefined, b);
    }
    if (dress) { add(lathe([[0.3, 0.36], [0.295, 0.4], [0.235, 0.62], [0.17, 0.84], [0.175, 1], [0.15, 1.1], [0.07, 1.16]]), top, 0, 0, 0, undefined, b); add(lathe([[0.3, 0.355], [0.312, 0.385], [0.295, 0.42]]), shade(top, 1.35), 0, 0, 0, undefined, b); add(cyl(0.178, 0.185, 0.05, 24), shade(top, 0.6), 0, 0.83, 0, undefined, b); for (let i = 0; i < 10; i++) add(sphere(0.018, 8, 6), 0xffffff, cos(i * 0.63) * (i % 2 ? 0.262 : 0.225), i % 2 ? 0.53 : 0.66, sin(i * 0.63) * (i % 2 ? 0.262 : 0.225), undefined, b); }
    else { add(lathe([[0.13, 0.55], [0.175, 0.57], [0.185 + belly, 0.68], [0.19 + belly * 0.7, 0.82], [0.195, 1], [0.165, 1.1], [0.07, 1.16]]).scale(1.08, 1, 0.86), top, 0, 0, 0, undefined, b); add(lathe([[0.176, 0.56], [0.19, 0.585], [0.187, 0.62]]).scale(1.08, 1, 0.87), 0x3a2a22, 0, 0, 0, undefined, b); add(box(0.06, 0.045, 0.03), kit.gold, 0, 0.59, 0.165, undefined, b);
      if (stripes) for (let i = 0; i < 4; i++) add(ringGeo(0.188 + belly * 0.5, 0.012, 26).rotateX(PI / 2).scale(1.09, 1, 0.88), stripes, 0, 0.69 + i * 0.095, 0, undefined, b); else for (let i = 0; i < 4; i++) add(sphere(0.013, 8, 6), 0xfffaf0, 0, 0.7 + i * 0.11, 0.172 + (i < 2 ? belly * 0.8 : 0) - i * 0.002, undefined, b); }
    for (const e of [-1, 1]) add(sphere(0.055, 12, 8).scale(1.3, 0.5, 0.9), dress ? shade(top, 1.35) : 0xfffaf0, e * 0.06, 1.13, 0.055, [0.4, 0, e * -0.5], b); // collar
    put(limb([0, 1.1, 0], [0, 1.24, 0], 0.055), shade(skin, 0.94), b);
    arms.forEach(([hx, hy, hz], i) => { const e = i ? 1 : -1, S = [e * 0.19, 1.04, 0], E = [(S[0] + hx) / 2 + e * 0.07, (S[1] + hy) / 2 - 0.03, hz / 2 - 0.03]; put(limb(S, E, 0.062, 0.052), top, b); put(limb(E, [hx, hy, hz], 0.052, 0.042), top, b); add(sphere(0.05, 14, 10).scale(1, 1.15, 0.8), skin, hx, hy - 0.02, hz, undefined, b); add(cyl(0.05, 0.05, 0.03, 14), shade(top, 0.75), hx + (E[0] - hx) * 0.16, hy + (E[1] - hy) * 0.16, hz + (E[2] - hz) * 0.16, undefined, b); });

    const h = part(0, 1.43, 0, b); h.rotation.z = lean; out.heads.push(h); // head
    add(sphere(0.215, 32, 24).scale(1, 1.04, 0.96), skin, 0, 0, 0, undefined, h); add(sphere(0.12).scale(1.2, 0.7, 0.9), skin, 0, -0.12, 0.05, undefined, h);
    for (const e of [-1, 1]) {
      add(sphere(0.045, 12, 10).scale(0.55, 1, 0.8), shade(skin, 0.93), e * 0.212, -0.01, 0, undefined, h);
      add(sphere(0.034, 14, 10).scale(0.95, 1.2, 0.5), 0xffffff, e * 0.077, 0.02, 0.187, [0, e * 0.35, 0], h); add(sphere(0.021, 12, 10).scale(1, 1.15, 0.6), 0x3a2418, e * 0.075, 0.017, 0.202, undefined, h); add(sphere(0.006, 6, 5), 0xffffff, e * 0.075 + 0.007, 0.027, 0.215, undefined, h);
      add(new T.TorusGeometry(0.042, 0.0075, 6, 12, PI * 0.7), shade(hair, 0.85), e * 0.079, 0.045, 0.196, [0.1, e * 0.35, PI * 0.15], h); add(sphere(0.035, 12, 8).scale(1.1, 0.7, 0.35), 0xf0a08c, e * 0.128, -0.06, 0.158, [0, e * 0.65, 0], h);
    }
    add(sphere(0.026, 12, 8).scale(1, 0.95, 1), shade(skin, 0.92), 0, -0.022, 0.214, undefined, h); add(new T.TorusGeometry(0.052, 0.0085, 6, 16, PI * 0.76), 0xb24a3a, 0, -0.06, 0.187, [0.25, 0, PI + PI * 0.12], h);
    // hair: a cap that leaves the face free, then locks
    add(new T.SphereGeometry(0.232, 32, 16, 0, PI * 2, 0, PI * 0.5).scale(1, 1.02, 1), hair, 0, 0.015, -0.018, [-0.42, 0, 0], h);
    if (style === 'short') { for (let i = 0; i < 7; i++) add(sphere(0.06, 10, 8).scale(1.1, 0.55, 1.2), shade(hair, 0.94 + (i % 2) * 0.14), -0.13 + i * 0.043, 0.175 - Math.abs(i - 3) * 0.012, 0.095, [0.5, 0, 0.35], h); add(new T.SphereGeometry(0.222, 24, 12, PI * 1.02, PI * 0.96, PI * 0.4, PI * 0.3), hair, 0, 0, 0, undefined, h); }
    if (style === 'long') { put(limb([0, 0.02, -0.12], [0, -0.33, -0.13], 0.19, 0.12).map(g => g.scale(1, 1, 0.62)), hair, h); for (const e of [-1, 1]) { put(limb([e * 0.17, 0.09, 0.05], [e * 0.205, -0.24, 0.02], 0.05, 0.028), shade(hair, 1.1), h); add(sphere(0.09, 14, 10).scale(1.25, 0.45, 0.8), shade(hair, 1.06), e * 0.085, 0.155, 0.125, [0.55, 0, e * -0.5], h); } }
    if (style === 'tails') for (const e of [-1, 1]) { add(ringGeo(0.036, 0.016, 14), 0xe0405e, e * 0.215, 0.09, -0.03, [0, PI / 2, 0], h); put(limb([e * 0.235, 0.085, -0.03], [e * 0.31, -0.13, -0.02], 0.055, 0.022), hair, h); add(sphere(0.085, 14, 10).scale(1.25, 0.42, 0.75), shade(hair, 1.08), e * 0.08, 0.16, 0.12, [0.55, 0, e * -0.45], h); }
    if (style === 'mop') for (let i = 0; i < 12; i++) add(sphere(0.07, 10, 8).scale(1, 0.7, 1.1), shade(hair, 0.92 + (i % 3) * 0.1), cos(i * 0.62) * 0.135, 0.15 + (i % 2) * 0.03, sin(i * 0.62) * 0.12 - 0.01, [0, i, 0.3], h);
    // winter clothes, only in winter
    const w = kit.place('family', x, z, turn); w.userData.season = 'winter'; w.scale.setScalar(s); kit.mat = kit.soft; const wb = part(0, 0, 0, w), wh = part(0, 1.43, 0, wb); out.bodies.push(wb); out.heads.push(wh); wh.rotation.z = lean; const wool = dress || style === 'tails' ? 0xfffaf0 : 0xd8432f;
    add(new T.SphereGeometry(0.25, 28, 14, 0, PI * 2, 0, PI * 0.5).scale(1, 1.05, 1), wool, 0, 0.055, -0.02, [-0.22, 0, 0], wh); add(new T.TorusGeometry(0.236, 0.036, 10, 30).rotateX(PI / 2), shade(wool, 0.82), 0, 0.065, -0.015, [-0.22, 0, 0], wh); add(rough(ball(0.065, 2), 0.2), 0xffffff, 0, 0.335, -0.075, undefined, wh);
    add(new T.TorusGeometry(0.1, 0.047, 10, 24).rotateX(PI / 2), wool, 0, 1.165, 0.01, undefined, wb); add(box(0.085, 0.27, 0.035), wool, 0.07, 1.02, 0.17, [-0.12, 0, 0.1], wb); for (let i = 0; i < 4; i++) add(box(0.012, 0.05, 0.02), shade(wool, 0.8), 0.052 + i * 0.022, 0.87, 0.188, undefined, wb);
    return g;
  }

  // He holds the guitar, she has an arm around the daughter, the son waves
  person({ x: -8.35, z: 2.55, turn: 0.2, s: 1.02, top: 0x2f5f96, low: 0x33405a, hair: 0x3d271c, style: 'short', belly: 0.012, arms: [[-0.2, 0.74, 0.2], [0.34, 0.98, 0.2]], lean: 0.05 }); const his = out.bodies[0];
  const gt = part(-0.06, 0.8, 0.235, his); gt.rotation.set(-0.08, 0.1, -1.12); for (const [r, y, d, c, z] of [[0.17, 0, 0.09, 0xc97a35, 0], [0.13, 0.2, 0.09, 0xc97a35, 0], [0.155, 0, 0.01, 0xeeb060, 0.046], [0.117, 0.2, 0.01, 0xeeb060, 0.046], [0.045, 0.13, 0.012, 0x2a130c, 0.05]]) add(cyl(r, r, d, 26), c, 0, y, z, [PI / 2, 0, 0], gt); add(box(0.042, 0.46, 0.03), 0x4a2a1a, 0, 0.52, 0.045, undefined, gt); add(box(0.07, 0.13, 0.03), 0x33180f, 0, 0.8, 0.04, undefined, gt); add(box(0.1, 0.025, 0.02), 0x33180f, 0, -0.06, 0.055, undefined, gt); for (let i = 0; i < 4; i++) add(box(0.004, 0.86, 0.004), 0xf4f0e0, -0.012 + i * 0.008, 0.37, 0.064, undefined, gt); for (const e of [-1, 1]) for (let i = 0; i < 3; i++) add(sphere(0.012, 6, 5), 0xe8e0d0, e * 0.045, 0.76 + i * 0.035, 0.04, undefined, gt);
  person({ x: -7.55, z: 2.6, turn: 0.02, s: 0.97, top: 0xb8455f, low: 0, hair: 0x6d3f26, style: 'long', dress: true, arms: [[-0.25, 0.66, 0.08], [0.36, 0.72, 0.12]], lean: -0.05 });
  person({ x: -6.98, z: 2.85, turn: -0.1, s: 0.68, top: 0xe8a83a, low: 0x3f5a86, hair: 0x5a3a26, style: 'tails', dress: true, arms: [[-0.24, 0.68, 0.06], [0.26, 0.66, 0.08]], lean: 0.08 });
  person({ x: -6.42, z: 2.95, turn: -0.22, s: 0.58, top: 0x4f9a78, low: 0x4a4f6a, hair: 0x6a4630, style: 'mop', stripes: 0xf4ead8, arms: [[-0.24, 0.68, 0.08]], lean: -0.06 });
  { const b = out.bodies[6], a = out.wave = part(0.17, 1.05, 0, b); put(limb([0, 0, 0], [0.17, 0.2, 0.02], 0.06, 0.052), 0x4f9a78, a); put(limb([0.17, 0.2, 0.02], [0.2, 0.45, 0.05], 0.052, 0.042), 0x4f9a78, a); add(sphere(0.055, 14, 10).scale(1, 1.2, 0.7), skin, 0.205, 0.51, 0.055, undefined, a); }

  // The Pekingese: a long golden coat, a dark flat face, a plume of a tail
  const dog = out.dog = place('dog', -5.35, 3.55, -0.75); dog.scale.setScalar(0.62); kit.mat = kit.soft; const gold = 0xd39a55, pale = 0xf0d3a2, mask = 0x3a2a26, tuft = (x, y, z, r, l, c, rot, p = dog) => add(cone(r, l, 9), c, x, y, z, rot, p);
  add(sphere(0.23).scale(1.45, 0.9, 1), gold, -0.02, 0.27, 0, undefined, dog); add(sphere(0.2).scale(1, 1.05, 1.1), pale, 0.22, 0.29, 0, undefined, dog);
  for (let r = 0; r < 3; r++) for (let i = 0; i < 26; i++) { const a = i / 26 * PI * 2 + r * 0.12, X = cos(a) * (0.33 - r * 0.045), Z = sin(a) * (0.22 - r * 0.03); tuft(X, 0.13 + r * 0.085, Z, 0.052, 0.26, [gold, shade(gold, 1.12), pale, shade(gold, 0.88)][(i + r) % 4], [PI - sin(a) * 0.3, 0, -cos(a) * 0.3]); }
  for (const x of [-0.2, 0.24]) for (const z of [-0.11, 0.11]) add(sphere(0.06, 12, 8).scale(1.3, 0.6, 1), pale, x + 0.03, 0.035, z, undefined, dog);
  const head = out.head = part(0.34, 0.44, 0, dog); add(sphere(0.165).scale(0.95, 0.92, 1.12), gold, 0, 0, 0, undefined, head);
  for (let r = 0; r < 2; r++) for (let i = 0; i < 18; i++) { const a = i / 18 * PI * 2; tuft(-0.05 - r * 0.06, sin(a) * 0.15 - 0.01, cos(a) * 0.175, 0.055, 0.2, [pale, gold, shade(gold, 1.15)][(i + r) % 3], [cos(a) * 1.25 + (sin(a) < 0 ? PI * 0 : 0), 0, sin(a) > 0 ? 0.5 : 2.4], head); }
  add(sphere(0.115).scale(0.55, 0.85, 1.1), mask, 0.115, -0.02, 0, undefined, head); for (const e of [-1, 1]) { add(sphere(0.052, 14, 10).scale(0.8, 0.72, 1), shade(mask, 1.5), 0.165, -0.055, e * 0.04, undefined, head); add(sphere(0.034, 14, 10), 0x1a0f0c, 0.155, 0.032, e * 0.078, undefined, head); add(sphere(0.009, 6, 5), 0xffffff, 0.186, 0.046, e * 0.072, undefined, head); add(sphere(0.022, 8, 6).scale(1, 0.6, 1.3), 0xb8804a, 0.135, 0.088, e * 0.07, undefined, head);
    for (let i = 0; i < 7; i++) tuft(-0.01 + (i - 3) * 0.018, -0.075 - (i % 2) * 0.03, e * (0.17 + (i % 3) * 0.012), 0.04, 0.27, [shade(gold, 0.72), shade(gold, 0.85), mask][i % 3], [PI + e * 0.16, 0, (i - 3) * 0.05], head); }
  add(sphere(0.024, 12, 8).scale(0.8, 0.75, 1.25), 0x120a08, 0.2, -0.015, 0, undefined, head); add(sphere(0.026, 10, 8).scale(0.7, 1.25, 0.8), 0xe8707e, 0.187, -0.108, 0, undefined, head);
  const tail = out.tail = part(-0.26, 0.42, 0, dog); for (let i = 0; i < 16; i++) { const a = i / 15 * 2 - 1; tuft(-0.02 + 0.1 * Math.abs(a), 0.1 - Math.abs(a) * 0.05, a * 0.11, 0.05, 0.33, [pale, gold, shade(gold, 1.2)][i % 3], [a * 0.9, 0, -0.75 + (i % 2) * 0.35], tail); } add(sphere(0.09), pale, 0, 0.02, 0, undefined, tail);
  add(cyl(0.12, 0.145, 0.07, 18), 0x3b7f98, 0.75, 0.035, 0.3, undefined, dog); add(cyl(0.1, 0.1, 0.012, 18), 0x8a5230, 0.75, 0.072, 0.3, undefined, dog); kit.mat = kit.plain;

  out.animate = (t, beat, still) => {
    if (still) return; out.bodies.forEach((b, i) => { const k = i >> 1; b.rotation.z = 0.018 * sin(t * 1.1 + k * 1.7) + beat * 0.07 * sin(t * 5 + k); b.position.y = k > 1 ? Math.max(0, sin(t * 2.6 + k * 2)) * 0.03 + beat * 0.12 * Math.abs(sin(t * 5 + k)) : 0; });
    out.heads.forEach((h, i) => { const k = i >> 1; h.rotation.y = 0.22 * sin(t * 0.55 + k * 1.9); h.rotation.x = 0.05 * sin(t * 0.8 + k); }); out.wave.rotation.z = 0.28 * sin(t * 5) - 0.1;
    tail.rotation.x = 0.35 * sin(t * (6 + beat * 8)); head.rotation.y = 0.35 * sin(t * 0.6); head.rotation.z = 0.05 * sin(t * 6); dog.scale.y = 0.62 * (1 + 0.012 * sin(t * 6));
  };
  return out;
}
