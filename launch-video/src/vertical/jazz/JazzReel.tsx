import { Audio } from "@remotion/media";
import type { ReactNode } from "react";
import { AbsoluteFill, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { LINEAR, Mark, sans } from "../../theme";
import { BEAT, ducked, fade, Hit, segmentsOf, struck, timeline } from "../kit";
import { hl, Keys, P, PopChordBox, PopChrome, Shapes, Sticker } from "../pop";
import A from "./arrangement.json";
import script from "./script.json";
import timing from "./timing.json";

// Pattern #2: instant jazz. Am Dm G C (vi ii V I), then the same chords with their 7ths stacked on top.
// Pattern format + reach rules (CLAUDE.md): show-off first, comment question in the first 5 s, piano then guitar,
// the twist, "Save this" while the shapes are up, and it ends on "Here's why it works". Bright pop style.

const SEGS = segmentsOf(A);
const SEG_OF: Record<string, string> = { hook: "flex", plain: "plain", twist: "jazz" };
const INTRO = SEGS.flex.frames; // the show-off plays first; the voice comes in after it
const tl = timeline(script, timing, { hook: INTRO + 4, plain: SEGS.plain.frames, twist: SEGS.jazz.frames + 10, guitar: 20, why: 30 });
export const JAZZ_FRAMES = tl.total;
const voiceAt = (id: string) => tl.start(id) + (id === "hook" ? INTRO : 0);
const segAt = (id: string) => (id === "hook" ? 4 : tl.start(id) + tl.voice(id) + 4);

const CHAPTERS: [string, string[]][] = [["Play", ["hook"]], ["Plain", ["plain"]], ["Twist", ["twist"]], ["Guitar", ["guitar"]], ["Why", ["why"]]];
const AM = [69, 72, 76], CMAJ7 = [60, 64, 67, 71];
const SKIP_MARKS = { 69: "✓", 71: "skip", 72: "✓", 74: "skip", 76: "✓" };
const SHAPES: { name: string; frets: (number | "x")[]; midis: number[] }[] = [
  { name: "Am7", frets: ["x", 0, 2, 0, 1, 0], midis: [69, 72, 76, 79] },
  { name: "Dm7", frets: ["x", "x", 0, 2, 1, 1], midis: [62, 65, 69, 72] },
  { name: "G7", frets: [3, 2, 0, 0, 0, 1], midis: [67, 71, 74, 77] },
  { name: "Cmaj7", frets: ["x", 3, 2, 0, 0, 0], midis: [60, 64, 67, 71] },
];

const TITLES: Record<string, ReactNode> = {
  hook: <>Instant {hl("jazz")}</>, plain: <>{hl("Plain", P.navy)} chords</>,
  twist: <>Skip {hl("once more", P.blue)}</>, guitar: <>On {hl("guitar")}</>, why: <>Here’s {hl("why")}<br />it works</>,
};

const below = (node: ReactNode) => <div style={{ position: "absolute", left: 0, right: 0, top: 1170, display: "flex", justifyContent: "center", gap: 24 }}>{node}</div>;

/** Reel 23: Pattern #2, instant jazz. 9:16, about 40 s. */
export const JazzReel = () => {
  const frame = useCurrentFrame();
  const { id, f, len } = tl.at(frame);
  const cue = (k: number) => tl.cue(id, k) + (id === "hook" ? INTRO : 0);
  const chapter = CHAPTERS.findIndex(([, ids]) => ids.includes(id));
  const seg = SEG_OF[id];
  const segF = seg ? frame - segAt(id) : -1;
  const live = seg && segF >= 0 && segF < SEGS[seg].len * BEAT;
  const pulse = live ? Math.exp(-((segF % BEAT) / BEAT) * 5) : 0;

  let stage: ReactNode = null;
  if (seg) {
    // between segments the keys never sit empty: the last jazz chord rings on after the show-off, a preview before the others
    const idle = id === "hook" ? CMAJ7 : id === "plain" ? AM : id === "twist" && segF < 0 ? [...AM, 79] : [];
    const { held, rings, chord } = live ? struck(SEGS[seg], segF / BEAT) : { held: idle, rings: [], chord: undefined };
    const top = Math.max(...held);
    const lit = Object.fromEntries(held.map((m) => [m, seg !== "plain" && m === top ? P.blue : P.coral])); // the 7th, stacked on top, in blue
    const done = seg === "jazz" && segF >= SEGS.jazz.len * BEAT;
    stage = (
      <>
        <Keys lit={lit} rings={rings} marks={seg === "jazz" && held.length ? { [top]: segF < 0 ? "+1" : "7th" } : id === "plain" && segF < 0 ? SKIP_MARKS : {}} />
        {below(
          done ? <Sticker f={segF} at={SEGS.jazz.len * BEAT} bg={P.blue} tilt={-4}>That’s jazz.</Sticker>
          : id === "hook" && !live ? <Sticker f={f} at={cue(1)} bg={P.mint} tilt={3}>Comment your guess ↓</Sticker>
          : chord && <><Sticker key={chord} f={segF} at={SEGS[seg].chords.find((c) => c.c === chord)!.b * BEAT} bg={P.white} tilt={-3} style={{ fontSize: 72 }}>{chord}</Sticker>{seg === "jazz" && <Sticker f={segF} at={BEAT} bg={P.coral} tilt={4} style={{ fontSize: 52, alignSelf: "center" }}>Save this</Sticker>}</>,
        )}
      </>
    );
  } else if (id === "guitar") {
    stage = (
      <>
        <div style={{ position: "absolute", left: 80, right: 80, top: 616, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 32, justifyItems: "center" }}>
          {SHAPES.map((s, k) => <PopChordBox key={s.name} name={s.name} frets={s.frets} on={f >= 4 + k * 14} style={{ scale: String(interpolate(f, [4 + k * 14, 12 + k * 14], [0.85, 1], LINEAR)) }} />)}
        </div>
      </>
    );
  } else if (id === "why") {
    const colour = f >= cue(1) && f < cue(2), climb = f >= cue(2);
    const letters = ["A", "D", "G", "C"], shownLetters = climb ? Math.min(4, 1 + Math.floor((f - cue(2)) / 22)) : 0;
    stage = (
      <>
        {!climb && <Keys lit={colour ? Object.fromEntries(CMAJ7.map((m) => [m, m === 71 ? P.blue : P.coral])) : {}} marks={colour ? { 71: "7th" } : {}} />}
        {climb && (
          <AbsoluteFill style={{ top: 600, height: 560, alignItems: "center", justifyContent: "center", flexDirection: "row", gap: 16 }}>
            {letters.slice(0, shownLetters).map((l, k) => (
              <div key={l} style={{ display: "flex", alignItems: "center", gap: 16 }}>
                {k > 0 && <div style={{ fontSize: 36, fontWeight: 800, color: P.navy, textAlign: "center", lineHeight: 1.1 }}>+4<br />→</div>}
                <Sticker f={f} at={cue(2) + k * 22} bg={k === 3 ? P.coral : P.white} tilt={k % 2 ? 3 : -3} style={{ fontSize: 96, padding: "16px 36px" }}>{l}</Sticker>
              </div>
            ))}
          </AbsoluteFill>
        )}
        {below(f >= cue(2) + 100 && <Sticker f={f} at={cue(2) + 100} bg={P.navy} tilt={2} style={{ fontSize: 44, display: "flex", alignItems: "center", gap: 20 }}><Mark height={56} />Follow @fret.key · Pattern #3</Sticker>)}
      </>
    );
  }

  const quiet = Object.entries(SEG_OF).map(([line, s]): [number, number] => [segAt(line), segAt(line) + SEGS[s].len * BEAT]);

  return (
    <AbsoluteFill style={{ fontFamily: sans, color: P.navy, background: `linear-gradient(170deg, ${P.bg2} 0%, ${P.bg} 55%, #FFC83A 100%)` }}>
      <Shapes frame={frame} beat={pulse} />
      <AbsoluteFill style={{ opacity: fade(f, len, 6, 4), scale: String(1 + 0.01 * pulse) }}>{stage}</AbsoluteFill>
      <PopChrome tag="PATTERN #2" level="EASY" promise={id !== "why" && "Why it works ↓ at the end"} chapters={CHAPTERS.map(([n]) => n)} chapter={chapter} f={f} len={len} title={TITLES[id]} caption={script[tl.index(id)].show} />

      <Audio src={staticFile("vertical/jazz/bed-main.wav")} loop volume={(v) => ducked(v, tl.total, quiet)} />
      {script.map((line, i) => (
        <Sequence key={line.id} from={voiceAt(line.id)} durationInFrames={tl.voice(line.id) + 10} layout="none">
          <Audio src={staticFile(`vertical/jazz/vo-${i + 1}.wav`)} volume={0.85} />
        </Sequence>
      ))}
      {Object.entries(SEG_OF).map(([line, s]) => (
        <Sequence key={s} from={segAt(line)} durationInFrames={SEGS[s].frames + 30} layout="none">
          <Audio src={staticFile(`vertical/jazz/seg-${s}.wav`)} volume={0.9} />
        </Sequence>
      ))}
      {SHAPES.map((s, k) => <Hit key={s.name} at={tl.start("guitar") + 4 + k * 14} midis={s.midis} volume={0.3} />)}
      <Hit at={tl.start("why") + tl.cue("why", 1)} midis={CMAJ7} volume={0.35} />
      {[45, 50, 55, 60].map((m, k) => <Hit key={m} at={tl.start("why") + tl.cue("why", 2) + k * 22} midis={[m]} volume={0.35} />)}
    </AbsoluteFill>
  );
};

/** Grid cover, inside the 3:4 crop (y 240–1680). */
export const JazzCover = () => (
  <AbsoluteFill style={{ fontFamily: sans, color: P.navy, background: `linear-gradient(170deg, ${P.bg2} 0%, ${P.bg} 55%, #FFC83A 100%)` }}>
    <Shapes frame={0} beat={0} />
    <div style={{ position: "absolute", left: 80, right: 80, top: 300, display: "flex", flexDirection: "column", alignItems: "center", gap: 32 }}>
      <div style={{ display: "flex", gap: 16 }}>
        <div style={{ padding: "12px 28px", borderRadius: 999, fontSize: 36, fontWeight: 800, color: P.white, backgroundColor: P.navy }}>PATTERN #2</div>
        <div style={{ padding: "12px 28px", borderRadius: 999, fontSize: 36, fontWeight: 800, color: P.white, backgroundColor: P.mint }}>EASY</div>
      </div>
      <div style={{ fontSize: 120, fontWeight: 800, lineHeight: 1.12, textAlign: "center", letterSpacing: -3 }}>Instant {hl("jazz")}</div>
    </div>
    <Keys top={880} lit={{ 69: P.coral, 72: P.coral, 76: P.coral, 79: P.blue }} marks={{ 79: "+1" }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 1380, display: "flex", justifyContent: "center", alignItems: "center", gap: 24 }}>
      <Mark height={80} /><span style={{ fontSize: 48, fontWeight: 800 }}>4 chords + one note each</span>
    </div>
  </AbsoluteFill>
);
