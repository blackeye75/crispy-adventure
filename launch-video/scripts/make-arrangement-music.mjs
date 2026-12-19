// Renders a reel's audio from its arrangement.json: <out>/seg-<segment>.wav (piano samples for tune and riffs over
// drums, bass and pads) and <out>/bed-<name>.wav (seamless loops for under the voice). "beatsPerBar" (default 3) and
// "downbeat" (beat of the first bar line, default 1, for a pickup) set the groove; "drums": false leaves out the kit.
// A part may "mute" layers (["kick", "snare", "hat", "bass", "pad"]) to build a song up layer by layer, and "hits": true
// writes hits-<segment>.json next to the arrangement: the beat of every kick, snare, hi-hat, bass note, chord and
// melody note, so the picture can sync to exactly what is heard.
// A part with "inst": "guitar" plays its notes on the real guitar samples in public/guitar (40 to 84) instead of piano;
// "inst": "bass" uses the real bass in public/bass (28 to 45), each note cut to its length.
// Run: node scripts/make-arrangement-music.mjs src/vertical/birthday/arrangement.json public/vertical/birthday
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const root = new URL("../", import.meta.url);
const [jsonPath, outDir] = process.argv.slice(2);
const A = JSON.parse(readFileSync(new URL(jsonPath, root)));
const METER = A.beatsPerBar ?? 3, DOWN = A.downbeat ?? 1;
const pos = (x) => (((x - DOWN) % METER) + METER) % METER; // beat within the bar, 0 = downbeat
const RATE = 44100, BEAT = 60 / A.bpm;
const hz = (m) => 440 * 2 ** ((m - 69) / 12);

const samples = {};
function sample(m, inst = "notes") {
  const id = `${inst}/${m}`;
  if (samples[id]) return samples[id];
  const buf = readFileSync(new URL(`public/${inst}/${m}.wav`, root));
  let at = 12;
  while (buf.toString("ascii", at, at + 4) !== "data") at += 8 + buf.readUInt32LE(at + 4);
  const n = buf.readUInt32LE(at + 4) / 2, out = new Float32Array(n);
  for (let i = 0; i < n; i++) out[i] = buf.readInt16LE(at + 8 + i * 2) / 32768;
  return (samples[id] = out);
}

/** Flatten a segment's parts into notes and chord changes on one beat line. */
export function flatten(names) {
  const notes = [], chords = [], spans = [];
  let at = 0;
  for (const name of names) {
    const p = A.parts[name];
    if (p.mute) spans.push({ from: at, to: at + p.len, mute: p.mute });
    p.notes.forEach(([b, m, d, v = 1]) => notes.push({ b: at + b, m, d, v, kind: p.kind, inst: p.inst })); // v: optional loudness, 0 to 1
    p.chords.forEach(([b, c]) => chords.push({ b: at + b, c }));
    at += p.len;
  }
  return { notes, chords, spans, len: at };
}

function render({ notes, chords, len, spans = [] }, { wrap = false, tail = 2, hits } = {}) {
  const on = (layer, b) => !spans.some((s) => b >= s.from && b < s.to && s.mute.includes(layer));
  const log = (layer, ev) => hits?.[layer].push(ev);
  const length = Math.round((len * BEAT + (wrap ? 0 : tail)) * RATE);
  const out = new Float32Array(length);
  let seed = 11;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
  const add = (t, k, v) => { const i = Math.round(t * RATE) + k; if (wrap) out[i % length] += v; else if (i < length) out[i] += v; };
  const tone = (t, m, gain, secs, attack, harm) => { for (let k = 0; k < secs * RATE; k++) { const s = k / RATE, env = Math.min(1, s / attack) * Math.min(1, (secs - s) / 0.12); add(t, k, harm.reduce((a, h, i) => a + h * Math.sin(2 * Math.PI * hz(m) * (i + 1) * s), 0) * gain * env); } };
  const kick = (t, g) => { let p = 0; for (let k = 0; k < 0.3 * RATE; k++) { const s = k / RATE; p += (2 * Math.PI * (48 + 100 * Math.exp(-s * 30))) / RATE; add(t, k, Math.sin(p) * g * Math.exp(-s * 12)); } };
  const snare = (t, g) => { let lo = 0; for (let k = 0; k < 0.2 * RATE; k++) { const s = k / RATE, n = rand(); lo += (n - lo) * 0.3; add(t, k, ((n - lo) * 0.8 + 0.3 * Math.sin(2 * Math.PI * 200 * s)) * g * Math.exp(-s * 20)); } };
  const hat = (t, g) => { let last = 0; for (let k = 0; k < 0.04 * RATE; k++) { const n = rand(); add(t, k, (n - last) * g * Math.exp((-k / RATE) * 90)); last = n; } };

  // backing: each chord holds until the next change; bass on every downbeat and on beat 3
  chords.forEach(({ b, c }, i) => {
    const end = i + 1 < chords.length ? chords[i + 1].b : len, [bass, ...pad] = A.chords[c];
    if (on("pad", b)) { pad.forEach((m) => tone(b * BEAT, m, 0.045, (end - b) * BEAT, 0.08, [1, 0.35, 0.12])); log("chords", [b, c]); }
    for (let x = b; x < end; x++) if ((pos(x) === 0 || pos(x) === 2 || x === b) && on("bass", x)) { tone(x * BEAT, bass, 0.3, BEAT * 0.9, 0.01, [1, 0.3]); log("bass", [x, bass]); }
  });
  const first = chords.length ? chords[0].b : 0;
  const drums = A.drums !== false; // "drums": false for a quiet, eerie piece
  for (let x = first; drums && x < len; x++) {
    if (METER === 3) {
      if (pos(x) === 0) kick(x * BEAT, 0.85);
      if (pos(x) === 2) snare(x * BEAT, 0.3);
      if (pos(x) === 1) kick((x + 0.5) * BEAT, 0.4);
    } else {
      if (pos(x) % 2 === 0 && on("kick", x)) { kick(x * BEAT, 0.85); log("kick", [x, 1]); } // four-beat pop: kick on 1 and 3, snare on 2 and 4
      if (pos(x) % 2 === 1 && on("snare", x)) { snare(x * BEAT, 0.34); log("snare", [x, 1]); }
      if (pos(x) === 1 && on("kick", x)) { kick((x + 0.5) * BEAT, 0.4); log("kick", [x + 0.5, 0.5]); }
    }
  }
  for (let e = 0; drums && e < len * 2; e++) if (on("hat", e / 2)) { hat(e * BEAT / 2, e % 2 ? 0.06 : 0.1); log("hat", [e / 2, e % 2 ? 0.6 : 1]); }
  notes.forEach(({ b, m, d, v, kind, inst }) => {
    const s = sample(m, inst), g = (kind === "melody" ? 0.6 : 0.5) * v;
    const n = inst === "bass" ? Math.min(s.length, Math.round((d * BEAT + 0.06) * RATE)) : s.length, fade = 0.05 * RATE; // a bass note stops when the finger lifts
    for (let k = 0; k < n; k++) add(b * BEAT, k, s[k] * g * Math.min(1, (n - k) / fade));
    log("notes", [b, m, d, v]);
  });

  const peak = out.reduce((p, v) => Math.max(p, Math.abs(v)), 0);
  const pcm = Buffer.alloc(44 + length * 2);
  pcm.write("RIFF", 0); pcm.writeUInt32LE(36 + length * 2, 4); pcm.write("WAVEfmt ", 8);
  pcm.writeUInt32LE(16, 16); pcm.writeUInt16LE(1, 20); pcm.writeUInt16LE(1, 22); pcm.writeUInt32LE(RATE, 24);
  pcm.writeUInt32LE(RATE * 2, 28); pcm.writeUInt16LE(2, 32); pcm.writeUInt16LE(16, 34); pcm.write("data", 36); pcm.writeUInt32LE(length * 2, 40);
  out.forEach((v, i) => { const fade = wrap ? 1 : Math.min(1, (length - i) / (RATE * 0.8)); pcm.writeInt16LE(Math.round((Math.tanh((v / peak) * 1.3) / Math.tanh(1.3)) * 0.85 * fade * 32767), 44 + i * 2); });
  return pcm;
}

const dir = new URL(`${outDir.replace(/\/$/, "")}/`, root);
mkdirSync(dir, { recursive: true });
for (const [name, parts] of Object.entries(A.segments)) {
  const hits = A.hits ? { kick: [], snare: [], hat: [], bass: [], chords: [], notes: [] } : undefined;
  writeFileSync(new URL(`seg-${name}.wav`, dir), render(flatten(parts), { hits }));
  if (hits) writeFileSync(new URL(`hits-${name}.json`, new URL(jsonPath, root)), JSON.stringify(hits));
}
for (const [name, chords] of Object.entries(A.beds)) writeFileSync(new URL(`bed-${name}.wav`, dir), render({ notes: [], chords: chords.map(([b, c]) => ({ b, c })), len: A.bedBeats ?? 12 }, { wrap: true }));
console.log(outDir + ":", Object.keys(A.segments).map((s) => `${s} ${flatten(A.segments[s]).len} beats`).join(", "));
