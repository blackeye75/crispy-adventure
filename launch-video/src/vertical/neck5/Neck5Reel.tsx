import { Audio } from "@remotion/media";
import type { ReactNode } from "react";
import { AbsoluteFill, Easing, interpolate, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import { LINEAR, sans } from "../../theme";
import { pop, punch, Words } from "../aurora";
import { CircleWipe, FollowCard, Ghost, Ground, Mono } from "../motion";
import { E, EdCaption, EdHeader, KEY_WHITE, WhyGround } from "../editorial";
import { BASS_GAUGE, BASS_TUNING, dotX, RealNeck, stringY, TUNING, type FretDot } from "../fretboard";
import { noteName } from "../neck1/Neck1Reel";
import arrangement from "./arrangement.json";
import script from "./script.json";
import timing from "./timing.json";

// Reel 53, Fretboard decoded #5: the bass. Rendered at 60 fps; all timing is in 30 fps units (t = frame / 2).
// Facts (docs/BASS.md): bass standard tuning E1 A1 D2 G2 is the guitar's lowest four strings one octave lower, and every
// pair of bass strings is a fourth (5 frets) apart; on guitar the G to B pair is a major third (4 frets). The root-fifth
// shape (one string up, two frets up) therefore fits on every bass string pair. Real CC0 bass samples (public/bass).

const B = 20; // 90 bpm: a beat is 20 units (40 frames at 60 fps)
const at = (beat: number) => beat * B;
const sec = (i: number) => Math.ceil(timing[i].seconds * 30);
const on = (i: number, part: number) => Math.round(timing[i].onsets[part] * 30);
const ease = Easing.inOut(Easing.cubic);
const GAUGE6 = [1.7, 2.2, 2.9, 3.6, 4.5, 5.4];

const HOOK = 9 * B, SAME = HOOK, TWIST = SAME + 9 * B, SHAPE = TWIST + 10 * B, TURN = SHAPE + 11 * B, WHY = TURN + 6 * B, END = WHY + 15 * B;
export const NECK5_FRAMES = END * 2;
const HOOK_VOICE = 6, ASK = HOOK_VOICE + on(0, 1), V = 3, WHY_VOICE = 8;
const CUE = timing[5].onsets.map((s) => WHY_VOICE + Math.round(s * 30));
const SNAP = at(1.25); // the two thin strings snap

// stage grid: one neck centred at y 950 (hook, shape, turn); two necks 650–880 and 990–1220 with labels above each
const BIG = 300, SMALL = 230, MAIN_TOP = 950 - BIG / 2, G_TOP = 650, B_TOP = 990, OX = 64; // zoom about the nut, so the open-string dots stay inside the gutter
const geo = (height: number, to: number) => ({ from: 0, to, width: 920, height });
const bassName = (s: number, fr: number) => noteName(BASS_TUNING[Math.round(s) - 1] + fr);
const guitarName = (s: number, fr: number) => noteName(TUNING[s - 1] + fr);
const bassString = (m: number) => BASS_TUNING.findIndex((u) => m - u >= 0 && m - u <= 4) + 1;
type Part = keyof typeof arrangement.parts;
const groove = (p: Part) => arrangement.parts[p].notes.map(([b, m]) => ({ t: at(b), s: bassString(m), fr: m - BASS_TUNING[bassString(m) - 1], m }));

const paper = (s: number, fret: number, label: ReactNode, k = 1): FretDot => ({ s, fret, c: E.paper, ink: E.ink, label, scale: k });
const hot = (s: number, fret: number, label: ReactNode, k = 1): FretDot => ({ s, fret, c: E.accent, ink: E.paper, label, scale: k, ring: true });

/** A label row above a neck: the instrument, then the fret count from each string to the next, popping in one by one. */
const Steps = ({ top, name, steps, times, f, odd }: { top: number; name: string; steps: number[]; times: number[]; f: number; odd?: number }) => (
  <div style={{ position: "absolute", left: 80, right: 80, top, height: 44, display: "flex", alignItems: "center", gap: 12 }}>
    <Mono c={E.paper} size={22} style={{ opacity: 0.7, width: 330 }}>{name}</Mono>
    {steps.map((n, i) => {
      const k = f >= times[i] ? pop(f, times[i], 10, 260) : 0, bad = i === odd, d = f - times[i];
      return k > 0 && (
        <div key={i} style={{ width: 52, height: 44, borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28, fontWeight: 900,
          backgroundColor: bad ? E.accent : E.paper, color: bad ? E.paper : E.ink, scale: String(k), rotate: bad && d < 20 ? `${8 * Math.exp(-d / 6) * Math.sin(d * 1.6)}deg` : "0deg",
          boxShadow: bad ? "0 0 30px rgba(255,74,28,0.7)" : "none" }}>{n}</div>
      );
    })}
  </div>
);

/** Reel 53: Fretboard decoded #5. 9:16, 60 fps, 40 s. */
export const Neck5Reel = () => {
  const t = useCurrentFrame() / 2;
  const scene = t >= WHY ? 5 : t >= TURN ? 4 : t >= SHAPE ? 3 : t >= TWIST ? 2 : t >= SAME ? 1 : 0;
  const start = [0, SAME, TWIST, SHAPE, TURN, WHY][scene], f = t - start;
  const len = [HOOK, TWIST - SAME, SHAPE - TWIST, TURN - SHAPE, WHY - TURN, END - WHY][scene];
  const why = scene === 5, fg = why ? E.ink : E.paper;

  // camera: gentle turn and tilt sway always, a new angle per scene, eased
  const turn = interpolate(t, [0, SNAP + 20, SAME, SAME + 24, TWIST, SHAPE, SHAPE + 24, TURN, WHY], [-5, 3, 3, -2, 2, 2, -4, 4, 0], { easing: ease, extrapolateRight: "clamp" }) + 0.7 * Math.sin(t / 23);
  const tilt = interpolate(t, [0, SNAP + 20, SAME + 24, SHAPE + 24, TURN + 20], [20, 14, 10, 16, 12], { easing: ease, extrapolateRight: "clamp" }) + 0.5 * Math.sin(t / 31 + 1);

  // the main neck: a guitar that loses two strings and becomes a bass (hook), then the bass through every scene
  const mo = scene === 0 ? (f < SNAP + 4 ? 0 : spring({ frame: f - SNAP - 4, fps: 30, config: { damping: 11, stiffness: 120 } })) : 1;
  const toM = 12 - 3 * Math.min(1, mo); // the frets spread wider as the neck turns into a bass
  const split = scene === 1 ? ease(Math.min(1, f / 22)) : scene === 2 ? 1 : scene === 3 ? 1 - ease(Math.min(1, f / 22)) : 0;
  const nh = BIG + (SMALL - BIG) * split, ntop = MAIN_TOP + (B_TOP - MAIN_TOP) * split;
  const zoomIn = scene === 0 ? 1 + 0.1 * ease(Math.min(1, Math.max(0, f - SNAP - 30) / 60)) : scene === 3 ? 1 + 0.22 * ease(Math.min(1, Math.max(0, f - 10) / 26)) : scene === 4 ? 1.22 - 0.1 * ease(Math.min(1, f / 20)) : 1;
  const G6 = geo(nh, toM), G4 = geo(nh, toM);
  const ys = [1, 2, 3, 4].map((s) => stringY(G6, s + 2) + (stringY(G4, s, 4) - stringY(G6, s + 2)) * mo);
  const gauge4 = GAUGE6.slice(2).map((w, i) => w + (BASS_GAUGE[i] - w) * Math.min(1.1, mo));
  const guitarPhase = scene === 0 && f < SNAP;

  // the groove: every bass note vibrates its string (on the hook's guitar, the same string two lower)
  const pluck: Record<number, number> = {};
  const strike = (s: number, x: number) => { if (f >= x && (pluck[s] === undefined || f - x < pluck[s])) pluck[s] = f - x; };
  const part = (["hook", "same", "twist", "shape", "turn", "why"] as Part[])[scene];
  const notes = groove(part);
  notes.forEach(({ t: x, s }) => strike(guitarPhase ? s + 2 : s, x));
  const sounding = notes.filter(({ t: x }) => f >= x).pop();
  if (guitarPhase) { strike(1, SNAP - 10); strike(2, SNAP - 8); } // anticipation: the thin strings tremble before they go

  const dots: FretDot[] = [];
  const gdots: FretDot[] = [];
  const gpluck: Record<number, number> = {};
  let overlay: ReactNode = null, goverlay: ReactNode = null, title: ReactNode = null, extra: ReactNode = null, hits: number[] = [], flash = 0, shake = 0;
  const big = { fontSize: 120, fontWeight: 900, letterSpacing: -4, lineHeight: 1 } as const;
  const head = (tag: ReactNode, body: ReactNode, key?: string) => (
    <div key={key} style={{ position: "absolute", left: 80, right: 80, top: 290, height: 270, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16, textAlign: "center" }}>
      <Mono c={E.accent} dot={E.accent}>{tag}</Mono>
      {body}
    </div>
  );
  const openTags = (from: number) => [4, 3, 2, 1].forEach((s, i) => { const k = f >= from + i * 3 ? pop(f, from + i * 3, 10, 240) : 0; if (k > 0) dots.push(paper(s, 0, bassName(s, 0), k)); });

  if (scene === 0) {
    const L = SNAP + 16; // the neck has landed as a bass
    if (guitarPhase) {
      // the two thin strings glow: they are the ones that go
      overlay = [1, 2].map((s) => <rect key={s} x={0} y={stringY(G6, s) - 7} width={920} height={14} rx={7} fill={E.accent} opacity={0.28 + 0.14 * Math.sin(t / 3 + s)} />);
    } else {
      overlay = [1, 2].map((s) => {
        const ts = SNAP + (s - 1) * 4, y0 = stringY(geo(BIG, 12), s), w = GAUGE6[s - 1];
        if (f < ts) return <path key={s} d={`M -18 ${y0} L 920 ${y0}`} stroke="#B9BDC4" strokeWidth={w} />;
        const p = Math.min(1, (f - ts) / 16), e = Easing.in(Easing.quad)(p), lift = 760 * e;
        // the string whips away: the ends go first, the middle lags behind and curls (follow-through)
        return <path key={s} d={`M -18 ${y0 - lift} Q 460 ${y0 - lift * 0.45 + 140 * Math.sin(p * Math.PI)} 920 ${y0 - lift * 1.3}`} stroke="#E6E8EC" strokeWidth={w} fill="none" opacity={1 - p * p} />;
      });
      openTags(L);
    }
    hits = [L];
    flash = f >= L ? 0.16 * Math.exp(-(f - L) / 9) : 0;
    title = f < ASK - 2 ? (
      <div style={{ position: "absolute", left: 80, right: 80, top: 290, height: 270, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", fontSize: 96, fontWeight: 900, letterSpacing: -4, lineHeight: 1.02 }}>
        <div>A bass is a guitar<br />with <span style={{ color: E.accent }}>2 strings</span> missing.</div>
      </div>
    ) : head("Comment before the answer", (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 24 }}>
        <div style={big}><Words f={f} at={ASK - 2} step={4} words={["True", "or", <span key="f" style={{ color: E.accent }}>false?</span>, "👇"]} /></div>
      </div>
    ), "ask");
  } else if (scene === 1) {
    openTags(-99);
    const GA = at(2.5), BA = at(4);
    if (f >= GA) gdots.push(hot(6, 5, "A", 1 + 0.3 * Math.exp(-(f - GA) / 5)));
    if (f >= GA) gpluck[6] = f - GA;
    if (f >= BA) dots.push(hot(4, 5, "A", 1 + 0.3 * Math.exp(-(f - BA) / 5)));
    hits = [BA];
    flash = f >= BA ? 0.14 * Math.exp(-(f - BA) / 9) : 0;
    // the octave arc from the guitar's A down to the bass's A, drawn in screen space
    const c = Math.cos((tilt * Math.PI) / 180);
    const ga = { x: 80 + dotX(geo(SMALL, 12), 5), y: G_TOP + SMALL / 2 + (stringY(geo(SMALL, 12), 6) - SMALL / 2) * c };
    const ba = { x: 80 + dotX(geo(SMALL, 9), 5), y: B_TOP + SMALL / 2 + (stringY(geo(SMALL, 9), 4, 4) - SMALL / 2) * c };
    const p = interpolate(f, [BA, BA + 12], [0, 1], { easing: ease, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    const cx = Math.max(ga.x, ba.x) + 150, cy = (ga.y + ba.y) / 2;
    extra = p > 0 && (
      <>
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <path d={`M ${ga.x} ${ga.y} Q ${cx} ${cy} ${ba.x} ${ba.y}`} fill="none" stroke={E.accent} strokeWidth={5} pathLength={1} style={{ strokeDasharray: `${p} 1` }} />
        </svg>
        <div style={{ position: "absolute", left: cx - 40, top: cy - 26, padding: "8px 20px", borderRadius: 999, backgroundColor: E.accent, color: E.paper, fontSize: 28, fontWeight: 900, scale: String(f >= BA + 10 ? pop(f, BA + 10, 10, 240) : 0) }}>1 octave lower</div>
      </>
    );
    title = head("Same names · same frets", <div style={big}><Words f={f} at={V} step={4} words={[<span key="t">True<span style={{ color: E.accent }}>.</span></span>]} /></div>);
  } else if (scene === 2) {
    openTags(-99);
    // bass: fret 5 on each string is the next open string (always 5); guitar: the same, but G to B is 4
    const BT = [1, 2, 3].map((b) => at(b) + 4), GT = [0, 1, 2, 3, 4].map((j) => at(5.3 + j * 0.65));
    const ODD = GT[3];
    [4, 3, 2].forEach((s, j) => {
      if (f < BT[j]) return;
      const live = f - BT[j] < 20, k = live ? 1 + 0.25 * Math.exp(-(f - BT[j]) / 5) : 0.85, nm = bassName(s, 5);
      dots.push(live ? hot(s, 5, nm, k) : paper(s, 5, nm, k), live ? hot(s - 1, 0, nm, k) : paper(s - 1, 0, nm, k));
    });
    [6, 5, 4, 3, 2].forEach((s, j) => {
      if (f < GT[j]) return;
      const fr = s === 3 ? 4 : 5, live = f - GT[j] < 20, k = live ? 1 + 0.25 * Math.exp(-(f - GT[j]) / 5) : 0.85, nm = guitarName(s, fr);
      gdots.push(live || s === 3 ? hot(s, fr, nm, k) : paper(s, fr, nm, k), live || s === 3 ? hot(s - 1, 0, nm, k) : paper(s - 1, 0, nm, k));
      gpluck[s] = f - GT[j];
    });
    const d = f - ODD;
    shake = d >= 0 && d < 16 ? 7 * Math.exp(-d / 4) * Math.sin(d * 2.7) : 0;
    goverlay = d >= 0 && <rect x={-18} y={stringY(geo(SMALL, 12), 3) - 12} width={938} height={stringY(geo(SMALL, 12), 2) - stringY(geo(SMALL, 12), 3) + 24} rx={12} fill={E.accent} opacity={0.18 + 0.3 * Math.exp(-d / 6)} />;
    hits = [ODD];
    extra = (
      <>
        <Steps top={G_TOP - 60} name="GUITAR · 6 STRINGS" steps={[5, 5, 5, 4, 5]} times={GT} f={f} odd={3} />
        <Steps top={B_TOP - 60} name="BASS · 4 STRINGS" steps={[5, 5, 5]} times={BT} f={f} />
      </>
    );
    title = f < GT[0] ? head("Frets from one string to the next", <div style={big}><Words f={f} at={V} step={4} words={["Always", <span key="5" style={{ color: E.accent }}>5.</span>]} /></div>)
      : head("Guitar: the B string is the odd one", <div style={big}><Words f={f} at={GT[0]} step={4} words={["Except", <span key="o" style={{ color: E.accent }}>once.</span>]} /></div>, "odd");
  } else if (scene === 3 || scene === 4) {
    // root and fifth: one string up, two frets up; the shape glides from E to A to D (with a pull back first, and overshoot)
    const roots = scene === 3 ? [[0, 4], [at(4), 3], [at(8), 2]] : [[0, 4]];
    const glide = (x: number) => roots.slice(1).reduce((s, [b, to], i) => s + (to - roots[i][1]) * Easing.inOut(Easing.back(1.4))(Math.min(1, Math.max(0, (x - (b - 12)) / 12))), roots[0][1]);
    const rs = glide(f), fs = rs - 1, root = bassName(Math.round(rs), 0), fifth = bassName(Math.round(fs), 2);
    const lastRoot = notes.filter((n) => f >= n.t && n.fr === 0).pop(), lastFifth = notes.filter((n) => f >= n.t && n.fr === 2).pop();
    const kick = (n?: { t: number }) => (n && f - n.t < 12 ? 0.3 * Math.exp(-(f - n.t) / 4) : 0);
    const shapeIn = scene === 3 ? pop(f, 6, 12, 200) : 1;
    if (scene === 4) [3, 2].forEach((s) => dots.push(paper(s, 0, bassName(s, 0), 0.7), paper(s - 1, 2, bassName(s - 1, 2), 0.7)));
    dots.push(hot(rs, 0, root, shapeIn * (1.05 + kick(lastRoot))), paper(fs, 2, fifth, shapeIn * (1 + kick(lastFifth))));
    const g = geo(nh, toM), y1 = stringY(g, rs, 4), y2 = stringY(g, fs, 4), x1 = dotX(g, 0), x2 = dotX(g, 2);
    overlay = (
      <g opacity={shapeIn}>
        <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={E.accent} strokeWidth={70} strokeLinecap="round" opacity={0.22} />
        <text x={x1} y={y1 + 60} textAnchor="middle" fontFamily={sans} fontWeight={900} fontSize={22} fill={E.accent}>ROOT</text>
        <text x={x2} y={y2 - 44} textAnchor="middle" fontFamily={sans} fontWeight={900} fontSize={22} fill={E.paper}>5TH</text>
      </g>
    );
    if (scene === 3) hits = [at(4), at(8)];
    title = scene === 3 ? head("Root + fifth · 1 string up, 2 frets up", <div style={{ ...big, fontSize: 104 }}><Words f={f} at={V} step={4} words={["One", "shape.", <span key="e" style={{ color: E.accent }}>Every</span>, <span key="s" style={{ color: E.accent }}>string.</span>]} /></div>)
      : (
        <div style={{ position: "absolute", left: 80, right: 80, top: 300, height: 250, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 20, scale: String(pop(f, 2, 12, 220)) }}>
          <Mono c={E.accent} dot={E.accent}>Your turn · on bass</Mono>
          <div style={{ fontSize: 84, fontWeight: 900, letterSpacing: -3, lineHeight: 1, textAlign: "center" }}>Root + fifth on<br /><span style={{ color: E.accent }}>E, A and D</span></div>
          <Mono c={E.paper} size={26} style={{ opacity: 0.8 }}>70 bpm · 4 times each</Mono>
        </div>
      );
    if (scene === 4) extra = <div style={{ position: "absolute", right: 80, top: 600, padding: "12px 26px", borderRadius: 999, backgroundColor: E.paper, color: E.ink, fontSize: 30, fontWeight: 900, rotate: "6deg", scale: String(pop(f, 10, 10, 260)), boxShadow: "0 10px 30px rgba(0,0,0,0.4)" }}>Save this 🔖</div>;
  } else {
    // why: the two ladders of strings, side by side in one glance
    const row = (top: number, name: string, ns: string[], steps: number[], when: number) => {
      const s = pop(f, when, 14, 200);
      return f >= when && (
        <div key={name} style={{ position: "absolute", left: 80, right: 80, top, opacity: Math.min(1, s * 1.5), translate: `${(1 - s) * -60}px 0px` }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 16, marginBottom: 16 }}>
            <span style={{ fontSize: 56, fontWeight: 900, letterSpacing: -2 }}>{name}<span style={{ color: E.accent }}>.</span></span>
            <Mono c={E.ink} size={20} style={{ opacity: 0.6 }}>{`frets from string to string`}</Mono>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            {ns.map((n, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <div style={{ width: 84, height: 84, borderRadius: 42, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 40, fontWeight: 900, backgroundColor: E.ink, color: E.paper, scale: String(pop(f, when + i * 3, 10, 240)) }}>{n}</div>
                {i < steps.length && <div style={{ width: 60, height: 52, borderRadius: 14, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 30, fontWeight: 900,
                  border: `3px solid ${steps[i] === 4 ? E.accent : E.ink}`, backgroundColor: steps[i] === 4 ? E.accent : "transparent", color: steps[i] === 4 ? E.paper : E.ink, scale: String(pop(f, when + i * 3 + 2, 10, 240)) }}>{steps[i]}</div>}
              </div>
            ))}
          </div>
        </div>
      );
    };
    extra = (
      <>
        {row(628, "Bass", ["E", "A", "D", "G"], [5, 5, 5], CUE[1] - 4)}
        {row(858, "Guitar", ["E", "A", "D", "G", "B", "E"], [5, 5, 5, 4, 5], CUE[2] - 4)}
        <FollowCard f={f} at={CUE[2] + 40} next="Fretboard decoded #6" ink={E.ink} paper={KEY_WHITE} accent={E.accent} top={1128} />
      </>
    );
    title = (
      <div style={{ position: "absolute", left: 80, right: 80, top: 290, height: 270, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 20, opacity: interpolate(f, [10, 16], [0, 1], LINEAR) }}>
        <Mono c={E.accent} dot={E.accent}>Why it works · all fourths</Mono>
        <div style={{ fontSize: 112, fontWeight: 900, letterSpacing: -4, lineHeight: 1, textAlign: "center" }}><Words f={f} at={12} step={3} words={["Here’s", <span key="w" style={{ color: E.accent }}>why.</span>]} /></div>
      </div>
    );
  }
  if (sounding && !why && scene !== 3 && scene !== 4 && f - sounding.t < 6 && scene !== 0) hits.push(sounding.t);

  // the guitar neck above the bass (same and twist): it falls in from above out of focus and racks into focus; it leaves up
  const gIn = scene === 1 ? ease(Math.min(1, f / 22)) : scene === 2 ? 1 : scene === 3 ? 1 - ease(Math.min(1, f / 18)) : 0;
  const cap = { text: script[scene].show, f, len, voice: sec(scene) + (scene === 0 ? HOOK_VOICE : why ? WHY_VOICE : V) };
  const noteFor = ["true or false? 👇", "same notes", "count the frets", "one shape", "your turn 🎸", "the answer ↓"];
  const S = ({ x, name, volume }: { x: number; name: string; volume: number }) => <Sequence from={Math.max(0, Math.round(x * 2))} durationInFrames={120} layout="none"><Audio src={staticFile(`sfx/${name}.wav`)} volume={volume} /></Sequence>;
  const N = ({ x, src, volume }: { x: number; src: string; volume: number }) => <Sequence from={Math.round(x * 2)} durationInFrames={150} layout="none"><Audio src={staticFile(src)} volume={volume} /></Sequence>;
  const beamX = 540 + turn * 10;

  return (
    <AbsoluteFill style={{ color: fg, fontFamily: sans, overflow: "hidden" }}>
      <Ground c={E.ink} frame={t} />
      {why && <WhyGround f={f} frame={t} />}
      {!why && <>
        {/* one key light from above onto the neck, with dust in the beam */}
        <AbsoluteFill style={{ background: "radial-gradient(820px 600px at 50% 60%, rgba(255,150,70,0.16), transparent 70%)" }} />
        <div style={{ position: "absolute", left: beamX - 300, top: -200, width: 600, height: 1500, background: "linear-gradient(90deg, transparent, rgba(255,200,140,0.08) 40%, rgba(255,200,140,0.11) 60%, transparent)", filter: "blur(30px)", clipPath: "polygon(38% 0, 62% 0, 100% 100%, 0 100%)" }} />
        <Ghost c={E.paper} size={900} style={{ left: 0, right: 0, top: 240 + turn * 3, textAlign: "center", opacity: 0.04, translate: `${-turn * 8}px 0px` }}>{scene === 2 ? "5" : scene === 0 ? "?" : "4"}</Ghost>
        {Array.from({ length: 36 }, (_, i) => {
          const sp = 0.25 + (i % 4) * 0.12, x = ((i * 157) % 1080) + 24 * Math.sin(t / 47 + i) - turn * (2 + (i % 3)), y = (((i * 263) % 1500) + 250 - t * sp + 3000) % 1500 + 250;
          const inBeam = Math.max(0, 1 - Math.abs(x - beamX) / (180 + (y - 200) * 0.25));
          return <div key={i} style={{ position: "absolute", left: x, top: y, width: 2 + (i % 3) * 2, height: 2 + (i % 3) * 2, borderRadius: 4, backgroundColor: "#FFE2C8", opacity: 0.07 + 0.4 * inBeam }} />;
        })}
        {flash > 0 && <AbsoluteFill style={{ background: `radial-gradient(800px 700px at 50% 62%, rgba(255,110,50,${flash}), transparent 70%)` }} />}
      </>}
      <AbsoluteFill style={{ scale: String(why ? 1 : punch(f, hits, 0.016)) }}>
        {title}
        {gIn > 0 && (
          <div style={{ position: "absolute", inset: 0, opacity: gIn, translate: `${shake}px ${(1 - gIn) * -140}px`, filter: `blur(${(1 - gIn) * 14}px)` }}>
            {scene !== 2 && <Mono c={E.paper} size={22} style={{ position: "absolute", left: 80, top: G_TOP - 46, opacity: 0.7 }}>GUITAR · 6 STRINGS</Mono>}
            <RealNeck top={G_TOP} height={SMALL} tilt={tilt} turn={turn} dots={gdots} pluck={gpluck} overlay={goverlay} numbers={false} />
          </div>
        )}
        {!why && (
          <>
            {split > 0.5 && scene !== 2 && <Mono c={E.paper} size={22} style={{ position: "absolute", left: 80, top: B_TOP - 46, opacity: 0.7 * (split - 0.5) * 2 }}>BASS · 4 STRINGS · AN OCTAVE LOWER</Mono>}
            <RealNeck top={ntop} height={nh} tilt={tilt} turn={turn} zoom={zoomIn} origin={`${OX}px ${nh / 2}px`} to={guitarPhase ? 12 : toM}
              gauge={guitarPhase ? GAUGE6 : gauge4} ys={guitarPhase ? undefined : ys} dots={dots} pluck={pluck} overlay={overlay} numbers={false} />
          </>
        )}
        {extra}
      </AbsoluteFill>
      {!why && <>
        {/* foreground bokeh drifting faster than the neck (parallax), and the vignette */}
        {[[140, 1500, 90], [930, 560, 120], [1010, 1280, 70], [60, 760, 60]].map(([x, y, r], i) => (
          <div key={i} style={{ position: "absolute", left: x - r - turn * 22 + 30 * Math.sin(t / 60 + i), top: y - r + 20 * Math.cos(t / 70 + i), width: r * 2, height: r * 2, borderRadius: r, background: "radial-gradient(circle, rgba(255,190,130,0.10), transparent 70%)", filter: "blur(6px)" }} />
        ))}
        <AbsoluteFill style={{ background: "radial-gradient(ellipse 75% 65% at 50% 55%, transparent 55%, rgba(0,0,0,0.6))" }} />
      </>}
      {scene === 4 && <CircleWipe f={f} at={len - 12} x={540} y={950} c={E.accent} dur={12} />}

      <EdHeader tag="FRETBOARD DECODED #5" note={noteFor[scene]} chapters={["Hook", "Same", "Twist", "Shape", "Your turn", "Why"]} chapter={scene} progress={(f + 1) / len} dark={!why} />
      <EdCaption dark={!why} {...cap} />

      {/* sound: a real bass groove at 90 bpm (drums, soft pad); string snaps, a sub landing, the guitar's A, ticks per count */}
      <Audio src={staticFile("vertical/neck5/seg-song.wav")} volume={(v) => (v / 2 < HOOK_VOICE ? 0.9 : v / 2 >= WHY ? 0.42 : 0.58) * Math.min(1, (END * 2 - v) / 50)} />
      <Sequence from={HOOK_VOICE * 2} layout="none"><Audio src={staticFile("vertical/neck5/vo-1.wav")} volume={0.95} /></Sequence>
      {[SAME, TWIST, SHAPE, TURN].map((x, i) => <Sequence key={x} from={(x + V) * 2} layout="none"><Audio src={staticFile(`vertical/neck5/vo-${i + 2}.wav`)} volume={0.95} /></Sequence>)}
      <Sequence from={(WHY + WHY_VOICE) * 2} layout="none"><Audio src={staticFile("vertical/neck5/vo-6.wav")} volume={0.95} /></Sequence>
      <S x={SNAP} name="click" volume={0.4} />
      <S x={SNAP} name="swish" volume={0.28} />
      <S x={SNAP + 4} name="click" volume={0.34} />
      <S x={SNAP + 16} name="sub" volume={0.45} />
      {[0, 1, 2, 3].map((i) => <S key={i} x={SNAP + 16 + i * 3} name="tick" volume={0.08} />)}
      <S x={ASK - 2} name="pop" volume={0.3} />
      {[SAME, TWIST, SHAPE, TURN].map((x) => <S key={x} x={x - 8} name="whoosh" volume={0.2} />)}
      <N x={SAME + at(2.5)} src="guitar/45.wav" volume={0.5} />
      <S x={SAME + at(4) + 10} name="pop" volume={0.24} />
      {[1, 2, 3].map((b) => <S key={b} x={TWIST + at(b) + 4} name="tick" volume={0.1} />)}
      {[0, 1, 2, 3, 4].map((j) => <N key={j} x={TWIST + at(5.3 + j * 0.65)} src={`guitar/${TUNING[5 - j] + (j === 3 ? 4 : 5)}.wav`} volume={0.32} />)}
      <S x={TWIST + at(5.3 + 3 * 0.65)} name="glitch" volume={0.3} />
      {[at(4), at(8)].map((b) => <S key={b} x={SHAPE + b - 12} name="swish" volume={0.16} />)}
      <S x={WHY - 30} name="riser" volume={0.18} />
      <S x={WHY + CUE[2] + 40 + 24} name="pop" volume={0.3} />
    </AbsoluteFill>
  );
};

/** Cover, inside the 3:4 crop (y 240–1680). */
export const Neck5Cover = () => (
  <AbsoluteFill style={{ color: E.paper, fontFamily: sans }}>
    <Ground c={E.ink} frame={3} />
    <AbsoluteFill style={{ background: "radial-gradient(800px 620px at 50% 62%, rgba(255,150,70,0.16), transparent 70%)" }} />
    <div style={{ position: "absolute", left: 80, right: 80, top: 300, display: "flex", flexDirection: "column", alignItems: "center", gap: 36 }}>
      <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
        <div style={{ padding: "12px 28px", borderRadius: 999, fontSize: 34, fontWeight: 900, color: E.ink, backgroundColor: E.paper }}>FRETBOARD DECODED #5</div>
        <div style={{ padding: "10px 24px", borderRadius: 999, border: `3px solid ${E.paper}` }}><Mono c={E.paper} dot={E.good} size={30}>Easy</Mono></div>
      </div>
      <div style={{ fontSize: 100, fontWeight: 900, letterSpacing: -4, lineHeight: 0.98, textAlign: "center" }}>Bass vs guitar:<br />the <span style={{ color: E.accent }}>one</span> difference</div>
    </div>
    <RealNeck top={900} height={300} tilt={16} to={9} gauge={BASS_GAUGE} numbers={false} dots={[4, 3, 2, 1].map((s) => paper(s, 0, bassName(s, 0)))} />
    <div style={{ position: "absolute", left: 80, right: 80, top: 1450, display: "flex", justifyContent: "center" }}><Mono c={E.paper} dot={E.accent} size={32}>5 · 5 · 5 vs 5 · 5 · 5 · 4 · 5</Mono></div>
  </AbsoluteFill>
);
