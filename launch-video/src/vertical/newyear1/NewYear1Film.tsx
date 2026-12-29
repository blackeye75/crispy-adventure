import { Audio } from "@remotion/media";
import type { ReactNode } from "react";
import { AbsoluteFill, Easing, interpolate, random, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import { LINEAR, sans, serif } from "../../theme";
import { FollowCard } from "../motion";
import { EdCaption, EdHeader } from "../editorial";
import arrangement from "./arrangement.json";
import script from "./script.json";
import timing from "./timing.json";

// Reel 67, New Year special: the midnight song. Auld Lang Syne (Scottish traditional, public domain) in G-flat uses only
// five notes, and all five are the black keys (G-flat major pentatonic). Twist: count down to midnight on them, 5 4 3 2 1,
// then play them in any order. Why: no two black keys are a half step apart, so no two notes clash.
// Experimental (REEL-VIRAL §7e): world, a glass clock whose 12 hours are the 12 notes (C at 12), and its hand points at
// the note being played; material, glass and champagne gold, every note bursts as a firework at its hour; transition,
// the second hand sweeps each new scene in. Rendered at 60 fps; timing is in 30 fps units (t = frame / 2).
// 100 bpm, a beat is 18 units. OWNER REVIEW: the melody transcription (bar 6 varies between editions).

const B = 18;
const HOOK = 0, ANSWER = 9 * B, SLOW = 20 * B, TWIST = 35 * B, WHY = 49 * B, END = 66 * B;
export const NEWYEAR1_FRAMES = END * 2;
const STARTS = [HOOK, ANSWER, SLOW, TWIST, WHY];
const LEAD = [4, 4, 4, 4, 8];
const sec = (i: number) => Math.ceil(timing[i].seconds * 30);
const on = (i: number, p: number) => LEAD[i] + Math.round(timing[i].onsets[p] * 30);
const ASK = on(0, 1);
const K = { night: "#070A1C", deep: "#16123A", gold: "#F3D38A", champ: "#FFE9B8", glass: "rgba(255,255,255,0.06)", ivory: "#FBF6EA", rose: "#FF8FA3" };

// every melody note on one line, in units: [time, midi]
const PARTS = ["hook", "answer", "slow", "twist", "why"] as const;
const NOTES: [number, number][] = PARTS.flatMap((p, i) => (arrangement.parts[p].notes as number[][]).map(([b, m]) => [STARTS[i] + b * B, m] as [number, number]));
const NAMES = ["C", "D♭", "D", "E♭", "E", "F", "G♭", "G", "A♭", "A", "B♭", "B"];
const BLACK = [1, 3, 6, 8, 10];
const STAR = [1, 6, 10, 3, 8]; // every second black key round the clock: a star
const DEG = { 6: 1, 8: 2, 10: 3, 1: 4, 3: 5 } as Record<number, number>; // scale numbers, G-flat = 1

const CX = 540, CY = 834, R = 200;
const hour = (pc: number, r = R) => { const a = (pc / 12) * 2 * Math.PI; return [CX + r * Math.sin(a), CY - r * Math.cos(a)] as const; };

// keyboard F3 to G5
const LO = 53, HI = 79, KX = 80, KW = 920, KY = 1126, KH = 176;
const isBlack = (m: number) => BLACK.includes(m % 12);
const WHITES = Array.from({ length: HI - LO + 1 }, (_, i) => LO + i).filter((m) => !isBlack(m));
const WW = KW / WHITES.length, BW = WW * 0.64;
const kx = (m: number) => (isBlack(m) ? KX + WHITES.indexOf(m - 1) * WW + WW - BW / 2 : KX + WHITES.indexOf(m) * WW);

/** One firework: a shell rises to its hour and bursts into sparks that fall and fade. */
const Burst = ({ t, at, pc, seed, big = 1 }: { t: number; at: number; pc: number; seed: number; big?: number }) => {
  const a = t - at;
  if (a < 0 || a > 40) return null;
  const [x, y0] = hour(pc, R + 130 + 50 * random(`d${seed}`)), y = Math.max(660, y0);
  const n = Math.round(30 * big), u = Easing.out(Easing.cubic)(Math.min(1, a / 22)), fadeOut = Math.max(0, 1 - a / 40);
  return (
    <g opacity={fadeOut}>
      <circle cx={x} cy={y} r={40 * big * (1 - Math.min(1, a / 6))} fill={K.champ} opacity={0.5} filter="url(#bloom)" />
      {Array.from({ length: n }, (_, k) => {
        const ang = (k / n) * 2 * Math.PI + random(`a${seed}`), d = (105 + 70 * random(`r${seed}${k}`)) * big * u;
        const sx = x + d * Math.cos(ang), sy = y + d * Math.sin(ang) + 0.04 * a * a;
        const tx = x + d * 0.7 * Math.cos(ang), ty = y + d * 0.7 * Math.sin(ang) + 0.03 * a * a;
        const c = k % 3 === 0 ? K.rose : k % 3 === 1 ? K.gold : K.ivory;
        return <g key={k}><line x1={tx} y1={ty} x2={sx} y2={sy} stroke={c} strokeWidth={4} strokeLinecap="round" opacity={0.6} /><circle cx={sx} cy={sy} r={4.5} fill={c} /></g>;
      })}
    </g>
  );
};

/** Reel 67: New Year special. 9:16, 60 fps, 39.6 s. */
export const NewYear1Film = () => {
  const frame = useCurrentFrame(), t = frame / 2;
  const scene = STARTS.filter((x) => t >= x).length - 1, start = STARTS[scene], f = t - start, len = (STARTS[scene + 1] ?? END) - start;
  const played = NOTES.filter(([a]) => a <= t);
  const last = played[played.length - 1];
  const lit = played.filter(([a]) => t - a < 12).map(([, m]) => m);

  // the hour hand follows the last note; it swings there with a little overshoot
  const prev = played[played.length - 2];
  const target = last ? last[1] % 12 : 0, from = prev ? prev[1] % 12 : 0;
  let d = target - from; if (d > 6) d -= 12; if (d < -6) d += 12;
  const sw = last ? spring({ frame: t - last[0], fps: 30, config: { damping: 11, stiffness: 180 } }) : 1;
  const handA = ((from + d * sw) / 12) * 360;
  const secA = ((t % 60) / 60) * 360;

  // the star: drawn in the answer, kept after
  const starDraw = scene >= 1 ? interpolate(t, [ANSWER + 30, ANSWER + 70], [0, 1], LINEAR) : 0;
  const starPts = [...STAR, STAR[0]].map((pc) => hour(pc));
  const starLen = starPts.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - starPts[i][0], p[1] - starPts[i][1]), 0);
  const count = scene === 1 ? Math.min(5, Math.floor(Math.max(0, t - ANSWER - 4) / 5)) : scene > 1 ? 5 : 0;

  // the midnight hit in the twist: a volley and a colour split
  const MID = TWIST + 5 * B, hit = Math.max(0, 1 - Math.abs(t - MID - 2) / 8);
  const split = 10 * hit;

  const T = (a: ReactNode, at0: number, size = 104, key?: string) => {
    const s = at0 < 0 ? 1 : spring({ frame: t - at0, fps: 30, config: { damping: 14, stiffness: 150 } });
    return <div key={key} style={{ position: "absolute", left: 80, right: 80, top: 290, height: 270, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", fontFamily: serif, fontSize: size, fontWeight: 600, lineHeight: 1.04, letterSpacing: -1, color: K.ivory, opacity: Math.min(1, s * 1.4), translate: `0 ${(1 - s) * 24}px`, textShadow: "0 0 40px rgba(243,211,138,0.35)" }}><div>{a}</div></div>;
  };
  const gold = (x: ReactNode) => <span style={{ color: K.gold }}>{x}</span>;
  const title = scene === 0 ? (t < ASK ? T(<>The midnight song.<br />{gold("Only black keys.")}</>, -1, 100) : T(<>How many notes?<br />{gold("Comment 👇")}</>, ASK, 104, "ask"))
    : scene === 1 ? T(<>{gold("Five.")} All of them<br />black keys.</>, ANSWER + 4, 100)
    : scene === 2 ? T(<>The first line,<br />{gold("slowly.")}</>, SLOW + 6, 104)
    : scene === 3 ? (t < MID ? T(<>Count down<br />{gold("to midnight.")}</>, TWIST + 6, 104) : T(<>{gold("Any order")}<br />still sounds good.</>, MID + 4, 100, "any"))
    : t < WHY + on(4, 2) ? T(<>Here’s {gold("why.")}</>, WHY + 10, 112) : null;

  // the second-hand sweep at each scene change: a gold hand and its glow go once round the frame
  const sweep = (x: number) => {
    const u = (t - x + 8) / 18;
    if (u < 0 || u > 1) return null;
    const a = u * 360;
    return <AbsoluteFill key={x} style={{ background: `conic-gradient(from ${a - 50}deg at ${CX}px ${CY}px, transparent 0deg, rgba(243,211,138,0.0) 0deg, rgba(243,211,138,0.28) 46deg, rgba(255,233,184,0.95) 50deg, transparent 51deg)`, opacity: Math.sin(u * Math.PI), mixBlendMode: "screen" }} />;
  };

  const bigNum = scene === 3 && t < MID ? 5 - Math.min(4, Math.floor((t - TWIST) / B)) : null;

  const stage = (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <radialGradient id="face" cx="0.4" cy="0.35" r="0.8"><stop offset="0" stopColor="#FFFFFF" stopOpacity={0.14} /><stop offset="0.6" stopColor="#FFFFFF" stopOpacity={0.04} /><stop offset="1" stopColor="#F3D38A" stopOpacity={0.1} /></radialGradient>
        <filter id="bloom" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="14" /></filter>
        <filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5" /></filter>
        <linearGradient id="glassKey" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2A2A44" /><stop offset="1" stopColor="#12122A" /></linearGradient>
      </defs>
      {/* stars */}
      {Array.from({ length: 70 }, (_, i) => <circle key={i} cx={random(`sx${i}`) * 1080} cy={random(`sy${i}`) * 1920} r={0.8 + random(`sr${i}`) * 1.8} fill={K.ivory} opacity={0.25 + 0.5 * Math.abs(Math.sin(t / 20 + i))} />)}
      {/* fireworks: one per melody note, a volley at midnight */}
      {NOTES.filter(([a]) => t - a >= 0 && t - a < 40).map(([a, m], i) => <Burst key={`${a}-${m}-${i}`} t={t} at={a} pc={m % 12} seed={Math.round(a) + m} big={scene === 2 ? 0.6 : 1} />)}
      {t >= MID - 1 && [0, 1, 2, 3, 4, 5, 6].map((k) => <Burst key={`v${k}`} t={t} at={MID + k * 3} pc={(k * 5 + 1) % 12} seed={900 + k} big={1.4} />)}

      {/* the clock */}
      <circle cx={CX} cy={CY} r={R + 46} fill="url(#face)" stroke={K.gold} strokeOpacity={0.55} strokeWidth={3} />
      <circle cx={CX} cy={CY} r={R + 58} fill="none" stroke={K.gold} strokeOpacity={0.18} strokeWidth={10} />
      {Array.from({ length: 60 }, (_, i) => { const a = (i / 60) * 2 * Math.PI, r0 = R + 34, r1 = i % 5 ? R + 40 : R + 30; return <line key={i} x1={CX + r0 * Math.sin(a)} y1={CY - r0 * Math.cos(a)} x2={CX + r1 * Math.sin(a)} y2={CY - r1 * Math.cos(a)} stroke={K.gold} strokeOpacity={0.4} strokeWidth={i % 5 ? 1.5 : 3} />; })}
      {starDraw > 0 && <polyline points={starPts.map((p) => p.join(",")).join(" ")} fill="none" stroke={K.gold} strokeWidth={4} strokeLinejoin="round" strokeDasharray={starLen} strokeDashoffset={starLen * (1 - starDraw)} style={{ filter: "drop-shadow(0 0 10px rgba(243,211,138,0.8))" }} />}
      {scene === 4 && BLACK.map((pc, i) => {
        const nx = BLACK[(i + 1) % 5] + (i === 4 ? 12 : 0), gap = nx - pc, mid = hour((pc + nx) / 2, R - 58);
        const o = interpolate(t, [WHY + on(4, 1) + i * 6, WHY + on(4, 1) + i * 6 + 8], [0, 1], LINEAR);
        return <g key={pc} opacity={o}><text x={mid[0]} y={mid[1] + 14} textAnchor="middle" fontFamily={sans} fontWeight={900} fontSize={40} fill={K.champ}>{gap}</text></g>;
      })}
      {Array.from({ length: 12 }, (_, pc) => {
        const [x, y] = hour(pc), black = BLACK.includes(pc), now = lit.some((m) => m % 12 === pc);
        const k = BLACK.indexOf(pc), shown = scene === 1 && k >= 0 && STAR.indexOf(pc) < count;
        return (
          <g key={pc}>
            {now && <circle cx={x} cy={y} r={52} fill={K.gold} opacity={0.55} filter="url(#bloom)" />}
            <circle cx={x} cy={y} r={black ? 34 : 24} fill={black ? (now ? K.gold : "#1C1A3A") : "rgba(255,255,255,0.05)"} stroke={black ? K.gold : "rgba(255,255,255,0.25)"} strokeWidth={black ? 3 : 1.5} />
            <text x={x} y={y + (black ? 11 : 8)} textAnchor="middle" fontFamily={sans} fontWeight={800} fontSize={black ? 28 : 21} fill={black ? (now ? K.night : K.champ) : "rgba(255,255,255,0.4)"}>{NAMES[pc]}</text>
            {shown && <text x={hour(pc, R - 62)[0]} y={hour(pc, R - 62)[1] + 14} textAnchor="middle" fontFamily={serif} fontWeight={700} fontSize={40} fill={K.gold}>{STAR.indexOf(pc) + 1}</text>}
            {scene === 3 && DEG[pc] && t < MID && <text x={hour(pc, R - 62)[0]} y={hour(pc, R - 62)[1] + 14} textAnchor="middle" fontFamily={serif} fontWeight={700} fontSize={40} fill={K.gold} opacity={0.8}>{DEG[pc]}</text>}
          </g>
        );
      })}
      {/* hands (hidden behind a big number) */}
      <g opacity={bigNum !== null || (scene === 1 && count > 0) || (scene === 4 && t > WHY + on(4, 1) + 28) ? 0.15 : 1}>
      <line x1={CX} y1={CY} x2={CX + 150 * Math.sin((handA * Math.PI) / 180)} y2={CY - 150 * Math.cos((handA * Math.PI) / 180)} stroke={K.gold} strokeWidth={10} strokeLinecap="round" style={{ filter: "drop-shadow(0 0 8px rgba(243,211,138,0.9))" }} />
      <line x1={CX} y1={CY} x2={CX + 180 * Math.sin((secA * Math.PI) / 180)} y2={CY - 180 * Math.cos((secA * Math.PI) / 180)} stroke={K.rose} strokeWidth={3} strokeLinecap="round" />
      <circle cx={CX} cy={CY} r={12} fill={K.gold} />
      </g>
      {scene === 4 && <rect x={CX - 96} y={CY + 34} width={192} height={52} rx={26} fill={K.night} stroke={K.gold} strokeWidth={2} opacity={interpolate(t, [WHY + on(4, 1) + 30, WHY + on(4, 1) + 40], [0, 1], LINEAR)} />}
      {scene === 4 && <text x={CX} y={CY + 70} textAnchor="middle" fontFamily={serif} fontWeight={600} fontSize={28} fill={K.champ} opacity={interpolate(t, [WHY + on(4, 1) + 30, WHY + on(4, 1) + 40], [0, 1], LINEAR)}>no gap of 1</text>}
      {bigNum !== null && <text x={CX} y={CY + 44} textAnchor="middle" fontFamily={serif} fontWeight={700} fontSize={140} fill={K.ivory} opacity={0.9} style={{ filter: "drop-shadow(0 0 20px rgba(243,211,138,0.8))" }}>{bigNum}</text>}
      {scene === 1 && count > 0 && <text x={CX} y={CY + 48} textAnchor="middle" fontFamily={serif} fontWeight={700} fontSize={150} fill={K.gold} opacity={0.95}>{count}</text>}

      {/* the keyboard: frosted glass whites, glowing black keys */}
      <rect x={KX - 12} y={KY - 14} width={KW + 24} height={KH + 26} rx={18} fill="#0E0D24" stroke={K.gold} strokeOpacity={0.35} strokeWidth={2} />
      {Array.from({ length: HI - LO + 1 }, (_, i) => LO + i).sort((a, b) => Number(isBlack(a)) - Number(isBlack(b))).map((m) => {
        const black = isBlack(m), now = lit.includes(m), x = kx(m);
        const label = scene === 2 && now ? NAMES[m % 12] : scene === 3 && t < MID && black ? String(DEG[m % 12]) : null;
        return (
          <g key={m}>
            {now && <rect x={x - 6} y={KY - 6} width={(black ? BW : WW) + 12} height={(black ? KH * 0.62 : KH) + 12} rx={10} fill={K.gold} opacity={0.6} filter="url(#soft)" />}
            <rect x={black ? x : x + 2} y={KY} width={black ? BW : WW - 4} height={black ? KH * 0.62 : KH} rx={black ? 6 : 8} fill={now ? K.gold : black ? "url(#glassKey)" : "rgba(251,246,234,0.16)"} stroke={black ? K.gold : "rgba(251,246,234,0.3)"} strokeWidth={black ? 2.5 : 1.5} />
            {label && <text x={x + (black ? BW : WW) / 2} y={KY + (black ? KH * 0.62 - 18 : KH - 22)} textAnchor="middle" fontFamily={sans} fontWeight={900} fontSize={black ? 24 : 26} fill={now ? K.night : K.champ}>{label}</text>}
          </g>
        );
      })}
    </svg>
  );

  return (
    <AbsoluteFill style={{ fontFamily: sans, color: K.ivory, overflow: "hidden", background: `radial-gradient(120% 80% at 50% 40%, ${K.deep}, ${K.night})` }}>
      {split > 0.2 && <AbsoluteFill style={{ translate: `${-split}px 0`, opacity: 0.5, mixBlendMode: "screen", filter: "sepia(1) saturate(6) hue-rotate(-50deg)" }}>{stage}</AbsoluteFill>}
      {split > 0.2 && <AbsoluteFill style={{ translate: `${split}px 0`, opacity: 0.5, mixBlendMode: "screen", filter: "sepia(1) saturate(6) hue-rotate(160deg)" }}>{stage}</AbsoluteFill>}
      <AbsoluteFill style={{ scale: String(1 + 0.03 * hit) }}>{stage}</AbsoluteFill>
      {[ANSWER, SLOW, TWIST, WHY].map(sweep)}
      {title}
      {scene === 2 && t >= SLOW + on(2, 1) && <div style={{ position: "absolute", right: 96, top: 616, padding: "10px 24px", borderRadius: 999, backgroundColor: K.gold, color: K.night, fontSize: 34, fontWeight: 900, rotate: "4deg", scale: String(spring({ frame: t - SLOW - on(2, 1), fps: 30, config: { damping: 9, stiffness: 170 } })) }}>🔖 Save this</div>}
      {scene === 4 && <FollowCard f={f} at={on(4, 2)} next="New lessons all year" ink={K.night} paper={K.ivory} accent={K.gold} top={420} />}

      <EdHeader tag="NEW YEAR SPECIAL" note={["comment a number 👇", "the answer", "play it", "countdown", "the answer ↓"][scene]} chapters={["Hook", "Answer", "Play", "Countdown", "Why"]} chapter={scene} progress={(f + 1) / len} dark />
      <EdCaption dark text={script[scene].show} f={f} len={len} voice={LEAD[scene] + sec(scene)} />

      <Audio src={staticFile("vertical/newyear1/seg-song.wav")} volume={(v) => 0.62 * Math.min(1, (END * 2 - v) / 60)} />
      {STARTS.map((x, i) => <Sequence key={i} from={Math.round((x + LEAD[i]) * 2)} layout="none"><Audio src={staticFile(`vertical/newyear1/vo-${i + 1}.wav`)} volume={0.95} /></Sequence>)}
      {[ANSWER, SLOW, TWIST, WHY].map((x) => <Sequence key={`s${x}`} from={Math.round((x - 8) * 2)} durationInFrames={120} layout="none"><Audio src={staticFile("sfx/swish.wav")} volume={0.18} /></Sequence>)}
      {[0, 2 * B, 4 * B].map((x) => <Sequence key={`c${x}`} from={Math.round(x * 2)} durationInFrames={120} layout="none"><Audio src={staticFile("sfx/crackle.wav")} volume={0.12} /></Sequence>)}
      {[0, 1, 2, 3, 4].map((k) => <Sequence key={`t${k}`} from={Math.round((TWIST + k * B) * 2)} durationInFrames={40} layout="none"><Audio src={staticFile("sfx/tick.wav")} volume={0.25} /></Sequence>)}
      <Sequence from={Math.round(MID * 2)} durationInFrames={180} layout="none"><Audio src={staticFile("sfx/impact.wav")} volume={0.3} /></Sequence>
      <Sequence from={Math.round((MID + 2) * 2)} durationInFrames={180} layout="none"><Audio src={staticFile("sfx/crackle.wav")} volume={0.22} /></Sequence>
    </AbsoluteFill>
  );
};

/** Cover, inside the 3:4 crop (y 240–1680). */
export const NewYear1Cover = () => (
  <AbsoluteFill style={{ fontFamily: sans, color: K.ivory, background: `radial-gradient(120% 80% at 50% 40%, ${K.deep}, ${K.night})` }}>
    <div style={{ position: "absolute", left: 80, right: 80, top: 300, display: "flex", flexDirection: "column", alignItems: "center", gap: 24 }}>
      <div style={{ padding: "10px 26px", borderRadius: 999, fontSize: 32, fontWeight: 900, color: K.night, backgroundColor: K.gold }}>NEW YEAR SPECIAL</div>
      <div style={{ fontFamily: serif, fontSize: 98, fontWeight: 600, lineHeight: 1.04, textAlign: "center" }}>The midnight song.<br /><span style={{ color: K.gold }}>Only black keys.</span></div>
    </div>
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, translate: "0 140px" }}>
      <circle cx={CX} cy={CY} r={R + 46} fill="rgba(255,255,255,0.06)" stroke={K.gold} strokeOpacity={0.6} strokeWidth={3} />
      <polyline points={[...STAR, STAR[0]].map((pc) => hour(pc).join(",")).join(" ")} fill="none" stroke={K.gold} strokeWidth={5} strokeLinejoin="round" />
      {BLACK.map((pc) => <g key={pc}><circle cx={hour(pc)[0]} cy={hour(pc)[1]} r={34} fill={K.gold} /><text x={hour(pc)[0]} y={hour(pc)[1] + 11} textAnchor="middle" fontFamily={sans} fontWeight={800} fontSize={28} fill={K.night}>{NAMES[pc]}</text></g>)}
    </svg>
  </AbsoluteFill>
);
