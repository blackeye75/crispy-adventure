import { Audio } from "@remotion/media";
import type { ReactNode } from "react";
import { AbsoluteFill, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { LINEAR, sans } from "../../theme";
import { pop, punch, Words } from "../aurora";
import { CircleWipe, FollowCard, Ghost, Ground, Mono } from "../motion";
import { E, EdCaption, EdHeader, KEY_WHITE, WhyGround } from "../editorial";
import { dotX, fretX, midiAt, RealNeck, stringY, type FretDot } from "../fretboard";
import { hot, noteName, paperDot } from "../neck1/Neck1Reel";
import arrangement from "./arrangement.json";
import script from "./script.json";
import timing from "./timing.json";

// Reel 52, Fretboard decoded #4: improvising is a conversation. Rendered at 60 fps; all timing below is in 30 fps
// units (t = frame / 2) so the shared motion kit keeps its speed and every move gets in-between frames.
// Music facts: in A minor, a phrase that ends on A (the tonic) sounds finished; one that ends on another note of the
// scale sounds open, like a question. Every note is in the A minor pentatonic box at fret 5 (reel 51).

const B = 20; // 90 bpm: a beat is 20 units (40 frames at 60 fps)
const at = (beat: number) => beat * B;
const sec = (i: number) => Math.ceil(timing[i].seconds * 30);
const on = (i: number, part: number) => Math.round(timing[i].onsets[part] * 30);
const ease = Easing.inOut(Easing.cubic);

const BOX: [number, number][] = [[6, 5], [6, 8], [5, 5], [5, 7], [4, 5], [4, 7], [3, 5], [3, 7], [2, 5], [2, 8], [1, 5], [1, 8]];
const isRoot = (s: number, fr: number) => noteName(midiAt(s, fr)) === "A";
const where = (m: number) => BOX.find(([s, fr]) => midiAt(s, fr) === m)!;
type Part = keyof typeof arrangement.parts;
type Note = { t: number; s: number; fr: number; name: string };
const lick = (p: Part, from = 0, to = 99): Note[] => arrangement.parts[p].notes.slice(from, to).map(([b, m]) => ({ t: at(b), s: where(m)[0], fr: where(m)[1], name: noteName(m) }));

const HOOK = 11 * B, ANS = HOOK, RULE = ANS + 7 * B, PRAC = RULE + 9 * B, TURN = PRAC + 8 * B, WHY = TURN + 8 * B, END = WHY + 14 * B;
export const NECK4_FRAMES = END * 2;
const HOOK_VOICE = at(2.5) + 6, ASK = HOOK_VOICE + on(0, 1), V = 2, WHY_VOICE = 8;
const CUE = timing[5].onsets.map((s) => WHY_VOICE + Math.round(s * 30));
// stage grid: bubbles 584–780, neck centred at y 1086 between them and the caption (1370), 48+ px clear each side at max zoom 1.6
const FLY = 8, NH = 290, OY = NH / 2, NT = 1086 - OY, BOX_X = (fretX({ from: 0, to: 12, width: 920, height: NH }, 4) + fretX({ from: 0, to: 12, width: 920, height: NH }, 8)) / 2;
const G = { from: 0, to: 12, width: 920, height: NH };
const YQ = 584, YA = 690, PILL = 54, GAP = 8;

/** Camera keys over absolute time: zoom about the box, turn and tilt in degrees; eased between keys, plus sway. */
const KEYS: [number, number, number, number][] = [
  // t, zoom, turn, tilt
  [0, 1.5, -6, 18], [60, 1.54, 3, 16], [HOOK, 1.56, 2, 15], [HOOK + 12, 1.42, -1, 15], [ANS + at(4.5), 1.6, -3, 13],
  [RULE + 14, 1.3, 0, 5], [PRAC, 1.36, 1, 6], [PRAC + 20, 1.42, 5, 12], [TURN, 1.46, 4, 12], [TURN + 20, 1.5, -5, 14],
  [WHY, 1.4, -2, 12], [WHY + 24, 1, 0, 8], [END, 1, 0, 8],
];
const camera = (t: number) => {
  const k = (i: number) => interpolate(t, KEYS.map((x) => x[0]), KEYS.map((x) => x[i]), { easing: ease, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return { zoom: k(1) + 0.008 * Math.sin(t / 40), turn: k(2) + 0.7 * Math.sin(t / 23), tilt: k(3) + 0.5 * Math.sin(t / 31 + 1) };
};
/** Where a neck point lands on screen under the camera (scale about the box centre; tilt squashes y a little). */
const project = (x: number, y: number, cam: ReturnType<typeof camera>, left: number, top: number) => ({
  x: left + BOX_X + (x - BOX_X) * cam.zoom,
  y: top + OY + (y - OY) * cam.zoom * Math.cos((cam.tilt * Math.PI) / 180),
});

type Msg = { side: "q" | "a"; y: number; notes: Note[]; punct: "?" | "."; t0: number };
const width = (m: Msg) => (m.notes.length ? 48 + m.notes.length * (PILL + GAP) + 70 : 470);
const x0 = (m: Msg) => (m.side === "q" ? 80 : 1000 - width(m));
const slot = (m: Msg, i: number) => ({ x: x0(m) + 24 + i * (PILL + GAP) + PILL / 2, y: m.y + 45 });

/** A chat bubble: types, fills with the note names as each spark lands, then stamps its punctuation. */
const Bubble = ({ m, f, exit = 0, empty, count }: { m: Msg; f: number; exit?: number; empty?: boolean; count?: number }) => {
  const s = pop(f, m.t0, 11, 210);
  if (s <= 0.001) return null;
  const last = m.notes.length ? m.notes[m.notes.length - 1].t + FLY : m.t0;
  const land = f - (last + 3), stamp = land >= 0 ? pop(f, last + 3, 9, 260) : 0;
  const sq = land >= 0 ? 0.1 * Math.exp(-land / 5) * Math.cos(land * 0.8) : 0;
  const q = m.side === "q", typing = !empty && m.notes.length > 0 && f < m.notes[0].t + FLY;
  return (
    <div style={{ position: "absolute", left: x0(m), top: m.y, width: width(m), height: 90, borderRadius: 30, borderBottomLeftRadius: q ? 8 : 30, borderBottomRightRadius: q ? 30 : 8,
      backgroundColor: q ? "#2A2A2F" : E.accent, boxShadow: `0 18px 40px rgba(0,0,0,0.45), 0 0 ${q ? 0 : 40}px rgba(255,74,28,0.35)`, display: "flex", alignItems: "center", padding: "0 24px", gap: GAP,
      transformOrigin: q ? "0% 100%" : "100% 100%", scale: `${s * (1 + sq)} ${s * (1 - sq)}`, opacity: 1 - exit, translate: `0px ${-60 * exit}px` }}>
      {typing && [0, 1, 2].map((i) => <div key={i} style={{ width: 16, height: 16, borderRadius: 8, backgroundColor: E.paper, opacity: 0.4 + 0.6 * Math.max(0, Math.sin(f / 4 - i * 0.9)), translate: `0px ${-6 * Math.max(0, Math.sin(f / 4 - i * 0.9))}px` }} />)}
      {!typing && m.notes.map((n, i) => {
        const k = f >= n.t + FLY ? pop(f, n.t + FLY, 10, 240) : 0;
        return <div key={i} style={{ width: PILL, height: PILL, borderRadius: 14, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 32, fontWeight: 900,
          backgroundColor: q ? E.paper : "rgba(255,255,255,0.22)", color: q ? E.ink : E.paper, scale: String(k), translate: `0px ${(1 - k) * 18}px` }}>{n.name}</div>;
      })}
      {empty && count !== undefined && (
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div style={{ width: 4, height: 50, backgroundColor: E.paper, opacity: Math.sin(f / 5) > 0 ? 1 : 0 }} />
          <Mono c={E.paper} size={26}>your answer…</Mono>
          <svg width={56} height={56} style={{ marginLeft: 8 }}><circle cx={28} cy={28} r={22} fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth={5} />
            <circle cx={28} cy={28} r={22} fill="none" stroke={E.paper} strokeWidth={5} strokeDasharray={`${138 * count} 138`} transform="rotate(-90 28 28)" /></svg>
        </div>
      )}
      {!empty && <div style={{ width: 60, fontSize: 70, fontWeight: 900, lineHeight: 1, textAlign: "center", color: E.paper, scale: String(stamp), rotate: `${(1 - stamp) * -20}deg` }}>{stamp > 0 ? m.punct : ""}</div>}
    </div>
  );
};

/** Sparks: each note flies from its fret dot up into its slot in the bubble, on an arc, with a fading trail. */
const Sparks = ({ m, f, cam, left }: { m: Msg; f: number; cam: ReturnType<typeof camera>; left: number }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
    <defs><filter id="spark" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="6" /></filter></defs>
    {m.notes.map((n, i) => {
      const p = (f - n.t) / FLY;
      if (p < 0 || p > 1.15) return null;
      const a = project(dotX(G, n.fr), stringY(G, n.s), cam, left, NT), b = slot(m, i);
      const c = { x: (a.x + b.x) / 2 + (m.side === "q" ? -90 : 90), y: Math.min(a.y, b.y) - 120 };
      const pt = (u: number) => { const e = ease(Math.min(1, Math.max(0, u))); return { x: (1 - e) ** 2 * a.x + 2 * (1 - e) * e * c.x + e * e * b.x, y: (1 - e) ** 2 * a.y + 2 * (1 - e) * e * c.y + e * e * b.y }; };
      return [0, 1, 2, 3, 4].map((k) => {
        const u = p - k * 0.06, q = pt(u), r = (k === 0 ? 11 : 9 - k * 1.6) * (p > 1 ? Math.max(0, 1 - (p - 1) / 0.15) : 1) * Math.min(1, u / 0.18); // grows as it leaves the dot
        return u > 0 && r > 0 && <g key={`${i}-${k}`}>
          {k === 0 && <circle cx={q.x} cy={q.y} r={r * 2.4} fill={E.accent} opacity={0.55} filter="url(#spark)" />}
          <circle cx={q.x} cy={q.y} r={r} fill={k === 0 ? "#FFE2C8" : E.accent} opacity={1 - k * 0.18} />
        </g>;
      });
    })}
  </svg>
);

/** Reel 52: Fretboard decoded #4. 9:16, 60 fps, 38 s. */
export const Neck4Reel = () => {
  const t = useCurrentFrame() / 2;
  const scene = t >= WHY ? 5 : t >= TURN ? 4 : t >= PRAC ? 3 : t >= RULE ? 2 : t >= ANS ? 1 : 0;
  const start = [0, ANS, RULE, PRAC, TURN, WHY][scene], f = t - start;
  const len = [HOOK, RULE - ANS, PRAC - RULE, TURN - PRAC, WHY - TURN, END - WHY][scene];
  const why = scene === 5, fg = why ? E.ink : E.paper;
  const k = (x: number) => (f >= x ? Math.min(1, pop(f, x, 12, 220)) : 0);
  const cam = camera(t), left = why ? interpolate(f, [0, 24], [540 - BOX_X, 80], { easing: ease, extrapolateRight: "clamp" }) : 540 - BOX_X;
  const top = why ? interpolate(f, [0, 24], [NT, 700], { easing: ease, extrapolateRight: "clamp" }) : NT;

  const Q1: Msg = { side: "q", y: YQ, notes: lick("hook"), punct: "?", t0: -12 }; // already typing on frame 0 (the poster)
  const A1: Msg = { side: "a", y: YA, notes: lick("answer"), punct: ".", t0: at(1.5) - 6 };
  const Q2: Msg = { side: "q", y: YQ, notes: lick("practice", 0, 4), punct: "?", t0: at(0.5) - 6 };
  const A2: Msg = { side: "a", y: YA, notes: lick("practice", 4), punct: ".", t0: at(3.5) - 6 };
  const Q3: Msg = { side: "q", y: YQ, notes: lick("turn"), punct: "?", t0: at(0.5) - 6 };
  const A3: Msg = { side: "a", y: YA, notes: [], punct: ".", t0: at(3.5) };
  const LAND1 = A1.notes[A1.notes.length - 1].t, LAND2 = A2.notes[A2.notes.length - 1].t;

  const dots: FretDot[] = [];
  const pluck: Record<number, number> = {};
  const strike = (s: number, x: number) => { if (f >= x && (pluck[s] === undefined || f - x < pluck[s])) pluck[s] = f - x; };
  const breathe = (i: number) => 0.78 + 0.04 * Math.sin(t / 12 + i);
  const box = (dimOthers = false) => BOX.forEach(([s, fr], i) => {
    if (dimOthers && !isRoot(s, fr)) dots.push({ s, fret: fr, c: "#4A4A50", ink: E.paper, label: noteName(midiAt(s, fr)), scale: breathe(i) * 0.95 });
    else dots.push(isRoot(s, fr) && dimOthers ? hot(s, fr, breathe(i) * 1.15) : paperDot(s, fr, breathe(i)));
  });
  const playing = (ns: Note[]) => {
    ns.forEach(({ t: x, s }) => strike(s, x));
    const now = ns.filter(({ t: x }) => f >= x).pop();
    if (now && f - now.t < 14) dots.push(hot(now.s, now.fr, 1 + 0.3 * Math.exp(-(f - now.t) / 5)));
  };
  /** The root lands: a ring of light ripples out across the neck. */
  const ripple = (s: number, fr: number, x: number) => {
    const p = (f - x) / 26;
    if (p < 0 || p > 1) return null;
    const e = Easing.out(Easing.cubic)(p);
    return <circle cx={dotX(G, fr)} cy={stringY(G, s)} r={30 + 520 * e} fill="none" stroke={E.accent} strokeWidth={10 * (1 - p) + 1} opacity={1 - p} />;
  };
  const boxRect = (o: number) => <rect x={fretX(G, 4) + 4} y={-14} width={fretX(G, 8) - fretX(G, 4) - 4} height={NH + 28} rx={28} fill="rgba(255,74,28,0.07)" stroke={E.accent} strokeWidth={3} opacity={o} />;

  let overlay: ReactNode = null, title: ReactNode = null, chat: ReactNode = null, below: ReactNode = null, hits: number[] = [], flash = 0;
  const big = { fontSize: 120, fontWeight: 900, letterSpacing: -4, lineHeight: 1 } as const;
  const head = (tag: ReactNode, body: ReactNode, key?: string) => (
    <div key={key} style={{ position: "absolute", left: 80, right: 80, top: 290, height: 270, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16, textAlign: "center" }}>
      <Mono c={E.accent} dot={E.accent}>{tag}</Mono>
      {body}
    </div>
  );
  const talk = (ms: Msg[], extra: ReactNode = null) => (
    <>{ms.map((m, i) => <Sparks key={`s${i}`} m={m} f={f} cam={cam} left={left} />)}{extra}{ms.map((m, i) => <Bubble key={`b${i}`} m={m} f={f} />)}</>
  );

  if (scene === 0) {
    box();
    playing(Q1.notes);
    overlay = boxRect(0.8);
    chat = talk([Q1]);
    hits = [Q1.notes[5].t + FLY + 3];
    title = f < ASK - 2 ? (
      <div style={{ position: "absolute", left: 80, right: 80, top: 290, height: 270, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", fontSize: 100, fontWeight: 900, letterSpacing: -4, lineHeight: 1.02 }}>
        <div>My guitar just<br />asked a <span style={{ color: E.accent }}>question.</span></div>
      </div>
    ) : head("Comment YES or NO", <div style={big}><Words f={f} at={ASK - 2} step={4} words={["Finished?", "👇"]} /></div>, "ask");
  } else if (scene === 1) {
    box();
    playing(A1.notes);
    const [rs, rf] = [A1.notes[6].s, A1.notes[6].fr];
    if (f >= LAND1) dots.push(hot(rs, rf, 1.1 + 0.35 * Math.exp(-(f - LAND1) / 6)));
    overlay = <>{boxRect(0.6)}{ripple(rs, rf, LAND1)}</>;
    flash = f >= LAND1 ? 0.2 * Math.exp(-(f - LAND1) / 9) : 0;
    chat = talk([{ ...Q1, t0: -99, notes: Q1.notes.map((n) => ({ ...n, t: -99 })) }, A1]);
    hits = [LAND1];
    title = f < LAND1 ? head("Same notes · new ending", <div style={big}><Words f={f} at={V} step={4} words={["Now", "it", <span key="a" style={{ color: E.accent }}>answers.</span>]} /></div>)
      : head("It ends on A", <div style={big}><Words f={f} at={LAND1} step={4} words={[<span key="d">Answered<span style={{ color: E.accent }}>.</span></span>]} /></div>, "done");
  } else if (scene === 2) {
    // the rule: the A's glow as home; every other note is a question
    box(true);
    const ns = lick("rule");
    ns.forEach(({ t: x, s }) => strike(s, x));
    ns.forEach(({ t: x, s, fr }, i) => { if (f >= x && f - x < 16) dots.push(i === 0 ? hot(s, fr, 1.2 + 0.3 * Math.exp(-(f - x) / 5)) : { s, fret: fr, c: E.paper, ink: E.ink, label: noteName(midiAt(s, fr)), scale: 1.15 }); });
    const tags = BOX.filter(([s, fr]) => !isRoot(s, fr));
    const tagIn = interpolate(f, [ns[1].t - 4, ns[1].t + 8], [0, 1], LINEAR);
    overlay = <>{boxRect(0.5)}{ripple(ns[0].s, ns[0].fr, ns[0].t)}
      {tags.map(([s, fr], i) => <text key={i} x={dotX(G, fr) + 22} y={stringY(G, s) - 20 - 4 * Math.sin(t / 9 + i)} fontFamily={sans} fontWeight={900} fontSize={26} fill={E.accent} opacity={tagIn}>?</text>)}</>;
    const old = interpolate(f, [0, 14], [0, 1], { easing: ease, extrapolateRight: "clamp" });
    chat = old < 1 && <><Bubble m={{ ...Q1, t0: -99, notes: Q1.notes.map((n) => ({ ...n, t: -99 })) }} f={f} exit={old} /><Bubble m={{ ...A1, t0: -99, notes: A1.notes.map((n) => ({ ...n, t: -99 })) }} f={f} exit={old} /></>;
    hits = [ns[0].t, ns[1].t];
    title = (
      <div style={{ position: "absolute", left: 80, right: 80, top: 290, height: 470, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 20, textAlign: "center" }}>
        <Mono c={E.accent} dot={E.accent}>The rule</Mono>
        <div style={{ ...big, fontSize: 112 }}><Words f={f} at={V} step={4} words={["End", "on", <span key="a" style={{ color: E.accent }}>A</span>]} /></div>
        <div style={{ ...big, fontSize: 112 }}><Words f={f} at={V + 14} step={4} words={["=", "full", <span key="s" style={{ color: E.accent }}>stop.</span>]} /></div>
        <div style={{ fontSize: 40, fontWeight: 800, opacity: interpolate(f, [ns[1].t, ns[1].t + 8], [0, 0.85], LINEAR) }}>Anywhere else = a question <span style={{ color: E.accent }}>?</span></div>
      </div>
    );
  } else if (scene === 3) {
    box();
    playing([...Q2.notes, ...A2.notes]);
    const [rs, rf] = [A2.notes[3].s, A2.notes[3].fr];
    overlay = <>{boxRect(0.6)}{ripple(rs, rf, LAND2)}</>;
    flash = f >= LAND2 ? 0.14 * Math.exp(-(f - LAND2) / 9) : 0;
    chat = talk([Q2, A2]);
    hits = [LAND2];
    const ask = f < A2.t0;
    const card = (n: string, head2: string, body: string, live: boolean) => (
      <div style={{ flex: 1, height: 200, borderRadius: 24, padding: "24px 28px", display: "flex", flexDirection: "column", gap: 10, backgroundColor: live ? (n === "2" ? E.accent : E.paper) : "transparent",
        color: live ? (n === "2" ? E.paper : E.ink) : E.paper, border: `3px solid ${live ? "transparent" : "#55555C"}`, scale: String(live ? 1 : 0.94), opacity: live ? 1 : 0.55 }}>
        <Mono c={live && n !== "2" ? E.ink : E.paper} size={22}>{`${n} · ${head2}`}</Mono>
        <div style={{ fontSize: 44, fontWeight: 900, lineHeight: 1.05 }}>{body}</div>
      </div>
    );
    title = (
      <div style={{ position: "absolute", left: 80, right: 80, top: 330, display: "flex", gap: 24, scale: String(k(0)) }}>
        {card("1", "ASK", "End anywhere but A", ask)}
        {card("2", "ANSWER", "Same rhythm, land on A", !ask)}
      </div>
    );
  } else if (scene === 4) {
    box();
    playing(Q3.notes);
    overlay = boxRect(0.7);
    const cd = interpolate(f, [A3.t0 + 6, len - 10], [1, 0], LINEAR);
    chat = <>{talk([Q3])}<Bubble m={{ ...A3 }} f={f} empty count={cd} /></>;
    title = head("Answer it on your guitar", <div style={big}><Words f={f} at={V} step={4} words={["Your", <span key="t" style={{ color: E.accent }}>turn.</span>]} /></div>);
  } else {
    if (f >= CUE[1]) BOX.forEach(([s, fr], i) => dots.push(isRoot(s, fr) ? hot(s, fr, k(CUE[1] + i)) : paperDot(s, fr, k(CUE[1] + i))));
    overlay = f >= CUE[1] && boxRect(interpolate(f, [CUE[1], CUE[1] + 10], [0, 1], LINEAR));
    lick("why").forEach(({ t: x, s }) => strike(s, x));
    title = (
      <div style={{ position: "absolute", left: 80, right: 80, top: 290, height: 270, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 20, opacity: interpolate(f, [10, 16], [0, 1], LINEAR) }}>
        <Mono c={E.accent} dot={E.accent}>Why it works · A is home</Mono>
        <div style={{ fontSize: 112, fontWeight: 900, letterSpacing: -4, lineHeight: 1, textAlign: "center" }}><Words f={f} at={12} step={3} words={["Here’s", <span key="w" style={{ color: E.accent }}>why.</span>]} /></div>
      </div>
    );
    below = <FollowCard f={f} at={CUE[2] + 40} next="Fretboard decoded #5" ink={E.ink} paper={KEY_WHITE} accent={E.accent} top={1128} />; // title, neck, card and caption spaced evenly (about 140 px gaps)
  }

  const cap = { text: script[scene].show, f, len, voice: sec(scene) + (scene === 0 ? HOOK_VOICE : why ? WHY_VOICE : V) };
  const notes = ["comment yes or no 👇", "listen to the ending", "end on A", "90 bpm · 4 bars", "your turn 🎸", "the answer ↓"];
  const S = ({ x, name, volume }: { x: number; name: string; volume: number }) => <Sequence from={Math.max(0, Math.round(x * 2))} durationInFrames={120} layout="none"><Audio src={staticFile(`sfx/${name}.wav`)} volume={volume} /></Sequence>;
  const msgsAt: [number, Msg][] = [[0, Q1], [ANS, A1], [PRAC, Q2], [PRAC, A2], [TURN, Q3]];

  return (
    <AbsoluteFill style={{ color: fg, fontFamily: sans, overflow: "hidden" }}>
      <Ground c={E.ink} frame={t} />
      {why && <WhyGround f={f} frame={t} />}
      {!why && <>
        {/* the key light: one warm beam from the top left onto the box, with dust in it */}
        <AbsoluteFill style={{ background: "radial-gradient(760px 560px at 58% 58%, rgba(255,150,70,0.16), transparent 70%)" }} />
        <div style={{ position: "absolute", left: 60 - cam.turn * 6, top: -300, width: 520, height: 2400, rotate: "-24deg", background: "linear-gradient(90deg, transparent, rgba(255,200,140,0.09) 45%, rgba(255,200,140,0.12) 55%, transparent)", filter: "blur(30px)" }} />
        <Ghost c={E.paper} size={900} style={{ left: 0, right: 0, top: 260 + cam.turn * 3, textAlign: "center", opacity: 0.045, translate: `${-cam.turn * 8}px 0px` }}>{scene === 1 || scene === 2 ? "." : "?"}</Ghost>
        {Array.from({ length: 36 }, (_, i) => {
          const sp = 0.25 + (i % 4) * 0.12, x = ((i * 157) % 1080) + 24 * Math.sin(t / 47 + i) - cam.turn * (2 + (i % 3)), y = (((i * 263) % 1500) + 250 - t * sp + 3000) % 1500 + 250;
          const inBeam = Math.max(0, 1 - Math.abs(x - (380 + (y - 250) * 0.42)) / 260);
          return <div key={i} style={{ position: "absolute", left: x, top: y, width: 2 + (i % 3) * 2, height: 2 + (i % 3) * 2, borderRadius: 4, backgroundColor: "#FFE2C8", opacity: 0.08 + 0.4 * inBeam }} />;
        })}
        {flash > 0 && <AbsoluteFill style={{ background: `radial-gradient(800px 700px at 50% 62%, rgba(255,110,50,${flash}), transparent 70%)` }} />}
      </>}
      <AbsoluteFill style={{ scale: String(why ? 1 : punch(f, hits, 0.016)) }}>
        {title}
        <RealNeck top={top} left={left} height={NH} tilt={cam.tilt} turn={cam.turn} zoom={cam.zoom} origin={`${BOX_X}px ${OY}px`} dots={dots} pluck={pluck} overlay={overlay} numbers={false} />
        {chat}
        {below}
      </AbsoluteFill>
      {!why && <>
        {/* foreground bokeh: out-of-focus specks drifting faster than the neck (parallax) */}
        {[[140, 1500, 90], [930, 560, 120], [1010, 1280, 70], [60, 760, 60]].map(([x, y, r], i) => (
          <div key={i} style={{ position: "absolute", left: x - r - cam.turn * 22 + 30 * Math.sin(t / 60 + i), top: y - r + 20 * Math.cos(t / 70 + i), width: r * 2, height: r * 2, borderRadius: r, background: "radial-gradient(circle, rgba(255,190,130,0.10), transparent 70%)", filter: "blur(6px)" }} />
        ))}
        <AbsoluteFill style={{ background: "radial-gradient(ellipse 75% 65% at 50% 55%, transparent 55%, rgba(0,0,0,0.6))" }} />
      </>}
      {scene === 4 && <CircleWipe f={f} at={len - 12} x={540} y={1060} c={E.accent} dur={12} />}

      <EdHeader tag="FRETBOARD DECODED #4" level="Medium" note={notes[scene]} chapters={["Ask", "Answer", "Rule", "Practice", "Your turn", "Why"]} chapter={scene} progress={(f + 1) / len} dark={!why} />
      <EdCaption dark={!why} {...cap} />

      {/* sound: real guitar over an Am vamp at 90 bpm; a tick as each note lands in its bubble, a pop on each stamp, an impact on each A landing */}
      <Audio src={staticFile("vertical/neck4/seg-song.wav")} volume={(v) => (v / 2 < HOOK_VOICE ? 0.85 : v / 2 >= WHY ? 0.45 : 0.6) * Math.min(1, (END * 2 - v) / 50)} />
      <Sequence from={HOOK_VOICE * 2} layout="none"><Audio src={staticFile("vertical/neck4/vo-1.wav")} volume={0.95} /></Sequence>
      {[ANS, RULE, PRAC, TURN].map((x, i) => <Sequence key={x} from={(x + V) * 2} layout="none"><Audio src={staticFile(`vertical/neck4/vo-${i + 2}.wav`)} volume={0.95} /></Sequence>)}
      <Sequence from={(WHY + WHY_VOICE) * 2} layout="none"><Audio src={staticFile("vertical/neck4/vo-6.wav")} volume={0.95} /></Sequence>
      {msgsAt.flatMap(([base, m], j) => [
        ...m.notes.map((n, i) => <S key={`t${j}-${i}`} x={base + n.t + FLY} name="tick" volume={0.07} />),
        <S key={`p${j}`} x={base + m.notes[m.notes.length - 1].t + FLY + 3} name="pop" volume={0.26} />,
      ])}
      <S x={ANS + LAND1} name="impact" volume={0.3} />
      <S x={PRAC + LAND2} name="impact" volume={0.22} />
      <S x={RULE + at(1)} name="impact" volume={0.2} />
      {[ANS, RULE, PRAC, TURN].map((x) => <S key={x} x={x - 8} name="whoosh" volume={0.2} />)}
      <S x={WHY - 30} name="riser" volume={0.18} />
      <S x={WHY + CUE[2] + 40 + 24} name="pop" volume={0.3} />
    </AbsoluteFill>
  );
};

/** Cover, inside the 3:4 crop (y 240–1680). */
export const Neck4Cover = () => {
  const Q: Msg = { side: "q", y: 760, notes: lick("hook").map((n) => ({ ...n, t: -99 })), punct: "?", t0: -99 };
  const A: Msg = { side: "a", y: 876, notes: lick("answer").map((n) => ({ ...n, t: -99 })), punct: ".", t0: -99 };
  const dots = BOX.map(([s, fr]) => (isRoot(s, fr) ? hot(s, fr) : paperDot(s, fr)));
  return (
    <AbsoluteFill style={{ color: E.paper, fontFamily: sans }}>
      <Ground c={E.ink} frame={3} />
      <AbsoluteFill style={{ background: "radial-gradient(800px 620px at 55% 64%, rgba(255,150,70,0.16), transparent 70%)" }} />
      <div style={{ position: "absolute", left: 80, right: 80, top: 300, display: "flex", flexDirection: "column", alignItems: "center", gap: 36 }}>
        <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
          <div style={{ padding: "12px 28px", borderRadius: 999, fontSize: 34, fontWeight: 900, color: E.ink, backgroundColor: E.paper }}>FRETBOARD DECODED #4</div>
          <div style={{ padding: "10px 24px", borderRadius: 999, border: `3px solid ${E.paper}` }}><Mono c={E.paper} dot={E.good} size={30}>Medium</Mono></div>
        </div>
        <div style={{ fontSize: 100, fontWeight: 900, letterSpacing: -4, lineHeight: 0.98, textAlign: "center" }}>My guitar just<br />asked a <span style={{ color: E.accent }}>question.</span></div>
      </div>
      <Bubble m={Q} f={50} />
      <Bubble m={A} f={50} />
      <RealNeck top={1060} height={300} tilt={16} dots={dots} numbers={false} />
      <div style={{ position: "absolute", left: 80, right: 80, top: 1480, display: "flex", justifyContent: "center" }}><Mono c={E.paper} dot={E.accent} size={32}>Improvise like a conversation</Mono></div>
    </AbsoluteFill>
  );
};
