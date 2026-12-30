// Free roam: walk with the keyboard, drag to move, turn with the right button or two fingers, zoom until the whole land fits.
import { ground, MID, sin, cos, max, min, PI, exp } from './kit.js';
const TAN = Math.tan(14 * PI / 180), NEAR = 5, FAR = 480;

export function createRoam(view, { eye, look, size, changed, still }) {
  let on = false; const p = { x: 0, z: 0, dist: 20, yaw: 0, pitch: 0.4, lift: 1.4 }, keys = new Set(), fingers = new Map();
  const tidy = () => { const r = Math.hypot(p.x, p.z - MID), k = min(1, 66 / (r || 1)); p.x *= k; p.z = MID + (p.z - MID) * k; p.dist = max(NEAR, min(FAR, p.dist)); p.pitch = max(0.07, min(1.45, p.pitch)); changed(); };
  const move = (right, ahead) => { p.x += cos(p.yaw) * right - sin(p.yaw) * ahead; p.z += -sin(p.yaw) * right - cos(p.yaw) * ahead; tidy(); };
  const zoom = k => { const before = p.dist; p.dist = max(NEAR, min(FAR, p.dist * k)); if (k > 1 && before > 30) p.pitch += (0.95 - p.pitch) * min(1, (p.dist / before - 1) * 1.2); tidy(); };
  const turn = (a, b) => { p.yaw += a; p.pitch += b; tidy(); };
  const api = {
    get on() { return on; }, get dist() { return p.dist; }, get at() { return [p.x, p.z, p.yaw, p.pitch]; }, move, zoom, turn,
    start() { if (on) return; on = true; p.x = look.x; p.z = look.z; p.dist = eye.distanceTo(look); p.yaw = Math.atan2(eye.x - look.x, eye.z - look.z); p.pitch = Math.asin(max(-1, min(1, (eye.y - look.y) / p.dist))); p.lift = max(1.2, look.y - ground(p.x, p.z)); tidy(); },
    stop() { on = false; keys.clear(); fingers.clear(); },
    whole() { const { W, H } = size(); p.x = 0; p.z = MID + 5; p.lift = 0; p.yaw = 0.28; p.pitch = W > H ? 0.68 : 0.95; p.dist = min(FAR, max(158, (W > H ? 54 : 47) / (TAN * W / H) + 18)); tidy(); },
    fly(x, z, dist = 17, lift = 1.8, yaw = 0) { p.x = x; p.z = z; p.lift = lift; p.dist = dist; p.yaw = yaw; p.pitch = 0.26; tidy(); },
    aim(eyeTo, lookTo) { const c = cos(p.pitch); lookTo.set(p.x, ground(p.x, p.z) + p.lift, p.z); eyeTo.set(p.x + p.dist * sin(p.yaw) * c, lookTo.y + p.dist * sin(p.pitch), p.z + p.dist * cos(p.yaw) * c); eyeTo.y = max(eyeTo.y, ground(eyeTo.x, eyeTo.z) + 0.7); },
    tick(dt) { if (!on || !keys.size) return; const has = (...k) => k.some(c => keys.has(c)) ? 1 : 0, v = max(7, p.dist * 0.75) * (has('ShiftLeft', 'ShiftRight') ? 2.2 : 1) * dt; const r = has('KeyD', 'ArrowRight') - has('KeyA', 'ArrowLeft'), a = has('KeyW', 'ArrowUp') - has('KeyS', 'ArrowDown'), t = has('KeyE') - has('KeyQ'); if (r || a) move(r * v, a * v); if (t) turn(-t * dt * 1.5, 0); },
    /** Returns true when roaming handled the pointer. */
    down(e) { if (!on) return false; fingers.set(e.pointerId, { x: e.clientX, y: e.clientY, turn: e.button === 2 || e.shiftKey || e.ctrlKey }); return true; },
    drag(e) {
      const f = fingers.get(e.pointerId); if (!on || !f) return; const dx = e.clientX - f.x, dy = e.clientY - f.y, { H } = size(), unit = 2 * TAN * p.dist / H;
      if (fingers.size > 1) { const o = [...fingers].find(([id]) => id !== e.pointerId)[1], was = Math.hypot(f.x - o.x, f.y - o.y), is = Math.hypot(e.clientX - o.x, e.clientY - o.y); if (is > 10) zoom(was / is); turn(-dx * 0.0025, dy * 0.0025); }
      else if (f.turn) turn(-dx * 0.005, dy * 0.004); else move(-dx * unit, dy * unit / max(0.35, sin(p.pitch)));
      f.x = e.clientX; f.y = e.clientY;
    },
    up(e) { fingers.delete(e.pointerId); },
  };
  view.addEventListener('wheel', e => { if (!on) return; e.preventDefault(); e.shiftKey ? turn(e.deltaX * 0.002 + e.deltaY * 0.002, 0) : zoom(exp(max(-60, min(60, e.deltaY * (e.deltaMode ? 20 : 1))) * 0.0032)); }, { passive: false });
  view.addEventListener('contextmenu', e => { if (on) e.preventDefault(); });
  const used = /^(Key[WASDQE]|Arrow\w+|Shift\w+)$/;
  addEventListener('keydown', e => { if (!on || e.metaKey || e.altKey || e.ctrlKey) return; if (e.key === '+' || e.key === '=') return zoom(0.8); if (e.key === '-') return zoom(1.25); if (!used.test(e.code)) return; if (e.code.startsWith('Arrow')) e.preventDefault(); keys.add(e.code); if (still) api.tick(0.12); });
  addEventListener('keyup', e => keys.delete(e.code)); addEventListener('blur', () => keys.clear());
  return api;
}
