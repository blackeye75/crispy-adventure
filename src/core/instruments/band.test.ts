import { describe, expect, test } from "vitest";
import { chordIntervals } from "../theory/chords";
import { parseNumeral } from "../theory/keys";
import { chroma, midi, transpose } from "../theory/notes";
import { scaleIntervals } from "../theory/scales";
import { arrange, CHORD_CHOICES, drumTrack, GROOVES, JAM_PROGRESSIONS, jamMarkers, scalePositions } from "./band";
import type { Marker } from "./resolveCanvas";

const groove = (id: string) => GROOVES.find((g) => g.id === id)!;
const roots = (a: ReturnType<typeof arrange>) => a.bars.map((bar) => a.events.find((e) => e.part === "bass" && e.at === bar.at)!.midis[0]);

describe("grooves", () => {
  test("every groove arranges its own progression, with every lane one full bar long", () => {
    for (const g of GROOVES) {
      const a = arrange(g, g.root, g.numerals);
      expect(a.beats).toBe(Math.ceil(4 / g.numerals.length) * g.numerals.length * (g.beats ?? 4));
      expect(a.bars.length).toBeGreaterThanOrEqual(4);
      expect(a.events.every((e) => e.at >= 0 && e.at < a.beats)).toBe(true);
      expect(a.events.some((e) => e.part === "kick")).toBe(true);
    }
  });

  test("backbeat: rock snare on beats 2 and 4, trap clap on beat 3 (half time), reggae kick only on beat 3 (one drop)", () => {
    const at = (id: string, part: string) => arrange(groove(id), "C", ["I"]).events.filter((e) => e.part === part && e.at < 4).map((e) => e.at);
    expect(at("rock", "snare")).toEqual([1, 3]);
    expect(at("trap", "clap")).toEqual([2]);
    expect(at("reggae", "kick")).toEqual([2]);
  });

  test("the shuffle plays on a triplet grid: hats long-short on each beat", () => {
    const hats = arrange(groove("blues"), "A", ["I7"]).events.filter((e) => e.part === "hat" && e.at < 4).map((e) => +e.at.toFixed(3));
    expect(hats).toEqual([0, 0.667, 1, 1.667, 2, 2.667, 3, 3.667]);
  });
});

describe("arrangement", () => {
  test("a short progression repeats to four bars, and only the last bar has the fill", () => {
    const a = arrange(groove("rock"), "A", ["i", "bVII"]);
    expect(a.bars.map((b) => b.symbol)).toEqual(["Am", "G", "Am", "G"]);
    const toms = a.events.filter((e) => e.part === "tom").map((e) => e.at);
    expect(toms.length).toBeGreaterThan(0);
    expect(toms.every((at) => at >= 12)).toBe(true);
    expect(arrange(groove("rock"), "A", ["i", "bVII"], { fills: false }).events.some((e) => e.part === "tom")).toBe(false);
  });

  test("6/8: two dotted-quarter beats per bar, six eighths, snare on the second pulse", () => {
    const a = arrange(groove("six-eight"), "D", ["I"], { fills: false });
    expect(a.barBeats).toBe(2);
    expect(a.countIn.length).toBe(6); // the count-in counts the eighths: 1 2 3 4 5 6
    expect(arrange(groove("rock"), "A", ["i"]).countIn).toEqual([0, 1, 2, 3]);
    expect(a.events.filter((e) => e.part === "hat" && e.at < 2).length).toBe(6);
    expect(a.events.filter((e) => e.part === "snare" && e.at < 2).map((e) => e.at)).toEqual([1]);
  });
});

describe("bass line", () => {
  test("I–V–vi–IV in C: roots C G A F, kept between E1 and D#2", () => {
    const a = arrange(groove("pop"), "C", ["I", "V", "vi", "IV"]);
    expect(roots(a)).toEqual(["C2", "G1", "A1", "F1"].map(midi));
    expect(a.events.filter((e) => e.part === "bass").every((e) => e.midis[0] >= midi("E1") && e.midis[0] <= midi("G2"))).toBe(true);
  });

  test("the pop bar ends on the fifth: G over C", () => {
    const bar1 = arrange(groove("pop"), "C", ["I"]).events.filter((e) => e.part === "bass");
    expect(bar1.at(-1)!.midis).toEqual([midi("G2")]);
  });

  test("blues boogie walks the chord's own root, 3rd, 5th and 6th: A7 gives A C# E F#", () => {
    const notes = arrange(groove("blues"), "A", ["I7"]).events.filter((e) => e.part === "bass").map((e) => e.midis[0]);
    expect([...new Set(notes)]).toEqual(["A1", "C#2", "E2", "F#2"].map(midi));
  });

  test("funk takes the seventh from the chord: D in Em7", () => {
    const notes = arrange(groove("funk"), "E", ["i7"]).events.filter((e) => e.part === "bass").map((e) => e.midis[0]);
    expect(notes).toContain(midi("D2"));
  });

  test("the 808 in F minor: F, D♭, A♭, E♭ (spelled from the key, not as sharps)", () => {
    const a = arrange(groove("trap"), "F", ["i", "bVI", "bIII", "bVII"]);
    expect(a.bars.map((b) => b.symbol)).toEqual(["Fm", "Db", "Ab", "Eb"]);
    expect(roots(a)).toEqual(["F1", "Db2", "Ab1", "Eb2"].map(midi));
  });
});

describe("progressions", () => {
  test("every progression parses in every key root of the circle", () => {
    for (const p of JAM_PROGRESSIONS) for (const root of ["C", "G", "D", "A", "E", "F", "Bb", "Eb"]) expect(() => arrange(GROOVES[0], root, p.numerals)).not.toThrow();
  });

  test("seven-note scales hold every chord tone of their progression", () => {
    for (const p of JAM_PROGRESSIONS.filter((x) => scaleIntervals(x.scale).length === 7)) {
      const scale = new Set(scaleIntervals(p.scale).map((i) => chroma(transpose("C", i))));
      for (const n of p.numerals) {
        const chord = parseNumeral("C", n);
        for (const i of chordIntervals(chord.chord)) expect(scale.has(chroma(transpose(chord.root, i))), `${p.name}: ${chord.symbol}`).toBe(true);
      }
    }
  });
});

describe("jam markers", () => {
  const marker = (m: number): Marker => ({ midi: m, pitch: "", pitchClass: "", role: "scale", label: "", focus: false, echo: false, dimmed: false });
  const scale = [57, 60, 62, 64, 67].map(marker); // A minor pentatonic: A C D E G

  test("over F major (F A C), A and C are chord tones; no scale note is F so none is the root", () => {
    expect(jamMarkers(scale, "A", { root: "F", chromas: [5, 9, 0] }).map((m) => m.role)).toEqual(["chord", "chord", "scale", "scale", "scale"]);
  });
  test("over Am the A is the root and C E chord tones", () => {
    expect(jamMarkers(scale, "A", { root: "A", chromas: [9, 0, 4] }).map((m) => m.role)).toEqual(["root", "chord", "scale", "chord", "scale"]);
  });
  test("with chord names hidden only the key root stands out", () => {
    expect(jamMarkers(scale, "A").map((m) => m.role)).toEqual(["root", "scale", "scale", "scale", "scale"]);
  });
});

describe("chord choices and positions", () => {
  test("every chord choice is a numeral the arranger reads", () => {
    expect(() => arrange(GROOVES[0], "C", CHORD_CHOICES)).not.toThrow();
  });
  test("A minor pentatonic on guitar: windows from fret 5 (A on the low E), then C, D, E, G above it", () => {
    expect(scalePositions("A", scaleIntervals("minor-pentatonic"), "E2", 15)).toEqual([[5, 9], [8, 12], [10, 14]]);
  });
  test("E minor pentatonic starts at the open string", () => {
    expect(scalePositions("E", scaleIntervals("minor-pentatonic"), "E2", 15).map(([a]) => a)).toEqual([0, 3, 5, 7, 10]);
  });
});

describe("lesson drum track", () => {
  test("eight beats of rock: two bars, snare on 2 and 4 of the first, the fill's toms in the second", () => {
    const d = drumTrack("rock", 8);
    expect(d.filter((e) => e.part === "snare" && e.at < 4).map((e) => e.at)).toEqual([1, 3]);
    expect(d.filter((e) => e.part === "tom").every((e) => e.at >= 4)).toBe(true);
    expect(d.every((e) => e.at < 8)).toBe(true);
  });
  test("a one-bar loop has no fill, and an unknown groove is an error", () => {
    expect(drumTrack("rock", 4).some((e) => e.part === "tom")).toBe(false);
    expect(() => drumTrack("polka", 4)).toThrow();
  });
});
