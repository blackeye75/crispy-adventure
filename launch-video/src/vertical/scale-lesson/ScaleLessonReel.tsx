import { Audio } from "@remotion/media";
import type { ReactNode } from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { C, LINEAR, Mark, sans, serif } from "../../theme";
import { Backdrop, Caption, fade, gold, Hit, lift, Piano, pulse, timeline, type Line, type Timing, Voices } from "../kit";
import majorScript from "./major/script.json";
import majorTiming from "./major/timing.json";
import minorScript from "./minor/script.json";
import minorTiming from "./minor/timing.json";

// The scale lessons (Level 1): major, then natural minor. Every lesson reel follows CLAUDE.md "Marketing videos and
// lesson reels": hook with the payoff promised, difficulty, hear and see, practice, memorise, a song, improvise, next.
// Layout grid (1080×1920): gutters 80, header 150–250, title 290–560, stage 600–1300, captions 1370–1500.

const BAR = 80; // lesson-beat-*.wav is 90 bpm: a beat is 20 frames, a bar 80, the loop 320
const GUITAR = [40, 45, 50, 55, 59, 64]; // standard tuning, low E to high E
const PIANO = { from: 55, to: 72 }; // G3 to C5: room for both scales, the songs and G major
const NAMES = ["C", "C♯", "D", "E♭", "E", "F", "F♯", "G", "A♭", "A", "B♭", "B"];

type Keys = { lit: Record<number, number>; marks: Record<number, string>; badges: Record<number, string> };
type Lesson = {
  script: (Line & { say: string[] })[]; timing: Timing[]; dir: string; beat: string; name: string; level: "Easy" | "Medium" | "Hard";
  need: string[]; scale: number[]; // one octave, root to root, as MIDI
  titles: Record<string, ReactNode>;
  gaps: string[]; third?: [number, number];
  board: { from: number; to: number; only?: number }; // frets shown, and the one string used (index into GUITAR) if any
  practice: string[]; memorise: (f: number, cue: (k: number) => number) => Keys;
  song: { title: string; credit: string; notes: [number, number][]; beat: number; marks?: (string | null)[] };
  loop: string[]; start: number[]; improv: [number, number][]; // demo notes: [beat, midi]
  next: string;
};

const MAJOR: Lesson = {
  script: majorScript, timing: majorTiming, dir: "vertical/scale-lesson/major", beat: "lesson-beat-major.wav", name: "The major scale", level: "Easy",
  need: ["Guitar or keyboard", "5 minutes"], scale: [60, 62, 64, 65, 67, 69, 71, 72],
  titles: {
    hook: <>This pattern hides in a song {gold("everyone knows")}</>, level: <>Today</>, what: <>Bright. {gold("Happy.")}</>, hear: <>C {gold("major")}</>,
    gaps: <>The {gold("pattern")}</>, guitar: <>On {gold("guitar")}</>, practice: <>How to {gold("practice")}</>, memorise: <>Remember {gold("it")}</>,
    song: <>Joy to the {gold("World")}</>, why: <>Why it {gold("works")}</>, improvise: <>Your {gold("turn")}</>,
  },
  gaps: ["W", "W", "H", "W", "W", "W", "H"],
  board: { from: 2, to: 15, only: 1 }, // C (fret 3) to C (fret 15) on the A string
  practice: ["Up and down, metronome at 60", "Say each note name out loud", "Easy? Go 10 bpm faster"],
  memorise: (f, cue): Keys => f < cue(3)
    ? { lit: Object.fromEntries([60, 62, 64, 65, 67, 69, 71, 72].map((m) => [m, f >= cue(1) ? 0.8 : 0])), marks: f >= cue(1) ? { 61: "no ♯", 70: "no ♭" } : {}, badges: {} }
    : { lit: Object.fromEntries([55, 57, 59, 60, 62, 64, 66, 67].map((m) => [m, m === 66 ? 1 : 0.6])), marks: {}, badges: { 66: "♯" } },
  // Joy to the World (Lowell Mason, 1839; public domain), first line, in C: down the scale from C5. OWNER REVIEW: rhythm.
  song: { title: "Joy to the World", credit: "Lowell Mason, 1839 · public domain", beat: 18, notes: [[0, 72], [1, 71], [1.75, 69], [2, 67], [3.5, 65], [4, 64], [5, 62], [6, 60]], marks: ["8", "7", "6", "5", "4", "3", "2", "1"] },
  loop: ["C", "F", "G", "C"], start: [60, 62, 64],
  improv: [[0, 64], [0.5, 62], [1, 60], [2, 64], [2.5, 65], [3, 67], [4, 69], [4.5, 67], [5, 64], [5.5, 62], [6, 60]],
  next: "The minor scale",
};

const MINOR: Lesson = {
  script: minorScript, timing: minorTiming, dir: "vertical/scale-lesson/minor", beat: "lesson-beat-minor.wav", name: "The natural minor scale", level: "Medium",
  need: ["Guitar or keyboard", "The major scale"], scale: [57, 59, 60, 62, 64, 65, 67, 69],
  titles: {
    hook: <>Same notes. {gold("Sad")} sound.</>, level: <>Today</>, what: <>Darker. {gold("Sadder.")}</>, hear: <>A {gold("minor")}</>,
    gaps: <>New {gold("home")}, new gaps</>, guitar: <>On {gold("guitar")}</>, practice: <>How to {gold("practice")}</>, memorise: <>Find any {gold("minor")}</>,
    song: <>An old {gold("carol")}</>, why: <>Why it {gold("works")}</>, improvise: <>Your {gold("turn")}</>,
  },
  gaps: ["W", "H", "W", "W", "H", "W", "W"], third: [57, 60],
  board: { from: 4, to: 8 },
  practice: ["A to A and back, at 60", "Then only A, C and E", "Hear the minor chord inside"],
  memorise: (f, cue) => {
    const [top, k] = f < cue(3) ? [60, cue(2)] : [67, cue(3)]; // C down to A, then G down to E
    const steps = Math.min(3, Math.max(0, Math.floor((f - k) / 8)));
    return {
      lit: { [top]: 1, ...(steps === 3 ? { [top - 3]: 1 } : {}) },
      marks: f >= cue(2) ? Object.fromEntries(Array.from({ length: steps }, (_, s) => [top - 1 - s, String(s + 1)])) : {},
      badges: steps === 3 ? { [top - 3]: "m" } : {},
    };
  },
  // God Rest Ye Merry Gentlemen (traditional English carol; public domain), first line, in A minor. OWNER REVIEW: rhythm evened to quarters.
  song: { title: "God Rest Ye Merry Gentlemen", credit: "Traditional English carol · public domain", beat: 16, notes: [57, 57, 64, 64, 62, 60, 59, 57, 55, 57, 59, 60, 62, 64].map((m, k) => [k, m] as [number, number]) },
  loop: ["Am", "F", "G", "Am"], start: [57, 60, 64],
  improv: [[0, 57], [0.5, 60], [1, 64], [2, 62], [2.5, 60], [3, 59], [4, 60], [4.5, 59], [5, 55], [6, 57]],
  next: "The pentatonic scale",
};

const CHAPTERS: [string, string[]][] = [["Hear", ["what", "hear"]], ["Pattern", ["gaps", "guitar"]], ["Practice", ["practice", "memorise"]], ["Song", ["tease", "song", "why"]], ["Improvise", ["improvise"]], ["Next", ["next"]]];

/** When things happen in a lesson: lines, the notes after "hear" and "song", and the demo, which starts on a bar of the loop. */
function plan(l: Lesson) {
  const voiceFrames = (id: string) => Math.ceil(l.timing[l.script.findIndex((s) => s.id === id)].seconds * 30);
  const songFrames = Math.round(l.song.notes[l.song.notes.length - 1][0] * l.song.beat) + 40;
  const after = { hook: 6, hear: 8 * 10 + 24, gaps: 10, tease: 14, song: songFrames, next: 75 } as Record<string, number>;
  const first = timeline(l.script, l.timing, after);
  const demo = Math.ceil((first.start("improvise") + voiceFrames("improvise") + 6) / BAR) * BAR; // the loop runs from frame 0
  after.improvise = demo + 2 * BAR + 30 - (first.start("improvise") + first.lengths[first.index("improvise")]);
  return { tl: timeline(l.script, l.timing, after), demo };
}

const PLANS = { major: plan(MAJOR), minor: plan(MINOR) };
export const MAJOR_SCALE_FRAMES = PLANS.major.tl.total;
export const MINOR_SCALE_FRAMES = PLANS.minor.tl.total;

/** Guitar neck, frets `from`–`to` across, strings low (bottom) to high (top); scale notes marked, roots in gold. */
const Neck = ({ l, show }: { l: Lesson; show: number }) => {
  const { from, to, only } = l.board, W = 920, H = 400, X = 80, Y = 760, cell = W / (to - from), gap = H / 5;
  const chromas = l.scale.map((m) => m % 12), root = l.scale[0] % 12, r = Math.min(40, cell * 0.4);
  const dots = GUITAR.flatMap((open, s) => (only !== undefined && s !== only ? [] : Array.from({ length: to - from }, (_, k) => from + k + 1).filter((fr) => chromas.includes((open + fr) % 12)).map((fr) => ({ s, fr, m: open + fr }))));
  return (
    <svg width={1080} height={600} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <rect x={X} y={Y - 20} width={W} height={H + 40} rx={16} fill="#1f1810" />
      {Array.from({ length: to - from + 1 }, (_, k) => <rect key={`f${k}`} x={X + k * cell - (k === 0 && from === 0 ? 6 : 2)} y={Y - 20} width={k === 0 && from === 0 ? 12 : 4} height={H + 40} fill={k === 0 && from === 0 ? C.text : "#6b6455"} />)}
      {Array.from({ length: to - from }, (_, k) => from + k + 1).map((fr) => (
        <text key={`n${fr}`} x={X + (fr - from - 0.5) * cell} y={Y + H + 72} textAnchor="middle" fontFamily={sans} fontSize={30} fontWeight={600} fill={C.muted}>{fr}</text>
      ))}
      {GUITAR.map((_, s) => <rect key={`s${s}`} x={X} y={Y + H - s * gap - 1.5 - s * 0.3} width={W} height={3 + (5 - s) * 0.6} fill="#a99f8d" />)}
      {dots.map(({ s, fr, m }, k) => {
        const cx = X + (fr - from - 0.5) * cell, cy = Y + H - s * gap, isRoot = m % 12 === root;
        return (
          <g key={k} opacity={k < show ? 1 : 0}>
            <circle cx={cx} cy={cy} r={r} fill={isRoot ? C.gold : C.card} stroke={C.gold} strokeWidth={isRoot ? 0 : 4} />
            <text x={cx} y={cy + r * 0.36} textAnchor="middle" fontFamily={sans} fontSize={r} fontWeight={700} fill={isRoot ? C.bg : C.text}>{NAMES[m % 12]}</text>
          </g>
        );
      })}
    </svg>
  );
};

const Pill = ({ children, on }: { children: ReactNode; on?: boolean }) => (
  <div style={{ padding: "16px 32px", borderRadius: 999, fontSize: 40, fontWeight: 600, color: on ? C.bg : C.text, backgroundColor: on ? C.gold : C.card, border: `2px solid ${on ? C.gold : C.line}` }}>{children}</div>
);

const LEVEL_COLOUR = { Easy: C.green, Medium: C.gold, Hard: "#e5484d" };

const ScaleLesson = ({ l, p }: { l: Lesson; p: (typeof PLANS)["major"] }) => {
  const frame = useCurrentFrame();
  const { tl, demo } = p;
  const { id, f, len } = tl.at(frame);
  const cue = (k: number) => tl.cue(id, k);
  const voice = tl.voice(id);
  const bar = Math.floor(frame / BAR) % 4;
  const names = Object.fromEntries(Array.from({ length: PIANO.to - PIANO.from + 1 }, (_, k) => PIANO.from + k).filter((m) => l.scale.some((n) => n % 12 === m % 12)).map((m) => [m, NAMES[m % 12]]));
  const scaleLit = (amount: number) => Object.fromEntries(l.scale.map((m) => [m, amount]));
  const hearAt = (k: number) => voice + 4 + k * 10;
  const songAt = (k: number) => voice + 6 + Math.round(l.song.notes[k][0] * l.song.beat);
  const chapter = CHAPTERS.findIndex(([, ids]) => ids.includes(id));
  const beforeSong = tl.start(id) < tl.start("song");

  let stage: ReactNode = null;
  if (id === "hook") {
    const sweep = l === MINOR ? [...l.scale].reverse() : l.scale;
    stage = <Piano {...PIANO} top={700} labels={names} lit={Object.fromEntries(sweep.map((m, k) => [m, Math.max(pulse(f, 2 + k * 5), f > 50 ? 0.25 : 0)]))} />;
  } else if (id === "level") {
    stage = (
      <AbsoluteFill style={{ top: 600, height: 700, alignItems: "center", justifyContent: "center", gap: 48 }}>
        <div style={{ ...lift(f, 0), fontFamily: serif, fontSize: 120, fontWeight: 600, textAlign: "center", lineHeight: 1.05, width: 920 }}>{l.name}</div>
        <div style={{ ...lift(f, cue(1)), padding: "20px 56px", borderRadius: 999, fontSize: 56, fontWeight: 700, color: C.bg, backgroundColor: LEVEL_COLOUR[l.level] }}>Difficulty: {l.level}</div>
        <div style={{ ...lift(f, cue(2)), display: "flex", gap: 24 }}>{l.need.map((n) => <Pill key={n}>{n}</Pill>)}</div>
      </AbsoluteFill>
    );
  } else if (id === "what") {
    stage = <Piano {...PIANO} top={700} labels={names} lit={scaleLit(f >= cue(1) ? 0.7 : 0.25)} enter={interpolate(f, [0, 14], [0, 1], LINEAR)} />;
  } else if (id === "hear") {
    stage = <Piano {...PIANO} top={700} labels={names} lit={Object.fromEntries(l.scale.map((m, k) => [m, Math.max(pulse(f, hearAt(k)), 0.15)]))} />;
  } else if (id === "gaps") {
    const shown = Math.floor(interpolate(f, [cue(1), cue(1) + (voice - cue(1)) * 0.75], [0, 7], LINEAR));
    const third = l.third && f >= cue(2);
    stage = (
      <Piano {...PIANO} top={720} labels={names}
        lit={third ? { ...scaleLit(0.2), [l.third![0]]: 1, [l.third![1]]: 1 } : scaleLit(0.35)}
        marks={Object.fromEntries(l.scale.slice(1).slice(0, shown).map((m, k) => [m, l.gaps[k]]))}
        badges={third ? { [l.third![1]]: "♭3" } : {}} />
    );
  } else if (id === "guitar") {
    stage = <Neck l={l} show={Math.floor(interpolate(f, [6, 6 + Math.min(60, voice * 0.5)], [0, 40], LINEAR))} />;
  } else if (id === "practice") {
    const tick = Math.max(0, f - cue(1)) % 30; // a metronome at 60 bpm
    stage = (
      <>
        <div style={{ position: "absolute", left: 0, right: 0, top: 616, display: "flex", justifyContent: "center", alignItems: "center", gap: 32, opacity: f >= cue(1) ? 1 : 0.3 }}>
          <div style={{ width: 96, height: 96, borderRadius: 999, backgroundColor: C.gold, opacity: f >= cue(1) ? interpolate(tick, [0, 3, 24], [1, 1, 0.25], LINEAR) : 0.25, boxShadow: `0 0 ${tick < 6 ? 60 : 0}px rgba(236,178,63,0.8)` }} />
          <div style={{ fontFamily: serif, fontSize: 88, fontWeight: 600 }}>60 <span style={{ fontFamily: sans, fontSize: 40, color: C.muted }}>bpm</span></div>
        </div>
        <div style={{ position: "absolute", left: 80, right: 80, top: 792, display: "flex", flexDirection: "column", gap: 24 }}>
          {l.practice.map((step, k) => (
            <div key={step} style={{ ...lift(f, cue(k + 1), 40), display: "flex", alignItems: "center", gap: 32, padding: "32px 40px", borderRadius: 32, backgroundColor: C.card, border: `2px solid ${f >= cue(k + 1) && (k === 2 || f < cue(k + 2)) ? C.gold : C.line}` }}>
              <span style={{ fontFamily: serif, fontSize: 64, fontWeight: 600, color: C.gold, width: 56 }}>{k + 1}</span>
              <span style={{ fontSize: 48, fontWeight: 600 }}>{step}</span>
            </div>
          ))}
        </div>
      </>
    );
  } else if (id === "memorise") {
    const m = l.memorise(f, cue);
    stage = <Piano {...PIANO} top={720} labels={Object.fromEntries(Object.keys(m.lit).map((k) => [k, NAMES[+k % 12]]))} lit={m.lit} marks={m.marks} badges={m.badges} />;
  } else if (id === "tease") {
    stage = (
      <AbsoluteFill style={{ top: 0, alignItems: "center", justifyContent: "center", paddingBottom: 300 }}>
        <div style={{ ...lift(f, 0, 80), fontFamily: serif, fontSize: 168, fontWeight: 600, textAlign: "center", lineHeight: 1 }}>The {gold("song")}</div>
        <div style={{ ...lift(f, 8), fontSize: 48, color: C.muted, marginTop: 32 }}>{l.song.title}</div>
      </AbsoluteFill>
    );
  } else if (id === "song" || id === "why") {
    const lit = id === "song"
      ? Object.fromEntries(l.song.notes.map(([, m]) => [m, 0])) as Record<number, number>
      : { ...Object.fromEntries(l.song.notes.map(([, m]) => [m, 0.35])), [l.scale[0]]: 1 } as Record<number, number>;
    const marks: Record<number, string> = {};
    if (id === "song") l.song.notes.forEach(([, m], k) => { lit[m] = Math.max(lit[m], pulse(f, songAt(k))); if (l.song.marks && f >= songAt(k)) marks[m] = l.song.marks[k]!; });
    else l.song.marks?.forEach((t, k) => { if (t && f >= Math.min(cue(1), k * 6)) marks[l.song.notes[k][1]] = t!; });
    stage = (
      <>
        <div style={{ position: "absolute", left: 80, right: 80, top: 600, textAlign: "center", fontSize: 32, color: C.muted, opacity: id === "song" ? 1 : 0 }}>{l.song.credit}</div>
        <Piano {...PIANO} top={740} labels={names} lit={lit} marks={marks} />
      </>
    );
  } else if (id === "improvise") {
    const demoAt = (k: number) => demo - tl.start("improvise") + Math.round(l.improv[k][0] * 20);
    const playing = f >= demoAt(0) && f < demoAt(l.improv.length - 1) + 30;
    const lit: Record<number, number> = { ...scaleLit(0.2), ...Object.fromEntries(l.start.map((m) => [m, f >= cue(2) ? 0.75 : 0.2])) };
    l.improv.forEach(([, m], k) => { lit[m] = Math.max(lit[m] ?? 0, pulse(f, demoAt(k))); });
    stage = (
      <>
        <div style={{ position: "absolute", left: 80, right: 80, top: 600, display: "flex", justifyContent: "center", gap: 24 }}>
          {l.loop.map((ch, k) => <Pill key={k} on={k === bar}>{ch}</Pill>)}
        </div>
        <Piano {...PIANO} top={704} labels={names} lit={lit} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 1288, textAlign: "center", fontSize: 40, fontWeight: 600, color: C.gold, opacity: f >= demoAt(0) - 10 ? 1 : 0 }}>{playing ? "♪ Listen to one idea…" : "Now pause, and play yours"}</div>
      </>
    );
  } else if (id === "next") {
    stage = (
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 320, gap: 40 }}>
        <div style={{ ...lift(f, 0), fontSize: 44, color: C.muted, letterSpacing: 4, textTransform: "uppercase", fontWeight: 600 }}>Next lesson</div>
        <div style={{ ...lift(f, 4, 60), fontFamily: serif, fontSize: 120, fontWeight: 600, textAlign: "center", lineHeight: 1.05, width: 920 }}>{l.next}</div>
        <div style={{ ...lift(f, cue(1)), display: "flex", alignItems: "center", gap: 24, marginTop: 24 }}>
          <Mark height={88} />
          <div style={{ fontSize: 52, fontWeight: 700, color: C.bg, backgroundColor: C.gold, padding: "20px 48px", borderRadius: 999 }}>Follow @fret.key</div>
        </div>
        <div style={{ ...lift(f, cue(1) + 12), fontSize: 40, color: C.text }}>🔖 Save this for your practice</div>
      </AbsoluteFill>
    );
  }

  return (
    <AbsoluteFill style={{ backgroundColor: C.bg, color: C.text, fontFamily: sans }}>
      <Backdrop frame={frame} />

      {/* header, y 150–250: difficulty and the promise, then chapter progress */}
      <div style={{ position: "absolute", left: 80, right: 80, top: 150, display: "flex", justifyContent: "space-between", alignItems: "center", opacity: interpolate(frame, [0, 12], [0, 1], LINEAR) }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div style={{ padding: "8px 20px", borderRadius: 999, fontSize: 28, fontWeight: 700, color: C.bg, backgroundColor: LEVEL_COLOUR[l.level], letterSpacing: 2 }}>{l.level.toUpperCase()}</div>
          <div style={{ fontSize: 30, fontWeight: 600, color: C.muted }}>{l.name.replace(/^The /, "")}</div>
        </div>
        {beforeSong && <div style={{ fontSize: 28, fontWeight: 600, color: C.gold }}>♪ Song + jam at the end</div>}
      </div>
      <div style={{ position: "absolute", left: 80, right: 80, top: 212, display: "flex", gap: 8 }}>
        {CHAPTERS.map(([name], k) => (
          <div key={name} style={{ flex: 1 }}>
            <div style={{ height: 6, borderRadius: 3, backgroundColor: k < chapter ? C.gold : C.line, overflow: "hidden" }}>
              {k === chapter && <div style={{ height: 6, width: `${100 * Math.min(1, (f + 1) / len)}%`, backgroundColor: C.gold }} />}
            </div>
            <div style={{ fontSize: 22, fontWeight: 600, marginTop: 8, color: k === chapter ? C.gold : C.muted }}>{name}</div>
          </div>
        ))}
      </div>

      {/* title, y 290–560 */}
      {l.titles[id] && (
        <div style={{ position: "absolute", left: 80, right: 80, top: 300, height: 260, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", fontFamily: serif, fontSize: 100, fontWeight: 600, lineHeight: 1.05, opacity: fade(f, len, 8, 4), translate: `0px ${interpolate(f, [0, 16], [24, 0], LINEAR)}px` }}><div>{l.titles[id]}</div></div>
      )}

      <AbsoluteFill style={{ opacity: fade(f, len, 8, 4) }}>{stage}</AbsoluteFill>
      <Caption text={l.script[tl.index(id)].show} f={f} len={len} />

      <Audio src={staticFile(l.beat)} loop volume={(v) => {
        const notes = [["hear", hearAt(0), hearAt(7) + 20], ["song", songAt(0), songAt(l.song.notes.length - 1) + 30]].map(([line, a, b]) => {
          const s = tl.start(line as string);
          return interpolate(v, [s + (a as number) - 8, s + (a as number), s + (b as number), s + (b as number) + 10], [1, 0.25, 0.25, 1], LINEAR);
        });
        const jam = interpolate(v, [demo - 20, demo, demo + 2 * BAR, demo + 2 * BAR + 20], [1, 2.4, 2.4, 1], LINEAR);
        return 0.15 * Math.min(...notes) * jam * interpolate(v, [0, 10, tl.total - 40, tl.total], [0.5, 1, 1, 0], LINEAR);
      }} />
      <Voices tl={tl} dir={l.dir} />
      {(l === MINOR ? [...l.scale].reverse() : l.scale).map((m, k) => <Hit key={`h${k}`} at={2 + k * 5} midis={[m]} volume={0.32} />)}
      {l.scale.map((m, k) => <Hit key={`s${k}`} at={tl.start("hear") + hearAt(k)} midis={[m]} volume={0.42} />)}
      {l.song.notes.map(([, m], k) => <Hit key={`g${k}`} at={tl.start("song") + songAt(k)} midis={[m]} volume={0.45} />)}
      <Hit at={tl.start("tease")} midis={l === MINOR ? [45, 57, 60, 64] : [48, 60, 64, 67]} volume={0.4} />
      {l.improv.map(([b, m], k) => <Hit key={`i${k}`} at={demo + Math.round(b * 20)} midis={[m]} volume={0.42} />)}
    </AbsoluteFill>
  );
};

export const MajorScaleReel = () => <ScaleLesson l={MAJOR} p={PLANS.major} />;
export const MinorScaleReel = () => <ScaleLesson l={MINOR} p={PLANS.minor} />;

/** Grid cover, inside the 3:4 crop (y 240–1680): difficulty, title, the scale on the keys, the brand. */
const ScaleCover = ({ l, top }: { l: Lesson; top: ReactNode }) => (
  <AbsoluteFill style={{ backgroundColor: C.bg, color: C.text, fontFamily: sans }}>
    <Backdrop frame={60} />
    <div style={{ position: "absolute", left: 80, right: 80, top: 320, display: "flex", flexDirection: "column", alignItems: "center", gap: 32 }}>
      <div style={{ padding: "12px 32px", borderRadius: 999, fontSize: 36, fontWeight: 700, letterSpacing: 3, color: C.bg, backgroundColor: LEVEL_COLOUR[l.level] }}>{l.level.toUpperCase()} · LESSON</div>
      <div style={{ fontFamily: serif, fontSize: 132, fontWeight: 600, lineHeight: 1.02, textAlign: "center" }}>{top}</div>
    </div>
    <Piano {...PIANO} top={840} lit={Object.fromEntries(l.scale.map((m) => [m, 0.85]))} labels={Object.fromEntries(l.scale.map((m) => [m, NAMES[m % 12]]))} />
    <div style={{ position: "absolute", left: 80, right: 80, top: 1464, display: "flex", justifyContent: "center", alignItems: "center", gap: 24 }}>
      <Mark height={80} />
      <span style={{ fontSize: 44, fontWeight: 600, color: C.muted }}>Practice · song · improvise</span>
    </div>
  </AbsoluteFill>
);
export const MajorScaleCover = () => <ScaleCover l={MAJOR} top={<>The {gold("major")} scale</>} />;
export const MinorScaleCover = () => <ScaleCover l={MINOR} top={<>The {gold("minor")} scale</>} />;
