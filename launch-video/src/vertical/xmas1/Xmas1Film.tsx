import { Audio } from "@remotion/media";
import type { ReactNode } from "react";
import { AbsoluteFill, Easing, interpolate, random, Sequence, staticFile, useCurrentFrame } from "remotion";
import { LINEAR, sans } from "../../theme";
import { pop } from "../aurora";
import { FollowCard } from "../motion";
import { card, P, PopChordBox, Sticker } from "../pop";
import { ProCaption, ProHeader, ring } from "../pro";
import script from "./script.json";
import timing from "./timing.json";

// Reel 60, Pattern #15: the Christmas-movie chord. C → F → Fm → C: Fm (F A♭ C) is the iv chord borrowed from C minor,
// and its A♭ falls a half step from F's A. Twist: the last line of Silent Night (Gruber, 1818, public domain) over F,
// Fm, C. Experimental (REEL-VIRAL §7e): world, a snow globe holding the keyboard, shaken by every chord; material, the Fm
// chord turns the picture into a warm film flashback (grade, grain, light leak, push-in); transition, a giant snowflake.
// Rendered at 60 fps; timing is in 30 fps units (t = frame / 2). 90 bpm, a beat is 20 units.
// OWNER REVIEW: guitar fingering (positions only); the Silent Night transcription; "nostalgia" as a description.

const B = 20;
const SHOW = 0, PATTERN = 8 * B, GUITAR = 19 * B, TWIST = 27 * B, WHY = 42 * B, END = 55 * B;
export const XMAS1_FRAMES = END * 2;
const STARTS = [SHOW, PATTERN, GUITAR, TWIST, WHY];
const LEAD = [4, 6, 4, 6, 8];
const on = (i: number, p: number) => LEAD[i] + Math.round(timing[i].onsets[p] * 30);
const ASK = on(0, 1);

const V: Record<string, number[]> = { C: [60, 64, 67], F: [60, 65, 69], Fm: [60, 65, 68] };
type Ev = { at: number; name: string; n?: number; melt?: boolean };
const EVENTS: Ev[] = [
  { at: 0, name: "C", n: 1 }, { at: 40, name: "F", n: 2 }, { at: 80, name: "Fm", n: 3, melt: true }, { at: 120, name: "C", n: 4 },
  { at: PATTERN, name: "C" }, { at: PATTERN + 40, name: "F" }, { at: PATTERN + 100, name: "Fm", melt: true }, { at: PATTERN + 160, name: "C" },
  { at: GUITAR + 20, name: "C" }, { at: GUITAR + 60, name: "F" }, { at: GUITAR + 100, name: "Fm" },
  { at: TWIST, name: "F" }, { at: TWIST + 60, name: "Fm", melt: true }, { at: TWIST + 120, name: "F" }, { at: TWIST + 180, name: "Fm", melt: true }, { at: TWIST + 240, name: "C" },
  { at: WHY, name: "C" }, { at: WHY + 60, name: "F" }, { at: WHY + 120, name: "Fm", melt: true }, { at: WHY + 180, name: "C" },
];
const evAt = (t: number) => [...EVENTS].reverse().find((e) => e.at <= t) ?? EVENTS[0];
const HITS = EVENTS.map((e) => e.at);
// Silent Night, last line: [beat in the twist, midi, syllable]
const MEL: [number, number, string][] = [[6, 72, "Sleep"], [7.5, 67, "in"], [8, 64, "heav"], [9, 67, "en"], [10.5, 65, "ly"], [11, 62, ""], [12, 60, "peace"]];

// the globe and the keys inside it
const G = { cx: 540, cy: 940, rx: 470, ry: 360 };
const LO = 55, HI = 72, KX = 160, KW = 760, KY = 980, KH = 220;
const isBlack = (m: number) => [1, 3, 6, 8, 10].includes(m % 12);
const WHITES = Array.from({ length: HI - LO + 1 }, (_, i) => LO + i).filter((m) => !isBlack(m));
const WW = KW / WHITES.length, BW = WW * 0.6, BH = KH * 0.6;
const kx = (m: number) => (isBlack(m) ? KX + WHITES.indexOf(m - 1) * WW + WW - BW / 2 : KX + WHITES.indexOf(m) * WW);
const kmid = (m: number) => kx(m) + (isBlack(m) ? BW : WW) / 2;
const NAME = ["C", "D♭", "D", "E♭", "E", "F", "G♭", "G", "A♭", "A", "B♭", "B"];

const Keys = ({ lit }: { lit: Record<number, string> }) => {
  const key = (m: number) => {
    const black = isBlack(m), x = kx(m), w = black ? BW : WW, h = black ? BH : KH, c = lit[m];
    return (
      <g key={m}>
        <rect x={black ? x : x + 3} y={KY} width={black ? w : w - 6} height={h} rx={black ? 8 : 12} fill={c ?? (black ? P.navy : "#FDFBF4")} stroke={P.navy} strokeWidth={4} />
        {c && <text x={x + w / 2} y={KY + h - (black ? 18 : 26)} textAnchor="middle" fontFamily={sans} fontWeight={900} fontSize={black ? 22 : 30} fill={P.white}>{NAME[m % 12]}</text>}
      </g>
    );
  };
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      <rect x={KX - 12} y={KY - 16} width={KW + 24} height={KH + 28} rx={22} fill={P.navy} stroke="#2B3466" strokeWidth={3} />
      {WHITES.map(key)}
      {Array.from({ length: HI - LO + 1 }, (_, i) => LO + i).filter(isBlack).map(key)}
    </svg>
  );
};

/** Snow inside the globe: falling slowly, swirled up by every shake. */
const GlobeSnow = ({ t, swirl }: { t: number; swirl: number }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    <defs><clipPath id="dome"><ellipse cx={G.cx} cy={G.cy} rx={G.rx - 6} ry={G.ry - 6} /></clipPath></defs>
    <g clipPath="url(#dome)">
      {Array.from({ length: 150 }, (_, i) => {
        const h = 2 * G.ry, x0 = G.cx - G.rx + random(`x${i}`) * 2 * G.rx, v = 0.5 + random(`v${i}`) * 1.1, r = 2 + random(`r${i}`) * 5;
        const y = G.cy - G.ry + ((random(`y${i}`) * h + t * v) % h), ph = random(`p${i}`) * 6.28;
        const x = x0 + 14 * Math.sin(t / 30 + ph) + swirl * 120 * Math.sin(t / 7 + ph * 3);
        return <circle key={i} cx={x} cy={y - swirl * 90 * Math.abs(Math.cos(t / 9 + ph))} r={r} fill="#fff" opacity={0.55 + 0.4 * random(`o${i}`)} />;
      })}
    </g>
  </svg>
);
/** Background snow on the night sky, behind the globe (slower, smaller: parallax). */
const SkySnow = ({ t }: { t: number }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
    {Array.from({ length: 70 }, (_, i) => {
      const x = random(`sx${i}`) * 1080 + 20 * Math.sin(t / 40 + i), y = (random(`sy${i}`) * 1920 + t * (0.4 + random(`sv${i}`) * 0.6)) % 1920;
      return <circle key={i} cx={x} cy={y} r={1.5 + random(`sr${i}`) * 2.5} fill="#fff" opacity={0.25 + 0.3 * random(`so${i}`)} />;
    })}
  </svg>
);
/** The glass dome: rim, reflections, and its base with fairy lights that blink on the beat. */
const Dome = ({ t, front }: { t: number; front?: boolean }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
    <defs>
      <radialGradient id="glass" cx="0.4" cy="0.3" r="0.8"><stop offset="0" stopColor="#9FC3FF" stopOpacity="0.28" /><stop offset="0.7" stopColor="#3A4C99" stopOpacity="0.12" /><stop offset="1" stopColor="#fff" stopOpacity="0.2" /></radialGradient>
      <linearGradient id="base" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#C8413F" /><stop offset="1" stopColor="#8E2522" /></linearGradient>
    </defs>
    {!front && <ellipse cx={G.cx} cy={G.cy} rx={G.rx} ry={G.ry} fill="url(#glass)" />}
    {!front && <ellipse cx={G.cx} cy={G.cy + G.ry - 70} rx={G.rx * 0.72} ry={70} fill="#F4F7FF" />}
    {front && (
      <>
        <ellipse cx={G.cx} cy={G.cy} rx={G.rx} ry={G.ry} fill="none" stroke="#fff" strokeOpacity={0.45} strokeWidth={5} />
        <path d={`M ${G.cx - G.rx * 0.78} ${G.cy - G.ry * 0.25} A ${G.rx * 0.82} ${G.ry * 0.82} 0 0 1 ${G.cx - G.rx * 0.2} ${G.cy - G.ry * 0.86}`} fill="none" stroke="#fff" strokeOpacity={0.5} strokeWidth={14} strokeLinecap="round" />
        <path d={`M ${G.cx + G.rx * 0.7} ${G.cy + G.ry * 0.2} A ${G.rx * 0.8} ${G.ry * 0.8} 0 0 1 ${G.cx + G.rx * 0.45} ${G.cy + G.ry * 0.6}`} fill="none" stroke="#fff" strokeOpacity={0.22} strokeWidth={8} strokeLinecap="round" />
        <path d={`M ${G.cx - 330} 1262 L ${G.cx + 330} 1262 L ${G.cx + 380} 1336 L ${G.cx - 380} 1336 Z`} fill="url(#base)" stroke={P.navy} strokeWidth={4} />
        {Array.from({ length: 11 }, (_, k) => {
          const x = G.cx - 300 + k * 60, lit = (Math.floor(t / B) + k) % 3 === 0;
          return <circle key={k} cx={x} cy={1299} r={9} fill={[P.bg, P.mint, P.white][k % 3]} opacity={lit ? 1 : 0.35} style={{ filter: lit ? "drop-shadow(0 0 8px #FFE88A)" : undefined }} />;
        })}
      </>
    )}
  </svg>
);

/** A giant snowflake that spins in, fills the frame white, and fades: the cut happens while it covers everything. */
const FlakeWipe = ({ t, at }: { t: number; at: number }) => {
  const u = (t - at + 12) / 22;
  if (u < 0 || u > 1) return null;
  const grow = Easing.in(Easing.cubic)(Math.min(1, u / 0.55)), white = u < 0.55 ? Math.max(0, (u - 0.4) / 0.15) : 1 - (u - 0.55) / 0.45;
  const arm = (k: number) => (
    <g key={k} transform={`rotate(${k * 60})`}>
      <rect x={-14} y={-560} width={28} height={560} rx={14} />
      {[200, 330, 440].map((y) => <g key={y}><rect x={-10} y={-y - 120} width={20} height={130} rx={10} transform={`rotate(40 0 ${-y})`} /><rect x={-10} y={-y - 120} width={20} height={130} rx={10} transform={`rotate(-40 0 ${-y})`} /></g>)}
    </g>
  );
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(540 960) rotate(${u * 140}) scale(${0.1 + grow * 3.4})`} fill="#fff">{[0, 1, 2, 3, 4, 5].map(arm)}<circle r={70} /></g>
      </svg>
      <AbsoluteFill style={{ backgroundColor: "#fff", opacity: Math.max(0, white) }} />
    </AbsoluteFill>
  );
};

/** Reel 60: Pattern #15. 9:16, 60 fps, 37 s. */
export const Xmas1Film = () => {
  const frame = useCurrentFrame(), t = frame / 2;
  const scene = STARTS.filter((x) => t >= x).length - 1, start = STARTS[scene], f = t - start, len = (STARTS[scene + 1] ?? END) - start;
  const ev = evAt(t), age = t - ev.at, guitar = scene === 2;

  // the flashback: rises while an F minor rings, falls when C comes home
  const fmAt = EVENTS.filter((e) => e.name === "Fm").map((e) => e.at), endAt = EVENTS.filter((e) => e.name !== "Fm").map((e) => e.at);
  const lastFm = Math.max(-999, ...fmAt.filter((x) => x <= t)), lastOther = Math.max(-999, ...endAt.filter((x) => x <= t));
  const fm = lastFm > lastOther ? interpolate(t - lastFm, [0, 14], [0, 1], { ...LINEAR, easing: Easing.out(Easing.cubic) }) : interpolate(t - lastOther, [0, 10], [lastFm > -999 && lastOther - lastFm < 80 ? 1 : 0, 0], LINEAR);

  // every chord shakes the globe: a damped rock, and the snow swirls up
  const sinceHit = t - ev.at, rock = sinceHit < 30 ? 1.6 * Math.exp(-sinceHit / 8) * Math.sin(sinceHit * 0.7) : 0;
  const swirl = Math.min(1.4, HITS.reduce((a, h) => a + (t >= h ? Math.exp(-(t - h) / 22) : 0), 0) * 0.6);

  // what's lit: chord tones blue, the borrowed A♭ coral, the Silent Night note mint
  const lit: Record<number, string> = {};
  if (!guitar) V[ev.name].forEach((m) => (lit[m] = m === 68 ? P.coral : P.blue));
  const melNow = scene === 3 ? [...MEL].reverse().find(([b]) => TWIST + b * B <= t) : undefined;
  if (melNow && t < TWIST + 15 * B) lit[melNow[1]] = P.mint;

  // the A drips down to A♭ on a melt: a glowing drop slides one key with a sag, then splashes
  const melt = ev.melt && !guitar && age < 26;
  const mu = Math.min(1, Math.max(0, (age - 2) / 12)), me = Easing.inOut(Easing.cubic)(mu);
  const dropX = kmid(69) + (kmid(68) - kmid(69)) * me, dropY = 900 + 50 * Math.sin(mu * Math.PI);

  // chord cards: all four in the hook (numbered for the question), the current one elsewhere
  const cardStyle = (on: boolean, coral: boolean) => ({ ...card, boxShadow: `7px 7px 0 ${P.mint}`, backgroundColor: coral && on ? P.coral : P.white, color: coral && on ? P.white : P.navy, fontWeight: 900 });
  const row = !guitar && (
    <div style={{ position: "absolute", left: 80, right: 80, top: 656, display: "flex", justifyContent: "center", gap: 20 }}>
      {(scene === 0 || scene === 4 ? EVENTS.slice(0, 4) : [ev]).map((e, i) => {
        const now = scene === 0 ? ev.at === e.at : scene === 4 ? ev.at === WHY + i * 60 : true;
        return (
          <div key={`${e.at}${i}`} style={{ ...cardStyle(now, e.name === "Fm"), padding: "10px 26px", fontSize: 52, display: "flex", alignItems: "center", gap: 12, translate: `0 ${now ? -10 : 0}px`, opacity: now ? 1 : 0.6, scale: String(scene === 0 && t < 1 ? 1 : now ? 0.92 + 0.08 * pop(t, ev.at, 9, 220) : 0.92) }}>
            {e.n && scene === 0 && <span style={{ fontSize: 32, width: 44, height: 44, borderRadius: 99, display: "inline-flex", alignItems: "center", justifyContent: "center", backgroundColor: P.navy, color: P.white }}>{e.n}</span>}
            {e.name === "Fm" ? "F minor" : e.name}
          </div>
        );
      })}
    </div>
  );

  // guitar: C, then F → F minor (G string, fret 2 → 1)
  const gStage = guitar && (
    <div style={{ position: "absolute", left: 80, right: 80, top: 660, display: "flex", flexDirection: "column", alignItems: "center", gap: 24 }}>
      {t < GUITAR + 56 ? (
        <PopChordBox name="C" frets={["x", 3, 2, 0, 1, 0]} style={{ scale: String(0.86 * pop(t, GUITAR + 10, 11, 190)), boxShadow: `8px 8px 0 ${P.mint}` }} />
      ) : (
        <div style={{ display: "flex", gap: 8, alignItems: "center", scale: String(0.82) }}>
          <PopChordBox name="F" frets={["x", "x", 3, 2, 1, 1]} on={t < GUITAR + 100} style={{ boxShadow: `8px 8px 0 ${P.mint}` }} />
          <div style={{ fontSize: 72, fontWeight: 900, color: P.white }}>→</div>
          <PopChordBox name="F minor" frets={["x", "x", 3, 1, 1, 1]} on={t >= GUITAR + 100} style={{ boxShadow: `8px 8px 0 ${P.coral}` }} />
        </div>
      )}
      {t >= GUITAR + 100 && <div style={{ ...card, backgroundColor: P.coral, color: P.white, padding: "12px 28px", fontSize: 40, fontWeight: 900, scale: String(pop(t, GUITAR + 100, 10, 200)), boxShadow: `6px 6px 0 ${P.navy}` }}>G string: fret 2 → 1</div>}
    </div>
  );

  // twist: the lyric, lit syllable by syllable
  const lyric = scene === 3 && t >= TWIST + 5 * B && (
    <div style={{ position: "absolute", left: 80, right: 80, top: 800, display: "flex", justifyContent: "center", gap: 6, fontSize: 56, fontWeight: 900, fontStyle: "italic", color: P.white, opacity: interpolate(t, [TWIST + 5 * B, TWIST + 6 * B], [0, 1], LINEAR) }}>
      {MEL.filter(([, , s]) => s).map(([b, , s], i) => {
        const at = TWIST + b * B, lit2 = t >= at;
        return <span key={i} style={{ color: lit2 ? P.bg : "rgba(255,255,255,0.45)", textShadow: lit2 ? "0 0 18px rgba(255,216,77,0.7)" : undefined, marginLeft: ["en", "ly"].includes(s) ? -6 : 8 }}>{["en", "ly"].includes(s) ? `-${s}` : s}</span>;
      })}
    </div>
  );

  const T = (a: ReactNode, at: number, size = 100, key?: string) => {
    const s = at < 0 ? 1 : pop(t, at, 9, 200);
    return <div key={key} style={{ position: "absolute", left: 80, right: 80, top: 290, height: 270, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", fontSize: size, fontWeight: 900, lineHeight: 1.02, letterSpacing: -2, color: P.white, scale: String(0.85 + 0.15 * s), rotate: `${(1 - s) * -4}deg` }}><div>{a}</div></div>;
  };
  const red = (x: ReactNode) => <span style={{ color: P.coral }}>{x}</span>;
  const title = scene === 0 ? (t < ASK ? T(<>This chord sounds<br />like {red("Christmas.")}</>, -1, 100) : T(<>Which one?<br />{red("Comment 1, 2, 3 or 4 👇")}</>, ASK, 84, "ask"))
    : scene === 1 ? T(<>Drop {red("one note.")}</>, PATTERN + 4, 112)
    : scene === 2 ? T(<>One string {red("moves.")}</>, GUITAR + 4, 108)
    : scene === 3 ? T(<>The {red("movie")}<br />ending.</>, TWIST + 4, 112)
    : T(<>Here’s {red("why.")}</>, WHY + 8, 112);

  const S = ({ x, name, volume }: { x: number; name: string; volume: number }) => <Sequence from={Math.max(0, Math.round(x * 2))} durationInFrames={160} layout="none"><Audio src={staticFile(`sfx/${name}.wav`)} volume={volume} /></Sequence>;
  const beats = Array.from({ length: END / B }, (_, k) => k * B).filter((x) => (x < TWIST || x >= WHY) && x % (2 * B) === B); // sleigh bells on 2 and 4

  return (
    <AbsoluteFill style={{ fontFamily: sans, color: P.white, overflow: "hidden", backgroundColor: "#11163A" }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 70% 45% at 50% 50%, #2A3A8C, transparent 75%), linear-gradient(180deg, #0C1030, #1A2160 70%, #0C1030)" }} />
      <SkySnow t={t} />
      {/* the stage: push in and grade toward a warm memory on F minor */}
      <AbsoluteFill style={{ scale: String(1 + 0.035 * fm + 0.01 * ring(t, HITS, 4)), transformOrigin: "50% 52%", filter: fm > 0.01 ? `sepia(${0.55 * fm}) saturate(${1 - 0.15 * fm}) brightness(${1 + 0.06 * fm})` : undefined }}>
        <AbsoluteFill style={{ rotate: `${rock}deg`, transformOrigin: "50% 75%" }}>
          <Dome t={t} />
          <GlobeSnow t={t} swirl={swirl} />
          {guitar ? gStage : (
            <>
              <Keys lit={lit} />
              {melt && (
                <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
                  <circle cx={dropX} cy={dropY} r={26} fill={P.coral} style={{ filter: "drop-shadow(0 0 14px rgba(255,94,91,0.9))" }} />
                  <circle cx={dropX - 8} cy={dropY - 9} r={7} fill="#fff" opacity={0.7} />
                  {age > 14 && Array.from({ length: 8 }, (_, k) => { const a = (k / 8) * 6.28, d = 20 + (age - 14) * 6; return <circle key={k} cx={kmid(68) + Math.cos(a) * d} cy={dropY + Math.sin(a) * d * 0.6} r={Math.max(0, 8 - (age - 14) * 0.7)} fill={P.coral} />; })}
                </svg>
              )}
              {row}
              {lyric}
            </>
          )}
          <Dome t={t} front />
        </AbsoluteFill>
      </AbsoluteFill>
      {/* the flashback's film: grain, a drifting light leak and a soft vignette */}
      {fm > 0.01 && (
        <AbsoluteFill style={{ pointerEvents: "none" }}>
          <AbsoluteFill style={{ background: `radial-gradient(circle at ${30 + 40 * Math.sin(t / 40)}% ${20 + 10 * Math.cos(t / 30)}%, rgba(255,150,60,${0.35 * fm}), transparent 45%)`, mixBlendMode: "screen" }} />
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, opacity: 0.16 * fm }}>
            <filter id="fg"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={Math.floor(t * 2) % 9} /></filter>
            <rect width={1080} height={1920} filter="url(#fg)" />
          </svg>
          <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 60% at 50% 50%, transparent 55%, rgba(40,20,0,${0.5 * fm}))` }} />
        </AbsoluteFill>
      )}
      {scene === 1 && <div style={{ position: "absolute", left: 80, top: 560 }}><Sticker f={f} at={on(1, 2) + 20} bg={P.coral} tilt={-5} style={{ fontSize: 40, padding: "8px 26px", boxShadow: `6px 6px 0 ${P.mint}` }}>🔖 Save this</Sticker></div>}
      {scene === 4 && t >= WHY + on(4, 1) && t < WHY + on(4, 2) + 90 && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 800, display: "flex", justifyContent: "center" }}>
          <div style={{ ...card, backgroundColor: P.coral, color: P.white, padding: "12px 28px", fontSize: 40, fontWeight: 900, boxShadow: `6px 6px 0 ${P.mint}`, scale: String(pop(f, on(4, 1), 10, 200)) }}>A♭: borrowed from C minor</div>
        </div>
      )}
      {title}
      {scene === 4 && <FollowCard f={f} at={on(4, 2) + 100} next="Pattern #16" ink={P.navy} paper={P.white} accent={P.coral} top={800} />}
      {[PATTERN, GUITAR, TWIST, WHY].map((x) => <FlakeWipe key={x} t={t} at={x} />)}

      <ProHeader tag="PATTERN #15" level="EASY" promise={scene >= 4 ? "the answer ↓" : scene === 0 ? "comment 1–4 👇" : "save it 🔖"} chapters={["Hear it", "Piano", "Guitar", "Movie", "Why"]} chapter={scene} f={f} len={len} fg={P.white}
        level01={0.35 + 0.65 * ring(t, HITS, 5)} />
      <ProCaption line={script[scene]} timing={timing[scene]} f={f} lead={LEAD[scene]} len={len} stick={P.coral} />

      <Audio src={staticFile("vertical/xmas1/seg-song.wav")} volume={(v) => (v / 2 < PATTERN ? 0.8 : v / 2 >= WHY ? 0.42 : 0.55) * Math.min(1, (END * 2 - v) / 60)} />
      {STARTS.map((x, i) => <Sequence key={i} from={Math.round((x + LEAD[i]) * 2)} layout="none"><Audio src={staticFile(`vertical/xmas1/vo-${i + 1}.wav`)} volume={0.95} /></Sequence>)}
      {beats.map((x) => <S key={x} x={x} name="jingle" volume={0.1} />)}
      <S x={0} name="jingle" volume={0.22} />
      {HITS.filter((x) => x > 0).map((x) => <S key={`h${x}`} x={x - 3} name="whoosh" volume={0.07} />)}
      {fmAt.map((x) => <S key={`c${x}`} x={x} name="crackle" volume={0.18} />)}
      {EVENTS.filter((e) => e.melt).map((e) => <S key={`d${e.at}`} x={e.at + 13} name="drip" volume={0.22} />)}
      {[PATTERN, GUITAR, TWIST, WHY].map((x) => <S key={`w${x}`} x={x - 12} name="swish" volume={0.24} />)}
      <S x={PATTERN + on(1, 2) + 20} name="pop" volume={0.24} />
      <S x={WHY + on(4, 2) + 124} name="pop" volume={0.3} />
    </AbsoluteFill>
  );
};

/** Cover, inside the 3:4 crop (y 240–1680). */
export const Xmas1Cover = () => (
  <AbsoluteFill style={{ fontFamily: sans, color: P.white, backgroundColor: "#11163A" }}>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 70% 45% at 50% 50%, #2A3A8C, transparent 75%), linear-gradient(180deg, #0C1030, #1A2160 70%, #0C1030)" }} />
    <SkySnow t={40} />
    <div style={{ position: "absolute", left: 80, right: 80, top: 300, display: "flex", flexDirection: "column", alignItems: "center", gap: 24 }}>
      <div style={{ ...card, color: P.navy, padding: "10px 28px", fontSize: 34, fontWeight: 900, boxShadow: `6px 6px 0 ${P.mint}` }}>PATTERN #15</div>
      <div style={{ fontSize: 108, fontWeight: 900, lineHeight: 1, letterSpacing: -3, textAlign: "center" }}>The <span style={{ color: P.coral }}>Christmas</span><br />chord.</div>
    </div>
    <Dome t={0} />
    <GlobeSnow t={40} swirl={0.3} />
    <Keys lit={{ 60: P.blue, 65: P.blue, 68: P.coral }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 700, display: "flex", justifyContent: "center" }}>
      <div style={{ ...card, color: P.navy, padding: "10px 30px", fontSize: 60, fontWeight: 900, boxShadow: `7px 7px 0 ${P.mint}` }}>?</div>
    </div>
    <Dome t={0} front />
  </AbsoluteFill>
);
