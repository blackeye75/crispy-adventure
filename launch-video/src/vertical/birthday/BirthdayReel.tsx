import { Audio } from "@remotion/media";
import type { ReactNode } from "react";
import { AbsoluteFill, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { LINEAR, Mark, sans, serif } from "../../theme";
import { fade, lift, timeline } from "../kit";
import A from "./arrangement.json";
import script from "./script.json";
import timing from "./timing.json";

// Improvising on Happy Birthday with the major and minor scales: revise C major, hear the tune, the rule, riffs in the
// gaps, the same in C minor, how to practice, then the last line with a solo. Party-neon palette (not the lesson gold).
// Grid per CLAUDE.md: gutters 80, header 150–250, title 290–560, stage 600–1300, captions 1370–1500.

const N = { bg: "#0e0a26", bg2: "#1b1150", pink: "#ff4fa3", cyan: "#3ee6ff", text: "#f6f1ff", muted: "#aaa1d2", card: "#1c1546", line: "#382d74", ink: "#14072a" };
const BEAT = 15; // 120 bpm at 30 fps
const NAMES = ["C", "D♭", "D", "E♭", "E", "F", "F♯", "G", "A♭", "A", "B♭", "B"];
const MAJOR = [0, 2, 4, 5, 7, 9, 11], MINOR = [0, 2, 3, 5, 7, 8, 10];
const GUITAR = [40, 45, 50, 55, 59, 64];

type Part = { len: number; kind: string; words?: string[]; notes: number[][]; chords: (string | number)[][] };
type Note = { b: number; m: number; d: number; kind: string; word?: string };
const parts = A.parts as Record<string, Part>;
function flatten(names: string[]) {
  const notes: Note[] = [], chords: { b: number; c: string }[] = [];
  let at = 0;
  for (const name of names) {
    const p = parts[name];
    p.notes.forEach(([b, m, d], k) => notes.push({ b: at + b, m, d, kind: p.kind, word: p.words?.[k] }));
    p.chords.forEach(([b, c]) => chords.push({ b: at + Number(b), c: String(c) }));
    at += p.len;
  }
  return { notes, chords, len: at };
}
const SEGS = Object.fromEntries(Object.entries(A.segments).map(([k, v]) => [k, flatten(v)]));
const segFrames = (name: string) => SEGS[name].len * BEAT + 36;
const SEG_OF: Record<string, string> = { hook: "hook", song: "plain", fills: "fills", minor: "minor", finale: "finale" };

const INTRO = segFrames("hook") - 12; // the hook plays the tune first; the voice comes in after it
const tl = timeline(script, timing, { hook: INTRO + 6, level: 4, revise: 6, song: segFrames("plain"), rule: 8, fills: segFrames("fills"), flip: 10, minor: segFrames("minor"), finale: segFrames("finale"), next: 75 });
export const BIRTHDAY_FRAMES = tl.total;
const voiceAt = (id: string) => tl.start(id) + (id === "hook" ? INTRO : 0);
const segAt = (id: string) => (id === "hook" ? 6 : tl.start(id) + tl.voice(id) + 6);

const CHAPTERS: [string, string[]][] = [["Revise", ["revise"]], ["Song", ["song", "rule"]], ["Riffs", ["fills"]], ["Minor", ["flip", "minor"]], ["Practice", ["practice"]], ["Finale", ["finale", "next"]]];

/** C4 to G5. `lit` colours keys; `dim` keys get a soft tint; labels show on any coloured key. */
const Keys = ({ lit = {}, dim = [], marks = {}, top, height = 380 }: { lit?: Record<number, [string, number]>; dim?: number[]; marks?: Record<number, string>; top: number; height?: number }) => {
  const whites = [60, 62, 64, 65, 67, 69, 71, 72, 74, 76, 77, 79], W = 920 / whites.length, BW = W * 0.6, BH = height * 0.6;
  const blacks = [61, 63, 66, 68, 70, 73, 75, 78];
  const x = (m: number) => (blacks.includes(m) ? whites.indexOf(m - 1) * W + W - BW / 2 : whites.indexOf(m) * W);
  const fill = (m: number, base: string) => (lit[m] ? lit[m][0] : dim.includes(m % 12) ? (blacks.includes(m) ? "#4b3f8f" : "#d9d2ff") : base);
  const glow = (m: number) => (lit[m] && lit[m][1] > 0.5 ? `drop-shadow(0 0 28px ${lit[m][0]})` : undefined);
  const label = (m: number) => (lit[m] || dim.includes(m % 12)) && NAMES[m % 12];
  return (
    <svg width={920} height={height} style={{ position: "absolute", left: 80, top, overflow: "visible" }}>
      {whites.map((m) => (
        <g key={m}>
          <rect x={x(m) + 3} y={0} width={W - 6} height={height} rx={12} fill={fill(m, N.text)} style={{ filter: glow(m) }} />
          {label(m) && <text x={x(m) + W / 2} y={height - 26} textAnchor="middle" fontFamily={sans} fontSize={30} fontWeight={700} fill={N.ink}>{label(m)}</text>}
        </g>
      ))}
      {blacks.map((m) => (
        <g key={m}>
          <rect x={x(m)} y={0} width={BW} height={BH} rx={7} fill={fill(m, "#120c2c")} stroke="#2a2160" strokeWidth={2} style={{ filter: glow(m) }} />
          {label(m) && <text x={x(m) + BW / 2} y={BH - 18} textAnchor="middle" fontFamily={sans} fontSize={22} fontWeight={700} fill={lit[m] ? N.ink : N.text}>{label(m)}</text>}
        </g>
      ))}
      {Object.entries(marks).map(([m, t]) => <text key={m} x={x(+m) + (blacks.includes(+m) ? BW : W) / 2} y={-24} textAnchor="middle" fontFamily={sans} fontSize={40} fontWeight={700} fill={N.cyan}>{t}</text>)}
    </svg>
  );
};

/** Frets 7–10, where C major sits in one hand position; roots (C) in pink. */
const Neck = ({ top, show }: { top: number; show: number }) => {
  const from = 6, to = 10, W = 920, H = 240, cell = W / (to - from), gap = H / 5;
  const dots = GUITAR.flatMap((open, s) => [7, 8, 9, 10].filter((fr) => MAJOR.includes((open + fr) % 12)).map((fr) => ({ s, fr, m: open + fr })));
  return (
    <svg width={1080} height={H + 120} style={{ position: "absolute", left: 0, top, overflow: "visible" }}>
      <rect x={80} y={-16} width={W} height={H + 32} rx={16} fill="#1a1238" />
      {Array.from({ length: to - from + 1 }, (_, k) => <rect key={k} x={80 + k * cell - 2} y={-16} width={4} height={H + 32} fill="#5d5296" />)}
      {[7, 8, 9, 10].map((fr) => <text key={fr} x={80 + (fr - from - 0.5) * cell} y={H + 64} textAnchor="middle" fontFamily={sans} fontSize={28} fontWeight={600} fill={N.muted}>{fr}</text>)}
      {GUITAR.map((_, s) => <rect key={s} x={80} y={H - s * gap - 1.5} width={W} height={3 + (5 - s) * 0.5} fill="#b9b0e6" />)}
      {dots.map(({ s, fr, m }, k) => {
        const cx = 80 + (fr - from - 0.5) * cell, cy = H - s * gap, root = m % 12 === 0;
        return (
          <g key={k} opacity={k < show ? 1 : 0}>
            <circle cx={cx} cy={cy} r={22} fill={root ? N.pink : N.card} stroke={root ? N.pink : N.cyan} strokeWidth={3} />
            <text x={cx} y={cy + 8} textAnchor="middle" fontFamily={sans} fontSize={22} fontWeight={700} fill={root ? N.ink : N.text}>{NAMES[m % 12]}</text>
          </g>
        );
      })}
    </svg>
  );
};

const Pill = ({ children, on, colour = N.pink }: { children: ReactNode; on?: boolean; colour?: string }) => (
  <div style={{ padding: "14px 32px", borderRadius: 999, fontSize: 40, fontWeight: 700, color: on ? N.ink : N.text, backgroundColor: on ? colour : N.card, border: `2px solid ${on ? colour : N.line}` }}>{children}</div>
);

/** The tune playing: chord row, keys lit as notes sound (tune pink, riff cyan), the word being sung. */
const Playing = ({ seg, beat, scale }: { seg: string; beat: number; scale: number[] }) => {
  const { notes, chords } = SEGS[seg];
  const lit: Record<number, [string, number]> = {};
  notes.forEach(({ b, m, d, kind }) => {
    const on = interpolate(beat, [b - 0.02, b, b + Math.max(d, 0.5) * 0.9], [0, 1, 0.35], LINEAR) * (beat < b + Math.max(d, 0.5) ? 1 : 0);
    if (on > (lit[m]?.[1] ?? 0)) lit[m] = [kind === "melody" ? N.pink : N.cyan, on];
  });
  const chord = [...chords].reverse().find((c) => c.b <= beat)?.c;
  const sung = [...notes].reverse().find((n) => n.b <= beat && beat < n.b + Math.max(n.d, 1));
  const riff = sung?.kind === "riff" || notes.some((n) => n.kind === "riff" && n.b <= beat && beat < n.b + 0.6);
  return (
    <>
      <div style={{ position: "absolute", left: 80, right: 80, top: 608, display: "flex", justifyContent: "center", gap: 16 }}>
        {[...new Set(chords.map((c) => c.c))].map((c) => <Pill key={c} on={c === chord} colour={N.cyan}>{c}</Pill>)}
      </div>
      <Keys top={720} lit={lit} dim={scale} />
      <div style={{ position: "absolute", left: 80, right: 80, top: 1152, height: 112, display: "flex", alignItems: "center", justifyContent: "center", gap: 24 }}>
        {riff
          ? <div style={{ fontFamily: serif, fontSize: 80, fontWeight: 600, color: N.cyan, textShadow: `0 0 40px ${N.cyan}` }}>riff ♪</div>
          : <div style={{ fontFamily: serif, fontSize: 80, fontWeight: 600, color: N.pink, opacity: sung?.word ? 1 : 0 }}>{sung?.word}</div>}
      </div>
    </>
  );
};

const LEGEND = (
  <div style={{ position: "absolute", left: 0, right: 0, top: 1288, display: "flex", justifyContent: "center", gap: 48, fontSize: 30, fontWeight: 600, color: N.muted }}>
    <span><span style={{ color: N.pink }}>●</span> the tune</span><span><span style={{ color: N.cyan }}>●</span> your riff</span>
  </div>
);
const hl = (t: ReactNode, c = N.pink) => <span style={{ color: c }}>{t}</span>;

const TITLES: Record<string, ReactNode> = {
  hook: <>Happy Birthday… {hl("with a solo?")}</>, level: <>Today</>, revise: <>Quick {hl("revision")}</>, song: <>Happy {hl("Birthday")}</>,
  rule: <>The {hl("rule")}</>, fills: <>Fill the {hl("gaps", N.cyan)}</>, flip: <>Flip to {hl("minor")}</>, minor: <>Now in {hl("minor")}</>,
  practice: <>How to {hl("practice")}</>, finale: <>The {hl("solo")}</>,
};

/** Reel 20: improvising on Happy Birthday, major and minor. 9:16, about 1:45. */
export const BirthdayReel = () => {
  const frame = useCurrentFrame();
  const { id, f, len } = tl.at(frame);
  const cue = (k: number) => tl.cue(id, k) + (id === "hook" ? INTRO : 0);
  const chapter = CHAPTERS.findIndex(([, ids]) => ids.includes(id));
  const seg = SEG_OF[id];
  const segF = seg ? frame - segAt(id) : -1;
  const beat = segF / BEAT;
  const minorPart = id === "flip" || id === "minor";
  const scale = minorPart && (id === "minor" || f >= cue(1)) ? MINOR : MAJOR;
  const pulse = seg && segF >= 0 && segF < SEGS[seg].len * BEAT ? Math.exp(-((segF % BEAT) / BEAT) * 5) : 0;

  let stage: ReactNode = null;
  if (seg && segF >= 0) stage = <><Playing seg={seg} beat={beat} scale={scale} />{(id === "fills" || id === "minor" || id === "finale" || id === "hook") && LEGEND}</>;
  else if (seg) stage = <Keys top={720} dim={scale} />;
  else if (id === "level") {
    stage = (
      <AbsoluteFill style={{ top: 600, height: 700, alignItems: "center", justifyContent: "center", gap: 48 }}>
        <div style={{ ...lift(f, 0), fontFamily: serif, fontSize: 112, fontWeight: 600, textAlign: "center", lineHeight: 1.05, width: 920 }}>Improvise: {hl("major")} & {hl("minor", N.cyan)}</div>
        <div style={{ ...lift(f, cue(1)), padding: "20px 56px", borderRadius: 999, fontSize: 56, fontWeight: 700, color: N.ink, backgroundColor: N.cyan }}>Difficulty: Medium</div>
        <div style={{ ...lift(f, cue(2)), display: "flex", gap: 24 }}><Pill>Both scale lessons</Pill><Pill>Guitar or keyboard</Pill></div>
      </AbsoluteFill>
    );
  } else if (id === "revise") {
    const k = Math.floor(interpolate(f, [cue(1), cue(1) + (cue(2) - cue(1)) * 0.9], [0, 8], LINEAR));
    const order = [60, 62, 64, 65, 67, 69, 71, 72];
    stage = (
      <>
        <Keys top={616} height={300} dim={MAJOR} lit={Object.fromEntries(order.slice(0, k).map((m, i) => [m, [N.pink, i === k - 1 ? 1 : 0.4] as [string, number]]))} />
        <Neck top={1000} show={f >= cue(2) ? 30 : Math.floor(interpolate(f, [0, 40], [0, 30], LINEAR))} />
      </>
    );
  } else if (id === "rule") {
    const cyc = ["C", "F", "G"], c = cyc[Math.floor(Math.max(0, f - cue(2)) / 24) % 3], on = f >= cue(2);
    const tones = A.chords[c as keyof typeof A.chords].slice(1).map((m) => m % 12);
    const lit = on ? Object.fromEntries([60, 62, 64, 65, 67, 69, 71, 72, 74, 76, 77, 79].filter((m) => tones.includes(m % 12)).map((m) => [m, [N.cyan, 1] as [string, number]])) : {};
    stage = (
      <>
        <div style={{ position: "absolute", left: 80, right: 80, top: 608, display: "flex", justifyContent: "center", gap: 16, opacity: f >= cue(2) - 6 ? 1 : 0.35 }}>
          {cyc.map((n) => <Pill key={n} on={on && n === c} colour={N.cyan}>{n}</Pill>)}
        </div>
        <Keys top={720} dim={f >= cue(1) ? MAJOR : []} lit={lit} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 1170, textAlign: "center", fontSize: 40, fontWeight: 600, color: on ? N.cyan : N.muted }}>{on ? `Chord notes of ${c}` : "Only these 7 notes"}</div>
      </>
    );
  } else if (id === "flip") {
    const flipped = f >= cue(1) + 12;
    const lit = Object.fromEntries(([[64, 63], [69, 68], [71, 70], [76, 75]] as [number, number][]).map(([from, to]) => (flipped ? [to, [N.cyan, 1]] : [from, [N.pink, f >= cue(1) ? 1 : 0.5]])) as [number, [string, number]][]);
    stage = (
      <>
        <Keys top={720} dim={flipped ? MINOR : MAJOR} lit={lit} marks={flipped ? { 63: "↓", 68: "↓", 70: "↓", 75: "↓" } : {}} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 1170, textAlign: "center", fontFamily: serif, fontSize: 56, fontWeight: 600 }}>
          {flipped ? <>C D {hl("E♭", N.cyan)} F G {hl("A♭", N.cyan)} {hl("B♭", N.cyan)}</> : <>C D {hl("E")} F G {hl("A")} {hl("B")}</>}
        </div>
      </>
    );
  } else if (id === "practice") {
    const steps = ["Play the tune alone, slowly", "Add one riff, in one gap", "End every riff on a chord note"];
    stage = (
      <div style={{ position: "absolute", left: 80, right: 80, top: 640, display: "flex", flexDirection: "column", gap: 32 }}>
        {steps.map((s, k) => (
          <div key={s} style={{ ...lift(f, cue(k + 1), 40), display: "flex", alignItems: "center", gap: 32, padding: "40px 48px", borderRadius: 32, backgroundColor: N.card, border: `2px solid ${f >= cue(k + 1) && (k === 2 || f < cue(k + 2)) ? N.pink : N.line}` }}>
            <span style={{ fontFamily: serif, fontSize: 72, fontWeight: 600, color: N.pink, width: 56 }}>{k + 1}</span>
            <span style={{ fontSize: 48, fontWeight: 600 }}>{s}</span>
          </div>
        ))}
      </div>
    );
  } else if (id === "next") {
    stage = (
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 320, gap: 40 }}>
        <div style={{ ...lift(f, 0), fontSize: 44, color: N.muted, letterSpacing: 4, textTransform: "uppercase", fontWeight: 600 }}>Next lesson</div>
        <div style={{ ...lift(f, 4, 60), fontFamily: serif, fontSize: 120, fontWeight: 600, textAlign: "center", lineHeight: 1.05, width: 920 }}>The {hl("pentatonic")} scale</div>
        <div style={{ ...lift(f, cue(1)), display: "flex", alignItems: "center", gap: 24, marginTop: 24 }}>
          <Mark height={88} />
          <div style={{ fontSize: 52, fontWeight: 700, color: N.ink, backgroundColor: N.pink, padding: "20px 48px", borderRadius: 999, boxShadow: `0 0 50px ${N.pink}66` }}>Follow @fret.key</div>
        </div>
        <div style={{ ...lift(f, cue(1) + 12), fontSize: 40 }}>Save this for your practice</div>
      </AbsoluteFill>
    );
  }

  const bedVolume = (minor: boolean) => (v: number) => {
    const line = tl.at(v).id, inMinor = line === "flip" || line === "minor";
    if (inMinor !== minor) return 0;
    const s = SEG_OF[line], start = s ? segAt(line) : Infinity;
    const duck = s ? interpolate(v, [start - 8, start, start + SEGS[s].len * BEAT + 10, start + SEGS[s].len * BEAT + 20], [1, 0, 0, 1], LINEAR) : 1;
    return 0.16 * duck * interpolate(v, [0, 12, tl.total - 40, tl.total], [0, 1, 1, 0], LINEAR);
  };

  return (
    <AbsoluteFill style={{ fontFamily: sans, color: N.text, background: `linear-gradient(175deg, ${N.bg2} 0%, ${N.bg} 60%, #07051a 100%)` }}>
      <AbsoluteFill style={{ background: `radial-gradient(900px 900px at ${30 + 20 * Math.sin(frame / 80)}% 30%, ${N.pink}33, transparent 70%), radial-gradient(900px 900px at ${70 + 15 * Math.cos(frame / 95)}% 75%, ${N.cyan}26, transparent 70%)`, opacity: 0.8 + 0.4 * pulse }} />

      {/* header, y 150–250 */}
      <div style={{ position: "absolute", left: 80, right: 80, top: 150, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div style={{ padding: "8px 20px", borderRadius: 999, fontSize: 28, fontWeight: 700, color: N.ink, backgroundColor: N.cyan, letterSpacing: 2 }}>MEDIUM</div>
          <div style={{ fontSize: 30, fontWeight: 600, color: N.muted }}>Improvise · Happy Birthday</div>
        </div>
        {tl.start(id) < tl.start("finale") && <div style={{ fontSize: 28, fontWeight: 600, color: N.pink }}>♪ Solo at the end</div>}
      </div>
      <div style={{ position: "absolute", left: 80, right: 80, top: 212, display: "flex", gap: 8 }}>
        {CHAPTERS.map(([name], k) => (
          <div key={name} style={{ flex: 1 }}>
            <div style={{ height: 6, borderRadius: 3, backgroundColor: k < chapter ? N.pink : N.line, overflow: "hidden" }}>
              {k === chapter && <div style={{ height: 6, width: `${100 * Math.min(1, (f + 1) / len)}%`, backgroundColor: N.pink }} />}
            </div>
            <div style={{ fontSize: 22, fontWeight: 600, marginTop: 8, color: k === chapter ? N.pink : N.muted }}>{name}</div>
          </div>
        ))}
      </div>

      {/* title, y 290–560 */}
      {TITLES[id] && (
        <div style={{ position: "absolute", left: 80, right: 80, top: 300, height: 260, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", fontFamily: serif, fontSize: 104, fontWeight: 600, lineHeight: 1.05, opacity: fade(f, len, 8, 4), translate: `0px ${interpolate(f, [0, 16], [24, 0], LINEAR)}px` }}>
          <div>{TITLES[id]}</div>
        </div>
      )}

      <AbsoluteFill style={{ opacity: fade(f, len, 8, 4), scale: String(1 + 0.008 * pulse) }}>{stage}</AbsoluteFill>

      {/* captions, y 1370–1500 */}
      <div style={{ position: "absolute", left: 80, right: 80, top: 1376, display: "flex", justifyContent: "center", opacity: fade(f, len, 6, 4) }}>
        <div style={{ backgroundColor: "#0b0720cc", borderRadius: 24, padding: "16px 28px", fontSize: 44, lineHeight: 1.3, fontWeight: 600, textAlign: "center" }}>
          {script[tl.index(id)].show.split("*").map((p, i) => <span key={i} style={{ color: i % 2 ? N.pink : N.text }}>{p}</span>)}
        </div>
      </div>

      <Audio src={staticFile("vertical/birthday/bed-major.wav")} loop volume={bedVolume(false)} />
      <Audio src={staticFile("vertical/birthday/bed-minor.wav")} loop volume={bedVolume(true)} />
      {script.map((line, i) => (
        <Sequence key={line.id} from={voiceAt(line.id)} durationInFrames={tl.voice(line.id) + 10} layout="none">
          <Audio src={staticFile(`vertical/birthday/vo-${i + 1}.wav`)} volume={0.85} />
        </Sequence>
      ))}
      {Object.entries(SEG_OF).map(([line, s]) => (
        <Sequence key={s} from={segAt(line)} durationInFrames={segFrames(s)} layout="none">
          <Audio src={staticFile(`vertical/birthday/seg-${s}.wav`)} volume={0.9} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

/** Grid cover, inside the 3:4 crop (y 240–1680). */
export const BirthdayCover = () => (
  <AbsoluteFill style={{ fontFamily: sans, color: N.text, background: `linear-gradient(175deg, ${N.bg2} 0%, ${N.bg} 60%, #07051a 100%)` }}>
    <AbsoluteFill style={{ background: `radial-gradient(900px 900px at 30% 30%, ${N.pink}33, transparent 70%), radial-gradient(900px 900px at 70% 75%, ${N.cyan}26, transparent 70%)` }} />
    <div style={{ position: "absolute", left: 80, right: 80, top: 320, display: "flex", flexDirection: "column", alignItems: "center", gap: 32 }}>
      <div style={{ padding: "12px 32px", borderRadius: 999, fontSize: 36, fontWeight: 700, letterSpacing: 3, color: N.ink, backgroundColor: N.cyan }}>MEDIUM · IMPROVISE</div>
      <div style={{ fontFamily: serif, fontSize: 128, fontWeight: 600, lineHeight: 1.02, textAlign: "center" }}>Happy Birthday… {hl("with a solo")}</div>
    </div>
    <Keys top={900} lit={{ 67: [N.pink, 1], 69: [N.pink, 1], 72: [N.pink, 1], 71: [N.pink, 1], 74: [N.cyan, 1], 76: [N.cyan, 1], 79: [N.cyan, 1] }} dim={MAJOR} />
    <div style={{ position: "absolute", left: 80, right: 80, top: 1360, display: "flex", justifyContent: "center", gap: 48, fontSize: 36, fontWeight: 600, color: N.muted }}>
      <span><span style={{ color: N.pink }}>●</span> the tune</span><span><span style={{ color: N.cyan }}>●</span> your riff</span>
    </div>
    <div style={{ position: "absolute", left: 80, right: 80, top: 1464, display: "flex", justifyContent: "center", alignItems: "center", gap: 24 }}>
      <Mark height={80} /><span style={{ fontSize: 44, fontWeight: 600, color: N.muted }}>Major & minor, one song</span>
    </div>
  </AbsoluteFill>
);
