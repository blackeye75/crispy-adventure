import { Audio } from "@remotion/media";
import type { ReactNode } from "react";
import { AbsoluteFill, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { LINEAR, Mark, sans } from "../../theme";
import { BEAT, ducked, fade, Hit, segmentsOf, struck, timeline } from "../kit";
import { hl, Keys, P, PopChordBox, PopChrome, Shapes, Sticker } from "../pop";
import A from "./arrangement.json";
import script from "./script.json";
import timing from "./timing.json";

// Pattern #3: the victory ending, A♭ → B♭ → C (♭VI ♭VII I in C; A♭ and B♭ are borrowed from C minor).
// Twist: end on C minor instead (♭VI ♭VII i). Pattern format + reach rules (CLAUDE.md). Bright pop style.

const SEGS = segmentsOf(A);
const SEG_OF: Record<string, string> = { hook: "flex", piano: "slow", twist: "epic" };
const INTRO = SEGS.flex.frames;
const tl = timeline(script, timing, { hook: INTRO + 4, piano: SEGS.slow.frames, guitar: 36, twist: SEGS.epic.frames + 24, why: 40 });
export const VICTORY_FRAMES = tl.total;
const voiceAt = (id: string) => tl.start(id) + (id === "hook" ? INTRO : 0);
const segAt = (id: string) => (id === "hook" ? 4 : tl.start(id) + tl.voice(id) + 4);

const CHAPTERS: [string, string[]][] = [["Play", ["hook"]], ["Piano", ["piano"]], ["Guitar", ["guitar"]], ["Twist", ["twist"]], ["Why", ["why"]]];
const NAME: Record<string, string> = { Ab: "A♭", Bb: "B♭", C: "C", Cm: "Cm" };
const AB = [63, 68, 72], BB = [65, 70, 74], CMAJ = [67, 72, 76];
// E-shape barre chords: A♭ at fret 4, B♭ at 6, C at 8 (string 6 to string 1)
const BARRES = [
  { name: "A♭", base: 4, midis: AB },
  { name: "B♭", base: 6, midis: BB },
  { name: "C", base: 8, midis: CMAJ },
].map((c) => ({ ...c, frets: [0, 2, 2, 1, 0, 0].map((d) => c.base + d) }));

const TITLES: Record<string, ReactNode> = {
  hook: <>The {hl("victory")} ending</>, piano: <>{hl("A♭ → B♭ → C")}</>, guitar: <>On {hl("guitar")}</>,
  twist: <>End on {hl("minor", P.blue)}</>, why: <>Here’s {hl("why")}<br />it works</>,
};

const below = (node: ReactNode) => <div style={{ position: "absolute", left: 0, right: 0, top: 1170, display: "flex", justifyContent: "center", gap: 24 }}>{node}</div>;

/** Reel 25: Pattern #3, the victory ending. 9:16, about 38 s. */
export const VictoryReel = () => {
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
    const { held, rings, chord } = live ? struck(SEGS[seg], segF / BEAT) : { held: id === "piano" && segF < 0 ? AB : id === "twist" && segF >= 0 ? [67, 72, 75] : CMAJ, rings: [], chord: undefined };
    const after = segF >= SEGS[seg].len * BEAT;
    stage = (
      <>
        <Keys lit={Object.fromEntries(held.map((m) => [m, m === 75 ? P.blue : P.coral]))} rings={rings} marks={held.includes(75) ? { 75: "E♭" } : {}} />
        {below(
          id === "twist" && after ? <Sticker f={segF} at={SEGS.epic.len * BEAT} bg={P.blue} tilt={-4}>Boss fight!</Sticker>
          : id === "hook" && !live ? <Sticker f={f} at={cue(1)} bg={P.mint} tilt={3}>Comment ↓</Sticker>
          : chord && <Sticker key={chord} f={segF} at={SEGS[seg].chords.find((c) => c.c === chord)!.b * BEAT} bg={chord === "Cm" ? P.blue : chord === "C" ? P.coral : P.white} tilt={-3} style={{ fontSize: 72 }}>{NAME[chord]}</Sticker>,
        )}
      </>
    );
  } else if (id === "guitar") {
    stage = (
      <div style={{ position: "absolute", left: 80, right: 80, top: 616, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 32, justifyItems: "center", alignItems: "center" }}>
        {BARRES.map((c, k) => <PopChordBox key={c.name} name={c.name} frets={c.frets} base={c.base} on={f >= 4 + k * 18} style={{ scale: String(interpolate(f, [4 + k * 18, 12 + k * 18], [0.85, 1], LINEAR)) }} />)}
        <div>{f >= 64 && <Sticker f={f} at={64} bg={P.coral} tilt={4} style={{ fontSize: 52 }}>Save this</Sticker>}</div>
      </div>
    );
  } else if (id === "why") {
    const borrowed = f >= cue(1) && f < cue(2), climb = f >= cue(2);
    const steps = ["A♭", "B♭", "C"], shown = climb ? Math.min(3, 1 + Math.floor((f - cue(2)) / 20)) : 0;
    stage = (
      <>
        {!climb && <Keys lit={borrowed ? Object.fromEntries([...AB, ...BB].map((m) => [m, P.blue])) : {}} marks={borrowed ? { 68: "A♭", 70: "B♭" } : {}} />}
        {borrowed && below(<Sticker f={f} at={cue(1) + 6} bg={P.blue} tilt={-3} style={{ fontSize: 52 }}>Borrowed from C minor</Sticker>)}
        {climb && (
          <AbsoluteFill style={{ top: 600, height: 560, alignItems: "center", justifyContent: "center", flexDirection: "row", gap: 16 }}>
            {steps.slice(0, shown).map((l, k) => (
              <div key={l} style={{ display: "flex", alignItems: "center", gap: 16 }}>
                {k > 0 && <div style={{ fontSize: 40, fontWeight: 800, color: P.navy }}>↗</div>}
                <Sticker f={f} at={cue(2) + k * 20} bg={k === 2 ? P.coral : P.blue} tilt={k % 2 ? 3 : -3} style={{ fontSize: 96, padding: "16px 36px", translate: `0px ${-k * 40}px` }}>{l}</Sticker>
              </div>
            ))}
          </AbsoluteFill>
        )}
        {below(f >= cue(2) + 80 && <Sticker f={f} at={cue(2) + 80} bg={P.navy} tilt={2} style={{ fontSize: 44, display: "flex", alignItems: "center", gap: 20 }}><Mark height={56} />Follow @fret.key · Pattern #4</Sticker>)}
      </>
    );
  }

  const quiet = Object.entries(SEG_OF).map(([line, s]): [number, number] => [segAt(line), segAt(line) + SEGS[s].len * BEAT]);

  return (
    <AbsoluteFill style={{ fontFamily: sans, color: P.navy, background: `linear-gradient(170deg, ${P.bg2} 0%, ${P.bg} 55%, #FFC83A 100%)` }}>
      <Shapes frame={frame} beat={pulse} />
      <AbsoluteFill style={{ opacity: fade(f, len, 6, 4), scale: String(1 + 0.01 * pulse) }}>{stage}</AbsoluteFill>
      <PopChrome tag="PATTERN #3" level="EASY" promise={id !== "why" && "Why it works ↓ at the end"} chapters={CHAPTERS.map(([n]) => n)} chapter={chapter} f={f} len={len} title={TITLES[id]} caption={script[tl.index(id)].show} />

      <Audio src={staticFile("vertical/victory/bed-main.wav")} loop volume={(v) => ducked(v, tl.total, quiet)} />
      {script.map((line, i) => (
        <Sequence key={line.id} from={voiceAt(line.id)} durationInFrames={tl.voice(line.id) + 10} layout="none">
          <Audio src={staticFile(`vertical/victory/vo-${i + 1}.wav`)} volume={0.85} />
        </Sequence>
      ))}
      {Object.entries(SEG_OF).map(([line, s]) => (
        <Sequence key={s} from={segAt(line)} durationInFrames={SEGS[s].frames + 30} layout="none">
          <Audio src={staticFile(`vertical/victory/seg-${s}.wav`)} volume={0.9} />
        </Sequence>
      ))}
      {BARRES.map((c, k) => <Hit key={c.name} at={tl.start("guitar") + 4 + k * 18} midis={c.midis} volume={0.32} />)}
      <Hit at={tl.start("why") + tl.cue("why", 1)} midis={[...AB.slice(0, 2), ...BB.slice(1)]} volume={0.3} />
      {[AB, BB, [...CMAJ, 79]].map((ms, k) => <Hit key={k} at={tl.start("why") + tl.cue("why", 2) + k * 20} midis={ms} volume={0.35} />)}
    </AbsoluteFill>
  );
};

/** Grid cover, inside the 3:4 crop (y 240–1680). */
export const VictoryCover = () => (
  <AbsoluteFill style={{ fontFamily: sans, color: P.navy, background: `linear-gradient(170deg, ${P.bg2} 0%, ${P.bg} 55%, #FFC83A 100%)` }}>
    <Shapes frame={0} beat={0} />
    <div style={{ position: "absolute", left: 80, right: 80, top: 300, display: "flex", flexDirection: "column", alignItems: "center", gap: 32 }}>
      <div style={{ display: "flex", gap: 16 }}>
        <div style={{ padding: "12px 28px", borderRadius: 999, fontSize: 36, fontWeight: 800, color: P.white, backgroundColor: P.navy }}>PATTERN #3</div>
        <div style={{ padding: "12px 28px", borderRadius: 999, fontSize: 36, fontWeight: 800, color: P.white, backgroundColor: P.mint }}>EASY</div>
      </div>
      <div style={{ fontSize: 120, fontWeight: 800, lineHeight: 1.12, textAlign: "center", letterSpacing: -3 }}>The {hl("victory")} ending</div>
    </div>
    <Keys top={900} lit={Object.fromEntries(CMAJ.map((m) => [m, P.coral]))} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 1400, display: "flex", justifyContent: "center", alignItems: "center", gap: 24 }}>
      <Mark height={80} /><span style={{ fontSize: 48, fontWeight: 800 }}>A♭ → B♭ → C = you win</span>
    </div>
  </AbsoluteFill>
);
