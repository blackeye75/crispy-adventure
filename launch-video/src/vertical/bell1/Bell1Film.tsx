import { Audio } from "@remotion/media";
import type { ReactNode } from "react";
import { AbsoluteFill, Easing, interpolate, random, Sequence, staticFile, useCurrentFrame } from "remotion";
import { LINEAR, sans } from "../../theme";
import { pop } from "../aurora";
import { FollowCard, Mono } from "../motion";
import { E, EdCaption, EdHeader } from "../editorial";
import script from "./script.json";
import timing from "./timing.json";

// Reel 61, Your ear knows #2: one note is secretly a chord. A string vibrates as a whole and, at the same time, in
// halves, thirds, quarters, fifths and sixths: the harmonics of C3 are C3, C4, G4, C5, E5 and G5, so a major chord is
// hidden in every note. A tuned church bell's partials are different: hum (C3), prime (C4), tierce (a minor third,
// E♭4), quint (G4) and nominal (C5), which is part of why bells sound bittersweet. On a guitar string the halves,
// thirds, quarters and fifths have their nodes over frets 12, 7, 5 and about 4. Sound: scripts/make-overtones.py.
// Experimental (REEL-VIRAL §7e): world, a bell tower at midnight with one crane down; material, sound as light (rings
// and standing waves); transition, the camera flies through a ring of light.
// Rendered at 60 fps; timing is in 30 fps units (t = frame / 2).
// OWNER REVIEW: the bell-partial wording; how to play harmonics on guitar is not stated (only where the nodes are).

const HOOK = 0, SPLIT = 140, STACK = 440, BELL = 700, WHY = 875, END = 1175;
export const BELL1_FRAMES = END * 2;
const STARTS = [HOOK, SPLIT, STACK, BELL, WHY];
const LEAD = [4, 4, 4, 6, 8];
const sec = (i: number) => Math.ceil(timing[i].seconds * 30);
const on = (i: number, p: number) => LEAD[i] + Math.round(timing[i].onsets[p] * 30);
const ASK = on(0, 1);
const TONE = (n: number) => SPLIT + 118 + (n - 1) * 28; // harmonic n sounds alone
const STACK_AT = STACK + 88, PIANO_AGAIN = STACK + 228, BELL_AT = BELL + 2;
const GOLD = "#F2C14E", NIGHT = "#0A0E1F";

const HARM = [48, 60, 67, 72, 76, 79]; // harmonics 1 to 6 of C3
const BELLP: [number, string][] = [[48, "hum"], [60, "prime"], [63, "tierce"], [67, "quint"], [72, "nominal"]];
const FRETS: Record<number, string> = { 2: "fret 12", 3: "fret 7", 4: "fret 5", 5: "≈ fret 4" };

// the keyboard, C3 to G5
const LO = 48, HI = 79, KX = 80, KW = 920, KY = 960, KH = 220;
const isBlack = (m: number) => [1, 3, 6, 8, 10].includes(m % 12);
const WHITES = Array.from({ length: HI - LO + 1 }, (_, i) => LO + i).filter((m) => !isBlack(m));
const WW = KW / WHITES.length, BW = WW * 0.6, BH = KH * 0.6;
const kx = (m: number) => (isBlack(m) ? KX + WHITES.indexOf(m - 1) * WW + WW - BW / 2 : KX + WHITES.indexOf(m) * WW);
const kmid = (m: number) => kx(m) + (isBlack(m) ? BW : WW) / 2;
const NAME = ["C", "D♭", "D", "E♭", "E", "F", "G♭", "G", "A♭", "A", "B♭", "B"];

const Keys = ({ lit, glow, labels }: { lit: Record<number, string>; glow: Record<number, number>; labels: Record<number, ReactNode> }) => {
  const key = (m: number) => {
    const black = isBlack(m), x = kx(m), w = black ? BW : WW, h = black ? BH : KH, c = lit[m], g = glow[m] ?? 0;
    return (
      <g key={m}>
        {g > 0.02 && <rect x={x - 6} y={KY - 6} width={w + 12} height={h + 12} rx={10} fill={c ?? GOLD} opacity={0.5 * g} filter="url(#kglow)" />}
        <rect x={black ? x : x + 2} y={KY} width={black ? w : w - 4} height={h} rx={black ? 5 : 8} fill={c ?? (black ? "#15171F" : "#F3EEE2")} stroke="#05060B" strokeWidth={2} />
        {c && <text x={x + w / 2} y={KY + h - (black ? 16 : 22)} textAnchor="middle" fontFamily={sans} fontWeight={900} fontSize={black ? 18 : 22} fill={black ? "#fff" : NIGHT}>{NAME[m % 12]}</text>}
      </g>
    );
  };
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      <defs><filter id="kglow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={12} /></filter></defs>
      <rect x={KX - 10} y={KY - 14} width={KW + 20} height={KH + 24} rx={14} fill="#05060B" />
      {WHITES.map(key)}
      {Array.from({ length: HI - LO + 1 }, (_, i) => LO + i).filter(isBlack).map(key)}
      {Object.entries(labels).map(([m, l]) => <text key={m} x={kmid(Number(m))} y={KY - (Number(m) === 63 ? 64 : 30)} textAnchor="middle" fontFamily={sans} fontWeight={900} fontSize={30} fill={lit[Number(m)] ?? GOLD}>{l}</text>)}
    </svg>
  );
};

// the string: x 120 to 960 at screen y 790, drawn as a standing wave
const SX0 = 120, SX1 = 960, SY = 790;
const StringWave = ({ t, modes, labelN }: { t: number; modes: [number, number][]; labelN?: number }) => {
  const pts = Array.from({ length: 121 }, (_, i) => {
    const u = i / 120;
    const y = modes.reduce((a, [n, amp]) => a + amp * Math.sin(n * Math.PI * u) * Math.cos(t * (0.55 + 0.18 * n)), 0);
    return `${i ? "L" : "M"} ${SX0 + (SX1 - SX0) * u} ${SY + y}`;
  }).join(" ");
  const ghost = modes.length === 1 && modes[0][1] > 4 ? Array.from({ length: 121 }, (_, i) => { const u = i / 120; return `${i ? "L" : "M"} ${SX0 + (SX1 - SX0) * u} ${SY - modes[0][1] * Math.sin(modes[0][0] * Math.PI * u)}`; }).join(" ") : "";
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      <defs><filter id="sglow" x="-10%" y="-200%" width="120%" height="500%"><feGaussianBlur stdDeviation={8} /></filter></defs>
      {ghost && <path d={ghost} fill="none" stroke={GOLD} strokeOpacity={0.25} strokeWidth={3} strokeDasharray="6 10" />}
      {ghost && <path d={ghost.replace(/ (\d+\.?\d*) (\d+\.?\d*)/g, (_, x, y) => ` ${x} ${2 * SY - Number(y)}`)} fill="none" stroke={GOLD} strokeOpacity={0.25} strokeWidth={3} strokeDasharray="6 10" />}
      <path d={pts} fill="none" stroke={GOLD} strokeWidth={12} opacity={0.55} filter="url(#sglow)" />
      <path d={pts} fill="none" stroke="#FFF4D6" strokeWidth={4} />
      <rect x={SX0 - 14} y={SY - 40} width={14} height={80} rx={4} fill="#3A3426" />
      <rect x={SX1} y={SY - 40} width={14} height={80} rx={4} fill="#3A3426" />
      {labelN && labelN > 1 && Array.from({ length: labelN - 1 }, (_, k) => {
        const x = SX0 + ((SX1 - SX0) * (k + 1)) / labelN;
        return <g key={k}><circle cx={x} cy={SY} r={7} fill={E.paper} />{k === 0 && FRETS[labelN] && <text x={x} y={SY + 74} textAnchor="middle" fontFamily="JetBrains Mono" fontWeight={700} fontSize={22} fill={E.paper} opacity={0.75}>{FRETS[labelN]}</text>}</g>;
      })}
    </svg>
  );
};

/** The bell: bronze with a rim light, swinging; struck, it throws out rings of light. */
const Bell = ({ x, y, s, swing, t, struck }: { x: number; y: number; s: number; swing: number; t: number; struck: number[] }) => (
  <div style={{ position: "absolute", left: x - 300, top: y - 60, width: 600, height: 640, transformOrigin: "300px 60px", rotate: `${swing}deg`, scale: String(s) }}>
    <svg width={600} height={640} style={{ overflow: "visible" }}>
      <defs>
        <linearGradient id="bronze" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#3B2410" /><stop offset="0.35" stopColor="#B07A35" /><stop offset="0.55" stopColor="#F2C77A" /><stop offset="0.8" stopColor="#8A5A24" /><stop offset="1" stopColor="#2A1808" /></linearGradient>
        <radialGradient id="mouth" cx="0.5" cy="0.2" r="0.8"><stop offset="0" stopColor="#120B05" /><stop offset="1" stopColor="#3B2410" /></radialGradient>
      </defs>
      <rect x={270} y={20} width={60} height={60} rx={16} fill="#2A1808" />
      <path d="M 300 70 C 190 70 170 170 165 300 C 160 420 120 470 70 520 L 530 520 C 480 470 440 420 435 300 C 430 170 410 70 300 70 Z" fill="url(#bronze)" />
      <ellipse cx={300} cy={520} rx={230} ry={40} fill="url(#mouth)" stroke="#E8B868" strokeWidth={6} />
      <path d="M 180 300 L 420 300 M 150 440 L 450 440" stroke="#5A3A16" strokeWidth={6} opacity={0.6} />
      <circle cx={300 + 30 * Math.sin(t / 6)} cy={560} r={26} fill="#2A1808" />
    </svg>
    {struck.map((at, k) => {
      const a = t - at;
      if (a < 0 || a > 60) return null;
      return [0, 1, 2].map((j) => { const aj = a - j * 8; if (aj < 0) return null; const r = 60 + aj * 14; return <div key={`${k}${j}`} style={{ position: "absolute", left: 300 - r, top: 500 - r * 0.35, width: 2 * r, height: 0.7 * r, borderRadius: "50%", border: `${Math.max(1, 6 - aj / 10)}px solid ${[GOLD, "#FFE9B0", "#F4A261"][j]}`, opacity: Math.max(0, 1 - aj / 50) }} />; });
    })}
  </div>
);

/** A ring of light the camera flies through: it grows past the frame while the picture zooms through it. */
const RingFly = ({ t, at }: { t: number; at: number }) => {
  const u = (t - at + 8) / 18;
  if (u < 0 || u > 1) return null;
  const r = 80 + Easing.in(Easing.cubic)(u) * 1500;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 540 - r, top: 900 - r, width: 2 * r, height: 2 * r, borderRadius: "50%", border: `${30 + 40 * u}px solid ${GOLD}`, boxShadow: `0 0 80px ${GOLD}, inset 0 0 80px ${GOLD}`, opacity: 1 - Math.max(0, (u - 0.7) / 0.3) }} />
      <AbsoluteFill style={{ backgroundColor: "#FFF4D6", opacity: Math.max(0, 0.5 - Math.abs(u - 0.45) * 3) }} />
    </AbsoluteFill>
  );
};

/** Reel 61: Your ear knows #2. 9:16, 60 fps, 39 s. */
export const Bell1Film = () => {
  const frame = useCurrentFrame(), t = frame / 2;
  const scene = STARTS.filter((x) => t >= x).length - 1, start = STARTS[scene], f = t - start, len = (STARTS[scene + 1] ?? END) - start;

  // the crane: from the bell down to the string and piano (the bell rises out of frame), drifting gently throughout
  const crane = Easing.inOut(Easing.cubic)(interpolate(t, [SPLIT - 6, SPLIT + 30], [0, 1], LINEAR));
  const fly = (x: number) => (t >= x - 8 && t < x ? 1 + 0.35 * Easing.in(Easing.cubic)((t - x + 8) / 8) : t >= x && t < x + 12 ? 0.88 + 0.12 * Easing.out(Easing.cubic)((t - x) / 12) : 1);
  const zoom = fly(STACK) * fly(BELL) * fly(WHY) * (1 + 0.012 * Math.sin(t / 47));

  // what's lit
  const lit: Record<number, string> = {}, glow: Record<number, number> = {}, labels: Record<number, ReactNode> = {};
  let modes: [number, number][] = [[1, 4 + 2 * Math.sin(t / 20)]], labelN: number | undefined;
  if (scene === 1) {
    const n = [6, 5, 4, 3, 2, 1].find((k) => t >= TONE(k));
    if (t >= SPLIT + 4 && t < TONE(1)) { lit[48] = GOLD; modes = [[1, 40 * Math.exp(-(t - SPLIT - 4) / 60)]]; }
    HARM.forEach((m, i) => { if (n && i + 1 <= n) { lit[m] = i + 1 === n ? GOLD : "#B9A374"; labels[m] = `×${i + 1}`; glow[m] = i + 1 === n ? 1 : 0.2; } });
    if (n) { modes = [[n, 46]]; labelN = n; }
  } else if (scene === 2) {
    const k = Math.min(6, Math.max(0, Math.floor((t - STACK_AT) / 13.5) + 1));
    HARM.slice(0, t < STACK_AT ? 6 : k).forEach((m, i) => { lit[m] = t >= PIANO_AGAIN ? (i === 0 ? GOLD : "#6E6447") : GOLD; glow[m] = t >= PIANO_AGAIN ? (i === 0 ? 1 : 0.35 + 0.15 * Math.sin(t / 4 + i)) : 0.7; labels[m] = `×${i + 1}`; });
    modes = HARM.slice(0, Math.max(1, t < STACK_AT ? 6 : k)).map((_, i) => [i + 1, 36 / (i + 1) ** 0.7] as [number, number]);
    if (t >= PIANO_AGAIN) modes = HARM.map((_, i) => [i + 1, (34 / (i + 1) ** 0.7) * Math.exp(-(t - PIANO_AGAIN) / 50)] as [number, number]);
  } else if (scene === 3) {
    BELLP.forEach(([m, name], i) => { const at = BELL_AT + 10 + i * 6; if (t >= at) { lit[m] = m === 63 ? E.accent : GOLD; glow[m] = m === 63 ? 1 : 0.5; labels[m] = name; } });
  } else if (scene === 4) {
    const cyc = Math.floor((t - WHY) / 40) % 4;
    modes = [[cyc + 1, 44]]; labelN = cyc + 1;
    [60, 64, 67, 72].forEach((m) => { if (t >= WHY + on(4, 2)) { lit[m] = m === 64 ? E.accent : GOLD; glow[m] = 0.8; } });
    if (t >= WHY + on(4, 2)) { labels[60] = "C"; labels[64] = "E"; labels[67] = "G"; }
  }

  // light drops: each new harmonic falls from the string into its key
  const drops = scene === 1 ? HARM.map((m, i) => {
    const at = TONE(i + 1), a = t - at;
    if (a < 0 || a > 16) return null;
    const u = Math.min(1, a / 10), sx = SX0 + (SX1 - SX0) / (2 * (i + 1)), x = sx + (kmid(m) - sx) * Easing.inOut(Easing.cubic)(u), y = SY + (KY - 20 - SY) * Easing.in(Easing.quad)(u) - 40 * Math.sin(u * Math.PI);
    return <circle key={m} cx={x} cy={y} r={u < 1 ? 14 : 14 + (a - 10) * 5} fill={u < 1 ? "#FFF4D6" : "none"} stroke={GOLD} strokeWidth={u < 1 ? 0 : 4} opacity={u < 1 ? 1 : Math.max(0, 1 - (a - 10) / 6)} style={{ filter: `drop-shadow(0 0 10px ${GOLD})` }} />;
  }) : null;

  // the world: the bell up in the tower, the string and keys below (only the bell part moves with the crane)
  const bellY = 640 - crane * 1500, showBigBell = t < SPLIT + 34;
  const smallBell = scene === 3;
  const bellSwing = (at: number) => (t >= at ? 9 * Math.exp(-(t - at) / 40) * Math.sin((t - at) / 6) : 0);
  const lowerY = (1 - crane) * 1400; // the string and keys rise into frame as the camera cranes down

  const T = (a: ReactNode, at: number, size = 100, key?: string) => {
    const s = at < 0 ? 1 : pop(t, at, 12, 170);
    return <div key={key} style={{ position: "absolute", left: 80, right: 80, top: 290, height: 270, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", fontSize: size, fontWeight: 900, lineHeight: 1.02, letterSpacing: -2, color: E.paper, opacity: Math.min(1, s * 1.5), translate: `0 ${(1 - s) * 30}px` }}><div>{a}</div></div>;
  };
  const gold = (x: ReactNode) => <span style={{ color: GOLD }}>{x}</span>;
  const title = scene === 0 ? (t < ASK ? T(<>One note.<br />{gold("Hiding five more.")}</>, -1, 108) : T(<>How many notes?<br />{gold("Comment a number 👇")}</>, ASK, 86, "ask"))
    : scene === 1 ? (t < TONE(6) + 30 ? T(<>Listen {gold("inside")}<br />one note.</>, SPLIT + 30) : T(<>{gold("6 notes")}<br />in one.</>, TONE(6) + 30, 112, "six"))
    : scene === 2 ? T(<>Stack them…<br />{gold("one note again.")}</>, STACK + 10, 96)
    : scene === 3 ? T(<>A bell hides a<br /><span style={{ color: E.accent }}>minor third.</span></>, BELL + 10, 96)
    : T(<>Here’s {gold("why.")}</>, WHY + 10, 112);
  const whyTag = scene === 4 && f < on(4, 2) + 96 && (
    <div style={{ position: "absolute", left: 0, right: 0, top: 640, display: "flex", justifyContent: "center", gap: 16 }}>
      {["whole", "halves", "thirds", "quarters"].map((w, i) => {
        const cur = Math.floor((t - WHY) / 40) % 4 === i;
        return <div key={w} style={{ padding: "8px 20px", borderRadius: 999, border: `3px solid ${cur ? GOLD : "rgba(239,233,221,0.3)"}`, color: cur ? NIGHT : E.paper, backgroundColor: cur ? GOLD : "transparent", fontSize: 30, fontWeight: 800 }}>{w}</div>;
      })}
    </div>
  );
  const chordPill = scene === 4 && t >= WHY + on(4, 2) && (
    <div style={{ position: "absolute", left: 0, right: 0, top: 1214, display: "flex", justifyContent: "center" }}>
      <div style={{ padding: "10px 30px", borderRadius: 999, backgroundColor: GOLD, color: NIGHT, fontSize: 40, fontWeight: 900, scale: String(pop(f, on(4, 2), 10, 200)), opacity: f > on(4, 2) + 90 ? 0 : 1 }}>C + E + G = C major</div>
    </div>
  );

  const S = ({ x, src, volume, dur = 200 }: { x: number; src: string; volume: number; dur?: number }) => <Sequence from={Math.max(0, Math.round(x * 2))} durationInFrames={dur * 2} layout="none"><Audio src={staticFile(src)} volume={volume} /></Sequence>;
  const cap = { text: script[scene].show, f, len, voice: LEAD[scene] + sec(scene) };

  return (
    <AbsoluteFill style={{ fontFamily: sans, color: E.paper, overflow: "hidden", backgroundColor: NIGHT }}>
      {/* the night and the tower: a moonlit sky, stone arches, one warm key light from above */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 60% 40% at 50% 20%, #26305E, transparent 70%), linear-gradient(180deg, #070A18, #121A38 60%, #070A18)" }} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, translate: `0 ${-crane * 260}px` }}>
        {[0, 1].map((k) => <path key={k} d={`M ${k ? 1080 : 0} 1920 L ${k ? 1080 : 0} 400 Q ${k ? 1080 : 0} 120 ${k ? 760 : 320} 60`} fill="none" stroke="#1C2244" strokeWidth={70} />)}
        {Array.from({ length: 60 }, (_, i) => <circle key={i} cx={random(`st${i}`) * 1080} cy={random(`sy${i}`) * 700} r={1 + random(`sr${i}`) * 1.6} fill="#fff" opacity={0.2 + 0.5 * random(`so${i}`) * (0.6 + 0.4 * Math.sin(t / 10 + i))} />)}
      </svg>
      <AbsoluteFill style={{ background: `conic-gradient(from 168deg at 50% -10%, transparent 0deg, rgba(242,193,78,0.13) 8deg, rgba(242,193,78,0.06) 16deg, transparent 24deg)` }} />
      {/* snow drifting through the light */}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {Array.from({ length: 90 }, (_, i) => {
          const near = i % 3 === 0, x = random(`fx${i}`) * 1080 + 30 * Math.sin(t / 35 + i), y = (random(`fy${i}`) * 1920 + t * (near ? 1.6 : 0.7) - crane * (near ? 500 : 200) + 4000) % 1920;
          return <circle key={i} cx={x} cy={y} r={near ? 4 : 2} fill="#fff" opacity={near ? 0.5 : 0.3} style={{ filter: near ? "blur(1.5px)" : undefined }} />;
        })}
      </svg>

      <AbsoluteFill style={{ scale: String(zoom), transformOrigin: "50% 47%" }}>
        {showBigBell && <Bell x={540} y={bellY} s={1} swing={bellSwing(0)} t={t} struck={[0]} />}
        {!showBigBell && (
          <AbsoluteFill style={{ translate: `0 ${lowerY}px` }}>
            {smallBell ? <Bell x={540} y={600 + 20 * Math.exp(-(t - BELL) / 10)} s={0.45} swing={bellSwing(BELL_AT)} t={t} struck={[BELL_AT]} /> : <StringWave t={t} modes={modes} labelN={labelN} />}
            <Keys lit={lit} glow={glow} labels={labels} />
            <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>{drops}</svg>
            {smallBell && BELLP.map(([m], i) => {
              const at = BELL_AT + 4 + i * 6, a = t - at;
              if (a < 0 || a > 14) return null;
              const u = Math.min(1, a / 8), x = 540 + (kmid(m) - 540) * u, y = 800 + (KY - 20 - 800) * Easing.in(Easing.quad)(u);
              return <svg key={m} width={1080} height={1920} style={{ position: "absolute", inset: 0 }}><circle cx={x} cy={y} r={12} fill={m === 63 ? E.accent : "#FFF4D6"} style={{ filter: `drop-shadow(0 0 10px ${m === 63 ? E.accent : GOLD})` }} /></svg>;
            })}
          </AbsoluteFill>
        )}
        {whyTag}
        {chordPill}
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 70% at 50% 48%, transparent 55%, rgba(0,0,0,0.65))" }} />
      {title}
      {scene === 1 && t >= TONE(6) + 30 && <Mono c={E.paper} size={22} style={{ position: "absolute", left: 0, right: 0, textAlign: "center", top: 1236, opacity: 0.8 }}>{"×1 ×2 ×3 ×4 ×5 ×6: the harmonics of C"}</Mono>}
      {[STACK, BELL, WHY].map((x) => <RingFly key={x} t={t} at={x} />)}
      {scene === 4 && <FollowCard f={f} at={on(4, 2) + 100} next="Your ear knows #3" ink={E.ink} paper={E.paper} accent={E.accent} top={600} />}

      <EdHeader tag="YOUR EAR KNOWS #2" note={["comment a number 👇", "listen inside", "stack them", "the bell", "the answer ↓"][scene]} chapters={["Hook", "Inside", "Stack", "Bell", "Why"]} chapter={scene} progress={(f + 1) / len} dark />
      <EdCaption dark {...cap} />

      {/* sound: the bed under everything; the bell, the piano C and each harmonic on its exact frame */}
      <Audio src={staticFile("vertical/bell1/bed.wav")} volume={(v) => 0.4 * Math.min(1, (END * 2 - v) / 60)} />
      {STARTS.map((x, i) => <Sequence key={i} from={Math.round((x + LEAD[i]) * 2)} layout="none"><Audio src={staticFile(`vertical/bell1/vo-${i + 1}.wav`)} volume={0.95} /></Sequence>)}
      <S x={0} src="vertical/bell1/bell.wav" volume={0.7} />
      <S x={SPLIT + 4} src="notes/48.wav" volume={0.7} />
      {[1, 2, 3, 4, 5, 6].map((n) => <S key={n} x={TONE(n)} src={`vertical/bell1/tone-${n}.wav`} volume={0.5} dur={44} />)}
      <S x={STACK_AT} src="vertical/bell1/stack.wav" volume={0.6} />
      <S x={PIANO_AGAIN} src="notes/48.wav" volume={0.75} />
      <S x={BELL_AT} src="vertical/bell1/bell.wav" volume={0.62} />
      <S x={WHY + on(4, 2)} src="notes/60.wav" volume={0.45} />
      <S x={WHY + on(4, 2) + 1} src="notes/64.wav" volume={0.45} />
      <S x={WHY + on(4, 2) + 2} src="notes/67.wav" volume={0.45} />
      {[STACK, BELL, WHY].map((x) => <S key={`w${x}`} x={x - 8} src="sfx/whoosh.wav" volume={0.25} />)}
      <S x={SPLIT - 6} src="sfx/swish.wav" volume={0.2} />
      <S x={WHY + on(4, 2) + 124} src="sfx/pop.wav" volume={0.3} />
    </AbsoluteFill>
  );
};

/** Cover, inside the 3:4 crop (y 240–1680). */
export const Bell1Cover = () => (
  <AbsoluteFill style={{ fontFamily: sans, color: E.paper, backgroundColor: NIGHT }}>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 60% 40% at 50% 20%, #26305E, transparent 70%), linear-gradient(180deg, #070A18, #121A38 60%, #070A18)" }} />
    <AbsoluteFill style={{ background: `conic-gradient(from 168deg at 50% -10%, transparent 0deg, rgba(242,193,78,0.13) 8deg, rgba(242,193,78,0.06) 16deg, transparent 24deg)` }} />
    <div style={{ position: "absolute", left: 80, right: 80, top: 300, display: "flex", flexDirection: "column", alignItems: "center", gap: 24 }}>
      <div style={{ padding: "10px 26px", borderRadius: 999, fontSize: 32, fontWeight: 900, color: NIGHT, backgroundColor: E.paper }}>YOUR EAR KNOWS #2</div>
      <div style={{ fontSize: 112, fontWeight: 900, lineHeight: 1, letterSpacing: -3, textAlign: "center" }}>One note.<br /><span style={{ color: GOLD }}>Hiding more.</span></div>
    </div>
    <Bell x={540} y={700} s={0.95} swing={4} t={12} struck={[0]} />
  </AbsoluteFill>
);
