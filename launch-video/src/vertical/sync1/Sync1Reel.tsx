import { Audio } from "@remotion/media";
import type { CSSProperties } from "react";
import { AbsoluteFill, Sequence, staticFile, useCurrentFrame } from "remotion";
import { sans, serif } from "../../theme";
import { BEAT } from "../kit";
import { FollowCard, Ground, Mono } from "../motion";
import { P } from "../pop";
import { BACK_OUT, Camera, CAM0, Chars, Flash, Fx, keyboard, Piano3D, ProHeader, shake, Slam, tween } from "../pro";
import { Ball, BeatRings, bounce, hitsOf, pulse, Sparks } from "../sync";
import ARR from "./arrangement.json";
import ENV from "./env.json";

// Sync #1: Ode to Joy (Beethoven, 1824, public domain), drop by drop. The first reel built on the beat-sync kit
// (src/vertical/sync.tsx): every motion comes from the arrangement's notes, so a ball lands on each key exactly as the
// note sounds. Line 1 plays at 120 bpm, then the whole tune in double time (the bounces get faster and lower on
// their own, because each arc is set by the gap to the next note), then a held C chord where three balls land at
// once. Comment question: name the tune (answered at the chord). No voice: the music is the hook.

const PARTS = ARR.parts as Record<string, { len: number; notes: number[][] }>;
const MELODY = hitsOf(PARTS, ["slow", "fast"]);
const CHORD = hitsOf(PARTS, ["slow", "fast", "fin"]).filter((h) => h.at === 32 * BEAT && h.m >= 60); // C E G
const FAST = 16 * BEAT, FIN = 32 * BEAT, END = FIN + 4 * BEAT;
export const SYNC1_FRAMES = END + 90;
const ASK = 96; // the comment question, by 3.2 s
const DOWNBEATS = Array.from({ length: 9 }, (_, i) => i * 4 * BEAT);

const GX = 80, CW = 920, FLOOR = 1064, PH = 236;
const KB = keyboard(60, 72, CW);
const xOf = (h: { m: number }) => GX + KB.mid(h.m);
const NAME: Record<number, string> = { 60: "C", 62: "D", 64: "E", 65: "F", 67: "G", 69: "A", 71: "B", 72: "C" };
const big: CSSProperties = { fontFamily: sans, fontWeight: 900, letterSpacing: -4, lineHeight: 1 };
const italic: CSSProperties = { fontFamily: serif, fontStyle: "italic", fontWeight: 400, letterSpacing: -2 };

export const Sync1Reel = () => {
  const f = useCurrentFrame();
  const part = f < FAST ? 0 : f < FIN ? 1 : 2;
  const bg = part === 0 ? P.bg : part === 1 ? P.navy : P.coral, ink = part === 0 ? P.navy : P.white;
  const ball = bounce(MELODY, f, xOf, FLOOR), trail = [1, 2, 3, 4, 5, 6].map((k) => bounce(MELODY, f - k, xOf, FLOOR));
  const chordBalls = CHORD.slice(1).map((h) => bounce([h], f, xOf, FLOOR, 24)); // E and G fall in from above; C is the melody ball
  const all = [...MELODY, ...CHORD.slice(1)];
  const glow: Record<number, number> = {}, lit: Record<number, string> = {};
  all.filter((h) => h.at <= f).forEach((h) => { glow[h.m] = Math.max(glow[h.m] ?? 0, Math.exp(-(f - h.at) / 8)); if (f - h.at < 4) lit[h.m] = P.coral; });
  if (f >= FIN) CHORD.forEach((h) => (lit[h.m] = P.coral));
  const cam = { ...CAM0, s: 1 + 0.012 * pulse(f, MELODY, 4) + (f >= FIN ? tween(f, FIN, FIN + 40, 0.06, 0) : 0) }, prev = { ...CAM0, s: 1 + 0.012 * pulse(f - 1, MELODY, 4) };
  const sh = shake(f, [FAST, FIN], 14), cur = MELODY[ball.i];

  const title = f < ASK - 2 ? (
    <div style={{ ...big, fontSize: 112, color: ink, display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
      <div>Every ball</div>
      <div>lands on a <span style={{ ...italic, color: P.coral }}>note.</span></div>
    </div>
  ) : f < FAST ? (
    <>
      <Mono c={ink} dot={P.coral}>💬 Comment before the answer</Mono>
      <div style={{ ...big, fontSize: 112, color: ink }}><Slam f={f} at={ASK - 2} from={1.8}>Name the <span style={{ ...italic, color: P.coral }}>tune?</span></Slam></div>
    </>
  ) : f < FIN ? (
    <>
      <Mono c={ink} dot={P.bg}>Same tune · double time</Mono>
      <div style={{ ...big, fontSize: 112, color: ink }}><Slam f={f} at={FAST} from={2.2}>Now <span style={{ ...italic, color: P.bg }}>×2.</span></Slam></div>
    </>
  ) : (
    <>
      <Mono c={ink} dot={P.navy}>The tune · Beethoven, 1824</Mono>
      <div style={{ ...big, fontSize: 112, color: ink }}><Chars text="Ode to Joy." f={f} at={FIN + 2} accent={(w) => (w === "Joy." ? { ...italic } : undefined)} /></div>
    </>
  );

  return (
    <AbsoluteFill style={{ fontFamily: sans, backgroundColor: bg }}>
      <Ground c={bg} frame={f} grain={0.06} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <defs><pattern id={`sg${part}`} x={GX} y={120} width={40} height={40} patternUnits="userSpaceOnUse"><circle cx={2} cy={2} r={2} fill={ink} /></pattern></defs>
        <rect x={GX - 2} y={120} width={CW + 4} height={1440} fill={`url(#sg${part})`} opacity={0.14} />
      </svg>
      <BeatRings f={f} beats={DOWNBEATS} x={540} y={FLOOR} c={ink} />
      <Camera id="sync" cam={{ ...cam, x: cam.x + sh.x, y: cam.y + sh.y, r: sh.r }} prev={prev}>
        <Piano3D from={60} to={72} width={CW} h={PH} f={f} tilt={0} glow={glow} glowC={P.coral} lit={lit} labels={{ [cur.m]: f - cur.at < 10 ? NAME[cur.m] : undefined }} style={{ left: GX, top: FLOOR }} />
        <Sparks f={f} hits={all} x={xOf} y={FLOOR - 6} c={part === 0 ? P.navy : P.white} />
        {f >= FIN - 24 && <div style={{ position: "absolute", inset: 0, opacity: tween(f, FIN - 24, FIN - 16, 0, 1) }}>{chordBalls.map((b, k) => <Ball key={k} at={b} r={44} c={P.white} ink={P.navy} />)}</div>}
        <Ball at={ball} r={36 + 14 * cur.v} c={part === 2 ? P.white : P.coral} ink={P.navy} trail={trail} />
      </Camera>
      <div style={{ position: "absolute", left: GX, width: CW, top: 290, height: 270, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16, textAlign: "center" }}>{title}</div>
      {/* the note just played, big, in the caption zone */}
      {f < FIN && (
        <div style={{ position: "absolute", left: GX, width: CW, top: 1370, height: 130, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div key={cur.at} style={{ ...big, fontSize: 88, letterSpacing: 0, color: P.white, backgroundColor: P.coral, border: `5px solid ${P.navy}`, boxShadow: `6px 7px 0 ${P.navy}`, borderRadius: 24, width: 130, height: 120,
            display: "flex", alignItems: "center", justifyContent: "center", scale: String(tween(f, cur.at, cur.at + 5, 0.7, 1, BACK_OUT)), rotate: `${(cur.at % 2 ? 3 : -3)}deg` }}>{NAME[cur.m]}</div>
        </div>
      )}
      {f >= END - 20 && <FollowCard f={f} at={END - 20} next="Sync #2" ink={P.navy} paper={P.white} accent={P.coral} top={1376} />}
      <Flash f={f} hits={[FAST, FIN]} peak={0.5} />
      <ProHeader tag="SYNC #1" level="EASY" promise={f < FIN ? "the tune at the end 👀" : "the answer ↓"} chapters={["Slow", "×2", "Answer"]} chapter={part} f={f - [0, FAST, FIN][part]} len={[FAST, FIN - FAST, SYNC1_FRAMES - FIN][part]} fg={ink}
        level01={(ENV as Record<string, number[]>)["seg-song"][Math.min(599, f)] ?? 0} />

      <Sequence layout="none"><Audio src={staticFile("vertical/sync1/seg-song.wav")} volume={0.9} /></Sequence>
      <Sequence from={END} layout="none"><Audio src={staticFile("vertical/sync1/bed-c.wav")} loop volume={(v) => 0.25 * Math.min(1, v / 15, (SYNC1_FRAMES - END - v) / 20)} /></Sequence>
      <Fx at={0} name="sub" volume={0.3} />
      <Fx at={ASK - 2} name="impact" volume={0.2} />
      <Fx at={FAST - 22} name="reverse" volume={0.3} />
      <Fx at={FAST} name="impact" volume={0.3} />
      <Fx at={FIN - 30} name="riser" volume={0.25} />
      <Fx at={FIN} name="sub" volume={0.4} />
      <Fx at={END - 20 + 24} name="click" volume={0.35} />
    </AbsoluteFill>
  );
};

/** Cover, inside the 3:4 crop (y 240–1680). */
export const Sync1Cover = () => {
  const b = { x: GX + KB.mid(64), y: FLOOR - 220, sx: 0.94, sy: 1.1, i: 0 };
  return (
    <AbsoluteFill style={{ fontFamily: sans, backgroundColor: P.bg }}>
      <Ground c={P.bg} frame={3} grain={0.06} />
      <div style={{ position: "absolute", left: GX, width: CW, top: 330, display: "flex", flexDirection: "column", alignItems: "center", gap: 32 }}>
        <div style={{ display: "flex", gap: 16 }}>
          <div style={{ padding: "12px 28px", borderRadius: 999, fontSize: 36, fontWeight: 900, color: P.white, backgroundColor: P.navy }}>SYNC #1</div>
          <div style={{ padding: "12px 28px", borderRadius: 999, fontSize: 36, fontWeight: 900, color: P.white, backgroundColor: P.mint, border: `3px solid ${P.navy}` }}>EASY</div>
        </div>
        <div style={{ ...big, fontSize: 124, color: P.navy, textAlign: "center" }}>Every ball<br />lands on a <span style={{ ...italic, color: P.coral }}>note.</span></div>
      </div>
      <Piano3D from={60} to={72} width={CW} h={PH} f={0} tilt={0} lit={{ 64: P.coral }} labels={{ 64: "E" }} style={{ left: GX, top: FLOOR }} />
      <Ball at={b} r={40} c={P.coral} ink={P.navy} trail={[0.12, 0.24, 0.36].map((k) => ({ ...b, x: b.x - 120 * k * 3, y: FLOOR - 220 + 260 * (k * 3) ** 2 * 0.4 }))} />
      <div style={{ position: "absolute", left: GX, width: CW, top: 1440, display: "flex", justifyContent: "center" }}><Mono c={P.navy} dot={P.coral} size={34}>Name the tune? 👇</Mono></div>
    </AbsoluteFill>
  );
};
