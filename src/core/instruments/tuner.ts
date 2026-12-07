import { midi } from "../theory/notes";
import { BASS_5_TUNING, BASS_TUNING, STANDARD_TUNING } from "./fretboard";

/** Tunings the tuner offers, low string to high. */
export const TUNER_TUNINGS = {
  guitar: [
    ["Standard", STANDARD_TUNING],
    ["Drop D", ["D2", "A2", "D3", "G3", "B3", "E4"]],
    ["Half step down (E♭)", ["Eb2", "Ab2", "Db3", "Gb3", "Bb3", "Eb4"]],
    ["Whole step down (D)", ["D2", "G2", "C3", "F3", "A3", "D4"]],
    ["DADGAD", ["D2", "A2", "D3", "G3", "A3", "D4"]],
    ["Open G", ["D2", "G2", "D3", "G3", "B3", "D4"]],
    ["Open D", ["D2", "A2", "D3", "F#3", "A3", "D4"]],
  ],
  bass: [
    ["Standard 4-string", BASS_TUNING],
    ["Standard 5-string", BASS_5_TUNING],
    ["Drop D", ["D1", "A1", "D2", "G2"]],
    ["Half step down (E♭)", ["Eb1", "Ab1", "Db2", "Gb2"]],
  ],
} as const satisfies Record<string, readonly (readonly [string, readonly string[]])[]>;

/** Frequency of a MIDI note, A4 = 440 Hz unless given. */
export const midiHz = (m: number, a4 = 440) => a4 * 2 ** ((m - 69) / 12);

/** How far `hz` is from `target` in cents (100 cents = one half step). Positive = sharp. */
export const centsOff = (hz: number, target: number) => 1200 * Math.log2(hz / target);

/** The nearest equal-tempered note to a frequency, and how many cents away it is. */
export function nearestNote(hz: number, a4 = 440) {
  const exact = 69 + 12 * Math.log2(hz / a4);
  const m = Math.round(exact);
  return { midi: m, cents: (exact - m) * 100 };
}

/** The string whose open pitch is closest to `hz` (string 0 = lowest), and the cents to it. */
export function nearestString(hz: number, tuning: readonly string[], a4 = 440) {
  return tuning
    .map((p, string) => ({ string, cents: centsOff(hz, midiHz(midi(p), a4)) }))
    .reduce((best, s) => (Math.abs(s.cents) < Math.abs(best.cents) ? s : best));
}

export type PitchOptions = { minHz?: number; maxHz?: number; threshold?: number; minRms?: number };

/**
 * The fundamental frequency of a short mono recording, or null for silence or noise.
 * YIN (de Cheveigné and Kawahara, 2002): cumulative-mean-normalised difference, first dip under the threshold,
 * parabolic interpolation. The buffer must hold at least two periods of `minHz` (4096 samples covers B0 at 48 kHz).
 */
export function detectPitch(samples: ArrayLike<number>, sampleRate: number, { minHz = 27, maxHz = 1500, threshold = 0.15, minRms = 0.01 }: PitchOptions = {}) {
  const n = samples.length;
  let power = 0;
  for (let i = 0; i < n; i++) power += samples[i] * samples[i];
  if (Math.sqrt(power / n) < minRms) return null;

  const minLag = Math.max(2, Math.floor(sampleRate / maxHz));
  const maxLag = Math.min(Math.ceil(sampleRate / minHz), Math.floor(n / 2));
  const window = n - maxLag;
  const d = new Float64Array(maxLag + 2);
  for (let lag = 1; lag <= maxLag + 1; lag++) {
    let sum = 0;
    for (let i = 0; i < window; i++) {
      const diff = samples[i] - samples[i + lag];
      sum += diff * diff;
    }
    d[lag] = sum;
  }
  // cumulative mean normalisation: d'(lag) = d(lag) * lag / sum(d[1..lag])
  const norm = new Float64Array(maxLag + 2);
  norm[0] = 1;
  let running = 0;
  for (let lag = 1; lag <= maxLag + 1; lag++) {
    running += d[lag];
    norm[lag] = running ? (d[lag] * lag) / running : 1;
  }

  let lag = -1;
  for (let t = minLag; t <= maxLag; t++) {
    if (norm[t] < threshold) {
      while (t + 1 <= maxLag && norm[t + 1] < norm[t]) t++; // walk down to the bottom of the dip
      lag = t;
      break;
    }
  }
  if (lag < 0) return null;

  const [a, b, c] = [norm[lag - 1], norm[lag], norm[lag + 1]];
  const shift = a + c - 2 * b ? (a - c) / (2 * (a + c - 2 * b)) : 0;
  return { hz: sampleRate / (lag + shift), clarity: 1 - b };
}

/**
 * Turns a stream of pitch readings into played notes: returns a MIDI note once the same note has been heard
 * `hold` readings in a row, and only once per held note, so a ringing note is not answered twice and a pick
 * scrape or a passing harmonic is ignored. Call it again with null on silence to let the same note count again.
 */
export function steadyNotes(hold = 4) {
  let last: number | null = null;
  let count = 0;
  return (hz: number | null) => {
    const m = hz === null ? null : nearestNote(hz).midi;
    count = m !== null && m === last ? count + 1 : 1;
    last = m;
    return m !== null && count === hold ? m : null;
  };
}
