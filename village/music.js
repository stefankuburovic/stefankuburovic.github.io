// Placeholder track: a plucked-string loop computed in the browser (Karplus-Strong).
// To use a real song, replace buildLoop() with fetch + decodeAudioData; the analyser stays.
let ctx, gain, source, analyser, bins;
const chords = [[45, 52, 57, 60, 64], [41, 48, 57, 60, 65], [48, 55, 60, 64, 67], [43, 50, 59, 62, 67]];
const pattern = [0, 2, 3, 4, 3, 2, 1, 3];

function buildLoop(ctx) {
  const rate = ctx.sampleRate, step = 60 / 88 / 2, count = chords.length * 2 * pattern.length;
  const length = Math.round(step * count * rate), buffer = ctx.createBuffer(1, length, rate), out = buffer.getChannelData(0);
  for (let n = 0; n < count; n++) {
    const chord = chords[Math.floor(n / (pattern.length * 2))], midi = chord[pattern[n % pattern.length]];
    const period = Math.round(rate / (440 * 2 ** ((midi - 69) / 12)));
    const string = Float32Array.from({ length: period }, () => Math.random() * 2 - 1);
    for (let i = period - 1; i > 0; i--) string[i] = (string[i] + string[i - 1]) / 2;
    const start = Math.round(n * step * rate), loud = n % 8 === 0 ? 0.42 : 0.26;
    for (let i = 0, p = 0; i < rate * 2.4; i++) {
      const next = (p + 1) % period, v = string[p];
      string[p] = (v + string[next]) * 0.498;
      out[(start + i) % length] += v * loud * Math.min(1, (rate * 2.4 - i) / (rate * 0.3));
      p = next;
    }
  }
  return buffer;
}

export const music = {
  playing: false,
  async toggle() {
    if (!ctx) {
      ctx = new AudioContext();
      analyser = ctx.createAnalyser(); analyser.fftSize = 512; analyser.smoothingTimeConstant = 0.75;
      bins = new Uint8Array(analyser.frequencyBinCount);
      gain = ctx.createGain(); gain.gain.value = 0.7;
      source = ctx.createBufferSource(); source.buffer = buildLoop(ctx); source.loop = true;
      source.connect(analyser).connect(gain).connect(ctx.destination); source.start();
      await ctx.resume(); this.playing = true;
    } else if (this.playing) { this.playing = false; await ctx.suspend(); }
    else { await ctx.resume(); this.playing = true; }
  },
  bins() { if (!this.playing) return null; analyser.getByteFrequencyData(bins); return bins; },
  /** Loudness of the low and high part of the track, each 0 to 1. */
  level() {
    const b = this.bins(); if (!b) return { low: 0, high: 0 };
    const mean = (from, to) => { let s = 0; for (let i = from; i < to; i++) s += b[i]; return s / (to - from) / 255; };
    return { low: mean(1, 6), high: mean(6, 50) };
  },
};
