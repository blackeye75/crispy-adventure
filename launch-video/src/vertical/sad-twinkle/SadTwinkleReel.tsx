import { Audio } from "@remotion/media";
import type { ReactNode } from "react";
import { AbsoluteFill, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { C, LINEAR, serif, sans } from "../../theme";
import { Backdrop, BEAT, ducked, fade, Hit, Piano, segmentsOf, struck, timeline } from "../kit";
import { Follow, GoldChrome, GoldCover, goldText, Tag } from "../gold";
import A from "./arrangement.json";
import script from "./script.json";
import timing from "./timing.json";

// Same song, but sad #1: Twinkle Twinkle Little Star (traditional melody, public domain), first line, in C minor.
// Only two melody notes change: E to E♭ and A to A♭. The G chord keeps B natural (harmonic minor). Black and gold;
// hook plays the sad version first, the trick lands by about 12 s, the answer to the comment question comes last.

const SEGS = segmentsOf(A);
const SEG_OF: Record<string, string> = { hook: "show", sad: "sad" };
const INTRO = SEGS.show.frames;
const tl = timeline(script, timing, { hook: INTRO + 4, change: 30, sad: SEGS.sad.frames, why: 50 });
export const SAD_TWINKLE_FRAMES = tl.total;
const voiceAt = (id: string) => tl.start(id) + (id === "hook" ? INTRO : 0);
const segAt = (id: string) => (id === "hook" ? 4 : tl.start(id) + tl.voice(id) + 4);

const PIANO = { from: 60, to: 72 }; // C4 to C5
const NAME: Record<number, string> = { 60: "C", 62: "D", 63: "E♭", 64: "E", 65: "F", 67: "G", 68: "A♭", 69: "A", 72: "C" };
const CHAPTERS: [string, string[]][] = [["Hear", ["hook"]], ["Change", ["change"]], ["Play", ["sad"]], ["Why", ["why"]]];
const TITLES: Record<string, ReactNode> = {
  hook: <>Twinkle… {goldText("but sad")}</>, change: <>Move {goldText("two")} notes</>, sad: <>Same song, {goldText("sad")}</>, why: <>Here’s {goldText("why")}<br />it works</>,
};
const labels = (ms: number[]) => Object.fromEntries(ms.map((m) => [m, NAME[m]]));

/** Reel 28: Same song, but sad #1. 9:16, about 35 s. */
export const SadTwinkleReel = () => {
  const frame = useCurrentFrame();
  const { id, f, len } = tl.at(frame);
  const cue = (k: number) => tl.cue(id, k) + (id === "hook" ? INTRO : 0);
  const chapter = CHAPTERS.findIndex(([, ids]) => ids.includes(id));
  const seg = SEG_OF[id];
  const segF = seg ? frame - segAt(id) : -1;
  const live = !!seg && segF >= 0 && segF < SEGS[seg].len * BEAT;

  let stage: ReactNode = null;
  if (seg) {
    const { held, chord } = live ? struck(SEGS[seg], segF / BEAT) : { held: [], chord: undefined };
    stage = (
      <>
        <Piano {...PIANO} top={600} lit={Object.fromEntries(held.map((m) => [m, 1]))} labels={labels(held)} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 1180, display: "flex", justifyContent: "center" }}>
          {id === "hook" && !live ? <Tag f={f} at={cue(1)} solid tilt={2}>Comment ↓</Tag>
            : chord && <Tag key={chord} f={segF} at={SEGS[seg].chords.find((c) => c.c === chord)!.b * BEAT} style={{ fontFamily: serif, fontSize: 72 }}>{chord}</Tag>}
        </div>
      </>
    );
  } else if (id === "change") {
    const moved = f >= cue(1) + 30;
    const from = [64, 69], to = [63, 68];
    stage = (
      <>
        <Piano {...PIANO} top={600} lit={Object.fromEntries((moved ? to : from).map((m) => [m, 1]))} labels={labels(moved ? to : from)} marks={moved ? { 63: "↓", 68: "↓" } : {}} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 1180, display: "flex", justifyContent: "center", gap: 24 }}>
          <Tag f={f} at={moved ? cue(1) + 30 : 4} key={String(moved)} solid={moved} style={{ fontFamily: serif, fontSize: 64 }}>{moved ? "E♭ · A♭" : "E · A"}</Tag>
        </div>
      </>
    );
  } else if (id === "why") {
    const minor = f < cue(2);
    stage = minor ? (
      <>
        <Piano {...PIANO} top={600} lit={f >= cue(1) ? { 60: 0.6, 63: 1, 67: 0.6 } : {}} labels={f >= cue(1) ? { 60: "C", 63: "E♭", 67: "G" } : {}} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 1180, display: "flex", justifyContent: "center" }}><Tag f={f} at={cue(1)} style={{ fontFamily: serif, fontSize: 64 }}>C minor</Tag></div>
      </>
    ) : (
      <>
        <AbsoluteFill style={{ top: 600, height: 640, alignItems: "center", justifyContent: "center", gap: 16 }}>
          <Tag f={f} at={cue(2) + 10} solid style={{ fontFamily: serif, fontSize: 200, padding: "8px 72px" }}>2</Tag>
          {f >= cue(2) + 18 && <div style={{ fontFamily: serif, fontSize: 72, marginTop: 24 }}>notes. That’s all.</div>}
        </AbsoluteFill>
        <Follow f={f} at={cue(2) + 40} next="Same song, but sad #2" />
      </>
    );
  }

  const quiet = Object.entries(SEG_OF).map(([line, s]): [number, number] => [segAt(line), segAt(line) + SEGS[s].len * BEAT]);
  return (
    <AbsoluteFill style={{ backgroundColor: C.bg, color: C.text, fontFamily: sans }}>
      <Backdrop frame={frame} fromBlack={false} />
      <AbsoluteFill style={{ opacity: frame < 6 ? 1 : fade(f, len, 6, 4) }}>{stage}</AbsoluteFill>
      <GoldChrome instant={frame < 6} tag="SAME SONG, BUT SAD #1" level="EASY" promise={id !== "why" && "Answer ↓ at the end"} chapters={CHAPTERS.map(([n]) => n)} chapter={chapter} f={f} len={len} title={TITLES[id]} caption={script[tl.index(id)].show} />

      <Audio src={staticFile("vertical/sad-twinkle/bed-main.wav")} loop volume={(v) => ducked(v, tl.total, quiet) * interpolate(v, [tl.start("change"), tl.start("change") + 10, tl.start("sad"), tl.start("sad") + 10], [1, 0.4, 0.4, 1], LINEAR)} />
      {script.map((line, i) => (
        <Sequence key={line.id} from={voiceAt(line.id)} durationInFrames={tl.voice(line.id) + 10} layout="none">
          <Audio src={staticFile(`vertical/sad-twinkle/vo-${i + 1}.wav`)} volume={0.85} />
        </Sequence>
      ))}
      {Object.entries(SEG_OF).map(([line, s]) => (
        <Sequence key={s} from={segAt(line)} durationInFrames={SEGS[s].frames + 30} layout="none">
          <Audio src={staticFile(`vertical/sad-twinkle/seg-${s}.wav`)} volume={0.9} />
        </Sequence>
      ))}
      <Hit at={tl.start("change") + 4} midis={[64]} volume={0.4} />
      <Hit at={tl.start("change") + 14} midis={[69]} volume={0.4} />
      <Hit at={tl.start("change") + tl.cue("change", 1) + 30} midis={[63]} volume={0.4} />
      <Hit at={tl.start("change") + tl.cue("change", 1) + 40} midis={[68]} volume={0.4} />
      <Hit at={tl.start("why") + tl.cue("why", 1)} midis={[48, 60, 63, 67]} volume={0.35} />
    </AbsoluteFill>
  );
};

export const SadTwinkleCover = () => <GoldCover tag="SAME SONG, BUT SAD #1" level="EASY" title={<>Twinkle Twinkle,<br />{goldText("but sad")}</>} piano={PIANO} lit={[63, 68]} names={NAME} line="Change just two notes" />;
