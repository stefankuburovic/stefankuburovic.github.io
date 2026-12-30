// Winter only: Santa has driven his sleigh into the signpost at the crossroads and hides behind the haystack by the house.
import * as T from 'three';
import { sin, cos, PI, box, cyl, ball, cone, shade, rough } from './kit.js';

export function buildSanta(kit, { ROAD_Z }) {
  const { add, part } = kit, red = 0xc8322b, white = 0xfaf7f2, gold = 0xe2ae3c, black = 0x23211f;
  const place = (x, z, turn = 0) => { const g = kit.place(null, x, z, turn); g.userData.season = 'winter'; return g; };
  const up = new T.Vector3(0, 1, 0), rod = (a, b, r, c, p) => { const A = new T.Vector3(...a), d = new T.Vector3(...b).sub(A), g = new T.CapsuleGeometry(r, d.length(), 6, 14).applyQuaternion(new T.Quaternion().setFromUnitVectors(up, d.clone().normalize())); A.addScaledVector(d, 0.5); return add(g, c, ...A.toArray(), undefined, p); };
  const round = (r, c, x, y, z, s = [1, 1, 1], p) => add(new T.SphereGeometry(r, 22, 16).scale(...s), c, x, y, z, undefined, p);
  const gift = (x, y, z, s, c, ribbon, rot, p) => { const g = part(x, y, z, p); g.rotation.set(...rot); add(box(s, s * 0.8, s), c, 0, 0, 0, undefined, g); add(box(s * 1.03, s * 0.83, s * 0.18), ribbon, 0, 0, 0, undefined, g); add(box(s * 0.18, s * 0.83, s * 1.03), ribbon, 0, 0, 0, undefined, g); for (const e of [-1, 1]) add(new T.TorusGeometry(s * 0.15, s * 0.045, 6, 12), ribbon, e * s * 0.14, s * 0.5, 0, [0, 0, e * 0.5], g); };
  const sack = (x, y, z, s, p) => { const g = part(x, y, z, p); g.scale.setScalar(s); add(rough(ball(0.42, 3), 0.05).scale(1, 0.95, 0.9), 0x9a6a3c, 0, 0.36, 0, undefined, g); add(cyl(0.13, 0.2, 0.2, 14), 0x8a5c34, 0, 0.8, 0, undefined, g); add(cone(0.24, 0.2, 12), 0x9a6a3c, 0, 0.94, 0, [PI, 0, 0], g); add(new T.TorusGeometry(0.14, 0.03, 7, 16), gold, 0, 0.8, 0, [PI / 2, 0, 0], g); };

  // The sleigh: its nose in the post, its tail in the air, one runner snapped off
  place(0, ROAD_Z - 2.6); kit.mat = kit.soft;
  const s = part(0.2, 0.02, 0.1); s.rotation.set(0.06, -0.12, 0.2);
  const side = new T.Shape(); side.moveTo(0.1, 0.34); side.bezierCurveTo(-0.12, 0.6, 0, 1, 0.2, 1.02); side.bezierCurveTo(0.42, 0.98, 0.5, 0.74, 0.85, 0.72); side.bezierCurveTo(1.3, 0.7, 1.45, 0.86, 1.62, 1.3); side.bezierCurveTo(1.74, 1.52, 2.06, 1.46, 2.04, 1.24); side.bezierCurveTo(1.98, 0.9, 2, 0.6, 1.86, 0.34); side.lineTo(0.1, 0.34);
  for (const z of [-0.52, 0.42]) { const g = new T.ExtrudeGeometry(side, { depth: 0.1, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2, curveSegments: 14 }); add(g, red, 0, 0, z, undefined, s); }
  const edge = side.getPoints(14).slice(1, -1).filter(p => p.y > 0.4); for (const z of [-0.47, 0.47]) add(new T.TubeGeometry(new T.CatmullRomCurve3(edge.map(p => new T.Vector3(p.x, p.y, z))), 70, 0.045, 8), gold, 0, 0.02, 0, undefined, s);
  add(box(1.7, 0.08, 0.9), shade(red, 0.7), 1, 0.38, 0, undefined, s); add(box(0.1, 0.62, 0.9), shade(red, 0.85), 0.16, 0.66, 0, [0, 0, 0.12], s); add(box(0.12, 0.9, 0.9), shade(red, 0.85), 1.86, 0.84, 0, [0, 0, -0.1], s); add(box(0.55, 0.16, 0.86), 0x5a2f22, 1.52, 0.66, 0, undefined, s); add(box(0.12, 0.62, 0.86), 0x5a2f22, 1.76, 0.98, 0, [0, 0, -0.12], s);
  const runner = p => new T.TubeGeometry(new T.CatmullRomCurve3([[-0.35, 0.42], [-0.42, 0.2], [-0.2, 0.04], [0.3, 0], [1.2, 0], [2.2, 0.02]].map(([x, y]) => new T.Vector3(x, y, 0))), 50, 0.04, 8);
  add(runner(), gold, 0.1, 0.02, -0.42, undefined, s); for (const x of [0.45, 1.55]) { add(cyl(0.03, 0.03, 0.36, 8), gold, x, 0.2, -0.42, undefined, s); add(cyl(0.03, 0.03, 0.2, 8), gold, x, 0.28, 0.42, [0, 0, 0.3], s); }
  add(runner(), gold, 0.9, 0.09, 1.55, [PI / 2 - 0.1, 0, 0.35]); sack(1.15, 0.42, 0, 0.95, s);
  gift(0.75, 0.2, 1.15, 0.42, 0x2f7a4a, gold, [0, 0.5, 0]); gift(2.75, 0.17, 0.95, 0.36, 0x2f6fae, white, [0.5, 0.2, 0]); gift(-0.75, 0.16, 1, 0.32, 0xf0c230, red, [0, -0.4, 0]); gift(2.25, 0.13, 1.5, 0.26, 0xe0607e, white, [0, 0.9, 0.2]);
  // Snow thrown up by the crash, and the tracks that lead to it
  for (const [x, z, r] of [[-0.3, 0.35, 0.34], [0.35, 0.75, 0.28], [-0.55, -0.1, 0.24], [0.1, -0.55, 0.3]]) add(rough(ball(r, 2), 0.1).scale(1.3, 0.6, 1), 0xf4f8fb, x, 0.06, z);
  for (const z of [-0.45, 0.4]) for (let i = 0; i < 7; i++) add(box(0.62, 0.02, 0.09), 0xa9bfd0, 2.7 + i * 0.6, 0.035, z - 0.1 - i * i * 0.035, [0, 0.07 * i, 0]);
  // The reindeer sits in the snow and wonders what happened
  const d = part(-1.75, 0, 0.75), fur = 0x9a6a42, pale = 0xd8b48a; d.rotation.y = -0.5; d.scale.setScalar(1.1);
  round(0.3, fur, 0, 0.36, 0, [0.95, 1, 1.25], d); round(0.24, fur, 0, 0.62, 0.16, [0.9, 1.15, 0.9], d); round(0.17, pale, 0, 0.55, 0.3, [0.85, 1.2, 0.6], d); for (const e of [-1, 1]) { rod([e * 0.13, 0.5, 0.3], [e * 0.15, 0.06, 0.42], 0.05, fur, d); round(0.06, black, e * 0.15, 0.05, 0.44, [1, 0.8, 1.2], d); rod([e * 0.24, 0.16, -0.05], [e * 0.3, 0.08, 0.32], 0.07, fur, d); round(0.065, black, e * 0.31, 0.07, 0.4, [1, 0.8, 1.2], d); } round(0.08, pale, 0, 0.42, -0.4, undefined, d);
  add(new T.TorusGeometry(0.19, 0.035, 8, 22), red, 0, 0.82, 0.2, [PI / 2 - 0.35, 0, 0], d); add(ball(0.045, 2), gold, 0, 0.74, 0.38, undefined, d);
  const h = part(0, 1.04, 0.26, d); round(0.18, fur, 0, 0, 0, [0.92, 1, 1.05], h); round(0.12, pale, 0, -0.06, 0.17, [0.95, 0.8, 1.1], h); round(0.06, 0xe8261f, 0, -0.02, 0.3, undefined, h);
  for (const e of [-1, 1]) { round(0.038, white, e * 0.075, 0.06, 0.15, undefined, h); round(0.02, black, e * 0.07, 0.055, 0.183, undefined, h); round(0.08, fur, e * 0.22, 0.06, -0.02, [1.3, 0.55, 0.6], h); rod([e * 0.08, 0.15, 0], [e * 0.2, 0.42, -0.04], 0.022, 0x6b4a30, h); rod([e * 0.2, 0.42, -0.04], [e * 0.16, 0.6, 0], 0.019, 0x6b4a30, h); rod([e * 0.15, 0.3, -0.02], [e * 0.3, 0.38, 0.04], 0.017, 0x6b4a30, h); rod([e * 0.19, 0.42, -0.04], [e * 0.33, 0.55, -0.02], 0.017, 0x6b4a30, h); }
  // Boot prints set off up the path
  for (let i = 0; i < 9; i++) add(box(0.13, 0.02, 0.26), 0xa9bfd0, -0.7 - i * 0.05 + (i % 2 ? 0.13 : -0.13), 0.09 + i * 0.022, -0.7 - i * 0.42, [0, 0.1, 0]);

  // Santa himself, sitting against the back of the haystack
  const g = place(-10.38, 0.4, PI + 0.25); g.scale.setScalar(1.05);
  round(0.42, red, 0, 0.48, 0, [1, 1.08, 0.9]); add(new T.TorusGeometry(0.36, 0.06, 10, 28), white, 0, 0.2, 0.02, [PI / 2, 0, 0]); add(new T.TorusGeometry(0.4, 0.045, 8, 30).scale(1, 0.9, 1.5), black, 0, 0.47, 0, [PI / 2, 0, 0]); add(box(0.15, 0.13, 0.05), gold, 0, 0.47, 0.4); add(box(0.07, 0.3, 0.05), white, 0, 0.7, 0.34, [-0.45, 0, 0]);
  for (const e of [-1, 1]) { rod([e * 0.18, 0.18, 0.15], [e * 0.24, 0.16, 0.68], 0.12, red, g); round(0.135, white, e * 0.245, 0.16, 0.76, [1, 1, 0.45]); rod([e * 0.25, 0.14, 0.84], [e * 0.26, 0.2, 0.96], 0.11, black, g); round(0.11, black, e * 0.265, 0.28, 0.98, [1, 1.3, 0.8]); }
  rod([0.34, 0.76, 0.05], [0.5, 0.5, 0.26], 0.1, red, g); rod([0.5, 0.5, 0.26], [0.3, 0.42, 0.5], 0.09, red, g); round(0.1, white, 0.29, 0.42, 0.52); round(0.085, black, 0.24, 0.4, 0.6); rod([-0.34, 0.78, 0.05], [-0.55, 0.62, 0.2], 0.1, red, g); rod([-0.55, 0.62, 0.2], [-0.32, 0.72, 0.44], 0.09, red, g); round(0.1, white, -0.31, 0.73, 0.45); round(0.085, black, -0.25, 0.77, 0.5);
  add(cyl(0.085, 0.075, 0.17, 18), 0x2f7a4a, -0.2, 0.86, 0.53); add(cyl(0.07, 0.07, 0.012, 18), 0x5a3220, -0.2, 0.945, 0.53); add(new T.TorusGeometry(0.05, 0.014, 8, 14), 0x2f7a4a, -0.29, 0.86, 0.55);
  const H = part(0.03, 1.08, 0.05, g); H.rotation.z = -0.14; const skin = 0xf3c3a2; round(0.25, skin, 0, 0, 0, [0.95, 1, 0.95], H); round(0.05, 0xe89a80, 0, -0.01, 0.25, [1.1, 0.9, 1], H);
  for (const e of [-1, 1]) { round(0.026, black, e * 0.09, 0.05, 0.222, undefined, H); round(0.008, 0xffffff, e * 0.09 + 0.008, 0.06, 0.246, undefined, H); round(0.05, 0xf0a088, e * 0.15, -0.03, 0.175, [1, 0.8, 0.5], H); rod([e * 0.05, 0.115, 0.225], [e * 0.13, 0.12, 0.2], 0.018, white, H); round(0.075, white, e * 0.065, -0.075, 0.225, [1.25, 0.6, 0.7], H); }
  for (let r = 0; r < 4; r++) for (let i = 0; i < 9 - r * 2; i++) { const n = 9 - r * 2, a = n > 1 ? (i / (n - 1) - 0.5) * (2.7 - r * 0.45) : 0; round(0.085 - r * 0.006, r % 2 ? shade(white, 0.96) : white, sin(a) * (0.23 - r * 0.02), -0.1 - r * 0.075, cos(a) * (0.2 + r * 0.008), [1, 1.25, 0.9], H); }
  add(new T.TorusGeometry(0.225, 0.055, 10, 26), white, 0, 0.13, -0.01, [PI / 2 + 0.12, 0, 0], H); add(cone(0.225, 0.36, 20), red, 0.02, 0.31, -0.02, [0, 0, -0.12], H); rod([0.05, 0.45, -0.02], [0.24, 0.48, -0.04], 0.07, red, H); rod([0.24, 0.48, -0.04], [0.37, 0.36, -0.04], 0.05, red, H); round(0.085, white, 0.41, 0.29, -0.04, undefined, H);
  const dizzy = part(0, 0.66, 0, H); for (let i = 0; i < 4; i++) { const a = i * PI / 2; add(ball(0.045, 0), new T.MeshBasicMaterial({ color: 0xffc93c }), cos(a) * 0.3, 0, sin(a) * 0.3, undefined, dizzy); }
  sack(-0.95, 0, 0.15, 0.95, g); gift(-0.6, 0.12, 0.8, 0.26, 0x2f6fae, gold, [0, 0.4, 0], g); kit.mat = kit.plain;
  // Not drawn: a target big enough for a finger
  const hit = kit.live(add(box(1.7, 1.8, 1.5), new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false }), 0, 0.85, 0.35, undefined, g)); hit.castShadow = hit.receiveShadow = false; hit.userData.flat = true;
  const facing = new T.Vector3(0, 0, 1).applyAxisAngle(up, g.rotation.y), to = new T.Vector3();
  /** True when the ray meets Santa from the side he can be seen from. Branches and beehives in front of him do not count. */
  const met = (ray, eye) => g.visible && to.copy(eye).sub(g.position).length() < 24 && to.setY(0).normalize().dot(facing) > 0.1 && ray.intersectObject(hit).length > 0;
  return { hit, met, animate(t, still) { if (still) return; dizzy.rotation.y = t * 1.6; H.rotation.y = 0.25 * sin(t * 0.7); h.rotation.y = 0.5 * sin(t * 0.6); h.rotation.z = 0.12 * sin(t * 0.9); } };
}
