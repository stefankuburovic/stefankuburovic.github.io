// Strings of lights on the houses and between the street lamps. They burn while the song plays. The churches carry none.
import * as T from 'three';
import { cos, PI, max, min, smooth } from './kit.js';

const COLORS = [0xff5140, 0xffc531, 0x49d670, 0x46a8ff, 0xff7ac0];

export function buildLights(kit, scene, rich) {
  const at = [], colors = [], seeds = [], a = new T.Vector3(), b = new T.Vector3(), c = new T.Color();
  for (const { group, from, to, sag } of kit.strands) {
    group.updateWorldMatrix(true, false); a.set(...from).applyMatrix4(group.matrixWorld); b.set(...to).applyMatrix4(group.matrixWorld);
    const n = max(2, Math.round(a.distanceTo(b) / 0.3)); for (let i = 0; i < n; i++) { const k = (i + 0.5) / n, j = seeds.length; at.push(a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k - sag * 4 * k * (1 - k), a.z + (b.z - a.z) * k); c.set(COLORS[j % 5]); colors.push(c.r, c.g, c.b); seeds.push((j * 2.4) % (PI * 2)); }
  }
  const uniforms = { ...T.UniformsUtils.clone(T.UniformsLib.fog), uTime: { value: 0 }, uOn: { value: 0 }, uBeat: { value: 0 }, uGain: { value: 1 }, uSize: { value: 1 } }, count = seeds.length;
  // Soft waves, about one in two seconds: lively, but never a flash
  const wave = 'attribute vec3 tone; attribute float seed; uniform float uTime, uOn, uBeat; varying vec3 vC; float burn(){ return uOn * (.62 + .3 * sin(uTime * 3. + seed) + .3 * uBeat); }';
  const bulb = new T.IcosahedronGeometry(0.062, 1); for (const [name, list, n] of [['tone', colors, 3], ['seed', seeds, 1]]) bulb.setAttribute(name, new T.InstancedBufferAttribute(new Float32Array(list), n));
  const bulbs = new T.InstancedMesh(bulb, new T.ShaderMaterial({ uniforms, fog: true,
    vertexShader: wave + '\n#include <fog_pars_vertex>\nvoid main(){ vec4 mvPosition = modelViewMatrix * instanceMatrix * vec4(position, 1.); float k = burn(); vC = mix(tone * .42 + .06, tone * (.7 + k * 1.3) + .22 * k, uOn); gl_Position = projectionMatrix * mvPosition;\n#include <fog_vertex>\n}',
    fragmentShader: 'uniform float uGain, uOn; varying vec3 vC;\n#include <fog_pars_fragment>\nvoid main(){ gl_FragColor = vec4(vC * mix(1., uGain, uOn), 1.);\n#include <fog_fragment>\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' }), count);
  const m = new T.Matrix4(); for (let i = 0; i < count; i++) bulbs.setMatrixAt(i, m.makeTranslation(at[i * 3], at[i * 3 + 1], at[i * 3 + 2]));
  const points = new T.BufferGeometry(); for (const [name, list, n] of [['position', at, 3], ['tone', colors, 3], ['seed', seeds, 1]]) points.setAttribute(name, new T.Float32BufferAttribute(list, n));
  const halos = new T.Points(points, new T.ShaderMaterial({ uniforms, fog: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    vertexShader: wave + 'uniform float uSize, fogNear, fogFar; void main(){ vec4 p = modelViewMatrix * vec4(position, 1.); p.z += .1; vC = tone * burn() * (1. - smoothstep(fogNear, fogFar, -p.z)); gl_Position = projectionMatrix * p; gl_PointSize = max(3., uSize * .95 / -p.z); }',
    fragmentShader: `uniform float uGain; varying vec3 vC; void main(){ float d = length(gl_PointCoord - .5) * 2., k = max(0., 1. - d); gl_FragColor = vec4(vC * k * k * ${rich ? '.6' : '.3'} * uGain, 1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` }));
  for (const o of [bulbs, halos]) { o.frustumCulled = false; o.raycast = () => {}; scene.add(o); } bulbs.userData.flat = true; halos.visible = false;
  return { count, /** on: 0 to 1; gain makes up for the darker picture; size: pixels for one metre at one metre. */ set(t, on, beat, gain, size) { uniforms.uTime.value = t; uniforms.uOn.value = on; uniforms.uBeat.value = min(1, beat); uniforms.uGain.value = gain; uniforms.uSize.value = size; halos.visible = on > 0.01; } };
}

/** Records where lights hang; called while the houses are built. */
export function hangLights(kit, { lamps, ROAD_Z, bend, ground, CHURCH }) {
  const all = [...lamps].sort((a, b) => a - b), top = x => { const [X, Z] = bend(x, ROAD_Z - 1.75); return [X, ground(X, Z) + 2.95, Z]; };
  all.slice(1).forEach((x, i) => { const w = all[i]; if (x - w > 8.5 || (w < CHURCH + 5 && x > CHURCH - 5)) return; const p = top(w), q = top(x); kit.strands.push({ group: kit.scene, from: p, to: q, sag: 0.3 }); });
  // Across the green: from the house to the windmill, and on to the basketball court
  const over = (x, y, z) => [x, ground(x, z) + y, z], mill = over(0.6, 3.6, -13.6); for (const [from, to] of [[over(-4.35, 3.65, -2.35), mill], [mill, over(8, 3.9, -0.7)]]) kit.strands.push({ group: kit.scene, from, to, sag: 0.5 });
}
