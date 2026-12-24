import { Audio } from "@remotion/media";
import type { ReactNode } from "react";
import { AbsoluteFill, Easing, interpolate, random, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import { LINEAR, Mark, sans, serif } from "../../theme";
import { EdCaption, EdHeader } from "../editorial";
import script from "./script.json";
import timing from "./timing.json";

// Film 66, The Guitar in the Corner: a 2:18 Christmas story film for the launch (owner's brief, December 2026). A guitar
// has stood in the corner for three years; its player knows four chords but not why they work. On Christmas Eve a gift
// opens a guitar neck and a piano, lit as one, and four real lessons follow through the night: only 12 notes (fret 12 is
// the open string an octave up), a chord skips one (C E G), C F and G hold every note of the scale, and F to F minor (A
// drops to A flat). On Christmas morning they play Silent Night (public domain) with the F minor ending. Value first: no
// prices, no plans; the close is "be first to play at launch".
// Experimental (REEL-VIRAL §7e), minimal: world, one room in one take, time passing only in the window and on the clock;
// material, light (each lesson sends a thread of light into the guitar, which lights one more string); transition, the
// lesson panel folds into a point of light that flies to the guitar.
// Rendered at 60 fps; timing is in 30 fps units (t = frame / 2). 90 bpm, a beat is 20 units.
// OWNER REVIEW: guitar chord shapes (positions only); the wording of the story; "every Christmas movie ending".

const B = 20;
const STARTS = [0, 9, 22, 37, 60, 83, 103, 123, 189].map((b) => b * B);
const [HOOK, PROBLEM, GIFT, L1, L2, L3, L4, MORNING, CLOSE] = STARTS;
const END = 207 * B;
export const FILM1_FRAMES = END * 2;
const LEAD = 6;
const sec = (i: number) => Math.ceil(timing[i].seconds * 30);
const on = (i: number, p: number) => STARTS[i] + LEAD + Math.round(timing[i].onsets[p] * 30);
const GOLD = "#F6C35B", NIGHT = "#090B16", IVORY = "#F3EEE2";
const LESSONS = [L1, L2, L3, L4];

// keyboard C4 to B5 and a flat neck (frets 0 to 12, strings low E at the bottom)
const KLO = 60, KHI = 83, KX = 120, KW = 840, KY = 900, KH = 170;
const isBlack = (m: number) => [1, 3, 6, 8, 10].includes(m % 12);
const WHITES = Array.from({ length: KHI - KLO + 1 }, (_, i) => KLO + i).filter((m) => !isBlack(m));
const WW = KW / WHITES.length, BW = WW * 0.58;
const kx = (m: number) => (isBlack(m) ? KX + WHITES.indexOf(m - 1) * WW + WW - BW / 2 : KX + WHITES.indexOf(m) * WW);
const kmid = (m: number) => kx(m) + (isBlack(m) ? BW : WW) / 2;
const NX0 = 170, NFW = 62, NY0 = 660, NSG = 34; // nut x, fret width, top string y, string gap
const fx = (n: number) => (n === 0 ? NX0 - 26 : NX0 + (n - 0.5) * NFW);
const sy = (s: number) => NY0 + (5 - s) * NSG; // s 0 = low E (bottom) … 5 = high E (top)
const NOTE = ["C", "C♯", "D", "E♭", "E", "F", "F♯", "G", "A♭", "A", "B♭", "B"];

type Dot = { s: number; n: number; role: "root" | "tone" | "scale"; label?: string };
type Lit = { m: number; role: "root" | "tone" | "scale"; label?: string };
const roleFill = { root: GOLD, tone: IVORY, scale: "#6F6A5E" };

const Canvas = ({ dots, keys, show }: { dots: Dot[]; keys: Lit[]; show: number }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: show }}>
    <defs><filter id="cglow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={6} /></filter></defs>
    <rect x={80} y={600} width={920} height={680} rx={32} fill="rgba(12,13,24,0.86)" stroke="rgba(246,195,91,0.35)" strokeWidth={2} />
    {/* neck */}
    <rect x={NX0} y={sy(5) - 18} width={NFW * 12} height={NSG * 5 + 36} rx={6} fill="#2A1C12" />
    {Array.from({ length: 13 }, (_, n) => <rect key={n} x={NX0 + n * NFW - (n ? 1.5 : 5)} y={sy(5) - 18} width={n ? 3 : 10} height={NSG * 5 + 36} fill={n ? "#A79F8E" : IVORY} />)}
    {[3, 5, 7, 9].map((n) => <circle key={n} cx={fx(n)} cy={(sy(2) + sy(3)) / 2} r={7} fill="#5C4A36" />)}
    {[0, 1, 2, 3, 4, 5].map((s) => <line key={s} x1={NX0 - 40} x2={NX0 + NFW * 12} y1={sy(s)} y2={sy(s)} stroke="#D9D2C2" strokeWidth={1.5 + (5 - s) * 0.45} />)}
    <text x={NX0 + NFW * 12 - 10} y={sy(0) + 50} textAnchor="end" fontFamily="JetBrains Mono" fontSize={20} fill="rgba(239,233,221,0.5)">fret 12</text>
    {dots.map((d, i) => <g key={i}><circle cx={fx(d.n)} cy={sy(d.s)} r={17} fill={roleFill[d.role]} style={{ filter: d.role === "root" ? `drop-shadow(0 0 10px ${GOLD})` : undefined }} />{d.label && <text x={fx(d.n)} y={sy(d.s) + 7} textAnchor="middle" fontFamily={sans} fontWeight={900} fontSize={18} fill={NIGHT}>{d.label}</text>}</g>)}
    {/* keyboard */}
    <rect x={KX - 10} y={KY - 12} width={KW + 20} height={KH + 22} rx={12} fill="#050408" />
    {Array.from({ length: KHI - KLO + 1 }, (_, i) => KLO + i).sort((a, b) => Number(isBlack(a)) - Number(isBlack(b))).map((m) => {
      const black = isBlack(m), x = kx(m), k = keys.find((q) => q.m === m);
      return <rect key={m} x={black ? x : x + 2} y={KY} width={black ? BW : WW - 4} height={black ? KH * 0.6 : KH} rx={black ? 4 : 7} fill={k ? roleFill[k.role] : black ? "#16141C" : "#E9E2D3"} stroke="#050408" strokeWidth={2} style={{ filter: k?.role === "root" ? `drop-shadow(0 0 12px ${GOLD})` : undefined }} />;
    })}
    {keys.filter((k) => k.label).map((k) => <text key={`l${k.m}`} x={kmid(k.m)} y={KY + (isBlack(k.m) ? KH * 0.6 - 12 : KH - 18)} textAnchor="middle" fontFamily={sans} fontWeight={900} fontSize={isBlack(k.m) ? 16 : 22} fill={isBlack(k.m) && k.role === "scale" ? IVORY : NIGHT}>{k.label}</text>)}
  </svg>
);

/** The room: a window with the sky of the hour, a tree, a clock, and the guitar in the corner with `strings` lit. */
const Room = ({ t, dawn, treeLit, strings, glow, clock = 1 }: { t: number; dawn: number; treeLit: number; strings: number; glow: number; clock?: number }) => {
  const sky = (a: string, b: string) => `linear-gradient(180deg, ${a}, ${b})`;
  const night = sky("#070A1C", "#18224A"), morn = sky("#F6B98A", "#FCE7C2");
  const hour = interpolate(t, [HOOK, PROBLEM, L1, L2, L3, L4, MORNING, CLOSE], [23.5, 23.7, 0.4, 1.6, 2.9, 4.2, 7.4, 7.6], LINEAR);
  const hh = (hour % 12) / 12, mm = hour % 1;
  return (
    <>
      <AbsoluteFill style={{ background: `linear-gradient(180deg, ${dawn > 0.5 ? "#3A2A22" : "#141626"}, ${dawn > 0.5 ? "#2A1E19" : "#0B0C16"})` }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, #3A2A22, #2A1E19)", opacity: dawn }} />
      {/* window */}
      <div style={{ position: "absolute", left: 150, top: 640, width: 380, height: 380, borderRadius: 12, overflow: "hidden", border: "14px solid #2A2230" }}>
        <AbsoluteFill style={{ background: night }} />
        <AbsoluteFill style={{ background: morn, opacity: dawn }} />
        <div style={{ position: "absolute", left: 230, top: 60 + 260 * (1 - dawn), width: 70, height: 70, borderRadius: "50%", background: dawn > 0.5 ? "#FFF3D0" : "#F4EEDC", boxShadow: `0 0 50px ${dawn > 0.5 ? "#FFD98A" : "rgba(244,238,220,0.5)"}` }} />
        <svg width={380} height={380} style={{ position: "absolute", inset: 0 }}>{Array.from({ length: 30 }, (_, i) => <circle key={i} cx={(random(`wx${i}`) * 380 + 14 * Math.sin(t / 30 + i)) % 380} cy={(random(`wy${i}`) * 380 + t * 0.9) % 380} r={2.4} fill="#fff" opacity={0.8} />)}</svg>
        <div style={{ position: "absolute", left: 183, top: 0, width: 14, height: 380, backgroundColor: "#2A2230" }} />
        <div style={{ position: "absolute", left: 0, top: 183, width: 380, height: 14, backgroundColor: "#2A2230" }} />
      </div>
      {/* clock */}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <g opacity={clock}>
        <circle cx={760} cy={720} r={54} fill="#1E1A24" stroke="#4A4250" strokeWidth={6} />
        <line x1={760} y1={720} x2={760 + 28 * Math.sin(hh * 2 * Math.PI)} y2={720 - 28 * Math.cos(hh * 2 * Math.PI)} stroke={IVORY} strokeWidth={6} strokeLinecap="round" />
        <line x1={760} y1={720} x2={760 + 42 * Math.sin(mm * 2 * Math.PI)} y2={720 - 42 * Math.cos(mm * 2 * Math.PI)} stroke={IVORY} strokeWidth={3} strokeLinecap="round" />
        </g>
        {/* the tree */}
        {[0, 1, 2].map((k) => <path key={k} d={`M ${250 - 150 + k * 32} ${1290 - k * 120} L 250 ${1120 - k * 120} L ${250 + 150 - k * 32} ${1290 - k * 120} Z`} fill="#1F3B2E" />)}
        <rect x={238} y={1290} width={24} height={30} fill="#3A2A1C" />
        {Array.from({ length: 16 }, (_, i) => <circle key={i} cx={250 + (random(`tx${i}`) - 0.5) * (220 - (i % 3) * 50)} cy={1270 - (i % 3) * 120 - random(`ty${i}`) * 60} r={7} fill={["#F6C35B", "#E63946", "#F3EEE2"][i % 3]} opacity={0.2 + 0.8 * treeLit * (0.6 + 0.4 * Math.sin(t / 5 + i * 1.7))} style={{ filter: treeLit > 0.3 ? `drop-shadow(0 0 8px ${["#F6C35B", "#E63946", "#F3EEE2"][i % 3]})` : undefined }} />)}
        <path d="M 250 990 l 10 22 24 2 -18 16 6 24 -22 -13 -22 13 6 -24 -18 -16 24 -2 z" fill={treeLit > 0.3 ? GOLD : "#4A4250"} style={{ filter: treeLit > 0.3 ? `drop-shadow(0 0 16px ${GOLD})` : undefined }} />
        {/* floor */}
        <rect x={0} y={1320} width={1080} height={600} fill="#120F14" />
        {/* the guitar in the corner, leaning */}
        <g transform="translate(880 1060) rotate(12)">
          {glow > 0 && <ellipse cx={0} cy={110} rx={130 + 30 * glow} ry={190 + 30 * glow} fill={GOLD} opacity={0.12 * glow} style={{ filter: "blur(20px)" }} />}
          <path d="M 0 20 C -80 20 -96 90 -64 130 C -44 156 -46 180 -74 214 C -110 262 -70 320 0 320 C 70 320 110 262 74 214 C 46 180 44 156 64 130 C 96 90 80 20 0 20 Z" fill="#7A4B26" stroke="#2A1A0E" strokeWidth={5} />
          <circle cx={0} cy={170} r={30} fill="#1A100A" />
          <rect x={-16} y={-250} width={32} height={280} fill="#3A2414" />
          <rect x={-22} y={-310} width={44} height={64} rx={8} fill="#2A1A0E" />
          {[0, 1, 2, 3, 4, 5].map((s) => <line key={s} x1={-12 + s * 4.8} y1={-250} x2={-12 + s * 4.8} y2={280} stroke={s < strings ? GOLD : "#B8B0A0"} strokeWidth={s < strings ? 2.5 : 1.2} opacity={s < strings ? 1 : 0.6} style={{ filter: s < strings ? `drop-shadow(0 0 6px ${GOLD})` : undefined }} />)}
          <rect x={-30} y={268} width={60} height={10} fill="#1A100A" />
        </g>
      </svg>
    </>
  );
};

/** Film 66: The Guitar in the Corner. 9:16, 60 fps, 2:18. */
export const Film1Film = () => {
  const frame = useCurrentFrame(), t = frame / 2, beat = t / B;
  const scene = STARTS.filter((x) => t >= x).length - 1, start = STARTS[scene], f = t - start, len = (STARTS[scene + 1] ?? END) - start;
  const li = scene >= 3 && scene <= 6 ? scene - 3 : -1, lb = li >= 0 ? beat - STARTS[scene] / B : 0; // lesson index and beat within it
  const ease = (a: number, b: number) => Easing.inOut(Easing.cubic)(interpolate(t, [a, b], [0, 1], LINEAR));

  // the camera: close on the guitar, out to the room, in on the gift, back, and to the guitar for the morning
  const cams: [number, number, number, number][] = [ // [time, zoom, focus x, focus y]
    [HOOK, 1.9, 880, 1110], [PROBLEM - 10, 1.9, 880, 1110], [PROBLEM + 50, 1, 540, 980], [GIFT, 1, 540, 980], [GIFT + 40, 1.7, 320, 1260], [L1 - 10, 1.7, 320, 1260], [L1 + 20, 1, 540, 980],
    [MORNING, 1, 540, 980], [MORNING + 120, 1.25, 600, 1080], [CLOSE - 20, 1.25, 600, 1080], [CLOSE + 30, 1.6, 880, 1060], [END, 1.6, 880, 1060],
  ];
  const ci = Math.max(0, cams.filter(([x]) => x <= t).length - 1), c0 = cams[ci], c1 = cams[Math.min(cams.length - 1, ci + 1)];
  const cu = c1[0] > c0[0] ? Easing.inOut(Easing.cubic)(Math.min(1, (t - c0[0]) / (c1[0] - c0[0]))) : 0;
  const zoom = c0[1] + (c1[1] - c0[1]) * cu, fxc = c0[2] + (c1[2] - c0[2]) * cu, fyc = c0[3] + (c1[3] - c0[3]) * cu;
  const sway = 4 * Math.sin(t / 50);

  // the lesson panel: unfolds 10 units into each lesson, folds into a light 2.5 beats before the next scene
  const lessonEnd = li >= 0 ? STARTS[scene + 1] : 0;
  const unfold = li >= 0 ? ease(STARTS[scene] + 2, STARTS[scene] + 16) * (1 - ease(lessonEnd - 50, lessonEnd - 34)) : 0;
  const flyU = li >= 0 ? interpolate(t, [lessonEnd - 40, lessonEnd - 14], [0, 1], LINEAR) : -1;
  const done = [L2, L3, L4, MORNING].filter((x) => t >= x - 14).length; // lessons finished (the light lands 14 units before the next scene)
  const strings = t >= MORNING ? 6 : Math.min(6, Math.round(done * 1.5));
  const dawn = ease(MORNING - 10, MORNING + 90);
  const treeLit = ease(MORNING + 30, MORNING + 80);

  // what the lesson shows
  let dots: Dot[] = [], keys: Lit[] = [];
  let extra: ReactNode = null;
  if (li === 0) {
    const k = Math.floor((lb - 4) * 2); // chromatic run, one key every half beat
    for (let i = 0; i <= Math.min(12, k); i++) keys.push({ m: 60 + i, role: i === 0 || i === 12 ? "root" : "scale", label: i === 12 ? "C" : String(i + 1) });
    const g = Math.floor((lb - 12) * 2);
    for (let i = 0; i <= Math.min(12, g); i++) dots.push({ s: 0, n: i, role: i === 0 || i === 12 ? "root" : "scale", label: i === 0 || i === 12 ? "E" : undefined });
    if (lb >= 18.5) extra = <div style={{ position: "absolute", left: 0, right: 0, top: 1110, textAlign: "center", fontSize: 40, fontWeight: 900, color: GOLD }}>fret 12 = open E, one octave up</div>;
    else if (k >= 0) extra = <div style={{ position: "absolute", left: 0, right: 0, top: 1110, textAlign: "center", fontSize: 40, fontWeight: 900, color: IVORY }}>{Math.min(12, k + 1)} {k >= 12 ? "→ 1 again" : ""}</div>;
  } else if (li === 1) {
    const step = lb >= 9 ? 9 : lb >= 7 ? 3 : lb >= 5.5 ? 2 : lb >= 4 ? 1 : 0;
    if (step >= 1) keys.push({ m: 60, role: "root", label: "C" });
    if (step >= 2) keys.push({ m: 62, role: "scale", label: "skip" }, { m: 64, role: "tone", label: "E" });
    if (step >= 3) keys.push({ m: 65, role: "scale", label: "skip" }, { m: 67, role: "tone", label: "G" });
    if (step >= 9) keys = keys.filter((k) => k.label !== "skip");
    if (lb >= 13) dots = [{ s: 4, n: 3, role: "root", label: "C" }, { s: 3, n: 2, role: "tone", label: "E" }, { s: 2, n: 0, role: "tone", label: "G" }, { s: 1, n: 1, role: "root", label: "C" }, { s: 5, n: 0, role: "tone", label: "E" }];
    if (lb >= 13) extra = <div style={{ position: "absolute", left: 0, right: 0, top: 1110, textAlign: "center", fontSize: 40, fontWeight: 900, color: IVORY }}>C chord = <span style={{ color: GOLD }}>C</span> E G</div>;
  } else if (li === 2) {
    const which = lb >= 13 ? 3 : lb >= 10 ? 2 : lb >= 7 ? 1 : lb >= 4 ? 0 : -1;
    const CH = [[60, 64, 67], [65, 69, 72], [67, 71, 74], [60, 64, 67]];
    const SHAPES: Dot[][] = [
      [{ s: 4, n: 3, role: "root" }, { s: 3, n: 2, role: "tone" }, { s: 2, n: 0, role: "tone" }, { s: 1, n: 1, role: "root" }, { s: 5, n: 0, role: "tone" }],
      [{ s: 3, n: 3, role: "root" }, { s: 2, n: 2, role: "tone" }, { s: 1, n: 1, role: "tone" }, { s: 5, n: 1, role: "root" }],
      [{ s: 0, n: 3, role: "root" }, { s: 1, n: 2, role: "tone" }, { s: 2, n: 0, role: "tone" }, { s: 3, n: 0, role: "root" }, { s: 4, n: 0, role: "tone" }, { s: 5, n: 3, role: "root" }],
    ];
    if (which >= 0) {
      keys = CH[which].map((m, i) => ({ m, role: i === 0 ? "root" : "tone", label: NOTE[m % 12] }));
      dots = SHAPES[which % 3];
    }
    const seen = new Set<string>();
    CH.slice(0, Math.min(3, which + 1)).forEach((ms) => ms.forEach((m) => seen.add(NOTE[m % 12])));
    extra = (
      <div style={{ position: "absolute", left: 0, right: 0, top: 1100, display: "flex", justifyContent: "center", gap: 14 }}>
        {["C", "D", "E", "F", "G", "A", "B"].map((n) => <div key={n} style={{ width: 70, height: 60, borderRadius: 14, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 34, fontWeight: 900, backgroundColor: seen.has(n) ? GOLD : "transparent", color: seen.has(n) ? NIGHT : "rgba(239,233,221,0.35)", border: `3px solid ${seen.has(n) ? GOLD : "rgba(239,233,221,0.25)"}` }}>{n}</div>)}
      </div>
    );
  } else if (li === 3) {
    const which = lb >= 13 ? 3 : lb >= 9 ? 2 : lb >= 6 ? 1 : lb >= 3 ? 0 : -1;
    const CH = [[60, 64, 67], [65, 69, 72], [65, 68, 72], [60, 64, 67]];
    if (which >= 0) keys = CH[which].map((m, i) => ({ m, role: i === 0 ? "root" : m === 68 ? "root" : "tone", label: NOTE[m % 12] }));
    if (which === 1 || which === 2) dots = [{ s: 3, n: 3, role: "root" }, { s: 2, n: which === 2 ? 1 : 2, role: which === 2 ? "root" : "tone", label: which === 2 ? "A♭" : "A" }, { s: 1, n: 1, role: "tone" }, { s: 5, n: 1, role: "root" }];
    const drop = which === 2 ? Math.min(1, (lb - 9) * 2) : 0;
    if (which >= 1) extra = <div style={{ position: "absolute", left: 0, right: 0, top: 1110, textAlign: "center", fontSize: 44, fontWeight: 900, color: which === 2 ? GOLD : IVORY }}>{which === 2 ? <>F minor: A <span style={{ display: "inline-block", translate: `0 ${drop * 10}px` }}>↓</span> A♭</> : which === 1 ? "F" : "home: C"}</div>;
  }
  const steps = li >= 0 && (
    <div style={{ position: "absolute", left: 0, right: 0, top: 1210, display: "flex", justifyContent: "center", gap: 12, opacity: unfold }}>
      {["Understand", "Listen", "Learn", "Practice"].map((s, i) => {
        const cur = Math.min(3, Math.floor((lb / ((STARTS[scene + 1] - STARTS[scene]) / B)) * 4.4)) === i;
        return <div key={s} style={{ padding: "6px 16px", borderRadius: 999, fontSize: 24, fontWeight: 800, color: cur ? NIGHT : "rgba(239,233,221,0.55)", backgroundColor: cur ? GOLD : "transparent", border: `2px solid ${cur ? GOLD : "rgba(239,233,221,0.25)"}` }}>{s}</div>;
      })}
    </div>
  );

  // the thread of light: the folded panel flies as a point to the guitar in the corner
  const fly = flyU >= 0 && flyU <= 1 && (() => {
    const u = Easing.inOut(Easing.cubic)(flyU), x = 540 + (880 - 540) * u, y = 940 + (1000 - 940) * u - 260 * Math.sin(u * Math.PI);
    return <div style={{ position: "absolute", left: x - 16, top: y - 16, width: 32, height: 32, borderRadius: "50%", background: "#FFF4D6", boxShadow: `0 0 40px 12px ${GOLD}` }} />;
  })();

  // the morning: chord names float up from the guitar as it plays
  const mb = beat - MORNING / B - 6;
  const BARS = ["C", "C", "C", "C", "G7", "G7", "C", "C", "F", "F", "C", "C", "F", "F", "C", "C", "F", "Fm", "C", "C"];
  const bar = mb >= 0 ? Math.min(19, Math.floor(mb / 3)) : -1, chordNow = bar >= 0 ? BARS[bar] : undefined;

  const T = (a: ReactNode, at: number, size = 100, key?: string) => {
    const s = at < 0 ? 1 : interpolate(t, [at, at + 18], [0, 1], { ...LINEAR, easing: Easing.out(Easing.cubic) });
    return <div key={key} style={{ position: "absolute", left: 80, right: 80, top: 290, height: 270, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", fontFamily: serif, fontSize: size, fontWeight: 600, lineHeight: 1.04, letterSpacing: -1, color: IVORY, opacity: s, filter: `blur(${(1 - s) * 6}px)` }}><div>{a}</div></div>;
  };
  const gold = (x: ReactNode) => <span style={{ color: GOLD }}>{x}</span>;
  const titles: ReactNode[] = [
    t < on(0, 1) ? T(<>Three years<br />{gold("in the corner.")}</>, -1, 112) : T(<>Got one too?<br />{gold("Comment 🎸")}</>, on(0, 1), 104, "ask"),
    t < on(1, 1) ? T(<>Four chords.<br />{gold("No idea why.")}</>, PROBLEM + 30) : T(<>Tomorrow,<br />{gold("the family wants a song.")}</>, on(1, 1), 76, "fam"),
    t < on(2, 1) ? T(<>{gold("Open me")} first.</>, GIFT + 30, 116) : T(<>Guitar and piano,<br />{gold("lit as one.")}</>, on(2, 1), 96, "lit"),
    T(<>{gold("1 ·")} Only 12 notes.</>, L1 + 8, 92),
    T(<>{gold("2 ·")} A chord skips one.</>, L2 + 8, 88),
    T(<>{gold("3 ·")} Three chords,<br />every note.</>, L3 + 8, 88),
    T(<>{gold("4 ·")} The Christmas<br />chord.</>, L4 + 8, 88),
    t < MORNING + 6 * B ? T(<>Christmas {gold("morning.")}</>, MORNING + 20, 108) : chordNow ? T(<span style={{ fontFamily: sans, fontWeight: 900, fontSize: chordNow === "Fm" ? 150 : 130, color: chordNow === "Fm" ? GOLD : IVORY }}>{chordNow}{chordNow === "Fm" ? " ❄" : ""}</span>, -1, 130, "chord") : null,
    null,
  ];

  const S = ({ x, name, volume }: { x: number; name: string; volume: number }) => <Sequence from={Math.max(0, Math.round(x * 2))} durationInFrames={160} layout="none"><Audio src={staticFile(`sfx/${name}.wav`)} volume={volume} /></Sequence>;
  const closeIn = ease(CLOSE + 70, CLOSE + 100);

  return (
    <AbsoluteFill style={{ fontFamily: sans, color: IVORY, overflow: "hidden", backgroundColor: NIGHT }}>
      <AbsoluteFill style={{ scale: String(zoom), transformOrigin: `${fxc}px ${fyc}px`, translate: `${(540 - fxc) * (zoom - 1) / zoom}px ${(980 - fyc) * (zoom - 1) / zoom + sway}px`, filter: `blur(${unfold * 6}px) brightness(${1 - unfold * 0.45})` }}>
        <Room t={t} dawn={dawn} treeLit={treeLit} strings={strings} glow={t >= MORNING ? 0.6 + 0.4 * Math.sin(t / 8) : done * 0.25} clock={interpolate(zoom, [1.2, 1.4], [1, 0], LINEAR)} />
        {/* the gift under the tree */}
        {t < L1 + 20 && (() => {
          const open = t >= on(2, 0) + 60 ? spring({ frame: t - on(2, 0) - 60, fps: 30, config: { damping: 9, stiffness: 120 } }) : 0;
          return (
            <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
              {open > 0 && <path d={`M 290 1270 L ${150 - 80 * open} ${700 - 200 * open} L ${470 + 80 * open} ${700 - 200 * open} Z`} fill={GOLD} opacity={0.18 * open} style={{ filter: "blur(10px)" }} />}
              <rect x={250} y={1250} width={90} height={70} rx={6} fill="#B8282F" />
              <rect x={287} y={1250} width={16} height={70} fill={GOLD} />
              <g transform={`translate(0 ${-50 * open}) rotate(${-25 * open} 250 1250)`}><rect x={244} y={1234} width={102} height={20} rx={5} fill="#D23A41" /><rect x={287} y={1234} width={16} height={20} fill={GOLD} /></g>
              <g transform="rotate(-8 380 1240)"><rect x={350} y={1220} width={96} height={40} rx={6} fill={IVORY} /><text x={398} y={1246} textAnchor="middle" fontFamily={sans} fontWeight={800} fontSize={14} fill={NIGHT}>Open me first</text></g>
            </svg>
          );
        })()}
        {/* the morning family by the tree */}
        {t >= MORNING && [0, 1, 2].map((k) => {
          const s = spring({ frame: t - MORNING - 40 - k * 10, fps: 30, config: { damping: 12, stiffness: 120 } });
          const x = 430 + k * 110, h = [150, 110, 130][k];
          return <svg key={k} width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: s }}><path d={`M ${x - 36} 1320 Q ${x - 40} ${1320 - h} ${x} ${1320 - h - 6} Q ${x + 40} ${1320 - h} ${x + 36} 1320 Z`} fill="#0E0B10" /><circle cx={x} cy={1320 - h - 34} r={26} fill="#0E0B10" /></svg>;
        })}
        {/* music rising from the guitar in the morning */}
        {mb >= 0 && Array.from({ length: 14 }, (_, i) => {
          const a = (t - MORNING - 6 * B - i * 22) % 300;
          if (a < 0) return null;
          return <div key={i} style={{ position: "absolute", left: 880 + 60 * Math.sin(a / 30 + i), top: 1000 - a * 1.6, fontSize: 34, color: GOLD, opacity: Math.max(0, 0.8 - a / 300) }}>{["♪", "♫", "✦"][i % 3]}</div>;
        })}
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 70% at 50% 50%, transparent 55%, rgba(0,0,0,0.65))" }} />

      {li >= 0 && <AbsoluteFill style={{ opacity: unfold, scale: String(0.6 + 0.4 * unfold), transformOrigin: "540px 940px" }}><Canvas dots={dots} keys={keys} show={1} />{extra}</AbsoluteFill>}
      {steps}
      {fly}
      {scene < 8 && titles[scene]}

      {/* the close */}
      {scene === 8 && (
        <AbsoluteFill style={{ opacity: closeIn }}>
          <AbsoluteFill style={{ backgroundColor: NIGHT, opacity: 0.88 }} />
          <div style={{ position: "absolute", left: 80, right: 80, top: 600, display: "flex", flexDirection: "column", alignItems: "center", gap: 32 }}>
            <Sequence from={Math.round((CLOSE + 70) * 2)} layout="none"><div style={{ display: "flex", alignItems: "center", gap: 28 }}><Mark height={130} at={0} /><div style={{ fontFamily: serif, fontSize: 132, fontWeight: 600, letterSpacing: -3 }}>Fret<span style={{ color: GOLD }}>key</span></div></div></Sequence>
            <div style={{ height: 5, borderRadius: 3, backgroundColor: GOLD, width: 560 * ease(CLOSE + 90, CLOSE + 130) }} />
            <div style={{ fontSize: 56, textAlign: "center", lineHeight: 1.2 }}>Music theory,<br />on your instrument.</div>
            <div style={{ display: "flex", gap: 20 }}>{["Guitar", "Piano", "Bass"].map((n, i) => <div key={n} style={{ fontSize: 38, fontWeight: 600, padding: "12px 34px", borderRadius: 60, border: `3px solid ${GOLD}`, color: GOLD, opacity: ease(CLOSE + 110 + i * 8, CLOSE + 124 + i * 8) }}>{n}</div>)}</div>
            <div style={{ fontSize: 40, color: "rgba(239,233,221,0.75)", marginTop: 12, opacity: ease(on(8, 2), on(8, 2) + 14) }}>Be first to play at launch · <span style={{ color: IVORY, fontWeight: 700 }}>@fret.key</span></div>
          </div>
        </AbsoluteFill>
      )}

      <EdHeader tag="A FRETKEY CHRISTMAS FILM" level="Story" note={["the corner", "the corner", "the gift", "lesson 1 of 4", "lesson 2 of 4", "lesson 3 of 4", "lesson 4 of 4", "christmas morning", "merry christmas"][scene]} chapters={["Corner", "Gift", "Lessons", "Morning", "Fretkey"]} chapter={[0, 0, 1, 2, 2, 2, 2, 3, 4][scene]} progress={(f + 1) / len} dark />
      <EdCaption dark text={script[scene].show} f={f} len={len} voice={LEAD + sec(scene)} />

      <Audio src={staticFile("vertical/film1/seg-song.wav")} volume={(v) => 0.62 * Math.min(1, (END * 2 - v) / 90)} />
      <Audio src={staticFile("vertical/bell1/bed.wav")} volume={(v) => (v / 2 < MORNING ? 0.1 : 0)} loop />
      {STARTS.map((x, i) => <Sequence key={i} from={Math.round((x + LEAD) * 2)} layout="none"><Audio src={staticFile(`vertical/film1/vo-${i + 1}.wav`)} volume={0.95} /></Sequence>)}
      <S x={0} name="crackle" volume={0.1} />
      <S x={on(2, 0) + 56} name="ribbon" volume={0.3} />
      <S x={on(2, 0) + 60} name="riser" volume={0.2} />
      <S x={on(2, 0) + 62} name="jingle" volume={0.2} />
      {LESSONS.map((x, i) => <S key={`u${i}`} x={x + 2} name="swish" volume={0.15} />)}
      {[L2, L3, L4, MORNING].map((x) => <S key={`f${x}`} x={x - 40} name="whoosh" volume={0.15} />)}
      {[L2, L3, L4, MORNING].map((x) => <S key={`d${x}`} x={x - 14} name="ding" volume={0.15} />)}
      <S x={MORNING + 40} name="jingle" volume={0.18} />
      <S x={CLOSE + 70} name="impact" volume={0.15} />
    </AbsoluteFill>
  );
};

/** Cover, inside the 3:4 crop (y 240–1680). */
export const Film1Cover = () => (
  <AbsoluteFill style={{ fontFamily: sans, color: IVORY, backgroundColor: NIGHT }}>
    <AbsoluteFill style={{ scale: "1.5", transformOrigin: "880px 1110px", translate: "-170px 80px" }}><Room t={0} dawn={0} treeLit={0} strings={3} glow={0.7} clock={0} /></AbsoluteFill>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 70% at 50% 50%, transparent 45%, rgba(0,0,0,0.75))" }} />
    <div style={{ position: "absolute", left: 80, right: 80, top: 300, display: "flex", flexDirection: "column", alignItems: "center", gap: 24 }}>
      <div style={{ padding: "10px 26px", borderRadius: 999, fontSize: 32, fontWeight: 900, color: NIGHT, backgroundColor: IVORY }}>A FRETKEY CHRISTMAS FILM</div>
      <div style={{ fontFamily: serif, fontSize: 120, fontWeight: 600, lineHeight: 1, letterSpacing: -2, textAlign: "center" }}>The Guitar<br /><span style={{ color: GOLD }}>in the Corner</span></div>
    </div>
  </AbsoluteFill>
);
