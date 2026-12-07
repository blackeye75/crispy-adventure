import { AbsoluteFill } from "remotion";
import { C, serif } from "../../theme";
import { Piano } from "../kit";
import { Follow, GoldCover, goldText, NOTE, patternReel, Tag } from "../gold";
import A from "./arrangement.json";
import script from "./script.json";
import timing from "./timing.json";

// Pattern #5: the spy sound, a line cliché. Hold A minor while one voice walks A G♯ G F♯ (Am, Am(maj7), Am7, Am6).
// Twist: in major, walking up G G♯ A B♭ over C (C, Caug, C6, C7), resolving to F. Black and gold, Pattern format.

const PIANO = { from: 55, to: 72 }; // G3 to C5
const WALK = [69, 68, 67, 66];

const { Reel, frames } = patternReel({
  dir: "vertical/spy", A, script, timing, tag: "PATTERN #5", level: "EASY", piano: PIANO,
  titles: {
    hook: <>The {goldText("spy")} sound</>, piano: <>One note {goldText("walks")}</>, guitar: <>On {goldText("guitar")}</>,
    twist: <>Major, {goldText("walking up")}</>, why: <>Here’s {goldText("why")}<br />it works</>,
  },
  names: { Am: "Am", AmMaj7: "Am(maj7)", Am7: "Am7", Am6: "Am6", C: "C", Caug: "C+", C6: "C6", C7: "C7", F: "F" },
  rest: { hook: [60, 64, 69], piano: [60, 64, 69], twist: [60, 64, 67] },
  boxes: [
    { name: "Am", frets: "x02210", midis: [45, 52, 57, 60, 64] },
    { name: "Am(maj7)", frets: "x02110", midis: [45, 52, 56, 60, 64] },
    { name: "Am7", frets: "x02010", midis: [45, 52, 55, 60, 64] },
    { name: "Am6", frets: "x04210", midis: [45, 54, 57, 60, 64] },
  ],
  whyLength: 34,
  whyHits: WALK.map((m, k) => ({ cue: 1, at: 4 + k * 14, midis: [60, 64, m] })),
  why: (f, cue) => {
    if (f < cue(2)) {
      const step = f < cue(1) ? -1 : Math.min(3, Math.floor((f - cue(1) - 4) / 14));
      const lit: Record<number, number> = { 60: 0.45, 64: 0.45 };
      if (step >= 0) lit[WALK[step]] = 1;
      return (
        <>
          <Piano {...PIANO} top={600} lit={lit} labels={{ 60: "C", 64: "E", ...(step >= 0 ? { [WALK[step]]: NOTE[WALK[step] % 12] } : {}) }} />
          {f >= cue(1) && <div style={{ position: "absolute", left: 0, right: 0, top: 1190, textAlign: "center", fontSize: 40, fontWeight: 600, color: C.muted }}>the rest stay still</div>}
        </>
      );
    }
    return (
      <>
        <AbsoluteFill style={{ top: 600, height: 640, alignItems: "center", justifyContent: "center", gap: 16 }}>
          <Tag f={f} at={cue(2) + 20} solid style={{ fontFamily: serif, fontSize: 200, padding: "8px 72px" }}>1</Tag>
          {f >= cue(2) + 28 && <div style={{ fontFamily: serif, fontSize: 72, marginTop: 24 }}>chord, one moving note</div>}
        </AbsoluteFill>
        <Follow f={f} at={cue(2) + 50} next="Pattern #6" />
      </>
    );
  },
});

export const SpyReel = Reel;
export const SPY_FRAMES = frames;
export const SpyCover = () => <GoldCover tag="PATTERN #5" level="EASY" title={<>The {goldText("spy")} sound</>} piano={PIANO} lit={[60, 64, 66]} line="One chord, one walking note" />;
