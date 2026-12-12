// Writes the loudness of each WAV in a folder, one value per video frame (30 fps, 0 to 1), so a reel's picture can
// move with its own music. Run: node scripts/make-envelope.mjs public/vertical/duet src/vertical/duet/env.json
import { readdirSync, readFileSync, writeFileSync } from "node:fs";

const [dir, out] = process.argv.slice(2);
const env = {};
for (const name of readdirSync(dir).filter((n) => /^(seg|bed)-.*\.wav$/.test(n))) {
  const buf = readFileSync(`${dir}/${name}`);
  const rate = buf.readUInt32LE(24);
  let at = 12;
  while (buf.toString("ascii", at, at + 4) !== "data") at += 8 + buf.readUInt32LE(at + 4);
  const n = buf.readUInt32LE(at + 4) / 2, step = rate / 30, rms = [];
  for (let f = 0; f * step < n; f++) {
    let sum = 0, k = 0;
    for (let i = Math.floor(f * step); i < Math.min(n, (f + 1) * step); i++, k++) sum += (buf.readInt16LE(at + 8 + i * 2) / 32768) ** 2;
    rms.push(Math.sqrt(sum / Math.max(1, k)));
  }
  const peak = Math.max(...rms, 1e-9);
  env[name.replace(".wav", "")] = rms.map((v) => Math.round((v / peak) * 100) / 100);
}
writeFileSync(out, JSON.stringify(env) + "\n");
console.log(out + ":", Object.entries(env).map(([k, v]) => `${k} ${v.length}`).join(", "));
