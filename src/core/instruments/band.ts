// The jam band: drum grooves, a bass line and chords for a progression, as timed events. Pure, shared with the mobile apps.
import { chordIntervals, chordPitches } from "../theory/chords";
import { parseNumeral } from "../theory/keys";
import { chroma, midi, transpose } from "../theory/notes";
import type { ScaleId } from "../theory/scales";
import type { Marker, ResolvedCanvas } from "./resolveCanvas";

export type DrumPart = "kick" | "snare" | "clap" | "hat" | "open" | "tom";
export type BandPart = DrumPart | "bass" | "chords";
/** One sound: `at` and `beats` count beats from the start of the loop. */
export type BandEvent = { part: BandPart; at: number; beats: number; midis: number[]; velocity: number };
export type BassSound = "808" | "bass";

/**
 * A groove is one bar per lane (4 beats unless `beats` says otherwise), one character per grid step.
 * Drums: x = hit, X = accent, . = rest. Bass: R (root), 3, 5, 6, 7, 8 (octave) of the chord; chords: x = the chord.
 * A "-" after a bass note or chord holds it one more step.
 */
export type Groove = {
  id: string;
  name: string;
  /** Grid steps per beat: 4 = sixteenths, 3 = triplets (a shuffle, or the eighths of 6/8). */
  grid: 3 | 4;
  /** Beats per bar: 4, or 2 for 6/8 (two dotted-quarter beats of three eighths). */
  beats?: number;
  bpm: number;
  drums: Partial<Record<DrumPart, string>>;
  /** The drums of the last bar of the loop, leading back to the top. */
  fill: Partial<Record<DrumPart, string>>;
  bass: string;
  chords: string;
  bassSound: BassSound;
  /** The progression it starts with, as numerals in `root`, one chord per bar, and the scale to improvise with. */
  root: string;
  numerals: string[];
  scale: ScaleId;
};

export const GROOVES: Groove[] = [
  {
    id: "rock", name: "Rock", grid: 4, bpm: 100, bassSound: "bass",
    drums: { kick: "x.......x.x.....", snare: "....X.......X...", hat: "x.x.x.x.x.x.x.x." },
    fill: { kick: "x.......x.x.....", snare: "....X.......XX..", tom: "..............xX", hat: "x.x.x.x.x.x....." },
    bass: "R-R-R-R-R-R-R-R-", chords: "x-------x-------",
    root: "A", numerals: ["i", "bVII", "bVI", "bVII"], scale: "minor-pentatonic",
  },
  {
    id: "pop", name: "Pop", grid: 4, bpm: 104, bassSound: "bass",
    drums: { kick: "x...x...x...x...", clap: "....X.......X...", hat: "..x...x...x...x." },
    fill: { kick: "x...x...x...x...", clap: "....X...........", snare: "............xxxX", hat: "..x...x...x....." },
    bass: "R--.R--.R--.R-5-", chords: "x--.x--.x--.x--.",
    root: "C", numerals: ["I", "V", "vi", "IV"], scale: "major-pentatonic",
  },
  {
    id: "trap", name: "Trap 808", grid: 4, bpm: 70, bassSound: "808",
    drums: { kick: "x......x..x.....", clap: "........X.......", hat: "xxxxxxxxXxxxxxxx", open: "..............x." },
    fill: { kick: "x......x..x.....", clap: "........X.....xX", hat: "xxxxxxxxxxxx.x.x" },
    bass: "R------R--R-----", chords: "x---------------",
    root: "F", numerals: ["i", "bVI", "bIII", "bVII"], scale: "minor-pentatonic",
  },
  {
    id: "reggae", name: "Reggae one-drop", grid: 4, bpm: 76, bassSound: "bass",
    drums: { kick: "........X.......", snare: "........x.......", hat: "x.x.x.x.x.x.x.x." },
    fill: { kick: "........X.......", snare: "........x...x.x.", tom: ".............x.X", hat: "x.x.x.x.x......." },
    bass: "R---..R-5---R-..", chords: "..x...x...x...x.",
    root: "G", numerals: ["I", "IV"], scale: "major-pentatonic",
  },
  {
    id: "funk", name: "Funk", grid: 4, bpm: 98, bassSound: "bass",
    drums: { kick: "x.....x...x..x..", snare: "....X.......X...", hat: "xxxxxxxxxxxxxxxx" },
    fill: { kick: "x.....x...x.....", snare: "....X.......XxxX", hat: "xxxxxxxxxxxx...." },
    bass: "R..8..R...5.R.7.", chords: "..x..x....x..x..",
    root: "E", numerals: ["i7", "IV7"], scale: "dorian",
  },
  {
    id: "blues", name: "Blues shuffle", grid: 3, bpm: 90, bassSound: "bass",
    drums: { kick: "x.....x.....", snare: "...X.....X..", hat: "x.xx.xx.xx.x" },
    fill: { kick: "x.....x.....", snare: "...X.....xxX", hat: "x.xx.xx.x..." },
    bass: "R-R3-35-56-6", chords: "...x-....x-.",
    root: "A", numerals: ["I7", "I7", "I7", "I7", "IV7", "IV7", "I7", "I7", "V7", "IV7", "I7", "V7"], scale: "blues",
  },
  {
    id: "six-eight", name: "6/8 ballad", grid: 3, beats: 2, bpm: 54, bassSound: "bass",
    drums: { kick: "x.....", snare: "...X..", hat: "xxxxxx" },
    fill: { kick: "x.....", snare: "...xxX", tom: "......", hat: "xxx..." },
    bass: "R--5--", chords: "x-----",
    root: "D", numerals: ["I", "vi", "IV", "V"], scale: "major-pentatonic",
  },
];

/** Progressions to choose from in any groove, with the scale that fits over all of their chords. */
export const JAM_PROGRESSIONS: { name: string; numerals: string[]; scale: ScaleId }[] = [
  { name: "I–V–vi–IV", numerals: ["I", "V", "vi", "IV"], scale: "major-pentatonic" },
  { name: "vi–IV–I–V", numerals: ["vi", "IV", "I", "V"], scale: "major-pentatonic" },
  { name: "I–IV–V–IV", numerals: ["I", "IV", "V", "IV"], scale: "major-pentatonic" },
  { name: "I–IV", numerals: ["I", "IV"], scale: "major-pentatonic" },
  { name: "i–bVII–bVI–bVII", numerals: ["i", "bVII", "bVI", "bVII"], scale: "minor-pentatonic" },
  { name: "i–bVI–bIII–bVII", numerals: ["i", "bVI", "bIII", "bVII"], scale: "minor-pentatonic" },
  { name: "i–iv–v–i", numerals: ["i", "iv", "v", "i"], scale: "natural-minor" },
  { name: "i7–IV7 (Dorian vamp)", numerals: ["i7", "IV7"], scale: "dorian" },
  { name: "ii7–V7–Imaj7", numerals: ["ii7", "V7", "Imaj7", "Imaj7"], scale: "major" },
  { name: "12-bar blues", numerals: ["I7", "I7", "I7", "I7", "IV7", "IV7", "I7", "I7", "V7", "IV7", "I7", "V7"], scale: "blues" },
];

const E1 = 28; // the lowest bass string; 808 and bass notes sit from E1 up to D#2

/** Each hit in a lane: its step and how many steps it lasts (itself plus any "-" after it). */
function hits(lane: string): { step: number; char: string; steps: number }[] {
  const out: { step: number; char: string; steps: number }[] = [];
  [...lane].forEach((char, step) => {
    if (char === "-") {
      if (out.length) out[out.length - 1].steps++;
    } else if (char !== ".") out.push({ step, char, steps: 1 });
  });
  return out;
}

/** The bass note for a chord tone: R 3 5 6 7 8, taking the third, fifth and seventh the chord really has. */
function bassMidi(chordRoot: string, chord: ReturnType<typeof parseNumeral>["chord"], tone: string): number {
  const octave = midi(`${chordRoot}1`) < E1 ? 2 : 1;
  const base = `${chordRoot}${octave}`;
  const intervals = chordIntervals(chord);
  const pick = (n: string, fallback: string) => intervals.find((i) => i.startsWith(n)) ?? fallback;
  const interval = { R: "1P", 3: pick("3", "3M"), 5: pick("5", "5P"), 6: "6M", 7: pick("7", "7m"), 8: "8P" }[tone];
  if (!interval) throw new Error(`Unknown bass tone "${tone}"`);
  return midi(transpose(base, interval));
}

export type Arrangement = {
  events: BandEvent[];
  /** Length of the loop in beats. */
  beats: number;
  /** Beats in one bar: what a count-in lasts. */
  barBeats: number;
  /** When the count-in clicks fall, in beats: each beat, or each eighth in 6/8. */
  countIn: number[];
  /** Where each bar starts, and its chord. A short progression is repeated so the loop has at least four bars. */
  bars: { at: number; symbol: string; root: string; chromas: number[] }[];
};

/** The whole loop: every bar of the progression played with the groove, the last bar with a fill unless `fills` is false. */
export function arrange(groove: Groove, root: string, numerals: string[], { fills = true } = {}): Arrangement {
  const barBeats = groove.beats ?? 4;
  const steps = groove.grid * barBeats;
  for (const lane of [...Object.values(groove.drums), ...Object.values(groove.fill), groove.bass, groove.chords]) {
    if (lane.length !== steps) throw new Error(`Groove "${groove.id}": every lane needs ${steps} steps`);
  }
  const step = 1 / groove.grid;
  const events: BandEvent[] = [];
  const looped = Array.from({ length: Math.ceil(4 / numerals.length) }, () => numerals).flat(); // a fill every bar or two would be too busy
  const bars = looped.map((numeral, bar) => {
    const chord = parseNumeral(root, numeral);
    const at = bar * barBeats;
    const drums = fills && bar === looped.length - 1 ? groove.fill : groove.drums;
    for (const [part, lane] of Object.entries(drums) as [DrumPart, string][]) {
      for (const h of hits(lane)) events.push({ part, at: at + h.step * step, beats: step, midis: [], velocity: h.char === "X" ? 1 : 0.7 });
    }
    for (const h of hits(groove.bass)) events.push({ part: "bass", at: at + h.step * step, beats: h.steps * step, midis: [bassMidi(chord.root, chord.chord, h.char)], velocity: 0.85 });
    const octave = chroma(chord.root) >= chroma(root) ? 3 : 4; // the same voicing rule as the canvas progressions
    const voicing = chordPitches(chord.root, chord.chord, octave);
    for (const h of hits(groove.chords)) events.push({ part: "chords", at: at + h.step * step, beats: h.steps * step, midis: voicing, velocity: 0.6 });
    return { at, symbol: chord.symbol, root: chord.root, chromas: voicing.map((m) => m % 12) };
  });
  const countIn = Array.from({ length: barBeats < 3 ? steps : barBeats }, (_, i) => (barBeats < 3 ? i * step : i));
  return { events: events.sort((a, b) => a.at - b.at), beats: looped.length * barBeats, barBeats, countIn, bars };
}

/**
 * The improvising scale's markers, re-roled for the chord that is playing: its root and chord tones stand out,
 * the other scale notes stay plain. With no chord (names hidden, for ear practice) only the key root stands out.
 */
export function jamMarkers<M extends Marker>(markers: M[], keyRoot: string, chord?: { root: string; chromas: number[] }): M[] {
  return markers.map((m) => {
    const c = m.midi % 12;
    const role = chord ? (c === chroma(chord.root) ? "root" : chord.chromas.includes(c) ? "chord" : "scale") : c === chroma(keyRoot) ? "root" : "scale";
    return { ...m, role };
  });
}

/** Both instruments' markers, re-roled. */
export const jamView = (resolved: Pick<ResolvedCanvas, "fretboard" | "keyboard">, keyRoot: string, chord?: { root: string; chromas: number[] }) => ({
  fretboard: jamMarkers(resolved.fretboard, keyRoot, chord),
  keyboard: jamMarkers(resolved.keyboard, keyRoot, chord),
});

/** Chords to build your own progression from: the key's own chords, common borrowed ones, and sevenths. */
export const CHORD_CHOICES = ["I", "ii", "iii", "IV", "V", "vi", "vii°", "i", "iv", "v", "bIII", "bVI", "bVII", "I7", "IV7", "V7", "Imaj7", "IVmaj7", "ii7", "iii7", "vi7", "i7"];

/**
 * Fret windows for improvising in one position: five frets starting at each scale note on the lowest string,
 * from the root up, that fit on a neck of `frets` frets.
 */
export function scalePositions(root: string, intervals: readonly string[], lowest: string, frets: number): [number, number][] {
  const open = midi(lowest) % 12;
  const fretOf = (interval: string) => (chroma(transpose(root, interval)) - open + 12) % 12;
  const rootFret = fretOf("1P");
  const starts = intervals.map(fretOf).map((f) => (f < rootFret ? f + 12 : f)).sort((a, b) => a - b);
  return starts.filter((s) => s + 4 <= frets).map((s) => [s, s + 4]);
}

export const GROOVE_IDS = GROOVES.map((g) => g.id) as [string, ...string[]];

/** Drums alone for a lesson play-along `beats` long (rounded up to whole bars), the last bar with the fill. */
export function drumTrack(grooveId: string, beats: number, { fills = true } = {}): BandEvent[] {
  const groove = GROOVES.find((g) => g.id === grooveId);
  if (!groove) throw new Error(`Unknown groove "${grooveId}"`);
  const barBeats = groove.beats ?? 4;
  const count = Math.max(1, Math.ceil(beats / barBeats - 0.001));
  const step = 1 / groove.grid;
  return Array.from({ length: count }, (_, bar) => {
    const lanes = fills && count > 1 && bar === count - 1 ? groove.fill : groove.drums;
    return (Object.entries(lanes) as [DrumPart, string][]).flatMap(([part, lane]) =>
      hits(lane).map((h) => ({ part, at: bar * barBeats + h.step * step, beats: step, midis: [], velocity: h.char === "X" ? 1 : 0.7 })));
  }).flat().sort((a, b) => a.at - b.at);
}
