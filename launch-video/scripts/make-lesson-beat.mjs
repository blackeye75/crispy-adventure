// Writes public/lesson-beat-{major,minor}.wav: an original, seamless 4-bar lo-fi loop at 90 bpm for the scale lessons.
// At 30 fps a beat is exactly 20 frames and the loop exactly 320, so the video can line notes up with its bars.
// Major: C – F – G – C. Minor: Am – F – G – Am. Run: node scripts/make-lesson-beat.mjs
import { writeFileSync } from "node:fs";

const RATE = 44100, BEAT = 60 / 90, BARS = 4, LENGTH = Math.round(RATE * BARS * 4 * BEAT);
const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);

function render(chords) {
  const out = new Float32Array(LENGTH);
  let seed = 7;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
  const add = (at, k, v) => { out[(Math.round(at * RATE) + k) % LENGTH] += v; }; // wraps tails round, so the loop is seamless
  const tone = (at, midi, gain, seconds, attack, harmonics) => {
    for (let k = 0; k < seconds * RATE; k++) {
      const t = k / RATE, env = Math.min(1, t / attack) * Math.min(1, (seconds - t) / 0.15);
      add(at, k, harmonics.reduce((s, h, i) => s + h * Math.sin(2 * Math.PI * hz(midi) * (i + 1) * t), 0) * gain * env);
    }
  };
  const kick = (at, gain) => { let p = 0; for (let k = 0; k < 0.3 * RATE; k++) { const t = k / RATE; p += (2 * Math.PI * (45 + 90 * Math.exp(-t * 28))) / RATE; add(at, k, Math.sin(p) * gain * Math.exp(-t * 11)); } };
  const snare = (at, gain) => { let low = 0; for (let k = 0; k < 0.22 * RATE; k++) { const t = k / RATE, n = rand(); low += (n - low) * 0.3; add(at, k, ((n - low) * 0.8 + 0.3 * Math.sin(2 * Math.PI * 190 * t)) * gain * Math.exp(-t * 18)); } };
  const hat = (at, gain) => { let last = 0; for (let k = 0; k < 0.05 * RATE; k++) { const n = rand(); add(at, k, (n - last) * gain * Math.exp((-k / RATE) * 80)); last = n; } };

  chords.forEach(([root, ...tones], bar) => {
    const t0 = bar * 4 * BEAT;
    tones.forEach((m) => tone(t0, m, 0.05, 4 * BEAT, 0.25, [1, 0.3, 0.1])); // soft electric-piano-ish pad
    [0, 1.5, 2.5].forEach((b) => tone(t0 + b * BEAT, root, 0.32, BEAT * 0.9, 0.01, [1, 0.25])); // bass
    [0, 2.5].forEach((b) => kick(t0 + b * BEAT, 0.9));
    [1, 3].forEach((b) => snare(t0 + b * BEAT, 0.32));
    for (let e = 0; e < 8; e++) hat(t0 + e * BEAT / 2 + (e % 2 ? 0.035 : 0), e % 2 ? 0.07 : 0.11); // a little swing
  });
  const peak = out.reduce((m, v) => Math.max(m, Math.abs(v)), 0);
  const pcm = Buffer.alloc(44 + LENGTH * 2);
  pcm.write("RIFF", 0); pcm.writeUInt32LE(36 + LENGTH * 2, 4); pcm.write("WAVEfmt ", 8);
  pcm.writeUInt32LE(16, 16); pcm.writeUInt16LE(1, 20); pcm.writeUInt16LE(1, 22); pcm.writeUInt32LE(RATE, 24);
  pcm.writeUInt32LE(RATE * 2, 28); pcm.writeUInt16LE(2, 32); pcm.writeUInt16LE(16, 34); pcm.write("data", 36); pcm.writeUInt32LE(LENGTH * 2, 40);
  out.forEach((v, i) => pcm.writeInt16LE(Math.round((Math.tanh((v / peak) * 1.4) / Math.tanh(1.4)) * 0.85 * 32767), 44 + i * 2));
  return pcm;
}

// [bass, chord tones]
const C = [36, 52, 55, 60], F = [41, 53, 57, 60], G = [43, 50, 55, 59], Am = [45, 52, 57, 60];
writeFileSync(new URL("../public/lesson-beat-major.wav", import.meta.url), render([C, F, G, C]));
writeFileSync(new URL("../public/lesson-beat-minor.wav", import.meta.url), render([Am, F, G, Am]));
console.log("lesson beats:", (LENGTH / RATE).toFixed(3), "s each");
