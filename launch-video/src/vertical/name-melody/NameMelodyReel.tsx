import { Audio } from "@remotion/media";
import type { ReactNode } from "react";
import { AbsoluteFill, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { C, LINEAR, serif, sans } from "../../theme";
import { Backdrop, BEAT, ducked, fade, Piano, segmentsOf, struck, timeline } from "../kit";
import { Follow, GoldChrome, GoldCover, goldText, NOTE, Tag } from "../gold";
import A from "./arrangement.json";
import script from "./script.json";
import timing from "./timing.json";

// Your name, played #1: a musical cipher. Letters A to G are notes; after G the alphabet starts again (H = A, I = B…),
// so every letter is a white key, a note of C major, and any name stays in one key. Bach wrote his own name as notes
// (B–A–C–H; in German, B is B♭ and H is B). Hook: the word MUSIC played as music. Built for comments: viewers post
// their names, and part 2 plays the best ones. Black and gold.

const SEGS = segmentsOf(A);
const SEG_OF: Record<string, string> = { hook: "show", names: "names" };
const INTRO = SEGS.show.frames;
const tl = timeline(script, timing, { hook: INTRO + 4, rule: 24, names: SEGS.names.frames, why: 56 });
export const NAME_MELODY_FRAMES = tl.total;
const voiceAt = (id: string) => tl.start(id) + (id === "hook" ? INTRO : 0);
const segAt = (id: string) => (id === "hook" ? 4 : tl.start(id) + tl.voice(id) + 4);

const PIANO = { from: 65, to: 76 }; // F4 to E5: the seven white keys, one per letter A–G
const noteOf = (ch: string) => "ABCDEFG"[(ch.charCodeAt(0) - 65) % 7];
const WORDS: Record<string, [string, number][]> = { show: [["MUSIC", 0]], names: [["OLIVIA", 0], ["ANANYA", 6]] };
const ROWS = ["ABCDEFG", "HIJKLMN", "OPQRSTU", "VWXYZ"];
const CHAPTERS: [string, string[]][] = [["Hear", ["hook"]], ["Rule", ["rule"]], ["Names", ["names"]], ["Why", ["why"]]];
const TITLES: Record<string, ReactNode> = {
  hook: <>Your name is a {goldText("melody")}</>, rule: <>Letters → {goldText("notes")}</>, names: <>Two {goldText("names")}</>, why: <>Here’s {goldText("why")}<br />it works</>,
};

/** A word as letter cards, the one sounding now in gold, with the note it plays underneath. */
const Letters = ({ word, current }: { word: string; current: number }) => (
  <div style={{ position: "absolute", left: 80, right: 80, top: 1180, display: "flex", justifyContent: "center", gap: 16 }}>
    {[...word].map((ch, k) => (
      <div key={k} style={{ width: 112, display: "flex", flexDirection: "column", alignItems: "center", gap: 4, opacity: k <= current ? 1 : 0.35 }}>
        <div style={{ width: 104, height: 104, borderRadius: 20, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: serif, fontSize: 72, fontWeight: 600,
          backgroundColor: k === current ? C.gold : C.card, color: k === current ? C.bg : C.text, border: `3px solid ${C.gold}` }}>{ch}</div>
        <div style={{ fontSize: 32, fontWeight: 700, color: C.gold }}>{noteOf(ch)}</div>
      </div>
    ))}
  </div>
);

/** Reel 33: Your name, played #1. 9:16, about 36 s. */
export const NameMelodyReel = () => {
  const frame = useCurrentFrame();
  const { id, f, len } = tl.at(frame);
  const cue = (k: number) => tl.cue(id, k) + (id === "hook" ? INTRO : 0);
  const chapter = CHAPTERS.findIndex(([, ids]) => ids.includes(id));
  const seg = SEG_OF[id];
  const segF = seg ? frame - segAt(id) : -1;
  const live = !!seg && segF >= 0 && segF < SEGS[seg].len * BEAT;

  let stage: ReactNode = null;
  if (seg) {
    const beat = live ? segF / BEAT : SEGS[seg].len;
    const { held } = live ? struck(SEGS[seg], beat) : { held: [] as number[] };
    const melody = held.filter((m) => m >= 65);
    const [word, at] = [...WORDS[seg]].reverse().find(([, b]) => beat >= b) ?? WORDS[seg][0];
    stage = (
      <>
        <Piano {...PIANO} top={600} lit={Object.fromEntries(melody.map((m) => [m, 1]))} labels={Object.fromEntries([65, 67, 69, 71, 72, 74, 76].map((m) => [m, NOTE[m % 12]]))} />
        {id === "hook" && !live ? (
          <div style={{ position: "absolute", left: 0, right: 0, top: 1180, display: "flex", justifyContent: "center" }}><Tag f={f} at={cue(1)} solid tilt={2}>Comment your name ↓</Tag></div>
        ) : <Letters word={word} current={live ? Math.floor(beat - at) : -1} />}
      </>
    );
  } else if (id === "rule") {
    stage = (
      <div style={{ position: "absolute", left: 80, right: 80, top: 620, display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
        <div style={{ display: "flex", gap: 14 }}>
          {[..."ABCDEFG"].map((n) => <div key={n} style={{ width: 104, height: 72, borderRadius: 16, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 40, fontWeight: 700, color: C.bg, backgroundColor: C.gold }}>♪ {n}</div>)}
        </div>
        {ROWS.map((row, r) => {
          const at = r === 0 ? 6 : cue(1) + (r - 1) * 14;
          return (
            <div key={row} style={{ display: "flex", gap: 14, opacity: interpolate(f, [at, at + 8], [0, 1], LINEAR), translate: `0px ${interpolate(f, [at, at + 12], [30, 0], LINEAR)}px` }}>
              {[...row].map((ch) => <div key={ch} style={{ width: 104, height: 104, borderRadius: 20, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: serif, fontSize: 64, fontWeight: 600, backgroundColor: C.card, border: `2px solid ${r === 0 ? C.gold : C.line}` }}>{ch}</div>)}
            </div>
          );
        })}
      </div>
    );
  } else if (id === "why") {
    stage = f < cue(2) ? (
      <>
        <Piano {...PIANO} top={600} lit={f >= cue(1) ? { 65: 0.8, 67: 0.8, 69: 0.8, 71: 0.8, 72: 0.8, 74: 0.8, 76: 0.8 } : {}} labels={Object.fromEntries([65, 67, 69, 71, 72, 74, 76].map((m) => [m, NOTE[m % 12]]))} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 1180, display: "flex", justifyContent: "center" }}><Tag f={f} at={cue(1) + 40} solid style={{ fontFamily: serif, fontSize: 60 }}>all white keys: C major</Tag></div>
      </>
    ) : (
      <>
        <AbsoluteFill style={{ top: 600, height: 560, alignItems: "center", justifyContent: "center", gap: 24 }}>
          <div style={{ fontSize: 44, fontWeight: 600, color: C.muted }}>Bach’s own name, as notes</div>
          <Tag f={f} at={cue(2) + 2} solid style={{ fontFamily: serif, fontSize: 130, padding: "8px 56px", letterSpacing: 8 }}>B·A·C·H</Tag>
          {f >= cue(2) + 12 && <div style={{ fontSize: 36, color: C.muted }}>in German, B is B♭ and H is B</div>}
          {f >= cue(2) + 40 && <Tag f={f} at={cue(2) + 40} tilt={2} style={{ fontSize: 52 }}>Comment your name ↓ for part 2</Tag>}
        </AbsoluteFill>
        <Follow f={f} at={cue(2) + 56} next="Your name, played #2" />
      </>
    );
  }

  const quiet = Object.entries(SEG_OF).map(([line, s]): [number, number] => [segAt(line), segAt(line) + SEGS[s].len * BEAT]);
  return (
    <AbsoluteFill style={{ backgroundColor: C.bg, color: C.text, fontFamily: sans }}>
      <Backdrop frame={frame} fromBlack={false} />
      <AbsoluteFill style={{ opacity: frame < 6 ? 1 : fade(f, len, 6, 4) }}>{stage}</AbsoluteFill>
      <GoldChrome instant={frame < 6} tag="YOUR NAME, PLAYED #1" level="EASY" promise={id !== "why" && "The why ↓ at the end"} chapters={CHAPTERS.map(([n]) => n)} chapter={chapter} f={f} len={len} title={TITLES[id]} caption={script[tl.index(id)].show} />

      <Audio src={staticFile("vertical/name-melody/bed-main.wav")} loop volume={(v) => ducked(v, tl.total, quiet)} />
      {script.map((line, i) => (
        <Sequence key={line.id} from={voiceAt(line.id)} durationInFrames={tl.voice(line.id) + 10} layout="none">
          <Audio src={staticFile(`vertical/name-melody/vo-${i + 1}.wav`)} volume={0.85} />
        </Sequence>
      ))}
      {Object.entries(SEG_OF).map(([line, s]) => (
        <Sequence key={s} from={segAt(line)} durationInFrames={SEGS[s].frames + 30} layout="none">
          <Audio src={staticFile(`vertical/name-melody/seg-${s}.wav`)} volume={0.9} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

export const NameMelodyCover = () => <GoldCover tag="YOUR NAME, PLAYED #1" level="EASY" title={<>Your name is<br />a {goldText("melody")}</>} piano={PIANO} lit={[65, 67, 76, 71, 72]} names={{ 65: "M", 67: "U", 76: "S", 71: "I", 72: "C" }} line="Comment yours" />;
