// Modelling helpers: primitives, houses, trees, text boards, and merging of everything that never moves.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const { sin, cos, exp, PI, max, min, abs } = Math;
export const smooth = (a, b, x) => { const t = max(0, min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const hill = (x, z, cx, cz, h, r) => h * exp(-((x - cx) ** 2 + (z - cz) ** 2) / (r * r));
/** The two roads form a ring around the village. Along them x is the way travelled and z the distance outwards; bend() gives the place on the map and the turn. */
export const MID = -12, TURN = 37.5, RING = 19, LAP = TURN * 2 * PI;
export const bend = (x, z) => { const a = x / TURN, r = z - MID; return [r * sin(a), MID + r * cos(a), a]; };
export const unbend = (x, z) => [Math.atan2(x, z - MID) * TURN, Math.hypot(x, z - MID) + MID];
/** Height of the land: the village plateau, the slope down, then the plain with the ring. */
const base = (x, z) => { const f = Math.hypot(x, z - MID) + MID; return (hill(x, z, 8.5, -11, 4.2, 5.5) + hill(x, z, -11, -14, 3, 6) + hill(x, z, 15, -29, 3.4, 7) + hill(x, z, -20, -24, 2.6, 6)) * (1 - smooth(14, 20, f)) + 0.12 * sin(x * 0.9) * cos(z * 0.8) * (1 - smooth(20, 25, f)) - 7 * smooth(11, 24, f); };
/** Level spots cut into the land for the clinic, the contact steps and the lake. */
export const LAKE = [-2, -34, 7];
const pads = [[19.5, -1, 6.8], [-21, -1.5, 6], LAKE];
export const ground = (x, z) => { let y = base(x, z); for (const [a, b, r] of pads) { const k = 1 - smooth(r, r + 4, Math.hypot(x - a, z - b)); if (k) y += (0 - y) * k; } return y; };

let seed = 7; export const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
export const shade = (c, k) => new T.Color(c).multiplyScalar(k).getHex();
export const box = (w, h, d) => new T.BoxGeometry(w, h, d), cyl = (a, b, h, n = 10) => new T.CylinderGeometry(a, b, h, n);
export const ball = (r, d = 1) => new T.IcosahedronGeometry(r, d), cone = (r, h, n = 7) => new T.ConeGeometry(r, h, n), ringGeo = (r, t, n = 24) => new T.TorusGeometry(r, t, 6, n);
export const rough = (geo, k) => { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), s = 1 + k * sin(x * 7.1 + y * 5.3) * cos(z * 6.7 + y * 3.1); p.setXYZ(i, x * s, y * s, z * s); } return geo; };
const extrude = (shape, d) => { const g = new T.ExtrudeGeometry(shape, { depth: d, bevelEnabled: false, curveSegments: 8 }); g.translate(0, 0, -d / 2); return g; };
export const gable = (w, h, d) => extrude(new T.Shape([new T.Vector2(-w / 2, 0), new T.Vector2(w / 2, 0), new T.Vector2(0, h)]), d);
export const arch = (w, h, d) => { const s = new T.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h - w / 2); s.absarc(0, h - w / 2, w / 2, 0, PI); s.lineTo(-w / 2, 0); return extrude(s, d); };

export const NOISE = `float h3(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
  float grain(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y), mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }\n`;
/** Shadows of drifting clouds, in world space. */
const CLOUDS = `uniform float uTime, uCloud; float clouded(vec2 p){ return 1. - uCloud * smoothstep(.48, .7, grain(vec3(p * .05 + vec2(uTime * .012, uTime * .005), 0.)) * .75 + .25 * grain(vec3(p * .16 + vec2(uTime * .012, 0.), 4.))); }\n`;
/** Darkens what sits low or faces down, so things look planted even without ambient occlusion. */
const settle = (geo, floor, reach, tone = 1) => { const p = geo.attributes.position, n = geo.attributes.normal, c = geo.attributes.color; for (let i = 0; i < p.count; i++) { const k = tone * (0.6 + 0.4 * smooth(-0.05, reach, p.getY(i) - floor)) * (n.getY(i) < -0.5 ? 0.68 : 1); c.setXYZ(i, c.getX(i) * k, c.getY(i) * k, c.getZ(i) * k); } return geo; };

export function createKit(scene, rich = false) {
  const kit = { group: scene, uniforms: { snow: { value: 0 }, rim: { value: new T.Color() }, time: { value: 0 }, cloud: { value: 0.3 } } };
  /** Vertex-coloured material that can take snow on what faces up, and a seasonal tint for leaves. */
  const material = (snow, tint, flat = true) => {
    const m = new T.MeshStandardMaterial({ vertexColors: true, flatShading: flat, roughness: flat ? 0.92 : 0.78 }); if (tint) m.userData.tint = tint;
    m.onBeforeCompile = s => {
      s.uniforms.uSnow = snow || tint ? kit.uniforms.snow : { value: 0 }; s.uniforms.uRim = kit.uniforms.rim; s.uniforms.uTime = kit.uniforms.time; s.uniforms.uCloud = kit.uniforms.cloud; if (tint) Object.assign(s.uniforms, tint);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vT; varying vec3 vP; varying vec2 vW;').replace('#include <begin_vertex>', `#include <begin_vertex>
        vP = position; vec4 o = vec4(0., 0., 0., 1.);
        #ifdef USE_INSTANCING
        o = instanceMatrix * o;
        #endif
        vec4 w = vec4(position, 1.);
        #ifdef USE_INSTANCING
        w = instanceMatrix * w;
        #endif
        vW = (modelMatrix * w).xz; o = modelMatrix * o; vT = fract(sin(dot(o.xz, vec2(12.9, 78.2))) * 437.5);`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uSnow; uniform vec3 uRim; varying float vT; varying vec3 vP; varying vec2 vW;' + NOISE + CLOUDS + (tint ? 'uniform vec3 uA, uB; uniform float uMix;' : '')).replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        vec3 flatN = normal;
        ${rich && flat ? `{ float n = grain(vP * 8.) * .6 + grain(vP * vec3(21., 27., 21.)) * .4, k = .045 * clamp(1.4 - length(vViewPosition) / 60., 0., 1.); vec3 px = dFdx(-vViewPosition), py = dFdy(-vViewPosition), r1 = cross(py, normal), r2 = cross(normal, px); float det = dot(px, r1); normal = normalize(abs(det) * normal - k * sign(det) * (dFdx(n) * r1 + dFdy(n) * r2)); }` : ''}
        ${tint ? 'float lum = clamp(dot(diffuseColor.rgb, vec3(.3, .59, .11)) / .19, .72, 1.3); diffuseColor.rgb = mix(diffuseColor.rgb, mix(uA, uB, vT) * lum, uMix);' : ''}
        float up = dot(flatN, normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz)), cover = smoothstep(.3, .5, up + .16 * (grain(vP * 6.) - .5)) * uSnow; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.86, .91, .98) * (.94 + .1 * grain(vP * 5.)), cover);
        ${rich ? 'totalEmissiveRadiance += cover * step(.988, h3(floor(vP * 26.))) * uRim * 1.6;' : ''}
        totalEmissiveRadiance += uRim * pow(1. - clamp(dot(normal, normalize(vViewPosition)), 0., 1.), 3.) * (.35 + .65 * clamp(up, 0., 1.));`).replace('#include <color_fragment>', `#include <color_fragment>
        diffuseColor.rgb *= .88 + .14 * grain(vP * 4.3) + .1 * grain(vP * vec3(9., 34., 9.)); diffuseColor.rgb *= clouded(vW);`);
    };
    m.customProgramCacheKey = () => 'season' + (tint ? 1 : 0) + (flat ? 1 : 0) + (rich ? 1 : 0); return m;
  };
  const tint = () => ({ uA: { value: new T.Color() }, uB: { value: new T.Color() }, uMix: { value: 0 } });
  const plain = material(true); kit.bare = material(false); kit.soft = material(false, undefined, false); kit.lit = []; kit.strands = []; kit.dim = false; kit.leaf = material(true, tint()); kit.bloom = material(true, tint()); kit.blade = material(false); kit.mat = plain; kit.bulb = new T.MeshBasicMaterial({ vertexColors: true });
  kit.glow = new T.MeshStandardMaterial({ color: 0xffd98a, emissive: 0xffb347, emissiveIntensity: 0.3 });
  kit.gold = new T.MeshStandardMaterial({ color: 0xf2c230, emissive: 0xc98a10, emissiveIntensity: 0.18, roughness: 0.28, metalness: 0.75 });
  const paint = (geo, color) => { const g = geo.index ? geo.toNonIndexed() : geo, c = new T.Color(color), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); g.setAttribute('color', new T.BufferAttribute(a, 3)); g.deleteAttribute('uv'); return g; };
  kit.paint = paint; kit.plain = plain;

  const add = kit.add = (geo, color, x = 0, y = 0, z = 0, rot = [0, 0, 0], parent = kit.group) => {
    const own = color.isMaterial, m = new T.Mesh(!own ? paint(geo, color) : color === kit.glow || color === kit.gold ? paint(geo, 0xffffff) : geo, own ? color : kit.mat);
    m.position.set(x, y, z); m.rotation.set(...rot); m.castShadow = m.receiveShadow = true; parent.add(m); return m;
  };
  /** Marks a mesh or group that moves, so it is not merged into its surroundings. */
  kit.live = o => { o.userData.live = true; return o; };
  kit.part = (x, y, z, parent = kit.group) => { const g = kit.live(new T.Group()); g.position.set(x, y, z); parent.add(g); return g; };
  kit.place = (id, x, z, turn = 0) => { const g = kit.group = new T.Group(); if (z > RING) { const [a, b, c] = bend(x, z); x = a; z = b; turn += c; } g.position.set(x, ground(x, z), z); g.rotation.y = turn; g.userData.id = id; scene.add(g); return g; };
  /** Bends a straight run of parts, built from the crossroads along x, onto the ring. */
  kit.curve = (g, z) => g.children.forEach(m => { const [x, w, a] = bend(m.position.x, z + m.position.z); m.position.x = x; m.position.z = w - g.position.z; m.rotation.order = 'YXZ'; m.rotation.y += a; });
  kit.bake = (root, floor = root.position.y) => {
    const found = new Map([plain, kit.bare, kit.soft, kit.leaf, kit.bloom, kit.bulb, kit.glow, kit.gold].map(m => [m, []])), lives = [], inverse = new T.Matrix4(); root.updateMatrixWorld(true); inverse.copy(root.matrixWorld).invert();
    (function walk(o) { for (const c of o.children) { if (c.userData.live) { if (c.isGroup) lives.push(c); continue; } if (c.isMesh && !c.isInstancedMesh && found.has(c.material)) found.get(c.material).push(c); walk(c); } })(root);
    for (const [mat, list] of found) if (list.length > 1) {
      const toned = mat !== kit.bulb && mat !== kit.glow && mat !== kit.gold, geo = mergeGeometries(list.map(m => { const g = m.geometry.clone().applyMatrix4(m.matrixWorld); return (toned ? settle(g, floor, 2.1, 0.96 + rnd() * 0.08) : g).applyMatrix4(inverse); }));
      list.forEach(m => { m.removeFromParent(); m.geometry.dispose(); }); const m = new T.Mesh(geo, mat); m.castShadow = m.receiveShadow = mat !== kit.bulb; root.add(m);
    }
    lives.forEach(g => kit.bake(g, floor));
  };

  kit.board = (text, w, h, { bg = '#6d3f2a', fg = '#fff6e6', x = 0, y = 0, z = 0, rot = [0, 0, 0], size = 0.62 } = {}) => {
    const c = document.createElement('canvas'), H = 96, W = Math.round(H * w / h); c.width = W; c.height = H; const g = c.getContext('2d');
    g.fillStyle = bg; g.fillRect(0, 0, W, H); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
    let s = H * size; do g.font = `800 ${s}px "Alegreya Sans","Segoe UI",sans-serif`; while (g.measureText(text).width > W * 0.9 && (s -= 2) > 8); g.fillText(text, W / 2, H / 2 + 3);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: t, roughness: 1, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.25 })); m.position.set(x, y, z); m.rotation.set(...rot); kit.group.add(m); return m;
  };
  /** A string of lights between two points of the group being built. kit.dim is on while a church is built. */
  kit.string = (x0, y0, z0, x1, y1, z1, sag = 0.06) => { if (!kit.dim) kit.strands.push({ group: kit.group, from: [x0, y0, z0], to: [x1, y1, z1], sag }); };
  /** Lights round the edge of a flat roof: front and sides. */
  kit.rim = (w, d, y, x = 0, z = 0) => { kit.string(x - w / 2, y, z + d / 2, x + w / 2, y, z + d / 2); for (const s of [-1, 1]) kit.string(x + s * w / 2, y, z - d / 2, x + s * w / 2, y, z + d / 2); };
  /** Tiled roof with its ridge along x. */
  kit.roof = (x, y, z, w, d, h, color, wall) => {
    const len = Math.hypot(d / 2 + 0.35, h * (d / 2 + 0.35) / (d / 2)), a = Math.atan2(h, d / 2), n = max(4, Math.round(len / 0.34));
    if (wall) add(gable(d, h, w - 0.5), wall, x, y, z, [0, PI / 2, 0]);
    for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const k = (i + 0.5) / n * len; add(box(w, 0.09, len / n * 1.3), shade(color, [1, 0.9, 0.96][i % 3]), x, y + h - Math.sin(a) * k + 0.09, z + s * Math.cos(a) * k, [s * (a + 0.09), 0, 0]); }
    add(box(w + 0.06, 0.13, 0.22), shade(color, 0.8), x, y + h + 0.13, z); for (let i = 0; i < w / 0.34; i++) add(cyl(0.12, 0.12, 0.3, 8), shade(color, 0.76 + (i % 2) * 0.12), x - w / 2 + 0.17 + i * 0.34, y + h + 0.17, z, [0, 0, PI / 2]);
    const ey = y + h - Math.sin(a) * len + 0.02, ez = Math.cos(a) * len + 0.04; for (const s of [-1, 1]) { kit.string(x - w / 2, ey - 0.02, z + s * (ez + 0.1), x + w / 2, ey - 0.02, z + s * (ez + 0.1)); for (const e of [-1, 1]) kit.string(x + e * (w / 2 + 0.07), ey + 0.05, z + s * ez, x + e * (w / 2 + 0.07), y + h + 0.1, z, 0); } for (const s of [-1, 1]) add(cyl(0.065, 0.065, w, 8), 0x6a5448, x, ey, z + s * ez, [0, 0, PI / 2]); if (y > 1.2 && w > 2.4) { add(cyl(0.04, 0.04, y - 0.1, 7), 0x6a5448, x + w / 2 - 0.42, y / 2 + 0.05, z + d / 2 + 0.07); }
    for (const s of [-1, 1]) for (const e of [-1, 1]) add(box(0.08, 0.13, len), 0xf4ead8, x + e * w / 2, y + h - Math.sin(a) * len / 2 + 0.03, z + s * Math.cos(a) * len / 2, [s * a, 0, 0]);
  };
  kit.window = (x, y, z, { w = 0.7, h = 0.8, lit = true, shutters = 0, flowers = false, frame = 0xffffff } = {}) => {
    add(box(w + 0.16, h + 0.16, 0.1), frame, x, y, z); lit ? add(box(w, h, 0.12), kit.glow, x, y, z + 0.01) : add(box(w, h, 0.12), 0x5d7a86, x, y, z + 0.01);
    add(box(0.05, h, 0.14), frame, x, y, z + 0.01); add(box(w, 0.05, 0.14), frame, x, y + h * 0.12, z + 0.01); add(box(w + 0.3, 0.07, 0.24), frame, x, y - h / 2 - 0.09, z + 0.06); add(box(w + 0.24, 0.09, 0.17), shade(frame, 0.92), x, y + h / 2 + 0.11, z + 0.04); if (lit) { for (const s of [-1, 1]) { add(box(w * 0.2, h * 0.94, 0.02), 0xfff3dc, x + s * w * 0.38, y, z + 0.075); add(box(w * 0.05, h * 0.94, 0.025), 0xe8d3b0, x + s * w * 0.33, y, z + 0.077); } add(box(w, h * 0.13, 0.025), 0xf3d9b8, x, y + h * 0.42, z + 0.077); }
    if (shutters) for (const s of [-1, 1]) { add(box(w * 0.46, h + 0.1, 0.06), shutters, x + s * (w * 0.77 + 0.04), y, z + 0.05); for (let i = 0; i < 4; i++) add(box(w * 0.34, 0.05, 0.03), shade(shutters, 0.75), x + s * (w * 0.77 + 0.04), y - h * 0.33 + i * h * 0.22, z + 0.09); }
    if (flowers) { add(box(w + 0.1, 0.16, 0.22), 0x8a5c38, x, y - h / 2 - 0.02, z + 0.24); for (let i = 0; i < 5; i++) { add(ball(0.09, 0), 0x4f8a3c, x - w * 0.42 + i * w * 0.21, y - h / 2 + 0.09, z + 0.24); add(ball(0.065, 0), [0xe0405e, 0xffffff, 0xffc93c][i % 3], x - w * 0.42 + i * w * 0.21, y - h / 2 + 0.18, z + 0.29); } }
  };
  kit.door = (x, z, color, h = 1.45) => { add(box(1, h + 0.12, 0.08), 0xf4ead8, x, h / 2 + 0.05, z); add(box(0.8, h, 0.12), color, x, h / 2, z + 0.02); for (const [a, b] of [[-0.18, 0.68], [0.18, 0.68], [-0.18, 0.28], [0.18, 0.28]]) add(box(0.26, h * 0.3, 0.04), shade(color, 0.8), x + a, h * b, z + 0.09); add(ball(0.045), kit.gold, x + 0.3, h * 0.47, z + 0.12); add(box(1.2, 0.12, 0.5), 0xa9a99e, x, 0.02, z + 0.25); add(box(1.45, 0.08, 0.72), 0x96978c, x, -0.02, z + 0.3); add(box(0.72, 0.03, 0.34), 0x8a4a3a, x, 0.095, z + 0.26); for (const y of [0.24, 0.8]) add(box(0.2, 0.05, 0.03), 0x33363b, x - 0.3, h * y + 0.05, z + 0.1); add(box(0.24, 0.05, 0.03), kit.gold, x, h * 0.45, z + 0.1); add(box(1.2, 0.07, 0.42), shade(color, 0.85), x, h + 0.2, z + 0.18, [0.2, 0, 0]); for (const s of [-0.5, 0.5]) add(box(0.05, 0.3, 0.05), shade(color, 0.7), x + s, h + 0.05, z + 0.12, [-0.7, 0, 0]); add(box(0.05, 0.12, 0.12), 0x33403f, x + 0.66, h * 0.86, z + 0.08); add(cyl(0.07, 0.05, 0.16, 7), kit.glow, x + 0.66, h * 0.8, z + 0.17); };
  kit.picket = (x, z, n, turn = 0, color = 0xfffaf0) => { const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = turn; kit.group.add(g); for (let i = 0; i < n; i++) { add(box(0.11, 0.55, 0.04), color, i * 0.22, 0.3, 0, undefined, g); add(cone(0.075, 0.12, 4), color, i * 0.22, 0.62, 0, [0, PI / 4, 0], g); } for (const y of [0.18, 0.42]) add(box(n * 0.22, 0.05, 0.03), color, (n - 1) * 0.11, y, -0.03, undefined, g); };
  kit.lampPost = (x, z) => { const g = kit.place(null, x, z); kit.lit.push([g.position.x, g.position.z]); add(cyl(0.05, 0.08, 2.9, 8), 0x33403f, 0, 1.45, 0); add(cyl(0.16, 0.2, 0.22, 8), 0x33403f, 0, 0.1, 0); add(box(0.5, 0.05, 0.05), 0x33403f, 0, 2.55, 0); add(cyl(0.17, 0.11, 0.34, 6), kit.glow, 0, 3.05, 0); add(cone(0.24, 0.2, 6), 0x33403f, 0, 3.31, 0); return g; };
  kit.season = s => scene.children.filter(c => c.userData.season).forEach(c => c.visible = c.userData.season === s);
  const greens = [0x4f8a3c, 0x5d9a42, 0x447a38, 0x6aa648];
  /** A fruit tree; returns the crown, which sways. */
  kit.tree = (id, x, z, s, fruit = 0x6a2a68) => {
    const g = kit.place(id, x, z, x); g.scale.setScalar(s);
    add(cyl(0.12, 0.24, 1.7, 7), 0x6b4a36, 0, 0.8, 0); for (let i = 0; i < 4; i++) add(cyl(0.03, 0.12, 0.6, 5), 0x6b4a36, cos(i * 1.6) * 0.2, 0.08, sin(i * 1.6) * 0.2, [sin(i * 1.6) * 0.9, 0, -cos(i * 1.6) * 0.9]);
    for (const r of [-0.7, 0.75]) add(cyl(0.05, 0.09, 1, 6), 0x6b4a36, -r * 0.42, 1.6, 0, [0, 0, r]);
    for (let i = 0; i < 9; i++) { const a = i * 2.4, l = 0.7 + (i % 3) * 0.2; add(cyl(0.012, 0.04, l, 5), 0x6b4a36, cos(a) * 0.36, 1.95 + (i % 4) * 0.13, sin(a) * 0.36, [sin(a) * 0.75, 0, -cos(a) * 0.75]); }
    const crown = kit.part(0, 1.4, 0), berries = kit.part(0, 0, 0, crown); crown.userData.fruit = berries; kit.mat = kit.bloom;
    [[0, 0.8, 0, 0.9], [-0.68, 0.45, 0.1, 0.66], [0.7, 0.5, 0, 0.64], [0.1, 0.4, 0.62, 0.62], [-0.1, 0.45, -0.6, 0.6], [0.35, 1.2, 0.2, 0.52], [-0.4, 1.12, -0.1, 0.5]].forEach(([a, b, c, r], i) => add(rough(ball(r, 2), 0.09), greens[i % 4], a, b, c, undefined, crown)); kit.mat = kit.bare;
    for (let i = 0; i < 22; i++) { const a = i * 2.4, y = 0.15 + (i % 6) * 0.22, r = 1.02 - abs(y - 0.55) * 0.32; add(ball(0.075, 1), fruit, cos(a) * r, y, sin(a) * r * 0.95, undefined, berries); } kit.mat = plain;
    return crown;
  };
  const settled = g => { g.computeBoundingBox(); return settle(g, 0, max(0.2, g.boundingBox.max.y * 0.75)); };
  const dummy = new T.Object3D();
  kit.spots = (n, spot) => { const list = []; for (let tries = 0; list.length < n && tries < n * 8; tries++) { const p = spot(); if (p) list.push([p[0], p[1], p[2] ?? 0.6 + rnd() * 0.8, rnd() * 6.3]); } return list; };
  kit.scatter = (geo, list, shadow = false, mat = plain, raw = false) => { const m = new T.InstancedMesh(geo, mat, list.length); let i = 0; for (const p of list) { const [x, z] = !raw && p[1] > RING ? bend(p[0], p[1]) : p; dummy.position.set(x, ground(x, z), z); dummy.rotation.set(0, p[3], 0); dummy.scale.setScalar(p[2]); dummy.updateMatrix(); m.setMatrixAt(i++, dummy.matrix); } m.castShadow = shadow; m.receiveShadow = true; m.raycast = () => {}; m.computeBoundingSphere(); scene.add(m); return m; };
  const merged = parts => settled(mergeGeometries(parts.map(([g, c, x, y, z, r = [0, 0, 0]]) => paint(g, c).applyMatrix4(new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(...r)), new T.Vector3(1, 1, 1))))));
  kit.merged = merged;
  kit.tuft = merged([0, 1, 2, 3, 4].map(i => [new T.ConeGeometry(0.035, 0.26 + (i % 3) * 0.09, 3, 1, true), [0x7fa83a, 0x6b9432, 0x93b84a][i % 3], cos(i * 1.3) * 0.08, 0.13, sin(i * 1.3) * 0.08, [sin(i * 1.3) * 0.35, 0, -cos(i * 1.3) * 0.35]]));
  kit.flower = c => merged([[new T.ConeGeometry(0.015, 0.3, 3, 1, true), 0x5b8a34, 0, 0.15, 0], [ball(0.045, 0), 0xffc93c, 0, 0.32, 0], ...[0, 1, 2, 3, 4].map(i => [ball(0.05, 0), c, cos(i * 1.257) * 0.075, 0.31, sin(i * 1.257) * 0.075])]);
  kit.pine = merged([[cyl(0.1, 0.16, 0.7, 6), 0x6b4a36, 0, 0.3, 0], ...[0, 1, 2, 3, 4, 5].map(i => [rough(cone(1.02 - i * 0.155, 0.86, 11), 0.09), shade(0x3a7a4c, 0.78 + i * 0.07), 0.03 * sin(i * 2), 0.86 + i * 0.45, 0.03 * cos(i * 2), [0, i * 0.7, 0]])]);
  kit.bush = merged([[rough(ball(0.5, 1), 0.1), 0x4f8a3c, 0, 0.3, 0], [rough(ball(0.36, 1), 0.1), 0x5d9a42, 0.42, 0.2, 0.1], [rough(ball(0.33, 1), 0.1), 0x447a38, -0.38, 0.2, 0.12]]);
  kit.hedge = merged([[rough(ball(0.55, 1), 0.14).scale(1.15, 0.85, 1), 0x4f8a3c, 0, 0.32, 0]]);
  kit.trunk = merged([[cyl(0.08, 0.16, 1.7, 6), 0x6b4a36, 0, 0.75, 0], ...[0, 1, 2, 3, 4, 5, 6].map(i => [cyl(0.012, 0.045, 0.95, 5), 0x6b4a36, cos(i * 2.4) * 0.32, 1.45 + (i % 3) * 0.22, sin(i * 2.4) * 0.32, [sin(i * 2.4) * 0.75, 0, -cos(i * 2.4) * 0.75]])]);
  kit.leafy = merged([[rough(ball(0.9, 2), 0.12), 0x5d9a42, 0, 1.75, 0], [rough(ball(0.6, 1), 0.12), 0x4a8238, 0.62, 1.4, 0.1], [rough(ball(0.6, 1), 0.12), 0x5a9440, -0.58, 1.45, 0.2], [rough(ball(0.5, 1), 0.12), 0x74b04e, 0.2, 2.3, 0.15], [rough(ball(0.5, 1), 0.12), 0x4a8238, 0.05, 1.3, 0.6], [rough(ball(0.45, 1), 0.12), 0x6aa648, -0.4, 2.1, 0.3]]);
  kit.rock = merged([[rough(ball(0.25, 1), 0.15), 0xa4a69c, 0, 0.06, 0], [rough(ball(0.14, 0), 0.1), 0x8d8f86, 0.24, 0.03, 0.08]]);

  /** Uneven tone at three scales, in world space, for land and roads. */
  kit.earthy = (m, k, fields = false) => { m.onBeforeCompile = s => { s.uniforms.uTime = kit.uniforms.time; s.uniforms.uCloud = kit.uniforms.cloud; s.uniforms.uSnow = kit.uniforms.snow; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;' + (fields ? 'attribute vec4 field; varying vec4 vF;' : '')).replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position;' + (fields ? 'vF = field;' : '')); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vP; uniform float uSnow;' + NOISE + CLOUDS + (fields ? 'varying vec4 vF;' : '')).replace('#include <color_fragment>', `#include <color_fragment>\n diffuseColor.rgb *= 1. + ${k.toFixed(2)} * ((grain(vP * .55) - .5) * .8 + (grain(vP * 2.6) - .5) * .5 + (grain(vP * 13.) - .5) * .5); diffuseColor.rgb *= clouded(vP.xz);
 ${fields ? '{ float s = sin(dot(vP.xz, vec2(cos(vF.w), sin(vF.w))) * 3.2), n = clamp(1.6 - fwidth(vP.x) * 6., 0., 1.) * smoothstep(.0, .08, abs(vF.r - 1.)); diffuseColor.rgb *= mix(vec3(1.), vF.rgb * (1. + .16 * s * n), (1. - .5 * uSnow)); }' : ''}`); }; m.customProgramCacheKey = () => 'earth' + k + fields; return m; };
  /** A strip of road that follows the land. */
  kit.road = (points, width, color, lift = 0.07) => {
    const curve = new T.CatmullRomCurve3(points.map(([x, z]) => new T.Vector3(x, 0, z))), n = Math.ceil(curve.getLength() * 2.5), pos = [], idx = [], m = 4;
    for (let i = 0; i <= n; i++) { const p = curve.getPointAt(i / n), t = curve.getTangentAt(i / n), w = width * (1 + 0.07 * sin(i * 1.7) + 0.05 * sin(i * 0.6)); for (let j = 0; j <= m; j++) { const s = (j / m - 0.5) * w, x = p.x - t.z * s, z = p.z + t.x * s; pos.push(x, ground(x, z) + lift, z); } if (i < n) for (let j = 0; j < m; j++) { const a = i * (m + 1) + j, b = a + m + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); } }
    const g = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    const mesh = add(g, kit.earthy(new T.MeshStandardMaterial({ color, roughness: 1, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), 0.3), 0, 0, 0, undefined, scene); mesh.castShadow = false; curve.material = mesh.material; return curve;
  };
  return kit;
}
