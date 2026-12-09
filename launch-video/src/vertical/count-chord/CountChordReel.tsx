import { Audio } from "@remotion/media";
import type { ReactNode } from "react";
import { AbsoluteFill, Sequence, staticFile, useCurrentFrame } from "remotion";
import { C, serif, sans } from "../../theme";
import { Backdrop, BEAT, ducked, fade, Hit, Piano, segmentsOf, struck, timeline } from "../kit";
import { Follow, GoldChrome, GoldCover, goldText, NOTE, Tag } from "../gold";
import A from "./arrangement.json";
import script from "./script.json";
import timing from "./timing.json";

// Find it fast #2: any major chord on piano by counting. From the root, 4 keys up (black keys too) is the major third,
// 3 more is the fifth (a minor third above it). Minor: 3 then 4. Black and gold; the hook climbs through C D E F G A B C.

const SEGS = segmentsOf(A);
const INTRO = SEGS.show.frames;
const tl = timeline(script, timing, { hook: INTRO + 4, count: 16, try: 20, twist: 20, why: 44 });
export const COUNT_CHORD_FRAMES = tl.total;
const voiceAt = (id: string) => tl.start(id) + (id === "hook" ? INTRO : 0);

const PIANO = { from: 60, to: 72 }; // C4 to C5: one octave, so the counting badges have room
const STEP = 8; // frames between counted keys
const NAMES: Record<string, string> = { C2: "C" };
const NAME: Record<number, string> = { ...Object.fromEntries(Array.from({ length: 17 }, (_, i) => [60 + i, NOTE[i % 12]])), 66: "F♯", 63: "E♭" };
const CHAPTERS: [string, string[]][] = [["Hear", ["hook"]], ["Count", ["count", "try"]], ["Twist", ["twist"]], ["Why", ["why"]]];
const TITLES: Record<string, ReactNode> = {
  hook: <>Any {goldText("major")} chord</>, count: <>Count {goldText("4")}, then {goldText("3")}</>, try: <>Try {goldText("D")}</>, twist: <>{goldText("3")}, then {goldText("4")}</>, why: <>Here’s {goldText("why")}<br />it works</>,
};

/**
 * Counting up from `root`: `first` keys, then `second` more, starting `at` frames in. The key being counted shows its
 * number; each landing key stays lit with its name.
 */
function counted(f: number, root: number, first: number, second: number, at: number, at2: number) {
  const lit: Record<number, number> = { [root]: 1 }, badges: Record<number, string> = {};
  const run = (from: number, n: number, start: number) => {
    for (let k = 1; k <= n; k++) {
      if (f < start + (k - 1) * STEP) break;
      const m = from + k;
      if (k === n) lit[m] = 1;
      else lit[m] = Math.max(lit[m] ?? 0, 0.35);
      badges[m] = String(k);
    }
  };
  run(root, first, at);
  run(root + first, second, at2);
  const labels = Object.fromEntries(Object.entries(lit).filter(([, v]) => v === 1).map(([m]) => [m, NAME[+m]]));
  return { lit, badges, labels };
}

/** Reel 32: Find it fast #2, any major chord. 9:16, about 38 s. */
export const CountChordReel = () => {
  const frame = useCurrentFrame();
  const { id, f, len } = tl.at(frame);
  const cue = (k: number) => tl.cue(id, k) + (id === "hook" ? INTRO : 0);
  const chapter = CHAPTERS.findIndex(([, ids]) => ids.includes(id));
  const below = (node: ReactNode) => <div style={{ position: "absolute", left: 0, right: 0, top: 1180, display: "flex", justifyContent: "center" }}>{node}</div>;

  let stage: ReactNode = null;
  if (id === "hook") {
    const segF = frame - 4, live = segF >= 0 && segF < SEGS.show.len * BEAT;
    const { held, chord } = live ? struck(SEGS.show, segF / BEAT) : { held: [60, 64, 67], chord: undefined };
    stage = (
      <>
        <Piano from={60} to={79} top={600} lit={Object.fromEntries(held.map((m) => [m, 1]))} />
        {below(!live ? <Tag f={f} at={cue(1)} solid tilt={2}>Comment ↓</Tag> : chord && <Tag key={chord} f={segF} at={SEGS.show.chords.find((c) => c.c === chord)!.b * BEAT} style={{ fontFamily: serif, fontSize: 72 }}>{NAMES[chord] ?? chord}</Tag>)}
      </>
    );
  } else if (id === "count") {
    const c = counted(f, 60, 4, 3, 30, cue(1) + 4);
    stage = <><Piano {...PIANO} top={600} {...c} />{below(<Tag f={f} at={cue(2)} solid style={{ fontFamily: serif, fontSize: 64 }}>C major</Tag>)}</>;
  } else if (id === "try") {
    const c = counted(f, 62, 4, 3, cue(1) - 4 * STEP + 24, cue(1) + 38 - 2 * STEP);
    stage = <><Piano {...PIANO} top={600} {...c} />{below(<Tag f={f} at={cue(1) + 46} solid style={{ fontFamily: serif, fontSize: 64 }}>D major</Tag>)}</>;
  } else if (id === "twist") {
    const c = counted(f, 60, 3, 4, 10, 10 + 3 * STEP + 6);
    stage = <><Piano {...PIANO} top={600} {...c} />{below(<Tag f={f} at={cue(1)} solid style={{ fontFamily: serif, fontSize: 64 }}>C minor</Tag>)}</>;
  } else if (id === "why") {
    const card = (big: string, small: string, at: number, solid?: boolean) => (
      <div style={{ display: "flex", alignItems: "center", gap: 32 }}>
        <Tag f={f} at={at} solid={solid} tilt={0} style={{ fontFamily: serif, fontSize: 96, padding: "8px 40px" }}>{big}</Tag>
        {f >= at + 6 && <div style={{ fontSize: 48, fontWeight: 600 }}>{small}</div>}
      </div>
    );
    stage = f < cue(2) ? (
      <AbsoluteFill style={{ top: 620, height: 600, alignItems: "center", justifyContent: "center", gap: 56 }}>
        {card("4", "keys: a major 3rd", cue(1))}
        {card("3", "keys: a minor 3rd", cue(1) + 50)}
      </AbsoluteFill>
    ) : (
      <>
        <AbsoluteFill style={{ top: 600, height: 560, alignItems: "center", justifyContent: "center", gap: 40 }}>
          {card("4 + 3", "major", cue(2) + 4, true)}
          {card("3 + 4", "minor", cue(2) + 16)}
        </AbsoluteFill>
        <Follow f={f} at={cue(2) + 44} next="Find it fast #3" />
      </>
    );
  }

  const start = (line: string) => tl.start(line);
  const countHits = (line: string, root: number, first: number, second: number, at: number, at2: number) => [
    <Hit key={`${line}r`} at={start(line) + 2} midis={[root]} volume={0.35} />,
    <Hit key={`${line}a`} at={start(line) + at + (first - 1) * STEP} midis={[root + first]} volume={0.35} />,
    <Hit key={`${line}b`} at={start(line) + at2 + (second - 1) * STEP} midis={[root + first + second]} volume={0.35} />,
  ];
  return (
    <AbsoluteFill style={{ backgroundColor: C.bg, color: C.text, fontFamily: sans }}>
      <Backdrop frame={frame} fromBlack={false} />
      <AbsoluteFill style={{ opacity: frame < 6 ? 1 : fade(f, len, 6, 4) }}>{stage}</AbsoluteFill>
      <GoldChrome instant={frame < 6} tag="FIND IT FAST #2" level="EASY" promise={id !== "why" && "The why ↓ at the end"} chapters={CHAPTERS.map(([n]) => n)} chapter={chapter} f={f} len={len} title={TITLES[id]} caption={script[tl.index(id)].show} />

      <Audio src={staticFile("vertical/count-chord/bed-main.wav")} loop volume={(v) => ducked(v, tl.total, [[4, 4 + SEGS.show.len * BEAT]])} />
      {script.map((line, i) => (
        <Sequence key={line.id} from={voiceAt(line.id)} durationInFrames={tl.voice(line.id) + 10} layout="none">
          <Audio src={staticFile(`vertical/count-chord/vo-${i + 1}.wav`)} volume={0.85} />
        </Sequence>
      ))}
      <Sequence from={4} durationInFrames={SEGS.show.frames + 30} layout="none"><Audio src={staticFile("vertical/count-chord/seg-show.wav")} volume={0.9} /></Sequence>
      {countHits("count", 60, 4, 3, 30, tl.cue("count", 1) + 4)}
      <Hit at={start("count") + tl.cue("count", 2)} midis={[48, 60, 64, 67]} volume={0.35} />
      {countHits("try", 62, 4, 3, tl.cue("try", 1) - 4 * STEP + 24, tl.cue("try", 1) + 38 - 2 * STEP)}
      <Hit at={start("try") + tl.cue("try", 1) + 46} midis={[50, 62, 66, 69]} volume={0.35} />
      {countHits("twist", 60, 3, 4, 10, 10 + 3 * STEP + 6)}
      <Hit at={start("twist") + tl.cue("twist", 1)} midis={[48, 60, 63, 67]} volume={0.35} />
      <Hit at={start("why") + tl.cue("why", 2) + 4} midis={[60, 64, 67]} volume={0.3} />
      <Hit at={start("why") + tl.cue("why", 2) + 16} midis={[60, 63, 67]} volume={0.3} />
    </AbsoluteFill>
  );
};

export const CountChordCover = () => <GoldCover tag="FIND IT FAST #2" level="EASY" title={<>Any major chord:<br />{goldText("4, then 3")}</>} piano={PIANO} lit={[60, 64, 67]} names={{ 60: "C", 64: "E", 67: "G" }} line="Count keys, black ones too" />;
