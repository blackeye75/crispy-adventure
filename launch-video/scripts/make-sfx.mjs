// Synthesises the short sound effects of the Aurora reels into public/sfx/: whoosh, impact, pop, tick, ding, riser.
// All original (generated here), mono 44.1 kHz. Run: node scripts/make-sfx.mjs
import { mkdirSync, writeFileSync } from "node:fs";

const RATE = 44100;
const dir = new URL("../public/sfx/", import.meta.url);
mkdirSync(dir, { recursive: true });
let seed = 7;
const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;

function wav(name, secs, fn, level = 0.8) {
  const n = Math.round(secs * RATE), out = new Float32Array(n);
  for (let i = 0; i < n; i++) out[i] = fn(i / RATE, i);
  const peak = out.reduce((p, v) => Math.max(p, Math.abs(v)), 1e-9);
  const pcm = Buffer.alloc(44 + n * 2);
  pcm.write("RIFF", 0); pcm.writeUInt32LE(36 + n * 2, 4); pcm.write("WAVEfmt ", 8);
  pcm.writeUInt32LE(16, 16); pcm.writeUInt16LE(1, 20); pcm.writeUInt16LE(1, 22); pcm.writeUInt32LE(RATE, 24);
  pcm.writeUInt32LE(RATE * 2, 28); pcm.writeUInt16LE(2, 32); pcm.writeUInt16LE(16, 34); pcm.write("data", 36); pcm.writeUInt32LE(n * 2, 40);
  out.forEach((v, i) => { const tail = Math.min(1, (n - i) / (RATE * 0.01)); pcm.writeInt16LE(Math.round((v / peak) * level * tail * 32767), 44 + i * 2); });
  writeFileSync(new URL(`${name}.wav`, dir), pcm);
}

// A one-pole band of noise whose centre sweeps, for the air of a whoosh or riser.
function sweptNoise(secs, from, to, env) {
  let lo = 0, hi = 0;
  return (t) => {
    const fc = from * (to / from) ** (t / secs), a = 1 - Math.exp((-2 * Math.PI * fc) / RATE);
    const x = rand(); lo += (x - lo) * a; hi += (lo - hi) * a * 0.5;
    return (lo - hi) * env(t);
  };
}

const W = 0.42;
wav("whoosh", W, sweptNoise(W, 300, 5000, (t) => Math.sin((Math.PI * t) / W) ** 2));
wav("riser", 1.4, ((n) => (t) => n(t) + 0.25 * Math.sin(2 * Math.PI * (200 + 500 * (t / 1.4) ** 2) * t) * (t / 1.4) ** 2)(sweptNoise(1.4, 200, 7000, (t) => (t / 1.4) ** 2)));
wav("impact", 0.9, (() => { let p = 0; return (t) => { p += (2 * Math.PI * (40 + 120 * Math.exp(-t * 18))) / RATE; return Math.sin(p) * Math.exp(-t * 4.5) + rand() * 0.35 * Math.exp(-t * 30); }; })());
wav("pop", 0.12, (() => { let p = 0; return (t) => { p += (2 * Math.PI * (1400 - 900 * (t / 0.12))) / RATE; return Math.sin(p) * Math.exp(-t * 40); }; })(), 0.6);
wav("tick", 0.06, (t) => (Math.sin(2 * Math.PI * 2400 * t) + 0.5 * rand()) * Math.exp(-t * 120), 0.5);
// Correct answer: two bell tones a fifth apart (E6 then B6), with soft inharmonic partials.
const bell = (f, t) => (t < 0 ? 0 : (Math.sin(2 * Math.PI * f * t) + 0.3 * Math.sin(2 * Math.PI * f * 2.76 * t) * Math.exp(-t * 6)) * Math.exp(-t * 3.2));
wav("ding", 1.1, (t) => bell(1318.5, t) + 0.9 * bell(1975.5, t - 0.09), 0.55);
console.log("public/sfx: whoosh, riser, impact, pop, tick, ding");
