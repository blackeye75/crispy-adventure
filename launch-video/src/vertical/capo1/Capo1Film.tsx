import { Audio } from "@remotion/media";
import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, Easing, interpolate, random, Sequence, staticFile, useCurrentFrame } from "remotion";
import { LINEAR, sans } from "../../theme";
import { pop } from "../aurora";
import { FollowCard, Ground, Mono } from "../motion";
import { E, EdCaption, EdHeader } from "../editorial";
import { dotX, fretX, midiAt, RealNeck, type FretDot } from "../fretboard";
import { noteName } from "../neck1/Neck1Reel";
import script from "./script.json";
import timing from "./timing.json";

// Reel 58, Fretboard decoded #7: the capo. A capo is a moving nut: each fret it moves up raises every string, so every
// chord shape, by a half step. G shape at capo 2 sounds A, at capo 5 sounds C. The twist: two guitars in one key with
// different shapes (open G C D G against the C F G C shapes at capo 7, the same chords higher up). Each capo fret is its
// own colour world, a ghost dial of the 12 keys clicks round with the capo, the clamp lands with a dolly-zoom kick and
// the key change in the song whips across with a colour split. Sound: real guitar samples, the shape's notes plus the
// capo fret. Rendered at 60 fps; timing is in 30 fps units (t = frame / 2). 90 bpm, a beat is 20 units.
// OWNER REVIEW: where to place the capo behind the fret and how tight; fingering of the shapes is not stated.

const B = 20;
const HOOK = 0, RULE = 7 * B, SONG = 16 * B, TWIST = 25 * B, PRACTICE = 37 * B, WHY = 44 * B, END = 57 * B;
export const CAPO1_FRAMES = END * 2;
const STARTS = [HOOK, RULE, SONG, TWIST, PRACTICE, WHY];
const LEAD = [4, 4, 4, 4, 4, 8];
const sec = (i: number) => Math.ceil(timing[i].seconds * 30);
const on = (i: number, p: number) => Math.round(timing[i].onsets[p] * 30);
const ASK = LEAD[0] + on(0, 1);
const CUE = timing[5].onsets.map((s) => LEAD[5] + Math.round(s * 30));

// shapes: string → fret above the capo (as in the arrangement)
const SH: Record<string, Record<number, number>> = { G: { 6: 3, 5: 2, 4: 0, 3: 0, 2: 0, 1: 3 }, C: { 5: 3, 4: 2, 3: 0, 2: 1, 1: 0 }, D: { 4: 0, 3: 2, 2: 3, 1: 2 }, F: { 4: 3, 3: 2, 2: 1, 1: 1 } };
const DIAL = ["C", "D♭", "D", "E♭", "E", "F", "F♯", "G", "A♭", "A", "B♭", "B"];
const ROOT = { G: 7, C: 0, D: 2, F: 5 } as Record<string, number>;
const sounds = (shape: string, capo: number) => DIAL[(ROOT[shape] + capo) % 12];

// every strum: [time, shape, capo, which neck (0 one guitar; 1 and 2 the twist's guitars)]
type Strum = [number, string, number, number];
const STRUMS: Strum[] = [
  [0, "G", 0, 0], [40, "G", 2, 0], [80, "G", 5, 0],
  [RULE + 60, "G", 1, 0], [RULE + 80, "G", 2, 0], [RULE + 100, "G", 3, 0], [RULE + 140, "G", 2, 0],
  ...["G", "C", "D", "G"].map((c, i): Strum => [SONG + i * B, c, 0, 0]), ...["G", "C", "D", "G"].map((c, i): Strum => [SONG + 100 + i * B, c, 3, 0]),
  [TWIST, "G", 0, 1], [TWIST + 40, "C", 7, 2],
  ...[["G", "C"], ["C", "F"], ["D", "G"], ["G", "C"]].flatMap(([a, b], i): Strum[] => [[TWIST + 80 + i * 40, a, 0, 1], [TWIST + 80 + i * 40, b, 7, 2]]),
  [PRACTICE, "G", 2, 0], [PRACTICE + 40, "G", 4, 0], [PRACTICE + 80, "G", 5, 0],
  ...["G", "C", "D", "G"].map((c, i): Strum => [WHY + i * 4 * B, c, 2, 0]),
];
const lastStrum = (t: number, neck: number) => [...STRUMS].reverse().find((s) => s[3] === neck && s[0] <= t);

// the capo on the single neck: [time it lands, fret]; 0 = off the neck
const CAPO: [number, number][] = [[0, 0], [40, 2], [80, 5], [RULE + 20, 0], [RULE + 60, 1], [RULE + 80, 2], [RULE + 100, 3], [RULE + 140, 2], [SONG, 0], [SONG + 96, 3], [PRACTICE - 10, 0], [PRACTICE, 2], [PRACTICE + 40, 4], [PRACTICE + 80, 5], [WHY, 2]];
const MOVE = 7; // units from pick-up to landing
/** Where the capo is: its fret (fractional while sliding), its lift (px above the neck) and a squash after landing. */
const capoAt = (t: number) => {
  const k = CAPO.filter(([at]) => t >= at - MOVE).length - 1, [at, fret] = CAPO[Math.max(0, k)], prev = k > 0 ? CAPO[k - 1][1] : 0;
  const u = Math.min(1, Math.max(0, (t - (at - MOVE)) / MOVE)), age = t - at;
  const squash = age >= 0 && age < 12 ? 0.22 * Math.exp(-age / 3) * Math.cos(age * 0.9) : 0;
  if (prev === 0 && fret > 0) return { fret, lift: 420 * (1 - Easing.in(Easing.cubic)(u)), squash, on: true };
  if (fret === 0) return { fret: prev, lift: 420 * Easing.in(Easing.cubic)(u), squash: 0, on: prev > 0 && u < 1 };
  return { fret: prev + (fret - prev) * Easing.inOut(Easing.back(1.6))(u), lift: 40 * Math.sin(u * Math.PI), squash, on: true };
};
const LANDS = CAPO.filter(([, f]) => f > 0).map(([at]) => at);

const NECK = { to: 11, width: 920 };
const geo = (height: number) => ({ from: 0, to: NECK.to, width: NECK.width, height });

/** The capo, drawn in neck coordinates: a rubber bar just behind the fret wire with a steel clamp over the top. */
const CapoBar = ({ fret, lift, squash, height, glow }: { fret: number; lift: number; squash: number; height: number; glow: string }) => {
  const g = geo(height), x = fretX(g, fret) - 34, w = 30;
  return (
    <g transform={`translate(${x + w / 2} ${-lift + height / 2}) scale(${1 + squash * 0.6} ${1 - squash}) translate(${-w / 2} ${-height / 2})`}>
      <rect x={-8} y={-30} width={w + 16} height={height + 60} rx={14} fill={glow} opacity={0.35} filter="url(#glow)" />
      <rect x={0} y={-22} width={w} height={height + 44} rx={10} fill="#16171B" stroke="#3B3E46" strokeWidth={3} />
      <rect x={4} y={-18} width={6} height={height + 36} rx={3} fill="#fff" opacity={0.18} />
      <rect x={-10} y={-44} width={w + 20} height={30} rx={8} fill="url(#nickel)" />
      <rect x={-6} y={-40} width={w + 12} height={6} rx={3} fill="#fff" opacity={0.5} />
    </g>
  );
};

const shapeDots = (shape: string, capo: number, k = 1): FretDot[] =>
  Object.entries(SH[shape]).filter(([, f]) => f > 0).map(([s, f]) => ({ s: Number(s), fret: capo + f, c: E.accent, ink: E.paper, label: noteName(midiAt(Number(s), Math.round(capo) + f)), scale: k, ring: true }));

/** The ghost dial of the 12 keys, behind everything; the key at the top is the one the G shape sounds. */
const Dial = ({ turn, scale, hue }: { turn: number; scale: number; hue: number }) => (
  <div style={{ position: "absolute", left: 540 - 760, top: 1060 - 760, width: 1520, height: 1520, rotate: `${-turn * 30}deg`, scale: String(scale) }}>
    <svg width={1520} height={1520} style={{ position: "absolute", inset: 0 }}>
      <circle cx={760} cy={760} r={640} fill="none" stroke={`hsl(${hue} 70% 70%)`} strokeOpacity={0.12} strokeWidth={3} />
      {Array.from({ length: 60 }, (_, i) => <line key={i} x1={760} y1={760 - 640} x2={760} y2={760 - (i % 5 === 0 ? 600 : 620)} transform={`rotate(${i * 6} 760 760)`} stroke={`hsl(${hue} 70% 75%)`} strokeOpacity={0.14} strokeWidth={i % 5 === 0 ? 5 : 2} />)}
    </svg>
    {DIAL.map((n, i) => {
      const a = ((i - 7) * 30 * Math.PI) / 180; // G at the top when turn is 0
      return <div key={n} style={{ position: "absolute", left: 760 + Math.sin(a) * 520 - 100, top: 760 - Math.cos(a) * 520 - 70, width: 200, height: 140, textAlign: "center", fontFamily: sans, fontWeight: 900, fontSize: 112, color: `hsl(${hue} 70% 75%)`, opacity: 0.1, rotate: `${(i - 7) * 30}deg` }}>{n}</div>;
    })}
  </div>
);

/** Reel 58: Fretboard decoded #7. 9:16, 60 fps, 38 s. */
export const Capo1Film = () => {
  const t = useCurrentFrame() / 2;
  const scene = STARTS.filter((x) => t >= x).length - 1, start = STARTS[scene], f = t - start, len = (STARTS[scene + 1] ?? END) - start;
  const capo = capoAt(t), twin = scene === 3;
  const keyNow = twin ? 0 : capo.on ? capo.fret * (capo.lift > 60 ? 1 - capo.lift / 420 : 1) : 0; // glides as the capo drops or lifts

  // the colour world: the hue turns one notch per capo fret, and the dial turns with it (with a pull-back first)
  const hue = 28 + 30 * keyNow;
  const sinceLand = Math.min(...LANDS.map((x) => (t >= x ? t - x : 99)));
  const kick = sinceLand < 20 ? Math.exp(-sinceLand / 5) : 0; // the clamp hit: neck pushes in while the dial pulls back (dolly zoom)

  // the whip-pan into capo 3 in the song: out to the left, in from the right, with an RGB split
  const whip = interpolate(t, [SONG + 88, SONG + 104], [0, 1], LINEAR);
  const whipX = whip > 0 && whip < 1 ? (whip < 0.5 ? -1400 * Easing.in(Easing.cubic)(whip * 2) : 1400 * (1 - Easing.out(Easing.cubic)((whip - 0.5) * 2))) : 0;
  const split = whip > 0 && whip < 1 ? Math.sin(whip * Math.PI) : 0;
  const rgb = (k: number): CSSProperties => (k > 0.02 ? { filter: `drop-shadow(${k * 40}px 0 0 rgba(255,40,100,0.75)) drop-shadow(${-k * 40}px 0 0 rgba(40,210,255,0.75)) blur(${k * 5}px)` } : {});

  // strings ring after each strum
  const pluckFor = (neck: number) => {
    const s = lastStrum(t, neck);
    if (!s || t - s[0] > 30) return {};
    const shape = SH[s[1]], out: Record<number, number> = {};
    Object.keys(shape).forEach((k) => (out[Number(k)] = (t - s[0]) * 2 - (6 - Number(k)) * 0.7));
    return out;
  };
  const main = lastStrum(t, 0) ?? STRUMS[0];
  const shapeNow = scene === 1 && t < RULE + 60 ? "G" : main[1];
  const strumKick = (neck: number) => { const s = lastStrum(t, neck); return s && t - s[0] < 12 ? Math.exp(-(t - s[0]) / 4) : 0; };

  const H = scene === 5 ? 240 : scene === 4 ? 250 : 290, TOP = scene === 5 ? 900 : scene === 4 ? 960 : 930;
  const neck = (
    <div style={{ position: "absolute", inset: 0, translate: `${whipX}px 0`, scale: String(1 + 0.05 * kick + 0.012 * strumKick(0)), transformOrigin: "50% 60%", ...rgb(split) }}>
      <RealNeck top={TOP} height={H} to={NECK.to} tilt={14 + 4 * Math.sin(t / 50)} turn={-4 + 3 * Math.sin(t / 70)} dots={shapeDots(shapeNow, capo.on ? capo.fret : 0)}
        pluck={pluckFor(0)} dimStrings={Object.keys(SH[shapeNow]).length === 6 ? [] : [6, 5, 4, 3, 2, 1].filter((s) => SH[shapeNow][s] === undefined)}
        overlay={
          <>
            {scene === 1 && !capo.on && <rect x={64} y={-10} width={22} height={H + 20} rx={4} fill={E.accent} opacity={0.5 + 0.3 * Math.sin(t / 3)} filter="url(#glow)" />}
            {scene === 5 && <rect x={64} y={-6} width={fretX(geo(H), 2) - 70} height={H + 12} fill="#000" opacity={interpolate(f, [CUE[1] - 4, CUE[1] + 8], [0, 0.55], LINEAR)} />}
            {capo.on && <CapoBar fret={capo.fret} lift={capo.lift} squash={capo.squash} height={H} glow={`hsl(${hue} 90% 60%)`} />}
          </>
        } />
    </div>
  );

  // twin necks for the twist
  const twinNeck = (n: 1 | 2, top: number) => {
    const s = lastStrum(t, n), shape = s ? s[1] : n === 1 ? "G" : "C", cp = n === 1 ? 0 : 7, h = 200;
    return (
      <div key={n} style={{ position: "absolute", inset: 0, scale: String(1 + 0.02 * strumKick(n)), opacity: n === 2 ? interpolate(f, [24, 34], [0, 1], LINEAR) : 1, translate: `${n === 2 ? 60 * (1 - pop(f, 24)) : 0}px 0` }}>
        <RealNeck top={top} height={h} to={NECK.to} tilt={16} turn={n === 1 ? -6 : 6} numbers={false} dots={s ? shapeDots(shape, cp) : []} pluck={pluckFor(n)}
          overlay={cp > 0 ? <CapoBar fret={cp} lift={0} squash={0} height={h} glow={`hsl(${28 + 30 * 7} 90% 60%)`} /> : undefined} />
        <div style={{ position: "absolute", left: 80, top: top - 64, display: "flex", gap: 16, alignItems: "center" }}>
          <Mono c={E.paper} size={22} dot={n === 1 ? E.accent : `hsl(${28 + 210} 90% 65%)`}>{n === 1 ? "Guitar 1 · open" : "Guitar 2 · capo 7"}</Mono>
          {s && <div style={{ fontSize: 30, fontWeight: 800, color: E.paper }}>{shape} shape <span style={{ opacity: 0.5 }}>→</span> <span style={{ color: E.accent }}>{sounds(shape, cp)}</span></div>}
        </div>
      </div>
    );
  };
  const sparkle = twin && t >= TWIST + 80 && t < TWIST + 240 && (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      {Array.from({ length: 36 }, (_, i) => {
        const born = TWIST + 80 + (i * 160) / 36, age = t - born;
        if (age < 0 || age > 24) return null;
        const x = 120 + random(`sx${i}`) * 840, y = 620 + random(`sy${i}`) * 640, r = 3 + 9 * Math.sin((age / 24) * Math.PI);
        return <path key={i} d={`M ${x} ${y - r * 2} L ${x + r * 0.5} ${y - r * 0.5} L ${x + r * 2} ${y} L ${x + r * 0.5} ${y + r * 0.5} L ${x} ${y + r * 2} L ${x - r * 0.5} ${y + r * 0.5} L ${x - r * 2} ${y} L ${x - r * 0.5} ${y - r * 0.5} Z`} fill="#FFF6D8" opacity={0.85} />;
      })}
    </svg>
  );

  // the sum above the neck: [shape] + [capo] = [key]
  const showSum = scene === 0 || scene === 1 || scene === 2 || scene === 4;
  const capoShown = capo.on ? Math.round(capo.fret) : 0;
  const Card = ({ top: label, big, accent, k }: { top: string; big: ReactNode; accent?: boolean; k: number }) => (
    <div style={{ width: 232, height: 200, borderRadius: 24, backgroundColor: accent ? E.accent : "rgba(239,233,221,0.06)", border: `3px solid ${accent ? E.accent : "rgba(239,233,221,0.3)"}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 4, scale: String(k) }}>
      <Mono c={E.paper} size={20} style={{ opacity: 0.8 }}>{label}</Mono>
      <div style={{ fontSize: 112, fontWeight: 900, lineHeight: 1, color: E.paper, letterSpacing: -2 }}>{big}</div>
    </div>
  );
  const sumKick = 1 + 0.08 * kick;
  const sum = showSum && (
    <div style={{ position: "absolute", left: 80, right: 80, top: 640, height: 200, display: "flex", justifyContent: "center", alignItems: "center", gap: 20 }}>
      <Card top="SHAPE" big={shapeNow} k={1} />
      <div style={{ fontSize: 64, fontWeight: 900, color: E.paper, opacity: 0.6 }}>+</div>
      <Card top="CAPO" big={capoShown} k={sumKick} />
      <div style={{ fontSize: 64, fontWeight: 900, color: E.paper, opacity: 0.6 }}>=</div>
      <Card top="SOUNDS" big={sounds(shapeNow, capoShown)} accent k={sumKick} />
    </div>
  );
  const halfStep = scene === 1 && [RULE + 60, RULE + 80, RULE + 100].map((x, i) => {
    const age = t - x;
    if (age < 0 || age > 18) return null;
    return <div key={i} style={{ position: "absolute", left: 80 + dotX(geo(H), i + 1) - 50, top: TOP - 90 - age * 3, width: 100, textAlign: "center", fontSize: 44, fontWeight: 900, color: E.accent, opacity: 1 - age / 18 }}>+½</div>;
  });

  const T = (a: ReactNode, at: number, size = 100, key?: string, h = 270) => {
    const s = pop(t, at, 11, 190);
    return <div key={key} style={{ position: "absolute", left: 80, right: 80, top: 290, height: h, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", fontSize: size, fontWeight: 900, lineHeight: 1.0, letterSpacing: -2, color: E.paper, scale: String(0.9 + 0.1 * s), opacity: Math.min(1, s * 1.6) }}><div>{a}</div></div>;
  };
  const title = scene === 0 ? (t < ASK ? T(<>Same shape.<br /><span style={{ color: E.accent }}>Higher song.</span></>, -20, 112) : T(<>Where’s your capo?<br /><span style={{ color: E.accent }}>Comment the fret 👇</span></>, ASK, 84, "ask"))
    : scene === 1 ? T(<>A capo is a<br /><span style={{ color: E.accent }}>moving nut.</span></>, RULE)
    : scene === 2 ? T(<>Keep the shapes.<br /><span style={{ color: E.accent }}>Move the song.</span></>, SONG, 92)
    : scene === 3 ? T(<>The pro trick:<br /><span style={{ color: E.accent }}>two guitars.</span></>, TWIST, 100)
    : scene === 4 ? T(<>Your turn.</>, PRACTICE, 104, undefined, 150)
    : T(<>Here’s <span style={{ color: E.accent }}>why.</span></>, WHY + 8, 120);

  const whyLines = scene === 5 && (
    <div style={{ position: "absolute", left: 80, right: 80, top: 620, display: "flex", flexDirection: "column", gap: 20 }}>
      {[["Every string, same amount shorter", CUE[1]], ["→ every chord rises together", CUE[2]], ["→ the shapes stay the same", CUE[2] + 40]].map(([s, at], i) => {
        const k = pop(f, at as number - 4, 12, 180);
        return <div key={i} style={{ fontSize: 50, fontWeight: 800, color: i === 0 ? E.paper : E.accent, opacity: Math.min(1, k * 1.5) * (f > CUE[2] + 100 ? 0.4 : 1), translate: `${(1 - k) * 60}px 0` }}>{s as string}</div>;
      })}
    </div>
  );
  const practice = scene === 4 && (
    <div style={{ position: "absolute", left: 80, right: 80, top: 456, display: "flex", justifyContent: "center", gap: 16 }}>
      {["G  C  D", "capo 2 · 4 · 5", "sing along"].map((r, i) => {
        const k = pop(f, 6 + i * 14, 12, 180);
        return <div key={r} style={{ padding: "18px 26px", borderRadius: 18, backgroundColor: i === 1 ? E.accent : "rgba(239,233,221,0.08)", border: `3px solid ${i === 1 ? E.accent : "rgba(239,233,221,0.3)"}`, fontSize: 36, fontWeight: 800, color: E.paper, scale: String(k), whiteSpace: "nowrap" }}><span style={{ opacity: 0.6, marginRight: 10 }}>{i + 1}</span>{r}</div>;
      })}
    </div>
  );
  const save = scene === 4 && f > 30 && <div style={{ position: "absolute", right: 80, top: 1288, padding: "12px 24px", borderRadius: 12, backgroundColor: E.paper, color: E.ink, fontSize: 34, fontWeight: 900, rotate: "4deg", scale: String(pop(f, 30, 9, 200)), boxShadow: `6px 6px 0 ${E.accent}` }}>Save this 🔖</div>;

  const cap = { text: script[scene].show, f, len, voice: LEAD[scene] + sec(scene) };
  const S = ({ x, name, volume }: { x: number; name: string; volume: number }) => <Sequence from={Math.max(0, Math.round(x * 2))} durationInFrames={120} layout="none"><Audio src={staticFile(`sfx/${name}.wav`)} volume={volume} /></Sequence>;

  return (
    <AbsoluteFill style={{ fontFamily: sans, color: E.paper, overflow: "hidden", backgroundColor: "#0E0E11" }}>
      <Ground c="#0E0E11" frame={useCurrentFrame()} grain={0.07} />
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 95% 62% at 50% 58%, hsl(${hue} 85% 45% / 0.55), transparent 72%)`, mixBlendMode: "screen" }} />
      <Dial turn={keyNow} scale={1 + 0.1 * kick} hue={hue} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 75% 65% at 50% 52%, transparent 55%, rgba(0,0,0,0.6))" }} />
      {twin ? <>{twinNeck(1, 660)}{twinNeck(2, 1010)}{sparkle}</> : neck}
      {sum}
      {halfStep}
      {whyLines}
      {practice}
      {save}
      {title}
      {scene === 5 && <FollowCard f={f} at={CUE[2] + 60} next="Fretboard decoded #8" ink={E.ink} paper={E.paper} accent={E.accent} top={1236} />}

      <EdHeader tag="FRETBOARD DECODED #7" note={["comment your fret 👇", "half steps", "fit your voice", "two guitars", "your turn 🎸", "the answer ↓"][scene]} chapters={["Hook", "The rule", "Songs", "2 guitars", "Your turn", "Why"]} chapter={scene} progress={(f + 1) / len} dark />
      <EdCaption dark {...cap} />

      <Audio src={staticFile("vertical/capo1/seg-song.wav")} volume={(v) => (v / 2 >= WHY ? 0.4 : 0.55) * Math.min(1, (END * 2 - v) / 60)} />
      {STARTS.map((x, i) => <Sequence key={i} from={Math.round((x + LEAD[i]) * 2)} layout="none"><Audio src={staticFile(`vertical/capo1/vo-${i + 1}.wav`)} volume={0.95} /></Sequence>)}
      {LANDS.map((x) => <S key={x} x={x - 0.5} name="clamp" volume={x === 40 ? 0.55 : 0.32} />)}
      <S x={40} name="sub" volume={0.4} />
      {[RULE + 20, SONG, PRACTICE - 10].map((x) => <S key={x} x={x - 6} name="swish" volume={0.18} />)}
      <S x={SONG + 86} name="whoosh" volume={0.36} />
      <S x={TWIST - 12} name="riser" volume={0.22} />
      <S x={TWIST + 80} name="ding" volume={0.14} />
      {[6, 20, 34].map((x) => <S key={x} x={PRACTICE + x} name="pop" volume={0.18} />)}
      <S x={PRACTICE + 30} name="pop" volume={0.24} />
      <S x={WHY + CUE[2] + 84} name="pop" volume={0.3} />
    </AbsoluteFill>
  );
};

/** Cover, inside the 3:4 crop (y 240–1680). */
export const Capo1Cover = () => {
  const H = 290;
  return (
    <AbsoluteFill style={{ fontFamily: sans, color: E.paper, backgroundColor: "#0E0E11" }}>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 90% 60% at 50% 58%, hsl(88 80% 42% / 0.42), transparent 70%)` }} />
      <Dial turn={2} scale={1} hue={88} />
      <div style={{ position: "absolute", left: 80, right: 80, top: 330, display: "flex", flexDirection: "column", alignItems: "center", gap: 28 }}>
        <div style={{ padding: "10px 26px", borderRadius: 999, fontSize: 32, fontWeight: 900, color: E.ink, backgroundColor: E.paper }}>FRETBOARD DECODED #7</div>
        <div style={{ fontSize: 120, fontWeight: 900, lineHeight: 1, letterSpacing: -3, textAlign: "center" }}>Same shape.<br /><span style={{ color: E.accent }}>Any key.</span></div>
      </div>
      <RealNeck top={930} height={H} to={NECK.to} tilt={16} turn={-4} dots={shapeDots("G", 2)} overlay={<CapoBar fret={2} lift={0} squash={0} height={H} glow="hsl(88 90% 60%)" />} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1360, display: "flex", justifyContent: "center" }}>
        <div style={{ padding: "16px 34px", borderRadius: 18, backgroundColor: E.accent, fontSize: 48, fontWeight: 900 }}>G shape + capo 2 = A</div>
      </div>
    </AbsoluteFill>
  );
};
