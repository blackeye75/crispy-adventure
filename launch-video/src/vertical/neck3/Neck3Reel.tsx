import { Audio } from "@remotion/media";
import type { ReactNode } from "react";
import { AbsoluteFill, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { LINEAR, sans } from "../../theme";
import { pop, punch, Sfx, Words } from "../aurora";
import { FollowCard, Ghost, Ground, Mono, CircleWipe } from "../motion";
import { E, EdCaption, EdHeader, KEY_WHITE, WhyGround } from "../editorial";
import { fretX, midiAt, RealNeck, stringY, type FretDot } from "../fretboard";
import { hot, noteName, paperDot } from "../neck1/Neck1Reel";
import arrangement from "./arrangement.json";
import script from "./script.json";
import timing from "./timing.json";

// Reel 51, Fretboard decoded #3: find a scale (editorial dark, real 3D neck, real guitar samples over an Am vamp).
// The A minor pentatonic box at fret 5 (standard tuning): s6 5 8 (A C), s5 5 7 (D E), s4 5 7 (G A), s3 5 7 (C D),
// s2 5 8 (E G), s1 5 8 (A C). Roots (A): s6 f5, s4 f7, s1 f5. The intervals A–C–D–E–G–A are 3 2 2 3 2 semitones.

const B = 15;
const at = (beat: number) => Math.round(beat * B);
const sec = (i: number) => Math.ceil(timing[i].seconds * 30);
const on = (i: number, part: number) => Math.round(timing[i].onsets[part] * 30);

const BOX: [number, number][] = [[6, 5], [6, 8], [5, 5], [5, 7], [4, 5], [4, 7], [3, 5], [3, 7], [2, 5], [2, 8], [1, 5], [1, 8]];
const ROOTS = BOX.filter(([s, fr]) => noteName(midiAt(s, fr)) === "A");
const isRoot = (s: number, fr: number) => ROOTS.some(([rs, rf]) => rs === s && rf === fr);
const where = (m: number) => BOX.find(([s, fr]) => midiAt(s, fr) === m)!;
type Part = keyof typeof arrangement.parts;
const notes = (p: Part) => arrangement.parts[p].notes.map(([b, m]) => ({ t: at(b), s: where(m)[0], fr: where(m)[1] }));

const HOOK = 12 * B, FIND = HOOK, SHAPE = FIND + 9 * B, ROOT = SHAPE + 11 * B, PLAY = ROOT + 9 * B, WHY = PLAY + 15 * B;
export const NECK3_FRAMES = WHY + 20 * B;
const HOOK_VOICE = 4, ASK = HOOK_VOICE + on(0, 1), V = 2, MID3 = V + on(2, 1), ANSWER = V + on(4, 1) + 20;
const WHY_VOICE = 8, CUE = timing[5].onsets.map((s) => WHY_VOICE + Math.round(s * 30));
const NECK = { top: 716, height: 380 };
const G = { from: 0, to: 12, width: 920, height: 380 };
const boxRect = (o = 1, dash = false) => <rect x={fretX(G, 4) + 4} y={-14} width={fretX(G, 8) - fretX(G, 4) - 4} height={G.height + 28} rx={28} fill={dash ? "none" : "rgba(255,74,28,0.08)"} stroke={E.accent} strokeWidth={4} strokeDasharray={dash ? "14 10" : undefined} opacity={o} />;

/** Reel 51: Fretboard decoded #3. 9:16, 38 s. */
export const Neck3Reel = () => {
  const frame = useCurrentFrame();
  const scene = frame >= WHY ? 5 : frame >= PLAY ? 4 : frame >= ROOT ? 3 : frame >= SHAPE ? 2 : frame >= FIND ? 1 : 0;
  const start = [0, FIND, SHAPE, ROOT, PLAY, WHY][scene], f = frame - start;
  const len = [HOOK, SHAPE - FIND, ROOT - SHAPE, PLAY - ROOT, WHY - PLAY, NECK3_FRAMES - WHY][scene];
  const why = scene === 5, asking = scene === 0 && f >= ASK - 2;
  const fg = why ? E.ink : E.paper;
  const k = (t: number) => (f >= t ? Math.min(1, pop(f, t, 12, 220)) : 0);
  const kick = (t: number) => 1 + 0.25 * Math.exp(-(f - t) / 5);

  const dots: FretDot[] = [];
  const pluck: Record<number, number> = {};
  const strike = (s: number, t: number) => { if (f >= t && (pluck[s] === undefined || f - t < pluck[s])) pluck[s] = f - t; };
  const box = (kOf: (i: number) => number = () => 1) => BOX.forEach(([s, fr], i) => dots.push(isRoot(s, fr) ? hot(s, fr, kOf(i)) : paperDot(s, fr, kOf(i))));
  /** The note being played right now pops big, on top of the box. */
  const playing = (part: Part) => {
    const ns = notes(part);
    ns.forEach(({ t, s }) => strike(s, t));
    const now = ns.filter(({ t }) => f >= t).pop();
    if (now && f - now.t < 12) dots.push(hot(now.s, now.fr, kick(now.t)));
  };
  let overlay: ReactNode = null, title: ReactNode = null, below: ReactNode = null, hits: number[] = [];
  const big = { fontSize: 132, fontWeight: 900, letterSpacing: -5, lineHeight: 1 } as const;
  const head = (tag: ReactNode, body: ReactNode, key?: string) => (
    <div key={key} style={{ position: "absolute", left: 80, right: 80, top: 300, height: 250, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16, textAlign: "center" }}>
      <Mono c={E.accent} dot={E.accent}>{tag}</Mono>
      {body}
    </div>
  );
  const chips = (items: { t: ReactNode; hot?: boolean; at: number }[], h = 72, size = 30) => (
    <div style={{ position: "absolute", left: 80, right: 80, top: 1200, display: "flex", gap: 12 }}>
      {items.map((c, i) => (
        <div key={i} style={{ flex: 1, height: h, borderRadius: 14, display: "flex", alignItems: "center", justifyContent: "center", fontSize: size, fontWeight: 900, scale: String(k(c.at)),
          backgroundColor: c.hot ? E.accent : E.paper, color: c.hot ? E.paper : E.ink }}>{c.t}</div>
      ))}
    </div>
  );

  if (scene === 0) {
    // the whole box is lit from frame 0 (the poster); the lick lights each note as it plays
    box();
    playing("hook");
    overlay = boxRect(0.9);
    hits = [0, at(2), at(4), at(8)];
    title = !asking ? (
      <div style={{ position: "absolute", left: 80, right: 80, top: 300, height: 250, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", fontSize: 104, fontWeight: 900, letterSpacing: -4, lineHeight: 1.02 }}>
        <div>One shape.<br />Every note <span style={{ color: E.accent }}>fits.</span></div>
      </div>
    ) : head("Comment a number", <div style={{ ...big, fontSize: 112 }}><Words f={f} at={ASK - 2} step={3} words={["How", "many", <span key="n" style={{ color: E.accent }}>notes?</span>, "👇"]} /></div>);
  } else if (scene === 1) {
    // find A on the low E string (fret 5, from reel 50), and the box grows from it
    const a = at(3), grow = at(5.5);
    strike(6, a); strike(6, grow); strike(6, at(6)); strike(6, at(6.5));
    if (f >= a) dots.push(hot(6, 5, f < grow ? kick(a) * k(a) : 1));
    if (f >= grow) BOX.forEach(([s, fr], i) => { if (i > 0) dots.push({ s, fret: fr, c: "#55555C", scale: 0.5 * k(grow + i * 2) }); });
    overlay = f >= grow && boxRect(interpolate(f, [grow, grow + 8], [0, 1], LINEAR), true);
    hits = [a, grow];
    title = head("Step 1 · find the root", <div style={big}><Words f={f} at={V} step={4} words={["Fret", "5", "=", <span key="a" style={{ color: E.accent }}>A.</span>]} /></div>);
  } else if (scene === 2) {
    // two notes on every string; the middle three stop at fret 7
    const ns = notes("shape");
    ns.slice(0, 12).forEach(({ t, s, fr }) => { strike(s, t); if (f >= t) dots.push(isRoot(s, fr) ? hot(s, fr, k(t)) : paperDot(s, fr, k(t))); });
    ns.slice(12).forEach(({ t, s }) => strike(s, t));
    const ring = interpolate(f, [MID3, MID3 + 8], [0, 1], LINEAR), x7 = fretX(G, 7) - (fretX(G, 7) - fretX(G, 6)) * 0.42;
    overlay = <>{boxRect(0.5, true)}{ring > 0 && <rect x={x7 - 36} y={stringY(G, 3) - 36} width={72} height={stringY(G, 5) - stringY(G, 3) + 72} rx={36} fill="none" stroke={E.accent} strokeWidth={5} opacity={ring} />}</>;
    hits = [at(1), at(7.5)];
    title = head(f < MID3 ? "Two notes on every string" : "The middle three stop at 7", <div style={big}><Words f={f} at={V} step={4} words={["Frets", <span key="r" style={{ color: E.accent }}>5–8.</span>]} /></div>);
    const STR = ["E", "A", "D", "G", "B", "e"];
    below = chips(BOX.filter((_, i) => i % 2 === 0).map(([s], i) => ({ t: <span style={{ display: "flex", flexDirection: "column", alignItems: "center", lineHeight: 1.05 }}><span style={{ fontSize: 22, opacity: 0.7 }}>{STR[i]}</span>5–{BOX[i * 2 + 1][1]}</span>, hot: f >= MID3 && s >= 3 && s <= 5, at: ns[i * 2].t })), 96, 34);
  } else if (scene === 3) {
    // the roots: every A in the box, home base for a lick
    BOX.forEach(([s, fr]) => { if (!isRoot(s, fr)) dots.push(paperDot(s, fr)); });
    const ns = notes("roots");
    ns.forEach(({ t, s }) => strike(s, t));
    ROOTS.forEach(([s, fr], i) => { const t = ns[i].t; dots.push(hot(s, fr, f >= t ? kick(t) * k(t) : 0)); });
    const now = ns.slice(3).filter(({ t }) => f >= t).pop();
    if (now && f - now.t < 12) dots.push(hot(now.s, now.fr, kick(now.t)));
    overlay = boxRect(0.4, true);
    hits = ns.slice(0, 3).map(({ t }) => t);
    title = head("The root · home base", <div style={big}><Words f={f} at={V} step={4} words={[<span key="a" style={{ color: E.accent }}>A</span>, "=", "home."]} /></div>);
  } else if (scene === 4) {
    // up and down, one note per click; the answer: 12 dots, only 5 notes
    box(() => 0.8);
    playing("updown");
    overlay = boxRect(0.4, true);
    const answered = f >= ANSWER;
    hits = [at(1), at(7), ANSWER];
    title = !answered
      ? head("One note per click", <div style={big}><Words f={f} at={V} step={4} words={["Up", "&", <span key="d" style={{ color: E.accent }}>down.</span>]} /></div>)
      : head("12 dots · only 5 notes", <div style={big}><Words f={f} at={ANSWER} step={4} words={["Only", <span key="5" style={{ color: E.accent }}>5 notes.</span>]} /></div>, "a");
    below = answered && chips(["A", "C", "D", "E", "G"].map((n, i) => ({ t: n, hot: n === "A", at: ANSWER + i * 4 })), 80, 40);
  } else {
    // why: the box, its roots ringed in orange
    if (f >= CUE[1]) box((i) => k(CUE[1] + i * 2));
    overlay = f >= CUE[1] && boxRect(interpolate(f, [CUE[1], CUE[1] + 10], [0, 1], LINEAR));
    title = (
      <div style={{ position: "absolute", left: 80, right: 80, top: 300, height: 250, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 20, opacity: interpolate(f, [10, 16], [0, 1], LINEAR) }}>
        <Mono c={E.accent} dot={E.accent}>Why it works · penta = five</Mono>
        <div style={{ fontSize: 112, fontWeight: 900, letterSpacing: -4, lineHeight: 1, textAlign: "center" }}><Words f={f} at={12} step={3} words={["Here’s", <span key="w" style={{ color: E.accent }}>why.</span>]} /></div>
      </div>
    );
    below = <FollowCard f={f} at={CUE[2] + 50} next="Fretboard decoded #4" ink={E.ink} paper={KEY_WHITE} accent={E.accent} top={1176} />;
  }

  const turn = why ? 0 : -3 * Math.cos(frame / 70), tilt = why ? 8 : 12 - 4 * interpolate(frame, [0, 40], [1, 0], LINEAR);
  const cap = { text: script[scene].show, f, len, voice: sec(scene) + (scene === 0 ? HOOK_VOICE : why ? WHY_VOICE : V) };

  return (
    <AbsoluteFill style={{ color: fg, fontFamily: sans }}>
      <Ground c={E.ink} frame={frame} />
      {why && <WhyGround f={f} frame={frame} />}
      {!why && <AbsoluteFill style={{ background: "radial-gradient(900px 520px at 50% 52%, rgba(255,140,60,0.10), transparent 70%)" }} />}
      {scene === 0 && !asking && <Ghost c={E.paper} size={640} style={{ left: 0, right: 0, top: 200, textAlign: "center", opacity: 0.06 }}>5</Ghost>}
      <AbsoluteFill style={{ scale: String(why ? 1 : punch(f, hits, 0.022)) }}>
        {title}
        <RealNeck {...NECK} top={why ? 640 : NECK.top} tilt={tilt} turn={turn} dots={dots} pluck={pluck} overlay={overlay} />
        {below}
      </AbsoluteFill>
      {scene === 4 && <CircleWipe f={f} at={WHY - PLAY - 12} x={540} y={880} c={E.accent} dur={12} />}

      <EdHeader tag="FRETBOARD DECODED #3" note={why ? "the answer ↓" : "comment a number 👇"} chapters={["Start", "Find", "Shape", "Roots", "Play", "Why"]} chapter={scene} progress={(f + 1) / len} dark={!why} />
      <EdCaption dark={!why} {...cap} />

      {/* sound: real guitar samples over an Am vamp at 120 bpm, page whooshes, the voice */}
      <Audio src={staticFile("vertical/neck3/seg-song.wav")} volume={(v) => (v < HOOK ? 0.75 : v >= WHY ? 0.42 : 0.6) * Math.min(1, (NECK3_FRAMES - v) / 25)} />
      <Sequence from={HOOK_VOICE} layout="none"><Audio src={staticFile("vertical/neck3/vo-1.wav")} volume={0.95} /></Sequence>
      <Sfx at={ASK} name="pop" volume={0.3} />
      {[FIND, SHAPE, ROOT, PLAY, WHY].map((t) => <Sfx key={t} at={t - 8} name="whoosh" volume={0.24} />)}
      {[FIND, SHAPE, ROOT, PLAY].map((t, i) => <Sequence key={t} from={t + V} layout="none"><Audio src={staticFile(`vertical/neck3/vo-${i + 2}.wav`)} volume={0.95} /></Sequence>)}
      <Sfx at={PLAY + ANSWER} name="impact" volume={0.26} />
      <Sequence from={WHY + WHY_VOICE} layout="none"><Audio src={staticFile("vertical/neck3/vo-6.wav")} volume={0.95} /></Sequence>
      <Sfx at={WHY + CUE[2] + 50 + 24} name="pop" volume={0.3} />
    </AbsoluteFill>
  );
};

/** Cover, inside the 3:4 crop (y 240–1680). */
export const Neck3Cover = () => {
  const dots = BOX.map(([s, fr]) => (isRoot(s, fr) ? hot(s, fr) : paperDot(s, fr)));
  return (
    <AbsoluteFill style={{ color: E.paper, fontFamily: sans }}>
      <Ground c={E.ink} frame={3} />
      <AbsoluteFill style={{ background: "radial-gradient(900px 520px at 50% 60%, rgba(255,140,60,0.12), transparent 70%)" }} />
      <div style={{ position: "absolute", left: 80, right: 80, top: 300, display: "flex", flexDirection: "column", alignItems: "center", gap: 36 }}>
        <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
          <div style={{ padding: "12px 28px", borderRadius: 999, fontSize: 34, fontWeight: 900, color: E.ink, backgroundColor: E.paper }}>FRETBOARD DECODED #3</div>
          <div style={{ padding: "10px 24px", borderRadius: 999, border: `3px solid ${E.paper}` }}><Mono c={E.paper} dot={E.good} size={30}>Easy</Mono></div>
        </div>
        <div style={{ fontSize: 112, fontWeight: 900, letterSpacing: -4, lineHeight: 0.98, textAlign: "center" }}>One shape.<br />Every note <span style={{ color: E.accent }}>fits.</span></div>
      </div>
      <RealNeck top={980} height={330} tilt={16} dots={dots} overlay={<rect x={fretX(G, 4) + 4} y={-14} width={fretX(G, 8) - fretX(G, 4) - 4} height={358} rx={28} fill="rgba(255,74,28,0.08)" stroke={E.accent} strokeWidth={4} />} />
      <div style={{ position: "absolute", left: 80, right: 80, top: 1460, display: "flex", justifyContent: "center" }}><Mono c={E.paper} dot={E.accent} size={34}>The A minor pentatonic box</Mono></div>
    </AbsoluteFill>
  );
};
