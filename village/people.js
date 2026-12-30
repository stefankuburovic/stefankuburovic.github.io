// The family in front of the house, and the Pekingese. Smooth shading, so faces read as faces.
import * as T from 'three';
import { sin, cos, PI, box, cyl, ball, cone, ringGeo, shade, rough } from './kit.js';

const sphere = (r, a = 24, b = 18) => new T.SphereGeometry(r, a, b);
/** A capsule between two points. */
const limb = (a, b, r, r2 = r) => { const A = new T.Vector3(...a), B = new T.Vector3(...b), l = A.distanceTo(B), n = r < 0.016 ? 7 : 14, g = new T.CylinderGeometry(r2, r, l, n, 1, true); const merged = [g, sphere(r, n, n > 7 ? 10 : 5).translate(0, -l / 2, 0), sphere(r2, n, n > 7 ? 10 : 5).translate(0, l / 2, 0)]; const m = new T.Matrix4().compose(A.clone().add(B).multiplyScalar(0.5), new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), B.clone().sub(A).normalize()), new T.Vector3(1, 1, 1)); return merged.map(x => x.applyMatrix4(m)); };
const lathe = pts => new T.LatheGeometry(pts.map(([r, y]) => new T.Vector2(r, y)), 26);

export function buildPeople(kit) {
  const { add, place, part } = kit, out = { bodies: [], heads: [] }, skin = 0xf3c3a2;
  const put = (list, c, p) => list.forEach(g => add(g, c, 0, 0, 0, undefined, p));

  /** Distance from the middle of the head to the skin, in the direction (azimuth a, elevation e). The jaw is a second ellipsoid. */
  const HEAD = [0.215, 0.224, 0.206], hit = (d, c, r) => { let A = 0, B = 0, C = -1; for (let i = 0; i < 3; i++) { A += (d[i] / r[i]) ** 2; B += d[i] * c[i] / r[i] ** 2; C += (c[i] / r[i]) ** 2; } const D = B * B - A * C; return D < 0 ? 0 : (B + Math.sqrt(D)) / A; };
  const skinAt = (a, e, jaw) => { const d = [sin(a) * cos(e), sin(e), cos(a) * cos(e)]; return [d, Math.max(hit(d, [0, 0, 0], HEAD), hit(d, [0, -0.12, 0.05], [0.144 * jaw, 0.084, 0.108]))]; };
  const ease = (x, a, b) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  /** A sheet that lies on the head: hair, beard, brows, lips. from/to: elevation of the upper and lower edge; lift: how far it stands off the skin. */
  function sheet(a0, a1, from, to, lift, nu = 20, nv = 5, jaw = 1, fold = 0.02) {
    const p = [], ix = [], n = nv + 1 + (fold ? 2 : 0);
    for (let v = 0; v < n; v++) for (let u = 0; u <= nu; u++) { const w = fold ? Math.min(nv, Math.max(0, v - 1)) / nv : v / nv, a = a0 + (a1 - a0) * u / nu, s = u / nu, e = from(a, s) + (to(a, s) - from(a, s)) * w, [d, r] = skinAt(a, e, jaw), l = fold && (v === 0 || v === n - 1) ? -fold : lift(a, w, s); p.push(...d.map(k => k * (r + l))); }
    for (let v = 0; v < n - 1; v++) for (let u = 0; u < nu; u++) { const i = v * (nu + 1) + u, j = i + nu + 1; ix.push(i, j, i + 1, i + 1, j, j + 1); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(p.length / 3 * 2), 2)); g.setIndex(ix); g.computeVertexNormals(); return g;
  }
  const k = v => () => v, abs = Math.abs;

  const STYLES = {
    // edge: how low the hair comes at azimuth a (0 is the face, PI the back); lift: how thick it is
    short: { edge: a => 0.66 - 0.62 * ease(abs(a), 0.62, 1.15) - 0.12 * ease(abs(a), 1.2, 1.4) - 0.5 * ease(abs(a), 1.7, 2.2), lift: (a, w) => 0.016 + 0.026 * ease(cos(a), -0.2, 0.9) * (1 - w * 0.35) + 0.004 * sin(a * 17 + w * 5) * ease(w, 0.1, 0.5) },
    back: { edge: a => 0.86 + 0.05 * cos(a * 3) - 0.62 * ease(abs(a), 0.5, 1.2) - 0.16 * ease(abs(a), 1.2, 1.45) - 0.5 * ease(abs(a), 1.7, 2.2), lift: (a, w) => 0.017 + 0.0035 * sin(a * 20) * ease(w, 0.15, 0.6) },
    bowl: { edge: a => 0.27 + 0.025 * sin(a * 19) - 0.72 * ease(abs(a), 0.72, 1.2) - 0.15 * ease(abs(a), 1.8, 2.4), lift: (a, w) => 0.026 + 0.022 * ease(w, 0.1, 0.8) + 0.005 * sin(a * 23 + sin(a * 5) * 2) * ease(w, 0.1, 0.5) },
  };

  /** One person about 1.55 high before scaling. arms: [hand, elbow?] per side, left first. */
  function person({ x, z, turn = 0, s = 1, top, low, hair, style, dress, arms, wide = 1, jaw = 1, brow = 0.05, eye = 1, stripes, sweater, hoodie, glasses, beard, mouth, blush = 0xf2ad95, bracelet, hat, scarf, lean = 0, face = [1, 1, 1] }) {
    const g = place('family', x, z, turn); g.scale.setScalar(s); kit.mat = kit.soft; const b = part(0, 0, 0, g); out.bodies.push(b);
    for (const e of [-1, 1]) { // legs and shoes
      put(limb([e * 0.095, 0.1, 0], [e * 0.085, 0.62, 0], 0.062, 0.085), dress ? 0x4a3a52 : low, b); if (!dress) add(cyl(0.07, 0.072, 0.05, 16), shade(low, 1.35), e * 0.095, 0.13, 0, undefined, b);
      add(sphere(0.085).scale(0.95, 0.72, 1.55), sweater ? 0x3a2a22 : dress ? 0x5a3524 : 0xd8d2c6, e * 0.1, 0.055, 0.045, undefined, b); add(sphere(0.085, 20, 10).scale(1.02, 0.3, 1.62), 0xf4ead8, e * 0.1, 0.022, 0.045, undefined, b); for (let i = 0; i < 3; i++) add(box(0.06, 0.008, 0.012), sweater ? 0xb89a70 : 0xffffff, e * 0.1, 0.112 - i * 0.012, 0.075 + i * 0.03, [0.4, 0, 0], b);
    }
    if (dress) { add(lathe([[0.3, 0.36], [0.295, 0.4], [0.235, 0.62], [0.17, 0.84], [0.175, 1], [0.15, 1.1], [0.07, 1.16]]), top, 0, 0, 0, undefined, b); add(lathe([[0.3, 0.355], [0.312, 0.385], [0.295, 0.42]]), shade(top, 1.35), 0, 0, 0, undefined, b); add(cyl(0.178, 0.185, 0.05, 24), shade(top, 0.6), 0, 0.83, 0, undefined, b); for (let i = 0; i < 10; i++) add(sphere(0.018, 8, 6), 0xffe9c8, cos(i * 0.63) * (i % 2 ? 0.262 : 0.225), i % 2 ? 0.53 : 0.66, sin(i * 0.63) * (i % 2 ? 0.262 : 0.225), undefined, b); }
    else { const across = 1.08 * wide; add(lathe([[0.13, 0.55], [0.175, 0.57], [0.188, 0.68], [0.194, 0.82], [0.2, 1], [0.168, 1.1], [0.07, 1.16]]).scale(across, 1, 0.86), top, 0, 0, 0, undefined, b); add(lathe([[0.178, 0.55], [0.196, 0.575], [0.193, 0.63]]).scale(across, 1, 0.87), shade(top, stripes ? 0.96 : 0.78), 0, 0, 0, undefined, b);
      if (stripes) for (let i = 0; i < 6; i++) for (const o of [0, 0.026]) add(ringGeo(0.193 + (i > 3 ? 0.002 : 0), 0.0065, 30).rotateX(PI / 2).scale(across, 1.3, 0.87), stripes[i % 2], 0, 0.665 + i * 0.066 + o, 0, undefined, b);
      if (sweater) { add(cyl(0.088, 0.112, 0.085, 22), shade(top, 0.9), 0, 1.165, 0.004, undefined, b); add(cyl(0.075, 0.078, 0.09, 20), 0x17191c, 0, 1.167, 0.012, undefined, b); add(box(0.014, 0.2, 0.012), 0xb9c0c6, 0, 1.055, 0.166, [-0.3, 0, 0], b); add(box(0.018, 0.035, 0.012), 0xe0e4e8, 0, 0.955, 0.186, undefined, b); }
      if (hoodie) { add(new T.TorusGeometry(0.115, 0.045, 12, 26).rotateX(PI / 2).scale(1.1, 0.9, 1), shade(top, 0.88), 0, 1.13, -0.03, [0.2, 0, 0], b); add(box(0.19, 0.11, 0.03), shade(top, 0.86), 0, 0.73, 0.165, undefined, b); for (const e of [-1, 1]) { put(limb([e * 0.045, 1.09, 0.13], [e * 0.05, 0.96, 0.178], 0.007), 0xffffff, b); } }
    }
    if (dress) for (const e of [-1, 1]) add(sphere(0.055, 12, 8).scale(1.3, 0.5, 0.9), shade(top, 1.35), e * 0.06, 1.13, 0.055, [0.4, 0, e * -0.5], b);
    if (stripes) add(ringGeo(0.082, 0.014, 22).rotateX(PI / 2), stripes[0], 0, 1.145, 0.004, undefined, b);
    put(limb([0, 1.1, 0], [0, 1.24, 0], 0.055 * jaw), shade(skin, 0.94), b);
    arms.forEach(([hand, elbow], i) => { const e = i ? 1 : -1, S = [e * 0.168 * wide, 1.025, 0], E = elbow ?? [(S[0] + hand[0]) / 2 + e * 0.07, (S[1] + hand[1]) / 2 - 0.03, hand[2] / 2 - 0.03], r = wide > 1 ? 1.12 : 1;
      put(limb(S, E, 0.064 * r, 0.054 * r), top, b); put(limb(E, hand, 0.054 * r, 0.043 * r), top, b);
      const H = new T.Vector3(...hand), d = H.clone().sub(new T.Vector3(...E)).normalize(), q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d), at = (along) => H.clone().addScaledVector(d, along), ring = (rad, tube, along, c) => { const p = at(along); add(ringGeo(rad, tube, 18).rotateX(PI / 2).applyQuaternion(q), c, p.x, p.y, p.z, undefined, b); };
      if (stripes) for (const t of [0.28, 0.5, 0.72]) for (const o of [0, 0.07]) { const u = new T.Vector3(...S).lerp(new T.Vector3(...E), t + o), Q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(...E).sub(new T.Vector3(...S)).normalize()); add(ringGeo(0.062 - t * 0.008, 0.006, 18).rotateX(PI / 2).applyQuaternion(Q), stripes[t === 0.5 ? 1 : 0], u.x, u.y, u.z, undefined, b); }
      ring(0.042, 0.011, -0.012, stripes ? stripes[0] : shade(top, 0.78)); if (bracelet && i) { ring(0.037, 0.008, 0.012, bracelet); ring(0.036, 0.007, 0.028, shade(bracelet, 0.8)); }
      palm(H, d, e, b, bracelet && i ? 0.02 : 0); });

    const h = part(0, 1.43, 0, b); h.rotation.z = lean; h.scale.set(...face); out.heads.push(h); // head
    const on = (a, e, l = 0) => { const [d, r] = skinAt(a, e, jaw); return d.map(v => v * (r + l)); }, dark = shade(skin, 0.9);
    add(sphere(1, 40, 28).scale(...HEAD), skin, 0, 0, 0, undefined, h); add(sphere(1, 32, 22).scale(0.144 * jaw, 0.084, 0.108), skin, 0, -0.12, 0.05, undefined, h);
    const L = beard ? 0.036 : 0, lipTop = (a, s) => mouth.y + mouth.curl * (2 * s - 1) ** 2, lipLow = open => (a, s) => mouth.y + mouth.curl * (2 * s - 1) ** 2 - open * Math.sqrt(Math.max(0, 1 - (2 * s - 1) ** 2));
    for (const e of [-1, 1]) {
      add(sphere(0.047, 14, 12).scale(0.5, 1.05, 0.8), dark, e * 0.214, -0.008, -0.005, [0, e * 0.25, 0], h); add(sphere(0.028, 12, 10).scale(0.4, 1, 0.75), shade(skin, 0.78), e * 0.228, -0.004, 0.008, [0, e * 0.25, 0], h); // ears
      add(sphere(0.036, 18, 14).scale(1, 1.08 * eye, 0.5), 0xfffdf8, e * 0.079, 0.018, 0.184, [0, e * 0.36, 0], h); add(sphere(0.0225, 16, 12).scale(1, 1, 0.5), 0x5a3520, e * 0.0765, 0.016, 0.1965, [0, e * 0.3, 0], h); add(sphere(0.0125, 12, 10).scale(1, 1, 0.5), 0x140b08, e * 0.076, 0.016, 0.204, [0, e * 0.3, 0], h); add(sphere(0.0055, 8, 6), 0xffffff, e * 0.076 + 0.008, 0.026, 0.209, undefined, h);
      add(new T.SphereGeometry(0.0385, 18, 7, 0, PI * 2, 0, PI * (beard ? 0.36 : 0.31)).scale(1, 1.08 * eye, 0.58), shade(skin, 0.95), e * 0.079, 0.018, 0.184, [0.42, e * 0.36, 0], h);
      const inner = 0.17, outer = 0.62, arch = (a, s) => { const q = e > 0 ? s : 1 - s; return 0.355 + 0.05 * sin(q * 2.4) - q * 0.03; }; // brows and lids
      const [a0, a1] = e > 0 ? [inner, outer] : [-outer, -inner]; add(sheet(a0, a1, (a, s) => arch(a, s) + brow * 0.6 * (1 - 0.55 * (e > 0 ? s : 1 - s)), (a, s) => arch(a, s) - brow * 0.6 * (1 - 0.7 * (e > 0 ? s : 1 - s)), k(brow > 0.06 ? 0.011 : 0.007), 12, 3, jaw), shade(hair, beard ? 0.9 : 0.8), 0, 0, 0, undefined, h);
      add(new T.TorusGeometry(0.0375, dress ? 0.0062 : 0.0045, 6, 16, PI * 0.8).scale(1, 0.62 * eye, 1), 0x2a1812, e * 0.081, 0.022, 0.2, [0.05, e * 0.36, PI * 0.1], h);
      add(sphere(0.036, 14, 10).scale(1.1, 0.75, 0.3), blush, ...on(e * 0.66, beard ? -0.14 : -0.3, -0.004), [0.2, e * 0.66, 0], h);
      if (glasses) { const { c, sx = 1, sy = 1, r = 0.055, t = 0.0065 } = glasses, G = new T.TorusGeometry(r, t, 8, 30).scale(sx, sy, 1); add(G, c, e * 0.0805, 0.014, 0.221, [0, e * 0.24, 0], h); put(limb([e * (0.079 + r * sx), 0.03, 0.208], [e * 0.222, 0.026, 0.02], t * 0.9), c, h); add(sphere(0.011, 8, 6), shade(c, 1.4), e * (0.079 + r * sx), 0.03, 0.208, undefined, h); }
    }
    if (glasses) put(limb([-0.026, 0.022, 0.23], [0.026, 0.022, 0.23], 0.0062), glasses.c, h);
    put(limb([0, 0.03, 0.2], [0, -0.018, 0.219], 0.012, 0.02 * jaw), shade(skin, 0.97), h); for (const e of [-1, 1]) add(sphere(0.014 * jaw, 10, 8), shade(skin, 0.93), e * 0.017 * jaw, -0.027, 0.207, undefined, h);
    if (beard) { // moustache, cheeks and a full chin
      const upper = a => -0.2 + 0.34 * ease(abs(a), 0.42, 1.3), noise = (a, w) => 0.003 * sin(a * 31 + w * 9) + 0.003 * sin(a * 13 - w * 23);
      add(sheet(-1.5, 1.5, upper, a => -1.2 + 0.5 * ease(abs(a), 0.7, 1.5), (a, w) => 0.017 + 0.03 * ease(w, 0.3, 0.8) * ease(cos(a), 0.1, 0.9) + noise(a, w), 60, 12, jaw), shade(beard, 0.92), 0, 0, 0, undefined, h);
      for (const e of [-1, 1]) for (const [y, l] of [[-0.245, 0.02], [-0.275, 0.024]]) put(limb(on(e * 0.03, y, l), on(e * 0.36, y - 0.1, l - 0.004), 0.017, 0.009), beard, h);
    }
    { const { w, open, tongue, lip = 0xb4574c } = mouth, A = w, base = L + 0.0015; // mouth
      if (open) { add(sheet(-A - 0.03, A + 0.03, (a, s) => lipTop(a, s) + 0.035, (a, s) => lipLow(open + 0.045)(a, s), k(base + 0.002), 22, 6, jaw, 0.02), lip, 0, 0, 0, undefined, h); add(sheet(-A, A, lipTop, lipLow(open), k(base + 0.0045), 22, 6, jaw, 0), 0x5a1f1c, 0, 0, 0, undefined, h);
        add(sheet(-A * 0.93, A * 0.93, (a, s) => lipTop(a, s) - 0.012, (a, s) => mouth.y + mouth.curl * (2 * s - 1) ** 2 - 0.012 - open * (tongue ? 0.36 : 0.72) * Math.sqrt(Math.max(0, 1 - (2 * s - 1) ** 2)), k(base + 0.0075), 20, 3, jaw, 0), 0xfffcf4, 0, 0, 0, undefined, h);
        if (tongue) add(sphere(0.026, 14, 10).scale(1.2, 0.6, 0.35), 0xe57878, ...on(0, mouth.y - open * 0.76, base + 0.001), [0.35, 0, 0], h); }
      else put(limb(on(-A, mouth.y + mouth.curl, 0.001), on(-A * 0.4, mouth.y, 0.003), 0.0065).concat(limb(on(-A * 0.4, mouth.y, 0.003), on(A * 0.4, mouth.y, 0.003), 0.0075), limb(on(A * 0.4, mouth.y, 0.003), on(A, mouth.y + mouth.curl, 0.001), 0.0065)), lip, h); }

    const cut = STYLES[style]; add(sheet(-PI, PI, k(PI / 2), cut.edge, cut.lift, 88, 10), hair, 0, 0, 0, undefined, h);
    const lock = (a, from, to, wd, l, c) => add(sheet(a - wd, a + wd, k(from), k(to), (q, w, s) => l * (0.55 + 0.45 * sin(s * PI)) * (0.8 + 0.2 * w), 6, 7, 1, 0.012), c, 0, 0, 0, undefined, h);
    if (style === 'short') for (let i = 0; i < 15; i++) { const a = -0.84 + i * 0.12, m = i % 3; lock(a, 1.42 - m * 0.12, cut.edge(a) + 0.02 + m * 0.045, 0.075, 0.056 + m * 0.007, shade(hair, [0.92, 1.2, 1.05][m])); }
    if (style === 'back') { add(sphere(0.092, 20, 16).scale(1, 0.95, 0.85), hair, 0, 0.215, -0.15, undefined, h); for (let i = 0; i < 3; i++) add(new T.TorusGeometry(0.07 - i * 0.018, 0.022, 8, 22), shade(hair, 1.12 - i * 0.08), 0, 0.225 + i * 0.024, -0.165 - i * 0.014, [PI / 2 - 0.45, 0, i], h); add(ringGeo(0.06, 0.014, 18), 0xb5523a, 0, 0.17, -0.135, [PI / 2 - 0.5, 0, 0], h); for (let i = 0; i < 9; i++) lock(-0.8 + i * 0.2, PI / 2 - 0.1, cut.edge(-0.8 + i * 0.2) + 0.03, 0.05, 0.023, shade(hair, 0.9 + (i % 3) * 0.13)); for (const e of [-1, 1]) put(limb(on(e * 1.32, 0.22, 0.012), on(e * 1.36, -0.2, 0.01), 0.006, 0.003), hair, h); }
    if (style === 'bowl') for (let i = 0; i < 17; i++) { const a = -1.5 + i * 0.1875; lock(a, 1.35, cut.edge(a) - 0.015 - (i % 3) * 0.03, 0.075, 0.056, [shade(hair, 1.18), shade(hair, 0.9), hair, shade(hair, 1.32)][i % 4]); }

    // winter clothes, only in winter; the hats sit back, so the hair still shows
    const w = kit.place('family', x, z, turn); w.userData.season = 'winter'; w.scale.setScalar(s); kit.mat = kit.soft; const wb = part(0, 0, 0, w), wh = part(0, 1.43, 0, wb); out.bodies.push(wb); out.heads.push(wh); wh.rotation.z = lean; wh.scale.set(...face);
    if (hat) { const brim = a => -0.02 + 0.66 * ease(cos(a), 0, 1); add(sheet(-PI, PI, k(PI / 2), brim, (a, v) => 0.066 + 0.005 * sin(a * 18), 72, 7), hat, 0, 0, 0, undefined, wh); add(sheet(-PI, PI, a => brim(a) + 0.17, a => brim(a) - 0.05, a => 0.076 + 0.005 * sin(a * 18), 72, 3), shade(hat, 0.8), 0, 0, 0, undefined, wh); add(rough(ball(0.065, 2), 0.2), 0xffffff, 0, 0.325, -0.02, undefined, wh); }
    if (dress) { add(new T.TorusGeometry(0.247, 0.013, 8, 30, PI), 0xfffaf0, 0, 0.0, -0.01, undefined, wh); for (const e of [-1, 1]) { add(rough(ball(0.064, 2).scale(0.6, 1, 1), 0.12), 0xfffaf0, e * 0.25, -0.005, -0.01, undefined, wh); } }
    add(new T.TorusGeometry(0.112, 0.043, 10, 28).rotateX(PI / 2), scarf, 0, 1.155, 0.008, undefined, wb); add(new T.TorusGeometry(0.105, 0.032, 10, 28).rotateX(PI / 2), shade(scarf, 0.85), 0, 1.195, 0.008, [0.08, 0, 0.05], wb); if (!stripes) { add(box(0.085, 0.27, 0.035), scarf, 0.09, 1.02, 0.19, [-0.12, 0, 0.1], wb); for (let i = 0; i < 4; i++) add(box(0.012, 0.05, 0.02), shade(scarf, 0.8), 0.072 + i * 0.022, 0.87, 0.208, undefined, wb); }
    return g;
  }
  /** A hand that continues the forearm: palm, four fingers, thumb. */
  function palm(H, d, e, parent, start = 0) {
    const side = new T.Vector3().crossVectors(d, new T.Vector3(0, 0, 1)); if (side.lengthSq() < 0.05) side.set(1, 0, 0); side.normalize(); const at = (al, sd) => H.clone().addScaledVector(d, al + start).addScaledVector(side, sd).toArray();
    put(limb(at(0.012, -0.011), at(0.042, -0.012), 0.026, 0.024).concat(limb(at(0.012, 0.011), at(0.042, 0.012), 0.026, 0.024)), skin, parent); for (let i = 0; i < 4; i++) put(limb(at(0.05, -0.028 + i * 0.0187), at(0.088 + (i % 3 ? 0.012 : 0), -0.03 + i * 0.02), 0.0115, 0.0095), shade(skin, 0.98), parent); put(limb(at(0.02, e * -0.026), at(0.058, e * -0.05), 0.013, 0.01), skin, parent);
  }

  // After a photo of the family: he has the beard and the guitar, she has the glasses and her hair up, one boy hides a grin behind his hands, the other laughs and waves
  person({ x: -8.45, z: 2.6, turn: 0.2, s: 1.04, face: [0.95, 1.04, 1], top: 0x4a5866, low: 0x33405a, hair: 0x2c1d17, style: 'short', sweater: true, wide: 1.14, jaw: 1.1, brow: 0.095, eye: 0.86, beard: 0x2a1b16, mouth: { y: -0.375, w: 0.25, curl: 0.055, open: 0.16, lip: 0xc08070 }, blush: 0xeaa588, arms: [[[-0.2, 0.74, 0.21]], [[0.34, 0.98, 0.2]]], scarf: 0xc9402f, lean: 0.04 }); const his = out.bodies[0];
  const gt = part(-0.06, 0.8, 0.235, his); gt.rotation.set(-0.08, 0.1, -1.12); gt.scale.setScalar(0.88); for (const [r, y, d, c, z] of [[0.17, 0, 0.09, 0xc97a35, 0], [0.13, 0.2, 0.09, 0xc97a35, 0], [0.155, 0, 0.01, 0xeeb060, 0.046], [0.117, 0.2, 0.01, 0xeeb060, 0.046], [0.045, 0.13, 0.012, 0x2a130c, 0.05]]) add(cyl(r, r, d, 26), c, 0, y, z, [PI / 2, 0, 0], gt); add(box(0.042, 0.46, 0.03), 0x4a2a1a, 0, 0.52, 0.045, undefined, gt); add(box(0.07, 0.13, 0.03), 0x33180f, 0, 0.8, 0.04, undefined, gt); add(box(0.1, 0.025, 0.02), 0x33180f, 0, -0.06, 0.055, undefined, gt); for (let i = 0; i < 4; i++) add(box(0.004, 0.86, 0.004), 0xf4f0e0, -0.012 + i * 0.008, 0.37, 0.064, undefined, gt); for (const e of [-1, 1]) for (let i = 0; i < 3; i++) add(sphere(0.012, 6, 5), 0xe8e0d0, e * 0.045, 0.76 + i * 0.035, 0.04, undefined, gt);
  person({ x: -7.62, z: 2.45, turn: 0.02, s: 0.98, face: [0.9, 1.05, 0.97], top: 0xa8432f, low: 0, hair: 0x3a241b, style: 'back', dress: true, jaw: 0.96, brow: 0.05, eye: 0.95, glasses: { c: 0x2b1c18, sx: 1.12, sy: 0.92, r: 0.056, t: 0.0075 }, mouth: { y: -0.36, w: 0.3, curl: 0.07, open: 0.16, lip: 0xc9696a }, arms: [[[-0.25, 0.66, 0.08]], [[0.4, 0.86, 0.33], [0.36, 0.82, 0.08]]], scarf: 0xfffaf0, lean: -0.05 });
  person({ x: -7.08, z: 2.92, turn: -0.08, s: 0.74, top: 0xfaf7f0, low: 0x3f5a86, hair: 0x4a3022, style: 'short', stripes: [0x26345c, 0xf0913a], jaw: 0.95, brow: 0.05, eye: 1.08, glasses: { c: 0x24406e, r: 0.059, t: 0.0085 }, mouth: { y: -0.36, w: 0.2, curl: 0.06, open: 0 }, bracelet: 0xd0212f, arms: [[[-0.062, 1.2, 0.245], [-0.24, 0.9, 0.17]], [[0.062, 1.2, 0.245], [0.24, 0.9, 0.17]]], hat: 0x2f6aa8, scarf: 0x2f6aa8, lean: 0.06 });
  person({ x: -6.52, z: 3, turn: -0.2, s: 0.6, top: 0x3f9c8a, low: 0x4a4f6a, hair: 0xb98a55, style: 'bowl', hoodie: true, jaw: 0.98, brow: 0.035, eye: 1.12, mouth: { y: -0.33, w: 0.24, curl: 0.06, open: 0.26, lip: 0xd98577, tongue: true }, arms: [[[-0.24, 0.68, 0.08]]], hat: 0xe0483a, scarf: 0xe0483a, lean: -0.08 });
  { const b = out.bodies[6], a = out.wave = part(0.17, 1.05, 0, b), c = 0x3f9c8a; put(limb([0, 0, 0], [0.17, 0.2, 0.02], 0.062, 0.053), c, a); put(limb([0.17, 0.2, 0.02], [0.2, 0.45, 0.05], 0.053, 0.043), c, a); add(ringGeo(0.042, 0.011, 18).rotateX(PI / 2), shade(c, 0.78), 0.2, 0.44, 0.05, undefined, a); palm(new T.Vector3(0.2, 0.45, 0.05), new T.Vector3(0.03, 1, 0.08).normalize(), 1, a); }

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
    out.heads.forEach((h, i) => { const k = i >> 1; h.rotation.y = (k === 2 ? 0.05 : 0.22) * sin(t * 0.55 + k * 1.9); h.rotation.x = (k === 2 ? 0.02 : 0.05) * sin(t * 0.8 + k); }); out.wave.rotation.z = 0.28 * sin(t * 5) - 0.1;
    tail.rotation.x = 0.35 * sin(t * (6 + beat * 8)); head.rotation.y = 0.35 * sin(t * 0.6); head.rotation.z = 0.05 * sin(t * 6); dog.scale.y = 0.62 * (1 + 0.012 * sin(t * 6));
  };
  return out;
}
