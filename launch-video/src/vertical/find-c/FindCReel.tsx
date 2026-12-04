import { Audio } from "@remotion/media";
import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, interpolate, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import { LINEAR, Mark, sans } from "../../theme";
import { BEAT, ducked, fade, Hit, segmentsOf, struck, timeline } from "../kit";
import A from "./arrangement.json";
import script from "./script.json";
import timing from "./timing.json";

// Find it fast #1: find C on any piano. A super-beginner reel in the notebook-doodle style: cream ruled paper, marker
// ink, hand-drawn circles. Reach rules (CLAUDE.md): the quiz question is on screen from frame 0 and spoken in the first
// 5 s, the trick lands by about 12 s, "Save this" while the payoff plays, and it ends on "Here's why it works".
// Grid: gutters 80, header 150–250, title 290–560, stage 600–1300, captions 1370–1500.

const N = { paper: "#FBF6E9", rule: "#D3E2F4", margin: "#F3A6A6", ink: "#1E2A4A", pink: "#FF4F93", blue: "#2F7BFF", yellow: "#FFE45C", green: "#1FA971", white: "#FFFFFF" };
const SEGS = segmentsOf(A);
const tl = timeline(script, timing, { hook: 8, rule: 10, every: SEGS.flex.frames, bonus: 24, why: 40 });
export const FIND_C_FRAMES = tl.total;
const segAt = (id: string) => tl.start(id) + tl.voice(id) + 4;
const CHAPTERS: [string, string[]][] = [["Quiz", ["hook"]], ["Groups", ["groups"]], ["Find C", ["rule", "every"]], ["Bonus", ["bonus"]], ["Why", ["why"]]];

// ---- the keyboard: F2 to E5, 21 white keys ---------------------------------------------------------------------------------
const isBlack = (m: number) => [1, 3, 6, 8, 10].includes(m % 12);
const RANGE = Array.from({ length: 36 }, (_, i) => 41 + i);
const WHITES = RANGE.filter((m) => !isBlack(m)), BLACKS = RANGE.filter(isBlack);
const KX = 80, KY = 760, KW = 920, KH = 420, W = KW / WHITES.length, BW = W * 0.62, BH = KH * 0.6;
const cx = (m: number) => KX + (isBlack(m) ? WHITES.indexOf(m - 1) * W + W : WHITES.indexOf(m) * W + W / 2);
const CS = [48, 60, 72], FS = [41, 53, 65];
const TWOS = [[49, 51], [61, 63], [73, 75]], THREES = [[42, 44, 46], [54, 56, 58], [66, 68, 70]];
const QUIZ: [number, string][] = [[57, "1"], [60, "2"], [65, "3"]];

/** A loop drawn by hand: a wobbly ellipse that draws itself as `p` goes from 0 to 1. */
const Scribble = ({ x, y, rx, ry, p, color, seed = 1, width = 7 }: { x: number; y: number; rx: number; ry: number; p: number; color: string; seed?: number; width?: number }) => {
  const pts = Array.from({ length: 61 }, (_, k) => {
    const t = k / 60, a = -Math.PI * 0.6 + t * Math.PI * 2.16, j = 1 + 0.05 * Math.sin(t * 11 + seed) + 0.03 * t;
    return `${(x + Math.cos(a) * rx * j).toFixed(1)},${(y + Math.sin(a) * ry * j).toFixed(1)}`;
  });
  return <path d={`M${pts.join(" L")}`} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - Math.max(0, Math.min(1, p))} />;
};
const draw = (f: number, at: number, frames = 14) => interpolate(f, [at, at + frames], [0, 1], LINEAR);
const groupLoop = (keys: number[], p: number, color: string, seed: number) => {
  const x = (cx(keys[0]) + cx(keys[keys.length - 1])) / 2, rx = (cx(keys[keys.length - 1]) - cx(keys[0])) / 2 + BW * 1.3;
  return <Scribble key={keys[0]} x={x} y={KY + BH / 2} rx={rx} ry={BH / 2 + 20} p={p} color={color} seed={seed} />;
};

const Keyboard = ({ lit = {}, rings = [], over }: { lit?: Record<number, string>; rings?: [number, number][]; over?: ReactNode }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
    <rect x={KX - 10} y={KY - 10} width={KW + 20} height={KH + 20} rx={18} fill={N.ink} />
    {WHITES.map((m) => (
      <g key={m}>
        <rect x={cx(m) - W / 2 + 2.5} y={KY} width={W - 5} height={KH} rx={8} fill={lit[m] ?? N.white} />
        {[N.pink, N.blue, N.green].includes(lit[m]) && <text x={cx(m)} y={KY + KH - 22} textAnchor="middle" fontFamily={sans} fontSize={30} fontWeight={800} fill={N.white}>{["C", "", "D", "", "E", "F", "", "G", "", "A", "", "B"][m % 12]}</text>}
      </g>
    ))}
    {BLACKS.map((m) => <rect key={m} x={cx(m) - BW / 2} y={KY} width={BW} height={BH} rx={6} fill={lit[m] ?? N.ink} stroke={N.ink} strokeWidth={3} />)}
    {rings.map(([m, age], k) => <circle key={k} cx={cx(m)} cy={KY - 50} r={10 + age * 2.2} fill="none" stroke={N.pink} strokeWidth={6} opacity={Math.max(0, 1 - age / 14)} />)}
    {over}
  </svg>
);

// ---- notebook chrome ------------------------------------------------------------------------------------------------------
const Paper = () => (
  <AbsoluteFill style={{ backgroundColor: N.paper }}>
    {Array.from({ length: 28 }, (_, k) => <div key={k} style={{ position: "absolute", left: 0, right: 0, top: 112 + k * 64, height: 2, backgroundColor: N.rule }} />)}
    <div style={{ position: "absolute", top: 0, bottom: 0, left: 56, width: 3, backgroundColor: N.margin }} />
  </AbsoluteFill>
);
const marker = (t: ReactNode, color = N.yellow) => <span style={{ background: `linear-gradient(176deg, transparent 18%, ${color} 18%, ${color} 86%, transparent 86%)`, padding: "0 12px", borderRadius: 6 }}>{t}</span>;
const Note = ({ f, at, children, color = N.yellow, tilt = -3, style }: { f: number; at: number; children: ReactNode; color?: string; tilt?: number; style?: CSSProperties }) => {
  const s = spring({ frame: f - at, fps: 30, config: { damping: 10, stiffness: 150 } });
  return f < at ? null : <div style={{ backgroundColor: color, color: color === N.yellow || color === N.white ? N.ink : N.white, padding: "16px 36px", fontSize: 60, fontWeight: 800, rotate: `${tilt}deg`, scale: String(s), boxShadow: "0 10px 18px rgba(30,42,74,0.22)", borderRadius: 6, ...style }}>{children}</div>;
};
const below = (node: ReactNode) => <div style={{ position: "absolute", left: 0, right: 0, top: 1212, display: "flex", justifyContent: "center", gap: 24 }}>{node}</div>;

const TITLES: Record<string, ReactNode> = {
  hook: <>Find {marker("C")} in 1 second</>, groups: <>Twos and {marker("threes", "#BFD6FF")}</>, rule: <>Left of the {marker("two", "#FFC2DA")}</>,
  every: <>Every {marker("C")}</>, bonus: <>Bonus: {marker("F", "#BFD6FF")}</>, why: <>Here’s {marker("why")}<br />it works</>,
};

/** Reel 24: Find it fast #1, find C on any piano. 9:16, about 30 s. */
export const FindCReel = () => {
  const frame = useCurrentFrame();
  const { id, f, len } = tl.at(frame);
  const cue = (k: number) => tl.cue(id, k);
  const chapter = CHAPTERS.findIndex(([, ids]) => ids.includes(id));
  const segF = id === "every" ? frame - segAt("every") : -1;
  const live = segF >= 0 && segF < SEGS.flex.len * BEAT;

  let lit: Record<number, string> = {}, rings: [number, number][] = [], over: ReactNode = null, extra: ReactNode = null;
  if (id === "hook") {
    over = QUIZ.map(([m, n], k) => (
      <g key={m}>
        <Scribble x={cx(m)} y={KY - 64} rx={34} ry={32} p={draw(f, 4 + k * 6)} color={N.ink} seed={k} width={5} />
        <text x={cx(m)} y={KY - 50} textAnchor="middle" fontFamily={sans} fontSize={44} fontWeight={800} fill={N.ink} opacity={draw(f, 4 + k * 6, 6)}>{n}</text>
        <path d={`M${cx(m)},${KY - 26} L${cx(m)},${KY + KH - 70}`} stroke={N.ink} strokeWidth={4} strokeDasharray="6 10" opacity={draw(f, 10 + k * 6, 6) * 0.7} />
      </g>
    ));
    lit = Object.fromEntries(QUIZ.map(([m]) => [m, "#FFF2A8"]));
    extra = below(<Note f={f} at={cue(1)} color={N.pink} tilt={2}>Comment 1, 2 or 3</Note>);
  } else if (id === "groups") {
    over = <>{TWOS.map((g, k) => groupLoop(g, draw(f, cue(1) + k * 6), N.pink, k))}{THREES.map((g, k) => groupLoop(g, draw(f, cue(1) + 20 + k * 6), N.blue, k + 3))}</>;
    extra = below(f >= cue(1) && <><Note f={f} at={cue(1)} color={N.pink} tilt={-3}>2</Note><Note f={f} at={cue(1) + 20} color={N.blue} tilt={3}>3</Note></>);
  } else if (id === "rule") {
    lit = f >= cue(0) + 30 ? { 60: N.pink } : {};
    over = (
      <>
        {groupLoop([61, 63], 1, N.pink, 1)}
        <path d={`M${cx(60) - 150},${KY + KH + 90} Q${cx(60) - 120},${KY + KH + 10} ${cx(60) - 8},${KY + KH - 70}`} fill="none" stroke={N.ink} strokeWidth={6} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw(f, cue(0) + 14, 14)} />
        <path d={`M${cx(60) - 40},${KY + KH - 78} L${cx(60) - 6},${KY + KH - 70} L${cx(60) - 22},${KY + KH - 40}`} fill="none" stroke={N.ink} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" opacity={draw(f, cue(0) + 26, 4)} />
        {f >= cue(1) && <><Scribble x={cx(60)} y={KY - 64} rx={34} ry={32} p={draw(f, cue(1), 10)} color={N.green} width={7} /><text x={cx(60)} y={KY - 50} textAnchor="middle" fontFamily={sans} fontSize={44} fontWeight={800} fill={N.green}>2</text></>}
      </>
    );
    extra = below(f >= cue(1) && <Note f={f} at={cue(1)} color={N.green} tilt={-2}>Answer: 2 ✓</Note>);
  } else if (id === "every") {
    const s = live ? struck(SEGS.flex, segF / BEAT) : { held: segF >= 0 ? [...CS] : [], rings: [] };
    lit = Object.fromEntries(s.held.map((m) => [m, N.pink]));
    rings = s.rings;
    over = TWOS.map((g, k) => <g key={k} opacity={0.5}>{groupLoop(g, 1, N.pink, k)}</g>);
    extra = below(segF >= 2 * BEAT && <Note f={segF} at={2 * BEAT} color={N.yellow} tilt={3}>Save this</Note>);
  } else if (id === "bonus") {
    lit = Object.fromEntries(FS.filter((_, k) => f >= cue(0) + 34 + k * 12).map((m) => [m, N.blue]));
    over = THREES.map((g, k) => groupLoop(g, draw(f, cue(0) + 10 + k * 4), N.blue, k + 3));
  } else if (id === "why") {
    const bracket = f >= cue(1) && f < cue(2), all = f >= cue(2);
    if (bracket) {
      const x1 = cx(60) - W / 2, x2 = cx(71) + W / 2, y = KY - 40;
      over = (
        <>
          <path d={`M${x1},${y + 20} L${x1},${y} L${x2},${y} L${x2},${y + 20}`} fill="none" stroke={N.ink} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw(f, cue(1), 16)} />
          <text x={(x1 + x2) / 2} y={y - 22} textAnchor="middle" fontFamily={sans} fontSize={40} fontWeight={800} fill={N.ink} opacity={draw(f, cue(1) + 10, 6)}>12 keys, then it repeats</text>
        </>
      );
      lit = Object.fromEntries([...RANGE.filter((m) => m >= 60 && m <= 71)].map((m) => [m, isBlack(m) ? "#3a4a78" : "#FFF2A8"]));
    }
    if (all) lit = Object.fromEntries([...CS.map((m) => [m, N.pink]), ...FS.map((m) => [m, N.blue])]);
    extra = below(f >= cue(2) + 70 && <Note f={f} at={cue(2) + 70} color={N.ink} tilt={2} style={{ fontSize: 44, display: "flex", alignItems: "center", gap: 20 }}><Mark height={56} />Follow @fret.key · Find it fast #2</Note>);
  }
  const pulse = live ? Math.exp(-((segF % BEAT) / BEAT) * 5) : 0;
  const caption = script[tl.index(id)].show;

  return (
    <AbsoluteFill style={{ fontFamily: sans, color: N.ink }}>
      <Paper />

      <AbsoluteFill style={{ opacity: fade(f, len, 6, 4), scale: String(1 + 0.008 * pulse) }}>
        <Keyboard lit={lit} rings={rings} over={over} />
        {extra}
      </AbsoluteFill>

      {/* header, y 150–250: a tape label, "Easy" circled in marker, and chapter checkboxes */}
      <div style={{ position: "absolute", left: 80, right: 80, top: 146, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
          <div style={{ backgroundColor: "rgba(255,79,147,0.85)", color: N.white, padding: "8px 22px", fontSize: 28, fontWeight: 800, letterSpacing: 1, rotate: "-2deg" }}>FIND IT FAST #1</div>
          <div style={{ position: "relative", fontSize: 28, fontWeight: 800, color: N.green, padding: "4px 14px" }}>
            EASY
            <svg width={130} height={70} style={{ position: "absolute", left: -10, top: -12, overflow: "visible" }}><Scribble x={55} y={26} rx={60} ry={26} p={1} color={N.green} width={4} seed={2} /></svg>
          </div>
        </div>
        {id !== "why" && <div style={{ fontSize: 28, fontWeight: 800 }}>Why it works ↓ at the end</div>}
      </div>
      <div style={{ position: "absolute", left: 80, right: 80, top: 214, display: "flex", gap: 16 }}>
        {CHAPTERS.map(([name], k) => (
          <div key={name} style={{ flex: 1, display: "flex", alignItems: "center", gap: 10, fontSize: 24, fontWeight: 800, opacity: k <= chapter ? 1 : 0.45 }}>
            <div style={{ width: 28, height: 28, border: `3px solid ${N.ink}`, borderRadius: 5, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 26, color: N.green, backgroundColor: k === chapter ? N.yellow : "transparent" }}>{k < chapter ? "✓" : ""}</div>
            {name}
          </div>
        ))}
      </div>

      {/* title, y 290–560 */}
      <div style={{ position: "absolute", left: 80, right: 80, top: 300, height: 260, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", fontSize: 104, fontWeight: 800, lineHeight: 1.15, letterSpacing: -2, opacity: fade(f, len, 6, 4), rotate: "-1deg" }}>
        <div>{TITLES[id]}</div>
      </div>

      {/* captions, y 1370–1500: a scrap of paper held by tape */}
      <div style={{ position: "absolute", left: 80, right: 80, top: 1380, display: "flex", justifyContent: "center", opacity: fade(f, len, 6, 4) }}>
        <div style={{ position: "relative", backgroundColor: N.white, padding: "20px 32px", fontSize: 42, lineHeight: 1.3, fontWeight: 700, textAlign: "center", boxShadow: "0 6px 14px rgba(30,42,74,0.18)", rotate: "0.6deg" }}>
          <div style={{ position: "absolute", left: "50%", top: -16, width: 140, height: 32, marginLeft: -70, backgroundColor: "rgba(255,228,92,0.8)", rotate: "-3deg" }} />
          {caption.split("*").map((p, i) => <span key={i} style={{ color: i % 2 ? N.pink : N.ink }}>{p}</span>)}
        </div>
      </div>

      <Audio src={staticFile("vertical/find-c/bed-main.wav")} loop volume={(v) => ducked(v, tl.total, [[segAt("every"), segAt("every") + SEGS.flex.len * BEAT]], 0.16)} />
      {script.map((line, i) => (
        <Sequence key={line.id} from={tl.start(line.id)} durationInFrames={tl.voice(line.id) + 10} layout="none">
          <Audio src={staticFile(`vertical/find-c/vo-${i + 1}.wav`)} volume={0.85} />
        </Sequence>
      ))}
      <Sequence from={segAt("every")} durationInFrames={SEGS.flex.frames + 30} layout="none">
        <Audio src={staticFile("vertical/find-c/seg-flex.wav")} volume={0.9} />
      </Sequence>
      <Hit at={2} midis={[60]} volume={0.35} />
      <Hit at={tl.start("rule") + tl.cue("rule", 0) + 30} midis={[60]} volume={0.4} />
      <Hit at={tl.start("rule") + tl.cue("rule", 1)} midis={[60, 64, 67]} volume={0.35} />
      {FS.map((m, k) => <Hit key={m} at={tl.start("bonus") + tl.cue("bonus", 0) + 34 + k * 12} midis={[m]} volume={0.38} />)}
      <Hit at={tl.start("why") + tl.cue("why", 2)} midis={[48, 53, 60, 65, 72]} volume={0.35} />
    </AbsoluteFill>
  );
};

/** Grid cover, inside the 3:4 crop (y 240–1680). */
export const FindCCover = () => (
  <AbsoluteFill style={{ fontFamily: sans, color: N.ink }}>
    <Paper />
    <div style={{ position: "absolute", left: 80, right: 80, top: 300, display: "flex", flexDirection: "column", alignItems: "center", gap: 32 }}>
      <div style={{ backgroundColor: "rgba(255,79,147,0.85)", color: N.white, padding: "12px 28px", fontSize: 36, fontWeight: 800, letterSpacing: 1, rotate: "-2deg" }}>FIND IT FAST #1</div>
      <div style={{ fontSize: 124, fontWeight: 800, lineHeight: 1.12, textAlign: "center", letterSpacing: -3, rotate: "-1deg" }}>Find {marker("C")} in<br />1 second</div>
    </div>
    <Keyboard lit={Object.fromEntries(CS.map((m) => [m, N.pink]))} over={TWOS.map((g, k) => groupLoop(g, 1, N.pink, k))} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 1400, display: "flex", justifyContent: "center", alignItems: "center", gap: 24 }}>
      <Mark height={80} /><span style={{ fontSize: 48, fontWeight: 800 }}>Works on every piano</span>
    </div>
  </AbsoluteFill>
);
