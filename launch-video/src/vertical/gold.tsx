import { Audio } from "@remotion/media";
import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, interpolate, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import { C, LINEAR, Mark, sans, serif } from "../theme";
import { Backdrop, BEAT, Caption, ChordBox, ducked, fade, Hit, Piano, segmentsOf, struck, timeline, type Line, type Timing } from "./kit";

// The black and gold short reels (30–40 s): the lesson-video look, cut to the Pattern format and the reach rules in
// CLAUDE.md. Grid: gutters 80, header 150–250, title 290–560, stage 600–1300, captions 1370–1500.

export const LEVEL = { EASY: C.green, MEDIUM: C.gold, HARD: "#e5484d" } as const;
export const goldText = (t: ReactNode) => <span style={{ color: C.gold }}>{t}</span>;

/** A word or label that springs in: a dark card with a gold edge, or solid gold when `solid`. */
export const Tag = ({ f, at, children, solid, tilt = -2, style }: { f: number; at: number; children: ReactNode; solid?: boolean; tilt?: number; style?: CSSProperties }) => {
  const s = spring({ frame: f - at, fps: 30, config: { damping: 11, stiffness: 150 } });
  return f < at ? null : (
    <div style={{ padding: "16px 40px", borderRadius: 28, fontSize: 64, fontWeight: 600, color: solid ? C.bg : C.text, backgroundColor: solid ? C.gold : C.card, border: `3px solid ${C.gold}`, boxShadow: solid ? "0 0 60px rgba(236,178,63,0.45)" : undefined, rotate: `${tilt}deg`, scale: String(s), ...style }}>{children}</div>
  );
};

/** Header (series tag, difficulty, promise, chapter progress), the scene title and the caption. */
/** `instant`: shown fully from the first frame (the reel's opening frame must already make sense). */
export const GoldChrome = ({ tag, level, promise, chapters, chapter, f, len, title, caption, instant }: { tag: string; level: keyof typeof LEVEL; promise: string | false; chapters: string[]; chapter: number; f: number; len: number; title?: ReactNode; caption: string; instant?: boolean }) => (
  <>
    <div style={{ position: "absolute", left: 80, right: 80, top: 150, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <div style={{ padding: "8px 20px", borderRadius: 999, fontSize: 28, fontWeight: 700, color: C.bg, backgroundColor: C.gold, letterSpacing: 2 }}>{tag}</div>
        <div style={{ padding: "8px 20px", borderRadius: 999, fontSize: 28, fontWeight: 700, color: C.bg, backgroundColor: LEVEL[level], letterSpacing: 2 }}>{level}</div>
      </div>
      {promise && <div style={{ fontSize: 28, fontWeight: 600, color: C.gold }}>{promise}</div>}
    </div>
    <div style={{ position: "absolute", left: 80, right: 80, top: 212, display: "flex", gap: 8 }}>
      {chapters.map((name, k) => (
        <div key={name} style={{ flex: 1 }}>
          <div style={{ height: 6, borderRadius: 3, backgroundColor: k < chapter ? C.gold : C.line, overflow: "hidden" }}>
            {k === chapter && <div style={{ height: 6, width: `${100 * Math.min(1, (f + 1) / len)}%`, backgroundColor: C.gold }} />}
          </div>
          <div style={{ fontSize: 22, fontWeight: 600, marginTop: 8, color: k === chapter ? C.gold : C.muted }}>{name}</div>
        </div>
      ))}
    </div>
    {title && (
      <div style={{ position: "absolute", left: 80, right: 80, top: 300, height: 260, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", fontFamily: serif, fontSize: 104, fontWeight: 600, lineHeight: 1.05, opacity: instant ? 1 : fade(f, len, 6, 4), scale: instant ? "1" : String(interpolate(spring({ frame: f, fps: 30, config: { damping: 12 } }), [0, 1], [0.9, 1])) }}>
        <div>{title}</div>
      </div>
    )}
    <Caption text={caption} f={f} len={len} />
  </>
);

/** Guitar chord boxes, two by two, each lighting (and sounding) in turn from frame `at`, `step` frames apart. */
export const Boxes = ({ boxes, f, at = 4, step = 18 }: { boxes: { name: string; frets: string }[]; f: number; at?: number; step?: number }) => (
  <div style={{ position: "absolute", left: 80, right: 80, top: 616, height: 680, display: "grid", gridTemplateColumns: "1fr 1fr", gridTemplateRows: "1fr 1fr" }}>
    {boxes.map((b, k) => {
      const on = f >= at + k * step;
      return (
        <div key={b.name} style={{ position: "relative", opacity: on ? 1 : 0.25, scale: String(interpolate(f, [at + k * step, at + k * step + 8], [0.9, 1], LINEAR)) }}>
          <div style={{ position: "absolute", left: 60, top: 40, scale: "0.5", transformOrigin: "0 0" }}><ChordBox frets={b.frets} name={b.name} x={60} y={60} /></div>
        </div>
      );
    })}
  </div>
);

type Arrangement = Parameters<typeof segmentsOf>[0] & { chords: Record<string, number[]> };
export type PatternSpec = {
  dir: string; A: Arrangement; script: (Line & { say: string[] })[]; timing: Timing[];
  tag: string; level: keyof typeof LEVEL; piano: { from: number; to: number };
  titles: Record<string, ReactNode>; names: Record<string, string>;
  /** The right-hand notes each chord name lights when no segment is playing. */
  rest: { hook: number[]; piano: number[]; twist: number[] };
  boxes: { name: string; frets: string; midis: number[] }[];
  /** Replaces the chord boxes when the guitar part is not chords (a riff on one string): the scene, its length and its sounds. */
  guitar?: { frames: number; render: (f: number) => ReactNode; hits: { at: number; midis: number[] }[] };
  /** Keys marked above the piano while a segment plays, by MIDI. */
  marks?: (held: number[]) => Record<number, string>;
  why: (f: number, cue: (k: number) => number) => ReactNode;
  whyHits: { cue: number; at: number; midis: number[] }[];
  whyLength: number;
};

/** A Pattern reel: show-off first (hook), piano slowly, guitar boxes, the twist, then "here's why it works". */
const STEP = 12; // frames between guitar boxes

export function patternReel(p: PatternSpec) {
  const SEGS = segmentsOf(p.A);
  const SEG_OF: Record<string, string> = { hook: "show", piano: "slow", twist: "twist" };
  const INTRO = SEGS.show.frames;
  const tl = timeline(p.script, p.timing, { hook: INTRO + 4, piano: SEGS.slow.frames, guitar: p.guitar?.frames ?? 24 + p.boxes.length * STEP, twist: SEGS.twist.frames + 10, why: p.whyLength });
  const voiceAt = (id: string) => tl.start(id) + (id === "hook" ? INTRO : 0);
  const segAt = (id: string) => (id === "hook" ? 4 : tl.start(id) + tl.voice(id) + 4);
  const CHAPTERS: [string, string[]][] = [["Play", ["hook"]], ["Piano", ["piano"]], ["Guitar", ["guitar"]], ["Twist", ["twist"]], ["Why", ["why"]]];

  const Reel = () => {
    const frame = useCurrentFrame();
    const { id, f, len } = tl.at(frame);
    const cue = (k: number) => tl.cue(id, k) + (id === "hook" ? INTRO : 0);
    const chapter = CHAPTERS.findIndex(([, ids]) => ids.includes(id));
    const seg = SEG_OF[id];
    const segF = seg ? frame - segAt(id) : -1;
    const live = !!seg && segF >= 0 && segF < SEGS[seg].len * BEAT;

    let stage: ReactNode = null;
    if (seg) {
      const { held, rings, chord } = live ? struck(SEGS[seg], segF / BEAT) : { held: p.rest[id as keyof PatternSpec["rest"]], rings: [], chord: undefined };
      const lit = Object.fromEntries(held.map((m) => [m, 0.9]));
      rings.forEach(([m, age]) => { lit[m] = Math.max(lit[m] ?? 0, interpolate(age, [0, 3, 14], [0.6, 1, 0.9], LINEAR)); });
      stage = (
        <>
          <Piano {...p.piano} top={600} lit={lit} labels={Object.fromEntries(held.map((m) => [m, NOTE[m % 12]]))} marks={p.marks?.(held) ?? {}} />
          <div style={{ position: "absolute", left: 0, right: 0, top: 1180, display: "flex", justifyContent: "center" }}>
            {id === "hook" && !live ? <Tag f={f} at={cue(1)} solid tilt={2}>Comment ↓</Tag>
              : chord && <Tag key={chord} f={segF} at={SEGS[seg].chords.find((c) => c.c === chord)!.b * BEAT} solid={id === "twist"} style={{ fontSize: 72, fontFamily: serif }}>{p.names[chord] ?? chord}</Tag>}
          </div>
        </>
      );
    } else if (id === "guitar" && p.guitar) stage = p.guitar.render(f);
    else if (id === "guitar") {
      stage = (
        <>
          <Boxes boxes={p.boxes} f={f} step={STEP} />
          <div style={{ position: "absolute", left: 0, right: 0, top: 1262, display: "flex", justifyContent: "center" }}><Tag f={f} at={4 + p.boxes.length * STEP} solid tilt={-3} style={{ fontSize: 48 }}>🔖 Save this</Tag></div>
        </>
      );
    } else if (id === "why") stage = p.why(f, cue);

    const quiet = Object.entries(SEG_OF).map(([line, s]): [number, number] => [segAt(line), segAt(line) + SEGS[s].len * BEAT]);
    return (
      <AbsoluteFill style={{ backgroundColor: C.bg, color: C.text, fontFamily: sans }}>
        <Backdrop frame={frame} fromBlack={false} />
        <AbsoluteFill style={{ opacity: frame < 6 ? 1 : fade(f, len, 6, 4) }}>{stage}</AbsoluteFill>
        <GoldChrome instant={frame < 6} tag={p.tag} level={p.level} promise={id !== "why" && "Why it works ↓ at the end"} chapters={CHAPTERS.map(([n]) => n)} chapter={chapter} f={f} len={len} title={p.titles[id]} caption={p.script[tl.index(id)].show} />

        <Audio src={staticFile(`${p.dir}/bed-main.wav`)} loop volume={(v) => ducked(v, tl.total, quiet)} />
        {p.script.map((line, i) => (
          <Sequence key={line.id} from={voiceAt(line.id)} durationInFrames={tl.voice(line.id) + 10} layout="none">
            <Audio src={staticFile(`${p.dir}/vo-${i + 1}.wav`)} volume={0.85} />
          </Sequence>
        ))}
        {Object.entries(SEG_OF).map(([line, s]) => (
          <Sequence key={s} from={segAt(line)} durationInFrames={SEGS[s].frames + 30} layout="none">
            <Audio src={staticFile(`${p.dir}/seg-${s}.wav`)} volume={0.9} />
          </Sequence>
        ))}
        {p.guitar
          ? p.guitar.hits.map((h, k) => <Hit key={k} at={tl.start("guitar") + h.at} midis={h.midis} volume={0.32} />)
          : p.boxes.map((b, k) => <Hit key={b.name} at={tl.start("guitar") + 4 + k * STEP} midis={b.midis} volume={0.32} />)}
        {p.whyHits.map((h, k) => <Hit key={k} at={tl.start("why") + tl.cue("why", h.cue) + h.at} midis={h.midis} volume={0.35} />)}
      </AbsoluteFill>
    );
  };
  return { Reel, frames: tl.total };
}

export const NOTE = ["C", "C♯", "D", "E♭", "E", "F", "F♯", "G", "G♯", "A", "B♭", "B"];

/** The closing "follow" line under a why scene. */
export const Follow = ({ f, at, next }: { f: number; at: number; next: string }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: 1180, display: "flex", justifyContent: "center" }}>
    <Tag f={f} at={at} tilt={0} style={{ fontSize: 40, display: "flex", alignItems: "center", gap: 20 }}><Mark height={52} />Follow @fret.key · {next}</Tag>
  </div>
);

/** Grid cover, inside the 3:4 crop (y 240–1680): tag, title, the keys, the promise. */
export const GoldCover = ({ tag, level, title, piano, lit, line, names = {} }: { tag: string; level: keyof typeof LEVEL; title: ReactNode; piano: { from: number; to: number }; lit: number[]; line: ReactNode; names?: Record<number, string> }) => (
  <AbsoluteFill style={{ backgroundColor: C.bg, color: C.text, fontFamily: sans }}>
    <Backdrop frame={60} />
    <div style={{ position: "absolute", left: 80, right: 80, top: 320, display: "flex", flexDirection: "column", alignItems: "center", gap: 32 }}>
      <div style={{ display: "flex", gap: 16 }}>
        <div style={{ padding: "12px 28px", borderRadius: 999, fontSize: 36, fontWeight: 700, letterSpacing: 3, color: C.bg, backgroundColor: C.gold }}>{tag}</div>
        <div style={{ padding: "12px 28px", borderRadius: 999, fontSize: 36, fontWeight: 700, letterSpacing: 3, color: C.bg, backgroundColor: LEVEL[level] }}>{level}</div>
      </div>
      <div style={{ fontFamily: serif, fontSize: 128, fontWeight: 600, lineHeight: 1.04, textAlign: "center" }}>{title}</div>
    </div>
    <Piano {...piano} top={860} lit={Object.fromEntries(lit.map((m) => [m, 0.9]))} labels={Object.fromEntries(lit.map((m) => [m, names[m] ?? NOTE[m % 12]]))} />
    <div style={{ position: "absolute", left: 80, right: 80, top: 1480, display: "flex", justifyContent: "center", alignItems: "center", gap: 24 }}>
      <Mark height={80} /><span style={{ fontSize: 46, fontWeight: 600, color: C.muted }}>{line}</span>
    </div>
  </AbsoluteFill>
);
