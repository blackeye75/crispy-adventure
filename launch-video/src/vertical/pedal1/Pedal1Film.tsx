import { Audio } from "@remotion/media";
import type { ReactNode } from "react";
import { AbsoluteFill, Easing, interpolate, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import { LINEAR, sans } from "../../theme";
import { dotX, RealNeck, stringY } from "../fretboard";
import { FollowCard } from "../motion";
import { card, P, PopChrome, Shapes, Sticker } from "../pop";
import script from "./script.json";
import timing from "./timing.json";

// Reel 69, Pattern #16: one key never moves (a pedal point). The left hand holds one low C while the right hand climbs
// C Dm Em F G C. When the held note is in the chord it rests; when it isn't, it rubs and the music leans forward. Guitar:
// the open low E rings under two small shapes sliding up strings 4, 3 and 2 (E F♯m G♯m A B E). Twist: hold G instead,
// and the same chords lean towards home until they land on C. Bright pop style.
// Experimental (REEL-VIRAL §7e): world, a navy anchor chained to the held key, and each chord card tied to it by an
// elastic string; material, rubber: the string hangs slack when the held note is in the chord and pulls tight and
// trembles when it rubs; transition, the anchor drops and the camera follows it down into the next scene.
// Rendered at 60 fps; timing is in 30 fps units (t = frame / 2). 90 bpm, a beat is 20 units.
// OWNER REVIEW: the guitar shapes (x 2 1 0 on strings 4 3 2 for E, 4 2 2 for F♯m and so on) and which fingers hold them.

const B = 20;
const HOOK = 0, PIANO = 10 * B, GUITAR = 24 * B, TWIST = 35 * B, WHY = 47 * B, END = 59 * B;
export const PEDAL1_FRAMES = END * 2;
const STARTS = [HOOK, PIANO, GUITAR, TWIST, WHY];
const LEAD = [4, 4, 4, 4, 8];
const on = (i: number, p: number) => LEAD[i] + Math.round(timing[i].onsets[p] * 30);
const ASK = on(0, 1);

const TRI: Record<string, number[]> = { C: [60, 64, 67], Dm: [62, 65, 69], Em: [64, 67, 71], F: [65, 69, 72], G: [67, 71, 74] };
const PROG = ["C", "Dm", "Em", "F", "G", "C"];
const GT: [string, number[], number[]][] = [["E", [52, 56, 59], [2, 1, 0]], ["F♯m", [54, 57, 61], [4, 2, 2]], ["G♯m", [56, 59, 63], [6, 4, 4]], ["A", [57, 61, 64], [7, 6, 5]], ["B", [59, 63, 66], [9, 8, 7]], ["E", [64, 68, 71], [14, 13, 12]]];
type Hit = { at: number; i: number; name: string; notes: number[]; pedal: number; frets?: number[] };
const STEP = [1.5, 2, 1.5, 1.5, 1.5];
const HITS: Hit[] = STARTS.flatMap((s0, sc) => (sc === 2
  ? GT.map(([name, notes, frets], i): Hit => ({ at: s0 + i * STEP[sc] * B, i, name, notes, pedal: 40, frets }))
  : PROG.map((name, i): Hit => ({ at: s0 + i * STEP[sc] * B, i, name: name, notes: [...TRI[name], TRI[name][0] + 12], pedal: sc === 3 && i < 5 ? 55 : 48 }))));
const rubs = (h: Hit) => !h.notes.some((m) => m % 12 === h.pedal % 12);

// keyboard C3 to E5
const LO = 48, HI = 76, KX = 80, KW = 920, KY = 1010, KH = 270;
const isBlack = (m: number) => [1, 3, 6, 8, 10].includes(m % 12);
const WHITES = Array.from({ length: HI - LO + 1 }, (_, i) => LO + i).filter((m) => !isBlack(m));
const WW = KW / WHITES.length, BW = WW * 0.6;
const kx = (m: number) => (isBlack(m) ? KX + WHITES.indexOf(m - 1) * WW + WW - BW / 2 : KX + WHITES.indexOf(m) * WW);
const kmid = (m: number) => kx(m) + (isBlack(m) ? BW : WW) / 2;
const NAME = ["C", "C♯", "D", "E♭", "E", "F", "F♯", "G", "A♭", "A", "B♭", "B"];
const SHARP = ["C", "C♯", "D", "D♯", "E", "F", "F♯", "G", "G♯", "A", "A♯", "B"]; // the guitar scene is in E: G♯ and D♯, never A♭ and E♭

// cards: six in a row
const CW = 132, CG = 25.6, CY0 = 628, CH = 148;
const cardX = (i: number) => 80 + i * (CW + CG);
// the guitar neck for the guitar scene
const NG = { from: 0, to: 15, width: 920, height: 340 }, NTOP = 940;

const Anchor = ({ x, y, s = 1, swing = 0 }: { x: number; y: number; s?: number; swing?: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${swing}) scale(${s})`}>
    <circle cx={0} cy={-44} r={11} fill="none" stroke={P.navy} strokeWidth={7} />
    <rect x={-5} y={-34} width={10} height={58} rx={4} fill={P.navy} />
    <rect x={-20} y={-22} width={40} height={9} rx={4} fill={P.navy} />
    <path d="M -30 6 Q -26 30 0 32 Q 26 30 30 6" fill="none" stroke={P.navy} strokeWidth={9} strokeLinecap="round" />
    <path d="M -38 12 L -30 2 L -22 14 Z M 38 12 L 30 2 L 22 14 Z" fill={P.navy} />
  </g>
);

/** Reel 69: Pattern #16. 9:16, 60 fps, 39.3 s. */
export const Pedal1Film = () => {
  const frame = useCurrentFrame(), t = frame / 2;
  const scene = STARTS.filter((x) => t >= x).length - 1, start = STARTS[scene], f = t - start, len = (STARTS[scene + 1] ?? END) - start;
  const hit = HITS.filter((h) => h.at <= t).pop() ?? HITS[0], age = t - hit.at;
  const names = scene === 2 ? GT.map((g) => g[0]) : PROG;
  const guitar = scene === 2;

  // the camera follows the anchor down: the stage rises out at a scene's end and in from below at the next one
  const inU = scene === 0 ? 1 : Easing.out(Easing.cubic)(Math.min(1, f / 12));
  const outU = Easing.in(Easing.cubic)(interpolate(t, [start + len - 8, start + len], [0, 1], LINEAR)) * (scene < 4 ? 1 : 0);
  const camY = 520 * (1 - inU) - 520 * outU;
  // the anchor: falls onto its key at each scene start (bounces), hops from G back home to C at the end of the twist
  const drop = scene === 0 ? 1 : Easing.bounce(Math.min(1, f / 16));
  const pedalX = guitar ? 80 + dotX(NG, 0) : kmid(hit.pedal), pedalY = guitar ? NTOP + stringY(NG, 6) + 24 : KY + KH - 64;
  const home = scene === 3 ? Easing.inOut(Easing.cubic)(interpolate(t, [TWIST + 7.5 * B - 8, TWIST + 7.5 * B], [0, 1], LINEAR)) : 0;
  const ax = scene === 3 ? kmid(55) + (kmid(48) - kmid(55)) * home : pedalX;
  const ay = (pedalY - 700 * (1 - drop)) - 90 * Math.sin(home * Math.PI);
  const landAge = scene === 0 ? 99 : f - 16;
  const swing = landAge >= 0 && landAge < 30 ? 14 * Math.exp(-landAge / 8) * Math.sin(landAge * 0.7) : 0;

  // the elastic: from the anchor to the card of the chord that sounds; slack when it rests, tight and trembling when it rubs
  const tight = rubs(hit), sp = spring({ frame: age, fps: 30, config: { damping: 10, stiffness: 140 } });
  const cx = cardX(hit.i) + CW / 2, cy = CY0 + CH - 10 - 14 * sp;
  const mx = (ax + cx) / 2, my = (ay - 40 + cy) / 2;
  const slack = tight ? 0 : 1, wobble = tight ? 7 * Math.sin(t * 3.1) : 26 * Math.sin(t / 9);
  const ctrlX = mx + slack * (90 + wobble) * (1 - 0.5 * (1 - sp)) + (tight ? wobble : 0), ctrlY = my + slack * 120;
  const rope = `M ${ax} ${ay - 52} Q ${ctrlX} ${ctrlY} ${cx} ${cy}`;

  const lit: Record<number, string> = {};
  if (!guitar) { hit.notes.forEach((m) => { lit[m] = P.coral; }); lit[hit.pedal] = P.blue; }
  const ring = age < 14 ? age : -1;

  const T = (a: ReactNode, at0: number, size = 96, key?: string) => {
    const s = at0 < 0 ? 1 : spring({ frame: t - at0, fps: 30, config: { damping: 11, stiffness: 160 } });
    return <div key={key} style={{ position: "absolute", left: 80, right: 80, top: 290, height: 270, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", fontSize: size, fontWeight: 900, lineHeight: 1.08, letterSpacing: -2, color: P.navy, opacity: Math.min(1, s * 1.4), scale: String(0.85 + 0.15 * s) }}><div>{a}</div></div>;
  };
  const hl = (x: ReactNode, bg = P.coral) => <span style={{ backgroundColor: bg, color: P.white, padding: "0 18px", borderRadius: 18, display: "inline-block", rotate: "-2deg", boxShadow: `5px 5px 0 ${P.navy}` }}>{x}</span>;
  const title = scene === 0 ? (t < ASK ? T(<>One key<br />{hl("never moves.", P.blue)}</>, -1, 112) : T(<>Which chord gave<br />you {hl("chills? 👇")}</>, ASK, 92, "ask"))
    : scene === 1 ? T(<>Hold {hl("low C,", P.blue)}<br />climb the chords.</>, PIANO + 14, 96)
    : scene === 2 ? T(<>Let the {hl("open E", P.blue)}<br />ring.</>, GUITAR + 14, 100)
    : scene === 3 ? (home < 0.5 ? T(<>Now hold {hl("G.", P.blue)}</>, TWIST + 14, 112) : T(<>…and land<br />{hl("home on C.")}</>, TWIST + 7.5 * B, 104, "home"))
    : t < WHY + on(4, 2) ? T(<>Here’s {hl("why.")}</>, WHY + 14, 112) : null;

  return (
    <AbsoluteFill style={{ fontFamily: sans, color: P.navy, overflow: "hidden", backgroundColor: P.bg }}>
      <Shapes frame={frame / 2} beat={age < 8 ? 1 - age / 8 : 0} />
      <div style={{ position: "absolute", inset: 0, translate: `0 ${camY}px` }}>
        {/* chord cards */}
        {names.map((n, i) => {
          const now = i === hit.i && (scene !== 4 || true), past = i < hit.i;
          const s = now ? spring({ frame: age, fps: 30, config: { damping: 9, stiffness: 170 } }) : 0;
          const why = scene === 4 && t >= WHY + on(4, 1) - 6;
          const r = rubs(HITS.find((h) => h.at >= start && h.i === i) ?? hit);
          return (
            <div key={i} style={{ ...card, position: "absolute", left: cardX(i), top: CY0 - 16 * s, width: CW, height: CH, display: "flex", alignItems: "center", justifyContent: "center", fontSize: n.length > 2 ? 40 : 52, fontWeight: 900, backgroundColor: now ? P.coral : P.white, color: now ? P.white : P.navy, opacity: past || now ? 1 : 0.75, rotate: `${now ? -3 * s : 0}deg` }}>
              <div style={{ position: "absolute", left: -14, top: -16, width: 44, height: 44, borderRadius: 999, backgroundColor: P.bg, border: `4px solid ${P.navy}`, fontSize: 24, fontWeight: 900, display: "flex", alignItems: "center", justifyContent: "center", color: P.navy }}>{i + 1}</div>
              {n}
              {why && <div style={{ position: "absolute", bottom: -58, left: -8, right: -8, padding: "6px 0", borderRadius: 999, fontSize: 24, fontWeight: 900, textAlign: "center", color: P.white, backgroundColor: r ? P.red : P.mint, border: `3px solid ${P.navy}` }}>{r ? "rubs ↗" : "rests ✓"}</div>}
            </div>
          );
        })}

        {guitar
          ? <RealNeck {...NG} left={80} top={NTOP} tilt={14} numbers dots={[{ s: 6, fret: 0, c: P.blue, ring: true }, ...(hit.frets ?? []).map((fr, k) => ({ s: 4 - k, fret: fr, c: P.coral, label: SHARP[hit.notes[k] % 12], ink: P.white }))]} pluck={{ 6: age * 2, 4: age * 2 - 2, 3: age * 2 - 4, 2: age * 2 - 6 }} dimStrings={[1, 5]} />
          : (
            <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
              <rect x={KX - 10} y={KY - 10} width={KW + 20} height={KH + 20} rx={24} fill={P.navy} />
              {Array.from({ length: HI - LO + 1 }, (_, i) => LO + i).sort((a, b) => Number(isBlack(a)) - Number(isBlack(b))).map((m) => {
                const black = isBlack(m), c = lit[m], x = kx(m);
                return (
                  <g key={m}>
                    <rect x={black ? x : x + 3} y={KY} width={black ? BW : WW - 6} height={black ? KH * 0.6 : KH} rx={black ? 8 : 10} fill={c ?? (black ? P.navy : P.white)} stroke={P.navy} strokeWidth={3} />
                    {c && !black && m !== hit.pedal && <text x={x + WW / 2} y={KY + KH - 22} textAnchor="middle" fontFamily={sans} fontWeight={900} fontSize={26} fill={P.white}>{NAME[m % 12]}</text>}
                  </g>
                );
              })}
              {ring >= 0 && hit.notes.map((m) => <circle key={m} cx={kmid(m)} cy={KY - 30} r={10 + ring * 2.4} fill="none" stroke={P.coral} strokeWidth={6} opacity={1 - ring / 14} />)}
            </svg>
          )}

        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          {tight && <path d={rope} fill="none" stroke={P.coral} strokeWidth={16} opacity={0.35} />}
          <path d={rope} fill="none" stroke={tight ? P.red : P.navy} strokeWidth={tight ? 7 : 6} strokeLinecap="round" strokeDasharray={tight ? undefined : "2 0"} />
          <circle cx={cx} cy={cy} r={9} fill={P.navy} />
          <Anchor x={ax} y={ay} s={guitar ? 0.8 : 1} swing={swing} />
          {tight && [0, 1, 2].map((k) => { const u = ((t * 0.9 + k * 7) % 21) / 21; return <path key={k} d={`M ${mx + 40 - 8} ${my + (k - 1) * 40} l 8 -10 l 8 10 l 8 -10`} fill="none" stroke={P.red} strokeWidth={4} strokeLinecap="round" opacity={1 - u} />; })}
        </svg>
      </div>

      {title}
      {scene === 1 && <div style={{ position: "absolute", right: 90, top: 866 }}><Sticker f={f} at={2 * B} bg={P.blue} tilt={4} style={{ fontSize: 40, padding: "10px 28px" }}>🔖 Save this</Sticker></div>}
      {scene === 4 && <FollowCard f={f} at={on(4, 2)} next="Pattern #17" ink={P.navy} paper={P.white} accent={P.coral} top={420} />}
      <PopChrome tag="PATTERN #16" level="Easy" promise={["comment 1 to 6 👇", "piano", "guitar", "the twist", "here's why ↓"][scene]} chapters={["Hook", "Piano", "Guitar", "Twist", "Why"]} chapter={scene} f={f} len={len} caption={script[scene].show} />

      <Audio src={staticFile("vertical/pedal1/seg-song.wav")} volume={(v) => 0.62 * Math.min(1, (END * 2 - v) / 60)} />
      {STARTS.map((x, i) => <Sequence key={i} from={Math.round((x + LEAD[i]) * 2)} layout="none"><Audio src={staticFile(`vertical/pedal1/vo-${i + 1}.wav`)} volume={0.95} /></Sequence>)}
      {STARTS.slice(1).map((x) => <Sequence key={`d${x}`} from={Math.round((x - 8) * 2)} durationInFrames={90} layout="none"><Audio src={staticFile("sfx/whoosh.wav")} volume={0.16} /></Sequence>)}
      {STARTS.slice(1).map((x) => <Sequence key={`s${x}`} from={Math.round((x + 15) * 2)} durationInFrames={120} layout="none"><Audio src={staticFile("sfx/sub.wav")} volume={0.3} /></Sequence>)}
      {HITS.filter(rubs).map((h) => <Sequence key={`r${h.at}`} from={Math.round(h.at * 2)} durationInFrames={50} layout="none"><Audio src={staticFile("sfx/slap.wav")} volume={0.05} /></Sequence>)}
    </AbsoluteFill>
  );
};

/** Cover, inside the 3:4 crop (y 240–1680). */
export const Pedal1Cover = () => (
  <AbsoluteFill style={{ fontFamily: sans, color: P.navy, backgroundColor: P.bg }}>
    <div style={{ position: "absolute", left: 80, right: 80, top: 300, display: "flex", flexDirection: "column", alignItems: "center", gap: 28 }}>
      <div style={{ padding: "10px 26px", borderRadius: 999, fontSize: 32, fontWeight: 900, color: P.white, backgroundColor: P.navy }}>PATTERN #16</div>
      <div style={{ fontSize: 120, fontWeight: 900, lineHeight: 1.08, letterSpacing: -3, textAlign: "center" }}>One key<br /><span style={{ backgroundColor: P.blue, color: P.white, padding: "0 20px", borderRadius: 20, boxShadow: `6px 6px 0 ${P.navy}` }}>never moves.</span></div>
    </div>
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, translate: "0 40px" }}>
      <rect x={KX - 10} y={KY - 10} width={KW + 20} height={KH + 20} rx={24} fill={P.navy} />
      {Array.from({ length: HI - LO + 1 }, (_, i) => LO + i).sort((a, b) => Number(isBlack(a)) - Number(isBlack(b))).map((m) => {
        const black = isBlack(m), c = m === 48 ? P.blue : [67, 71, 74].includes(m) ? P.coral : undefined;
        return <rect key={m} x={black ? kx(m) : kx(m) + 3} y={KY} width={black ? BW : WW - 6} height={black ? KH * 0.6 : KH} rx={black ? 8 : 10} fill={c ?? (black ? P.navy : P.white)} stroke={P.navy} strokeWidth={3} />;
      })}
      <path d={`M ${kmid(48)} ${KY + KH - 116} Q ${kmid(60)} ${KY - 150} ${kmid(71)} ${KY - 30}`} fill="none" stroke={P.red} strokeWidth={7} strokeLinecap="round" />
      <Anchor x={kmid(48)} y={KY + KH - 64} />
    </svg>
  </AbsoluteFill>
);
