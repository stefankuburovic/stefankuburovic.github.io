// Stefan's own song. It streams from an <audio> element, so nothing is loaded before the first press of play.
export const song = { title: 'Little Gold', file: 'little-gold.mp3', length: 199 };
let ctx, analyser, bins, audio;

export const music = {
  playing: false, onchange() {}, ontime() {},
  get time() { return audio?.currentTime ?? 0; },
  /** Builds the player on the first press: browsers allow sound only from there. */
  open() {
    if (audio) return;
    audio = new Audio(new URL(song.file, import.meta.url)); audio.preload = 'metadata';
    ctx = new AudioContext(); analyser = ctx.createAnalyser(); analyser.fftSize = 512; analyser.smoothingTimeConstant = 0.75; analyser.minDecibels = -82; analyser.maxDecibels = -20;
    bins = new Uint8Array(analyser.frequencyBinCount); const gain = ctx.createGain(); gain.gain.value = 0.7;
    ctx.createMediaElementSource(audio).connect(analyser).connect(gain).connect(ctx.destination);
    const set = on => { this.playing = on; this.onchange(); };
    audio.onplay = () => set(true); audio.onpause = () => set(false); audio.onended = () => { audio.currentTime = 0; set(false); }; audio.ontimeupdate = () => this.ontime();
  },
  async toggle() {
    this.open(); if (this.playing) return audio.pause();
    ctx.resume(); await audio.play().catch(error => { console.error(error); this.playing = false; this.onchange(); });
  },
  seek(t) { this.open(); audio.currentTime = t; this.ontime(); },
  bins() { if (!this.playing) return null; analyser.getByteFrequencyData(bins); return bins; },
  /** Loudness of the low and high part of the track, each 0 to 1. */
  level() {
    const b = this.bins(); if (!b) return { low: 0, high: 0 };
    const mean = (from, to) => { let s = 0; for (let i = from; i < to; i++) s += b[i]; return s / (to - from) / 255; };
    return { low: mean(1, 6), high: mean(6, 50) };
  },
};
