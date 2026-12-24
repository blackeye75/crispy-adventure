import { Audio } from "@remotion/media";
import type { ReactNode } from "react";
import { AbsoluteFill, Easing, interpolate, random, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import { hand, LINEAR, sans } from "../../theme";
import { FollowCard, Mono } from "../motion";
import { EdCaption, EdHeader } from "../editorial";
import script from "./script.json";
import timing from "./timing.json";

// Reel 62, Memory trick #2: Jingle Bells (Pierpont, 1857, public domain) is a phone number. In the five-finger position
// (thumb on C, one finger per key: C D E F G = 1 2 3 4 5) the chorus is 333 333 35123, then 44444 33333 2232 5. Twist:
// thumb on G (G A B C D), the same numbers play the same song in a new key. Why ends on the second ending, 5 5 4 2 1.
// Experimental (REEL-VIRAL §7e): world, one crane up a doodled Christmas tree whose ornaments light with the fingers;
// material, kraft paper and boiling doodles (as in Memory trick #1); transition, a red ribbon pulled across the frame.
// Rendered at 60 fps; timing is in 30 fps units (t = frame / 2). 100 bpm, a beat is 18 units.
// OWNER REVIEW: the five-finger position as the teaching method; finger numbering (thumb = 1) is the standard one.

const B = 18;
const HOOK = 0, HAND = 16 * B, LINE2 = 24 * B, TWIST = 40 * B, WHY = 50 * B, END = 65 * B;
export const JINGLE1_FRAMES = END * 2;
const STARTS = [HOOK, HAND, LINE2, TWIST, WHY];
const LEAD = [4, 4, 4, 4, 8];
const sec = (i: number) => Math.ceil(timing[i].seconds * 30);
const on = (i: number, p: number) => LEAD[i] + Math.round(timing[i].onsets[p] * 30);
const ASK = on(0, 1);

const K = { paper: "#D9B88E", card: "#FFFBF1", ink: "#2B1D14", pencil: "#8C7259", red: "#D7263D", green: "#1F7A4D", gold: "#F2B705", blue: "#2D6CDF", pink: "#E84A8A" };
const FINGER_C = [K.red, K.gold, K.green, K.blue, K.pink]; // finger 1 to 5
const L1: [number, number][] = [[0, 64], [1, 64], [2, 64], [4, 64], [5, 64], [6, 64], [8, 64], [9, 67], [10, 60], [11.5, 62], [12, 64]];
const L2: [number, number][] = [[0, 65], [1, 65], [2, 65], [3.5, 65], [4, 65], [5, 64], [6, 64], [7, 64], [7.5, 64], [8, 64], [9, 62], [10, 62], [11, 64], [12, 62], [14, 67]];
const END5: [number, number][] = [[9, 67], [10, 67], [11, 65], [12, 62], [13, 60]];
const FIN: Record<number, number> = { 60: 1, 62: 2, 64: 3, 65: 4, 67: 5 };
// every note as [time, finger]; the twist plays the same fingers on G A B C D
type Note = [number, number];
const notes = (start: number, list: [number, number][], off = 0): Note[] => list.map(([b, m]) => [start + (b + off) * B, FIN[m]]);
const SCENE_NOTES: Note[][] = [notes(HOOK, L1), notes(HAND, L1.slice(0, 6)), notes(LINE2, L2), notes(TWIST, L1.slice(0, 6), 2), notes(WHY, END5)];
const ALL = SCENE_NOTES.flat();
const CODES = ["333 333 35123", "333 333 35123", "44444 33333 2232 5", "333 333 35123", "55421"];

// line boil, as in Memory trick #1
const boil = (t: number, seed: number, amp = 1.8) => { const k = Math.floor(t / 4); return [(random(`bx${seed}-${k}`) - 0.5) * 2 * amp, (random(`by${seed}-${k}`) - 0.5) * 2 * amp]; };

// the five keys
const KX = 140, KWD = 160, KY = 1000, KH = 240;
const keyX = (i: number) => KX + i * KWD;

/** The tree, in world coordinates (y from −2300 at the star to 1900 at the trunk), with ornaments that light with
 *  their finger, and the star that lights on the last note. */
const Tree = ({ t, lit, star }: { t: number; lit: number[]; star: number }) => {
  const tiers = Array.from({ length: 9 }, (_, i) => ({ y: 1500 - i * 420, w: 980 - i * 95 }));
  return (
    <svg width={1080} height={4400} viewBox="0 -2400 1080 4400" style={{ position: "absolute", left: 0, top: -2400, overflow: "visible" }}>
      <g fill="none" stroke={K.green} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" opacity={0.55}>
        <path d={`M 500 1500 L 500 1900 M 580 1500 L 580 1900`} stroke={K.ink} />
        {tiers.map(({ y, w }, i) => {
          const [jx, jy] = boil(t, 10 + i);
          const zig = Array.from({ length: 9 }, (_, k) => `L ${540 - w / 2 + (k * w) / 8 + jx} ${y + (k % 2 ? 26 : 0) + jy}`).join(" ");
          return <path key={i} d={`M ${540 - w / 2 + jx} ${y + jy} L ${540 + jx} ${y - 520 + jy} L ${540 + w / 2 + jx} ${y + jy} ${zig.split(" L ").reverse().join(" L ")}`} />;
        })}
      </g>
      {Array.from({ length: 34 }, (_, i) => {
        const tier = i % 9, { y, w } = tiers[tier], u = random(`ou${i}`), fin = (i % 5) + 1, on = lit.includes(fin);
        const x = 540 + (u - 0.5) * w * 0.75, oy = y - 40 - random(`ov${i}`) * 200, [jx, jy] = boil(t, 40 + i, 1.2);
        return <circle key={i} cx={x + jx} cy={oy + jy} r={on ? 26 : 20} fill={on ? FINGER_C[fin - 1] : "none"} stroke={FINGER_C[fin - 1]} strokeWidth={5} opacity={on ? 1 : 0.6} style={{ filter: on ? `drop-shadow(0 0 14px ${FINGER_C[fin - 1]})` : undefined }} />;
      })}
      <g transform={`translate(540 -2140) rotate(${star > 0 ? (1 - Math.exp(-star / 10)) * 72 : 0}) scale(${1 + 0.4 * (star > 0 ? Math.exp(-star / 8) : 0)})`}>
        <path d={Array.from({ length: 10 }, (_, k) => { const r = k % 2 ? 50 : 120, a = (k * Math.PI) / 5 - Math.PI / 2; return `${k ? "L" : "M"} ${Math.cos(a) * r} ${Math.sin(a) * r}`; }).join(" ") + " Z"} fill={star > 0 ? K.gold : "none"} stroke={K.gold} strokeWidth={8} strokeLinejoin="round" style={{ filter: star > 0 ? `drop-shadow(0 0 30px ${K.gold})` : undefined }} />
      </g>
    </svg>
  );
};

/** The five keys, doodled, with black keys between; a key glows in its finger's colour while it sounds. */
const Keys = ({ t, names, down }: { t: number; names: string[]; down: Record<number, number> }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
    {names.map((n, i) => {
      const [jx, jy] = boil(t, 60 + i, 1.2), age = down[i + 1], hot = age !== undefined && age < 14;
      return (
        <g key={i} transform={`translate(${jx} ${jy + (hot ? 6 * Math.exp(-age / 4) : 0)})`}>
          <rect x={keyX(i) + 4} y={KY} width={KWD - 8} height={KH} rx={14} fill={hot ? FINGER_C[i] : K.card} stroke={K.ink} strokeWidth={6} />
          <text x={keyX(i) + KWD / 2} y={KY + KH - 30} textAnchor="middle" fontFamily={hand} fontSize={64} fill={hot ? K.card : K.ink}>{n}</text>
        </g>
      );
    })}
    {[0, 1, 3].map((i) => { const [jx, jy] = boil(t, 70 + i, 1.2); return <rect key={i} x={keyX(i + 1) - 40 + jx} y={KY - 2 + jy} width={80} height={KH * 0.56} rx={10} fill={K.ink} />; })}
  </svg>
);

/** Five fingers from above, numbered; each dips onto its key when it plays. */
const Fingers = ({ t, down, show }: { t: number; down: Record<number, number>; show: number }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible", opacity: show }}>
    {[0, 1, 2, 3, 4].map((i) => {
      const age = down[i + 1], dip = age !== undefined && age < 14 ? 26 * Math.exp(-age / 4) : 0, [jx, jy] = boil(t, 80 + i, 1.4);
      const thumb = i === 0, x = keyX(i) + KWD / 2 + jx, top = (thumb ? 910 : 850) + jy - (1 - show) * 120, bot = 1030 + dip + jy;
      return (
        <g key={i} transform={thumb ? `rotate(-12 ${x} ${bot})` : undefined}>
          <rect x={x - (thumb ? 44 : 38)} y={top} width={thumb ? 88 : 76} height={bot - top} rx={38} fill="#F6D9BF" stroke={K.ink} strokeWidth={6} />
          <path d={`M ${x - 22} ${bot - 46} Q ${x} ${bot - 62} ${x + 22} ${bot - 46}`} fill="none" stroke={K.ink} strokeWidth={4} opacity={0.6} />
          <circle cx={x} cy={top + 50} r={30} fill={FINGER_C[i]} />
          <text x={x} y={top + 66} textAnchor="middle" fontFamily={hand} fontSize={50} fill={K.card}>{i + 1}</text>
        </g>
      );
    })}
  </svg>
);

/** The gift tag with the code: heard digits in ink, the one playing now big and in its colour, the rest in pencil. */
const Tag = ({ t, code, cur, label, at }: { t: number; code: string; cur: number; label: string; at: number }) => {
  const s = spring({ frame: t - at, fps: 30, config: { damping: 11, stiffness: 160 } }), [jx, jy] = boil(t, 90, 1.2);
  let d = -1;
  return (
    <div style={{ position: "absolute", left: 120, right: 120, top: 620, height: 176, backgroundColor: K.card, borderRadius: "18px 60px 60px 18px", border: `5px solid ${K.ink}`, boxShadow: "0 12px 0 rgba(43,29,20,0.25)", rotate: `${-2 + jx * 0.3}deg`, translate: `${jx}px ${jy}px`, scale: String(t < at ? 0 : s), display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
      <div style={{ position: "absolute", right: 34, top: "50%", width: 30, height: 30, marginTop: -15, borderRadius: 99, border: `5px solid ${K.ink}`, backgroundColor: K.paper }} />
      <div style={{ position: "absolute", right: -70, top: "50%", width: 90, height: 6, backgroundColor: K.red, rotate: "-20deg" }} />
      <Mono c={K.pencil} size={20} style={{ marginBottom: 2 }}>{label}</Mono>
      <div style={{ fontFamily: hand, fontSize: code.length > 15 ? 84 : 100, lineHeight: 1, letterSpacing: 4, color: K.pencil, whiteSpace: "nowrap", marginRight: 40 }}>
        {code.split("").map((ch, i) => {
          if (ch === " ") return <span key={i}>&nbsp;</span>;
          d++;
          const now = d === cur, heard = d < cur;
          return <span key={i} style={{ display: "inline-block", color: now ? FINGER_C[Number(ch) - 1] : heard ? K.ink : K.pencil, scale: now ? "1.35" : "1", translate: now ? "0 -6px" : "0 0", opacity: heard || now ? 1 : 0.55 }}>{ch}</span>;
        })}
      </div>
    </div>
  );
};

/** The red ribbon wipe: a wide ribbon pulled diagonally across the frame; the cut happens while it covers it. */
const Ribbon = ({ t, at }: { t: number; at: number }) => {
  const u = (t - at + 10) / 20;
  if (u < 0 || u > 1) return null;
  const x = -2600 + 4200 * Easing.inOut(Easing.cubic)(u);
  return (
    <div style={{ position: "absolute", left: x, top: -600, width: 2400, height: 3200, rotate: "-18deg", backgroundColor: K.red, boxShadow: "0 0 40px rgba(0,0,0,0.3)" }}>
      {[260, 2140].map((y) => <div key={y} style={{ position: "absolute", left: y, top: 0, bottom: 0, width: 26, backgroundColor: "#FFE3E3", opacity: 0.8 }} />)}
    </div>
  );
};

/** Reel 62: Memory trick #2. 9:16, 60 fps, 39 s. */
export const Jingle1Film = () => {
  const frame = useCurrentFrame(), t = frame / 2;
  const scene = STARTS.filter((x) => t >= x).length - 1, start = STARTS[scene], f = t - start, len = (STARTS[scene + 1] ?? END) - start;

  // which finger is down: the last note in this scene
  const list = SCENE_NOTES[scene], played = list.filter(([at]) => at <= t), cur = played.length - 1;
  const down: Record<number, number> = {};
  if (cur >= 0) down[played[cur][1]] = t - played[cur][0];
  const lit = cur >= 0 && t - played[cur][0] < 14 ? [played[cur][1]] : [];
  const lastC = ALL[ALL.length - 1][0], star = t >= lastC ? t - lastC : 0;

  // the crane up the tree: eased, with a small pull down before each climb
  const climbTo = [0, 380, 1000, 1700, 2560];
  const crane = climbTo.reduce((y, to, i) => {
    if (i === 0) return 0;
    const u = Math.min(1, Math.max(0, (t - (STARTS[i] - 12)) / 30));
    return y + (to - climbTo[i - 1]) * Easing.inOut(Easing.back(1.2))(u);
  }, 0);

  const names = scene === 3 ? ["G", "A", "B", "C", "D"] : ["C", "D", "E", "F", "G"];
  const showFingers = scene === 0 ? 0 : scene === 1 ? interpolate(f, [0, 14], [0, 1], { ...LINEAR, easing: Easing.out(Easing.back(1.5)) }) : 1;
  const tagLabel = ["JINGLE BELLS · LINE 1", "LINE 1 · THUMB ON C", "LINE 2", "THUMB ON G · SAME NUMBERS", "THE ENDING"][scene];

  const T = (a: ReactNode, at: number, size = 104, key?: string) => {
    const s = at < 0 ? 1 : interpolate(t, [at, at + 12], [0, 1], LINEAR);
    return <div key={key} style={{ position: "absolute", left: 80, right: 80, top: 290, height: 300, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", fontFamily: hand, fontSize: size, lineHeight: 0.98, color: K.ink, clipPath: `inset(0 ${100 - s * 100}% 0 0)` }}><div>{a}</div></div>;
  };
  const red = (x: ReactNode) => <span style={{ color: K.red }}>{x}</span>;
  const title = scene === 0 ? (t < ASK ? T(<>Jingle Bells is a<br />{red("phone number.")}</>, -1, 116) : T(<>Which song next?<br />{red("Comment it 👇")}</>, ASK, 112, "ask"))
    : scene === 1 ? T(<>Each number<br />= {red("a finger.")}</>, HAND + 2)
    : scene === 2 ? T(<>Line two.<br />{red("Hand never moves.")}</>, LINE2 + 4, 100)
    : scene === 3 ? T(<>Thumb on {red("G.")}<br />Same numbers.</>, TWIST + 4)
    : t < lastC - 24 ? T(<>Here’s {red("why.")}</>, WHY + 8, 120) : null; // the star takes the title zone at the end

  const sticky = (at: number, text: ReactNode, x: number, y: number, rot: number, bg = K.gold) => {
    if (t < at) return null;
    const s = spring({ frame: t - at, fps: 30, config: { damping: 9, stiffness: 170 } });
    return <div style={{ position: "absolute", left: x, top: y, padding: "16px 30px", backgroundColor: bg, color: bg === K.gold ? K.ink : K.card, fontFamily: hand, fontSize: 56, rotate: `${rot}deg`, scale: String(1.3 - 0.3 * s), opacity: Math.min(1, s * 2), boxShadow: "0 12px 20px rgba(43,29,20,0.3)" }}>{text}</div>;
  };

  const cap = { text: script[scene].show, f, len, voice: LEAD[scene] + sec(scene) };
  const S = ({ x, name, volume }: { x: number; name: string; volume: number }) => <Sequence from={Math.max(0, Math.round(x * 2))} durationInFrames={120} layout="none"><Audio src={staticFile(`sfx/${name}.wav`)} volume={volume} /></Sequence>;
  const bells = Array.from({ length: END / B }, (_, k) => k * B).filter((x) => x % (2 * B) === B && x < END - 2 * B);

  return (
    <AbsoluteFill style={{ fontFamily: sans, color: K.ink, overflow: "hidden", backgroundColor: K.paper }}>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <filter id="kraft"><feTurbulence type="fractalNoise" baseFrequency="0.012 0.6" numOctaves={3} seed={4} /><feColorMatrix values="0 0 0 0 0.35  0 0 0 0 0.24  0 0 0 0 0.12  0 0 0 0.35 0" /></filter>
        <rect width={1080} height={1920} filter="url(#kraft)" />
      </svg>
      <div style={{ position: "absolute", inset: 0, translate: `0 ${crane}px` }}><Tree t={t} lit={lit} star={star} /></div>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 70% at 50% 50%, transparent 55%, rgba(80,50,20,0.35))" }} />

      <Tag t={t} code={CODES[scene]} cur={cur} label={tagLabel} at={scene === 0 ? -10 : start} />
      <Keys t={t} names={names} down={down} />
      <Fingers t={t} down={down} show={showFingers} />
      {scene === 3 && <Mono c={K.ink} size={22} style={{ position: "absolute", left: 0, right: 0, textAlign: "center", top: 1270, opacity: 0.75 }}>same numbers · new key</Mono>}
      {title}
      {scene === 0 && sticky(ASK + 16, "Comment a song 👇", 600, 540, 5)}
      {scene === 2 && sticky(LINE2 + 6 * B, "🔖 Save this", 640, 540, 5, K.red)}
      {scene === 4 && <FollowCard f={f} at={on(4, 2) + 70} next="Memory trick #3" ink={K.ink} paper={K.card} accent={K.red} top={1256} />}
      {[LINE2, TWIST, WHY].map((x) => <Ribbon key={x} t={t} at={x} />)}

      <EdHeader tag="MEMORY TRICK #2" note={["comment a song 👇", "one finger per key", "line two", "new key", "the answer ↓"][scene]} chapters={["Hook", "Fingers", "Line 2", "New key", "Why"]} chapter={scene} progress={(f + 1) / len} dark={false} />
      <EdCaption dark={false} {...cap} />

      <Audio src={staticFile("vertical/jingle1/seg-song.wav")} volume={(v) => (v / 2 >= WHY ? 0.45 : 0.55) * Math.min(1, (END * 2 - v) / 60)} />
      {STARTS.map((x, i) => <Sequence key={i} from={Math.round((x + LEAD[i]) * 2)} layout="none"><Audio src={staticFile(`vertical/jingle1/vo-${i + 1}.wav`)} volume={0.95} /></Sequence>)}
      {bells.map((x) => <S key={x} x={x} name="jingle" volume={0.11} />)}
      <S x={0} name="jingle" volume={0.2} />
      <S x={ASK + 16} name="slap" volume={0.4} />
      <S x={LINE2 + 6 * B} name="slap" volume={0.3} />
      {[LINE2, TWIST, WHY].map((x) => <S key={`r${x}`} x={x - 10} name="ribbon" volume={0.4} />)}
      <S x={HAND - 12} name="swish" volume={0.2} />
      <S x={lastC} name="ding" volume={0.3} />
      <S x={WHY + on(4, 2) + 94} name="pop" volume={0.3} />
    </AbsoluteFill>
  );
};

/** Cover, inside the 3:4 crop (y 240–1680). */
export const Jingle1Cover = () => (
  <AbsoluteFill style={{ fontFamily: sans, color: K.ink, backgroundColor: K.paper }}>
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <filter id="kraft"><feTurbulence type="fractalNoise" baseFrequency="0.012 0.6" numOctaves={3} seed={4} /><feColorMatrix values="0 0 0 0 0.35  0 0 0 0 0.24  0 0 0 0 0.12  0 0 0 0.35 0" /></filter>
      <rect width={1080} height={1920} filter="url(#kraft)" />
    </svg>
    <Tree t={0} lit={[3]} star={0} />
    <div style={{ position: "absolute", left: 80, right: 80, top: 300, display: "flex", flexDirection: "column", alignItems: "center", gap: 20 }}>
      <div style={{ padding: "10px 26px", borderRadius: 999, fontSize: 32, fontWeight: 900, color: K.card, backgroundColor: K.ink }}>MEMORY TRICK #2</div>
      <div style={{ fontFamily: hand, fontSize: 124, lineHeight: 0.95, textAlign: "center" }}>Jingle Bells is a<br /><span style={{ color: K.red }}>phone number.</span></div>
    </div>
    <Tag t={30} code="333 333 35123" cur={-1} label="JINGLE BELLS · LINE 1" at={0} />
    <Keys t={0} names={["C", "D", "E", "F", "G"]} down={{}} />
  </AbsoluteFill>
);
