import { Audio } from "@remotion/media";
import type { ReactNode } from "react";
import { AbsoluteFill, Easing, interpolate, random, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import { LINEAR, sans } from "../../theme";
import { FollowCard } from "../motion";
import { E, EdCaption, EdHeader } from "../editorial";
import script from "./script.json";
import timing from "./timing.json";

// Reel 64, Christmas in notes #2: Santa's route. The first line of Joy to the World (public domain) is the C major scale
// walking down, C B A G F E D C. The houses are white keys standing up, as tall as their pitch, so the two half steps
// (C-B and F-E) are the two close roofs. On one guitar string a half step is one fret, a whole step two. Twist: start on G
// and the same gaps need one black key, F sharp. Why: whole, whole, half, whole, whole, whole, half.
// Experimental (REEL-VIRAL §7e), minimal: world, one night skyline; material, line-drawn snow and a red dot with a gold
// trail; transition, none: the trail carries the eye from scene to scene.
// Rendered at 60 fps; timing is in 30 fps units (t = frame / 2). 100 bpm in 4/4, a beat is 18 units.
// OWNER REVIEW: the Joy to the World rhythm; the B-string frets (positions only).

const B = 18;
const HOOK = 0, ANSWER = 8 * B, SLOW = 22 * B, GUIT = 31 * B, TWIST = 39 * B, WHY = 53 * B, END = 66 * B;
export const SANTA1_FRAMES = END * 2;
const STARTS = [HOOK, ANSWER, SLOW, TWIST, WHY];
const LEAD = [4, 4, 4, 4, 8];
const sec = (i: number) => Math.ceil(timing[i].seconds * 30);
const on = (i: number, p: number) => LEAD[i] + Math.round(timing[i].onsets[p] * 30);
const ASK = on(0, 1);
const GOLD = "#F6C35B", RED = "#E63946", SKY = "#0A1030";

const JOY = [0, 1, 1.75, 2, 3.5, 4, 5, 6]; // onsets in beats
const CNOTES = [72, 71, 69, 67, 65, 64, 62, 60], GNOTES = [67, 66, 64, 62, 60, 59, 57, 55];
const NAME = ["C", "C♯", "D", "E♭", "E", "F", "F♯", "G", "A♭", "A", "B♭", "B"];
const FRETS = [13, 12, 10, 8, 6, 5, 3, 1]; // C5 down to C4 on the B string
const GROUND = 1150, hx = (i: number) => 155 + i * 110;
const hh = (m: number, low: number) => 140 + (m - low) * 32;
const roofY = (m: number, low: number) => GROUND - hh(m, low) - 34;
const fretX = (n: number) => 80 + 1659 * (1 - 2 ** (-n / 12)); // real fret spacing, fret 14 at x 1000
const STRY = 980;

type Land = { at: number; x: number; y: number };
const lands: Land[] = [
  ...JOY.map((b, i) => ({ at: HOOK + b * B, x: hx(i), y: roofY(CNOTES[i], 60) })),
  ...JOY.map((b, i) => ({ at: ANSWER + (4 + b) * B, x: hx(i), y: roofY(CNOTES[i], 60) })),
  ...CNOTES.map((m, i) => ({ at: SLOW + (1 + i) * B, x: hx(i), y: roofY(m, 60) })),
  ...FRETS.map((n, i) => ({ at: GUIT + i * B, x: (fretX(n) + fretX(n - 1)) / 2, y: STRY - 30 })),
  ...JOY.map((b, i) => ({ at: TWIST + (3 + b) * B, x: hx(i), y: roofY(GNOTES[i], 55) })),
  ...[7, 6, 5, 4, 3, 2, 1, 0].map((h, i) => ({ at: WHY + (1 + i) * B, x: hx(h), y: roofY(CNOTES[h], 60) })),
];
const santaAt = (t: number) => {
  const k = lands.filter((l) => l.at <= t).length - 1; // lands are in time order
  if (k < 0) { const u = Math.min(1, Math.max(0, (t + 30) / 30)); return { x: -60 + (lands[0].x + 60) * u, y: 420 + (lands[0].y - 420) * u, k }; }
  const a = lands[k], b = lands[k + 1];
  if (!b || b.at - a.at > 40) return { x: a.x, y: a.y + 3 * Math.sin(t / 6), k };
  const span = Math.min(14, b.at - a.at), u = Math.min(1, Math.max(0, (t - (b.at - span)) / span));
  const e = Easing.inOut(Easing.sin)(u);
  return { x: a.x + (b.x - a.x) * e, y: a.y + (b.y - a.y) * e - 50 * Math.sin(u * Math.PI), k };
};

/** A house that is a white (or black) key standing up: a tall key, a pitched roof, a chimney and one warm window. */
const House = ({ x, m, low, show, label, hit, t }: { x: number; m: number; low: number; show: number; label?: string; hit: number; t: number }) => {
  const h = hh(m, low) * show, black = [1, 3, 6, 8, 10].includes(m % 12), top = GROUND - h, sq = hit < 12 ? 6 * Math.exp(-hit / 4) * Math.cos(hit) : 0;
  return (
    <g>
      <rect x={x - 45} y={top + sq} width={90} height={h - sq} rx={8} fill={black ? "#12131C" : "#EDE6D6"} stroke={black ? "#3A3D52" : "#0B0C14"} strokeWidth={3} />
      <path d={`M ${x - 52} ${top + 4 + sq} L ${x} ${top - 34 + sq} L ${x + 52} ${top + 4 + sq}`} fill="none" stroke={hit < 20 ? GOLD : black ? "#5A5E7A" : "#EDE6D6"} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round" />
      <rect x={x + 18} y={top - 30 + sq} width={14} height={24} fill={black ? "#12131C" : "#EDE6D6"} stroke={black ? "#3A3D52" : "#0B0C14"} strokeWidth={2} />
      {h > 60 && <rect x={x - 14} y={top + 26 + sq} width={28} height={30} rx={4} fill={GOLD} opacity={0.35 + 0.5 * (hit < 30 ? Math.exp(-hit / 12) : 0) + 0.08 * Math.sin(t / 9 + x)} />}
      {label && <text x={x} y={GROUND + 52} textAnchor="middle" fontFamily={sans} fontWeight={900} fontSize={40} fill={hit < 20 ? GOLD : "rgba(239,233,221,0.7)"}>{label}</text>}
    </g>
  );
};

/** Reel 64: Christmas in notes #2. 9:16, 60 fps, 39.6 s. */
export const Santa1Film = () => {
  const frame = useCurrentFrame(), t = frame / 2;
  const scene = STARTS.filter((x) => t >= x).length - 1, start = STARTS[scene], f = t - start, len = (STARTS[scene + 1] ?? END) - start;
  const guitar = t >= GUIT - 10 && t < TWIST - 10;
  const inG = t >= TWIST - 10 && t < WHY - 6;
  const low = inG ? 55 : 60, notes = inG ? GNOTES : CNOTES;
  const sw = (a: number, b: number) => Easing.inOut(Easing.cubic)(interpolate(t, [a, b], [0, 1], LINEAR));
  const houses = 1 - sw(GUIT - 14, GUIT - 2) + sw(TWIST - 14, TWIST - 2); // the town folds away for the guitar string, then rises again
  const regrow = inG ? sw(TWIST - 10, TWIST + 6) : t >= WHY - 6 ? sw(WHY - 6, WHY + 8) : 1;
  const santa = santaAt(t);
  const hitOf = (i: number) => {
    const ls = lands.filter((l) => l.at <= t && Math.abs(l.x - hx(i)) < 2);
    return ls.length ? t - ls[ls.length - 1].at : 99;
  };
  const names = t >= ANSWER + on(1, 1);
  const gaps = t >= ANSWER + on(1, 1) + 70 || scene >= 2;

  // the gold trail: Santa's last 24 units of flight
  const trail = Array.from({ length: 16 }, (_, k) => santaAt(t - k * 1.6));
  const T = (a: ReactNode, at: number, size = 104, key?: string) => {
    const s = at < 0 ? 1 : spring({ frame: t - at, fps: 30, config: { damping: 13, stiffness: 150 } });
    return <div key={key} style={{ position: "absolute", left: 80, right: 80, top: 290, height: 270, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", fontSize: size, fontWeight: 900, lineHeight: 1.02, letterSpacing: -2, color: E.paper, opacity: Math.min(1, s * 1.4), translate: `0 ${(1 - s) * 24}px` }}><div>{a}</div></div>;
  };
  const gold = (x: ReactNode) => <span style={{ color: GOLD }}>{x}</span>;
  const title = scene === 0 ? (t < ASK ? T(<>Santa lands<br />on {gold("8 roofs.")}</>, -1, 116) : T(<>Name the carol.<br />{gold("Comment it 👇")}</>, ASK, 100, "ask"))
    : scene === 1 ? T(<>{gold("Joy to the World")}<br />is a scale.</>, ANSWER + 4, 96)
    : scene === 2 ? (t < GUIT - 10 ? T(<>High C down<br />to {gold("low C.")}</>, SLOW + 6) : T(<>One string:<br />{gold("half = 1 fret.")}</>, GUIT - 10, 100, "g"))
    : scene === 3 ? T(<>Start on {gold("G.")}<br />Same gaps.</>, TWIST + 6)
    : t < WHY + on(4, 2) ? T(<>Here’s {gold("why.")}</>, WHY + 10, 112) : null; // the follow card takes the title zone

  // W and H between neighbouring roofs (both keys walk the same pattern down: H W W H W W W from the top)
  const steps = notes.slice(1).map((m, i) => (notes[i] - m === 1 ? "H" : "W"));
  const why = scene === 4 && t >= WHY + on(4, 1);

  return (
    <AbsoluteFill style={{ fontFamily: sans, color: E.paper, overflow: "hidden", backgroundColor: SKY }}>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, #050816 0%, #0A1030 55%, #16204A 100%)" }} />
      <div style={{ position: "absolute", left: 830, top: 620, width: 140, height: 140, borderRadius: "50%", background: "radial-gradient(circle at 40% 40%, #FFF8E6, #E9DFC6 60%, #CFC3A6)", boxShadow: "0 0 90px rgba(255,248,230,0.35)", opacity: 0.85 }} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {Array.from({ length: 70 }, (_, i) => <circle key={`s${i}`} cx={random(`sx${i}`) * 1080} cy={random(`sy${i}`) * 900} r={0.8 + random(`sr${i}`) * 1.4} fill="#fff" opacity={0.25 + 0.4 * random(`so${i}`) * (0.6 + 0.4 * Math.sin(t / 12 + i))} />)}
        {Array.from({ length: 80 }, (_, i) => {
          const near = i % 3 === 0;
          return <circle key={`f${i}`} cx={(random(`fx${i}`) * 1080 + 26 * Math.sin(t / 30 + i)) % 1080} cy={(random(`fy${i}`) * 1920 + t * (near ? 1.5 : 0.6)) % 1920} r={near ? 3.5 : 1.8} fill="#fff" opacity={near ? 0.5 : 0.3} />;
        })}
        {/* the town */}
        <g opacity={Math.max(0, houses)} style={{ transformOrigin: `540px ${GROUND}px`, transform: `scaleY(${Math.max(0.001, houses * regrow)})` }}>
          <rect x={0} y={GROUND} width={1080} height={20} fill="#EDE6D6" opacity={0.9} />
          {notes.map((m, i) => <House key={`${inG}${i}`} x={hx(i)} m={m} low={low} show={1} label={names ? NAME[m % 12] : undefined} hit={hitOf(i)} t={t} />)}
          {gaps && !why && steps.map((s, i) => <text key={i} x={(hx(i) + hx(i + 1)) / 2} y={GROUND + 100} textAnchor="middle" fontFamily="JetBrains Mono" fontWeight={700} fontSize={26} fill={s === "H" ? RED : "rgba(239,233,221,0.55)"}>{s}</text>)}
          {why && steps.slice().reverse().map((s, i) => {
            const lit = t >= WHY + (2 + i) * B;
            return <text key={i} x={(hx(6 - i) + hx(7 - i)) / 2} y={GROUND + 100} textAnchor="middle" fontFamily="JetBrains Mono" fontWeight={700} fontSize={lit ? 34 : 26} fill={lit ? (s === "H" ? RED : GOLD) : "rgba(239,233,221,0.3)"}>{s}</text>;
          })}
        </g>
        {/* the guitar string */}
        {guitar && (
          <g opacity={sw(GUIT - 10, GUIT) * (1 - sw(TWIST - 12, TWIST - 4))}>
            <rect x={70} y={STRY - 60} width={940} height={120} rx={10} fill="#3B2617" opacity={0.85} />
            {Array.from({ length: 15 }, (_, n) => <rect key={n} x={fretX(n) - (n ? 2 : 5)} y={STRY - 60} width={n ? 4 : 10} height={120} fill={n ? "#B9B2A3" : "#EDE6D6"} />)}
            {[3, 5, 7, 9, 12].map((n) => <circle key={n} cx={(fretX(n) + fretX(n - 1)) / 2} cy={STRY + 100} r={7} fill="#EDE6D6" opacity={0.6} />)}
            <line x1={70} x2={1010} y1={STRY} y2={STRY} stroke="#F2EBDA" strokeWidth={4} />
            {FRETS.map((n, i) => {
              const lit = t >= GUIT + i * B;
              return <text key={n} x={(fretX(n) + fretX(n - 1)) / 2} y={STRY - 80} textAnchor="middle" fontFamily={sans} fontWeight={900} fontSize={30} fill={lit ? GOLD : "rgba(239,233,221,0.4)"}>{NAME[CNOTES[i] % 12]}</text>;
            })}
            {FRETS.slice(1).map((n, i) => t >= GUIT + (i + 1) * B && <text key={`g${i}`} x={(fretX(n) + fretX(FRETS[i])) / 2} y={STRY + 150} textAnchor="middle" fontFamily="JetBrains Mono" fontWeight={700} fontSize={24} fill={FRETS[i] - n === 1 ? RED : "rgba(239,233,221,0.6)"}>{FRETS[i] - n === 1 ? "1 fret" : "2"}</text>)}
          </g>
        )}
        {/* the trail and Santa */}
        <path d={trail.map((p, k) => `${k ? "L" : "M"} ${p.x} ${p.y}`).join(" ")} fill="none" stroke={GOLD} strokeWidth={6} strokeLinecap="round" opacity={0.7} style={{ filter: `drop-shadow(0 0 8px ${GOLD})` }} />
        <circle cx={santa.x} cy={santa.y} r={18} fill={RED} stroke="#fff" strokeWidth={4} style={{ filter: "drop-shadow(0 0 10px rgba(230,57,70,0.8))" }} />
        <circle cx={santa.x + 8} cy={santa.y - 16} r={6} fill="#fff" />
      </svg>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 75% at 50% 50%, transparent 60%, rgba(0,0,0,0.55))" }} />
      {title}
      {scene === 2 && t >= SLOW + on(2, 0) + 40 && t < GUIT - 10 && <div style={{ position: "absolute", left: 380, top: 1282, padding: "10px 24px", borderRadius: 999, backgroundColor: GOLD, color: SKY, fontSize: 34, fontWeight: 900, rotate: "-4deg", scale: String(spring({ frame: t - SLOW - on(2, 0) - 40, fps: 30, config: { damping: 9, stiffness: 170 } })) }}>🔖 Save this</div>}
      {scene === 4 && <FollowCard f={f} at={on(4, 2)} next="Christmas in notes #3" ink={E.ink} paper={E.paper} accent={E.accent} top={420} />}

      <EdHeader tag="CHRISTMAS IN NOTES #2" note={["name the carol 👇", "the answer", "piano · guitar", "new key", "the answer ↓"][scene]} chapters={["Hook", "Answer", "Play", "New key", "Why"]} chapter={scene} progress={(f + 1) / len} dark />
      <EdCaption dark text={script[scene].show} f={f} len={len} voice={LEAD[scene] + sec(scene)} />

      <Audio src={staticFile("vertical/santa1/seg-song.wav")} volume={(v) => 0.62 * Math.min(1, (END * 2 - v) / 60)} />
      <Audio src={staticFile("vertical/bell1/bed.wav")} volume={0.12} />
      {STARTS.map((x, i) => <Sequence key={i} from={Math.round((x + LEAD[i]) * 2)} layout="none"><Audio src={staticFile(`vertical/santa1/vo-${i + 1}.wav`)} volume={0.95} /></Sequence>)}
      {lands.map((l, i) => <Sequence key={`l${i}`} from={Math.max(0, Math.round(l.at * 2) - 1)} durationInFrames={60} layout="none"><Audio src={staticFile("sfx/pop.wav")} volume={0.07} /></Sequence>)}
      {[0, 2 * B, 4 * B, 6 * B].map((x) => <Sequence key={`j${x}`} from={Math.round(x * 2)} durationInFrames={120} layout="none"><Audio src={staticFile("sfx/jingle.wav")} volume={0.12} /></Sequence>)}
      {[GUIT - 14, TWIST - 14, WHY - 6].map((x) => <Sequence key={`w${x}`} from={Math.round(x * 2)} durationInFrames={120} layout="none"><Audio src={staticFile("sfx/whoosh.wav")} volume={0.18} /></Sequence>)}
    </AbsoluteFill>
  );
};

/** Cover, inside the 3:4 crop (y 240–1680). */
export const Santa1Cover = () => (
  <AbsoluteFill style={{ fontFamily: sans, color: E.paper, backgroundColor: SKY }}>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #050816 0%, #0A1030 55%, #16204A 100%)" }} />
    <div style={{ position: "absolute", left: 80, right: 80, top: 300, display: "flex", flexDirection: "column", alignItems: "center", gap: 24 }}>
      <div style={{ padding: "10px 26px", borderRadius: 999, fontSize: 32, fontWeight: 900, color: SKY, backgroundColor: E.paper }}>CHRISTMAS IN NOTES #2</div>
      <div style={{ fontSize: 112, fontWeight: 900, lineHeight: 1, letterSpacing: -3, textAlign: "center" }}>Santa’s route<br /><span style={{ color: GOLD }}>is a song.</span></div>
    </div>
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, translate: "0 140px" }}>
      <rect x={0} y={GROUND} width={1080} height={20} fill="#EDE6D6" opacity={0.9} />
      {CNOTES.map((m, i) => <House key={i} x={hx(i)} m={m} low={60} show={1} hit={i === 2 ? 4 : 99} t={0} />)}
      <circle cx={hx(2)} cy={roofY(69, 60) - 30} r={18} fill={RED} stroke="#fff" strokeWidth={4} />
    </svg>
  </AbsoluteFill>
);
