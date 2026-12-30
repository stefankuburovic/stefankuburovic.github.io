// The ng-checkup billboard: a run in the terminal, then the report it writes.
// Everything on it comes from the published example report (RealWorld app on Angular 12).
import * as T from 'three';
const W = 1024, H = 640, LOOP = 17, font = (s, w = 400) => `${w} ${s}px ui-monospace,Menlo,Consolas,monospace`;
const rows = [['Angular version & tooling', 0], ['Deprecated APIs', 2], ['Third-party compatibility', 2], ['Change detection & zoneless', 0], ['Components & templates', 0], ['State management', 1], ['Architecture', 2], ['Testing', 0], ['Type safety', 0], ['Security', 0], ['Circular dependencies', 2]];
const grade = [['POOR', '#ff6b6b'], ['FAIR', '#ffb74a'], ['GOOD', '#4fd6a0']], SCORE = 53, cmd = 'npx ng-checkup-cli --report checkup.html';

export function createScreen(report) {
  const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = W; c.height = H;
  const map = new T.CanvasTexture(c); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 8; let last = -1;
  const clamp = k => Math.max(0, Math.min(1, k)), ease = k => k * k * (3 - 2 * k);
  function terminal(t) {
    g.fillStyle = '#0d1117'; g.fillRect(0, 0, W, H); ['#ff5f57', '#febc2e', '#28c840'].forEach((k, i) => { g.fillStyle = k; g.beginPath(); g.arc(34 + i * 30, 32, 9, 0, 7); g.fill(); });
    const n = Math.floor(clamp(t / 1.8) * cmd.length); g.textBaseline = 'middle'; g.textAlign = 'left'; g.font = font(28, 700); g.fillStyle = '#e6edf3'; g.fillText('$ ' + cmd.slice(0, n) + (t < 2.2 && t % 0.8 < 0.5 ? '▌' : ''), 32, 82);
    rows.forEach(([name, k], i) => { if (t < 2.4 + i * 0.3) return; const y = 136 + i * 42; g.font = font(26, 700); g.fillStyle = grade[k][1]; g.fillText(grade[k][0], 32, y); g.fillStyle = '#e6edf3'; g.font = font(26); g.fillText(name, 120, y); });
    const k = ease(clamp((t - 5.9) / 1.4)); if (t < 5.7) return; const x = 806, y = 340, a = -Math.PI / 2;
    g.lineWidth = 26; g.lineCap = 'round'; g.strokeStyle = '#26303b'; g.beginPath(); g.arc(x, y, 124, 0, 7); g.stroke(); g.strokeStyle = '#ffb74a'; g.beginPath(); g.arc(x, y, 124, a, a + Math.PI * 2 * SCORE / 100 * k + 0.001); g.stroke();
    g.textAlign = 'center'; g.fillStyle = '#ffffff'; g.font = font(92, 800); g.fillText(Math.round(SCORE * k), x, y - 4); g.font = font(26); g.fillStyle = '#9aa7b4'; g.fillText('/ 100', x, y + 58);
  }
  function page(t, alpha) { const im = report.image; if (!im?.width) return; const h = H * im.width / W, y = ease(clamp((t - 1.2) / 6)) * (im.height - h); g.globalAlpha = alpha; g.drawImage(im, 0, y, im.width, h, 0, 0, W, H); g.globalAlpha = 1; }
  /** Draws second t of the loop, at most 15 times a second. */
  function draw(t, still) {
    const s = still ? 8 : t % LOOP, f = Math.floor(s * 15); if (f === last) return; last = f;
    terminal(s > 16.2 ? 0 : s); if (s > 8.6) page(s - 8.6, Math.min(clamp((s - 8.6) / 0.5), 1 - clamp((s - 16.2) / 0.6)));
    map.needsUpdate = true;
  }
  draw(0, true); return { map, draw };
}

/** Pages of a site that slide past on a billboard. They turn by themselves until someone picks one. */
export function createSlides(textures, w = 1100, h = 690) {
  const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = w; c.height = h; const map = new T.CanvasTexture(c); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 8;
  let now = 0, from = 0, since = null, held = -99, clock = 0, stamp = ''; const STAY = 6.5;
  const image = i => textures[i].image, blit = (i, x) => { const im = image(i); if (im?.width) g.drawImage(im, x, 0, w, h); };
  const api = { map, get now() { return now; }, changed: null,
    go(i, byHand = true) { if (byHand) held = clock; if (i === now) return; from = now; now = (i + textures.length) % textures.length; since = clock; api.changed?.(now); },
    draw(t, still) {
      clock = t; since ??= t - 0.7; if (!still && t - since > STAY && t - held > 20) api.go(now + 1, false); const k = still ? 1 : Math.min(1, (t - since) / 0.7), e = 1 - (1 - k) ** 3, bar = still || t - held < 20 ? 0 : Math.min(1, (t - since) / STAY), key = `${now}${e.toFixed(3)}${(bar * 60) | 0}${!!image(now)?.width}`; if (key === stamp) return; stamp = key;
      g.fillStyle = '#fbf7f0'; g.fillRect(0, 0, w, h); const d = (now > from) !== (Math.abs(now - from) > 2) ? 1 : -1; if (e < 1) blit(from, -d * e * w); blit(now, d * (1 - e) * w); if (bar) { g.fillStyle = '#b8862f'; g.fillRect(0, h - 9, w * bar, 9); } map.needsUpdate = true;
    } };
  return api;
}
