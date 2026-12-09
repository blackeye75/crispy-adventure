import { AbsoluteFill, interpolate } from "remotion";
import { C, LINEAR, serif } from "../../theme";
import { Piano } from "../kit";
import { Follow, GoldCover, goldText, NOTE, patternReel, Tag } from "../gold";
import A from "./arrangement.json";
import script from "./script.json";
import timing from "./timing.json";

// Pattern #7: the boogie bass line. Left hand 1 3 5 6 ♭7 6 5 3 (C E G A B♭ A G E): the chord, plus the 6th and the
// ♭7 of a dominant seventh, which is where the blues comes from. Twist: the minor version (E♭). Guitar plays the same
// steps in A on the A string, frets 0 4 7 9 10. Black and gold, Pattern format + reach rules.

const PIANO = { from: 48, to: 72 }; // C3 to C5
const FRETS = [0, 4, 7, 9, 10, 9, 7, 4];
const GUITAR_STEP = 8, GUITAR_AT = 6;
const BLUES = 54; // frames into the why line's first part: "A and B flat add the blues"

/** The riff on one string, written like tab: each fret lights as it sounds. */
const OneString = ({ f }: { f: number }) => (
  <>
    <div style={{ position: "absolute", left: 80, right: 80, top: 760, height: 200 }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 98, height: 4, backgroundColor: C.muted }} />
      <div style={{ position: "absolute", left: -8, top: 60, fontSize: 56, fontWeight: 700, color: C.muted }}>A</div>
      {FRETS.map((fret, k) => {
        const at = GUITAR_AT + k * GUITAR_STEP, on = f >= at;
        return (
          <div key={k} style={{ position: "absolute", left: 80 + k * 106, top: 50, width: 96, height: 96, borderRadius: 48, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 52, fontWeight: 700,
            backgroundColor: on ? C.gold : C.card, color: on ? C.bg : C.muted, border: `3px solid ${C.gold}`, scale: String(interpolate(f, [at, at + 4, at + 10], [1, 1.15, 1], LINEAR)) }}>{fret}</div>
        );
      })}
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1000, textAlign: "center", fontSize: 40, fontWeight: 600, color: C.muted }}>A string · frets 0 4 7 9 10, then back</div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1180, display: "flex", justifyContent: "center" }}><Tag f={f} at={GUITAR_AT + FRETS.length * GUITAR_STEP} solid tilt={-3} style={{ fontSize: 48 }}>🔖 Save this</Tag></div>
  </>
);

const { Reel, frames } = patternReel({
  dir: "vertical/boogie", A, script, timing, tag: "PATTERN #7", level: "EASY", piano: PIANO,
  titles: {
    hook: <>Guess the {goldText("style")}</>, piano: <>{goldText("C E G A B♭")}</>, guitar: <>On {goldText("guitar")}</>,
    twist: <>Make it {goldText("minor")}</>, why: <>Here’s {goldText("why")}<br />it works</>,
  },
  names: { C7: "C7", F7: "F7", Cm7: "Cm7", Cm: "Cm" },
  rest: { hook: [48, 52, 55], piano: [48, 52, 55, 57, 58], twist: [48, 51, 55, 57, 58] },
  marks: (held): Record<number, string> => Object.fromEntries([[58, "♭7"], [51, "♭3"]].filter(([m]) => held.includes(m as number))),
  boxes: [],
  guitar: {
    frames: GUITAR_AT + FRETS.length * GUITAR_STEP + 18,
    render: (f) => <OneString f={f} />,
    hits: FRETS.map((fret, k) => ({ at: GUITAR_AT + k * GUITAR_STEP, midis: [45 + fret] })),
  },
  whyLength: 22,
  whyHits: [{ cue: 1, at: 4, midis: [48, 52, 55] }, { cue: 1, at: BLUES, midis: [57] }, { cue: 1, at: BLUES + 10, midis: [58] }],
  why: (f, cue) => {
    if (f >= cue(2)) {
      return (
        <>
          <AbsoluteFill style={{ top: 600, height: 560, alignItems: "center", justifyContent: "center", gap: 24 }}>
            <div style={{ fontSize: 44, fontWeight: 600, color: C.muted }}>The answer</div>
            <Tag f={f} at={cue(2) + 2} solid style={{ fontFamily: serif, fontSize: 120, padding: "8px 56px" }}>Boogie-woogie</Tag>
            {f >= cue(2) + 12 && <div style={{ fontFamily: serif, fontSize: 60 }}>the roots of rock and roll</div>}
          </AbsoluteFill>
          <Follow f={f} at={cue(2) + 30} next="Pattern #8" />
        </>
      );
    }
    const chord = f >= cue(1), blues = f >= cue(1) + BLUES, flat = f >= cue(1) + BLUES + 10;
    const lit: Record<number, number> = chord ? { 48: 0.6, 52: 0.6, 55: 0.6 } : {};
    if (blues) lit[57] = 1;
    if (flat) lit[58] = 1;
    const shown = Object.keys(lit).map(Number);
    return (
      <>
        <Piano from={48} to={60} top={680} lit={lit} labels={Object.fromEntries(shown.map((m) => [m, NOTE[m % 12]]))}
          badges={Object.fromEntries(([[48, "1", chord], [52, "3", chord], [55, "5", chord], [57, "6", blues], [58, "♭7", flat]] as const).filter(([, , on]) => on).map(([m, t]) => [m, t]))} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 1256, display: "flex", justifyContent: "center", gap: 24 }}>
          {chord && <Tag f={f} at={cue(1) + 4} tilt={0} style={{ fontSize: 44 }}>the chord</Tag>}
          {blues && <Tag f={f} at={cue(1) + BLUES} solid tilt={0} style={{ fontSize: 44 }}>+ the blues</Tag>}
        </div>
      </>
    );
  },
});

export const BoogieReel = Reel;
export const BOOGIE_FRAMES = frames;
export const BoogieCover = () => <GoldCover tag="PATTERN #7" level="EASY" title={<>Instant {goldText("boogie")}</>} piano={PIANO} lit={[48, 52, 55, 57, 58]} line="1 · 3 · 5 · 6 · ♭7" />;
