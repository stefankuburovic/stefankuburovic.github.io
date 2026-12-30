// Puts the village and the roads into one scene, and moves the camera along the page's scroll.
import * as T from 'three';
import { createKit, ground, rnd, sin, cos, exp, PI, max, min, abs, ball, cone, smooth, rough, bend, unbend, MID, RING, LAKE, TURN } from './kit.js';
import { buildVillage } from './village.js';
import { buildRoads, houses, slots, lamps, ROAD_Z, END, CHURCH } from './roads.js';
import { stopX } from './stops.js';
import { buildLights, hangLights } from './lights.js';
import { buildSeasonal, createWeather, seasonLook } from './season.js';
import { buildSites, CLINIC, STEPS, STAGE } from './sites.js';
import { buildDetails } from './details.js';
import { createSky, createPicture } from './light.js';
import { stops } from './data.js';
import { buildPeople } from './people.js';
import { buildTrim } from './trim.js';
import { buildSanta } from './santa.js';
import { createRoam } from './roam.js';

const spots = { family: [-7.5, 2.75, 2.6], village: [-10.2, 3, 1.8], dog: [-5.3, 0.95, 3.6], music: [-1.3, 3.7, 2], gym: [-0.6, 1.4, 5.3], work: [3.2, 1.75, 3], fantasy: [3.4, 2.5, -3], basketball: [8, 4.6, 0.6], faith: [8.5, 10.4, -11] };

export async function createWorld(canvas, { step = async () => {}, onAmp, onSign, onSanta, onPick, onFrame, onDrag, playing, level, bins, still, trip, order, season, fixed }) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); renderer.toneMapping = T.NeutralToneMapping; const rich = innerWidth > 820 && !matchMedia('(pointer: coarse)').matches;
  let ratio = min(devicePixelRatio, 2); renderer.setPixelRatio(ratio); renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap;
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(28, 1, 1, 760); scene.fog = new T.Fog(0xffffff, 34, 90);
  const kit = createKit(scene, rich); kit.scene = scene;

  const sun = new T.DirectionalLight(0xffffff, 3); sun.castShadow = true; sun.shadow.mapSize.setScalar(rich ? 4096 : 1536); sun.shadow.radius = rich ? 3 : 1.6; sun.shadow.normalBias = 0.04; Object.assign(sun.shadow.camera, { left: -23, right: 23, top: 22, bottom: -18, near: 1, far: 75 });
  const air = new T.HemisphereLight(0xffffff, 0x7a8a40, 1.6), lamp = new T.PointLight(0xffb765, 0, 14, 1.5); scene.add(sun, sun.target, air, lamp); const sky = createSky(scene, renderer); let picture = rich ? createPicture(renderer, scene, camera) : null;

  // Land, with patches of lighter and darker grass, and a quilt of fields outside the ring
  const land = new T.PlaneGeometry(200, 200, 230, 230); land.rotateX(-PI / 2); land.translate(0, 0, MID); const lp = land.attributes.position, tint = new Float32Array(lp.count * 3), field = new Float32Array(lp.count * 4), crops = [[1.16, 1.02, 0.62], [0.8, 0.94, 0.66], [1.04, 0.84, 0.66], [1, 1.08, 0.86], [1.2, 1.1, 0.78], [0.9, 1, 0.72]];
  for (let i = 0; i < lp.count; i++) {
    const x = lp.getX(i), z = lp.getZ(i), r = Math.hypot(x, z - MID), a = Math.atan2(x, z - MID) + PI; lp.setY(i, ground(x, z)); const k = 0.94 + 0.07 * sin(x * 0.31 + 2 * sin(z * 0.13)) + 0.05 * sin(z * 0.7 + x * 0.2) + rnd() * 0.05; tint.set([k * (1 + 0.05 * sin(x * 0.17)), k, k * 0.95], i * 3);
    const band = Math.floor((r - 47) / 14), n = 14 + band * 5, sector = Math.floor(a / PI / 2 * n), edge = min((r - 47) % 14, abs((a / PI / 2 * n) % 1 - 0.5) > 0.47 ? 0 : 9), crop = r < 47 || r > 89 || edge < 0.7 || (sector + band) % 4 === 3 ? [1, 1, 1] : crops[(sector * 5 + band * 2) % 6]; field.set([...crop, sector * 1.3 + band], i * 4);
  }
  // The outermost ring runs far out, so the land has no visible edge from above
  for (let i = 0; i < lp.count; i++) { const x = lp.getX(i), z = lp.getZ(i) - MID; if (max(abs(x), abs(z)) > 99.6) { lp.setX(i, x * 6); lp.setZ(i, z * 6 + MID); } }
  land.setAttribute('color', new T.BufferAttribute(tint, 3)); land.setAttribute('field', new T.BufferAttribute(field, 4)); land.computeVertexNormals();
  const grass = new T.Mesh(land, kit.earthy(new T.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1 }), 0.22, true)); grass.receiveShadow = true; scene.add(grass);
  const far = new T.MeshBasicMaterial({ fog: false }), farther = new T.MeshBasicMaterial({ fog: false });
  for (let i = 0; i < 16; i++) { const at = (a, r) => [r * sin(a), MID + r * cos(a)], [x, z] = at((i + 0.5) / 16 * PI * 2, 182), [u, w] = at(i / 16 * PI * 2, 150), m = kit.add(new T.SphereGeometry(52 + (i % 3) * 4, 40, 20), farther, x, -41, z), n = kit.add(new T.SphereGeometry(38 + (i % 2) * 4, 40, 20), far, u, -34, w); for (const o of [m, n]) { o.castShadow = o.receiveShadow = false; o.raycast = () => {}; } }

  await step(0.4); const v = buildVillage(kit); await step(0.5); const roads = buildRoads(kit); await step(0.6); const sites = buildSites(kit); await step(0.68); const small = buildDetails(kit, roads); await step(0.74); const extra = buildSeasonal(kit, { houses, slots, lamps, stopXs: stops.map((_, i) => stopX(i)), ROAD_Z }), weather = createWeather(scene), people = buildPeople(kit), trim = buildTrim(kit), santa = buildSanta(kit, { ROAD_Z }), strings = (hangLights(kit, { lamps, ROAD_Z, bend, ground, CHURCH }), buildLights(kit, scene, rich)), blades = [], flowers = [], woods = [];
  const places = { ...Object.fromEntries(Object.entries(spots).map(([id, p]) => [id, { at: new T.Vector3(...p), y: p[1], stage: 'village' }])), ...Object.fromEntries(Object.entries(roads.places).map(([id, [x, y, z, h]]) => [id, { x, z, turn: bend(x, z)[2], at: new T.Vector3(bend(x, z)[0], y - 7 + 0.1, bend(x, z)[1]), h, stage: id.slice(0, 2) }])) };

  // Plants, everywhere but on the roads
  // Below, x and z are measured along the ring when z is beyond its edge, and on the map inside it.
  const pad = (x, z) => z > RING ? Math.hypot(x - STAGE[0], z - STAGE[1] - 3) < 11 || Math.hypot(x - STAGE[0] + TURN * 2 * PI, z - STAGE[1] - 3) < 11 : Math.hypot(x - CLINIC[0], z - CLINIC[1] - 2) < 8 || Math.hypot(x - STEPS[0], z - STEPS[1] - 1) < 6.5 || Math.hypot(x - LAKE[0], z - LAKE[1]) < LAKE[2] + 0.6;
  const deep = (x, z) => Math.hypot(x, z - MID);
  const free = (x, z) => !pad(x, z) && !roads.nearRoad(x, z) && (z > RING || deep(x, z) < 28) && !(z > 23 && z < 28.6 && (x < -7 || x > 8)), field2 = (x0, x1, z0, z1) => () => { const x = x0 + rnd() * (x1 - x0), z = z0 + rnd() * (z1 - z0); return free(x, z) ? [x, z] : null; };
  for (const [a, b, c, d, n] of [[-17, 17, -6, 10, 900], [-52, 2, 22, 46, 900], [-108, -52, 22, 46, 900], [4, 58, 22, 46, 900], [58, 124, 22, 46, 900], [-9, 9, 9, 28, 260], [-28, -16, -20, 12, 400], [16, 28, -20, 12, 400], [-26, 26, -38, -14, 800]]) blades.push([kit.scatter(kit.tuft, kit.spots(n, field2(a, b, c, d)), false, kit.blade), n]);
  for (const c of [0xffffff, 0xe0405e, 0x6f7fe0]) for (const [a, b] of [[-17, 17], [-104, 0], [2, 58], [58, 110], [-24, 24]]) flowers.push(kit.scatter(kit.flower(c), kit.spots(75, a === -17 ? field2(a, b, -5, 12) : a === -24 ? field2(a, b, -36, -16) : field2(a, b, 28, 42)), false, kit.bare));
  // Woods: north of the village inside the ring, and a wide belt beyond the fields
  const inner = () => { const a = rnd() * PI * 2, r = 6 + Math.sqrt(rnd()) * 22.5, x = r * sin(a), z = MID + r * cos(a); return pad(x, z) || (abs(x) < 15.5 && z > -19) || z > 1 ? null : [x, z, 0.7 + rnd() * 0.8]; }, belt = () => { const a = rnd() * PI * 2, r = (rich ? 74 : 98) + rnd() ** 1.4 * 56; if (r < 92 && rnd() < 0.55) return null; return [r * sin(a), MID + r * cos(a), 1.3 + rnd() * 1.4]; };
  for (const [p, l, spot, near] of [[100, 60, inner, true], [330, 190, belt, false]]) { kit.scatter(kit.pine, kit.spots(p, spot), near, kit.plain, true); const list = kit.spots(l, spot); kit.scatter(kit.trunk, list, near, kit.plain, true); woods.push(kit.scatter(kit.leafy, list, near, kit.leaf, true)); }
  // Small pines on the slope behind the houses
  kit.scatter(kit.pine, kit.spots(64, () => { const x = -100 + rnd() * 208, z = 19.3 + rnd() * 1.9; return abs(x) < 10 || pad(x, z) ? null : [x, z, 0.55 + rnd() * 0.4]; }), true);
  // Hedges between the fields, seen only from above
  let hedges;
  { const hedge = []; for (const r of [61, 75, 89]) for (let i = 0; i < r * 5; i++) { const a = i / (r * 5) * PI * 2; if (sin(a * 9 + r) > -0.72) hedge.push([(r + rnd() * 0.7) * sin(a), MID + (r + rnd() * 0.7) * cos(a), 0.9 + rnd() * 0.7, i]); } for (const [band, n] of [[0, 14], [1, 19], [2, 24]]) for (let k = 0; k < n; k++) { const a = k / n * PI * 2 + PI; for (let r = 48 + band * 14; r < 60 + band * 14; r += 1.05) hedge.push([r * sin(a) + rnd() * 0.4, MID + r * cos(a) + rnd() * 0.4, 0.8 + rnd() * 0.6, r]); } hedges = kit.scatter(kit.hedge, hedge.filter(([x, z]) => deep(x, z) > 52 && !(abs(x) < 7 && z > 0)), false, kit.leaf, true); }
  kit.scatter(kit.bush, kit.spots(60, () => { const x = -100 + rnd() * 206, z = 21.5 + rnd() * 1.6; return abs(x) < 6 || pad(x, z) ? null : [x, z, 0.8 + rnd() * 0.7]; }), true, kit.leaf); kit.scatter(kit.bush, kit.spots(14, () => { const s = rnd() < 0.5 ? -1 : 1, z = 11 + rnd() * 7; return [s * (6 + rnd() * 8), z, 0.8 + rnd() * 0.7]; }), true, kit.leaf);
  kit.scatter(kit.rock, kit.spots(90, () => { const x = -100 + rnd() * 206, z = 33 + rnd() * 9; return pad(x, z) ? null : [x, z]; }), true); kit.scatter(kit.rock, kit.spots(22, field2(-16, 16, -5, 18)), true); kit.scatter(kit.rock, Array.from({ length: 46 }, (_, i) => { const a = i / 46 * PI * 2, r = LAKE[2] * (0.93 + rnd() * 0.08); return [LAKE[0] + r * cos(a), LAKE[1] + r * 0.86 * sin(a), 0.9 + rnd() * 0.9, i]; }), true, kit.plain, true);
  // The lake behind the village, with a jetty and a boat
  const lake = kit.place('village', LAKE[0], LAKE[1]); { const water = kit.add(new T.CylinderGeometry(LAKE[2] * 0.95, LAKE[2] * 0.95, 0.06, 48).scale(1, 1, 0.86), v.water.material, 0, 0.13, 0); water.castShadow = false; for (let i = 0; i < 7; i++) kit.add(new T.BoxGeometry(0.42, 0.08, 1.3), 0x9b6b43, 6.2 - i * 0.46, 0.42, 1.2); for (const x of [3.5, 4.9, 6.2]) for (const z of [0.65, 1.75]) kit.add(new T.CylinderGeometry(0.06, 0.07, 1, 7), 0x6d3f2a, x, 0.35, z); const hull = kit.add(new T.SphereGeometry(0.75, 18, 8, 0, PI * 2, PI / 2, PI / 2).scale(1.7, 0.62, 0.72), 0xc4392f, 2.3, 0.55, 2.9, [0, 0.5, 0]); kit.add(new T.CylinderGeometry(0.72, 0.72, 0.05, 24).scale(1.72, 1, 0.74), 0x8a5c38, 2.3, 0.5, 2.9, [0, 0.5, 0]); kit.add(new T.BoxGeometry(0.22, 0.07, 1), 0xfff6e6, 2.3, 0.58, 2.9, [0, 0.5, 0]); hull.castShadow = true; }

  // Clouds, birds, fireflies, stars
  const cloudMat = new T.MeshStandardMaterial({ color: 0xffffff, flatShading: true, roughness: 1, fog: false }), clouds = [];
  for (let i = 0; i < 9; i++) { const g = new T.Group(); g.userData = { a: i / 9 * PI * 2, y: 34 + (i * 7) % 10 }; [[0, 0, 2.1], [-2.1, -0.4, 1.4], [2, -0.3, 1.6], [3.7, -0.7, 0.9], [-3.6, -0.7, 0.8], [0.8, 0.9, 1.3]].forEach(([x, y, r]) => { const m = new T.Mesh(rough(ball(r, 2), 0.05).scale(1, 0.62, 0.8), cloudMat); m.position.set(x, y, 0); g.add(m); }); g.scale.setScalar(1.9 + (i % 3) * 0.5); scene.add(g); clouds.push(g); }
  const birds = [0, 1, 2, 3, 4].map(i => { const g = new T.Group(), wings = [-1, 1].map(s => { const w = new T.Mesh(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute([0, 0, -0.12, 0, 0, 0.16, s * 0.75, 0.05, -0.05], 3)), new T.MeshBasicMaterial({ color: 0x2b1230, side: T.DoubleSide })); g.add(w); return w; }); g.userData = { wings, i }; scene.add(g); return g; });
  const N = 80, home = Array.from({ length: N }, () => [rnd() * 26 - 13, 0.7 + rnd() * 3.4, rnd() * 11 - 4, rnd() * 6]), dummy = new T.Object3D();
  const flies = new T.InstancedMesh(ball(0.05, 1), new T.MeshBasicMaterial({ fog: false }), N); flies.frustumCulled = false; flies.raycast = () => {}; flies.userData.flat = true; scene.add(flies);
  const stars = new T.Points(new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(Array.from({ length: 420 }, () => { const a = rnd() * PI * 2, h = 0.04 + rnd() * 0.75; return [300 * cos(a) * cos(h), 300 * sin(h), 300 * sin(a) * cos(h)]; }).flat(), 3)), new T.PointsMaterial({ color: 0xffffff, size: 1.7, sizeAttenuation: false, fog: false })); stars.raycast = () => {}; scene.add(stars);
  const groups = scene.children.filter(c => c.isGroup && 'id' in c.userData && !(c.position.x === 0 && c.position.z >= ROAD_Z)); for (const c of [...scene.children]) if (c.isGroup && 'id' in c.userData) kit.bake(c);

  let dark = false;
  function theme() {
    const s = getComputedStyle(document.documentElement).colorScheme; const S = seasonLook[season()], pick = ([a, b]) => dark ? b : a; dark = s === 'dark' || (s !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches);
    sun.color.set(dark ? 0x9fc4ff : S.sun); sun.intensity = dark ? 1.4 : S.snow ? 3.3 : 3.9; kit.uniforms.cloud.value = dark ? 0.2 : S.snow ? 0.13 : 0.3; air.color.set(dark ? 0x4f8fa8 : 0xdff3ff); air.groundColor.set(dark ? 0x17382c : S.snow ? 0xc3d2e2 : 0x8c9a4a); air.intensity = dark ? 0.72 : S.snow ? 0.72 : 0.74; sky.set({ top: dark ? S.sky[1] : S.sky[0], low: dark ? S.sky[3] : S.sky[2], sun: dark ? 0x7fa8c8 : 0xffd9a0, land: dark ? S.night : S.land, moon: dark }); scene.environmentIntensity = dark ? 0.72 : 0.5; kit.uniforms.rim.value.set(dark ? 0x4f86a8 : S.snow ? 0xbfd8ee : 0xffe2b0).multiplyScalar(dark ? 0.32 : 0.16); 
    small.firs.color.set(pick(S.far)).multiplyScalar(dark ? 0.72 : S.snow ? 0.74 : 0.8); small.mushrooms.visible = season() === 'autumn' || season() === 'summer'; small.peak.color.set(pick(S.farther)).lerp(new T.Color(dark ? 0x35586a : 0x9dbdd2), 0.5); small.peak.emissive.copy(small.peak.color).multiplyScalar(dark ? 0.25 : 0.42); small.cap.color.set(dark ? 0x7fa0b0 : 0xffffff); small.wire.color.set(dark ? 0x0c1f24 : 0x3a4147); small.smoke.color.set(dark ? 0x6f8f9a : 0xffffff);
    grass.material.color.set(dark ? S.night : S.land); far.color.set(pick(S.far)); farther.color.set(pick(S.farther)); scene.fog.color.set(pick(S.fog));
    kit.uniforms.snow.value = S.snow; for (const [m, [a, b, k]] of [[kit.leaf, S.bush], [kit.bloom, S.bloom]]) { const u = m.userData.tint; u.uA.value.set(a); u.uB.value.set(b); u.uMix.value = k; }
    kit.blade.color.set(S.blade); blades.forEach(([m, n]) => m.count = Math.round(min(n, m.instanceMatrix.count) * S.blades)); flowers.forEach(m => m.visible = !S.snow && season() !== 'autumn'); woods.forEach(m => m.visible = !S.snow);
    v.crowns.forEach(c => { c.visible = !S.snow; c.userData.fruit.visible = season() === 'summer' || season() === 'autumn'; }); v.ducks.forEach(d => d.visible = !S.snow); v.bees.visible = !S.snow; v.water.material.color.set(S.snow ? 0xd8ecf4 : 0x4f9fbe); flies.visible = season() === 'summer' || season() === 'spring';
    roads.earth.forEach(m => m.color.set(S.road)); roads.cobbles.color.setScalar(S.cobble); kit.season(season()); roads.sign.rotation.z = season() === 'winter' ? 0.07 : 0; weather.set(season());
    base = [sun.intensity, air.intensity, scene.environmentIntensity]; stars.visible = dark; dusk(); flies.material.color.set(dark ? 0xfff0a0 : 0xffffff); cloudMat.color.set(dark ? 0x4b7f88 : 0xffffff); draw();
  }

  // While the song plays, evening falls over the village and the strings of lights burn
  let base = [3, 1, 0.5], party = 0; v.amp.hit.userData.tap = onAmp; for (const s of roads.taps) s.userData.tap = () => onSign(s.userData.to);
  function dusk() {
    const k = dark ? 0 : party, night = dark ? 1 : party; renderer.toneMappingExposure = 1 - 0.36 * k; [sun.intensity, air.intensity, scene.environmentIntensity] = [base[0] * (1 - 0.42 * k), base[1] * (1 - 0.12 * k), base[2] * (1 - 0.1 * k)];
    kit.glow.emissiveIntensity = dark ? 2.1 : 0.25 + 2.4 * k; trim.night(night); picture?.night(night);
  }

  // Camera
  let W = 1, H = 1, pan = 0, panTo = 0, focus = null, reach = 1, mx = 0, my = 0, visible = true, queued = false, last = 0, time = 0, beat = 0, slow = 0, frames = 0, light = 0, lightTo = 0;
  const eye = new T.Vector3(), look = new T.Vector3(), eyeTo = new T.Vector3(), lookTo = new T.Vector3(), q = new T.Vector3(), A = [new T.Vector3(), new T.Vector3()], B = [new T.Vector3(), new T.Vector3()], tan = Math.tan(14 * PI / 180);
  const roam = createRoam(canvas.parentNode, { eye, look, still, size: () => ({ W, H }), changed: () => draw() });
  // What the map labels point at
  const landmarks = { village: new T.Vector3(-6.6, 4.6, -1.6), health: new T.Vector3(CLINIC[0], 5.4, CLINIC[1]), songs: new T.Vector3(STAGE[0], 2, STAGE[1]), contact: new T.Vector3(STEPS[0], 4.4, STEPS[1]), about: new T.Vector3(-5.6, 3, 0) }; for (const [id, p] of Object.entries(places)) if (p.stage !== 'village') landmarks[id] = p.at; { const [x, z] = bend(...STAGE); landmarks.songs.set(x, 2, z); }
  const TOUR = /^(gh|li)-|^(cross|songs)$/, wrap = a => a - Math.round(a / PI / 2) * PI * 2;
  /** A view as a subject, and the direction and distance it is seen from: views blend without ever turning inside out. */
  const seen = (e, l) => { const x = e.x - l.x, y = e.y - l.y, z = e.z - l.z, d = Math.hypot(x, y, z) || 1; return { d, yaw: Math.atan2(x, z), pitch: Math.asin(y / d) }; };
  const from = (o, l, d, yaw, pitch) => { const c = cos(pitch); o.set(l.x + d * sin(yaw) * c, l.y + d * sin(pitch), l.z + d * cos(yaw) * c); o.y = max(o.y, ground(o.x, o.z) + 1.1); };
  function blend(e, l, [e0, l0], [e1, l1], k, round) {
    const a = seen(e0, l0), b = seen(e1, l1);
    if (round) { const r0 = Math.hypot(l0.x, l0.z - MID), r1 = Math.hypot(l1.x, l1.z - MID), t0 = Math.atan2(l0.x, l0.z - MID), t = t0 + wrap(Math.atan2(l1.x, l1.z - MID) - t0) * k, r = r0 + (r1 - r0) * k; l.set(r * sin(t), l0.y + (l1.y - l0.y) * k, MID + r * cos(t)); } else l.lerpVectors(l0, l1, k);
    from(e, l, a.d + (b.d - a.d) * k, a.yaw + wrap(b.yaw - a.yaw) * k, a.pitch + (b.pitch - a.pitch) * k);
  }
  const range = () => { const half = max(5.6, min(12.5, 8.2 * camera.aspect)); return { half, max: max(0.8, 12.5 - half) }; };
  const pose = {
    village(o) { const narrow = W < 821, { half } = range(), d = half / (tan * camera.aspect), up = d * tan * (narrow ? 0.5 : 0.4); o[1].set(pan, 1.4 + up, 0); o[0].set(pan * 1.15 + mx * 1.6, 1.4 + up + d * 0.17 - my * 0.5, d); },
  };
  /** Frames a subject beside the text card: to its right on wide screens, below it on phones. */
  const shot = (o, x, y, z, w, h, { turn = 0, rise = 0.17, least = 0 } = {}) => {
    if (z > RING) { const [X, Z, a] = bend(x, z); x = X; z = Z; turn += a; }
    const narrow = W < 821, a = camera.aspect, d = max(least, w / (2 * tan * a * (narrow ? 0.94 : 0.74)), h / (2 * tan * (narrow ? 0.56 : 0.76))), side = narrow ? 0 : d * tan * a * 0.14, up = narrow ? d * tan * 0.24 : -d * tan * 0.02, c = cos(turn), s = sin(turn);
    o[1].set(x - side * c, y + up, z + side * s); o[0].set(o[1].x + s * d + mx * 1.1 * c, o[1].y + d * rise - my * 0.4, o[1].z + c * d - mx * 1.1 * s);
  };
  const scenes = { cross: o => shot(o, W < 821 ? 0 : 0.4, -7 + 2.3, ROAD_Z - 2.6, W < 821 ? 6.2 : 8.6, 5.6, { rise: 0.15 }), health: o => shot(o, CLINIC[0] + 1.6, 2.5, CLINIC[1], 13, 7.2, { turn: 0.12 }), plan: o => shot(o, CLINIC[0], 1.9, CLINIC[1] + 5, 8.4, 3.4, { rise: 0.26 }), songs: o => shot(o, STAGE[0], -7 + 3.9, STAGE[1], 12.5, 10.5), about: o => shot(o, -5.6, 1.7, -0.4, 9.5, 5.4, { rise: 0.14, turn: 0.1 }), contact: o => shot(o, STEPS[0] + 0.7, 2.3, STEPS[1], 10.5, 5.8, { turn: -0.08 }) };
  // A quarter fills the frame. On a phone only its heart does: [x, height, width, tall], then the phone's x and width.
  const quarters = { 'gh-ng-checkup': [-13.6, 11.4, 14.2, -12.6, 11], 'gh-plugins': [-31.9, 8.6, 15, -31.9, 11.6], 'gh-parohija': [-49.4, 6.4, 10, -50, 8.2], 'gh-crkva': [-60.3, 8.2, 12.6, -61, 8.6], 'gh-packages': [-76.3, 8.6, 14.6, -76.3, 11.6] };
  function stand(id, o) {
    if (quarters[id]) { const [x, h, w, px, pw] = quarters[id], narrow = W < 821; return shot(o, narrow ? px : x, -7 + h * 0.46 - 0.3, ROAD_Z - 4.4, narrow ? pw : w, h, { rise: 0.16, least: narrow ? 22 : 19 }); }
    if (pose[id]) return pose[id](o); if (scenes[id]) return scenes[id](o);
    const f = places[id], wide = id === 'li-bmoffice', h = f.h + (wide ? 5.6 : 3.4); shot(o, f.x, -7 + h * 0.46 - 0.3, f.z, wide ? 12 : 7.5, h, { rise: 0.16, least: camera.aspect < 0.8 ? 22 : 19 });
  }
  function aim() {
    if (roam.on) return roam.aim(eyeTo, lookTo);
    if (focus) {
      const f = places[focus], { x, z } = f.at, narrow = W < 821, tall = f.h != null, big = focus === 'faith' || focus === 'basketball', d = (tall ? 13 + f.h * 1.7 : big ? 15 : focus === 'dog' ? 4.6 : focus === 'family' ? (narrow ? 8.4 : 6.6) : 9) * max(1, 0.8 / camera.aspect), side = narrow ? 0 : d * tan * camera.aspect * 0.36;
      const cy = tall ? -7 + (f.h + 1.6) * 0.5 : f.y * (focus === 'faith' ? 0.72 : focus === 'family' ? 0.3 : 0.45); lookTo.set(x - side, cy + (narrow ? -d * 0.07 : 0.2), z); eyeTo.set(x - side + 1, lookTo.y + d * 0.2, z + d); return;
    }
    const u = trip(), i = min(order.length - 2, Math.floor(u)), a = order[i], b = order[i + 1], road = a.slice(0, 3) === b.slice(0, 3) && /^(gh|li)-/.test(a); let k = u - i;
    k = still ? Math.round(k) : road ? k * 0.5 + smooth(0.1, 0.9, k) * 0.5 : smooth(0.2, 0.8, k); stand(a, A); stand(b, B); blend(eyeTo, lookTo, A, B, k, TOUR.test(a) && TOUR.test(b));
    if (!road && !still) { const far = max(0, A[1].distanceTo(B[1]) - 14), up = min(17, far * 0.22) * sin(PI * k); eyeTo.y += up; lookTo.y += up * 0.4; }
    lookTo.y = max(lookTo.y, ground(lookTo.x, lookTo.z) - 0.6);
  }
  const snap = () => { pan = panTo; aim(); eye.copy(eyeTo); look.copy(lookTo); light = lightTo = roam.on ? lightTo : seen(eye, look).yaw; };
  function resize() { W = canvas.clientWidth; H = canvas.clientHeight; renderer.setSize(W, H, false); picture?.size(W, H, ratio); camera.aspect = W / H; camera.updateProjectionMatrix(); const m = range().max; panTo = max(-m, min(m, panTo)); snap(); draw(); }
  function animate() {
    const t = time, l = level(); beat += (l.low - beat) * 0.25; const want = playing() ? 1 : 0; v.amp.button.material.color.set(want ? 0x35d07a : 0xe8362f); v.amp.button.position.y = want ? 0.05 : 0.07; if (party !== want) { party = still || abs(want - party) < 0.01 ? want : party + (want - party) * 0.035; dusk(); } strings.set(t, party, beat, 1 / renderer.toneMappingExposure, H * renderer.getPixelRatio() / 2 / tan);
    v.shirts.forEach((s, i) => s.rotation.x = 0.13 * sin(t * 1.7 + i * 0.8) + beat * 0.5 * sin(t * 6 + i)); v.crowns.forEach((c, i) => { c.rotation.z = 0.025 * sin(t + i); c.scale.setScalar(1 + beat * 0.1); });
    people.animate(t, beat, still); santa.animate(t, still); v.hens.forEach((h, i) => h.rotation.z = -1.5 * smooth(0.55, 0.9, sin(t * 1.3 + i * 2.1)) + 0.1 * sin(t * 5 + i));
    v.smoke.forEach((s, i) => { const k = (t * 0.14 + i / 4) % 1; s.position.set(1.1 + k * 0.8, 4 + k * 2.2, -0.5); s.scale.setScalar(0.6 + k * 1.8); s.material.opacity = 0.8 * (1 - k); });
    v.basketball.position.y = 0.4 + abs(sin(t * 2.6)) * (0.9 + beat); v.basketball.rotation.x = t; v.strings.forEach((s, i) => s.position.x = (i - 2.5) * 0.018 + beat * 0.02 * sin(t * 90 + i)); v.rings.forEach((r, i) => { const k = (t * 0.6 + i / 3) % 1; r.scale.setScalar(0.7 + k * 2.4); r.material.opacity = min(1, beat * 1.5) * (1 - k); });
    v.swings.forEach((s, i) => s.rotation.x = 0.45 * sin(t * 1.9 + i * 1.3)); v.sails.rotation.z = -t * (0.5 + beat); v.beeList.forEach((b, i) => { const a = t * (1.6 + i * 0.2) + i * 2; b.position.set(cos(a) * (0.7 + i * 0.12), 0.3 * sin(t * 3 + i), sin(a) * 0.6); b.rotation.y = -a - PI / 2; }); v.ducks.forEach((d, i) => { const a = t * 0.25 + i * 2.6; d.position.set(cos(a) * 1.2, 0.2 + 0.015 * sin(t * 3 + i), sin(a) * 0.5); d.rotation.y = -a - PI / 2; });
    const [fx, fz] = unbend(look.x, look.z); kit.uniforms.time.value = still ? 0 : t; sites.animate(t, beat, bins(), still, { x: fx, z: fz }); small.animate(t, beat, still); extra.lambs.forEach((h, i) => h.rotation.z = -0.8 * smooth(0.2, 0.8, sin(t * 0.8 + i * 2))); roads.rolling.forEach(g => g.rotation.z = t * 0.5); roads.rocket.position.y = 0.7 + 0.06 * sin(t * 2) + beat * 0.6; const run = (t * 3.2) % (END - 6); { const [x, z, a] = bend(4 + run, ROAD_Z + 0.6); roads.car.position.x = x; roads.car.position.z = z - ROAD_Z - 0.6; roads.car.rotation.y = a; } roads.car.scale.setScalar(smooth(0, 2, run) * (1 - smooth(END - 8, END - 6, run)) || 0.001); weather.move(t, look, beat);
    roads.turning.forEach((g, i) => g.rotation.y = still ? 0 : 0.7 * sin(t * 0.9 + i)); roads.swaying.forEach((g, i) => g.rotation.z = 0.05 * sin(t * 1.2 + i) + beat * 0.12 * sin(t * 6)); roads.jib.rotation.y = 0.35 * sin(t * 0.25);
    clouds.forEach(c => { const a = c.userData.a + t * 0.004; c.position.set(165 * sin(a), c.userData.y, MID + 165 * cos(a)); c.rotation.y = a; }); birds.forEach(b => { const { i, wings } = b.userData, a = t * 0.12 + i * 0.16; b.position.set(24 * cos(a) + i, 14 + sin(a * 3 + i), -16 + 15 * sin(a)); b.rotation.y = -a + PI; wings.forEach((w, s) => w.rotation.z = (s ? 1 : -1) * 0.5 * sin(t * 7 + i)); });
    const down = smooth(15, 23, fz), low = down > 0.5, cx = low ? look.x : 0, cy = -7 * down, cz = low ? look.z : 0, lit = bend(fx, ROAD_Z - 1);
    home.forEach(([x, y, z, p], i) => { dummy.position.set(cx + x + sin(t * 0.4 + p) * 0.8, cy + y + sin(t * 0.7 + p * 2) * 0.4 + beat * 1.5 * sin(p * 5), cz + z + cos(t * 0.3 + p) * 0.6); dummy.scale.setScalar(0.55 + 0.35 * sin(t * 2 + p) + l.high * 1.1); dummy.updateMatrix(); flies.setMatrixAt(i, dummy.matrix); }); flies.instanceMatrix.needsUpdate = true;
    const side = down < 0.5 && abs(look.x) > 11; lamp.intensity = (dark ? 1 : party * 0.8) * (down > 0.5 ? 13 : 24); lamp.position.set(low ? lit[0] : side ? look.x + 4 : -4.6, low ? -3.9 : side ? 3.4 : 2, low ? lit[1] : side ? look.z + 6 : 1.4);
  }
  function render() {
    if (!W || !H) return; // Hidden behind the text version.
    camera.position.copy(eye); camera.lookAt(look); camera.updateMatrixWorld(); stars.position.copy(eye); const d = eye.distanceTo(look); const far = roam.on ? max(1, d / 34) : 1; scene.fog.near = d + 4 * far * far; scene.fog.far = d + 62 * far; clouds.forEach(c => c.visible = eye.y < 40);
    // What the fog hides is not drawn
    hedges.visible = roam.on;
    if (!roam.on || roam.dist < 60) for (const g of groups) g.visible = (!g.userData.season || g.userData.season === season()) && eye.distanceTo(g.position) < scene.fog.far + 8; else for (const g of groups) g.visible = !g.userData.season || g.userData.season === season();
    if (abs(far - reach) > 0.04) { reach = far; const k = min(far, 5.5); Object.assign(sun.shadow.camera, { left: -23 * k, right: 23 * k, top: 22 * k, bottom: -18 * k, far: 75 * k }); sun.shadow.camera.updateProjectionMatrix(); sun.shadow.normalBias = 0.04 * k; picture?.reach(k); }
    const sx = Math.round(look.x), sz = Math.round(look.z), sy = ground(sx, sz); sun.target.position.set(sx, sy, sz); const up = min(reach, 5.5); { const c = cos(light), s = sin(light); sun.position.set(sx + (-19 * c + 14 * s) * up, sy + 14.5 * up, sz + (19 * s + 14 * c) * up); } sky.dome.position.copy(eye); sky.dome.rotation.y = light; renderer.info.autoReset = false; renderer.info.reset(); picture ? picture.render() : renderer.render(scene, camera);
    const here = order[Math.round(trip())], now = /^(gh|li)-/.exec(here)?.[1] ?? here;
    onFrame(places, now, here, at => { q.copy(at).project(camera); return { x: (q.x + 1) / 2 * W, y: (1 - q.y) / 2 * H, on: q.z < 1 && abs(q.x) < 1 }; }, W, roam.on ? roam.dist : 0, landmarks, Math.hypot(roam.at[0], roam.at[1]) < 20);
  }
  function draw() { if (still && !queued) { queued = true; requestAnimationFrame(() => { queued = false; snap(); animate(); render(); }); } }
  function tick(now) {
    const raw = now - last, dt = min(0.05, raw / 1000); last = now; if (!visible || document.hidden) return;
    if (!fixed && ++frames > 30 && raw < 500) { slow += raw > 30 ? 1 : -1; slow = max(0, slow); if (slow > 60 && picture) { picture = null; slow = 0; } else if (slow > 60 && ratio > 1) { ratio = max(1, ratio - 0.5); renderer.setPixelRatio(ratio); renderer.setSize(W, H, false); slow = 0; } }
    time += dt; const k = 1 - exp(-dt * 4.5); pan += (panTo - pan) * k * 2; roam.tick(dt); aim(); const q2 = roam.on ? 1 - exp(-dt * 8) : k, a = seen(eye, look), b = seen(eyeTo, lookTo);
    look.lerp(lookTo, q2); from(eye, look, a.d + (b.d - a.d) * q2, a.yaw + wrap(b.yaw - a.yaw) * q2, a.pitch + (b.pitch - a.pitch) * q2); if (!roam.on) lightTo = b.yaw; light += wrap(lightTo - light) * k; animate(); render();
  }
  const ro = new ResizeObserver(resize); const io = new IntersectionObserver(e => visible = e[0].isIntersecting); io.observe(canvas);
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', theme); const themeWatch = new MutationObserver(theme); themeWatch.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  let down = null; const ray = new T.Raycaster();
  canvas.addEventListener('pointerdown', e => { roam.down(e); down = { x: e.clientX, y: e.clientY, pan: panTo, last: e.clientX }; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => {
    const mouse = e.pointerType === 'mouse'; mx = mouse ? e.offsetX / W * 2 - 1 : 0; my = mouse ? e.offsetY / H * 2 - 1 : 0; if (mouse && !down) { ray.setFromCamera(new T.Vector2(mx, -my), camera); canvas.style.cursor = ray.intersectObjects([v.amp.hit, ...roads.taps]).length ? 'pointer' : ''; } if (roam.on) return roam.drag(e); if (!down || focus) return;
    if (trip() < 0.5) { const { half, max: m } = range(); panTo = max(-m, min(m, down.pan - (e.clientX - down.x) / W * half * 2)); draw(); } else { onDrag((e.clientX - down.last) / W); down.last = e.clientX; }
  });
  canvas.addEventListener('pointercancel', e => { roam.up(e); down = null; });
  canvas.addEventListener('pointerup', e => {
    roam.up(e); if (down && e.button === 0 && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 6) { ray.setFromCamera(new T.Vector2(e.offsetX / W * 2 - 1, 1 - e.offsetY / H * 2), camera); if (santa.met(ray, camera.position)) { onSanta(); down = null; return; } const seen = o => !o || (o.visible && seen(o.parent)); let o = ray.intersectObjects(scene.children).find(h => seen(h.object)); if (o?.object.userData.tap) { o.object.userData.tap(o); draw(); down = null; return; } o = o?.object; while (o && !o.userData.id) o = o.parent; const id = o?.userData.id; onPick(id); }
    down = null;
  });
  sites.loaded = draw; await step(0.82); await sites.ready; await step(0.9); theme(); W = canvas.clientWidth; H = canvas.clientHeight; camera.aspect = W / H; camera.updateProjectionMatrix(); snap(); try { await renderer.compileAsync(scene, camera); } catch {} await step(0.97); resize(); ro.observe(canvas); animate(); render(); if (!still) renderer.setAnimationLoop(tick);
  return { jump() { renderer.setAnimationLoop(null); snap(); animate(); render(); }, focus(id) { focus = id; draw(); }, draw, slide(i) { sites.slides.go(i); draw(); }, onSlide(f) { sites.slides.changed = f; },
    roam: { start() { focus = null; roam.start(); }, stop() { roam.stop(); draw(); }, whole() { roam.whole(); lightTo = 0.28; }, zoom: roam.zoom, turn: roam.turn, get dist() { return roam.dist; }, get at() { return roam.at; }, fly(id) { const p = landmarks[id] ?? places[id]?.at; const yaw = id === 'songs' ? STAGE[0] / TURN : places[id]?.turn ?? 0; lightTo = yaw; if (p) roam.fly(p.x, p.z, { 'gh-ng-checkup': 30, 'gh-plugins': 26, 'gh-packages': 26, 'gh-parohija': 19, 'gh-crkva': 21, health: 24, songs: 30, contact: 20, village: 30, about: 14, dog: 5, family: 9, faith: 26, basketball: 15 }[id] ?? (id in spots ? 10 : 20), id === 'dog' ? 0.4 : id === 'gh-ng-checkup' ? 4.6 : undefined, yaw); } }, season: theme, info: () => renderer.info.render, spot(o) { o.getWorldPosition(q).project(camera); return { x: (q.x + 1) / 2 * W, y: (1 - q.y) / 2 * H }; }, roamAt: (...at) => roam.fly(...at), targets: { santa: santa.hit, signs: roads.taps }, ampAt() { v.amp.button.getWorldPosition(q).project(camera); return { x: (q.x + 1) / 2 * W, y: (1 - q.y) / 2 * H }; } };
}
