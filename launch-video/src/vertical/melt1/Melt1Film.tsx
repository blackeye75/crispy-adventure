import { Audio } from "@remotion/media";
import type { ReactNode } from "react";
import { AbsoluteFill, Easing, random, Sequence, staticFile, useCurrentFrame } from "remotion";
import { sans } from "../../theme";
import { pop } from "../aurora";
import { FollowCard } from "../motion";
import { card, P, PopChordBox, Sticker } from "../pop";
import { ProCaption, ProHeader, ring } from "../pro";
import script from "./script.json";
import timing from "./timing.json";

// Reel 59, Pattern #14: melt one note. A sus4 chord (root, 4th, 5th) resolves to major when the 4th falls a half step
// to the 3rd: Csus4 C F G → C E G, Fsus4 F B♭ C → F A C, Gsus4 G C D → G B D. The twist melts up: Csus2 (C D G) → C,
// the 2nd rising a whole step; chained Csus2 → Csus4 → C. Notes are drops of paint over jelly keys (an SVG goo filter):
// the moving drop slides one key and splashes; scenes change through a paint wipe. Guitar: Dsus4 xx0233 → D xx0232
// (high E string, fret 3 → 2), Asus4 x02230 → A x02220 (B string, fret 3 → 2).
// Rendered at 60 fps; timing is in 30 fps units (t = frame / 2). 90 bpm, a beat is 20 units.
// OWNER REVIEW: guitar fingering is not stated (positions only).

const B = 20;
const SHOW = 0, PATTERN = 9 * B, GUITAR = 22 * B, TWIST = 32 * B, WHY = 44 * B, END = 57 * B;
export const MELT1_FRAMES = END * 2;
const STARTS = [SHOW, PATTERN, GUITAR, TWIST, WHY];
const LEAD = [4, 6, 4, 6, 8];
const on = (i: number, p: number) => LEAD[i] + Math.round(timing[i].onsets[p] * 30);
const ASK = on(0, 1);
const MOVE = 10; // units a drop takes to slide

// chord events: [time, notes, the note that moves (from → to) or none, name]
type Ev = { at: number; notes: number[]; move?: [number, number]; name: string; label: string };
const V: Record<string, number[]> = { Csus4: [60, 65, 67], C: [60, 64, 67], Fsus4: [53, 58, 60], F: [53, 57, 60], Gsus4: [55, 60, 62], G: [55, 59, 62], Csus2: [60, 62, 67] };
const melt = (at: number, sus: string, maj: string, gap: number, n1 = "1", n2 = "2"): Ev[] => {
  const a = V[sus], b = V[maj], from = a.find((m) => !b.includes(m))!, to = b.find((m) => !a.includes(m))!;
  return [{ at, notes: a, name: sus, label: n1 }, { at: at + gap, notes: b, move: [from, to], name: maj, label: n2 }];
};
const EVENTS: Ev[] = [
  ...melt(0, "Csus4", "C", 20), ...melt(40, "Fsus4", "F", 20), ...melt(80, "Gsus4", "G", 20), { at: 120, notes: V.C, name: "C", label: "" },
  ...melt(PATTERN + 20, "Csus4", "C", 40, "", ""), ...melt(PATTERN + 100, "Fsus4", "F", 40, "", ""), ...melt(PATTERN + 180, "Gsus4", "G", 40, "", ""),
  ...melt(TWIST + 20, "Csus2", "C", 40, "", ""), { at: TWIST + 100, notes: V.Csus2, name: "Csus2", label: "" }, { at: TWIST + 140, notes: V.Csus4, move: [62, 65], name: "Csus4", label: "" }, { at: TWIST + 180, notes: V.C, move: [65, 64], name: "C", label: "" },
  ...melt(WHY, "Csus4", "C", 80, "", ""),
];
const evAt = (t: number) => [...EVENTS].reverse().find((e) => e.at <= t && !(e.at >= GUITAR && e.at < TWIST)) ?? EVENTS[0];
const HITS = EVENTS.map((e) => e.at);
const MELTS = EVENTS.filter((e) => e.move).map((e) => e.at);

// the keyboard: C3 to C5, jelly keys
const LO = 48, HI = 72, KX = 80, KW = 920, KY = 930, KH = 280;
const isBlack = (m: number) => [1, 3, 6, 8, 10].includes(m % 12);
const WHITES = Array.from({ length: HI - LO + 1 }, (_, i) => LO + i).filter((m) => !isBlack(m));
const WW = KW / WHITES.length, BW = WW * 0.6, BH = KH * 0.6;
const kx = (m: number) => (isBlack(m) ? KX + WHITES.indexOf(m - 1) * WW + WW - BW / 2 : KX + WHITES.indexOf(m) * WW);
const kmid = (m: number) => kx(m) + (isBlack(m) ? BW : WW) / 2;
const NAME = ["C", "D♭", "D", "E♭", "E", "F", "G♭", "G", "A♭", "A", "B♭", "B"];
const nm = (m: number) => NAME[m % 12];

/** Jelly keys: each struck key squashes and wobbles for a moment. */
const Keys = ({ t, lit, hitAt }: { t: number; lit: Record<number, string>; hitAt: Record<number, number> }) => {
  const wob = (m: number) => { const a = hitAt[m] === undefined ? 99 : t - hitAt[m]; return a >= 0 && a < 24 ? Math.exp(-a / 6) * Math.cos(a * 1.1) : 0; };
  const key = (m: number) => {
    const w = wob(m), black = isBlack(m), x = kx(m), width = black ? BW : WW, h = black ? BH : KH;
    return (
      <g key={m} transform={`translate(${x + width / 2} ${KY}) scale(${1 + 0.06 * w} ${1 - 0.05 * w}) translate(${-width / 2} 0)`}>
        <rect x={black ? 0 : 3} y={0} width={black ? width : width - 6} height={h} rx={black ? 10 : 16} fill={lit[m] ?? (black ? P.navy : P.white)} stroke={P.navy} strokeWidth={4} />
        {!black && lit[m] && <text x={width / 2} y={h - 30} textAnchor="middle" fontFamily={sans} fontWeight={900} fontSize={34} fill={P.white}>{nm(m)}</text>}
        {black && lit[m] && <text x={width / 2} y={h - 22} textAnchor="middle" fontFamily={sans} fontWeight={900} fontSize={24} fill={P.white}>{nm(m)}</text>}
      </g>
    );
  };
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      <rect x={KX - 14} y={KY - 18} width={KW + 28} height={KH + 32} rx={26} fill={P.navy} />
      <rect x={KX + 4} y={KY + KH + 6} width={KW} height={14} rx={7} fill="#000" opacity={0.15} />
      {WHITES.map(key)}
      {Array.from({ length: HI - LO + 1 }, (_, i) => LO + i).filter(isBlack).map(key)}
    </svg>
  );
};

/** The paint drops: one per sounding note, hanging over its key on a liquid stem. The moving one slides to its new key
 *  with a sag (or floats up, in the twist) and splashes. All drawn through a goo filter so touching shapes merge. */
const Drops = ({ t, ev, color, moveColor, up, hot, hotColor }: { t: number; ev: Ev; color: string; moveColor: string; up?: boolean; hot?: number; hotColor?: string }) => {
  const Y = 790, age = t - ev.at;
  const born = (m: number) => (ev.at === 0 || (ev.move && m === ev.move[1]) ? 1 : Math.min(1, Math.max(0, age / 6))); // frame 0 is a full poster
  const drops: { x: number; y: number; r: number; c: string; stem: boolean }[] = [];
  ev.notes.forEach((m) => {
    if (ev.move && m === ev.move[1]) return;
    const prev = EVENTS[EVENTS.indexOf(ev) - 1], kept = prev && prev.notes.includes(m);
    const r = 42 * (kept ? 1 : Easing.out(Easing.back(2.4))(born(m)));
    const breathe = 1 + 0.04 * Math.sin(t / 5 + m);
    drops.push({ x: kmid(m), y: Y + 4 * Math.sin(t / 9 + m) + (m === hot ? 10 * Math.max(0, Math.sin(t / 3)) : 0), r: r * breathe, c: m === hot && hotColor ? hotColor : color, stem: true });
  });
  let splash = -1;
  if (ev.move) {
    const [a, b] = ev.move, u = Math.min(1, Math.max(0, age / MOVE)), e = Easing.inOut(Easing.cubic)(u);
    const x = kmid(a) + (kmid(b) - kmid(a)) * e, sag = (up ? -110 : 70) * Math.sin(u * Math.PI);
    const stretch = 1 + 0.5 * Math.sin(u * Math.PI);
    drops.push({ x, y: Y + sag, r: 44 / Math.sqrt(stretch), c: moveColor, stem: u >= 1 });
    // the trail it leaves: small drops along the path that shrink away
    for (let k = 1; k <= 4; k++) {
      const uk = Math.max(0, u - k * 0.12), ek = Easing.inOut(Easing.cubic)(uk), life = Math.max(0, 1 - (age - k * 1.2) / 14);
      if (uk > 0 && life > 0) drops.push({ x: kmid(a) + (kmid(b) - kmid(a)) * ek, y: Y + (up ? -110 : 70) * Math.sin(uk * Math.PI) + 12 * k, r: (22 - k * 3) * life, c: moveColor, stem: false });
    }
    splash = age - MOVE;
  }
  const sp = splash >= 0 && splash < 16 && ev.move;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      <defs>
        <filter id="goo" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur in="SourceGraphic" stdDeviation={11} result="b" />
          <feColorMatrix in="b" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -10" result="g" />
          <feComposite in="SourceGraphic" in2="g" operator="atop" />
        </filter>
      </defs>
      <g filter="url(#goo)">
        {drops.map((d, i) => (
          <g key={i}>
            <circle cx={d.x} cy={d.y} r={Math.max(0, d.r)} fill={d.c} />
            {d.stem && d.r > 4 && <path d={`M ${d.x - d.r * 0.42} ${d.y} Q ${d.x - 7} ${(d.y + KY) / 2} ${d.x - 13} ${KY + 10} L ${d.x + 13} ${KY + 10} Q ${d.x + 7} ${(d.y + KY) / 2} ${d.x + d.r * 0.42} ${d.y} Z`} fill={d.c} />}
          </g>
        ))}
        {sp && ev.move && Array.from({ length: 8 }, (_, k) => {
          const a = (k / 8) * Math.PI * 2 + 0.3, d = 20 + splash * 7, rr = Math.max(0, 12 * (1 - splash / 16));
          return <circle key={k} cx={kmid(ev.move![1]) + Math.cos(a) * d} cy={Y + Math.sin(a) * d * 0.7} r={rr} fill={moveColor} />;
        })}
      </g>
      {drops.filter((d) => d.r > 20).map((d, i) => <ellipse key={i} cx={d.x - d.r * 0.32} cy={d.y - d.r * 0.38} rx={d.r * 0.26} ry={d.r * 0.16} fill="#fff" opacity={0.55} />)}
    </svg>
  );
};

/** A paint wipe: a sheet of paint pours down over the frame, with drips on its edge, and keeps going. */
const PaintWipe = ({ t, at, color }: { t: number; at: number; color: string }) => {
  const u = (t - at) / 22;
  if (u < 0 || u > 1) return null;
  const edge = -300 + 2600 * Easing.inOut(Easing.cubic)(u), top = edge - 2100;
  const pts = Array.from({ length: 28 }, (_, i) => {
    const x = (i / 27) * 1080, drip = random(`d${at}-${i}`) > 0.6 ? 90 + 160 * random(`l${at}-${i}`) : 0;
    return `L ${x} ${edge + 30 * Math.sin(i * 1.7 + at) + drip}`;
  });
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <filter id={`gw${at}`}><feGaussianBlur stdDeviation={14} /><feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -11" /></filter>
      </defs>
      <path d={`M 0 ${top} L 1080 ${top} L 1080 ${edge} ${pts.reverse().join(" ")} L 0 ${edge} Z`} fill={color} filter={`url(#gw${at})`} />
    </svg>
  );
};

/** Reel 59: Pattern #14. 9:16, 60 fps, 38 s. */
export const Melt1Film = () => {
  const t = useCurrentFrame() / 2;
  const scene = STARTS.filter((x) => t >= x).length - 1, start = STARTS[scene], f = t - start, len = (STARTS[scene + 1] ?? END) - start;
  const night = scene === 3, bg = night ? "#CFE6FF" : P.bg;
  const ev = evAt(t), age = t - ev.at;
  const held = night ? "#7A6CFF" : P.blue, mover = P.coral, landed = night ? "#2FB6FF" : P.mint;
  const lit: Record<number, string> = {};
  ev.notes.forEach((m) => (lit[m] = ev.move && m === ev.move[1] ? (age >= MOVE ? landed : P.white) : held));
  const prevEv = EVENTS[EVENTS.indexOf(ev) - 1];
  if (ev.move && age < MOVE) lit[ev.move[0]] = mover;
  const nextMove = EVENTS.find((e) => e.at > ev.at && e.move && e.at - ev.at <= 80);
  if (nextMove && nextMove.move && ev.notes.includes(nextMove.move[0]) && !(ev.move && ev.move[1] === nextMove.move[0] && age < MOVE)) lit[nextMove.move[0]] = mover; // the note about to melt
  const hotNote = Object.entries(lit).find(([m, c]) => c === mover && !(ev.move && Number(m) === ev.move[0]))?.[0];
  const hitAt: Record<number, number> = {};
  ev.notes.forEach((m) => (hitAt[m] = prevEv && prevEv.notes.includes(m) && ev.move ? -99 : ev.at));
  if (ev.move) hitAt[ev.move[1]] = ev.at + MOVE;
  const guitar = scene === 2;
  const tremble = scene === 4 && t < WHY + 80 ? 3 * Math.sin(t * 2.2) : 0;

  // the chord name pill above the drops
  const pill = !guitar && (
    <div style={{ position: "absolute", left: 80, right: 80, top: 632, display: "flex", justifyContent: "center", gap: 16, alignItems: "center" }}>
      {ev.label && <div style={{ ...card, width: 72, height: 72, borderRadius: 99, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 44, fontWeight: 900, color: P.navy, scale: String(ev.at === 0 ? 1 : pop(t, ev.at, 9, 220)) }}>{ev.label}</div>}
      <div style={{ ...card, padding: "8px 34px", fontSize: 60, fontWeight: 900, color: P.navy, scale: String(ev.at === 0 ? 1 : 0.9 + 0.1 * pop(t, ev.at, 9, 220)) }}>{ev.name.replace("sus", " sus")}</div>
    </div>
  );

  // guitar: the two shapes, the moving string marked
  const G = [
    { at: GUITAR + 20, name: "Dsus4", frets: ["x", "x", 0, 2, 3, 3] as (number | "x")[], to: { name: "D", frets: ["x", "x", 0, 2, 3, 2] as (number | "x")[] }, note: "high E string: fret 3 → 2" },
    { at: GUITAR + 100, name: "Asus4", frets: ["x", 0, 2, 2, 3, 0] as (number | "x")[], to: { name: "A", frets: ["x", 0, 2, 2, 2, 0] as (number | "x")[] }, note: "B string: fret 3 → 2" },
  ];
  const gi = t >= G[1].at - 6 ? 1 : 0, gnow = G[gi], resolved = t >= gnow.at + 40;
  const guitarStage = guitar && (
    <div style={{ position: "absolute", left: 80, right: 80, top: 640, display: "flex", flexDirection: "column", alignItems: "center", gap: 32 }}>
      <div style={{ display: "flex", gap: 32, alignItems: "center", scale: String(pop(t, gnow.at - 6, 11, 190)) }}>
        <PopChordBox name={gnow.name} frets={gnow.frets} on={!resolved} />
        <div style={{ fontSize: 72, fontWeight: 900, color: P.navy }}>→</div>
        <PopChordBox name={gnow.to.name} frets={gnow.to.frets} on={resolved} style={{ rotate: resolved ? `${-2 * Math.exp(-(t - gnow.at - 40) / 6)}deg` : "0deg" }} />
      </div>
      <div style={{ ...card, backgroundColor: P.coral, color: P.white, padding: "14px 32px", fontSize: 44, fontWeight: 900 }}>{gnow.note}</div>
    </div>
  );

  const T = (a: ReactNode, at: number, size = 100, key?: string) => {
    const s = pop(t, at, 9, 200);
    return <div key={key} style={{ position: "absolute", left: 80, right: 80, top: 290, height: 270, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", fontSize: size, fontWeight: 900, lineHeight: 1.02, letterSpacing: -2, color: P.navy, scale: String(0.85 + 0.15 * s), rotate: `${(1 - s) * -4}deg` }}><div>{a}</div></div>;
  };
  const coral = (x: ReactNode) => <span style={{ color: P.coral }}>{x}</span>;
  const title = scene === 0 ? (t < ASK ? T(<>One note {coral("melts.")}<br />Instant pro sound.</>, -20, 96) : T(<>Before or after?<br />{coral("Comment 1 or 2 👇")}</>, ASK, 92, "ask"))
    : scene === 1 ? T(<>Melt it {coral("one key down.")}</>, PATTERN + 4, 100)
    : scene === 2 ? T(<>Same melt on {coral("guitar.")}</>, GUITAR + 4, 100)
    : scene === 3 ? T(<>The twist:<br /><span style={{ color: "#5B4CFF" }}>melt up.</span></>, TWIST + 4, 110)
    : T(<>Here’s {coral("why.")}</>, WHY + 8, 110);

  const whyCards = scene === 4 && (
    <div style={{ position: "absolute", left: 80, right: 80, top: 1252, display: "flex", justifyContent: "center", gap: 24 }}>
      {[["hold = tension", on(4, 2) - 4, P.white], ["fall = relief", on(4, 2) + 40, P.mint]].map(([s, at, c]) => (
        f >= (at as number) && <div key={s as string} style={{ ...card, backgroundColor: c as string, color: P.navy, padding: "14px 28px", fontSize: 44, fontWeight: 900, scale: String(pop(f, at as number, 9, 200)), opacity: f > on(4, 2) + 110 ? 0 : 1 }}>{s as string}</div>
      ))}
    </div>
  );

  const S = ({ x, name, volume }: { x: number; name: string; volume: number }) => <Sequence from={Math.max(0, Math.round(x * 2))} durationInFrames={120} layout="none"><Audio src={staticFile(`sfx/${name}.wav`)} volume={volume} /></Sequence>;
  const kick = 1 + 0.02 * ring(t, HITS, 4);

  return (
    <AbsoluteFill style={{ fontFamily: sans, color: P.navy, overflow: "hidden", backgroundColor: bg }}>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 55% at 50% 52%, ${night ? "#EAF4FF" : P.bg2}, transparent 70%)` }} />
      <AbsoluteFill style={{ scale: String(kick), translate: `${tremble}px 0`, transformOrigin: "50% 55%" }}>
        {guitar ? guitarStage : (
          <>
            <Drops t={t} ev={ev} color={held} moveColor={ev.move && age >= MOVE ? landed : mover} up={night && ev.move !== undefined && ev.move[1] > ev.move[0]} hot={hotNote === undefined ? undefined : Number(hotNote)} hotColor={mover} />
            <Keys t={t} lit={lit} hitAt={hitAt} />
            {pill}
          </>
        )}
      </AbsoluteFill>
      {scene === 1 && <div style={{ position: "absolute", left: 0, right: 0, top: 1250, display: "flex", justifyContent: "center" }}><Sticker f={f} at={4 * B} bg={P.coral} tilt={-3} style={{ fontSize: 44, padding: "10px 32px" }}>🔖 Save this</Sticker></div>}
      {whyCards}
      {title}
      {scene === 4 && <FollowCard f={f} at={on(4, 2) + 120} next="Pattern #15" ink={P.navy} paper={P.white} accent={P.coral} top={1236} />}
      {[PATTERN, GUITAR, TWIST, WHY].map((x, i) => <PaintWipe key={x} t={t} at={x - 16} color={[P.coral, P.blue, "#7A6CFF", P.coral][i]} />)}

      <ProHeader tag="PATTERN #14" level="EASY" promise={scene >= 4 ? "the answer ↓" : scene === 0 ? "comment 1 or 2 👇" : "save it 🔖"} chapters={["Hear it", "Piano", "Guitar", "Melt up", "Why"]} chapter={scene} f={f} len={len} fg={P.navy}
        level01={0.35 + 0.65 * ring(t, HITS, 5)} />
      <ProCaption line={script[scene]} timing={timing[scene]} f={f} lead={LEAD[scene]} len={len} stick={night ? "#5B4CFF" : P.coral} />

      <Audio src={staticFile("vertical/melt1/seg-song.wav")} volume={(v) => (v / 2 < PATTERN ? 0.8 : v / 2 >= WHY ? 0.42 : 0.55) * Math.min(1, (END * 2 - v) / 60)} />
      {STARTS.map((x, i) => <Sequence key={i} from={Math.round((x + LEAD[i]) * 2)} layout="none"><Audio src={staticFile(`vertical/melt1/vo-${i + 1}.wav`)} volume={0.95} /></Sequence>)}
      {MELTS.map((x) => <S key={x} x={x + MOVE - 1} name="drip" volume={x < PATTERN ? 0.3 : 0.24} />)}
      {MELTS.filter((x) => x >= PATTERN && x < GUITAR).map((x) => <S key={`s${x}`} x={x + MOVE} name="sub" volume={0.22} />)}
      {[PATTERN, GUITAR, TWIST, WHY].map((x) => <S key={`w${x}`} x={x - 16} name="swish" volume={0.24} />)}
      <S x={PATTERN + 4 * B} name="pop" volume={0.24} />
      <S x={WHY + on(4, 2) + 144} name="pop" volume={0.3} />
    </AbsoluteFill>
  );
};

/** Cover, inside the 3:4 crop (y 240–1680). */
export const Melt1Cover = () => {
  const ev = EVENTS[1];
  return (
    <AbsoluteFill style={{ fontFamily: sans, color: P.navy, backgroundColor: P.bg }}>
      <div style={{ position: "absolute", left: 80, right: 80, top: 320, display: "flex", flexDirection: "column", alignItems: "center", gap: 28 }}>
        <div style={{ ...card, padding: "10px 28px", fontSize: 34, fontWeight: 900 }}>PATTERN #14</div>
        <div style={{ fontSize: 120, fontWeight: 900, lineHeight: 1, letterSpacing: -3, textAlign: "center" }}>Melt <span style={{ color: P.coral }}>one note.</span></div>
      </div>
      <Drops t={ev.at + 4} ev={ev} color={P.blue} moveColor={P.coral} />
      <Keys t={999} lit={{ 60: P.blue, 65: P.coral, 67: P.blue, 64: P.white }} hitAt={{}} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1300, display: "flex", justifyContent: "center" }}>
        <div style={{ ...card, backgroundColor: P.coral, color: P.white, padding: "14px 34px", fontSize: 52, fontWeight: 900 }}>Instant pro sound</div>
      </div>
    </AbsoluteFill>
  );
};
