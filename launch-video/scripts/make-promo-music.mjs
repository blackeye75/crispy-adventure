// Writes public/promo-music.wav: an original 68-second upbeat track, 112 bpm, 32 bars of A – E – F#m – D.
// Groove from bar 2, a breakdown in bars 10–11 (pads and a riser), and the drop at bar 12 (25.71 s), where the
// promo video's logo lands. Run: node scripts/make-promo-music.mjs
import { writeFileSync } from "node:fs";

const RATE = 44100, BPM = 112, BEAT = 60 / BPM, BAR = 4 * BEAT, BARS = 32, SECONDS = BARS * BAR;
export const DROP_SECONDS = 12 * BAR;
const out = new Float32Array(Math.round(RATE * SECONDS));
const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);
let seed = 23;
const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
const add = (start, k, v) => { if (start + k < out.length) out[start + k] += v; };

/** A plucked string (Karplus–Strong), bright when `damp` is close to 1. */
function pluck(at, midi, gain, seconds = 0.9, damp = 0.994) {
  const n = Math.round(RATE / hz(midi));
  const line = Float32Array.from({ length: n }, rand);
  let i = 0;
  const start = Math.round(at * RATE);
  for (let k = 0; k < seconds * RATE; k++) {
    const next = (i + 1) % n;
    line[i] = (line[i] + line[next]) * 0.5 * damp;
    add(start, k, line[i] * gain);
    i = next;
  }
}
/** A soft synth pad: two detuned sines with a slow attack. */
function pad(at, midi, gain, seconds) {
  const start = Math.round(at * RATE), f = hz(midi);
  for (let k = 0; k < seconds * RATE; k++) {
    const t = k / RATE;
    const env = Math.min(1, t / 0.35) * Math.min(1, (seconds - t) / 0.4);
    add(start, k, (Math.sin(2 * Math.PI * f * t) + Math.sin(2 * Math.PI * f * 1.004 * t)) * 0.5 * gain * env);
  }
}
/** A round bass note: sine plus a little second harmonic, short release. */
function bass(at, midi, gain, seconds) {
  const start = Math.round(at * RATE), f = hz(midi);
  for (let k = 0; k < seconds * RATE; k++) {
    const t = k / RATE;
    const env = Math.min(1, t / 0.006) * Math.min(1, (seconds - t) / 0.05) * (0.75 + 0.25 * Math.exp(-t * 8));
    add(start, k, (Math.sin(2 * Math.PI * f * t) + 0.3 * Math.sin(4 * Math.PI * f * t)) * gain * env);
  }
}
function kick(at, gain) {
  const start = Math.round(at * RATE);
  let phase = 0;
  for (let k = 0; k < 0.28 * RATE; k++) {
    const t = k / RATE;
    phase += (2 * Math.PI * (48 + 110 * Math.exp(-t * 30))) / RATE;
    add(start, k, Math.sin(phase) * gain * Math.exp(-t * 13));
  }
}
function clap(at, gain) {
  const start = Math.round(at * RATE);
  let low = 0;
  for (let k = 0; k < 0.18 * RATE; k++) {
    const t = k / RATE;
    const noise = rand();
    low += (noise - low) * 0.35;
    const burst = t < 0.03 ? 1 - (Math.floor(t / 0.01) % 2) * 0.6 : 1; // three quick hits, like hands
    add(start, k, (noise - low) * gain * burst * Math.exp(-t * 22));
  }
}
function hat(at, gain, open = false) {
  const start = Math.round(at * RATE);
  let last = 0;
  for (let k = 0; k < (open ? 0.16 : 0.04) * RATE; k++) {
    const noise = rand();
    add(start, k, (noise - last) * gain * Math.exp((-k / RATE) * (open ? 22 : 95)));
    last = noise;
  }
}
/** A swell of noise that opens and gets louder into the next downbeat. */
function riser(from, to, gain) {
  const start = Math.round(from * RATE), length = Math.round((to - from) * RATE);
  let low = 0;
  for (let k = 0; k < length; k++) {
    const p = k / length;
    low += (rand() - low) * (0.01 + 0.3 * p * p);
    add(start, k, low * gain * p * p);
  }
}

// [bass, chord tones low to high] for A, E, F#m, D
const CHORDS = [[45, 57, 61, 64, 69], [40, 56, 59, 64, 68], [42, 57, 61, 66, 69], [38, 57, 62, 66, 69]];
const HOOK = [3, 2, 1, 2, 3, 1, 2, 0]; // which chord tone each eighth note plays
const RHYTHM = [1, 0, 1, 1, 0, 1, 1, 1]; // a little syncopation makes it stick

for (let bar = 0; bar < BARS; bar++) {
  const [root, ...tones] = CHORDS[bar % 4];
  const t0 = bar * BAR;
  const intro = bar < 2, breakdown = bar === 10 || bar === 11, drop = bar >= 12 && bar < 30, outro = bar >= 30;

  if (outro) {
    if (bar === 30) {
      tones.forEach((n, i) => pluck(t0 + i * 0.05, n + 12, 0.32, 3.4, 0.998));
      tones.forEach((n) => pad(t0, n, 0.05, 2 * BAR));
      bass(t0, root, 0.4, 2 * BAR);
      kick(t0, 0.9);
    }
    continue;
  }
  // the hook: plucked chord tones an octave up, every bar
  HOOK.forEach((tone, i) => RHYTHM[i] && pluck(t0 + i * BEAT / 2, tones[tone] + 12, intro || breakdown ? 0.2 : 0.26 + (i === 0 ? 0.06 : 0), 0.7, intro ? 0.990 : 0.994));
  // pads from the groove on; alone in the breakdown
  if (!intro) tones.forEach((n) => pad(t0, n, breakdown ? 0.07 : 0.04, BAR));

  if (intro) {
    for (let e = 1; e < 8; e += 2) hat(t0 + e * BEAT / 2, 0.1);
    continue;
  }
  if (breakdown) {
    if (bar === 11) {
      riser(t0, t0 + BAR, 0.55);
      for (let s = 0; s < 8; s++) clap(t0 + 2 * BEAT + s * BEAT / 4, 0.12 + 0.05 * s); // a roll into the drop
    }
    continue;
  }
  // groove (bars 2–9) and drop (bars 12–29)
  for (let b = 0; b < 4; b++) {
    kick(t0 + b * BEAT, drop ? 0.95 : 0.8);
    bass(t0 + b * BEAT + BEAT / 2, root, drop ? 0.36 : 0.28, BEAT / 2 - 0.02); // bass on the off-beat: it pumps against the kick
  }
  [1, 3].forEach((b) => clap(t0 + b * BEAT, drop ? 0.5 : 0.4));
  for (let e = 1; e < 8; e += 2) hat(t0 + e * BEAT / 2, 0.13, drop && e === 7);
  if (drop) {
    for (let s = 0; s < 16; s += 2) hat(t0 + s * BEAT / 4, 0.05);
    if (bar % 2 === 1) HOOK.forEach((tone, i) => RHYTHM[i] && pluck(t0 + i * BEAT / 2, tones[tone] + 24, 0.1, 0.5, 0.993)); // a sparkle an octave higher
  }
  if (bar === 12) hat(t0, 0.3, true);
}

const peak = out.reduce((m, v) => Math.max(m, Math.abs(v)), 0);
const pcm = Buffer.alloc(44 + out.length * 2);
pcm.write("RIFF", 0); pcm.writeUInt32LE(36 + out.length * 2, 4); pcm.write("WAVEfmt ", 8);
pcm.writeUInt32LE(16, 16); pcm.writeUInt16LE(1, 20); pcm.writeUInt16LE(1, 22); pcm.writeUInt32LE(RATE, 24);
pcm.writeUInt32LE(RATE * 2, 28); pcm.writeUInt16LE(2, 32); pcm.writeUInt16LE(16, 34); pcm.write("data", 36); pcm.writeUInt32LE(out.length * 2, 40);
out.forEach((v, i) => {
  const fade = Math.min(1, (out.length - i) / (RATE * 1.5));
  pcm.writeInt16LE(Math.round((Math.tanh((v / peak) * 1.6) / Math.tanh(1.6)) * 0.85 * fade * 32767), 44 + i * 2);
});
writeFileSync(new URL("../public/promo-music.wav", import.meta.url), pcm);
console.log("promo-music.wav", SECONDS.toFixed(2), "s, drop at", DROP_SECONDS.toFixed(3), "s, peak before limiting", peak.toFixed(2));
