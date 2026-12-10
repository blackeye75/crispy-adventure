import { describe, expect, test } from "vitest";
import { chordIntervals } from "../theory/chords";
import { parseNumeral } from "../theory/keys";
import { chroma, midi, transpose } from "../theory/notes";
import { scaleIntervals } from "../theory/scales";
import { arrange, GROOVES, JAM_PROGRESSIONS, jamMarkers } from "./band";
import type { Marker } from "./resolveCanvas";

const groove = (id: string) => GROOVES.find((g) => g.id === id)!;
const roots = (a: ReturnType<typeof arrange>) => a.bars.map((bar) => a.events.find((e) => e.part === "bass" && e.at === bar.at)!.midis[0]);

describe("grooves", () => {
  test("every groove arranges its own progression, with every lane one full bar long", () => {
    for (const g of GROOVES) {
      const a = arrange(g, g.root, g.numerals);
      expect(a.beats).toBe(g.numerals.length * 4);
      expect(a.events.every((e) => e.at >= 0 && e.at < a.beats)).toBe(true);
      expect(a.events.some((e) => e.part === "kick")).toBe(true);
    }
  });

  test("backbeat: rock snare on beats 2 and 4, trap clap on beat 3 (half time), reggae kick only on beat 3 (one drop)", () => {
    const at = (id: string, part: string) => arrange(groove(id), "C", ["I"]).events.filter((e) => e.part === part).map((e) => e.at);
    expect(at("rock", "snare")).toEqual([1, 3]);
    expect(at("trap", "clap")).toEqual([2]);
    expect(at("reggae", "kick")).toEqual([2]);
  });

  test("the shuffle plays on a triplet grid: hats long-short on each beat", () => {
    const hats = arrange(groove("blues"), "A", ["I7"]).events.filter((e) => e.part === "hat").map((e) => +e.at.toFixed(3));
    expect(hats).toEqual([0, 0.667, 1, 1.667, 2, 2.667, 3, 3.667]);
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
