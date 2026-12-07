import { AbsoluteFill } from "remotion";
import { C, serif } from "../../theme";
import { Piano } from "../kit";
import { Follow, GoldCover, goldText, NOTE, patternReel, Tag } from "../gold";
import A from "./arrangement.json";
import script from "./script.json";
import timing from "./timing.json";

// Pattern #4: Spanish in 4 chords. Am G F E is i ♭VII ♭VI V in A minor (the Andalusian cadence). E major's G♯ comes
// from A harmonic minor and leads back to A. Twist: twice as fast. Black and gold, Pattern format + reach rules.

const AM = [57, 60, 64], E = [52, 56, 59];
const TURN = 70; // frames into the why line's second part: "…and E major pulls you home"
const PIANO = { from: 52, to: 72 }; // E3 to C5

const { Reel, frames } = patternReel({
  dir: "vertical/spanish", A, script, timing, tag: "PATTERN #4", level: "EASY", piano: PIANO,
  titles: {
    hook: <>4 chords, {goldText("one country")}</>, piano: <>{goldText("Am → G → F → E")}</>, guitar: <>On {goldText("guitar")}</>,
    twist: <>Twice as {goldText("fast")}</>, why: <>Here’s {goldText("why")}<br />it works</>,
  },
  names: { Am: "Am", G: "G", F: "F", E: "E" },
  rest: { hook: AM, piano: AM, twist: AM },
  marks: (held): Record<number, string> => (held.includes(56) ? { 56: "♯" } : {}),
  boxes: [
    { name: "Am", frets: "x02210", midis: [45, 52, 57, 60, 64] },
    { name: "G", frets: "320003", midis: [43, 47, 50, 55, 59, 67] },
    { name: "F", frets: "xx3211", midis: [53, 57, 60, 65] },
    { name: "E", frets: "022100", midis: [40, 47, 52, 56, 59, 64] },
  ],
  whyLength: 34,
  whyHits: [
    ...[45, 43, 41, 40].map((m, k) => ({ cue: 1, at: 6 + k * 12, midis: [m] })),
    { cue: 1, at: TURN, midis: [40, ...E] }, { cue: 1, at: TURN + 30, midis: [45, ...AM] },
  ],
  why: (f, cue) => {
    if (f < cue(1) + TURN) {
      const shown = f < cue(1) ? 0 : Math.min(4, 1 + Math.floor((f - cue(1) - 6) / 12));
      return (
        <AbsoluteFill style={{ top: 620, height: 640, alignItems: "center", justifyContent: "center", flexDirection: "row", gap: 24 }}>
          {["A", "G", "F", "E"].slice(0, shown).map((l, k) => (
            <Tag key={l} f={f} at={cue(1) + 6 + k * 12} solid={k === 3} tilt={k % 2 ? 2 : -2} style={{ fontFamily: serif, fontSize: 110, padding: "16px 40px", translate: `0px ${k * 56 - 84}px` }}>{l}</Tag>
          ))}
          {f >= cue(1) && <div style={{ position: "absolute", top: 560, fontSize: 40, fontWeight: 600, color: C.muted }}>the bass walks down</div>}
        </AbsoluteFill>
      );
    }
    if (f >= cue(2)) {
      return (
        <>
          <AbsoluteFill style={{ top: 600, height: 560, alignItems: "center", justifyContent: "center", gap: 24 }}>
            <div style={{ fontSize: 44, fontWeight: 600, color: C.muted }}>The answer</div>
            <Tag f={f} at={cue(2) + 2} solid style={{ fontFamily: serif, fontSize: 160, padding: "8px 64px" }}>Spain</Tag>
            {f >= cue(2) + 12 && <div style={{ fontFamily: serif, fontSize: 64 }}>the sound of flamenco</div>}
          </AbsoluteFill>
          <Follow f={f} at={cue(2) + 30} next="Pattern #5" />
        </>
      );
    }
    const home = f >= cue(1) + TURN + 30;
    const lit = Object.fromEntries((home ? AM : E).map((m) => [m, 0.9]));
    return (
      <>
        <Piano {...PIANO} top={600} lit={lit} labels={Object.fromEntries((home ? AM : E).map((m) => [m, NOTE[m % 12]]))} marks={home ? {} : { 56: "pulls ↗" }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 1180, display: "flex", justifyContent: "center" }}><Tag f={f} at={cue(1) + TURN + (home ? 30 : 0)} key={String(home)} solid={home} style={{ fontFamily: serif, fontSize: 64 }}>{home ? "home: A minor" : "E major"}</Tag></div>
      </>
    );
  },
});

export const SpanishReel = Reel;
export const SPANISH_FRAMES = frames;
export const SpanishCover = () => <GoldCover tag="PATTERN #4" level="EASY" title={<>Spanish in {goldText("4 chords")}</>} piano={PIANO} lit={[...E]} line="Am → G → F → E" />;
