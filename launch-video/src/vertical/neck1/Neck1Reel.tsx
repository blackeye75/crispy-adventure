import { Audio } from "@remotion/media";
import type { ReactNode } from "react";
import { AbsoluteFill, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { LINEAR, sans } from "../../theme";
import { pop, punch, Sfx, Words } from "../aurora";
import { FollowCard, Ghost, Ground, Mono, SlotRoll, CircleWipe } from "../motion";
import { E, EdCaption, EdHeader, KEY_WHITE, WhyGround } from "../editorial";
import { fretX, midiAt, RealNeck, stringY, type FretDot } from "../fretboard";
import script from "./script.json";
import timing from "./timing.json";

// Reel 49, Fretboard decoded #1: every note on the guitar neck (editorial dark, real 3D neck, real guitar samples).
// Facts: 12 notes; each fret is a half step; E–F and B–C have no sharp between them; fret 12 is the open string an
// octave up (the double dots); from string 6 (or 5), the same note an octave up is 2 strings over and 2 frets up.
// Every G in frets 0 to 12: s6 f3, s5 f10, s4 f5, s3 f0 and f12, s2 f8, s1 f3. Standard tuning.

const B = 15;
const NAME = ["C", "C♯", "D", "D♯", "E", "F", "F♯", "G", "G♯", "A", "A♯", "B"];
export const noteName = (m: number) => NAME[m % 12];
export const natural = (m: number) => !noteName(m).includes("♯");
const sec = (i: number) => Math.ceil(timing[i].seconds * 30);
const on = (i: number, part: number) => Math.round(timing[i].onsets[part] * 30);

const HOOK = 12 * B, TWELVE = HOOK, REPEAT = TWELVE + 23 * B, OCTAVE = REPEAT + 8 * B, WHY = OCTAVE + 13 * B;
export const NECK1_FRAMES = WHY + 18 * B;
const HOOK_VOICE = 6, ASK = HOOK_VOICE + on(0, 1), ASKING = 6 * B;
const TW_V = 2 * B + 1, GAP_V = TW_V + sec(1) + 6, SHARPS = GAP_V + on(2, 1);
const LAND = 2 * B;
const OCT_V = 2, EVERY = 8.5 * B;
const WHY_VOICE = 8, CUE = timing[5].onsets.map((s) => WHY_VOICE + Math.round(s * 30));

const RIFF: [number, number][] = [[6, 0], [5, 2], [4, 2], [3, 0], [2, 0], [1, 0], [1, 3], [2, 0]];
const GS: [number, number][] = [[6, 3], [5, 10], [4, 5], [3, 0], [3, 12], [2, 8], [1, 3]];
const NECK = { top: 716, height: 380 };
const G = { from: 0, to: 12, width: 920, height: 380 };

export const paperDot = (s: number, fret: number, k = 1): FretDot => {
  const m = midiAt(s, fret), nat = natural(m);
  return { s, fret, c: nat ? E.paper : "#55555C", ink: nat ? E.ink : E.paper, label: noteName(m), scale: k * (nat ? 1 : 0.82) };
};
export const hot = (s: number, fret: number, k = 1, label?: ReactNode): FretDot => ({ s, fret, c: E.accent, ink: E.paper, label: label ?? noteName(midiAt(s, fret)), scale: k, ring: true });

/** Reel 49: Fretboard decoded #1. 9:16, 37 s. */
export const Neck1Reel = () => {
  const frame = useCurrentFrame();
  const scene = frame >= WHY ? 4 : frame >= OCTAVE ? 3 : frame >= REPEAT ? 2 : frame >= TWELVE ? 1 : 0;
  const start = [0, TWELVE, REPEAT, OCTAVE, WHY][scene], f = frame - start;
  const len = [HOOK, REPEAT - TWELVE, OCTAVE - REPEAT, WHY - OCTAVE, NECK1_FRAMES - WHY][scene];
  const why = scene === 4, asking = scene === 0 && f >= ASKING;
  const fg = why ? E.ink : E.paper;
  const at = (beat: number) => Math.round(beat * B);
  const k = (t: number) => (f >= t ? Math.min(1, pop(f, t, 12, 220)) : 0);

  const dots: FretDot[] = [];
  const pluck: Record<number, number> = {};
  const strike = (s: number, t: number) => { if (f >= t && (pluck[s] === undefined || f - t < pluck[s])) pluck[s] = f - t; };
  let overlay: ReactNode = null, title: ReactNode = null, below: ReactNode = null, hits: number[] = [];

  if (scene === 0) {
    RIFF.forEach(([s, fr], i) => { strike(s, at(i * 0.5)); if (!asking) dots.push(hot(s, fr, (i === 0 ? 1 : k(at(i * 0.5))) * (f < at(i * 0.5) + 12 ? 1 : 0.85))); }); // the first note is lit on frame 0 (the poster)
    [6, 5, 4, 3, 2, 1].forEach((s, i) => strike(s, at(4) + i));
    // the whole neck fills in, fret by fret: every natural note
    if (f >= at(4.5)) for (let s = 1; s <= 6; s++) for (let fr = 0; fr <= 12; fr++) if (natural(midiAt(s, fr))) dots.push({ ...paperDot(s, fr, k(at(4.5) + fr * 2)), label: undefined, scale: 0.55 * k(at(4.5) + fr * 2) });
    hits = [0, at(2), at(4)];
    title = !asking ? (
      <div style={{ position: "absolute", left: 80, right: 80, top: 300, height: 250, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", fontSize: 100, fontWeight: 900, letterSpacing: -4, lineHeight: 1.02 }}>
        <div>The whole neck<br />in <span style={{ color: E.accent }}>30 seconds.</span></div>
      </div>
    ) : (
      <div style={{ position: "absolute", left: 80, right: 80, top: 300, height: 250, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 20 }}>
        <Mono c={E.accent} dot={E.accent}>Comment a number</Mono>
        <div style={{ fontSize: 112, fontWeight: 900, letterSpacing: -4, lineHeight: 1 }}><Words f={f} at={ASKING} step={3} words={["How", "many", <span key="n" style={{ color: E.accent }}>notes?</span>, "👇"]} /></div>
      </div>
    );
  } else if (scene === 1) {
    // the low E string, fret 0 to 12, one note per half beat
    for (let fr = 0; fr <= 12; fr++) {
      const t = at(2 + fr * 0.5);
      strike(6, t);
      if (f >= t) dots.push(fr === 0 || fr === 12 ? hot(6, fr, k(t)) : paperDot(6, fr, k(t)));
    }
    hits = [LAND, ...[0, 4, 8, 12].map((n) => at(2 + n * 0.5))];
    title = (
      <div style={{ position: "absolute", left: 80, right: 80, top: 296, display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
        <Mono c={fg} dot={E.accent}>How many notes?{f >= LAND && <span style={{ color: E.accent }}> · then they repeat</span>}</Mono>
        <SlotRoll id="n12" words={["?", "72", "48", "36", "24", <>12<span key="d" style={{ color: E.accent }}>.</span></>]} f={f} at={4} land={LAND} size={190} color={fg} hit={fg} style={{ width: 920 }} />
      </div>
    );
    const w = (920 - 12 * 8) / 13;
    below = (
      <div style={{ position: "absolute", left: 80, top: 1200, display: "flex", gap: 8 }}>
        {Array.from({ length: 13 }, (_, fr) => {
          const m = 40 + fr, nat = natural(m), t = at(2 + fr * 0.5), pair = f >= GAP_V && [0, 1, 7, 8].includes(fr), sharpPulse = !nat && f >= SHARPS ? 1 + 0.12 * Math.exp(-(f - SHARPS - fr * 2) / 6) * (f >= SHARPS + fr * 2 ? 1 : 0) : 1;
          return (
            <div key={fr} style={{ width: w, height: 72, borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", fontSize: nat ? 30 : 24, fontWeight: 900,
              backgroundColor: pair ? E.accent : nat ? E.paper : "transparent", color: pair ? E.paper : nat ? E.ink : E.paper, border: `3px solid ${pair ? E.accent : nat ? E.paper : "#6A6A70"}`,
              scale: String(k(t) * sharpPulse), opacity: f >= t ? 1 : 0 }}>{noteName(m)}</div>
          );
        })}
      </div>
    );
    if (f >= GAP_V) below = (
      <>
        {below}
        {[[0, 1], [7, 8]].map(([a], i) => (
          <Mono key={a} c={E.accent} size={18} style={{ position: "absolute", left: 80 + a * (w + 8), width: w * 2 + 8, top: 1288, justifyContent: "center", opacity: interpolate(f, [GAP_V + i * 20, GAP_V + i * 20 + 8], [0, 1], LINEAR) }}>no gap</Mono>
        ))}
      </>
    );
  } else if (scene === 2) {
    strike(6, 0); strike(6, at(2));
    dots.push(hot(6, 0, k(0)), hot(6, 12, k(at(2))));
    for (let s = 1; s <= 6; s++) {
      if (s !== 6 && f >= at(4) + s) dots.push(paperDot(s, 0, k(at(4) + s)));
      if (s !== 6 && f >= at(5) + s) dots.push(paperDot(s, 12, k(at(5) + s)));
      strike(s, at(4) + (6 - s)); if (f >= at(5)) strike(s, at(5) + (6 - s));
    }
    const mx = (fretX(G, 12) + fretX(G, 11)) / 2, glow = interpolate(f, [at(2), at(2) + 8], [0, 1], LINEAR);
    overlay = [2.5, 4.5].map((sy) => <circle key={sy} cx={mx} cy={stringY(G, sy)} r={22} fill="none" stroke={E.accent} strokeWidth={4} opacity={glow} />);
    hits = [0, at(2), at(4), at(5)];
    title = (
      <div style={{ position: "absolute", left: 80, right: 80, top: 300, height: 250, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16 }}>
        <Mono c={fg} dot={E.accent}>The double dots · one octave up</Mono>
        <div style={{ fontSize: 132, fontWeight: 900, letterSpacing: -5, lineHeight: 1 }}><Words f={f} at={2} step={4} words={["Fret", <span key="t" style={{ color: E.accent }}>12</span>, "=", "fret", <span key="z" style={{ color: E.accent }}>0.</span>]} /></div>
      </div>
    );
  } else if (scene === 3) {
    const every = f >= EVERY;
    strike(6, 0); strike(4, at(1));
    if (!every) dots.push(hot(6, 3, k(0)), hot(4, 5, k(at(1))));
    GS.forEach(([s, fr], i) => { const t = EVERY + at(i * 0.5); strike(s, t); if (every) dots.push(hot(s, fr, k(t))); });
    const p = interpolate(f, [at(1), at(1) + 10], [0, 1], LINEAR);
    const ax = (fretX(G, 3) + fretX(G, 2)) / 2, ay = stringY(G, 6), bx = (fretX(G, 5) + fretX(G, 4)) / 2, by = stringY(G, 4);
    if (!every && p > 0) overlay = <path d={`M ${ax} ${ay} Q ${ax - 30} ${(ay + by) / 2} ${ax + (bx - ax) * p} ${ay + (by - ay) * p}`} stroke={E.accent} strokeWidth={5} fill="none" strokeDasharray="10 8" />;
    hits = [0, at(1), ...GS.map((_, i) => EVERY + at(i * 0.5)).filter((_, i) => i % 2 === 0)];
    title = (
      <div style={{ position: "absolute", left: 80, right: 80, top: 300, height: 250, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16 }}>
        <Mono c={fg} dot={E.accent}>{every ? "Every G, frets 0 to 12" : "The octave shape"}</Mono>
        <div key={String(every)} style={{ fontSize: 132, fontWeight: 900, letterSpacing: -5, lineHeight: 1 }}>
          <Words f={f} at={every ? EVERY : 2} step={4} words={every ? ["Every", <span key="g" style={{ color: E.accent }}>G.</span>] : ["Same", <span key="n" style={{ color: E.accent }}>note.</span>]} />
        </div>
      </div>
    );
    below = !every && f >= at(1) + 6 && (
      <div style={{ position: "absolute", left: 0, right: 0, top: 1200, display: "flex", justifyContent: "center", scale: String(k(at(1) + 6)) }}>
        <div style={{ padding: "14px 32px", borderRadius: 999, backgroundColor: E.accent, color: E.paper, fontSize: 40, fontWeight: 900 }}>skip 2 strings · 2 frets up</div>
      </div>
    );
  } else {
    // why: the whole neck mapped, string by string (natural notes named, sharps as small dots)
    for (let s = 6; s >= 1; s--) {
      const t = CUE[1] + (6 - s) * 5;
      if (f >= t) for (let fr = 0; fr <= 12; fr++) dots.push(fr === 0 || fr === 12 ? hot(s, fr, k(t)) : paperDot(s, fr, k(t + fr)));
    }
    title = (
      <div style={{ position: "absolute", left: 80, right: 80, top: 300, height: 250, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 20, opacity: interpolate(f, [10, 16], [0, 1], LINEAR) }}>
        <Mono c={E.accent} dot={E.accent}>Why it works</Mono>
        <div style={{ fontSize: 112, fontWeight: 900, letterSpacing: -4, lineHeight: 1, textAlign: "center" }}><Words f={f} at={12} step={3} words={["Here’s", <span key="w" style={{ color: E.accent }}>why.</span>]} /></div>
      </div>
    );
    below = <FollowCard f={f} at={CUE[2] + 40} next="Fretboard decoded #2" ink={E.ink} paper={KEY_WHITE} accent={E.accent} top={1176} />;
  }

  // the camera drifts slowly round the neck; a little lean in on the hook
  const turn = why ? 0 : -3 * Math.cos(frame / 70), tilt = why ? 8 : 12 - 4 * interpolate(frame, [0, 40], [1, 0], LINEAR);
  const cap = scene === 0 ? { text: script[0].show, f, len, voice: HOOK_VOICE + sec(0) }
    : scene === 1 ? (f < GAP_V ? { text: script[1].show, f: Math.max(0, f - TW_V + 2), len: GAP_V, voice: sec(1) } : { text: script[2].show, f: f - GAP_V, len: len - GAP_V, voice: sec(2) })
    : scene === 2 ? { text: script[3].show, f, len, voice: sec(3) + 4 }
    : scene === 3 ? { text: script[4].show, f, len, voice: sec(4) + OCT_V }
    : { text: script[5].show, f, len, voice: sec(5) + WHY_VOICE };

  return (
    <AbsoluteFill style={{ color: fg, fontFamily: sans }}>
      <Ground c={E.ink} frame={frame} />
      {why && <WhyGround f={f} frame={frame} />}
      {/* a warm spotlight on the neck */}
      {!why && <AbsoluteFill style={{ background: "radial-gradient(900px 520px at 50% 52%, rgba(255,140,60,0.10), transparent 70%)" }} />}
      {scene === 0 && !asking && <Ghost c={E.paper} size={640} style={{ left: 0, right: 0, top: 200, textAlign: "center", opacity: 0.06 }}>30</Ghost>}
      <AbsoluteFill style={{ scale: String(why ? 1 : punch(f, hits, 0.022)) }}>
        {title}
        <RealNeck {...NECK} top={why ? 640 : NECK.top} tilt={tilt} turn={turn} dots={dots} pluck={pluck} overlay={overlay} />
        {below}
      </AbsoluteFill>
      {scene === 3 && <CircleWipe f={f} at={WHY - OCTAVE - 12} x={540} y={880} c={E.accent} dur={12} />}

      <EdHeader tag="FRETBOARD DECODED #1" note={why ? "the answer ↓" : "comment a number 👇"} chapters={["Start", "12 notes", "Repeat", "Octaves", "Why"]} chapter={scene} progress={(f + 1) / len} dark={!why} />
      <EdCaption dark={!why} {...cap} />

      {/* sound: one 120 bpm song of real guitar samples over drums, page whooshes, the voice */}
      <Audio src={staticFile("vertical/neck1/seg-song.wav")} volume={(v) => (v < HOOK ? 0.75 : v >= WHY ? 0.42 : 0.62) * Math.min(1, (NECK1_FRAMES - v) / 25)} />
      <Sequence from={HOOK_VOICE} layout="none"><Audio src={staticFile("vertical/neck1/vo-1.wav")} volume={0.95} /></Sequence>
      <Sfx at={ASK} name="pop" volume={0.3} />
      {[TWELVE, REPEAT, OCTAVE, WHY].map((t) => <Sfx key={t} at={t - 8} name="whoosh" volume={0.24} />)}
      {[8, 13, 18, 24].map((t) => <Sfx key={t} at={TWELVE + t} name="tick" volume={0.1} />)}
      <Sfx at={TWELVE + LAND} name="impact" volume={0.26} />
      <Sequence from={TWELVE + TW_V} layout="none"><Audio src={staticFile("vertical/neck1/vo-2.wav")} volume={0.95} /></Sequence>
      <Sequence from={TWELVE + GAP_V} layout="none"><Audio src={staticFile("vertical/neck1/vo-3.wav")} volume={0.95} /></Sequence>
      <Sequence from={REPEAT + 4} layout="none"><Audio src={staticFile("vertical/neck1/vo-4.wav")} volume={0.95} /></Sequence>
      <Sequence from={OCTAVE + OCT_V} layout="none"><Audio src={staticFile("vertical/neck1/vo-5.wav")} volume={0.95} /></Sequence>
      <Sequence from={WHY + WHY_VOICE} layout="none"><Audio src={staticFile("vertical/neck1/vo-6.wav")} volume={0.95} /></Sequence>
      <Sfx at={WHY + CUE[2] + 40 + 24} name="pop" volume={0.3} />
    </AbsoluteFill>
  );
};

/** Cover, inside the 3:4 crop (y 240–1680). */
export const Neck1Cover = () => {
  const dots: FretDot[] = [];
  for (let s = 1; s <= 6; s++) for (let fr = 0; fr <= 12; fr++) {
    const m = midiAt(s, fr);
    if (natural(m)) dots.push(fr === 0 || fr === 12 ? hot(s, fr) : paperDot(s, fr));
  }
  return (
    <AbsoluteFill style={{ color: E.paper, fontFamily: sans }}>
      <Ground c={E.ink} frame={3} />
      <AbsoluteFill style={{ background: "radial-gradient(900px 520px at 50% 60%, rgba(255,140,60,0.12), transparent 70%)" }} />
      <div style={{ position: "absolute", left: 80, right: 80, top: 300, display: "flex", flexDirection: "column", alignItems: "center", gap: 36 }}>
        <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
          <div style={{ padding: "12px 28px", borderRadius: 999, fontSize: 34, fontWeight: 900, color: E.ink, backgroundColor: E.paper }}>FRETBOARD DECODED #1</div>
          <div style={{ padding: "10px 24px", borderRadius: 999, border: `3px solid ${E.paper}` }}><Mono c={E.paper} dot={E.good} size={30}>Easy</Mono></div>
        </div>
        <div style={{ fontSize: 112, fontWeight: 900, letterSpacing: -4, lineHeight: 0.98, textAlign: "center" }}>The whole neck<br />in <span style={{ color: E.accent }}>30 seconds.</span></div>
      </div>
      <RealNeck top={980} height={330} tilt={16} dots={dots} />
      <div style={{ position: "absolute", left: 80, right: 80, top: 1460, display: "flex", justifyContent: "center" }}><Mono c={E.paper} dot={E.accent} size={34}>How many notes? Only…</Mono></div>
    </AbsoluteFill>
  );
};
