import { Audio } from "@remotion/media";
import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, Sequence, staticFile, useCurrentFrame } from "remotion";
import { sans, serif } from "../../theme";
import { BEAT, Hit } from "../kit";
import { FollowCard, Ground, Mono } from "../motion";
import { P, Sticker } from "../pop";
import {
  BACK_OUT, Blur, Burst, Cam, CAM0, Camera, Chars, EXPO_IN, EXPO_IN_OUT, EXPO_OUT, Flash, Fx, Glitch, Neck3D, Odometer, Piano3D, ProCaption, ProHeader, rgb, ring, shake, Shutter, Slam, SpeedLines, tween,
} from "../pro";
import ARR from "../threes/arrangement.json";
import ENV from "../threes/env.json";
import script from "./script.json";
import timing from "./timing.json";

// Reel 41: Pattern #10 remade (groups of three) with the rules in REEL-VIRAL.md. Same music as reel 40, new voice, new
// picture. What changed: the first frame is a finished poster ("This run sounds pro.") with the run already playing; the
// hook says what you get by the end (play it in 30 seconds) and shows a five-step roadmap that morphs into the chapter
// bar; one keyboard sits in the same place for every piano scene, fully inside the gutters; every element sits on the
// 1080×1920 grid (title zone, one stage band, the instrument, one bottom slot); no random shapes; one background
// (yellow) that changes only when the meaning does (navy for "dark", a coral flood for the answer).
// OWNER REVIEW: the guitar view only places the notes on the B string (frets 1 to 17); no fingering is shown or said.

const sec = (i: number) => Math.ceil(timing[i].seconds * 30);
const on = (line: number, part: number, lead = 2) => lead + Math.round(timing[line].onsets[part] * 30);
const SHOW = 0, TEACH = 240, FAST = 375, GUITAR = 495, TWIST = 615, ANSWER = 795, WHY = 870;
export const THREES41_FRAMES = WHY + 8 + sec(6) + 45;
const SCENES = [
  { start: SHOW, bg: P.bg, line: 0, lead: 2, ch: 0 }, { start: TEACH, bg: P.bg, line: 1, lead: 4, ch: 0 }, { start: FAST, bg: P.bg, line: 2, lead: 4, ch: 1 },
  { start: GUITAR, bg: P.bg, line: 3, lead: 4, ch: 2 }, { start: TWIST, bg: P.navy, line: 4, lead: 4, ch: 3 }, { start: ANSWER, bg: P.coral, line: 5, lead: 4, ch: 4 },
  { start: WHY, bg: P.bg, line: 6, lead: 8, ch: 4 },
];
const CHAPTERS = [[SHOW, FAST], [FAST, GUITAR], [GUITAR, TWIST], [TWIST, ANSWER], [ANSWER, 99999]];
const ROADMAP = ["Slow", "Fast", "Guitar", "Dark", "Answer"];
const ENVS = ENV as Record<string, number[]>;
type Note = { at: number; m: number };
const PARTS = ARR.parts as Record<string, { notes: number[][] }>;
const notesOf = (part: string): Note[] => PARTS[part].notes.map(([b, m]) => ({ at: Math.round(b * BEAT), m }));
const RUN: Record<number, Note[]> = { 0: notesOf("show"), 2: notesOf("fast"), 3: notesOf("fast"), 4: notesOf("twist") };
const TEACH_NOTES: Note[] = [0, 1, 2].flatMap((g) => {
  const a = timing[1].onsets[g], b = g < 2 ? timing[1].onsets[g + 1] - 0.3 : timing[1].seconds - 0.1;
  return [0, 1, 2].map((i) => ({ at: 4 + Math.round((a + ((b - a) * i) / 3) * 30), m: [60, 62, 64, 65, 67][g + i] }));
});
const DEGREE: Record<number, string> = { 60: "1", 62: "2", 64: "3", 65: "4", 67: "5" };
const NAME: Record<number, string> = { 57: "A", 59: "B", 60: "C", 62: "D", 64: "E", 65: "F", 67: "G", 69: "A", 71: "B", 72: "C", 74: "D", 76: "E" };

// ---- the grid (CLAUDE.md + REEL-VIRAL.md): gutters 80, content 920, every y on the 8 px scale ----
const GX = 80, CW = 920;
const BAND = { top: 632, h: 136 }; // stage band above the instrument: roadmap, graph, chips
const PIANO = { top: 928, h: 280, from: 57, to: 77 }; // one keyboard, same place in every piano scene
const SLOT = 1256; // one bottom slot in the stage: a sticker or a label, centred
const NECK = { fw: 48, sy: 60, r: 20, frets: 17, top: 760 }; // 70 + 17·48 + 30 = 916 px: fits the 920 content width

const big: CSSProperties = { fontFamily: sans, fontWeight: 900, letterSpacing: -4, lineHeight: 1 };
const italic: CSSProperties = { fontFamily: serif, fontStyle: "italic", fontWeight: 400, letterSpacing: -2 };
const H1 = 112, H2 = 64; // two type sizes in the title zone, never more

/** A dot grid on the 40 px pitch, inside the gutters: structure for the eye, never clutter. */
const DotGrid = ({ c }: { c: string }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
    <defs><pattern id={`dg${c}`} x={GX} y={120} width={40} height={40} patternUnits="userSpaceOnUse"><circle cx={2} cy={2} r={2} fill={c} /></pattern></defs>
    <rect x={GX - 2} y={120} width={CW + 4} height={1440} fill={`url(#dg${c})`} opacity={0.14} />
  </svg>
);

/** A live graph of the run inside the stage band: pitch up, time across, drawn as it plays. */
const RunGraph = ({ notes, t, total, c, ink }: { notes: Note[]; t: number; total: number; c: string; ink: string }) => {
  const lo = Math.min(...notes.map((n) => n.m)), hi = Math.max(...notes.map((n) => n.m));
  const xy = (n: Note) => [GX + 16 + (n.at / total) * (CW - 32), BAND.top + BAND.h - 16 - ((n.m - lo) / (hi - lo)) * (BAND.h - 32)] as const;
  const shown = notes.filter((n) => n.at <= t);
  if (!shown.length) return null;
  const head = xy(shown[shown.length - 1]);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      <line x1={GX} x2={GX + CW} y1={BAND.top + BAND.h} y2={BAND.top + BAND.h} stroke={ink} strokeWidth={3} opacity={0.2} />
      <path d={shown.map((n, i) => `${i ? "L" : "M"}${xy(n)[0]},${xy(n)[1]}`).join(" ")} fill="none" stroke={c} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round" />
      {shown.map((n, i) => (i % 3 === 0 ? <circle key={i} cx={xy(n)[0]} cy={xy(n)[1]} r={7} fill={P.white} stroke={c} strokeWidth={4} /> : null))}
      <circle cx={head[0]} cy={head[1]} r={14 + 6 * ring(t, [shown[shown.length - 1].at], 3)} fill={c} stroke={P.white} strokeWidth={5} />
    </svg>
  );
};

/** A word on a hand-drawn highlighter stroke that wipes in from the left. */
const Marker = ({ f, at, c, children }: { f: number; at: number; c: string; children: ReactNode }) => (
  <span style={{ position: "relative", display: "inline-block" }}>
    <span style={{ position: "absolute", left: "-4%", right: "-4%", bottom: "6%", height: "38%", backgroundColor: c, borderRadius: 8, rotate: "-1.5deg", transformOrigin: "0 50%", scale: `${tween(f, at, at + 10, 0, 1)} 1` }} />
    <span style={{ position: "relative" }}>{children}</span>
  </span>
);

/** Reel 41: Pattern #10 remade. 9:16, about 38 s. */
export const Threes41Reel = () => {
  const frame = useCurrentFrame();
  const si = SCENES.filter((s) => frame >= s.start).length - 1, S = SCENES[si], f = frame - S.start;
  const len = (si + 1 < SCENES.length ? SCENES[si + 1].start : THREES41_FRAMES) - S.start;
  const ch = S.ch, chStart = CHAPTERS[ch][0], chLen = Math.min(CHAPTERS[ch][1], THREES41_FRAMES) - chStart;
  const seg = si === 0 ? "seg-show" : si === 2 || si === 3 ? "seg-fast" : si === 4 ? "seg-twist" : si === 1 ? "bed-c" : "bed-main";
  const env = ENVS[seg], level = env[seg.startsWith("bed") ? f % env.length : Math.min(env.length - 1, Math.max(0, f))] ?? 0;
  const fg = S.bg === P.bg ? P.navy : P.white;
  const H = { pro: on(0, 0), play: on(0, 1), ask: on(0, 2), secret: on(0, 3) }; // hook beats, in frames
  const MORPH = H.ask - 18; // the roadmap flies up into the chapter bar just before the question

  const camAt = (sc: number, t: number): Cam => {
    const pulse = 0.012 * ring(t, [0, 30, 60, 90, 120, 150, 180, 210], 6); // a small push on every downbeat
    if (sc === 0) return { ...CAM0, s: tween(t, 0, 12, 1.1, 1) + pulse };
    if (sc === 1) return { ...CAM0, s: 1 + 0.03 * tween(t, 0, len, 0, 1, EXPO_IN_OUT) };
    if (sc === 2) return { ...CAM0, s: tween(t, 0, 10, 1.16, 1) + 0.016 * ring(t, RUN[2].filter((_, i) => i % 3 === 0).map((n) => n.at), 4), r: -1 };
    if (sc === 4) return { ...CAM0, s: 1 + 0.04 * tween(t, 0, 120, 0, 1, EXPO_IN_OUT) };
    return CAM0;
  };
  const shakes = si === 4 ? [0, on(4, 2, 4)] : si === 5 ? [on(5, 1, 4)] : [];
  const add = (a: Cam, b: Cam): Cam => ({ x: a.x + b.x, y: a.y + b.y, s: a.s + b.s, r: a.r + b.r });

  const scene = (sc: number, t: number): ReactNode => {
    const sbg = SCENES[sc].bg, sfg = sbg === P.bg ? P.navy : P.white;
    const c = add(camAt(sc, t), shake(t, sc === si ? shakes : [], 18)), p = add(camAt(sc, t - 1), shake(t - 1, sc === si ? shakes : [], 18));
    let world: ReactNode = null, title: ReactNode = null, band: ReactNode = null, slot: ReactNode = null;

    const keysAt = (notes: Note[], lit: string, groups: boolean, labels: Record<number, ReactNode> = {}) => {
      const glow: Record<number, number> = {}, now = notes.filter((n) => n.at <= t);
      now.forEach((n) => (glow[n.m] = Math.max(glow[n.m] ?? 0, Math.exp(-(t - n.at) / 9))));
      const cur = now.length - 1, g0 = cur < 0 ? -1 : cur - (cur % 3), group = cur < 0 ? [] : notes.slice(g0, g0 + 3);
      const litNow: Record<number, string> = {};
      if (cur >= 0 && t - now[cur].at < 6) litNow[now[cur].m] = lit;
      const ink = sbg === P.navy ? P.white : P.navy;
      return (
        <Piano3D from={PIANO.from} to={PIANO.to} width={CW} h={PIANO.h} f={t} tilt={18} glow={glow} glowC={lit} lit={litNow} labels={labels} sweep={sc === 0 ? undefined : 2} style={{ left: GX, top: PIANO.top }}
          overlay={(k) => groups && group.length === 3 && (
            <g>
              {(() => {
                const xs = group.map((n) => k.mid(n.m)), x1 = Math.min(...xs) - 34, x2 = Math.max(...xs) + 34;
                return <path d={`M${x1},-16 L${x1},-40 L${x2},-40 L${x2},-16`} fill="none" stroke={ink} strokeWidth={7} strokeLinejoin="round" strokeLinecap="round" />;
              })()}
              {group.map((n, i) => (
                <g key={i} style={{ scale: String(t >= n.at ? tween(t, n.at, n.at + 6, 0.3, 1, BACK_OUT) : 0.001), transformOrigin: `${k.mid(n.m)}px -80px` }}>
                  <circle cx={k.mid(n.m)} cy={-80} r={26} fill={lit} stroke={P.navy} strokeWidth={4} />
                  <text x={k.mid(n.m)} y={-70} textAnchor="middle" fontFamily={sans} fontWeight={900} fontSize={28} fill={lit === P.bg || lit === P.mint ? P.navy : P.white}>{i + 1}</text>
                </g>
              ))}
            </g>
          )} />
      );
    };

    if (sc === 0) {
      // the hook: a finished poster on frame 0, the run already playing, then the promise, the roadmap, the question
      world = keysAt(RUN[0], P.coral, t >= H.secret);
      if (t >= H.ask) band = <RunGraph notes={RUN[0]} t={t} total={240} c={P.coral} ink={P.navy} />;
      if (t >= H.play - 2 && t < MORPH + 24) {
        // the promise (row 1) and the roadmap of what you get by the end (row 2), which then flies up into the chapter bar
        const barW = (CW - 8 * 4) / 5, pillW = 168, pillH = 72, row2 = BAND.top + 80;
        band = (
          <>
            <div style={{ position: "absolute", left: GX, width: CW, top: BAND.top, height: 64, display: "flex", alignItems: "center", justifyContent: "center", gap: 14, ...big, fontSize: 56, letterSpacing: -2, color: P.navy,
              opacity: tween(t, MORPH, MORPH + 6, 1, 0) }}>
              <Chars text="You’ll play it in" f={t} at={H.play} />
              <span style={{ display: "inline-block", padding: "4px 18px", borderRadius: 16, backgroundColor: P.navy, color: P.bg, scale: String(tween(t, H.play + 10, H.play + 18, 0.3, 1, BACK_OUT)) }}>30 s</span>
            </div>
            {ROADMAP.map((name, k) => {
              const at = H.play + 14 + k * 4, m = tween(t, MORPH + k * 2, MORPH + 14 + k * 2, 0, 1, EXPO_IN_OUT);
              const x = GX + k * (pillW + 20) + (k * (barW + 8) - k * (pillW + 20)) * m, y = row2 + (216 - row2) * m, w = pillW + (barW - pillW) * m, h = pillH + (7 - pillH) * m;
              if (t < at || m >= 1) return null;
              return (
                <div key={name} style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: 999, backgroundColor: k === 0 ? P.coral : P.white, border: m < 0.6 ? `4px solid ${P.navy}` : undefined,
                  boxShadow: m < 0.3 ? `5px 5px 0 ${P.navy}` : undefined, scale: String(tween(t, at, at + 8, 0.4, 1, BACK_OUT)), opacity: tween(t, at, at + 3, 0, 1), filter: m > 0.05 && m < 0.95 ? "blur(2px)" : undefined,
                  display: "flex", alignItems: "center", justifyContent: "center", gap: 8, overflow: "hidden" }}>
                  <span style={{ opacity: 1 - m * 3, width: 32, height: 32, borderRadius: 99, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: sans, fontWeight: 900, fontSize: 20,
                    backgroundColor: k === 0 ? P.white : P.navy, color: k === 0 ? P.coral : P.white }}>{k + 1}</span>
                  <span style={{ opacity: 1 - m * 3, fontFamily: sans, fontWeight: 900, fontSize: 28, letterSpacing: -0.5, color: k === 0 ? P.white : P.navy }}>{name}</span>
                </div>
              );
            })}
          </>
        );
      }
      title = t < H.ask - 4 ? (
        <div style={{ ...big, fontSize: H1, color: P.navy, scale: String(tween(t, 0, 10, 1.06, 1)), display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
          <div>This run</div>
          <div>sounds <Marker f={t} at={0} c={P.white}><span style={{ ...italic, color: P.coral }}>pro.</span></Marker></div>
        </div>
      ) : t < H.secret - 2 ? (
        <>
          <Mono c={P.navy} dot={P.coral}>💬 Comment your guess</Mono>
          <div style={{ ...big, fontSize: H1, color: P.navy }}><Slam f={t} at={H.ask - 4} from={1.8}>How many <span style={{ ...italic, color: P.coral }}>notes?</span></Slam></div>
        </>
      ) : (
        <>
          <Mono c={P.navy} dot={P.coral}>The secret</Mono>
          <div style={{ ...big, fontSize: H1, color: P.navy }}><Chars text="Groups of 3." f={t} at={H.secret - 2} accent={(w) => (w === "3." ? { color: P.coral } : undefined)} /></div>
        </>
      );
    } else if (sc === 1) {
      const labels: Record<number, ReactNode> = {};
      TEACH_NOTES.forEach((n) => { if (t >= n.at) labels[n.m] = DEGREE[n.m]; });
      world = keysAt(TEACH_NOTES, P.coral, true, labels);
      const chipW = 200, gap = 48, x0 = 540 - (3 * chipW + 2 * gap) / 2;
      band = (
        <>
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
            <path d={[0, 1, 2].map((g) => `${g ? "L" : "M"}${x0 + g * (chipW + gap) + chipW / 2},${BAND.top + 112 - g * 40} l${chipW / 2 + gap / 2},0 l0,-40`).join(" ")} fill="none" stroke={P.navy} strokeWidth={4} strokeDasharray="10 10" opacity={0.3} />
          </svg>
          {[0, 1, 2].map((g) => {
            const at = TEACH_NOTES[g * 3].at;
            return (
              <div key={g} style={{ position: "absolute", left: x0 + g * (chipW + gap), top: BAND.top + 56 - g * 40, width: chipW, height: 80, display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                borderRadius: 20, backgroundColor: P.white, border: `4px solid ${P.navy}`, boxShadow: `6px 6px 0 ${P.navy}`, scale: String(t >= at ? tween(t, at, at + 9, 0.2, 1, BACK_OUT) : 0) }}>
                {[1, 2, 3].map((d) => <span key={d} style={{ ...big, fontSize: 52, letterSpacing: 0, color: d === 1 ? P.coral : P.navy }}>{g + d}</span>)}
              </div>
            );
          })}
        </>
      );
      title = (
        <>
          <Mono c={P.navy} dot={P.coral}>Chapter 1 · slow</Mono>
          <div style={{ ...big, fontSize: H1, color: P.navy }}><Chars text="Step up one." f={t} at={2} accent={(w) => (w === "one." ? { ...italic, color: P.coral } : undefined)} /></div>
        </>
      );
      slot = <Sticker f={t} at={30} bg={P.coral} tilt={-3} style={{ fontSize: 44, padding: "10px 32px" }}>🔖 Save this</Sticker>;
    } else if (sc === 2) {
      world = keysAt(RUN[2], P.coral, true);
      band = <RunGraph notes={RUN[2]} t={t} total={120} c={P.coral} ink={P.navy} />;
      title = (
        <>
          <Mono c={P.navy} dot={P.coral}>Chapter 2 · same groups, full speed</Mono>
          <div style={{ ...big, fontSize: H1, color: P.navy }}><Slam f={t} at={4} from={2.2}>Now <span style={{ ...italic, color: P.coral }}>fast.</span></Slam></div>
        </>
      );
      slot = <div style={{ ...big, fontSize: 44, letterSpacing: -1, color: P.bg, backgroundColor: P.navy, padding: "10px 28px", borderRadius: 999, scale: String(tween(t, 10, 18, 0.3, 1, BACK_OUT)) }}>2× speed</div>;
    } else if (sc === 3) {
      const now = RUN[3].filter((n) => n.at <= t), cur = now.length - 1, g0 = cur < 0 ? 0 : cur - (cur % 3), group = RUN[3].slice(g0, g0 + 3);
      const dots = cur < 0 ? [] : RUN[3].slice(Math.max(0, g0 - 3), g0 + 3).map((n, i) => {
        const inGroup = i >= (g0 >= 3 ? 3 : 0);
        return { s: 1, fret: n.m - 59, c: inGroup ? P.coral : P.navy, label: inGroup ? String((i % 3) + 1) : undefined, o: n.at <= t ? (inGroup ? 1 : 0.3) : inGroup ? 0.25 : 0 };
      });
      const W = 70 + NECK.frets * NECK.fw + 30;
      world = <Neck3D frets={NECK.frets} fw={NECK.fw} sy={NECK.sy} r={NECK.r} dots={dots} tilt={12} hiString={1} style={{ left: 540 - W / 2, top: NECK.top }} />;
      band = (
        <div style={{ position: "absolute", left: GX, width: CW, top: BAND.top + 24, display: "flex", justifyContent: "center", gap: 16 }}>
          {group.map((n, i) => (
            <div key={`${g0}${i}`} style={{ width: 88, height: 88, borderRadius: 999, display: "flex", alignItems: "center", justifyContent: "center", ...big, fontSize: 48, letterSpacing: 0,
              backgroundColor: n.at <= t ? P.coral : P.white, color: n.at <= t ? P.white : P.navy, border: `4px solid ${P.navy}`, boxShadow: `5px 5px 0 ${P.navy}`, scale: String(n.at <= t ? tween(t, n.at, n.at + 5, 0.8, 1, BACK_OUT) : 1) }}>{NAME[n.m]}</div>
          ))}
        </div>
      );
      title = (
        <>
          <Mono c={P.navy} dot={P.coral}>Chapter 3 · guitar</Mono>
          <div style={{ ...big, fontSize: H1, color: P.navy }}><Chars text="One string." f={t} at={6} accent={(w) => (w === "string." ? { ...italic, color: P.coral } : undefined)} /></div>
        </>
      );
      slot = <Mono c={P.navy} dot={P.coral} size={22}>Three notes at a time</Mono>;
    } else if (sc === 4) {
      const c2 = on(4, 2, 4);
      world = keysAt(RUN[4], P.mint, true, Object.fromEntries(RUN[4].filter((n) => n.m === 57 && n.at <= t).map((n) => [n.m, "A"])));
      band = <RunGraph notes={RUN[4]} t={t} total={180} c={P.mint} ink={P.white} />;
      title = t < c2 ? (
        <>
          <Mono c={P.white} dot={P.mint}>Chapter 4 · the twist</Mono>
          <div style={{ ...big, fontSize: H1, color: P.white }}><Chars text="Start on A." f={t} at={2} accent={(w) => (w === "A." ? { color: P.mint } : undefined)} /></div>
        </>
      ) : (
        <>
          <Mono c={P.white} dot={P.mint}>Same white keys · A minor</Mono>
          <div style={{ ...big, fontSize: 160, color: P.white }}><Slam f={t} at={c2} from={2.4}><span style={{ ...italic, color: P.mint }}>Dark.</span></Slam></div>
        </>
      );
      slot = <Mono c={P.white} dot={P.mint} size={22}>Same keys · new start · new mood</Mono>;
    } else if (sc === 5) {
      const land = on(5, 1, 4), cell = CW / 8;
      title = (
        <>
          <Mono c={P.white} dot={P.navy}>Chapter 5 · the answer</Mono>
          <div style={{ display: "flex", alignItems: "baseline", gap: 24, color: P.white }}>
            <div style={{ textShadow: rgb(t, [land], 10) }}><Odometer value={48} f={t} at={0} land={land} size={180} color={P.white} hit={P.bg} /></div>
            <div style={{ ...big, fontSize: H2 }}>notes</div>
          </div>
        </>
      );
      world = (
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          {Array.from({ length: 48 }, (_, n) => {
            const g = Math.floor(n / 3), i = n % 3, row = g < 8 ? 0 : 1, gi = g % 8;
            const x = GX + gi * cell + cell / 2 + (i - 1) * 28, y = (row ? 1088 : 816) + (row ? (i - 1) * 24 : (1 - i) * 24);
            const lit = t >= 2 + n * 0.85;
            return <circle key={n} cx={x} cy={y} r={lit ? 12 : 8} fill={lit ? (row ? P.navy : P.white) : "rgba(255,255,255,0.3)"} stroke={lit ? P.navy : "none"} strokeWidth={3} />;
          })}
        </svg>
      );
      band = (
        <>
          <div style={{ position: "absolute", left: GX, top: 712 }}><Mono c={P.white} size={22}>8 groups up ↗</Mono></div>
          <div style={{ position: "absolute", left: GX, top: 984 }}><Mono c={P.white} size={22}>8 groups down ↘</Mono></div>
        </>
      );
      slot = <div style={{ ...big, fontSize: 48, letterSpacing: -1, color: P.white, backgroundColor: P.navy, padding: "12px 32px", borderRadius: 999, opacity: tween(t, 44, 50, 0, 1) }}>16 × 3 = 48</div>;
    } else {
      const c1 = on(6, 1, 8), c2 = on(6, 2, 8);
      const NAMES = ["C", "D", "E", "F", "G", "A"], pt = (g: number, i: number) => ({ x: 540 + (g - 1.5) * 210 + (i - 1) * 56, y: 1080 - (g + i) * 44 });
      world = (
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          {[0, 1, 2, 3].map((g) => {
            const at = 14 + g * 6;
            return (
              <g key={g} opacity={tween(t, at, at + 8, 0, 1)}>
                {[0, 1, 2].map((i) => (
                  <g key={i}>
                    <circle cx={pt(g, i).x} cy={pt(g, i).y} r={26} fill={i === 0 ? P.coral : P.white} stroke={P.navy} strokeWidth={4} />
                    <text x={pt(g, i).x} y={pt(g, i).y + 10} textAnchor="middle" fontFamily={sans} fontWeight={900} fontSize={26} fill={i === 0 ? P.white : P.navy}>{NAMES[g + i]}</text>
                  </g>
                ))}
              </g>
            );
          })}
          {[0, 1, 2, 3].map((g) => {
            // the same outline, copied and moved one step up onto each group
            const at = c1 + g * 9, m = g === 0 ? tween(t, 14, 24, 0, 1) : tween(t, at, at + 10, 0, 1, EXPO_OUT);
            if ((g === 0 && t < 14) || (g > 0 && t < at)) return null;
            const from = pt(0, 1), to = pt(g, 1), x = from.x + (to.x - from.x) * m, y = from.y + (to.y - from.y) * m;
            return <rect key={`o${g}`} x={x - 112} y={y - 40} width={224} height={80} rx={40} fill="none" stroke={P.navy} strokeWidth={5} strokeDasharray={g === 0 ? undefined : "14 10"} transform={`rotate(-38 ${x} ${y})`} opacity={g === 0 ? 1 : 0.8} />;
          })}
        </svg>
      );
      title = (
        <>
          <Mono c={P.navy} dot={P.coral}>The answer was 48</Mono>
          <div style={{ ...big, fontSize: H1, color: P.navy }}><Chars text="Here’s why." f={t} at={10} accent={(w) => (w === "why." ? { ...italic, color: P.coral } : undefined)} /></div>
        </>
      );
      band = t >= c1 ? <div style={{ position: "absolute", left: GX, width: CW, top: BAND.top + 24, display: "flex", justifyContent: "center", opacity: tween(t, c1 + 20, c1 + 30, 0, 1) }}><Mono c={P.navy} dot={P.coral} size={24}>Same shape · one step up</Mono></div> : null;
      slot = t < c2 + 40
        ? (t >= c2 ? <div style={{ opacity: tween(t, c2, c2 + 8, 0, 1) }}><Mono c={P.navy} dot={P.mint} size={24}>= a sequence</Mono></div> : null)
        : null;
    }
    return (
      <AbsoluteFill>
        <Ground c={sbg} frame={frame} grain={0.06} />
        <DotGrid c={sfg} />
        {sc === 2 && <SpeedLines frame={frame} amount={0.45} c={P.navy} />}
        {band}
        <Camera id={`cam${sc}`} cam={c} prev={p}>{world}</Camera>
        <div style={{ position: "absolute", left: GX, width: CW, top: 290, height: 270, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16, textAlign: "center" }}>{title}</div>
        {slot && <div style={{ position: "absolute", left: GX, width: CW, top: SLOT, height: 64, display: "flex", alignItems: "center", justifyContent: "center" }}>{slot}</div>}
        {sc === 6 && <FollowCard f={t} at={on(6, 2, 8) + 40} next="Pattern #11" ink={P.navy} paper={P.white} accent={P.coral} top={1176} />}
        {sc === 5 && <Burst f={t} at={on(5, 1, 4)} x={540} y={425} colors={[P.bg, P.white, P.navy]} n={36} power={1.2} />}
      </AbsoluteFill>
    );
  };

  // whip pan from the fast run to the guitar (same yellow either side, so it reads as one camera move)
  const out = (t: number) => tween(t, GUITAR - 10, GUITAR, 0, -1300, EXPO_IN), inn = (t: number) => tween(t, GUITAR, GUITAR + 12, 1300, 0, EXPO_OUT);
  let picture: ReactNode;
  if (frame >= GUITAR - 10 && frame < GUITAR) picture = <Blur id="wa" bx={Math.min(60, Math.abs(out(frame) - out(frame - 1)) * 0.5)} by={0} style={{ translate: `${out(frame)}px 0px` }}>{scene(2, frame - FAST)}</Blur>;
  else if (frame >= GUITAR && frame < GUITAR + 12) picture = <Blur id="wb" bx={Math.min(60, Math.abs(inn(frame) - inn(frame - 1)) * 0.5)} by={0} style={{ translate: `${inn(frame)}px 0px` }}>{scene(3, f)}</Blur>;
  else picture = scene(si, f);

  const runVol = 0.62;
  return (
    <AbsoluteFill style={{ fontFamily: sans, backgroundColor: P.bg }}>
      {picture}
      <Glitch f={frame} at={TWIST - 4} dur={9} colors={[P.mint, P.navy, P.white]} />
      <Flash f={frame} hits={[FAST, TWIST + on(4, 2, 4), ANSWER, ANSWER + on(5, 1, 4)]} peak={0.6} />
      <Shutter f={frame} at={WHY - 11} colors={[P.navy, P.coral, P.navy, P.bg, P.navy, P.coral]} />
      <ProHeader tag="PATTERN #10" level="EASY" promise={si >= 5 ? "the answer ↓" : "answer at the end 👀"} chapters={ROADMAP} chapter={ch} f={frame - chStart} len={chLen} fg={fg} level01={level}
        chaptersIn={tween(frame, MORPH + 12, MORPH + 22, 0, 1)} />
      <ProCaption line={script[S.line]} timing={timing[S.line]} f={si === 0 ? f + 4 : f} lead={S.lead} len={len} stick={S.bg === P.coral ? P.navy : P.coral} />

      {/* music: reel 40's arrangement */}
      <Sequence from={SHOW} layout="none"><Audio src={staticFile("vertical/threes/seg-show.wav")} volume={(v) => (v < 4 ? 0.85 : runVol)} /></Sequence>
      <Sequence from={TEACH} durationInFrames={FAST - TEACH} layout="none"><Audio src={staticFile("vertical/threes/bed-c.wav")} loop volume={0.3} /></Sequence>
      {TEACH_NOTES.map((n, i) => <Hit key={i} at={TEACH + n.at} midis={[n.m]} volume={0.5} />)}
      <Sequence from={FAST} layout="none"><Audio src={staticFile("vertical/threes/seg-fast.wav")} volume={runVol} /></Sequence>
      <Sequence from={GUITAR} layout="none"><Audio src={staticFile("vertical/threes/seg-fast.wav")} volume={runVol * 0.9} /></Sequence>
      <Sequence from={TWIST} layout="none"><Audio src={staticFile("vertical/threes/seg-twist.wav")} volume={runVol} /></Sequence>
      <Sequence from={ANSWER} layout="none"><Audio src={staticFile("vertical/threes/bed-main.wav")} loop volume={(v) => 0.28 * Math.min(1, v / 8, (THREES41_FRAMES - ANSWER - v) / 30)} /></Sequence>
      {/* voice */}
      {SCENES.map((s, i) => <Sequence key={i} from={s.start + s.lead} layout="none"><Audio src={staticFile(`vertical/threes41/vo-${s.line + 1}.wav`)} volume={0.95} /></Sequence>)}
      {/* sound design: a hit on frame 0, a pop per roadmap step, a whoosh as it flies into the header */}
      <Fx at={0} name="impact" volume={0.3} />
      <Fx at={0} name="sub" volume={0.35} />
      {ROADMAP.map((_, k) => <Fx key={k} at={H.play + 6 + k * 4} name="pop" volume={0.18} />)}
      <Fx at={MORPH} name="swish" volume={0.3} />
      <Fx at={MORPH + 16} name="click" volume={0.3} />
      <Fx at={H.ask - 4} name="impact" volume={0.22} />
      <Fx at={H.secret - 2} name="ding" volume={0.2} />
      <Fx at={TEACH - 8} name="whoosh" volume={0.28} />
      {[0, 1, 2].map((g) => <Fx key={g} at={TEACH + TEACH_NOTES[g * 3].at} name="pop" volume={0.25} />)}
      <Fx at={TEACH + 30} name="click" volume={0.3} />
      <Fx at={FAST - 22} name="reverse" volume={0.35} />
      <Fx at={FAST} name="impact" volume={0.3} />
      <Fx at={GUITAR - 10} name="whoosh" volume={0.4} />
      <Fx at={TWIST - 4} name="glitch" volume={0.4} />
      <Fx at={TWIST} name="sub" volume={0.45} />
      <Fx at={TWIST + on(4, 2, 4)} name="impact" volume={0.35} />
      <Fx at={ANSWER - 18} name="riser" volume={0.25} />
      {Array.from({ length: 8 }, (_, k) => <Fx key={k} at={ANSWER + 2 + k * 5} name="tick" volume={0.15} />)}
      <Fx at={ANSWER + on(5, 1, 4)} name="sub" volume={0.4} />
      <Fx at={ANSWER + on(5, 1, 4)} name="ding" volume={0.28} />
      <Fx at={WHY - 11} name="shutter" volume={0.35} />
      <Fx at={WHY - 9} name="whoosh" volume={0.3} />
      {[0, 1, 2, 3].map((g) => <Fx key={g} at={WHY + on(6, 1, 8) + g * 9} name="click" volume={0.3} />)}
      {[0, 1, 2, 3].flatMap((g) => [0, 1, 2].map((i) => <Hit key={`${g}${i}`} at={WHY + on(6, 1, 8) + g * 9 + i * 3} midis={[[60, 62, 64, 65, 67, 69][g + i]]} volume={0.2} />))}
      <Fx at={WHY + on(6, 2, 8) + 64} name="click" volume={0.4} />
    </AbsoluteFill>
  );
};

/** Cover, inside the 3:4 crop (y 240–1680): the hook's promise, one keyboard, the question. */
export const Threes41Cover = () => {
  const lit = [60, 62, 64];
  return (
    <AbsoluteFill style={{ fontFamily: sans, color: P.navy }}>
      <Ground c={P.bg} frame={3} grain={0.06} />
      <DotGrid c={P.navy} />
      <div style={{ position: "absolute", left: GX, width: CW, top: 320, display: "flex", flexDirection: "column", alignItems: "center", gap: 32 }}>
        <div style={{ display: "flex", gap: 16 }}>
          <div style={{ padding: "12px 28px", borderRadius: 999, fontSize: 36, fontWeight: 900, color: P.white, backgroundColor: P.navy }}>PATTERN #10</div>
          <div style={{ padding: "12px 28px", borderRadius: 999, fontSize: 36, fontWeight: 900, color: P.white, backgroundColor: P.mint, border: `3px solid ${P.navy}` }}>EASY</div>
        </div>
        <div style={{ ...big, fontSize: 124, textAlign: "center" }}>This run sounds <span style={{ ...italic, color: P.coral }}>pro.</span></div>
        <div style={{ ...big, fontSize: 72, letterSpacing: -2 }}>Play it in <span style={{ padding: "2px 18px", borderRadius: 16, backgroundColor: P.navy, color: P.bg }}>30 s</span></div>
      </div>
      <Piano3D from={PIANO.from} to={PIANO.to} width={CW} h={PIANO.h} f={0} tilt={18} lit={{ 60: P.coral, 62: P.coral, 64: P.coral }} labels={{ 60: "1", 62: "2", 64: "3" }} style={{ left: GX, top: 1000 }}
        overlay={(k) => <path d={`M${k.mid(lit[0]) - 34},-16 L${k.mid(lit[0]) - 34},-40 L${k.mid(lit[2]) + 34},-40 L${k.mid(lit[2]) + 34},-16`} fill="none" stroke={P.navy} strokeWidth={7} strokeLinejoin="round" strokeLinecap="round" />} />
      <div style={{ position: "absolute", left: GX, width: CW, top: 1440, display: "flex", justifyContent: "center" }}><Mono c={P.navy} dot={P.coral} size={34}>How many notes? 👇</Mono></div>
    </AbsoluteFill>
  );
};
