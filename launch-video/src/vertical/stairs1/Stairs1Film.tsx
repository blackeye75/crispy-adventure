import { Audio } from "@remotion/media";
import type { ReactNode } from "react";
import { AbsoluteFill, Easing, random, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import { sans } from "../../theme";
import { FollowCard } from "../motion";
import { EdCaption, EdHeader } from "../editorial";
import script from "./script.json";
import timing from "./timing.json";

// Reel 65, Christmas in notes #3: Christmas morning stairs. We Wish You a Merry Christmas (English traditional, public
// domain) is a sequence: the same six notes (C C D C B A) come back one step higher (D D E D C B), then one more (E E F E D
// C). Twist: write your own, C D E C, then climb it twice. Why: a tune repeated one step higher builds excitement.
// Experimental (REEL-VIRAL §7e), minimal: world, one paper cutaway house with a staircase; material, layered paper cutouts
// with soft shadows; transition, a door opens and its warm light spills into the next scene.
// Rendered at 60 fps; timing is in 30 fps units (t = frame / 2). 150 bpm in 3/4, a beat is 12 units.
// OWNER REVIEW: the melody transcription (in C rather than the usual G, so it is all white keys but one, F).

const B = 12;
const HOOK = 0, SEE = 160, SLOW = 27 * B, TWIST = 52 * B, WHY = 70 * B, END = 92 * B;
export const STAIRS1_FRAMES = END * 2;
const STARTS = [HOOK, SEE, SLOW, TWIST, WHY];
const LEAD = [4, 4, 4, 4, 8];
const sec = (i: number) => Math.ceil(timing[i].seconds * 30);
const on = (i: number, p: number) => LEAD[i] + Math.round(timing[i].onsets[p] * 30);
const ASK = on(0, 1);
const K = { paper: "#F3EBDD", wall: "#E6D9C3", ink: "#2B2A33", red: "#C8323F", green: "#2F7D5B", navy: "#24315E", gold: "#F2B705", light: "#FFD98A" };

// every phrase as [beat, midi] and which landing it is on; the door is knocked on its last note
type Phrase = { level: number; notes: [number, number][] };
const SONG: Phrase[] = [
  { level: 0, notes: [[1, 72], [2, 72], [2.5, 74], [3, 72], [3.5, 71], [4, 69]] },
  { level: 1, notes: [[7, 74], [8, 74], [8.5, 76], [9, 74], [9.5, 72], [10, 71]] },
  { level: 2, notes: [[13, 76], [14, 76], [14.5, 77], [15, 76], [15.5, 74], [16, 72]] },
];
const at = (off: number, ps: Phrase[]) => ps.map((p) => ({ ...p, notes: p.notes.map(([b, m]) => [off + b * B, m] as [number, number]) }));
const SLOWP: Phrase[] = [0, 1, 2].map((k) => ({ level: k, notes: SONG[k].notes.map(([, m], i) => [1 + 8 * k + i, m] as [number, number]) }));
const TWP: Phrase[] = [[60, 62, 64, 60], [62, 64, 65, 62], [64, 65, 67, 64]].map((p, k) => ({ level: k, notes: p.map((m, i) => [1 + 4 * k + i, m] as [number, number]) }));
const ROUTES = [at(HOOK, SONG), at(SLOW, SLOWP), at(TWIST, TWP)];
// the rest of the song, for the keyboard: "Christmas and a happy new year"
const TAIL: [number, number][] = [[0, 67], [5, 69], [6, 69], [11, 67], [12, 67], [17, 69], [18, 67], [18.5, 67], [19, 69], [20, 74], [21, 71], [22, 72]];
const WHYNOTES: [number, number][] = [[7, 74], [8, 74], [8.5, 76], [9, 74], [9.5, 72], [10, 71], [11, 67], [12, 67], [13, 76], [14, 76], [14.5, 77], [15, 76], [15.5, 74], [16, 72], [17, 69], [18, 67], [18.5, 67], [19, 69], [20, 74], [21, 71], [22, 72]];
const ALLNOTES: [number, number][] = [...ROUTES.flatMap((r) => r.flatMap((p) => p.notes)), ...TAIL.map(([b, m]) => [b * B, m] as [number, number]), ...WHYNOTES.map(([b, m]) => [WHY + (b - 4) * B, m] as [number, number])].sort((a, b) => a[0] - b[0]);

// the house: three landings climbing to the right, a door on each, stairs between
const lx = (k: number) => 110 + 290 * k, fy = (k: number) => 1020 - 130 * k, door = (k: number) => lx(k) + 175;
const hopX = (k: number, i: number, n: number) => lx(k) + 24 + (i * 110) / Math.max(1, n - 1);

type Key = { at: number; x: number; y: number };
const keysOf = (route: Phrase[]): Key[] => route.flatMap((p, k) => {
  const n = p.notes.length;
  const hops = p.notes.map(([b], i) => ({ at: b, x: hopX(p.level, i, n), y: fy(p.level) }));
  const last = p.notes[n - 1][0], next = route[k + 1];
  if (!next) return hops;
  const top = { at: Math.min(next.notes[0][0] - 4, last + 20), x: lx(p.level) + 290, y: fy(p.level + 1) }; // up the flight
  return [...hops, { at: last + 6, x: lx(p.level) + 230, y: fy(p.level) }, top];
});
const KEYS = ROUTES.map(keysOf);
const figureAt = (t: number) => {
  const r = t >= TWIST - 4 ? 2 : t >= SLOW - 4 ? 1 : 0, ks = KEYS[r];
  const k = ks.filter((x) => x.at <= t).length - 1;
  if (k < 0) return { x: hopX(0, 0, 6) - 60, y: fy(0), hop: 0 };
  const a = ks[k], b = ks[k + 1];
  if (!b || b.at - a.at > 40) return { x: a.x, y: a.y, hop: 0 };
  const span = Math.min(10, b.at - a.at), u = Math.min(1, Math.max(0, (t - (b.at - span)) / span)), e = Easing.inOut(Easing.sin)(u);
  return { x: a.x + (b.x - a.x) * e, y: a.y + (b.y - a.y) * e - 26 * Math.sin(u * Math.PI), hop: Math.sin(u * Math.PI) };
};

// keyboard C4 to G5
const LO = 60, HI = 79, KX = 80, KW = 920, KY = 1100, KH = 180;
const isBlack = (m: number) => [1, 3, 6, 8, 10].includes(m % 12);
const WHITES = Array.from({ length: HI - LO + 1 }, (_, i) => LO + i).filter((m) => !isBlack(m));
const WW = KW / WHITES.length, BW = WW * 0.58;
const kx = (m: number) => (isBlack(m) ? KX + WHITES.indexOf(m - 1) * WW + WW - BW / 2 : KX + WHITES.indexOf(m) * WW);
const NAMES = ["C", "C♯", "D", "E♭", "E", "F", "F♯", "G", "A♭", "A", "B♭", "B"];

const Person = ({ x, y, hop, c = K.red, s = 1 }: { x: number; y: number; hop: number; c?: string; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s * (1 + 0.06 * hop)} ${s * (1 - 0.06 * hop)})`}>
    <ellipse cx={0} cy={2} rx={20} ry={5} fill="rgba(43,42,51,0.18)" />
    <path d="M -18 0 Q -20 -44 0 -48 Q 20 -44 18 0 Z" fill={c} />
    <circle cx={0} cy={-62} r={15} fill="#F2D3B8" />
    <path d="M -15 -66 Q 0 -92 18 -70 L 26 -62" fill="none" stroke={c} strokeWidth={9} strokeLinecap="round" />
    <circle cx={27} cy={-61} r={5} fill="#fff" />
  </g>
);

/** Reel 65: Christmas in notes #3. 9:16, 60 fps, 36.8 s. */
export const Stairs1Film = () => {
  const frame = useCurrentFrame(), t = frame / 2;
  const scene = STARTS.filter((x) => t >= x).length - 1, start = STARTS[scene], f = t - start, len = (STARTS[scene + 1] ?? END) - start;
  const route = ROUTES[t >= TWIST - 4 ? 2 : t >= SLOW - 4 ? 1 : 0];
  const fig = figureAt(t);
  const nowNote = ALLNOTES.filter(([a]) => a <= t).pop();
  const lit = nowNote && t - nowNote[0] < 10 ? [nowNote[1]] : [];

  // doors: each opens on the last note of its phrase, in this pass; in the why, all three open and stay open
  const openAt = (k: number) => {
    if (scene === 4) return WHY + 30 + k * 8;
    const p = route[k], last = p.notes[p.notes.length - 1][0];
    return last;
  };
  const doorOpen = (k: number) => {
    const a = t - openAt(k);
    if (a < 0) return 0;
    return scene === 4 || scene === 1 ? Easing.out(Easing.back(1.4))(Math.min(1, a / 10)) : Math.min(1, a / 8) * (a < 40 ? 1 : Math.max(0, 1 - (a - 40) / 16));
  };
  // the door-light wipe at each scene change: a warm slab of light swings across the frame from the left
  const wipe = (x: number) => { const u = (t - x + 10) / 20; return u < 0 || u > 1 ? null : <AbsoluteFill key={x} style={{ background: `linear-gradient(90deg, transparent ${(u * 140 - 40).toFixed(1)}%, ${K.light} ${(u * 140 - 20).toFixed(1)}%, ${K.light} ${(u * 140).toFixed(1)}%, transparent ${(u * 140 + 20).toFixed(1)}%)`, opacity: 0.9 }} />; };

  const T = (a: ReactNode, at0: number, size = 104, key?: string) => {
    const s = at0 < 0 ? 1 : spring({ frame: t - at0, fps: 30, config: { damping: 12, stiffness: 160 } });
    return <div key={key} style={{ position: "absolute", left: 80, right: 80, top: 290, height: 270, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", fontSize: size, fontWeight: 900, lineHeight: 1.02, letterSpacing: -2, color: K.ink, opacity: Math.min(1, s * 1.4), translate: `0 ${(1 - s) * 24}px` }}><div>{a}</div></div>;
  };
  const red = (x: ReactNode) => <span style={{ color: K.red }}>{x}</span>;
  const title = scene === 0 ? (t < ASK ? T(<>This carol<br />{red("climbs the stairs.")}</>, -1, 108) : T(<>Same tune, how<br />many times? {red("👇")}</>, ASK, 96, "ask"))
    : scene === 1 ? T(<>{red("3 times.")} One step<br />higher each time.</>, SEE + 4, 92)
    : scene === 2 ? T(<>Same shape,<br />{red("one key higher.")}</>, SLOW + 6, 100)
    : scene === 3 ? T(<>Write {red("your own.")}</>, TWIST + 6, 108)
    : t < WHY + on(4, 2) ? T(<>Here’s {red("why.")}</>, WHY + 10, 112) : null;

  // the six-note shape drawn as a garland over each landing: the same shape, one step higher
  const garlands = route.map((p, k) => {
    const base = p.notes[0][1], n = p.notes.length;
    return p.notes.map(([b, m], i) => {
      const on1 = t >= b && (scene !== 4), cx = hopX(p.level, i, n), cy = fy(p.level) - 140 - (m - base) * 7;
      return <g key={`${k}${i}`}>{i > 0 && <line x1={hopX(p.level, i - 1, n)} y1={fy(p.level) - 140 - (p.notes[i - 1][1] - base) * 7} x2={cx} y2={cy} stroke={K.green} strokeWidth={3} opacity={0.5} />}<circle cx={cx} cy={cy} r={on1 ? 11 : 8} fill={on1 ? [K.red, K.gold, K.green][k] : "#fff"} stroke={K.ink} strokeWidth={2} /></g>;
    });
  });

  return (
    <AbsoluteFill style={{ fontFamily: sans, color: K.ink, overflow: "hidden", backgroundColor: K.paper }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={3} /><feColorMatrix values="0 0 0 0 0.3  0 0 0 0 0.25  0 0 0 0 0.2  0 0 0 0.08 0" /></filter>
        <filter id="cut" x="-10%" y="-10%" width="130%" height="140%"><feDropShadow dx={0} dy={8} stdDeviation={6} floodColor="#5A4A35" floodOpacity={0.28} /></filter>
        <rect width={1080} height={1920} filter="url(#grain)" />
        {/* morning window light and drifting snow outside */}
        <rect x={80} y={600} width={920} height={460} rx={24} fill={K.wall} filter="url(#cut)" />
        {Array.from({ length: 26 }, (_, i) => <circle key={i} cx={100 + random(`wx${i}`) * 880} cy={610 + ((random(`wy${i}`) * 440 + t * 0.8) % 440)} r={2.5} fill="#fff" opacity={0.7} />)}
        <g filter="url(#cut)">
          {[0, 1, 2].map((k) => (
            <g key={k}>
              <rect x={lx(k)} y={fy(k)} width={k === 2 ? 270 : 230} height={22} rx={4} fill={K.ink} />
              {k < 2 && Array.from({ length: 5 }, (_, s) => <rect key={s} x={lx(k) + 230 + s * 12} y={fy(k) - (s + 1) * 26} width={12} height={(s + 1) * 26 + 22} fill={K.ink} />)}
              <rect x={door(k) - 32} y={fy(k) - 116} width={64} height={116} rx={6} fill={K.light} opacity={0.4 + 0.6 * doorOpen(k)} style={{ filter: doorOpen(k) > 0.1 ? `drop-shadow(0 0 ${24 * doorOpen(k)}px ${K.light})` : undefined }} />
              <g style={{ transformOrigin: `${door(k) - 32}px ${fy(k) - 58}px`, transform: `scaleX(${1 - 0.85 * doorOpen(k)})` }}>
                <rect x={door(k) - 32} y={fy(k) - 116} width={64} height={116} rx={6} fill={[K.red, K.green, K.navy][k]} />
                <circle cx={door(k) + 20} cy={fy(k) - 56} r={4} fill={K.gold} />
                <circle cx={door(k)} cy={fy(k) - 88} r={14} fill="none" stroke={K.green} strokeWidth={6} />
              </g>
            </g>
          ))}
        </g>
        {garlands}
        {scene === 4 ? [0, 1, 2].map((k) => {
          const a = Math.max(0, t - (WHY + on(4, 2))), down = Math.min(1, a / 50);
          return <Person key={k} x={door(k) - 20 * down + (k - 1) * 40 * down} y={fy(k) + (fy(0) - fy(k)) * Easing.inOut(Easing.cubic)(down)} hop={Math.abs(Math.sin(a / 4)) * (down < 1 ? 1 : 0)} c={[K.red, K.green, K.navy][k]} s={doorOpen(k)} />;
        }) : <Person x={fig.x} y={fig.y} hop={fig.hop} />}
        {/* the keyboard */}
        <rect x={KX - 10} y={KY - 12} width={KW + 20} height={KH + 22} rx={14} fill={K.ink} filter="url(#cut)" />
        {Array.from({ length: HI - LO + 1 }, (_, i) => LO + i).sort((a, b) => Number(isBlack(a)) - Number(isBlack(b))).map((m) => {
          const black = isBlack(m), on1 = lit.includes(m), x = kx(m);
          return <g key={m}><rect x={black ? x : x + 2} y={KY} width={black ? BW : WW - 4} height={black ? KH * 0.6 : KH} rx={black ? 4 : 8} fill={on1 ? K.gold : black ? K.ink : "#FFFDF7"} stroke={K.ink} strokeWidth={2} />{on1 && !black && <text x={x + WW / 2} y={KY + KH - 20} textAnchor="middle" fontFamily={sans} fontWeight={900} fontSize={28} fill={K.ink}>{NAMES[m % 12]}</text>}</g>;
        })}
      </svg>
      {title}
      {scene === 2 && t >= SLOW + on(2, 1) && <div style={{ position: "absolute", left: 100, top: 616, padding: "10px 24px", borderRadius: 999, backgroundColor: K.red, color: "#fff", fontSize: 34, fontWeight: 900, rotate: "3deg", scale: String(spring({ frame: t - SLOW - on(2, 1), fps: 30, config: { damping: 9, stiffness: 170 } })) }}>🔖 Save this</div>}
      {scene === 3 && <div style={{ position: "absolute", left: 80, top: 1296, fontSize: 30, fontWeight: 800, color: K.ink, opacity: 0.75 }}>C D E C → D E F D → E F G E</div>}
      {scene === 4 && <FollowCard f={f} at={on(4, 2)} next="Christmas film: tomorrow" ink={K.ink} paper="#FFFDF7" accent={K.red} top={420} />}
      {[SEE, SLOW, TWIST, WHY].map(wipe)}

      <EdHeader tag="CHRISTMAS IN NOTES #3" note={["comment a number 👇", "the answer", "play it", "your own", "the answer ↓"][scene]} chapters={["Hook", "Answer", "Play", "Your own", "Why"]} chapter={scene} progress={(f + 1) / len} dark={false} />
      <EdCaption dark={false} text={script[scene].show} f={f} len={len} voice={LEAD[scene] + sec(scene)} />

      <Audio src={staticFile("vertical/stairs1/seg-song.wav")} volume={(v) => 0.6 * Math.min(1, (END * 2 - v) / 60)} />
      {STARTS.map((x, i) => <Sequence key={i} from={Math.round((x + LEAD[i]) * 2)} layout="none"><Audio src={staticFile(`vertical/stairs1/vo-${i + 1}.wav`)} volume={0.95} /></Sequence>)}
      {ROUTES.flatMap((r, ri) => r.map((p, k) => <Sequence key={`k${ri}${k}`} from={Math.round(p.notes[p.notes.length - 1][0] * 2)} durationInFrames={90} layout="none"><Audio src={staticFile("sfx/clamp.wav")} volume={0.1} /></Sequence>))}
      {[SEE, SLOW, TWIST, WHY].map((x) => <Sequence key={`s${x}`} from={Math.round((x - 10) * 2)} durationInFrames={120} layout="none"><Audio src={staticFile("sfx/swish.wav")} volume={0.2} /></Sequence>)}
      <Sequence durationInFrames={120} layout="none"><Audio src={staticFile("sfx/jingle.wav")} volume={0.15} /></Sequence>
    </AbsoluteFill>
  );
};

/** Cover, inside the 3:4 crop (y 240–1680). */
export const Stairs1Cover = () => (
  <AbsoluteFill style={{ fontFamily: sans, color: K.ink, backgroundColor: K.paper }}>
    <div style={{ position: "absolute", left: 80, right: 80, top: 300, display: "flex", flexDirection: "column", alignItems: "center", gap: 24 }}>
      <div style={{ padding: "10px 26px", borderRadius: 999, fontSize: 32, fontWeight: 900, color: K.paper, backgroundColor: K.ink }}>CHRISTMAS IN NOTES #3</div>
      <div style={{ fontSize: 112, fontWeight: 900, lineHeight: 1, letterSpacing: -3, textAlign: "center" }}>This carol<br /><span style={{ color: K.red }}>climbs stairs.</span></div>
    </div>
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, translate: "0 120px" }}>
      {[0, 1, 2].map((k) => (
        <g key={k}>
          <rect x={lx(k)} y={fy(k)} width={k === 2 ? 270 : 230} height={22} rx={4} fill={K.ink} />
          {k < 2 && Array.from({ length: 5 }, (_, s) => <rect key={s} x={lx(k) + 230 + s * 12} y={fy(k) - (s + 1) * 26} width={12} height={(s + 1) * 26 + 22} fill={K.ink} />)}
          <rect x={door(k) - 32} y={fy(k) - 116} width={64} height={116} rx={6} fill={[K.red, K.green, K.navy][k]} />
        </g>
      ))}
      <Person x={hopX(1, 3, 6)} y={fy(1)} hop={0} />
    </svg>
  </AbsoluteFill>
);
