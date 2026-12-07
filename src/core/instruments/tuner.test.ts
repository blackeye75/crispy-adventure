import { describe, expect, it } from "vitest";
import { midi } from "../theory/notes";
import { centsOff, detectPitch, midiHz, nearestNote, nearestString, steadyNotes, TUNER_TUNINGS } from "./tuner";

const RATE = 48000;
/** A test tone: the fundamental plus optional harmonics, as [harmonic, amplitude] pairs. */
const tone = (hz: number, harmonics: [number, number][] = [[1, 1]], length = 4096, rate = RATE) =>
  Float32Array.from({ length }, (_, i) => 0.4 * harmonics.reduce((sum, [h, amp]) => sum + amp * Math.sin((2 * Math.PI * hz * h * i) / rate), 0));

describe("note maths", () => {
  it("knows the open-string frequencies of guitar and bass", () => {
    expect(midiHz(midi("A4"))).toBe(440);
    expect(midiHz(midi("E2"))).toBeCloseTo(82.41, 2);
    expect(midiHz(midi("E4"))).toBeCloseTo(329.63, 2);
    expect(midiHz(midi("E1"))).toBeCloseTo(41.2, 2);
    expect(midiHz(midi("B0"))).toBeCloseTo(30.87, 2);
    expect(midiHz(midi("A4"), 442)).toBe(442);
  });

  it("measures cents: an octave is 1200, a half step 100", () => {
    expect(centsOff(880, 440)).toBeCloseTo(1200);
    expect(centsOff(midiHz(70), midiHz(69))).toBeCloseTo(100);
    expect(centsOff(436, 440)).toBeCloseTo(-15.81, 1);
  });

  it("finds the nearest note", () => {
    expect(nearestNote(440)).toEqual({ midi: 69, cents: 0 });
    const flatA = nearestNote(435);
    expect(flatA.midi).toBe(69);
    expect(flatA.cents).toBeCloseTo(-19.79, 1);
    expect(nearestNote(83).midi).toBe(midi("E2"));
  });

  it("picks the string being tuned", () => {
    const std = TUNER_TUNINGS.guitar[0][1];
    expect(nearestString(110.8, std).string).toBe(1); // A string, a little sharp
    expect(nearestString(110.8, std).cents).toBeGreaterThan(0);
    expect(nearestString(329, std).string).toBe(5); // high E
    expect(nearestString(midiHz(midi("B0")), TUNER_TUNINGS.bass[1][1])).toEqual({ string: 0, cents: 0 });
  });

  it("spells every tuning as real notes, low to high", () => {
    for (const [, tuning] of [...TUNER_TUNINGS.guitar, ...TUNER_TUNINGS.bass]) {
      const ms = tuning.map(midi);
      expect(ms.every((m, i) => i === 0 || m > ms[i - 1])).toBe(true);
    }
  });
});

describe("detectPitch", () => {
  const within = (hz: number, cents: number, samples = tone(hz)) => {
    const found = detectPitch(samples, RATE);
    expect(found).not.toBeNull();
    expect(Math.abs(centsOff(found!.hz, hz))).toBeLessThan(cents);
  };

  it("hears every open string of a guitar to within a cent", () => {
    for (const p of TUNER_TUNINGS.guitar[0][1]) within(midiHz(midi(p)), 1);
  });

  it("hears the low strings of a 5-string bass", () => {
    for (const p of TUNER_TUNINGS.bass[1][1]) within(midiHz(midi(p)), 1);
  });

  it("hears a string 7 cents flat as flat", () => {
    const found = detectPitch(tone(110 * 2 ** (-7 / 1200)), RATE)!;
    expect(centsOff(found.hz, 110)).toBeCloseTo(-7, 0);
  });

  it("is not fooled by strong overtones (no octave errors)", () => {
    // plucked strings: the 2nd and 3rd harmonics can be louder than the fundamental
    within(82.41, 2, tone(82.41, [[1, 0.4], [2, 1], [3, 0.7], [4, 0.3]]));
    within(41.2, 2, tone(41.2, [[1, 0.3], [2, 1], [3, 0.5]]));
  });

  it("works at 44.1 kHz too", () => {
    const found = detectPitch(tone(196, [[1, 1]], 4096, 44100), 44100)!;
    expect(Math.abs(centsOff(found.hz, 196))).toBeLessThan(1);
  });

  it("returns null for silence and for noise", () => {
    expect(detectPitch(new Float32Array(4096), RATE)).toBeNull();
    let seed = 1;
    const noise = Float32Array.from({ length: 4096 }, () => ((seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5) * 0.5);
    expect(detectPitch(noise, RATE)).toBeNull();
  });
});

describe("steadyNotes", () => {
  it("answers once a note holds, once per held note", () => {
    const next = steadyNotes(3);
    const a = midiHz(midi("A2")), g = midiHz(midi("G2"));
    expect([a, a].map(next)).toEqual([null, null]);
    expect(next(a * 1.01)).toBe(midi("A2")); // a little sharp is still A
    expect(next(a)).toBeNull(); // still ringing: not a new answer
    expect([g, a, g, g, g].map(next)).toEqual([null, null, null, null, midi("G2")]); // a flicker resets the count
  });

  it("lets the same note count again after silence", () => {
    const next = steadyNotes(2);
    const e = midiHz(midi("E1"));
    expect([e, e, null, e, e].map(next)).toEqual([null, midi("E1"), null, null, midi("E1")]);
  });

  it("works on real detector output for a bass note with strong harmonics", () => {
    const next = steadyNotes(2);
    const found = detectPitch(tone(midiHz(midi("A1")), [[1, 0.6], [2, 1], [3, 0.5]]), RATE, { minHz: 27, maxHz: 700 });
    expect([found!.hz, found!.hz].map(next)[1]).toBe(midi("A1"));
  });
});
