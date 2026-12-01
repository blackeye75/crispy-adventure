import { Audio } from "@remotion/media";
import type { ReactNode } from "react";
import { AbsoluteFill, interpolate, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import { LINEAR, Mark, sans } from "../../theme";
import { fade, Hit, timeline } from "../kit";
import { hl, Keys, NAMES, P, PopChrome, Shapes, Sticker } from "../pop";
import A from "./arrangement.json";
import script from "./script.json";
import timing from "./timing.json";

// One shape, part 2: the Em-shape barre slides to make every minor chord; on piano, minor is root +3 +4 half steps.
// Pattern-series format (CLAUDE.md): show-off first, shape on guitar and piano, twist (major), challenge, then
// "Here's why it works" last. Pop style. OWNER REVIEW: the barre instruction wording (same as reel 12).

const BEAT = 15; // 120 bpm at 30 fps
const OPEN = [40, 45, 50, 55, 59, 64]; // standard tuning, low E to high E
const shapeFrets = (n: number, major = false) => [n, n + 2, n + 2, n + (major ? 1 : 0), n, n];
const shapeMidis = (n: number, major = false) => OPEN.map((o, s) => o + shapeFrets(n, major)[s]);

const FRET_OF: Record<string, number> = { Am: 5, Dm: 10, Em: 12, A: 5, D: 10, E: 12 };
const segFrames = (s: "flex" | "major") => A.parts[s].len * BEAT + 12;
const SEG_OF: Record<string, "flex" | "major"> = { hook: "flex", major: "major" };

const INTRO = segFrames("flex");
const tl = timeline(script, timing, { hook: INTRO + 4, level: 4, shape: 16, move: 14, piano: 16, major: segFrames("major"), challenge: 8, why: 30 });
export const MINOR_SHAPE_FRAMES = tl.total;
const voiceAt = (id: string) => tl.start(id) + (id === "hook" ? INTRO : 0);
const segAt = (id: string) => (id === "hook" ? 4 : tl.start(id) + tl.voice(id) + 4);

const CHAPTERS: [string, string[]][] = [["Play", ["hook", "level"]], ["Shape", ["shape", "move"]], ["Piano", ["piano"]], ["Twist", ["major"]], ["Try it", ["challenge"]], ["Why", ["why"]]];

/** Where the shape sits: keyframes [frame, fret], each move a quick spring slide. */
const slide = (f: number, keys: [number, number][]) => {
  let pos = keys[0][1];
  for (let k = 1; k < keys.length; k++) if (f >= keys[k][0]) pos = keys[k - 1][1] + (keys[k][1] - keys[k - 1][1]) * spring({ frame: f - keys[k][0], fps: 30, config: { damping: 14, stiffness: 180 } });
  return pos;
};

/** Frets 0–15 with the Em-shape at `pos` (0 = open E minor). Roots coral, the G-string note blue when `major`. */
const Neck = ({ pos, major = false, majorAmount = major ? 1 : 0, label }: { pos: number; major?: boolean; majorAmount?: number; label?: ReactNode }) => {
  const X = 80, W = 920, Y = 720, H = 360, cell = W / 15, gap = H / 5, n = Math.round(pos);
  const xAt = (fret: number) => (fret <= 0 ? X - 34 : X + (fret - 0.5) * cell);
  const root = (40 + n) % 12;
  return (
    <svg width={1080} height={700} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <rect x={X} y={Y - 24} width={W} height={H + 48} rx={18} fill={P.cream} stroke={P.navy} strokeWidth={4} style={{ filter: `drop-shadow(8px 8px 0 ${P.navy})` }} />
      <rect x={X - 3} y={Y - 24} width={10} height={H + 48} fill={P.navy} />
      {Array.from({ length: 15 }, (_, k) => <rect key={k} x={X + (k + 1) * cell - 2} y={Y - 24} width={4} height={H + 48} fill={P.navy} opacity={0.45} />)}
      {[3, 5, 7, 9, 15].map((fr) => <circle key={fr} cx={X + (fr - 0.5) * cell} cy={Y + H / 2} r={9} fill={P.navy} opacity={0.18} />)}
      {[Y + H / 2 - gap, Y + H / 2 + gap].map((y) => <circle key={y} cx={X + 11.5 * cell} cy={y} r={9} fill={P.navy} opacity={0.18} />)}
      {[3, 5, 7, 9, 12, 15].map((fr) => <text key={fr} x={X + (fr - 0.5) * cell} y={Y + H + 70} textAnchor="middle" fontFamily={sans} fontSize={28} fontWeight={800} fill={P.navy} opacity={Math.abs(fr - pos) < 0.5 ? 0 : 0.55}>{fr}</text>)}
      {pos > 0.5 && <text x={xAt(pos)} y={Y + H + 74} textAnchor="middle" fontFamily={sans} fontSize={40} fontWeight={800} fill={P.red}>{n}</text>}
      {OPEN.map((_, s) => <rect key={s} x={X} y={Y + H - s * gap - 2} width={W} height={3 + (5 - s) * 0.7} fill={P.navy} />)}
      {pos > 0.2 && <rect x={xAt(pos) - 18} y={Y - 14} width={36} height={H + 28} rx={18} fill={P.navy} opacity={Math.min(1, pos)} />}
      {shapeFrets(0).map((rel, s) => {
        const fret = pos + rel + (s === 3 ? majorAmount : 0), m = OPEN[s] + n + rel + (s === 3 && major ? 1 : 0);
        const isRoot = m % 12 === root, open = pos < 0.2 && rel === 0, isThird = s === 3;
        if (open) return <circle key={s} cx={xAt(0)} cy={Y + H - s * gap} r={18} fill="none" stroke={P.navy} strokeWidth={5} />;
        return (
          <g key={s}>
            <circle cx={xAt(fret)} cy={Y + H - s * gap} r={28} fill={isRoot ? P.coral : isThird && major ? P.blue : P.white} stroke={P.navy} strokeWidth={4} />
            <text x={xAt(fret)} y={Y + H - s * gap + 10} textAnchor="middle" fontFamily={sans} fontSize={26} fontWeight={800} fill={isRoot || (isThird && major) ? P.white : P.navy}>{isThird && major ? SHARPS[m % 12] : NAMES[m % 12]}</text>
          </g>
        );
      })}
      {label && <foreignObject x={0} y={Y + H + 110} width={1080} height={140}><div style={{ display: "flex", justifyContent: "center" }}>{label}</div></foreignObject>}
    </svg>
  );
};

const Strum = ({ at, n, major = false }: { at: number; n: number; major?: boolean }) => <>{shapeMidis(n, major).map((m, k) => <Hit key={k} at={at + k} midis={[m]} volume={0.22} />)}</>;
const SHARPS = ["C", "C♯", "D", "D♯", "E", "F", "F♯", "G", "G♯", "A", "A♯", "B"]; // A, D, E major: their thirds are C♯, F♯, G♯
const chordName = (n: number, major: boolean) => NAMES[(40 + n) % 12] + (major ? "" : "m");
const TRIADS: Record<string, number[]> = { Am: [69, 72, 76], Dm: [62, 65, 69], Em: [64, 67, 71] };

const TITLES: Record<string, ReactNode> = {
  hook: <>{hl("One")} shape</>, shape: <>Start with {hl("Em")}</>, move: <>Slide it {hl("up")}</>, piano: <>On {hl("piano")}</>,
  major: <>The {hl("twist", P.mint)}</>, challenge: <>Quick {hl("test")}</>, why: <>Here’s {hl("why")}<br />it works</>,
};

/** Reel 22: one shape, every minor chord. 9:16, under a minute. */
export const MinorShapeReel = () => {
  const frame = useCurrentFrame();
  const { id, f, len } = tl.at(frame);
  const cue = (k: number) => tl.cue(id, k) + (id === "hook" ? INTRO : 0);
  const chapter = CHAPTERS.findIndex(([, ids]) => ids.includes(id));
  const seg = SEG_OF[id];
  const segF = seg ? frame - segAt(id) : -1;
  const beat = segF / BEAT;
  const live = seg !== undefined && segF >= 0 && segF < A.parts[seg].len * BEAT;
  const pulse = live ? Math.exp(-((segF % BEAT) / BEAT) * 5) : 0;
  const sticker = (text: ReactNode, at: number, bg = P.coral) => <Sticker f={f} at={at} bg={bg} tilt={-3} style={{ fontSize: 56, padding: "12px 36px" }}>{text}</Sticker>;

  let stage: ReactNode = null;
  if (id === "hook" || id === "major") {
    const major = id === "major", chords = A.parts[seg].chords.map(([b, c]) => ({ b: Number(b), c: String(c) }));
    const keys: [number, number][] = [[0, 5], ...chords.slice(1).map(({ b, c }) => [segAt(id) - tl.start(id) + b * BEAT, FRET_OF[c]] as [number, number])];
    const now = live ? [...chords].reverse().find((c) => c.b <= beat)!.c : major ? "A" : "Am";
    const amount = major ? interpolate(f, [cue(1), cue(1) + 10], [0, 1], LINEAR) : 0;
    stage = <Neck pos={slide(f, keys)} major={major && amount > 0.5} majorAmount={amount} label={live || f > (segAt(id) - tl.start(id)) ? sticker(now, 0, major ? P.mint : P.coral) : null} />;
  } else if (id === "level") {
    stage = (
      <AbsoluteFill style={{ top: 600, height: 700, alignItems: "center", justifyContent: "center", gap: 40 }}>
        <Sticker f={f} at={0} bg={P.navy} tilt={-3} style={{ fontSize: 104, padding: "24px 56px" }}>One shape #2</Sticker>
        <Sticker f={f} at={8} bg={P.white} tilt={2}>Every minor chord</Sticker>
        <Sticker f={f} at={cue(1)} bg={P.mint} tilt={-2}>Difficulty: Easy</Sticker>
      </AbsoluteFill>
    );
  } else if (id === "shape") {
    stage = <Neck pos={slide(f, [[0, 0], [cue(1) + 20, 1]])} label={f >= cue(1) + 30 ? sticker("Fret 1 = Fm", cue(1) + 30) : sticker("Em", 4, P.navy)} />;
  } else if (id === "move") {
    const at = [cue(1), cue(2), cue(3)], frets = [5, 10, 12];
    const k = at.filter((a) => f >= a).length;
    stage = <Neck pos={slide(f, [[0, 1], ...at.map((a, i) => [a, frets[i]] as [number, number])])} label={k ? sticker(chordName(frets[k - 1], false), at[k - 1]) : sticker("Low string = name", 4, P.navy)} />;
  } else if (id === "piano") {
    const order = ["Am", "Dm", "Em"], k = f < cue(1) + 60 ? 0 : Math.min(2, Math.floor((f - cue(1) - 60) / 26) + 1);
    const t = TRIADS[order[k]], on = f >= 6;
    stage = (
      <>
        <Keys lit={on ? Object.fromEntries(t.map((m, i) => [m, i === 0 ? P.coral : P.blue])) : {}} marks={f >= cue(1) ? { [t[1]]: "+3", [t[2]]: "+4" } : {}} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 1170, display: "flex", justifyContent: "center" }}>{on && sticker(order[k], 6)}</div>
      </>
    );
  } else if (id === "challenge") {
    stage = <Neck pos={slide(f, [[0, 12], [6, 8]])} label={<Sticker f={f} at={14} bg={P.red} tilt={-4} style={{ fontSize: 64, padding: "12px 48px" }}>? ? ?</Sticker>} />;
  } else if (id === "why") {
    const order = ["Am", "Dm", "Em"], k = f < cue(2) ? 0 : Math.min(2, Math.floor((f - cue(2)) / 28) + 1);
    const t = TRIADS[order[k]];
    stage = (
      <>
        <Keys lit={f >= cue(1) ? Object.fromEntries(t.map((m, i) => [m, i === 0 ? P.coral : P.blue])) : {}} marks={f >= cue(1) ? { [t[1]]: "+3", [t[2]]: "+4" } : {}} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 1170, display: "flex", justifyContent: "center" }}>
          {f >= cue(2) + 90 ? <Sticker f={f} at={cue(2) + 90} bg={P.navy} tilt={2} style={{ fontSize: 44, display: "flex", alignItems: "center", gap: 20 }}><Mark height={56} />Follow @fret.key · Save this</Sticker> : f >= cue(1) && sticker(order[k], cue(1))}
        </div>
      </>
    );
  }

  const bed = (v: number) => {
    const line = tl.at(v).id, s = SEG_OF[line], start = s ? segAt(line) : Infinity;
    const duck = s ? interpolate(v, [start - 8, start, start + A.parts[s].len * BEAT + 8, start + A.parts[s].len * BEAT + 18], [1, 0, 0, 1], LINEAR) : 1;
    return 0.14 * duck * interpolate(v, [0, 10, tl.total - 30, tl.total], [0, 1, 1, 0], LINEAR);
  };
  const S = (line: string, k: number) => tl.start(line) + tl.cue(line, k);

  return (
    <AbsoluteFill style={{ fontFamily: sans, color: P.navy, background: `linear-gradient(170deg, ${P.bg2} 0%, ${P.bg} 55%, #FFC83A 100%)` }}>
      <Shapes frame={frame} beat={pulse} />
      <AbsoluteFill style={{ opacity: fade(f, len, 6, 4), scale: String(1 + 0.008 * pulse) }}>{stage}</AbsoluteFill>
      <PopChrome tag="ONE SHAPE #2" level="EASY" promise={id !== "why" && "Why it works ↓ at the end"} chapters={CHAPTERS.map(([n]) => n)} chapter={chapter} f={f} len={len} title={TITLES[id]} caption={script[tl.index(id)].show} />

      <Audio src={staticFile("vertical/minor-shape/bed-main.wav")} loop volume={bed} />
      {script.map((line, i) => (
        <Sequence key={line.id} from={voiceAt(line.id)} durationInFrames={tl.voice(line.id) + 10} layout="none">
          <Audio src={staticFile(`vertical/minor-shape/vo-${i + 1}.wav`)} volume={0.85} />
        </Sequence>
      ))}
      {Object.entries(SEG_OF).map(([line, s]) => (
        <Sequence key={s} from={segAt(line)} durationInFrames={segFrames(s) + 30} layout="none">
          <Audio src={staticFile(`vertical/minor-shape/seg-${s}.wav`)} volume={0.8} />
        </Sequence>
      ))}
      <Strum at={tl.start("shape") + 4} n={0} />
      <Strum at={S("shape", 1) + 34} n={1} />
      {[5, 10, 12].map((n, k) => <Strum key={n} at={S("move", k + 1) + 4} n={n} />)}
      <Strum at={S("major", 1) + 12} n={5} major />
      {(["Am", "Dm", "Em"] as const).map((c, k) => <Hit key={c} at={S("piano", 1) + (k === 0 ? 0 : 60 + (k - 1) * 26)} midis={TRIADS[c]} volume={0.4} />)}
    </AbsoluteFill>
  );
};

/** Grid cover, inside the 3:4 crop (y 240–1680). */
export const MinorShapeCover = () => (
  <AbsoluteFill style={{ fontFamily: sans, color: P.navy, background: `linear-gradient(170deg, ${P.bg2} 0%, ${P.bg} 55%, #FFC83A 100%)` }}>
    <Shapes frame={0} beat={0} />
    <div style={{ position: "absolute", left: 80, right: 80, top: 300, display: "flex", flexDirection: "column", alignItems: "center", gap: 32 }}>
      <div style={{ display: "flex", gap: 16 }}>
        <div style={{ padding: "12px 28px", borderRadius: 999, fontSize: 36, fontWeight: 800, color: P.white, backgroundColor: P.navy }}>ONE SHAPE #2</div>
        <div style={{ padding: "12px 28px", borderRadius: 999, fontSize: 36, fontWeight: 800, color: P.white, backgroundColor: P.mint }}>EASY</div>
      </div>
      <div style={{ fontSize: 112, fontWeight: 800, lineHeight: 1.12, textAlign: "center", letterSpacing: -3 }}>One shape, {hl("every minor")} chord</div>
    </div>
    <div style={{ position: "absolute", left: 0, top: 160 }}><Neck pos={5} label={<Sticker f={10} at={0} bg={P.coral} tilt={-3} style={{ fontSize: 56, padding: "12px 36px" }}>Am · Dm · Em…</Sticker>} /></div>
  </AbsoluteFill>
);
