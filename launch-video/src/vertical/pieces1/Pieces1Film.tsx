import { Audio } from "@remotion/media";
import type { ReactNode } from "react";
import { AbsoluteFill, Easing, interpolate, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import { LINEAR, sans, serif } from "../../theme";
import { FollowCard } from "../motion";
import { EdCaption, EdHeader } from "../editorial";
import { dotX, RealNeck, stringY, TUNING } from "../fretboard";
import script from "./script.json";
import timing from "./timing.json";

// Reel 68, Fretboard decoded #8: the neck is five puzzle pieces. Every note of A minor pentatonic (A C D E G) from fret 2
// to 20 splits into the five shapes; each one starts where the last one ends (they share their edge notes), and after
// piece 5 the pattern starts again, one octave up (piece 1 at fret 17, piece 5 below fret 5). Why: five notes, five
// places to start, and each piece starts on the next note of the scale (on string 6: A, C, D, E, G).
// Experimental (REEL-VIRAL §7e): world, the real neck in one continuous camera move, no cuts; material, each piece is
// tinted glass that splits off, hangs apart and snaps back, and the shared notes weld with a flash; transition, none,
// the camera glides from piece to piece. Rendered at 60 fps; timing is in 30 fps units (t = frame / 2). 90 bpm, a beat
// is 20 units. OWNER REVIEW: the five shape positions (checked by script against the scale), and the "one piece a week" plan.

const B = 20;
const HOOK = 0, SPLIT = 8 * B, WALK = 19 * B, TWIST = 34 * B, WHY = 46 * B, END = 58 * B;
export const PIECES1_FRAMES = END * 2;
const STARTS = [HOOK, SPLIT, WALK, TWIST, WHY];
const LEAD = [4, 4, 4, 4, 8];
const sec = (i: number) => Math.ceil(timing[i].seconds * 30);
const on = (i: number, p: number) => LEAD[i] + Math.round(timing[i].onsets[p] * 30);
const ASK = on(0, 1);
const K = { bg: "#0E0D0B", ivory: "#F4F0E7", gold: "#ECB23F", ink: "#121214" };
const TINT = ["#FF7A6B", "#FFC15A", "#5FD3A1", "#62A8FF", "#B98CFF"];

// the five shapes, string → [low fret, high fret] (as in the arrangement, checked there against the scale)
type Shape = Record<number, [number, number]>;
const SH: Shape[] = [
  { 6: [5, 8], 5: [5, 7], 4: [5, 7], 3: [5, 7], 2: [5, 8], 1: [5, 8] },
  { 6: [8, 10], 5: [7, 10], 4: [7, 10], 3: [7, 9], 2: [8, 10], 1: [8, 10] },
  { 6: [10, 12], 5: [10, 12], 4: [10, 12], 3: [9, 12], 2: [10, 13], 1: [10, 12] },
  { 6: [12, 15], 5: [12, 15], 4: [12, 14], 3: [12, 14], 2: [13, 15], 1: [12, 15] },
  { 6: [15, 17], 5: [15, 17], 4: [14, 17], 3: [14, 17], 2: [15, 17], 1: [15, 17] },
];
const shift = (sh: Shape, d: number): Shape => Object.fromEntries(Object.entries(sh).map(([s, [a, b]]) => [s, [a + d, b + d]])) as Shape;
const S = [6, 5, 4, 3, 2, 1];
const LOW = SH.map((sh) => sh[6][0]); // 5 8 10 12 15
const STEP_NAMES = ["A", "C", "D", "E", "G"];
const isRoot = (s: number, f: number) => (TUNING[s - 1] + f) % 12 === 9;

// every plucked note: [time, string, fret]
type Ev = [number, number, number];
const RUN: [number, number][] = [[2, 5], [1, 5], [2, 8], [1, 8], [2, 10], [1, 10], [2, 13], [1, 12], [2, 15], [1, 15], [2, 17], [1, 17]];
const upOf = (sh: Shape) => S.flatMap((s) => sh[s].map((f) => [s, f] as [number, number]));
const EVENTS: Ev[] = [
  ...RUN.map(([s, f], i): Ev => [i * 0.25 * B, s, f]), [3 * B, 1, 17], [5 * B, 6, 5], [5 * B, 4, 7],
  ...SH.map((sh, k): Ev => [SPLIT + (1.5 + k) * B, 6, sh[6][0]]), [SPLIT + 7 * B, 6, 5], [SPLIT + 7 * B, 5, 7], [SPLIT + 7 * B, 4, 7],
  ...SH.flatMap((sh, k) => upOf(sh).map(([s, f], i): Ev => [WALK + (k * 3 + i * 0.25) * B, s, f])),
  ...upOf(shift(SH[0], 12)).map(([s, f], i): Ev => [TWIST + (1 + i * 0.25) * B, s, f]),
  ...upOf(shift(SH[4], -12)).map(([s, f], i): Ev => [TWIST + (5.5 + i * 0.25) * B, s, f]), [TWIST + 9 * B, 6, 5], [TWIST + 9 * B, 4, 7],
  ...SH.map((sh, k): Ev => [WHY + (1 + 1.2 * k) * B, 6, sh[6][0]]), [WHY + 7 * B, 4, 7], [WHY + 7 * B, 3, 5], [WHY + 7 * B, 2, 5], [WHY + 9 * B, 6, 5],
];

// the neck, frets 0 to 20, and a camera that frames a window of frets
const NW = 2000, NH = 420, G = { from: 0, to: 20, width: NW, height: NH };
const X = (f: number) => dotX(G, f), Y = (s: number) => stringY(G, s);
const DR = 29;
const CAM: [number, number, number][] = [[0, 2.5, 18.6], [SPLIT, 2.5, 18.6], [WALK, 4, 9], [WALK + 3 * B, 6.5, 11], [WALK + 6 * B, 8.5, 13.6], [WALK + 9 * B, 10.6, 16], [WALK + 12 * B, 13, 18], [TWIST + 10, 11.5, 20.6], [TWIST + 5 * B, 1.2, 7.8], [WHY, 2.5, 18.6]];
const camAt = (t: number) => {
  const k = CAM.filter(([at]) => t >= at - 14).length - 1, [at, a, b] = CAM[Math.max(0, k)], prev = CAM[Math.max(0, k - 1)];
  const u = Easing.inOut(Easing.cubic)(Math.min(1, Math.max(0, (t - (at - 14)) / 14)));
  const lo = prev[1] + (a - prev[1]) * u, hi = prev[2] + (b - prev[2]) * u;
  const xa = X(lo) - 50, xb = X(hi) + 50, s = Math.min(1.2, 920 / (xb - xa)) * (1 + 0.0004 * (t % 400));
  return { s, x: 80 + (920 - (xb - xa) * s) / 2 - xa * s, y: 990 - (NH / 2 + 20) * s };
};

/** A piece of glass: one rounded band per string, joined into one stepped shape. */
const tilePath = (sh: Shape, pad = DR + 8) => {
  const right = S.slice().reverse().flatMap((s) => [[X(sh[s][1]) + pad, Y(s) - pad], [X(sh[s][1]) + pad, Y(s) + pad]]);
  const left = S.flatMap((s) => [[X(sh[s][0]) - pad, Y(s) + pad], [X(sh[s][0]) - pad, Y(s) - pad]]);
  return `M ${[...right, ...left].map((p) => p.join(" ")).join(" L ")} Z`;
};

/** Reel 68: Fretboard decoded #8. 9:16, 60 fps, 38.7 s. */
export const Pieces1Film = () => {
  const frame = useCurrentFrame(), t = frame / 2;
  const scene = STARTS.filter((x) => t >= x).length - 1, start = STARTS[scene], f = t - start, len = (STARTS[scene + 1] ?? END) - start;
  const cam = camAt(t);
  const hot = (s: number, fr: number) => { const e = EVENTS.filter(([a, ss, ff]) => ss === s && ff === fr && a <= t).pop(); return e ? t - e[0] : 999; };
  const walkK = scene === 2 ? Math.min(4, Math.floor((t - WALK) / (3 * B))) : -1;

  // the split: tiles fade in, pull apart, then snap back one by one on their note
  const tileIn = interpolate(t, [SPLIT + 2, SPLIT + 12], [0, 1], LINEAR);
  const snapAt = (k: number) => SPLIT + (1.5 + k) * B;
  const apart = (k: number) => {
    if (scene !== 1) return 0;
    const out = Easing.out(Easing.cubic)(interpolate(t, [SPLIT + 6, SPLIT + 22], [0, 1], LINEAR));
    const back = Easing.out(Easing.back(2.2))(interpolate(t, [snapAt(k) - 8, snapAt(k)], [0, 1], LINEAR));
    return out * (1 - back);
  };
  const weld = (k: number) => { const a = t - snapAt(k); return scene === 1 && a >= 0 && a < 16 ? 1 - a / 16 : 0; };

  // the twist: piece 1 flies up an octave, piece 5 flies down
  const fly1 = Easing.inOut(Easing.cubic)(interpolate(t, [TWIST + 4, TWIST + 18], [0, 1], LINEAR));
  const fly5 = Easing.inOut(Easing.cubic)(interpolate(t, [TWIST + 5 * B - 14, TWIST + 5 * B], [0, 1], LINEAR));
  const ghosts = scene === 3 ? [{ k: 0, d: 12 * fly1, o: Math.min(1, fly1 * 3) }, { k: 4, d: -12 * fly5, o: Math.min(1, fly5 * 3) }] : [];

  const Dot = ({ s, fr, c, k = 1, key0 }: { s: number; fr: number; c?: string; k?: number; key0: string }) => {
    const age = hot(s, fr), p = age < 14 ? 1 - age / 14 : 0, root = isRoot(s, Math.round(fr));
    return (
      <g key={key0} transform={`translate(${X(fr)} ${Y(s)}) scale(${k * (1 + 0.35 * p)})`}>
        {p > 0 && <circle r={DR + 18} fill={c ?? K.gold} opacity={0.6 * p} filter="url(#glow)" />}
        <circle r={DR} fill={root ? K.gold : K.ivory} stroke={c ?? K.ink} strokeWidth={c ? 4 : 2} />
        {root && <text y={DR * 0.36} textAnchor="middle" fontFamily={sans} fontWeight={900} fontSize={DR * 0.95} fill={K.ink}>A</text>}
      </g>
    );
  };

  // all scale notes, frets 0 to 20, before the pieces exist: a field of light
  const field = [] as ReactNode[];
  for (const s of S) for (let fr = 0; fr <= 20; fr++) if ([9, 0, 2, 4, 7].includes((TUNING[s - 1] + fr) % 12)) field.push(<Dot key0={`f${s}-${fr}`} key={`f${s}-${fr}`} s={s} fr={fr} k={0.8} />);

  const pieces = SH.map((sh, k) => {
    const dy = apart(k) * (k % 2 ? 1 : -1) * 150, rot = apart(k) * (k % 2 ? -3 : 3);
    const cx = (X(sh[6][0]) + X(sh[1][1])) / 2;
    const focus = scene === 2 ? (k === walkK ? 1 : 0.22) : scene === 3 ? 0.45 : 1;
    return (
      <g key={k} transform={`translate(0 ${dy}) rotate(${rot} ${cx} ${NH / 2})`} opacity={tileIn * focus + (1 - tileIn) * 0}>
        <path d={tilePath(sh)} fill={TINT[k]} fillOpacity={0.2} stroke={TINT[k]} strokeWidth={5} strokeLinejoin="round" />
        <path d={tilePath(sh, DR + 2)} fill="url(#glassHi)" opacity={0.5} />
        {weld(k) > 0 && <path d={tilePath(sh)} fill="none" stroke="#fff" strokeWidth={10} opacity={weld(k)} filter="url(#glow)" />}
        {upOf(sh).map(([s, fr]) => <Dot key0={`p${k}${s}-${fr}`} key={`p${k}${s}-${fr}`} s={s} fr={fr} c={TINT[k]} />)}
        <g transform={`translate(${cx} -58)`} opacity={(scene === 2 && k !== walkK) || scene === 3 ? 0 : 1}>
          <rect x={-46} y={-40} width={92} height={70} rx={20} fill={TINT[k]} />
          <text y={18} textAnchor="middle" fontFamily={sans} fontWeight={900} fontSize={50} fill={K.ink}>{k + 1}</text>
        </g>
      </g>
    );
  });
  const ghostTiles = ghosts.map(({ k, d, o }) => {
    const sh = shift(SH[k], d);
    return (
      <g key={`g${k}`} opacity={o}>
        <path d={tilePath(sh)} fill={TINT[k]} fillOpacity={0.28} stroke={TINT[k]} strokeWidth={6} strokeDasharray="18 10" strokeLinejoin="round" />
        {upOf(sh).map(([s, fr]) => <Dot key0={`g${k}${s}-${fr}`} key={`g${k}${s}-${fr}`} s={s} fr={fr} c={TINT[k]} />)}
        <g transform={`translate(${(X(sh[6][0]) + X(sh[1][1])) / 2} -58)`}>
          <rect x={-130} y={-40} width={260} height={70} rx={20} fill={TINT[k]} />
          <text y={16} textAnchor="middle" fontFamily={sans} fontWeight={900} fontSize={46} fill={K.ink}>{k + 1} again</text>
        </g>
      </g>
    );
  });
  // the why: each piece's first note on string 6, named
  const whyNames = scene === 4 ? SH.map((sh, k) => {
    const o = interpolate(t, [WHY + (1 + 1.2 * k) * B - 4, WHY + (1 + 1.2 * k) * B + 4], [0, 1], LINEAR);
    return <g key={`w${k}`} opacity={o} transform={`translate(${X(LOW[k])} ${NH + 110})`}><rect x={-56} y={-56} width={112} height={88} rx={22} fill={TINT[k]} /><text y={14} textAnchor="middle" fontFamily={serif} fontWeight={700} fontSize={64} fill={K.ink}>{STEP_NAMES[k]}</text></g>;
  }) : null;

  const T = (a: ReactNode, at0: number, size = 100, key?: string) => {
    const s = at0 < 0 ? 1 : spring({ frame: t - at0, fps: 30, config: { damping: 14, stiffness: 150 } });
    return <div key={key} style={{ position: "absolute", left: 80, right: 80, top: 290, height: 270, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", fontFamily: serif, fontSize: size, fontWeight: 600, lineHeight: 1.04, letterSpacing: -1, color: K.ivory, opacity: Math.min(1, s * 1.4), translate: `0 ${(1 - s) * 24}px` }}><div>{a}</div></div>;
  };
  const gold = (x: ReactNode) => <span style={{ color: K.gold }}>{x}</span>;
  const tint = (k: number, x: ReactNode) => <span style={{ color: TINT[k] }}>{x}</span>;
  const title = scene === 0 ? (t < ASK ? T(<>The whole neck:<br />{gold("5 pieces.")}</>, -1, 108) : T(<>Which piece<br />do you know? {gold("👇")}</>, ASK, 100, "ask"))
    : scene === 1 ? T(<>Every note.<br />{gold("Five pieces.")}</>, SPLIT + 4, 108)
    : scene === 2 ? T(<>{tint(walkK, `Piece ${walkK + 1}`)}<br />at fret {LOW[walkK]}</>, WALK + walkK * 3 * B + 2, 108, `w${walkK}`)
    : scene === 3 ? (t < TWIST + 5 * B - 14 ? T(<>{tint(0, "Piece 1")} comes back,<br />an octave up.</>, TWIST + 6, 92) : T(<>{tint(4, "Piece 5")} also fits<br />below fret 5.</>, TWIST + 5 * B - 12, 92, "p5"))
    : t < WHY + on(4, 2) ? T(<>Here’s {gold("why.")}</>, WHY + 10, 112) : null;

  return (
    <AbsoluteFill style={{ fontFamily: sans, color: K.ivory, overflow: "hidden", background: `radial-gradient(90% 60% at 50% 50%, #26201A, ${K.bg})` }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: NW, transformOrigin: "0 0", transform: `translate(${cam.x}px, ${cam.y}px) scale(${cam.s})` }}>
        <RealNeck from={0} to={20} width={NW} height={NH} left={0} top={0} tilt={8} numbers={t > 90} overlay={
          <g>
            <defs>
              <linearGradient id="glassHi" x1="0" y1="0" x2="0.4" y2="1"><stop offset="0" stopColor="#fff" stopOpacity={0.35} /><stop offset="0.4" stopColor="#fff" stopOpacity={0} /><stop offset="1" stopColor="#fff" stopOpacity={0.08} /></linearGradient>
            </defs>
            <g opacity={1 - tileIn}>{field}</g>
            {pieces}
            {ghostTiles}
            {whyNames}
          </g>
        } />
      </div>
      {title}
      {scene === 2 && t >= WALK + on(2, 1) && <div style={{ position: "absolute", right: 96, top: 616, padding: "10px 24px", borderRadius: 999, backgroundColor: K.gold, color: K.ink, fontSize: 34, fontWeight: 900, rotate: "4deg", scale: String(spring({ frame: t - WALK - on(2, 1), fps: 30, config: { damping: 9, stiffness: 170 } })) }}>🔖 Save this</div>}
      {scene === 4 && <FollowCard f={f} at={on(4, 2)} next="Fretboard decoded #9" ink={K.ink} paper={K.ivory} accent={K.gold} top={420} />}

      <EdHeader tag="FRETBOARD DECODED #8" level="Medium" note={["comment 1 to 5 👇", "five pieces", "piece by piece", "it repeats", "the answer ↓"][scene]} chapters={["Hook", "Pieces", "Play", "Repeat", "Why"]} chapter={scene} progress={(f + 1) / len} dark />
      <EdCaption dark text={script[scene].show} f={f} len={len} voice={LEAD[scene] + sec(scene)} />

      <Audio src={staticFile("vertical/pieces1/seg-song.wav")} volume={(v) => 0.62 * Math.min(1, (END * 2 - v) / 60)} />
      {STARTS.map((x, i) => <Sequence key={i} from={Math.round((x + LEAD[i]) * 2)} layout="none"><Audio src={staticFile(`vertical/pieces1/vo-${i + 1}.wav`)} volume={0.95} /></Sequence>)}
      <Sequence from={Math.round((SPLIT + 6) * 2)} durationInFrames={120} layout="none"><Audio src={staticFile("sfx/glitch.wav")} volume={0.12} /></Sequence>
      {SH.map((_, k) => <Sequence key={`c${k}`} from={Math.round((snapAt(k) - 1) * 2)} durationInFrames={60} layout="none"><Audio src={staticFile("sfx/clamp.wav")} volume={0.16} /></Sequence>)}
      {[TWIST + 4, TWIST + 5 * B - 14].map((x) => <Sequence key={`w${x}`} from={Math.round(x * 2)} durationInFrames={90} layout="none"><Audio src={staticFile("sfx/whoosh.wav")} volume={0.14} /></Sequence>)}
    </AbsoluteFill>
  );
};

/** Cover, inside the 3:4 crop (y 240–1680). */
export const Pieces1Cover = () => {
  const xa = X(4.2) - 50, xb = X(17.6) + 50, sc = 920 / (xb - xa), cam = { s: sc, x: 80 - xa * sc, y: 1010 - (NH / 2) * sc };
  return (
    <AbsoluteFill style={{ fontFamily: sans, color: K.ivory, background: `radial-gradient(90% 60% at 50% 50%, #26201A, ${K.bg})` }}>
      <div style={{ position: "absolute", left: 80, right: 80, top: 300, display: "flex", flexDirection: "column", alignItems: "center", gap: 24 }}>
        <div style={{ padding: "10px 26px", borderRadius: 999, fontSize: 32, fontWeight: 900, color: K.ink, backgroundColor: K.gold }}>FRETBOARD DECODED #8</div>
        <div style={{ fontFamily: serif, fontSize: 116, fontWeight: 600, lineHeight: 1.02, textAlign: "center" }}>The whole neck:<br /><span style={{ color: K.gold }}>5 pieces.</span></div>
      </div>
      <div style={{ position: "absolute", left: 0, top: 0, width: NW, transformOrigin: "0 0", transform: `translate(${cam.x}px, ${cam.y}px) scale(${cam.s})` }}>
        <RealNeck from={0} to={20} width={NW} height={NH} left={0} top={0} tilt={8} numbers={false} overlay={
          <g>{SH.map((sh, k) => <g key={k}><path d={tilePath(sh)} fill={TINT[k]} fillOpacity={0.25} stroke={TINT[k]} strokeWidth={5} strokeLinejoin="round" />{upOf(sh).map(([s, fr]) => <circle key={`${s}-${fr}`} cx={X(fr)} cy={Y(s)} r={DR} fill={isRoot(s, fr) ? K.gold : K.ivory} stroke={TINT[k]} strokeWidth={4} />)}</g>)}</g>
        } />
      </div>
    </AbsoluteFill>
  );
};
