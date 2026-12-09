import { Audio } from "@remotion/media";
import type { ReactNode } from "react";
import { AbsoluteFill, Sequence, staticFile, useCurrentFrame } from "remotion";
import { C, serif, sans } from "../../theme";
import { Backdrop, BEAT, ducked, fade, Hit, Piano, segmentsOf, struck, timeline } from "../kit";
import { Follow, GoldChrome, GoldCover, goldText, NOTE, Tag } from "../gold";
import A from "./arrangement.json";
import script from "./script.json";
import timing from "./timing.json";

// Movie sounds #1: the diminished seventh chord. B D F A♭ is built from minor thirds (three keys each), so the four
// notes are evenly spaced and none of them sounds like the root: the ear cannot settle. It resolves to C (vii°7 to I).
// Spelled B D F A♭, so every name on screen is correct and familiar. Black and gold; no drums.

const SEGS = segmentsOf(A);
const SEG_OF: Record<string, string> = { hook: "show", play: "slow", escape: "escape" };
const INTRO = SEGS.show.frames;
const tl = timeline(script, timing, { hook: INTRO + 4, build: 12, play: SEGS.slow.frames, escape: SEGS.escape.frames, why: 40 });
export const HORROR_FRAMES = tl.total;
const voiceAt = (id: string) => tl.start(id) + (id === "hook" ? INTRO : 0);
const segAt = (id: string) => (id === "hook" ? 4 : tl.start(id) + tl.voice(id) + 4);

const PIANO = { from: 47, to: 72 }; // B2 to C5
const DIM = [59, 62, 65, 68]; // B D F A♭
const AFLAT = 40; // frames into the build line's last part: "Three more: A flat"
const CHAPTERS: [string, string[]][] = [["Hear", ["hook"]], ["Build", ["build"]], ["Play", ["play"]], ["Escape", ["escape"]], ["Why", ["why"]]];
const TITLES: Record<string, ReactNode> = {
  hook: <>The {goldText("scary")} chord</>, build: <>{goldText("Three")} keys apart</>, play: <>Slowly…</>, escape: <>The {goldText("escape")}</>, why: <>Here’s {goldText("why")}<br />it works</>,
};
// spelled for B D F A♭: the black key between G and A is A♭ here, never G♯
const labels = (ms: number[]) => Object.fromEntries(ms.map((m) => [m, m % 12 === 8 ? "A♭" : NOTE[m % 12]]));

/** Reel 31: Movie sounds #1, the diminished chord. 9:16, about 35 s. */
export const HorrorReel = () => {
  const frame = useCurrentFrame();
  const { id, f, len } = tl.at(frame);
  const cue = (k: number) => tl.cue(id, k) + (id === "hook" ? INTRO : 0);
  const chapter = CHAPTERS.findIndex(([, ids]) => ids.includes(id));
  const seg = SEG_OF[id];
  const segF = seg ? frame - segAt(id) : -1;
  const live = !!seg && segF >= 0 && segF < SEGS[seg].len * BEAT;

  let stage: ReactNode = null;
  if (seg) {
    const { held, chord } = live ? struck(SEGS[seg], segF / BEAT) : { held: id === "escape" ? [] : DIM, chord: undefined };
    stage = (
      <>
        <Piano {...PIANO} top={600} lit={Object.fromEntries(held.map((m) => [m, 1]))} labels={labels(held)} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 1180, display: "flex", justifyContent: "center" }}>
          {id === "hook" && !live && <Tag f={f} at={cue(1)} solid tilt={2}>Guess its name ↓</Tag>}
          {id === "escape" && chord === "C" && <Tag f={segF} at={2 * BEAT} solid style={{ fontFamily: serif, fontSize: 72 }}>C: relief</Tag>}
        </div>
      </>
    );
  } else if (id === "build") {
    const shown = [f >= 0, f >= cue(1) + 30, f >= cue(2), f >= cue(2) + AFLAT].map((on, k) => (on ? DIM[k] : 0)).filter(Boolean);
    stage = (
      <>
        <Piano {...PIANO} top={600} lit={Object.fromEntries(shown.map((m) => [m, 1]))} labels={labels(shown)}
          badges={Object.fromEntries(shown.slice(1).map((m) => [m, "3"]))} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 1180, display: "flex", justifyContent: "center" }}>
          <Tag f={f} at={cue(2) + AFLAT} solid style={{ fontFamily: serif, fontSize: 64 }}>B · D · F · A♭</Tag>
        </div>
      </>
    );
  } else if (id === "why") {
    stage = f < cue(2) ? (
      <>
        <Piano {...PIANO} top={680} lit={f >= cue(1) ? Object.fromEntries(DIM.map((m) => [m, 1])) : {}} labels={f >= cue(1) ? labels(DIM) : {}} badges={f >= cue(1) ? { 62: "3", 65: "3", 68: "3" } : {}} />
        {f >= cue(1) && <div style={{ position: "absolute", left: 0, right: 0, top: 1262, textAlign: "center", fontSize: 40, fontWeight: 600, color: C.muted }}>evenly spaced: no note feels like home</div>}
      </>
    ) : (
      <>
        <AbsoluteFill style={{ top: 600, height: 560, alignItems: "center", justifyContent: "center", gap: 24 }}>
          <div style={{ fontSize: 44, fontWeight: 600, color: C.muted }}>Its name</div>
          <Tag f={f} at={cue(2) + 34} solid style={{ fontFamily: serif, fontSize: 130, padding: "8px 56px" }}>Diminished</Tag>
          {f >= cue(2) + 44 && <div style={{ fontFamily: serif, fontSize: 60 }}>B dim 7, the tense chord</div>}
        </AbsoluteFill>
        <Follow f={f} at={cue(2) + 60} next="Movie sounds #2" />
      </>
    );
  }

  const quiet = Object.entries(SEG_OF).map(([line, s]): [number, number] => [segAt(line), segAt(line) + SEGS[s].len * BEAT]);
  const build = tl.start("build");
  return (
    <AbsoluteFill style={{ backgroundColor: C.bg, color: C.text, fontFamily: sans }}>
      <Backdrop frame={frame} fromBlack={false} />
      <AbsoluteFill style={{ opacity: frame < 6 ? 1 : fade(f, len, 6, 4) }}>{stage}</AbsoluteFill>
      <GoldChrome instant={frame < 6} tag="MOVIE SOUNDS #1" level="EASY" promise={id !== "why" && "Its name ↓ at the end"} chapters={CHAPTERS.map(([n]) => n)} chapter={chapter} f={f} len={len} title={TITLES[id]} caption={script[tl.index(id)].show} />

      <Audio src={staticFile("vertical/horror/bed-main.wav")} loop volume={(v) => ducked(v, tl.total, quiet, 0.12)} />
      {script.map((line, i) => (
        <Sequence key={line.id} from={voiceAt(line.id)} durationInFrames={tl.voice(line.id) + 10} layout="none">
          <Audio src={staticFile(`vertical/horror/vo-${i + 1}.wav`)} volume={0.85} />
        </Sequence>
      ))}
      {Object.entries(SEG_OF).map(([line, s]) => (
        <Sequence key={s} from={segAt(line)} durationInFrames={SEGS[s].frames + 30} layout="none">
          <Audio src={staticFile(`vertical/horror/seg-${s}.wav`)} volume={0.9} />
        </Sequence>
      ))}
      <Hit at={build + 2} midis={[59]} volume={0.4} />
      <Hit at={build + tl.cue("build", 1) + 30} midis={[62]} volume={0.4} />
      <Hit at={build + tl.cue("build", 2)} midis={[65]} volume={0.4} />
      <Hit at={build + tl.cue("build", 2) + AFLAT} midis={[68]} volume={0.4} />
      <Hit at={tl.start("why") + tl.cue("why", 1)} midis={DIM} volume={0.35} />
    </AbsoluteFill>
  );
};

export const HorrorCover = () => <GoldCover tag="MOVIE SOUNDS #1" level="EASY" title={<>The {goldText("scary")}<br />chord</>} piano={PIANO} lit={DIM} names={labels(DIM)} line="Three keys apart, every time" />;
