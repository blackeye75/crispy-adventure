import { Audio } from "@remotion/media";
import type { ReactNode } from "react";
import { AbsoluteFill, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { LINEAR, sans } from "../../theme";
import { pop, punch, Words } from "../aurora";
import { CircleWipe, FollowCard, Ghost, Ground, Mono } from "../motion";
import { E, EdCaption, EdHeader, KEY_WHITE, WhyGround } from "../editorial";
import { dotX, midiAt, RealNeck, stringY, type FretDot } from "../fretboard";
import { hot, noteName } from "../neck1/Neck1Reel";
import script from "./script.json";
import timing from "./timing.json";

// Reel 56, Fretboard decoded #6: tune by the 5th fret. Fret 5 on a string is the same note as the next open string,
// because standard tuning (E A D G B E) is a fourth (5 frets) from string to string, except G to B, a major third
// (4 frets): there you use fret 4. Tune the low E to a reference once. Two notes slightly out of tune "wobble" (beat)
// at the difference of their frequencies; the wobble stops when they match. The sound is real guitar samples
// (scripts/make-tuning-pairs.py). Rendered at 60 fps; timing is in 30 fps units (t = frame / 2).
// OWNER REVIEW: which way to turn the peg is not stated.

const sec = (i: number) => Math.ceil(timing[i].seconds * 30);
const on = (i: number, part: number) => Math.round(timing[i].onsets[part] * 30);
const ease = Easing.inOut(Easing.cubic);

const HOOK = 0, ANS = 176, LADDER = 390, TWIST = 570, PRACTICE = 816, WHY = 940, END = 1192;
export const NECK6_FRAMES = END * 2;
const STARTS = [HOOK, ANS, LADDER, TWIST, PRACTICE, WHY];
const LEAD = [4, 4, 4, 4, 4, 8];
const ASK = LEAD[0] + on(0, 1);
const CUE = timing[5].onsets.map((s) => LEAD[5] + Math.round(s * 30));

// each pair: when it plays (absolute units), the fretted string and fret, the open string it tunes, and its pitch
// glide (cents at the start, glide from and to, in seconds), matching scripts/make-tuning-pairs.py
type Pair = { id: string; at: number; s: number; fret: number; open: number; c0: number; g0: number; g1: number; clash?: boolean };
const PAIRS: Pair[] = [
  { id: "hook", at: 0, s: 6, fret: 5, open: 5, c0: -32, g0: 0.35, g1: 1.9 },
  { id: "ea", at: 294, s: 6, fret: 5, open: 5, c0: -22, g0: 1.0, g1: 2.2 },
  { id: "ad", at: 420, s: 5, fret: 5, open: 4, c0: -20, g0: 0.6, g1: 1.6 },
  { id: "dg", at: 480, s: 4, fret: 5, open: 3, c0: -20, g0: 0.6, g1: 1.6 },
  { id: "gb5", at: 576, s: 3, fret: 5, open: 2, c0: 0, g0: 9, g1: 9, clash: true },
  { id: "gb4", at: 662, s: 3, fret: 4, open: 2, c0: -18, g0: 0.6, g1: 1.6 },
  { id: "be", at: 730, s: 2, fret: 5, open: 1, c0: -18, g0: 0.6, g1: 1.6 },
];
const lockAt = (p: Pair) => p.at + p.g1 * 30;
const smooth = (x: number) => x * x * (3 - 2 * x);
const cents = (p: Pair, s: number) => (s <= p.g0 ? p.c0 : s >= p.g1 ? 0 : p.c0 * (1 - smooth((s - p.g0) / (p.g1 - p.g0))));
const hz = (m: number) => 440 * 2 ** ((m - 69) / 12);
/** The wobble's phase (cycles) after `sec` seconds: the integral of the frequency difference. */
const wobble = (p: Pair, secs: number) => {
  const f0 = hz(midiAt(p.open, 0));
  let ph = 0;
  for (let x = 0; x < secs; x += 1 / 60) ph += (f0 * (1 - 2 ** (cents(p, x) / 1200))) / 60;
  return ph;
};

const NECK = { top: 930, height: 300, to: 7 };
const g = { from: 0, to: NECK.to, width: 920, height: NECK.height };
const WAVES = { top: 620, h: 220 };

/** Two strings drawn as waves: the fretted note (paper) and the open string (accent). Out of tune, the accent wave
 *  slides against the other and the sum swells and fades (the wobble); in tune, they lie on top of each other and glow. */
const Waves = ({ t, p, blur }: { t: number; p: Pair | undefined; blur: number }) => {
  const s = p ? (t - p.at) / 30 : 0, live = p && t >= p.at && t < p.at + 90;
  const ph = p ? (p.clash ? s * 1.6 : wobble(p, s)) : 0, locked = p && !p.clash && t >= lockAt(p);
  const cyc = 5, W = 920, mid = WAVES.h / 2, amp = live ? 62 : 28;
  const path = (k: number, off: number) => Array.from({ length: 121 }, (_, i) => {
    const x = (i / 120) * W;
    return `${i ? "L" : "M"} ${x.toFixed(1)} ${(mid + amp * Math.sin(2 * Math.PI * (cyc * k * (i / 120) + off) + t * 0.9)).toFixed(1)}`;
  }).join(" ");
  const env = live && !locked ? Math.abs(Math.cos(Math.PI * ph)) : 1;
  const glow = locked ? Math.max(0.35, Math.exp(-(t - lockAt(p!)) / 14)) : 0;
  const status = !live ? "" : p!.clash ? "NO MATCH ✗" : locked ? "IN TUNE ✓" : "WOBBLE";
  const shake = live && p!.clash ? 6 * Math.sin(t * 2.3) : 0;
  return (
    <div style={{ position: "absolute", left: 80, top: WAVES.top, width: W, height: WAVES.h, borderRadius: 28, backgroundColor: "rgba(255,255,255,0.04)", border: "2px solid rgba(255,255,255,0.10)", filter: blur > 0.2 ? `blur(${blur}px)` : undefined, overflow: "hidden" }}>
      <svg width={W} height={WAVES.h} style={{ position: "absolute", inset: 0 }}>
        <line x1={0} x2={W} y1={mid} y2={mid} stroke="rgba(255,255,255,0.12)" strokeWidth={2} />
        {glow > 0 && <path d={path(1, 0)} fill="none" stroke={E.good} strokeWidth={22} opacity={0.35 * glow} filter="blur(8px)" />}
        <path d={path(1, 0)} fill="none" stroke={E.paper} strokeWidth={5} opacity={live ? 0.9 : 0.35} />
        <path d={path(p?.clash ? 1.06 : 1, live && !locked ? ph % 1 : 0)} fill="none" stroke={locked ? E.good : E.accent} strokeWidth={5} opacity={live ? 0.95 * (0.45 + 0.55 * env) : 0.3} strokeDasharray={locked ? "0" : undefined} />
      </svg>
      {status && (
        <div style={{ position: "absolute", right: 20, top: 18, padding: "8px 18px", borderRadius: 999, backgroundColor: locked ? E.good : E.accent, color: E.paper, fontSize: 26, fontWeight: 900, letterSpacing: 1,
          scale: String(locked ? pop(t, lockAt(p!), 9, 260) : 1 + (p!.clash ? 0 : 0.08 * env)), translate: `${shake}px 0px` }}>{status}</div>
      )}
      {live && !locked && !p!.clash && <div style={{ position: "absolute", left: 20, top: 18 }}><Mono c={E.paper} size={20} style={{ opacity: 0.7 }}>{`${Math.abs(Math.round(cents(p!, s)))} cents flat`}</Mono></div>}
    </div>
  );
};

/** Reel 56: Fretboard decoded #6. 9:16, 60 fps, 39.7 s. */
export const Neck6Reel = () => {
  const t = useCurrentFrame() / 2;
  const scene = STARTS.filter((x) => t >= x).length - 1, start = STARTS[scene], f = t - start;
  const len = (STARTS[scene + 1] ?? END) - start;
  const why = scene === 5;
  const past = PAIRS.filter((p) => p.at <= t), pair = past[past.length - 1], live = pair && t < pair.at + 90 && scene < 4;
  const locks = PAIRS.filter((p) => !p.clash && lockAt(p) <= t).map(lockAt);
  const clash = pair?.clash && live ? t - pair.at : -1;

  // the neck: lit dots for the pair now playing, paper dots for the strings already in tune, plucked strings vibrate
  const dots: FretDot[] = [], pluck: Record<number, number> = {};
  const done = PAIRS.filter((p) => scene > 0 && scene < 4 && p.id !== "hook" && !p.clash && lockAt(p) <= t && p !== pair);
  done.forEach((p) => dots.push({ s: p.s, fret: p.fret, c: E.paper, ink: E.ink, label: noteName(midiAt(p.s, p.fret)), scale: 0.8 }));
  if (live && pair) {
    const k = 1 + 0.25 * Math.exp(-(t - pair.at) / 5);
    dots.push(hot(pair.s, pair.fret, k), { ...hot(pair.open, 0, k), c: pair.clash ? "#55555C" : E.accent });
    pluck[pair.s] = (t - pair.at) % 18; pluck[pair.open] = (t - pair.at + 6) % 18; // both strings keep ringing
  }
  if (scene === 4) [[6, 5], [5, 5], [4, 5], [3, 4], [2, 5]].forEach(([s, fr], i) => { const k = f >= 30 + i * 6 ? pop(f, 30 + i * 6, 10, 240) : 0; if (k > 0) dots.push(hot(s, fr, k, String(fr))); });

  // the ring of light: on each lock, a glow runs along the open string, nut to bridge
  const lockNow = PAIRS.find((p) => !p.clash && t >= lockAt(p) && t < lockAt(p) + 20);
  const overlay: ReactNode = lockNow && scene < 4 && (() => {
    const d = t - lockAt(lockNow), y = stringY(g, lockNow.open), x = interpolate(d, [0, 16], [-80, 960], { easing: Easing.out(Easing.cubic) });
    return <rect x={x - 160} y={y - 9} width={320} height={18} rx={9} fill={E.good} opacity={0.75 * (1 - d / 20)} filter="url(#glow)" />;
  })();
  const twistGlow: ReactNode = clash >= 0 && <rect x={-18} y={stringY(g, 3) - 12} width={938} height={stringY(g, 2) - stringY(g, 3) + 24} rx={12} fill={E.accent} opacity={0.15 + 0.25 * Math.exp(-clash / 8)} />;

  // camera: eased angle per scene, a push in toward the fret of the pair, sway always; the twist shakes on the clash
  const k = (xs: number[], ys: number[]) => interpolate(t, xs, ys, { easing: ease, extrapolateRight: "clamp" });
  const turn = k([0, ANS, ANS + 24, LADDER, LADDER + 30, TWIST, TWIST + 24, PRACTICE, PRACTICE + 20], [-6, -6, 3, 3, -3, -3, 4, 4, 0]) + 0.7 * Math.sin(t / 23);
  const tilt = k([0, ANS, ANS + 24, LADDER + 30, TWIST + 24, PRACTICE + 20], [22, 22, 14, 18, 12, 16]) + 0.5 * Math.sin(t / 31 + 1);
  const zoom = scene < 4 ? 1 + 0.06 * (live ? ease(Math.min(1, (t - pair!.at) / 30)) : 0) : 1;
  const shake = clash >= 0 && clash < 30 ? 7 * Math.exp(-clash / 8) * Math.sin(clash * 2.7) : 0;
  const focusX = pair ? dotX(g, pair.fret) * 0.35 : 160, // zoom about a point left of the fret, so the open-string dot stays inside the gutter
    focusY = pair ? (stringY(g, pair.s) + stringY(g, pair.open)) / 2 : NECK.height / 2;

  // rack focus: in the answer, the neck is sharp first ("Fret 5"), then the waves rack in as the pair plays
  const waveBlur = scene === 1 ? interpolate(t, [ANS, ANS + 10, 280, 300], [0, 7, 7, 0], LINEAR) : 0;
  const neckBlur = scene === 1 ? interpolate(t, [280, 300], [0, 2.5], LINEAR) * (t < lockAt(PAIRS[1]) + 10 ? 1 : 0) : 0;

  let title: ReactNode = null, extra: ReactNode = null;
  const big = { fontSize: 120, fontWeight: 900, letterSpacing: -4, lineHeight: 1 } as const;
  const head = (tag: ReactNode, body: ReactNode, key?: string) => (
    <div key={key} style={{ position: "absolute", left: 80, right: 80, top: 290, height: 270, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16, textAlign: "center" }}>
      <Mono c={E.accent} dot={E.accent}>{tag}</Mono>
      {body}
    </div>
  );
  if (scene === 0) {
    title = f < ASK - 2 ? (
      <div style={{ position: "absolute", left: 80, right: 80, top: 290, height: 270, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", fontSize: 88, fontWeight: 900, letterSpacing: -3, lineHeight: 1 }}>
        <div>No tuner?<br />Your guitar<br /><span style={{ color: E.accent }}>tunes itself.</span></div>
      </div>
    ) : head("Comment a number", <div style={{ ...big, fontSize: 108 }}><Words f={f} at={ASK - 2} step={4} words={["Which", <span key="f" style={{ color: E.accent }}>fret?</span>, "👇"]} /></div>, "ask");
  } else if (scene === 1) {
    title = head("Low E, fret 5 = open A", <div style={big}><Words f={f} at={LEAD[1]} step={4} words={["Fret", <span key="5" style={{ color: E.accent }}>5.</span>]} /></div>);
  } else if (scene === 2) {
    title = head("Fret 5 tunes the next string", <div style={{ ...big, fontSize: 104 }}><Words f={f} at={LEAD[2]} step={4} words={["Up", "the", <span key="n" style={{ color: E.accent }}>neck.</span>]} /></div>);
  } else if (scene === 3) {
    const four = PAIRS[5].at - TWIST;
    title = f < four - 2
      ? head("G string → B string", <div style={{ ...big, fontSize: 104 }}><Words f={f} at={LEAD[3]} step={4} words={["Fret", "5", <span key="x" style={{ color: E.accent }}>fails.</span>]} /></div>)
      : head("The odd string again (from #5)", <div style={big}><Words f={f} at={four - 2} step={4} words={["Fret", <span key="4" style={{ color: E.accent }}>4.</span>]} /></div>, "four");
  } else if (scene === 4) {
    const rows = ["Tune the low E once (piano or app)", "Then fret 5, 5, 5, 4, 5", "Listen till the wobble stops"];
    title = (
      <div style={{ position: "absolute", left: 80, right: 80, top: 300, height: 250, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16 }}>
        <Mono c={E.accent} dot={E.accent}>Your turn · no tuner</Mono>
        <div style={{ fontSize: 96, fontWeight: 900, letterSpacing: -3, lineHeight: 1, textAlign: "center", scale: String(pop(f, 2, 12, 220)) }}>5, 5, 5, <span style={{ color: E.accent }}>4</span>, 5.</div>
      </div>
    );
    extra = (
      <>
        <div style={{ position: "absolute", left: 80, right: 80, top: 620, display: "flex", flexDirection: "column", gap: 16 }}>
          {rows.map((r, i) => {
            const s = pop(f, 6 + i * 6, 12, 220);
            return (
              <div key={r} style={{ height: 80, borderRadius: 20, border: `3px solid ${E.paper}`, display: "flex", alignItems: "center", gap: 20, padding: "0 24px", opacity: Math.min(1, s * 1.5), translate: `${(1 - s) * -50}px 0px` }}>
                <div style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: E.accent, color: E.paper, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28, fontWeight: 900 }}>{i + 1}</div>
                <div style={{ fontSize: 36, fontWeight: 800, letterSpacing: -0.5 }}>{r}</div>
              </div>
            );
          })}
        </div>
        <div style={{ position: "absolute", right: 80, top: 556, padding: "12px 26px", borderRadius: 999, backgroundColor: E.paper, color: E.ink, fontSize: 30, fontWeight: 900, rotate: "6deg", scale: String(pop(f, 40, 10, 260)), boxShadow: "0 10px 30px rgba(0,0,0,0.4)" }}>Save this 🔖</div>
      </>
    );
  } else {
    const names = ["E", "A", "D", "G", "B", "E"], steps = [5, 5, 5, 4, 5], when = CUE[1] - 4;
    extra = (
      <>
        <div style={{ position: "absolute", left: 80, right: 80, top: 680, display: "flex", flexDirection: "column", gap: 40 }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 16, opacity: f >= when ? 1 : 0 }}>
            <span style={{ fontSize: 56, fontWeight: 900, letterSpacing: -2 }}>Open strings<span style={{ color: E.accent }}>.</span></span>
            <Mono c={E.ink} size={20} style={{ opacity: 0.6 }}>frets to the next string</Mono>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            {names.map((n, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <div style={{ width: 84, height: 84, borderRadius: 42, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 40, fontWeight: 900, backgroundColor: E.ink, color: E.paper, scale: String(f >= when + i * 3 ? pop(f, when + i * 3, 10, 240) : 0) }}>{n}</div>
                {i < steps.length && <div style={{ width: 60, height: 52, borderRadius: 14, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 30, fontWeight: 900,
                  border: `3px solid ${steps[i] === 4 ? E.accent : E.ink}`, backgroundColor: steps[i] === 4 ? E.accent : "transparent", color: steps[i] === 4 ? E.paper : E.ink, scale: String(f >= when + i * 3 + 2 ? pop(f, when + i * 3 + 2, 10, 240) : 0) }}>{steps[i]}</div>}
              </div>
            ))}
          </div>
          <div style={{ display: "flex", gap: 24, opacity: f >= CUE[2] - 4 ? 1 : 0, translate: `0px ${f >= CUE[2] - 4 ? 0 : 20}px` }}>
            <div style={{ padding: "12px 24px", borderRadius: 16, border: `3px solid ${E.ink}`, fontSize: 32, fontWeight: 900 }}>5 frets = a fourth</div>
            <div style={{ padding: "12px 24px", borderRadius: 16, backgroundColor: E.accent, color: E.paper, fontSize: 32, fontWeight: 900 }}>G → B: 4 frets = a third</div>
          </div>
        </div>
        <FollowCard f={f} at={CUE[2] + 44} next="Fretboard decoded #7" ink={E.ink} paper={KEY_WHITE} accent={E.accent} top={1040} />
      </>
    );
    title = (
      <div style={{ position: "absolute", left: 80, right: 80, top: 290, height: 270, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 20, opacity: interpolate(f, [10, 16], [0, 1], LINEAR) }}>
        <Mono c={E.accent} dot={E.accent}>Why it works · fourths, and one third</Mono>
        <div style={{ fontSize: 112, fontWeight: 900, letterSpacing: -4, lineHeight: 1, textAlign: "center" }}><Words f={f} at={12} step={3} words={["Here’s", <span key="w" style={{ color: E.accent }}>why.</span>]} /></div>
      </div>
    );
  }

  const cap = { text: script[scene].show, f, len, voice: sec(scene) + LEAD[scene] };
  const S = ({ x, name, volume }: { x: number; name: string; volume: number }) => <Sequence from={Math.max(0, Math.round(x * 2))} durationInFrames={120} layout="none"><Audio src={staticFile(`sfx/${name}.wav`)} volume={volume} /></Sequence>;
  const beamX = 540 + turn * 10, flash = locks.length ? Math.max(0, ...locks.map((l) => (t >= l ? 0.14 * Math.exp(-(t - l) / 9) : 0))) : 0;

  return (
    <AbsoluteFill style={{ color: why ? E.ink : E.paper, fontFamily: sans, overflow: "hidden" }}>
      <Ground c={E.ink} frame={t} />
      {why && <WhyGround f={f} frame={t} />}
      {!why && <>
        <AbsoluteFill style={{ background: "radial-gradient(820px 600px at 50% 62%, rgba(255,150,70,0.16), transparent 70%)" }} />
        <div style={{ position: "absolute", left: beamX - 300, top: -200, width: 600, height: 1500, background: "linear-gradient(90deg, transparent, rgba(255,200,140,0.08) 40%, rgba(255,200,140,0.11) 60%, transparent)", filter: "blur(30px)", clipPath: "polygon(38% 0, 62% 0, 100% 100%, 0 100%)" }} />
        <Ghost c={E.paper} size={900} style={{ left: 0, right: 0, top: 240 + turn * 3, textAlign: "center", opacity: 0.04, translate: `${-turn * 8}px 0px` }}>{scene >= 3 ? "4" : scene === 0 ? "?" : "5"}</Ghost>
        {Array.from({ length: 36 }, (_, i) => {
          const sp = 0.25 + (i % 4) * 0.12, x = ((i * 157) % 1080) + 24 * Math.sin(t / 47 + i) - turn * (2 + (i % 3)), y = (((i * 263) % 1500) + 250 - t * sp + 3000) % 1500 + 250;
          const inBeam = Math.max(0, 1 - Math.abs(x - beamX) / (180 + (y - 200) * 0.25));
          return <div key={i} style={{ position: "absolute", left: x, top: y, width: 2 + (i % 3) * 2, height: 2 + (i % 3) * 2, borderRadius: 4, backgroundColor: "#FFE2C8", opacity: 0.07 + 0.4 * inBeam }} />;
        })}
        {flash > 0 && <AbsoluteFill style={{ background: `radial-gradient(800px 700px at 50% 62%, rgba(46,204,113,${flash}), transparent 70%)` }} />}
      </>}
      <AbsoluteFill style={{ scale: String(why ? 1 : punch(t, locks, 0.014)) }}>
        {title}
        {scene < 4 && <Waves t={t} p={pair} blur={waveBlur} />}
        {!why && (
          <div style={{ position: "absolute", inset: 0, translate: `${shake}px 0px`, filter: neckBlur > 0.2 ? `blur(${neckBlur}px)` : undefined }}>
            <RealNeck top={scene === 4 ? 1010 : NECK.top} height={scene === 4 ? 250 : NECK.height} to={NECK.to} tilt={tilt} turn={turn} zoom={zoom} origin={`${focusX}px ${focusY}px`}
              dots={dots} pluck={pluck} overlay={<>{twistGlow}{overlay}</>} numbers={false} />
          </div>
        )}
        {extra}
      </AbsoluteFill>
      {!why && <>
        {[[140, 1500, 90], [930, 560, 120], [1010, 1280, 70], [60, 760, 60]].map(([x, y, r], i) => (
          <div key={i} style={{ position: "absolute", left: x - r - turn * 22 + 30 * Math.sin(t / 60 + i), top: y - r + 20 * Math.cos(t / 70 + i), width: r * 2, height: r * 2, borderRadius: r, background: "radial-gradient(circle, rgba(255,190,130,0.10), transparent 70%)", filter: "blur(6px)" }} />
        ))}
        <AbsoluteFill style={{ background: "radial-gradient(ellipse 75% 65% at 50% 55%, transparent 55%, rgba(0,0,0,0.6))" }} />
      </>}
      {scene === 4 && <CircleWipe f={f} at={len - 12} x={540} y={950} c={E.accent} dur={12} />}

      <EdHeader tag="FRETBOARD DECODED #6" note={["which fret? 👇", "fret 5", "up the neck", "the odd one", "your turn 🎸", "the answer ↓"][scene]} chapters={["Hook", "Fret 5", "Ladder", "Twist", "Your turn", "Why"]} chapter={scene} progress={(f + 1) / len} dark={!why} />
      <EdCaption dark={!why} {...cap} />

      {/* sound: the real guitar pairs carry the reel (a soft hi-hat under them), a lock click on each match */}
      <Audio src={staticFile("vertical/neck6/seg-song.wav")} volume={(v) => (v / 2 >= WHY ? 0.42 : 0.5) * Math.min(1, (END * 2 - v) / 50)} />
      {PAIRS.map((p) => <Sequence key={p.id} from={p.at * 2} durationInFrames={180} layout="none"><Audio src={staticFile(`vertical/neck6/pair-${p.id}.wav`)} volume={0.85} /></Sequence>)}
      {STARTS.map((x, i) => <Sequence key={x} from={(x + LEAD[i]) * 2} layout="none"><Audio src={staticFile(`vertical/neck6/vo-${i + 1}.wav`)} volume={0.95} /></Sequence>)}
      {PAIRS.filter((p) => !p.clash).map((p) => <S key={p.id} x={lockAt(p)} name="click" volume={0.32} />)}
      <S x={ASK - 2} name="pop" volume={0.3} />
      {[ANS, LADDER, TWIST, PRACTICE].map((x) => <S key={x} x={x - 8} name="whoosh" volume={0.18} />)}
      <S x={PAIRS[4].at} name="glitch" volume={0.26} />
      <S x={WHY - 30} name="riser" volume={0.18} />
      <S x={WHY + CUE[2] + 44 + 24} name="pop" volume={0.3} />
    </AbsoluteFill>
  );
};

/** Cover, inside the 3:4 crop (y 240–1680). */
export const Neck6Cover = () => (
  <AbsoluteFill style={{ color: E.paper, fontFamily: sans }}>
    <Ground c={E.ink} frame={3} />
    <AbsoluteFill style={{ background: "radial-gradient(800px 620px at 50% 62%, rgba(255,150,70,0.16), transparent 70%)" }} />
    <div style={{ position: "absolute", left: 80, right: 80, top: 300, display: "flex", flexDirection: "column", alignItems: "center", gap: 36 }}>
      <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
        <div style={{ padding: "12px 28px", borderRadius: 999, fontSize: 34, fontWeight: 900, color: E.ink, backgroundColor: E.paper }}>FRETBOARD DECODED #6</div>
        <div style={{ padding: "10px 24px", borderRadius: 999, border: `3px solid ${E.paper}` }}><Mono c={E.paper} dot={E.good} size={30}>Easy</Mono></div>
      </div>
      <div style={{ fontSize: 100, fontWeight: 900, letterSpacing: -4, lineHeight: 0.98, textAlign: "center" }}>No tuner?<br />Your guitar<br /><span style={{ color: E.accent }}>tunes itself.</span></div>
    </div>
    <RealNeck top={930} height={300} to={7} tilt={18} dots={[hot(5, 0, 1.2, "?")]} numbers={false} />
    <div style={{ position: "absolute", left: 80, right: 80, top: 1360, display: "flex", justifyContent: "center" }}><Mono c={E.paper} dot={E.accent} size={32}>Which fret tunes every string?</Mono></div>
  </AbsoluteFill>
);
