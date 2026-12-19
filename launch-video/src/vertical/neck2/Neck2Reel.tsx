import { Audio } from "@remotion/media";
import type { ReactNode } from "react";
import { AbsoluteFill, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { LINEAR, sans } from "../../theme";
import { pop, punch, Sfx, Words } from "../aurora";
import { FollowCard, Ghost, Ground, Mono, CircleWipe } from "../motion";
import { E, EdCaption, EdHeader, KEY_WHITE, WhyGround } from "../editorial";
import { fretX, midiAt, RealNeck, stringY, type FretDot } from "../fretboard";
import { hot, natural, noteName, paperDot } from "../neck1/Neck1Reel";
import script from "./script.json";
import timing from "./timing.json";

// Reel 50, Fretboard decoded #2: remember the notes (editorial dark, real 3D neck, real guitar samples).
// Facts (standard tuning): low E string frets 3 5 7 = G A B, 8 = C, 10 = D, 12 = E; A string frets 3 5 7 = C D E,
// 8 = F, 10 = G, 12 = A. Natural notes are two frets apart except B–C and E–F (one fret). String 1 has the same note
// names as string 6, two octaves up. The mystery note, string 1 fret 8, is C5.

const B = 15;
const at = (beat: number) => Math.round(beat * B);
const sec = (i: number) => Math.ceil(timing[i].seconds * 30);
const on = (i: number, part: number) => Math.round(timing[i].onsets[part] * 30);

const HOOK = 12 * B, DOTS = HOOK, FILL = DOTS + 17 * B, COPY = FILL + 10 * B, TEST = COPY + 9 * B, WHY = TEST + 12 * B;
export const NECK2_FRAMES = WHY + 20 * B;
const HOOK_VOICE = 4, ASK = HOOK_VOICE + on(0, 1), ASKING = ASK - 2;
const V = 2, LOW_T = V + on(1, 1), A_T = V + on(1, 2), STEP2 = V + on(2, 1), REVEAL = at(7.5);
const WHY_VOICE = 8, CUE = timing[5].onsets.map((s) => WHY_VOICE + Math.round(s * 30));

const NATS = (s: number) => Array.from({ length: 13 }, (_, fr) => fr).filter((fr) => natural(midiAt(s, fr)));
const LAND = [3, 5, 7];
const QUIZ: [number, number, string][] = [[6, 5, "Low E"], [5, 3, "A string"], [1, 10, "High E"]];
const NECK = { top: 716, height: 380 };
const G = { from: 0, to: 12, width: 920, height: 380 };
const mid = (n: number) => (fretX(G, n) + fretX(G, n - 1)) / 2;
const mystery = (k = 1, label: ReactNode = "?"): FretDot => ({ ...hot(1, 8, k, label) });

/** Reel 50: Fretboard decoded #2. 9:16, 40 s. */
export const Neck2Reel = () => {
  const frame = useCurrentFrame();
  const scene = frame >= WHY ? 5 : frame >= TEST ? 4 : frame >= COPY ? 3 : frame >= FILL ? 2 : frame >= DOTS ? 1 : 0;
  const start = [0, DOTS, FILL, COPY, TEST, WHY][scene], f = frame - start;
  const len = [HOOK, FILL - DOTS, COPY - FILL, TEST - COPY, WHY - TEST, NECK2_FRAMES - WHY][scene];
  const why = scene === 5, asking = scene === 0 && f >= ASKING;
  const fg = why ? E.ink : E.paper;
  const k = (t: number) => (f >= t ? Math.min(1, pop(f, t, 12, 220)) : 0);

  const dots: FretDot[] = [];
  const pluck: Record<number, number> = {};
  const strike = (s: number, t: number) => { if (f >= t && (pluck[s] === undefined || f - t < pluck[s])) pluck[s] = f - t; };
  let overlay: ReactNode = null, title: ReactNode = null, below: ReactNode = null, hits: number[] = [], dim: number[] = [];
  const big = { fontSize: 132, fontWeight: 900, letterSpacing: -5, lineHeight: 1 } as const;
  const head = (tag: ReactNode, body: ReactNode, key?: string) => (
    <div key={key} style={{ position: "absolute", left: 80, right: 80, top: 300, height: 250, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16, textAlign: "center" }}>
      <Mono c={E.accent} dot={E.accent}>{tag}</Mono>
      {body}
    </div>
  );

  if (scene === 0) {
    // an Am arpeggio, a strum, and the mystery note (string 1, fret 8) again and again
    [5, 4, 3, 2, 1].forEach((s, i) => strike(s, at(i * 0.5)));
    [2.5, 6, 6.5, 7, 10].forEach((b) => strike(1, at(b)));
    [4, 8].forEach((b) => [5, 4, 3, 2, 1].forEach((s, i) => strike(s, at(b) + i)));
    const beat = [0, 2.5, 6, 7, 10].map(at).filter((t) => f >= t).pop() ?? 0;
    dots.push(mystery(1.35 + 0.18 * Math.exp(-(f - beat) / 6))); // big on the poster frame
    overlay = <path d={`M ${mid(8)} ${stringY(G, 1) - 150} L ${mid(8)} ${stringY(G, 1) - 48}`} stroke={E.accent} strokeWidth={6} strokeLinecap="round" opacity={0.9} />;
    hits = [0, at(2.5), at(4), at(8)];
    title = !asking ? (
      <div style={{ position: "absolute", left: 80, right: 80, top: 300, height: 250, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", fontSize: 104, fontWeight: 900, letterSpacing: -4, lineHeight: 1.02 }}>
        <div>Name any note<br />in <span style={{ color: E.accent }}>2 seconds.</span></div>
      </div>
    ) : head("Comment it before the answer", <div style={big}><Words f={f} at={ASKING} step={3} words={["What", <span key="n" style={{ color: E.accent }}>note?</span>, "👇"]} /></div>);
  } else if (scene === 1) {
    // the landmarks: frets 3 5 7 on the low E (G A B), then on the A string (C D E)
    const ring = interpolate(f, [V, V + 10], [0, 1], LINEAR);
    overlay = LAND.map((n) => <circle key={n} cx={mid(n)} cy={G.height / 2} r={26 + 4 * Math.sin(f / 5)} fill="none" stroke={E.accent} strokeWidth={4} opacity={ring * (f < LOW_T + 20 ? 1 : 0.35)} />);
    if (f >= LOW_T) dim = f < A_T ? [1, 2, 3, 4, 5] : [1, 2, 3, 4];
    LAND.forEach((fr, i) => {
      const t1 = at(9.5 + i * 0.5), t2 = at(15.5 + i * 0.5);
      strike(6, t1); strike(5, t2);
      if (f >= t1) dots.push(hot(6, fr, k(t1)));
      if (f >= t2) dots.push(hot(5, fr, k(t2)));
    });
    hits = [at(9.5), at(15.5)];
    const row = (label: string, notes: string[], t: number) => (
      <div style={{ display: "flex", alignItems: "center", gap: 24, opacity: f >= t ? 1 : 0.18 }}>
        <Mono c={fg} size={24} style={{ width: 150, justifyContent: "flex-end" }}>{label}</Mono>
        {notes.map((n, i) => <div key={n} style={{ width: 120, fontSize: 112, fontWeight: 900, letterSpacing: -4, lineHeight: 1, color: E.accent, scale: String(f >= t ? k(t + i * 7) : 1) }}>{n}</div>)}
      </div>
    );
    title = f < at(9.5) ? head("Step 1 · the dots", <div style={big}><Words f={f} at={V} step={4} words={["Frets", <span key="a" style={{ color: E.accent }}>3 · 5 · 7</span>]} /></div>)
      : (
        <div style={{ position: "absolute", left: 80, right: 80, top: 300, height: 250, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 8 }}>
          {row("LOW E", ["G", "A", "B"], at(9.5))}
          {row("A STRING", ["C", "D", "E"], at(15.5))}
        </div>
      );
  } else if (scene === 2) {
    // fill the gaps: B–C and E–F are one fret, every other step two
    const extra: [number, number, number][] = [[6, 8, at(1)], [5, 8, at(2.5)]];
    [6, 5].forEach((s) => NATS(s).forEach((fr, i) => {
      const known = LAND.includes(fr), first = extra.find(([es, ef]) => es === s && ef === fr);
      const t = first ? first[2] : at(5) + i * 4 + (s === 5 ? 3 : 0);
      if (known) dots.push(hot(s, fr));
      else if (f >= t) dots.push(first ? hot(s, fr, k(t)) : paperDot(s, fr, k(t)));
    }));
    strike(6, at(0.5)); strike(6, at(1)); strike(5, at(2)); strike(5, at(2.5));
    for (let i = 0; i < 8; i++) strike(6, at(5 + i * 0.5));
    dim = [1, 2, 3, 4];
    hits = [at(1), at(2.5), at(5)];
    title = head(f < STEP2 ? "One fret · no sharp between" : "Every other step · 2 frets",
      <div style={big}><Words f={f} at={V} step={4} words={[<span key="b" style={{ color: E.accent }}>B–C</span>, "·", <span key="e" style={{ color: E.accent }}>E–F</span>]} /></div>);
    const NAMES = ["E", "F", "G", "A", "B", "C", "D", "E"], STEP = [1, 2, 2, 2, 1, 2, 2], w = 88, gap = (920 - 8 * w) / 7;
    below = (
      <div style={{ position: "absolute", left: 80, top: 1200, width: 920, height: 130 }}>
        {NAMES.map((n, i) => {
          const t = V + i * 3;
          return <div key={i} style={{ position: "absolute", left: i * (w + gap), width: w, height: 72, borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 34, fontWeight: 900, backgroundColor: E.paper, color: E.ink, scale: String(f >= t ? k(t) : 0) }}>{n}</div>;
        })}
        {STEP.map((st, i) => {
          const one = st === 1, t = one ? (i === 4 ? at(0.5) : at(2)) : STEP2 + i * 3;
          return <div key={i} style={{ position: "absolute", left: i * (w + gap) + w - 14, width: gap + 28, top: 84, display: "flex", justifyContent: "center", opacity: interpolate(f, [t, t + 6], [0, 1], LINEAR) }}>
            <div style={{ padding: "4px 12px", borderRadius: 999, fontSize: 26, fontWeight: 900, backgroundColor: one ? E.accent : "transparent", color: one ? E.paper : E.paper, border: `2px solid ${one ? E.accent : "#6A6A70"}` }}>{st}</div>
          </div>;
        })}
      </div>
    );
  } else if (scene === 3) {
    // the high E string copies the low E; the mystery note turns out to be C
    const revealed = f >= REVEAL;
    NATS(6).forEach((fr) => dots.push(LAND.includes(fr) ? hot(6, fr) : paperDot(6, fr)));
    NATS(1).forEach((fr, i) => {
      const t = at(0.5 + i * 0.25);
      strike(1, t);
      if (fr === 8) dots.push(revealed ? hot(1, 8, 1 + 0.25 * Math.exp(-(f - REVEAL) / 5)) : mystery());
      else if (f >= t) dots.push(LAND.includes(fr) ? hot(1, fr, k(t)) : paperDot(1, fr, k(t)));
    });
    strike(1, REVEAL);
    dim = [2, 3, 4, 5];
    overlay = NATS(1).map((fr, i) => {
      const t = at(0.5 + i * 0.25), p = interpolate(f, [t - 6, t], [0, 1], LINEAR), x = fr === 0 ? 32 : fretX(G, fr) - (fretX(G, fr) - fretX(G, fr - 1)) * 0.42;
      const y0 = stringY(G, 6) - 34, y1 = stringY(G, 1) + 34;
      return p > 0 && <path key={fr} d={`M ${x} ${y0} L ${x} ${y0 + (y1 - y0) * p}`} stroke={E.accent} strokeWidth={3} strokeDasharray="8 8" opacity={0.6 * interpolate(f, [at(5), at(6)], [1, 0], LINEAR)} />;
    });
    hits = [REVEAL];
    title = !revealed
      ? head("String 1 = string 6", <div style={big}><Words f={f} at={V} step={4} words={["High", "E", "=", <span key="l" style={{ color: E.accent }}>low E.</span>]} /></div>)
      : head("The mystery note", <div style={{ ...big, fontSize: 150 }}><Words f={f} at={REVEAL} step={4} words={["It’s", <span key="c" style={{ color: E.accent }}>C.</span>]} /></div>, "r");
  } else if (scene === 4) {
    // your turn: three notes, say it before it shows
    QUIZ.forEach(([s, fr], i) => {
      const q = at(5 + i * 2), a = q + B;
      strike(s, a);
      if (f >= a) dots.push(hot(s, fr, i === QUIZ.length - 1 || f < a + 2 * B ? 1 + 0.25 * Math.exp(-(f - a) / 5) : 0.85));
      else if (f >= q) dots.push({ s, fret: fr, c: "#55555C", ink: E.paper, label: "?", scale: k(q) });
    });
    hits = QUIZ.map((_, i) => at(6 + i * 2));
    title = head("Say it before it shows", <div style={big}><Words f={f} at={V} step={4} words={["Your", <span key="t" style={{ color: E.accent }}>turn.</span>]} /></div>);
    below = (
      <div style={{ position: "absolute", left: 80, top: 1200, width: 920, display: "flex", gap: 24 }}>
        {QUIZ.map(([s, fr, name], i) => {
          const q = at(5 + i * 2), a = q + B, shown = f >= a;
          return (
            <div key={i} style={{ flex: 1, height: 132, borderRadius: 20, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 4, scale: String(k(q)),
              backgroundColor: shown ? E.accent : "transparent", border: `3px solid ${shown ? E.accent : E.paper}` }}>
              <Mono c={E.paper} size={20}>{name} · fret {fr}</Mono>
              <div style={{ fontSize: 64, fontWeight: 900, lineHeight: 1 }}>{shown ? noteName(midiAt(s, fr)) : "?"}</div>
            </div>
          );
        })}
      </div>
    );
  } else {
    // why: the landmarks sit on the same frets on every string
    [6, 5, 1].forEach((s, j) => {
      const t = CUE[1] + j * 8;
      if (f >= t) NATS(s).forEach((fr) => dots.push(LAND.includes(fr) ? hot(s, fr, k(t)) : paperDot(s, fr, k(t + fr))));
    });
    const ring = interpolate(f, [CUE[1], CUE[1] + 10], [0, 1], LINEAR);
    overlay = LAND.map((n) => <rect key={n} x={mid(n) - 34} y={-14} width={68} height={G.height + 28} rx={34} fill="none" stroke={E.accent} strokeWidth={4} opacity={ring} />);
    title = (
      <div style={{ position: "absolute", left: 80, right: 80, top: 300, height: 250, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 20, opacity: interpolate(f, [10, 16], [0, 1], LINEAR) }}>
        <Mono c={E.accent} dot={E.accent}>Why it works</Mono>
        <div style={{ fontSize: 112, fontWeight: 900, letterSpacing: -4, lineHeight: 1, textAlign: "center" }}><Words f={f} at={12} step={3} words={["Here’s", <span key="w" style={{ color: E.accent }}>why.</span>]} /></div>
      </div>
    );
    below = <FollowCard f={f} at={CUE[2] + 60} next="Fretboard decoded #3" ink={E.ink} paper={KEY_WHITE} accent={E.accent} top={1176} />;
  }

  const turn = why ? 0 : -3 * Math.cos(frame / 70), tilt = why ? 8 : 12 - 4 * interpolate(frame, [0, 40], [1, 0], LINEAR);
  const cap = scene === 0 ? { text: script[0].show, f, len, voice: HOOK_VOICE + sec(0) }
    : scene === 5 ? { text: script[5].show, f, len, voice: sec(5) + WHY_VOICE }
    : { text: script[scene].show, f, len, voice: sec(scene) + V };

  return (
    <AbsoluteFill style={{ color: fg, fontFamily: sans }}>
      <Ground c={E.ink} frame={frame} />
      {why && <WhyGround f={f} frame={frame} />}
      {!why && <AbsoluteFill style={{ background: "radial-gradient(900px 520px at 50% 52%, rgba(255,140,60,0.10), transparent 70%)" }} />}
      {scene === 0 && <Ghost c={E.paper} size={640} style={{ left: 0, right: 0, top: 200, textAlign: "center", opacity: 0.06 }}>?</Ghost>}
      <AbsoluteFill style={{ scale: String(why ? 1 : punch(f, hits, 0.022)) }}>
        {title}
        <RealNeck {...NECK} top={why ? 640 : NECK.top} tilt={tilt} turn={turn} dots={dots} pluck={pluck} dimStrings={dim} overlay={overlay} />
        {below}
      </AbsoluteFill>
      {scene === 4 && <CircleWipe f={f} at={WHY - TEST - 12} x={540} y={880} c={E.accent} dur={12} />}

      <EdHeader tag="FRETBOARD DECODED #2" note={why ? "the answer ↓" : "comment the note 👇"} chapters={["Start", "Dots", "Fill", "Copy", "Test", "Why"]} chapter={scene} progress={(f + 1) / len} dark={!why} />
      <EdCaption dark={!why} {...cap} />

      {/* sound: one 120 bpm song of real guitar samples, page whooshes, the voice */}
      <Audio src={staticFile("vertical/neck2/seg-song.wav")} volume={(v) => (v < HOOK ? 0.75 : v >= WHY ? 0.42 : 0.62) * Math.min(1, (NECK2_FRAMES - v) / 25)} />
      <Sequence from={HOOK_VOICE} layout="none"><Audio src={staticFile("vertical/neck2/vo-1.wav")} volume={0.95} /></Sequence>
      <Sfx at={ASK} name="pop" volume={0.3} />
      {[DOTS, FILL, COPY, TEST, WHY].map((t) => <Sfx key={t} at={t - 8} name="whoosh" volume={0.24} />)}
      <Sfx at={COPY + REVEAL} name="impact" volume={0.28} />
      {[DOTS, FILL, COPY, TEST].map((t, i) => <Sequence key={t} from={t + V} layout="none"><Audio src={staticFile(`vertical/neck2/vo-${i + 2}.wav`)} volume={0.95} /></Sequence>)}
      {QUIZ.map((_, i) => <Sfx key={i} at={TEST + at(5 + i * 2)} name="tick" volume={0.14} />)}
      <Sequence from={WHY + WHY_VOICE} layout="none"><Audio src={staticFile("vertical/neck2/vo-6.wav")} volume={0.95} /></Sequence>
      <Sfx at={WHY + CUE[2] + 60 + 24} name="pop" volume={0.3} />
    </AbsoluteFill>
  );
};

/** Cover, inside the 3:4 crop (y 240–1680). */
export const Neck2Cover = () => {
  const dots: FretDot[] = [...LAND.map((fr) => hot(6, fr)), ...LAND.map((fr) => hot(5, fr)), mystery()];
  return (
    <AbsoluteFill style={{ color: E.paper, fontFamily: sans }}>
      <Ground c={E.ink} frame={3} />
      <AbsoluteFill style={{ background: "radial-gradient(900px 520px at 50% 60%, rgba(255,140,60,0.12), transparent 70%)" }} />
      <div style={{ position: "absolute", left: 80, right: 80, top: 300, display: "flex", flexDirection: "column", alignItems: "center", gap: 36 }}>
        <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
          <div style={{ padding: "12px 28px", borderRadius: 999, fontSize: 34, fontWeight: 900, color: E.ink, backgroundColor: E.paper }}>FRETBOARD DECODED #2</div>
          <div style={{ padding: "10px 24px", borderRadius: 999, border: `3px solid ${E.paper}` }}><Mono c={E.paper} dot={E.good} size={30}>Easy</Mono></div>
        </div>
        <div style={{ fontSize: 112, fontWeight: 900, letterSpacing: -4, lineHeight: 0.98, textAlign: "center" }}>Name any note<br />in <span style={{ color: E.accent }}>2 seconds.</span></div>
      </div>
      <RealNeck top={980} height={330} tilt={16} dots={dots} />
      <div style={{ position: "absolute", left: 80, right: 80, top: 1460, display: "flex", justifyContent: "center" }}><Mono c={E.paper} dot={E.accent} size={34}>What note is the “?”</Mono></div>
    </AbsoluteFill>
  );
};
