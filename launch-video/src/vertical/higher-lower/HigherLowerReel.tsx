import { Audio } from "@remotion/media";
import type { ReactNode } from "react";
import { AbsoluteFill, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { LINEAR, OUT, sans } from "../../theme";
import { A, Aurora, Chrome, Confetti, Cover, Follow, Glass, Grad, Hi, Key, NeonPiano, pop, punch, Sfx, Sweep, type Fall } from "../aurora";
import script from "./script.json";
import timing from "./timing.json";

// Ear game #1: two notes, is the second higher or lower? Five levels, the notes closer each time (12, 7, 3, 2, 1 keys).
// Built for the first 3 seconds: the game is already running on frame 0 (note 1 sounds, the question is on screen),
// and everyone answers on instinct. The keys stay covered until the answer, so the eye cannot cheat.
// Five levels: C4→C5, G4→C4, E4→G4, D4→C4, E4→F4. A half step (one key) is the smallest step in Western tuning.

const LEVELS = [
  { a: 60, b: 72 }, { a: 67, b: 60 }, { a: 64, b: 67 }, { a: 62, b: 60 }, { a: 64, b: 65 },
];
const sec = (id: string) => Math.ceil(timing[script.findIndex((l) => l.id === id)].seconds * 30);
const vo = (id: string) => script.findIndex((l) => l.id === id) + 1;

// Every level's frames, from the level's own start: when the two notes sound, the three countdown ticks, the answer.
type Plan = { start: number; len: number; n1: number; n2: number; ticks: number[]; reveal: number; voice?: { id: string; at: number } };
const PLANS: Plan[] = [];
{
  let t = 0;
  // Level 1 is the hook: note 1 on frame 0, the question spoken over the countdown.
  PLANS.push({ start: 0, len: 162, n1: 0, n2: 18, ticks: [80, 95, 110], reveal: 126, voice: { id: "q", at: 34 } });
  t = 162;
  for (let k = 1; k < 4; k++) { PLANS.push({ start: t, len: 125, n1: 14, n2: 30, ticks: [46, 61, 76], reveal: 91 }); t += 125; }
  const v = 6 + sec("last");
  PLANS.push({ start: t, len: v + 126, n1: v + 6, n2: v + 22, ticks: [v + 38, v + 53, v + 68], reveal: v + 83, voice: { id: "last", at: 6 } });
}
const WHY = PLANS[4].start + PLANS[4].len;
const WHY_VOICE = 6;
const WHY_CUES = timing[vo("why") - 1].onsets.map((s) => WHY_VOICE + Math.round(s * 30));
export const HIGHER_LOWER_FRAMES = WHY + WHY_VOICE + sec("why") + 50;

const PIANO = { from: 60, to: 72 }; // C4 to C5
const CHAPTERS = ["Level 1", "Level 2", "Level 3", "Level 4", "Level 5", "Why"];

/** The two notes as glowing orbs: side by side while you listen, then note 2 rises or drops to show the answer. */
const Orbs = ({ f, p, k }: { f: number; p: Plan; k: number }) => {
  const { a, b } = LEVELS[k];
  const up = b > a, s = pop(f, p.reveal, 11, 120);
  const shift = (up ? -1 : 1) * Math.min(78, 30 + Math.abs(b - a) * 4) * s; // capped: clear of the answer card and the keys
  const orb = (n: 1 | 2, at: number, x: number, y: number, c: string) => {
    const age = f - at, ring = age >= 0 && age < 24;
    const beat = age >= 0 ? interpolate(age, [0, 3, 14], [1, 1.18, 1], LINEAR) : 1;
    return (
      <div style={{ position: "absolute", left: x - 80, top: y - 80, width: 160, height: 160 }}>
        {ring && [0, 7].map((d) => <div key={d} style={{ position: "absolute", inset: 0, borderRadius: 999, border: `4px solid ${c}`, opacity: interpolate(age - d, [0, 16], [0.9, 0], LINEAR), scale: String(interpolate(age - d, [0, 16], [1, 1.9], LINEAR)) }} />)}
        <div style={{ position: "absolute", inset: 0, borderRadius: 999, background: `radial-gradient(circle at 35% 30%, #fff, ${c} 45%, ${c}55 75%)`, boxShadow: `0 0 ${age >= 0 && age < 20 ? 110 : 50}px ${c}`, scale: String(beat),
          display: "flex", alignItems: "center", justifyContent: "center", fontSize: 92, fontWeight: 900, color: A.bg }}>{n}</div>
      </div>
    );
  };
  const y1 = 890, y2 = 890 + shift;
  return (
    <>
      {f >= p.reveal && (
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <defs><linearGradient id="arrow" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor={A.cyan} /><stop offset="1" stopColor={A.pink} /></linearGradient></defs>
          <path d={`M 460 ${y1} C 540 ${y1}, 540 ${y2}, 620 ${y2}`} stroke="url(#arrow)" strokeWidth={10} fill="none" strokeLinecap="round"
            strokeDasharray={260} strokeDashoffset={260 * (1 - Math.min(1, s))} style={{ filter: `drop-shadow(0 0 14px ${A.violet})` }} />
        </svg>
      )}
      {orb(1, p.n1, 360, y1, A.cyan)}
      {orb(2, p.n2, 720, y2, A.pink)}
    </>
  );
};

/** The 3-2-1 ring around the answer slot while the viewer decides. */
const Countdown = ({ f, p }: { f: number; p: Plan }) => {
  if (f < p.ticks[0] || f >= p.reveal) return null;
  const n = 3 - p.ticks.filter((t) => f >= t).length + 1, since = f - p.ticks[3 - n];
  const left = 1 - (f - p.ticks[0]) / (p.reveal - p.ticks[0]);
  return (
    <div style={{ position: "absolute", left: 540 - 70, top: 590, width: 140, height: 140 }}>
      <svg width={140} height={140} style={{ position: "absolute", inset: 0, rotate: "-90deg" }}>
        <circle cx={70} cy={70} r={60} stroke="rgba(255,255,255,0.15)" strokeWidth={10} fill="none" />
        <circle cx={70} cy={70} r={60} stroke={A.cyan} strokeWidth={10} fill="none" strokeLinecap="round" strokeDasharray={377} strokeDashoffset={377 * (1 - left)} style={{ filter: `drop-shadow(0 0 10px ${A.cyan})` }} />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 76, fontWeight: 900, scale: String(interpolate(since, [0, 4, 10], [1.5, 0.95, 1], LINEAR)) }}>{n}</div>
    </div>
  );
};

/** Reel 34: Ear game #1, higher or lower. 9:16, about 34 s. */
export const HigherLowerReel = () => {
  const frame = useCurrentFrame();
  const k = PLANS.filter((q) => frame >= q.start).length - 1;
  const why = frame >= WHY;
  const p = PLANS[k], f = why ? frame - WHY : frame - p.start, len = why ? HIGHER_LOWER_FRAMES - WHY : p.len;
  const lineId = why ? "why" : f >= p.reveal ? `a${k + 1}` : k === 4 ? "last" : "q";
  const caption = k === 0 && !why && f < p.reveal ? script[0].show : k > 0 && k < 4 && f < p.reveal ? `Level ${k + 1}: *higher* or *lower*?` : script[vo(lineId) - 1].show;

  let stage: ReactNode;
  if (!why) {
    const { a, b } = LEVELS[k], up = b > a, revealed = f >= p.reveal;
    const falls: Fall[] = revealed ? [{ m: a, at: p.reveal, d: 12, c: A.cyan }, { m: b, at: p.reveal + 12, d: 14, c: A.pink }] : [];
    const cover = interpolate(f, [p.reveal, p.reveal + 8], [1, 0], LINEAR);
    stage = (
      <AbsoluteFill style={{ scale: String(punch(f, [p.reveal, p.n1, p.n2], 0.02)) }}>
        {/* the level, then the answer, above the orbs */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 600, height: 130, display: "flex", justifyContent: "center", alignItems: "center" }}>
          {!revealed && f < p.ticks[0] && (
            <Glass style={{ padding: "16px 44px", fontSize: 56, fontWeight: 900, letterSpacing: 2, scale: String(k === 0 ? 1 : pop(f, 0)) }}>LEVEL <Grad>{k + 1}</Grad><span style={{ color: A.muted, fontSize: 40 }}> / 5</span></Glass>
          )}
          <Countdown f={f} p={p} />
          {revealed && (
            <Glass glow={A.good} style={{ padding: "14px 48px", fontSize: 76, fontWeight: 900, letterSpacing: 1, color: A.good, scale: String(pop(f, p.reveal, 9, 200)), rotate: `${(1 - pop(f, p.reveal)) * -8}deg` }}>
              {up ? "↑ HIGHER" : "↓ LOWER"}
            </Glass>
          )}
        </div>
        <Orbs f={f} p={p} k={k} />
        {revealed && <Confetti f={f} at={p.reveal} x={720} y={890} />}
        <NeonPiano {...PIANO} f={f} falls={falls} top={1030} h={270} lane={160}
          labels={revealed ? { [a]: "1", [b]: "2" } : {}} lit={revealed && f > p.reveal + 26 ? { [a]: A.cyan, [b]: A.pink } : {}} />
        {cover > 0 && (
          <Glass style={{ position: "absolute", left: 72, top: 1018, width: 936, height: 294, opacity: cover, display: "flex", alignItems: "center", justifyContent: "center", gap: 20,
            fontSize: 48, fontWeight: 800, color: A.text, backgroundColor: "rgba(10,12,34,0.72)" }}>
            <span style={{ fontSize: 56 }}>👂</span> Just listen…
          </Glass>
        )}
      </AbsoluteFill>
    );
  } else {
    // the five gaps, shrinking: the game in one picture
    stage = (
      <>
        <div style={{ position: "absolute", left: 80, right: 80, top: 620, display: "flex", flexDirection: "column", gap: 28 }}>
          {LEVELS.map(({ a, b }, i) => {
            const at = WHY_CUES[1] + i * 7, s = pop(f, at), gap = Math.abs(b - a);
            return (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 24, opacity: Math.min(1, s * 1.4), translate: `${(1 - s) * -80}px 0px` }}>
                <div style={{ width: 190, fontSize: 40, fontWeight: 800, color: A.muted }}>Level {i + 1}</div>
                <div style={{ height: 60, width: 40 + gap * 34, borderRadius: 30, backgroundImage: `linear-gradient(90deg, ${A.cyan}, ${A.pink})`, boxShadow: `0 0 30px ${A.violet}88` }} />
                <div style={{ fontSize: 44, fontWeight: 900, whiteSpace: "nowrap" }}>{gap} {gap === 1 ? "key" : "keys"}</div>
              </div>
            );
          })}
          <div style={{ marginTop: 4, display: "flex", justifyContent: "center", opacity: interpolate(f, [WHY_CUES[2], WHY_CUES[2] + 8], [0, 1], LINEAR) }}>
            <Glass glow={A.cyan} style={{ padding: "14px 40px", fontSize: 50, fontWeight: 900, scale: String(pop(f, WHY_CUES[2])) }}>1 key = <Hi>a half step</Hi></Glass>
          </div>
        </div>
        <Follow f={f} at={WHY_CUES[2] + 60} next="Ear game #2" />
      </>
    );
  }

  const title = why ? <>Here’s <Grad>why</Grad><br />it works</> : <><Grad>Higher</Grad> or<br />lower?</>;
  const quiet: [number, number][] = PLANS.map((q) => [q.start + q.n1 - 10, q.start + q.reveal]);
  const bed = (v: number) => 0.13 * Math.min(1, ...quiet.map(([s, e]) => interpolate(v, [s - 6, s, e, e + 6], [1, 0.08, 0.08, 1], LINEAR))) * interpolate(v, [0, 4, HIGHER_LOWER_FRAMES - 30, HIGHER_LOWER_FRAMES], [1, 1, 1, 0], LINEAR);
  return (
    <AbsoluteFill style={{ color: A.text, fontFamily: sans }}>
      <Aurora frame={frame} energy={!why && f >= p.reveal ? interpolate(f - p.reveal, [0, 4, 30], [0, 1, 0], LINEAR) : 0} />
      <AbsoluteFill style={{ opacity: why ? interpolate(f, [0, 8], [0, 1], LINEAR) : 1, translate: `0px ${why ? interpolate(f, [0, 14], [40, 0], OUT) : 0}px` }}>{stage}</AbsoluteFill>
      <Chrome instant={frame < 4} tag="EAR GAME #1" level="EASY" promise={!why && "Level 5 is hard 👀"} chapters={CHAPTERS} chapter={why ? 5 : k} f={why ? f : frame - p.start} len={len}
        title={title} caption={caption} />
      <Sweep f={why ? f : k > 0 ? f : -1} />

      <Audio src={staticFile("vertical/higher-lower/bed-main.wav")} loop volume={bed} />
      {PLANS.map((q, i) => (
        <Sequence key={i} from={q.start} durationInFrames={q.len} layout="none">
          <Key at={q.n1} m={LEVELS[i].a} volume={0.75} />
          <Key at={q.n2} m={LEVELS[i].b} volume={0.75} />
          {q.ticks.map((t) => <Sfx key={t} at={t} name="tick" volume={0.35} />)}
          <Key at={q.reveal} m={LEVELS[i].a} volume={0.45} />
          <Key at={q.reveal + 12} m={LEVELS[i].b} volume={0.45} />
          <Sfx at={q.reveal} name="ding" volume={0.3} />
          <Sfx at={q.reveal} name="impact" volume={0.35} />
          {i > 0 && <Sfx at={-2} name="whoosh" volume={0.35} />}
          {q.voice && <Sequence from={q.voice.at} layout="none"><Audio src={staticFile(`vertical/higher-lower/vo-${vo(q.voice.id)}.wav`)} volume={0.9} /></Sequence>}
          <Sequence from={q.reveal + 2} layout="none"><Audio src={staticFile(`vertical/higher-lower/vo-${vo(`a${i + 1}`)}.wav`)} volume={0.9} /></Sequence>
        </Sequence>
      ))}
      <Sfx at={WHY - 2} name="whoosh" volume={0.35} />
      <Sequence from={WHY + WHY_VOICE} layout="none"><Audio src={staticFile(`vertical/higher-lower/vo-${vo("why")}.wav`)} volume={0.9} /></Sequence>
      {LEVELS.map((_, i) => <Sfx key={i} at={WHY + WHY_CUES[1] + i * 7} name="pop" volume={0.25} />)}
    </AbsoluteFill>
  );
};

export const HigherLowerCover = () => (
  <Cover tag="EAR GAME #1" level="EASY" title={<><Grad>Higher</Grad><br />or lower?</>} piano={PIANO} lit={{ 64: A.cyan, 65: A.pink }} labels={{ 64: "1", 65: "2" }} line={<>Can you pass <span style={{ color: A.text }}>level 5</span>?</>} />
);
