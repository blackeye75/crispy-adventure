import { Audio } from "@remotion/media";
import type { ReactNode } from "react";
import { AbsoluteFill, Sequence, staticFile, useCurrentFrame } from "remotion";
import { sans } from "../../theme";
import { FollowCard, Ground, Mono } from "../motion";
import { P } from "../pop";
import { BACK_OUT, Burst, CAM0, Camera, Chars, Flash, Fx, Piano3D, ProCaption, ProHeader, rgb, ring, shake, Shutter, Slam, tween } from "../pro";
import { BAND, big, CW, DotGrid, GX, H1, italic, Marker, notesOf, PIANO, pill, Roadmap, SLOT } from "../viral";
import ARR from "./arrangement.json";
import script from "./script.json";
import timing from "./timing.json";

// Reel 45, Happy or sad? #2: an ear game, built with REEL-VIRAL.md. Five chords, two bars each: the chord, its notes one
// by one while a 3-2-1 counts down, then the reveal. Harder each round: F (happy), Dm (sad), Cmaj7 (still happy: a major
// 3rd), Am7 (still sad: a minor 3rd), then the trick, Gsus4: no 3rd at all, so neither; it waits, and resolves to G.
// Why: the 3rd decides (4 keys up = major, 3 keys up = minor). Background: yellow to listen, navy floods in on a sad
// answer, mint on the trick. One 100 bpm grid: a beat is 18 frames, every round starts on a bar line.
// OWNER REVIEW: "happy" and "sad" are the usual shorthand for major and minor, not a rule; the reveals say "major" and
// "minor" on screen so the claim stays exact.

const BT = 18, ROUND = 8 * BT;
const HOOK = 0, R0 = 8 * BT, WHY = R0 + 5 * ROUND;
export const MOODS2_FRAMES = WHY + 16 * BT;
const ROUNDS = [
  { part: "r1", mood: "happy", third: 57, reason: "Major chord", lead: 2 },
  { part: "r2", mood: "sad", third: 65, reason: "Minor chord", lead: 2 },
  { part: "r3", mood: "happy", third: 64, reason: "Major 7th · still major", lead: 2 },
  { part: "r4", mood: "sad", third: 60, reason: "Minor 7th · still minor", lead: 2 },
  { part: "r5", mood: "neither", third: 60, reason: "No 3rd · it wants to land", lead: 2 },
] as const;
const REVEAL = 4 * BT;
const STAMP = { happy: { word: "Happy.", emoji: "😊", bg: P.bg, c: P.coral }, sad: { word: "Sad.", emoji: "😢", bg: P.navy, c: P.white }, neither: { word: "Neither.", emoji: "⏳", bg: P.mint, c: P.navy } };
const CHAPTERS = ["1", "2", "3", "4", "5", "Why"];
const KEYS = { from: 53, to: 74 }; // F3 to D5: every chord's upper notes, 13 white keys of 71 px
const NOTES = { hook: notesOf(ARR, "hook", BT), why: notesOf(ARR, "why", BT), rounds: ROUNDS.map((r) => notesOf(ARR, r.part, BT)) };
const ALL_HITS = [...NOTES.hook.map((n) => n.at), ...NOTES.rounds.flatMap((ns, i) => ns.map((n) => R0 + i * ROUND + n.at)), ...NOTES.why.map((n) => WHY + n.at)];
const on = (line: number, part: number, lead: number) => lead + Math.round(timing[line].onsets[part] * 30);

/** Five result chips: "?" until each round's reveal, then the answer. */
const Results = ({ frame, dark }: { frame: number; dark: boolean }) => {
  const w = (CW - 24 * 4) / 5;
  return (
    <>
      {ROUNDS.map((r, i) => {
        const at = R0 + i * ROUND + REVEAL, done = frame >= at, cur = frame >= R0 + i * ROUND && frame < R0 + (i + 1) * ROUND, st = STAMP[r.mood];
        return (
          <div key={i} style={{ position: "absolute", left: GX + i * (w + 24), top: BAND.top + 32, width: w, height: 80, display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
            ...pill(done ? (r.mood === "happy" ? P.coral : r.mood === "sad" ? P.navy : P.mint) : P.white), outline: cur && !done ? `4px dashed ${P.navy}` : undefined, outlineOffset: 6, ...(dark ? { borderColor: P.white, boxShadow: `6px 6px 0 ${P.white}` } : {}),
            ...big, fontSize: 40, letterSpacing: -1, color: done && r.mood !== "neither" ? P.white : P.navy, scale: String(done ? tween(frame, at, at + 8, 1.3, 1, BACK_OUT) : 1) }}>
            {done ? st.emoji : <span style={{ opacity: cur ? 1 : 0.35 }}>{i + 1}</span>}
          </div>
        );
      })}
    </>
  );
};

export const Moods2Reel = () => {
  const frame = useCurrentFrame();
  const ri = frame < R0 ? -1 : frame >= WHY ? 5 : Math.floor((frame - R0) / ROUND);
  const start = ri < 0 ? HOOK : ri === 5 ? WHY : R0 + ri * ROUND, t = frame - start;
  const R = ri >= 0 && ri < 5 ? ROUNDS[ri] : null, revealed = R !== null && t >= REVEAL;
  const bg = R && revealed ? STAMP[R.mood].bg : P.bg, fg = bg === P.navy ? P.white : P.navy;
  const line = ri < 0 ? 0 : ri + 1, len = ri < 0 ? R0 : ri === 5 ? MOODS2_FRAMES - WHY : ROUND, lead = ri < 0 ? 2 : ri === 5 ? 8 : REVEAL + 2;
  const H = { play: on(0, 1, 2), ask: on(0, 2, 2) }, MORPH = H.ask - 18;
  const notes = ri < 0 ? NOTES.hook : ri === 5 ? NOTES.why : NOTES.rounds[ri];

  const glow: Record<number, number> = {}, lit: Record<number, string> = {};
  notes.filter((n) => n.at <= t).forEach((n) => { glow[n.m] = Math.max(glow[n.m] ?? 0, Math.exp(-(t - n.at) / 9)); if (t < n.at + n.d) lit[n.m] = P.coral; });
  const labels: Record<number, ReactNode> = {};
  if (R && revealed) labels[R.mood === "neither" && t < 6 * BT ? 60 : R.mood === "neither" ? 59 : R.third] = R.mood === "neither" ? (t < 6 * BT ? "4th" : "3rd") : "3rd";

  let title: ReactNode = null, band: ReactNode = null, slot: ReactNode = null;
  if (ri < 0) {
    if (t >= H.play - 2 && t < MORPH + 24) band = (
      <>
        <div style={{ position: "absolute", left: GX, width: CW, top: BAND.top, height: 64, display: "flex", alignItems: "center", justifyContent: "center", gap: 14, ...big, fontSize: 56, letterSpacing: -2, color: P.navy, opacity: tween(t, MORPH, MORPH + 6, 1, 0) }}>
          <Chars text="5 chords · most miss" f={t} at={H.play} />
          <span style={{ display: "inline-block", padding: "4px 18px", borderRadius: 16, backgroundColor: P.navy, color: P.bg, scale: String(tween(t, H.play + 14, H.play + 22, 0.3, 1, BACK_OUT)) }}>#5</span>
        </div>
        <Roadmap t={t} steps={CHAPTERS} at={H.play + 18} morph={MORPH} />
      </>
    );
    else if (t >= MORPH + 24) band = <Results frame={frame} dark={false} />;
    title = t < H.ask - 4 ? (
      <div style={{ ...big, fontSize: H1, color: P.navy, scale: String(tween(t, 0, 10, 1.06, 1)), display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
        <div><span style={{ color: P.coral }}>Happy</span></div>
        <div>or <Marker f={t} at={0} c={P.white}><span style={{ ...italic, color: P.navy }}>sad?</span></Marker></div>
      </div>
    ) : (
      <>
        <Mono c={P.navy} dot={P.coral}>💬 Comment your score</Mono>
        <div style={{ ...big, fontSize: H1, color: P.navy }}><Slam f={t} at={H.ask - 4} from={1.8}>Score: ? <span style={{ ...italic, color: P.coral }}>/ 5</span></Slam></div>
      </>
    );
    // the hook alternates happy and sad every two beats: show which is which, in faces, not theory words
    const sad = Math.floor(t / (2 * BT)) % 2 === 1;
    slot = <div key={sad ? "s" : "h"} style={{ ...big, fontSize: 44, letterSpacing: -1, color: sad ? P.white : P.navy, ...pill(sad ? P.navy : P.white), borderRadius: 999, padding: "8px 32px", scale: String(tween(t % (2 * BT), 0, 6, 1.25, 1, BACK_OUT)) }}>{sad ? "😢 sad" : "😊 happy"}</div>;
  } else if (R) {
    const st = STAMP[R.mood];
    band = <Results frame={frame} dark={bg === P.navy} />;
    title = !revealed ? (
      <>
        <Mono c={P.navy} dot={P.coral}>{`Chord ${ri + 1} of 5 · ${ri < 2 ? "warm-up" : ri < 4 ? "harder" : "the trick"}`}</Mono>
        <div style={{ ...big, fontSize: H1, color: P.navy }}><Chars key={ri} text="Happy or sad?" f={t} at={0} accent={(w) => (w === "Happy" ? { color: P.coral } : w === "sad?" ? { ...italic } : undefined)} /></div>
      </>
    ) : (
      <>
        <Mono c={fg} dot={R.mood === "happy" ? P.coral : R.mood === "sad" ? P.bg : P.navy}>{R.reason}</Mono>
        <div style={{ ...big, fontSize: 160, color: st.c, textShadow: rgb(t, [REVEAL], 10) }}><Slam f={t} at={REVEAL} from={2.4}><span style={R.mood === "happy" ? undefined : italic}>{st.word}</span></Slam></div>
      </>
    );
    const count = !revealed && t >= BT ? 4 - Math.floor(t / BT) : 0;
    slot = count > 0 ? (
      <div key={count} style={{ width: 72, height: 72, borderRadius: 999, display: "flex", alignItems: "center", justifyContent: "center", ...big, fontSize: 44, letterSpacing: 0, color: P.white, backgroundColor: P.navy, scale: String(tween(t % BT, 0, 6, 1.4, 1, BACK_OUT)) }}>{count}</div>
    ) : revealed && R.mood === "neither" && t >= 6 * BT ? <Mono c={P.navy} dot={P.coral} size={24}>…it lands on G: happy</Mono> : null;
  } else {
    const c1 = on(6, 1, 8);
    // count the keys from C: 4 up to E (happy), 3 up to E♭ (sad); then no 3rd at all
    const minor = t >= 153 && t < 189, sus = t >= 189 && t < 234; // the why chords: C at 108, Cm at 153, Csus4 at 189, C at 234
    const target = sus ? 65 : minor ? 63 : 64;
    if (t >= 108) Object.assign(lit, { 60: P.coral, 67: P.coral, [target]: sus ? P.mint : minor ? P.navy : P.coral });
    if (t >= 108) for (let k = 1; k <= target - 60 && !sus; k++) labels[60 + k] = String(k);
    if (sus) labels[65] = "4th";
    title = (
      <>
        <Mono c={P.navy} dot={P.coral}>The trick was #5</Mono>
        <div style={{ ...big, fontSize: H1, color: P.navy }}><Chars text="Here’s why." f={t} at={10} accent={(w) => (w === "why." ? { ...italic, color: P.coral } : undefined)} /></div>
      </>
    );
    band = t >= c1 ? (
      <div style={{ position: "absolute", left: GX, width: CW, top: BAND.top + 32, display: "flex", justifyContent: "center", gap: 24 }}>
        {[["4 keys up", "😊", !minor && !sus], ["3 keys up", "😢", minor && !sus], ["no 3rd", "⏳", sus]].map(([w, e, now], i) => (
          <div key={i} style={{ height: 80, padding: "0 24px", display: "flex", alignItems: "center", gap: 12, ...pill(now ? (i === 0 ? P.coral : i === 1 ? P.navy : P.mint) : P.white), ...big, fontSize: 36, letterSpacing: -1,
            color: now && i < 2 ? P.white : P.navy, opacity: t >= c1 + i * 6 ? 1 : 0, scale: String(now ? 1.06 : 1) }}>{e as string} {w as string}</div>
        ))}
      </div>
    ) : null;
    slot = t >= c1 && !sus ? <Mono c={P.navy} dot={P.coral} size={24}>The 3rd decides</Mono> : null;
  }

  const shakes = R && revealed ? [REVEAL] : [];
  const cam = (x: number) => {
    const sh = shake(x, shakes, 8), pulse = 0.012 * ring(x, [0, 72, 144, 216], 6);
    return { ...CAM0, s: (ri < 0 ? tween(x, 0, 12, 1.1, 1) : tween(x, 0, 10, 1.05, 1)) + pulse + (R && revealed ? tween(x, REVEAL, REVEAL + 10, 0.06, 0) : 0) + sh.s, x: CAM0.x + sh.x, y: CAM0.y + sh.y, r: sh.r };
  };
  const reveals = ROUNDS.map((_, i) => R0 + i * ROUND + REVEAL);

  return (
    <AbsoluteFill style={{ fontFamily: sans, backgroundColor: bg }}>
      <Ground c={bg} frame={frame} grain={0.06} />
      <DotGrid c={fg} />
      {band}
      <Camera id={`m${ri}`} cam={cam(t)} prev={cam(t - 1)}>
        <Piano3D from={KEYS.from} to={KEYS.to} width={CW} h={PIANO.h} f={t} tilt={18} glow={glow} glowC={P.coral} lit={lit} labels={labels} sweep={ri < 0 ? undefined : 2} style={{ left: GX, top: PIANO.top }} />
      </Camera>
      <div style={{ position: "absolute", left: GX, width: CW, top: 290, height: 270, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16, textAlign: "center" }}>{title}</div>
      {slot && <div style={{ position: "absolute", left: GX, width: CW, top: SLOT, height: 72, display: "flex", alignItems: "center", justifyContent: "center" }}>{slot}</div>}
      {ri === 5 && <FollowCard f={t} at={on(6, 3, 8) + 48} next="Happy or sad? #3" ink={P.navy} paper={P.white} accent={P.coral} top={1240} />}
      {R?.mood === "neither" && <Burst f={t} at={REVEAL} x={540} y={425} colors={[P.bg, P.white, P.navy]} n={40} power={1.3} />}
      <Flash f={frame} hits={reveals} peak={0.5} />
      <Shutter f={frame} at={WHY - 11} colors={[P.navy, P.coral, P.navy, P.bg, P.navy, P.coral]} />
      <ProHeader tag="HAPPY OR SAD #2" level="EASY" promise={ri >= 4 ? "the trick ↓" : "trick at #5 👀"} chapters={CHAPTERS} chapter={Math.max(0, ri)} f={ri < 0 ? 0 : t} len={len} fg={fg}
        level01={0.35 + 0.65 * ring(frame, ALL_HITS, 5)} chaptersIn={tween(frame, MORPH + 12, MORPH + 22, 0, 1)} />
      {(ri < 0 || ri === 5 || revealed) && <ProCaption line={script[line]} timing={timing[line]} f={ri < 0 ? t + 4 : t} lead={lead} len={len} stick={bg === P.navy ? P.coral : bg === P.mint ? P.navy : P.coral} />}

      <Audio src={staticFile("vertical/moods2/seg-song.wav")} volume={(v) => 0.75 * Math.min(1, (MOODS2_FRAMES - v) / 25)} />
      <Audio src={staticFile("vertical/moods2/vo-1.wav")} volume={0.95} />
      {ROUNDS.map((r, i) => <Sequence key={i} from={R0 + i * ROUND + REVEAL + r.lead} layout="none"><Audio src={staticFile(`vertical/moods2/vo-${i + 2}.wav`)} volume={0.95} /></Sequence>)}
      <Sequence from={WHY + 8} layout="none"><Audio src={staticFile("vertical/moods2/vo-7.wav")} volume={0.95} /></Sequence>
      <Fx at={0} name="impact" volume={0.3} />
      <Fx at={0} name="sub" volume={0.35} />
      {CHAPTERS.map((_, k) => <Fx key={k} at={H.play + 18 + k * 4} name="pop" volume={0.16} />)}
      <Fx at={MORPH} name="swish" volume={0.3} />
      <Fx at={MORPH + 16} name="click" volume={0.3} />
      <Fx at={H.ask - 4} name="impact" volume={0.22} />
      {ROUNDS.flatMap((_, i) => [1, 2, 3].map((b) => <Fx key={`${i}${b}`} at={R0 + i * ROUND + b * BT} name="tick" volume={0.2} />))}
      {ROUNDS.map((r, i) => <Fx key={`r${i}`} at={R0 + i * ROUND + REVEAL} name={r.mood === "neither" ? "sub" : "impact"} volume={0.3} />)}
      {ROUNDS.map((r, i) => <Fx key={`d${i}`} at={R0 + i * ROUND + REVEAL} name="ding" volume={r.mood === "neither" ? 0.32 : 0.18} />)}
      <Fx at={R0 + 4 * ROUND - 18} name="riser" volume={0.22} />
      <Fx at={WHY - 11} name="shutter" volume={0.35} />
      <Fx at={WHY + on(6, 3, 8) + 72} name="click" volume={0.4} />
    </AbsoluteFill>
  );
};

/** Cover, inside the 3:4 crop: the question, five blank answers, one keyboard. */
export const Moods2Cover = () => (
  <AbsoluteFill style={{ fontFamily: sans, color: P.navy }}>
    <Ground c={P.bg} frame={3} grain={0.06} />
    <DotGrid c={P.navy} />
    <div style={{ position: "absolute", left: GX, width: CW, top: 320, display: "flex", flexDirection: "column", alignItems: "center", gap: 32 }}>
      <div style={{ display: "flex", gap: 16 }}>
        <div style={{ padding: "12px 28px", borderRadius: 999, fontSize: 36, fontWeight: 900, color: P.white, backgroundColor: P.navy }}>EAR GAME</div>
        <div style={{ padding: "12px 28px", borderRadius: 999, fontSize: 36, fontWeight: 900, color: P.white, backgroundColor: P.mint, border: `3px solid ${P.navy}` }}>EASY</div>
      </div>
      <div style={{ ...big, fontSize: 132, textAlign: "center" }}><span style={{ color: P.coral }}>Happy</span><br />or <span style={italic}>sad?</span></div>
      <div style={{ ...big, fontSize: 64, letterSpacing: -2 }}>5 chords · most miss #5</div>
    </div>
    <Piano3D from={KEYS.from} to={KEYS.to} width={CW} h={PIANO.h} f={0} tilt={18} lit={{ 55: P.coral, 60: P.coral, 62: P.coral, 67: P.coral }} labels={{ 60: "?" }} style={{ left: GX, top: 1080 }} />
    <div style={{ position: "absolute", left: GX, width: CW, top: 1440, display: "flex", justifyContent: "center" }}><Mono c={P.navy} dot={P.coral} size={34}>Comment your score /5 👇</Mono></div>
  </AbsoluteFill>
);
