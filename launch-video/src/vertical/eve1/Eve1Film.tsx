import { Audio } from "@remotion/media";
import type { ReactNode } from "react";
import { AbsoluteFill, Easing, interpolate, random, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import { LINEAR, sans } from "../../theme";
import { FollowCard } from "../motion";
import { E, EdCaption, EdHeader } from "../editorial";
import { PopChordBox } from "../pop";
import script from "./script.json";
import timing from "./timing.json";

// Reel 63, Christmas in notes #1: Christmas Eve, 1818. Silent Night (music Franz Xaver Gruber, words Joseph Mohr; public
// domain) was first sung on Christmas Eve 1818 in Oberndorf, Austria, with a guitar. The whole carol needs three chords:
// C, G7 and F, in 3/4 (bass, chord, chord). Twist: the whole carol as 12 candles, one per two bars. Why: C E G, F A C and
// G B D hold all seven notes of C major between them.
// Experimental (REEL-VIRAL §7e), minimal: world, one candlelit dark with a barely moving camera; material, notes are flames;
// transition, the flames blow out and their smoke rises into the next scene.
// Rendered at 60 fps; timing is in 30 fps units (t = frame / 2). 108 bpm in 3/4, a beat is 50/3 units.
// OWNER REVIEW: the 1818 story wording; guitar chord shapes (positions only); slot 11 (C then G7).

const B = 50 / 3;
const HOOK = 0, STORY = 165, PLAY = 24 * B, CODE = 42 * B, WHY = 56 * B, END = Math.round(71 * B) + 1;
export const EVE1_FRAMES = END * 2;
const STARTS = [HOOK, STORY, PLAY, CODE, WHY];
const LEAD = [4, 4, 4, 4, 8];
const sec = (i: number) => Math.ceil(timing[i].seconds * 30);
const on = (i: number, p: number) => LEAD[i] + Math.round(timing[i].onsets[p] * 30);
const ASK = on(0, 1);
const GOLD = "#F6C35B", NIGHT = "#0B0A12", WAX = "#EFE6D2";

// the melody of bars 1 to 8, and which chord sounds when (in beats)
const MEL: [number, number][] = [[0, 67], [1.5, 69], [2, 67], [3, 64], [6, 67], [7.5, 69], [8, 67], [9, 64], [12, 74], [14, 74], [15, 71], [18, 72], [20, 72], [21, 67]];
const TONES: Record<string, number[]> = { C: [48, 52, 55, 60], G7: [43, 53, 59, 62], F: [41, 53, 57, 60] };
const BOX: Record<string, (number | "x")[]> = { C: ["x", 3, 2, 0, 1, 0], G7: [3, 2, 0, 0, 0, 1], F: ["x", "x", 3, 2, 1, 1] };
const CODE12 = ["C", "C", "G7", "C", "F", "C", "F", "C", "G7", "C", "C·G7", "C"];

// keyboard C3 to D5
const LO = 48, HI = 74, KX = 80, KW = 920, KH = 200;
const isBlack = (m: number) => [1, 3, 6, 8, 10].includes(m % 12);
const WHITES = Array.from({ length: HI - LO + 1 }, (_, i) => LO + i).filter((m) => !isBlack(m));
const WW = KW / WHITES.length, BW = WW * 0.6;
const kx = (m: number) => (isBlack(m) ? KX + WHITES.indexOf(m - 1) * WW + WW - BW / 2 : KX + WHITES.indexOf(m) * WW);
const Keys = ({ y, lit, gold }: { y: number; lit: number[]; gold: number[] }) => {
  const key = (m: number) => {
    const black = isBlack(m), x = kx(m), w = black ? BW : WW, h = black ? KH * 0.6 : KH, g = gold.includes(m), l = g || lit.includes(m);
    return <rect key={m} x={black ? x : x + 2} y={y} width={black ? w : w - 4} height={h} rx={black ? 4 : 7} fill={g ? GOLD : l ? "#B89A5E" : black ? "#16141C" : "#E9E2D3"} stroke="#050408" strokeWidth={2} style={{ filter: g ? `drop-shadow(0 0 14px ${GOLD})` : undefined }} />;
  };
  const all = Array.from({ length: HI - LO + 1 }, (_, i) => LO + i);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <rect x={KX - 10} y={y - 12} width={KW + 20} height={KH + 22} rx={12} fill="#050408" />
      {all.filter((m) => !isBlack(m)).map(key)}
      {all.filter(isBlack).map(key)}
    </svg>
  );
};

/** One candle: wax, a flickering flame with its glow, and smoke when it goes out. `lit` 0 to 1 is the flame's size. */
const Candle = ({ x, y, h, w, lit, t, seed, smoke, label }: { x: number; y: number; h: number; w: number; lit: number; t: number; seed: number; smoke: number; label?: ReactNode }) => {
  const fl = 1 + 0.06 * Math.sin(t * 0.9 + seed) + 0.04 * Math.sin(t * 2.3 + seed * 3), sway = 4 * Math.sin(t * 0.37 + seed);
  const fh = w * 1.25 * lit * fl;
  return (
    <>
      {lit > 0.02 && <div style={{ position: "absolute", left: x - w * 3, top: y - w * 3.2, width: w * 6, height: w * 6, borderRadius: "50%", background: `radial-gradient(circle, rgba(246,195,91,${0.32 * lit}) 0%, rgba(246,195,91,${0.1 * lit}) 40%, transparent 70%)` }} />}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <defs>
          <linearGradient id={`wax${seed}`} x1="0" x2="1"><stop offset="0" stopColor="#A89878" /><stop offset="0.45" stopColor={WAX} /><stop offset="1" stopColor="#8E7F63" /></linearGradient>
          <radialGradient id={`fl${seed}`} cx="0.5" cy="0.75" r="0.7"><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.35" stopColor="#FFE7A8" /><stop offset="0.75" stopColor={GOLD} /><stop offset="1" stopColor="#E0782B" stopOpacity="0.4" /></radialGradient>
        </defs>
        <rect x={x - w / 2} y={y} width={w} height={h} rx={w * 0.12} fill={`url(#wax${seed})`} />
        <ellipse cx={x} cy={y} rx={w / 2} ry={w * 0.12} fill="#F7F0E0" />
        <path d={`M ${x} ${y} L ${x} ${y - w * 0.18}`} stroke="#2A2118" strokeWidth={3} />
        {lit > 0.02 && <path d={`M ${x} ${y - w * 0.1} C ${x - w * 0.32} ${y - w * 0.3}, ${x - w * 0.2 + sway * 0.4} ${y - fh * 0.7}, ${x + sway} ${y - fh} C ${x + w * 0.2 + sway * 0.4} ${y - fh * 0.7}, ${x + w * 0.32} ${y - w * 0.3}, ${x} ${y - w * 0.1} Z`} fill={`url(#fl${seed})`} />}
        {smoke > 0 && smoke < 50 && [0, 1, 2].map((k) => {
          const a = smoke - k * 4, rise = a * 6;
          if (a < 0) return null;
          const d = Array.from({ length: 9 }, (_, i) => `${i ? "L" : "M"} ${x + 18 * Math.sin(i * 0.9 + a / 9 + k) * (i / 8)} ${y - w * 0.2 - (i / 8) * (40 + rise)}`).join(" ");
          return <path key={k} d={d} fill="none" stroke="#CFC8BC" strokeWidth={4 - k} strokeLinecap="round" opacity={Math.max(0, 0.5 - a / 100)} style={{ filter: "blur(1.5px)" }} />;
        })}
      </svg>
      {label && <div style={{ position: "absolute", left: x - 120, width: 240, top: y + h + 10, textAlign: "center", fontSize: 44, fontWeight: 900, color: lit > 0.5 ? GOLD : "rgba(239,230,210,0.45)" }}>{label}</div>}
    </>
  );
};

// a guitar drawn in one line of smoke (body, sound hole, neck, head)
const GUITAR = "M 640 1010 C 520 1010 500 920 560 870 C 590 845 585 815 560 790 C 520 745 560 690 640 690 C 720 690 760 745 720 790 C 695 815 690 845 720 870 C 780 920 760 1010 640 1010 Z M 640 690 L 640 480 M 612 690 L 612 500 M 668 690 L 668 500 M 606 500 L 674 500 L 664 430 L 616 430 Z";

/** Reel 63: Christmas in notes #1. 9:16, 60 fps, 39 s. */
export const Eve1Film = () => {
  const frame = useCurrentFrame(), t = frame / 2;
  const scene = STARTS.filter((x) => t >= x).length - 1, start = STARTS[scene], f = t - start, len = (STARTS[scene + 1] ?? END) - start;
  const beat = t / B;

  // the blow-out: flames shrink to nothing 10 units before each scene change and smoke rises; new flames ignite at the cut
  const next = STARTS[scene + 1] ?? END + 100; // the last scene never blows out
  const blow = interpolate(t, [next - 10, next - 2], [1, 0], { ...LINEAR, easing: Easing.in(Easing.quad) });
  const ignite = (at: number) => (t < at ? 0 : spring({ frame: t - at, fps: 30, config: { damping: 10, stiffness: 140 } }));
  const smoke = t >= next - 6 ? t - (next - 6) : t - start + 44; // smoke from the last blow-out keeps rising into the new scene
  const camera = 1 + 0.03 * Easing.inOut(Easing.sin)(Math.min(1, f / Math.max(60, len))); // one slow push per scene

  // what sounds now
  const mel = MEL.filter(([b]) => beat >= b && beat < 24).pop();
  const chordAt = (b: number) => (b < 12 ? "C" : b < 18 ? "G7" : "C");
  const playChord = beat >= 24 && beat < 42 ? ["C", "G7", "F"][Math.floor((beat - 24) / 6)] : undefined;
  const codeIdx = Math.floor(beat - 44);

  const T = (a: ReactNode, at: number, size = 104, key?: string) => {
    const s = at < 0 ? 1 : interpolate(t, [at, at + 16], [0, 1], { ...LINEAR, easing: Easing.out(Easing.cubic) });
    return <div key={key} style={{ position: "absolute", left: 80, right: 80, top: 290, height: 270, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", fontSize: size, fontWeight: 900, lineHeight: 1.02, letterSpacing: -2, color: E.paper, opacity: s, filter: `blur(${(1 - s) * 8}px)` }}><div>{a}</div></div>;
  };
  const gold = (x: ReactNode) => <span style={{ color: GOLD }}>{x}</span>;
  const title = scene === 0 ? (t < ASK ? T(<>Christmas Eve,<br />{gold("1818.")}</>, -1, 120) : T(<>How many chords?<br />{gold("Comment a number 👇")}</>, ASK, 84, "ask"))
    : scene === 1 ? (t < STORY + on(1, 1) ? T(<>The first {gold("Silent Night")}<br />had a guitar.</>, STORY + 8, 92) : T(<>{gold("3 chords.")}<br />The whole song.</>, STORY + on(1, 1), 108, "three"))
    : scene === 2 ? T(<>Count {gold("1, 2, 3.")}</>, PLAY + 8, 112)
    : scene === 3 ? T(<>The whole carol,<br />{gold("12 candles.")}</>, CODE + 6, 100)
    : T(<>Here’s {gold("why.")}</>, WHY + 10, 112);

  let stage: ReactNode = null;
  if (scene <= 1) {
    const move = Easing.inOut(Easing.cubic)(interpolate(t, [STORY, STORY + 40], [0, 1], LINEAR));
    const cx = 540 - 300 * move, draw = interpolate(t, [STORY + 20, STORY + 150], [0, 1], { ...LINEAR, easing: Easing.inOut(Easing.cubic) });
    const three = scene === 1 && t >= STORY + on(1, 1);
    stage = (
      <>
        <Candle x={cx} y={820 - 60 * move} h={200} w={96 - 20 * move} lit={Math.min(scene === 0 ? 1 : 1, blow)} t={t} seed={1} smoke={scene === 1 ? t - STORY - 4 : -1} />
        {scene === 1 && (
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, translate: "0 190px" }}>
            <path d={GUITAR} fill="none" stroke="#E7DFCF" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - draw} opacity={0.75 * blow} style={{ filter: "blur(0.6px) drop-shadow(0 0 8px rgba(231,223,207,0.5))", translate: `${120 * move}px 0` }} />
            <circle cx={760} cy={815} r={34} fill="none" stroke="#E7DFCF" strokeWidth={4} opacity={0.6 * draw * blow} />
          </svg>
        )}
        {three && ["C", "G7", "F"].map((c, i) => {
          const s = ignite(STORY + on(1, 1) + i * 6);
          return <div key={c} style={{ position: "absolute", left: 600 + i * 120, top: 1236, width: 110, textAlign: "center", fontSize: 56, fontWeight: 900, color: GOLD, opacity: s * blow, scale: String(0.6 + 0.4 * s), textShadow: `0 0 24px ${GOLD}` }}>{c}</div>;
        })}
        {scene === 0 && <Keys y={1060} lit={mel ? TONES[chordAt(mel[0])] : []} gold={mel ? [mel[1]] : []} />}
      </>
    );
  } else if (scene === 2) {
    const sub = Math.floor((beat - 24) % 3);
    stage = (
      <>
        {["C", "G7", "F"].map((c, i) => {
          const on1 = 24 + i * 6;
          const lit = ignite(on1 * B) * (beat < on1 + 6 ? 1 : 0.35) * blow;
          return (
            <div key={c}>
              <Candle x={270 + i * 270} y={700} h={110} w={64} lit={lit} t={t} seed={10 + i} smoke={i === 0 ? smoke : -1} label={c} />
              <div style={{ position: "absolute", left: 270 + i * 270 - 192, top: 862, width: 384, transformOrigin: "top center", scale: "0.5", opacity: beat >= on1 ? 1 : 0.4 }}><PopChordBox name={c} frets={BOX[c]} on={playChord === c} /></div>
            </div>
          );
        })}
        <Keys y={1060} lit={[]} gold={playChord ? TONES[playChord] : []} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 1282, display: "flex", justifyContent: "center", gap: 56 }}>
          {["1", "2", "3"].map((d, i) => <div key={d} style={{ fontSize: 44, fontWeight: 900, color: sub === i ? GOLD : "rgba(239,230,210,0.3)", scale: sub === i ? "1.25" : "1" }}>{d}{i === 0 ? " bass" : " chord"}</div>)}
        </div>
        {t >= PLAY + on(2, 1) && <div style={{ position: "absolute", right: 80, top: 600, padding: "10px 24px", borderRadius: 999, backgroundColor: GOLD, color: NIGHT, fontSize: 34, fontWeight: 900, rotate: "4deg", scale: String(ignite(PLAY + on(2, 1) + 20)) }}>🔖 Save this</div>}
      </>
    );
  } else if (scene === 3) {
    stage = (
      <>
        {CODE12.map((c, i) => {
          const col = i % 4, row = Math.floor(i / 4), x = 210 + col * 220, y = 680 + row * 220;
          return <Candle key={i} x={x} y={y} h={80} w={56} lit={ignite((44 + i) * B) * (codeIdx === i ? 1.25 : 0.85) * blow} t={t} seed={20 + i} smoke={-1} label={<span style={{ fontSize: c.length > 2 ? 32 : 44 }}>{c}</span>} />;
        })}
      </>
    );
  } else {
    const gather = t >= WHY + on(4, 1);
    const g = interpolate(t, [WHY + on(4, 1), WHY + on(4, 1) + 24], [0, 1], { ...LINEAR, easing: Easing.inOut(Easing.cubic) });
    const NOTES = [["C", "E", "G"], ["F", "A", "C"], ["G", "B", "D"]];
    const ROW = ["C", "D", "E", "F", "G", "A", "B"];
    stage = (
      <>
        {["C", "F", "G"].map((c, i) => (
          <div key={c}>
            <Candle x={270 + i * 270} y={720} h={110} w={64} lit={ignite(WHY + 4 + i * 6) * (1 + 0.3 * g)} t={t} seed={40 + i} smoke={i === 0 ? smoke : -1} label={c} />
            {NOTES[i].map((n, k) => {
              const tx = 80 + (ROW.indexOf(n) + 0.5) * (920 / 7), sx = 270 + i * 270 + (k - 1) * 64;
              return <div key={k} style={{ position: "absolute", left: (gather ? sx + (tx - sx) * g : sx) - 30, top: 920 + (gather ? 170 * g : 0) - 30 * Math.sin(g * Math.PI), width: 60, textAlign: "center", fontSize: 40, fontWeight: 800, color: E.paper, opacity: ignite(WHY + 10 + i * 6) }}>{n}</div>;
            })}
          </div>
        ))}
        {gather && <div style={{ position: "absolute", left: 80, right: 80, top: 1070, height: 80, borderRadius: 999, border: `3px solid ${GOLD}`, opacity: g, boxShadow: `0 0 30px rgba(246,195,91,${0.4 * g})` }} />}
        {gather && <div style={{ position: "absolute", left: 0, right: 0, top: 1166, textAlign: "center", fontSize: 30, fontWeight: 800, color: GOLD, opacity: g }}>all 7 notes of C major</div>}
      </>
    );
  }

  const cap = { text: script[scene].show, f, len, voice: LEAD[scene] + sec(scene) };
  const S = ({ x, name, volume }: { x: number; name: string; volume: number }) => <Sequence from={Math.max(0, Math.round(x * 2))} durationInFrames={160} layout="none"><Audio src={staticFile(`sfx/${name}.wav`)} volume={volume} /></Sequence>;

  return (
    <AbsoluteFill style={{ fontFamily: sans, color: E.paper, overflow: "hidden", backgroundColor: NIGHT }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 70% 45% at 50% 52%, #2A1F17 0%, #140F12 45%, #08070C 100%)" }} />
      {/* dust in the candlelight */}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {Array.from({ length: 40 }, (_, i) => <circle key={i} cx={(random(`dx${i}`) * 1080 + 20 * Math.sin(t / 40 + i)) % 1080} cy={(random(`dy${i}`) * 1920 - t * (0.2 + random(`ds${i}`) * 0.4) + 1920 * 4) % 1920} r={1 + random(`dr${i}`) * 2} fill="#F6C35B" opacity={0.12 + 0.18 * random(`do${i}`)} />)}
      </svg>
      <AbsoluteFill style={{ scale: String(camera), transformOrigin: "50% 55%" }}>{stage}</AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 75% at 50% 50%, transparent 55%, rgba(0,0,0,0.7))" }} />
      {title}
      {scene === 4 && <FollowCard f={f} at={on(4, 2) + 60} next="Christmas in notes #2" ink={E.ink} paper={E.paper} accent={E.accent} top={1236} />}

      <EdHeader tag="CHRISTMAS IN NOTES #1" note={["comment a number 👇", "1818", "three chords", "the code", "the answer ↓"][scene]} chapters={["Hook", "Story", "Play", "Code", "Why"]} chapter={scene} progress={(f + 1) / len} dark />
      <EdCaption dark {...cap} />

      <Audio src={staticFile("vertical/eve1/seg-song.wav")} volume={(v) => 0.6 * Math.min(1, (END * 2 - v) / 60)} />
      {STARTS.map((x, i) => <Sequence key={i} from={Math.round((x + LEAD[i]) * 2)} layout="none"><Audio src={staticFile(`vertical/eve1/vo-${i + 1}.wav`)} volume={0.95} /></Sequence>)}
      <S x={0} name="crackle" volume={0.12} />
      {STARTS.slice(1).map((x) => <S key={`b${x}`} x={x - 10} name="swish" volume={0.18} />)}
      {STARTS.slice(1).map((x) => <S key={`c${x}`} x={x} name="crackle" volume={0.08} />)}
      <S x={STORY + on(1, 1)} name="ding" volume={0.18} />
      <S x={PLAY + on(2, 1) + 20} name="slap" volume={0.25} />
      <S x={WHY + on(4, 1)} name="whoosh" volume={0.2} />
      <S x={WHY + on(4, 2) + 60} name="pop" volume={0.25} />
    </AbsoluteFill>
  );
};

/** Cover, inside the 3:4 crop (y 240–1680). */
export const Eve1Cover = () => (
  <AbsoluteFill style={{ fontFamily: sans, color: E.paper, backgroundColor: NIGHT }}>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 70% 45% at 50% 52%, #2A1F17 0%, #140F12 45%, #08070C 100%)" }} />
    <div style={{ position: "absolute", left: 80, right: 80, top: 300, display: "flex", flexDirection: "column", alignItems: "center", gap: 24 }}>
      <div style={{ padding: "10px 26px", borderRadius: 999, fontSize: 32, fontWeight: 900, color: NIGHT, backgroundColor: E.paper }}>CHRISTMAS IN NOTES #1</div>
      <div style={{ fontSize: 112, fontWeight: 900, lineHeight: 1, letterSpacing: -3, textAlign: "center" }}>Silent Night:<br /><span style={{ color: GOLD }}>3 chords.</span></div>
    </div>
    <Candle x={540} y={920} h={260} w={110} lit={1} t={10} seed={1} smoke={-1} />
  </AbsoluteFill>
);
