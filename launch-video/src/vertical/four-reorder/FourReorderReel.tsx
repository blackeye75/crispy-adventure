import { AbsoluteFill } from "remotion";
import { C, serif } from "../../theme";
import { Follow, GoldCover, goldText, patternReel, Tag } from "../gold";
import A from "./arrangement.json";
import script from "./script.json";
import timing from "./timing.json";

// Pattern #6: the four chords re-ordered. C G Am F (I V vi IV) is happy; start on Am (Am F C G) and the ear hears A
// minor as home (i VI III VII), so the same four chords sound sad. Black and gold, Pattern format + reach rules.

const ANSWER = 50; // frames into the why line's last part: "Same four chords, and the answer is sad"

/** One order of the four chords, its first chord in solid gold: the one that sounds like home. */
const Row = ({ f, at, chords, mood }: { f: number; at: number; chords: string[]; mood: string }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
    {chords.map((c, k) => <Tag key={c} f={f} at={at + k * 4} solid={k === 0} tilt={0} style={{ fontFamily: serif, fontSize: 64, padding: "12px 28px" }}>{c}</Tag>)}
    {f >= at + 20 && <div style={{ fontSize: 44, fontWeight: 600, color: C.gold, marginLeft: 16 }}>{mood}</div>}
  </div>
);

const { Reel, frames } = patternReel({
  dir: "vertical/four-reorder", A, script, timing, tag: "PATTERN #6", level: "EASY", piano: { from: 53, to: 72 },
  titles: {
    hook: <>Happy or {goldText("sad")}?</>, piano: <>{goldText("C → G → Am → F")}</>, guitar: <>On {goldText("guitar")}</>,
    twist: <>Start on {goldText("Am")}</>, why: <>Here’s {goldText("why")}<br />it works</>,
  },
  names: { C: "C", G: "G", Am: "Am", F: "F" },
  rest: { hook: [57, 60, 64], piano: [60, 64, 67], twist: [57, 60, 64] },
  boxes: [
    { name: "C", frets: "x32010", midis: [48, 52, 55, 60, 64] },
    { name: "G", frets: "320003", midis: [43, 47, 50, 55, 59, 67] },
    { name: "Am", frets: "x02210", midis: [45, 52, 57, 60, 64] },
    { name: "F", frets: "xx3211", midis: [53, 57, 60, 65] },
  ],
  whyLength: 30,
  whyHits: [{ cue: 1, at: 6, midis: [48, 60, 64, 67] }, { cue: 2, at: 0, midis: [45, 57, 60, 64] }],
  why: (f, cue) => {
    if (f >= cue(2) + ANSWER) {
      return (
        <>
          <AbsoluteFill style={{ top: 600, height: 560, alignItems: "center", justifyContent: "center", gap: 24 }}>
            <div style={{ fontSize: 44, fontWeight: 600, color: C.muted }}>The answer</div>
            <Tag f={f} at={cue(2) + ANSWER + 2} solid style={{ fontFamily: serif, fontSize: 160, padding: "8px 64px" }}>Sad</Tag>
            {f >= cue(2) + ANSWER + 12 && <div style={{ fontFamily: serif, fontSize: 60 }}>with the same four chords</div>}
          </AbsoluteFill>
          <Follow f={f} at={cue(2) + ANSWER + 30} next="Pattern #7" />
        </>
      );
    }
    return (
      <AbsoluteFill style={{ top: 640, height: 600, alignItems: "center", justifyContent: "center", gap: 64 }}>
        {f >= cue(1) && <div style={{ fontSize: 40, fontWeight: 600, color: C.muted }}>the first chord is home</div>}
        <Row f={f} at={cue(1) + 6} chords={["C", "G", "Am", "F"]} mood="happy" />
        <Row f={f} at={cue(2)} chords={["Am", "F", "C", "G"]} mood="sad" />
      </AbsoluteFill>
    );
  },
});

export const FourReorderReel = Reel;
export const FOUR_REORDER_FRAMES = frames;
export const FourReorderCover = () => <GoldCover tag="PATTERN #6" level="EASY" title={<>Same 4 chords,<br />{goldText("now sad")}</>} piano={{ from: 53, to: 72 }} lit={[57, 60, 64]} line="Just start on A minor" />;
