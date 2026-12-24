import { Audio } from "@remotion/media";
import type { ReactNode } from "react";
import { AbsoluteFill, Easing, interpolate, random, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import { hand, LINEAR, sans } from "../../theme";
import { FollowCard, Mono } from "../motion";
import { EdCaption, EdHeader } from "../editorial";
import { CAM0, Camera } from "../pro";
import script from "./script.json";
import timing from "./timing.json";

// Reel 57, Memory trick #1: the guitar strings, E A D G B E, thickest to thinnest. "Eddie Ate Dynamite, Good Bye Eddie";
// the other way, "Every Bunny Gets Dizzy After Easter". Notebook doodle, one unbroken camera move down the page; the
// doodles redraw a little every 4 units (a stop-motion boil) while the camera glides at 60 fps. The neck is drawn the
// way a player sees it looking down: the thickest string (low E) on top, nearest the face.
// Rendered at 60 fps; timing is in 30 fps units (t = frame / 2). 75 bpm, a beat is 24 units.

const B = 24;
const HOOK = 0, EDDIE = 6 * B, FACE = 16 * B, TWIST = 20 * B, PRACTICE = 30 * B, WHY = 35 * B, END = 45 * B;
export const STRINGS1_FRAMES = END * 2;
const STARTS = [HOOK, EDDIE, FACE, TWIST, PRACTICE, WHY];
const on = (i: number, p: number) => Math.round(timing[i].onsets[p] * 30);
const ASK = 4 + on(0, 1);
const WORDS1 = EDDIE + 3 * B, WORDS2 = TWIST + 3 * B; // the chants start on beat 3 of their scenes, one word a beat
const CUE = timing[7].onsets.map((s) => 8 + Math.round(s * 30));

const N = { paper: "#FBF6E9", rule: "#CFDDF0", margin: "#F0A3A3", ink: "#1E2A4A", pencil: "#7A8094", pink: "#FF4F93", blue: "#2F7BFF", yellow: "#FFE45C", green: "#1FA971" };
const LETTERS = ["E", "A", "D", "G", "B", "E"];
const EDDIE_W = ["Eddie", "Ate", "Dynamite", "Good", "Bye", "Eddie"];
const BUNNY_W = ["Every", "Bunny", "Gets", "Dizzy", "After", "Easter"]; // from the thinnest (bottom) up
const NECK = { x0: 232, x1: 1000, y0: 672, gap: 112 }; // strings 6 (low E, top) to 1 (high E, bottom)
const sy = (k: number) => NECK.y0 + k * NECK.gap; // k = 0 is the thickest string
const WIDTH = [9, 7.5, 6, 4.5, 3.4, 2.4];

/** The boil: a small offset that changes every 4 units, like a redrawn frame of a hand-drawn animation. */
const boil = (t: number, seed: number, amp = 1.6) => {
  const k = Math.floor(t / 4);
  return [(random(`bx${seed}-${k}`) - 0.5) * 2 * amp, (random(`by${seed}-${k}`) - 0.5) * 2 * amp];
};
/** A hand-drawn line from (x1, y1) to (x2, y2): a slight bow, boiling, drawn on from 0 to p. */
const Ink = ({ x1, y1, x2, y2, t, seed, p = 1, w = 5, c = N.ink, wave = 0 }: { x1: number; y1: number; x2: number; y2: number; t: number; seed: number; p?: number; w?: number; c?: string; wave?: number }) => {
  const [ax, ay] = boil(t, seed), [bx, by] = boil(t, seed + 50), mx = (x1 + x2) / 2 + ax, my = (y1 + y2) / 2 + ay + 4 * Math.sin(seed);
  const d = wave > 0.05
    ? Array.from({ length: 41 }, (_, i) => { const u = i / 40; return `${i ? "L" : "M"} ${x1 + (x2 - x1) * u} ${y1 + (y2 - y1) * u + wave * Math.sin(u * Math.PI) * Math.sin(t * 2.4 + u * 9)}`; }).join(" ")
    : `M ${x1 + bx} ${y1 + by} Q ${mx} ${my} ${x2 - bx} ${y2 - by}`;
  return <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - Math.max(0, Math.min(1, p))} />;
};
/** A marker loop around (x, y). */
const Loop = ({ x, y, r, t, p, c, seed }: { x: number; y: number; r: number; t: number; p: number; c: string; seed: number }) => {
  const [jx, jy] = boil(t, seed, 1.2);
  const pts = Array.from({ length: 49 }, (_, k) => { const u = k / 48, a = -Math.PI * 0.55 + u * Math.PI * 2.15, j = 1 + 0.06 * Math.sin(u * 9 + seed); return `${(x + jx + Math.cos(a) * r * j).toFixed(1)},${(y + jy + Math.sin(a) * r * 0.9 * j).toFixed(1)}`; });
  return <path d={`M${pts.join(" L")}`} fill="none" stroke={c} strokeWidth={6} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - Math.max(0, Math.min(1, p))} />;
};
const draw = (t: number, at: number, len = 10) => interpolate(t, [at, at + len], [0, 1], { ...LINEAR, easing: Easing.out(Easing.cubic) });

/** The doodled neck: six strings (thickest on top), five frets, a nut; `words` writes each string's word and stretches
 *  it into the string; `pluck` is the time each string was last plucked. */
const Neck = ({ t, words, times, order, c, pluck, drawIn = -99, keep }: { t: number; words: string[]; times: number[]; order: number[]; c: string; pluck: Record<number, number>; drawIn?: number; keep?: boolean }) => (
  <>
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      <Ink x1={NECK.x0} y1={sy(0) - 40} x2={NECK.x1} y2={sy(0) - 40} t={t} seed={1} p={draw(t, drawIn, 12)} w={4} />
      <Ink x1={NECK.x0} y1={sy(5) + 40} x2={NECK.x1} y2={sy(5) + 40} t={t} seed={2} p={draw(t, drawIn + 2, 12)} w={4} />
      <Ink x1={NECK.x0} y1={sy(0) - 40} x2={NECK.x0} y2={sy(5) + 40} t={t} seed={3} p={draw(t, drawIn + 4, 8)} w={12} />
      {[1, 2, 3, 4].map((k) => <Ink key={k} x1={NECK.x0 + k * 192} y1={sy(0) - 40} x2={NECK.x0 + k * 192} y2={sy(5) + 40} t={t} seed={10 + k} p={draw(t, drawIn + 4 + k * 2, 8)} w={3} c={N.pencil} />)}
      {[0, 1, 2, 3, 4, 5].map((k) => {
        const age = pluck[k] === undefined ? 99 : t - pluck[k], wave = age >= 0 && age < 30 ? 14 * Math.exp(-age / 9) : 0, lit = age >= 0 && age < 16;
        return <Ink key={k} x1={NECK.x0} y1={sy(k)} x2={NECK.x1 + 20} y2={sy(k)} t={t} seed={20 + k} p={draw(t, drawIn + 6 + k * 2, 12)} w={WIDTH[k] + (lit ? 3 : 0)} c={lit ? c : N.ink} wave={wave} />;
      })}
    </svg>
    {order.map((k, i) => {
      const at = times[i], age = t - at;
      if (age < -2) return <div key={k} style={{ position: "absolute", left: 96, top: sy(k) - 36, width: 96, height: 72, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: hand, fontSize: 64, color: N.pencil, opacity: 0.5 }}>?</div>;
      const write = draw(t, at - 2, 8), stretch = interpolate(age, [8, 18], [0, 1], { ...LINEAR, easing: Easing.in(Easing.cubic) });
      return (
        <div key={k}>
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}><Loop x={144} y={sy(k)} r={44} t={t} p={draw(t, at + 2, 8)} c={c} seed={30 + k} /></svg>
          <div style={{ position: "absolute", left: 96, top: sy(k) - 44, width: 96, textAlign: "center", fontFamily: hand, fontSize: 76, lineHeight: "88px", color: N.ink }}>{LETTERS[k]}</div>
          {/* the word: written beside the nut, then stretched sideways into its string and gone; a small copy stays above */}
          {stretch < 1 && (
            <div style={{ position: "absolute", left: NECK.x0 + 24, top: sy(k) - 52, fontFamily: hand, fontSize: 84, lineHeight: "96px", color: c, whiteSpace: "nowrap", transformOrigin: "0% 60%",
              clipPath: `inset(0 ${100 - write * 100}% 0 0)`, scale: `${1 + 6 * stretch} ${1 - 0.94 * stretch}`, opacity: 1 - stretch * 0.6 }}>{words[i]}</div>
          )}
          {(stretch >= 1 || keep) && <div style={{ position: "absolute", left: NECK.x0 + 32, top: sy(k) - 50, fontFamily: hand, fontSize: 44, color: N.pencil, opacity: Math.min(1, (age - 16) / 8) }}>{words[i]}</div>}
        </div>
      );
    })}
  </>
);

/** A sticky note that slaps onto the page with a bounce. */
const Sticky = ({ t, at, children, rot = -4, c = N.yellow, x, y, w = 560 }: { t: number; at: number; children: ReactNode; rot?: number; c?: string; x: number; y: number; w?: number }) => {
  if (t < at) return null;
  const s = spring({ frame: t - at, fps: 30, config: { damping: 9, stiffness: 170 } });
  return <div style={{ position: "absolute", left: x - w / 2, top: y, width: w, padding: "22px 28px", backgroundColor: c, boxShadow: "0 14px 24px rgba(30,42,74,0.22)", rotate: `${rot}deg`, scale: String(1.3 - 0.3 * s), opacity: Math.min(1, s * 2), fontFamily: hand, fontSize: 60, lineHeight: 1.05, color: N.ink, textAlign: "center" }}>{children}</div>;
};

const Paper = ({ y }: { y: number }) => (
  <AbsoluteFill style={{ backgroundColor: N.paper }}>
    {Array.from({ length: 34 }, (_, k) => <div key={k} style={{ position: "absolute", left: 0, right: 0, top: ((k * 64 - y) % 2176 + 2176) % 2176 - 128, height: 2, backgroundColor: N.rule }} />)}
    <div style={{ position: "absolute", top: 0, bottom: 0, left: 56, width: 3, backgroundColor: N.margin }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 70% at 50% 45%, transparent 55%, rgba(120,90,40,0.16))" }} />
  </AbsoluteFill>
);

/** A doodled bunny that spins (the twist's "Dizzy"). */
const Bunny = ({ t, x, y, spin }: { t: number; x: number; y: number; spin: number }) => {
  const [jx, jy] = boil(t, 77, 1.5);
  return (
    <svg width={200} height={220} style={{ position: "absolute", left: x - 100, top: y - 110, overflow: "visible", rotate: `${spin}deg` }}>
      <g fill="none" stroke={N.ink} strokeWidth={5} strokeLinecap="round" transform={`translate(${jx} ${jy})`}>
        <ellipse cx={72} cy={50} rx={18} ry={46} /><ellipse cx={128} cy={50} rx={18} ry={46} />
        <circle cx={100} cy={130} r={52} fill={N.paper} />
        <path d={`M 80 ${122} q 4 -8 8 0 M 112 ${122} q 4 -8 8 0`} /><path d="M 90 150 q 10 10 20 0" />
      </g>
      <circle cx={100} cy={142} r={6} fill={N.pink} />
    </svg>
  );
};

/** Reel 57: Memory trick #1. 9:16, 60 fps, 36 s. */
export const Strings1Film = () => {
  const t = useCurrentFrame() / 2;
  const scene = STARTS.filter((x) => t >= x).length - 1, start = STARTS[scene], f = t - start, len = (STARTS[scene + 1] ?? END) - start;
  const page2 = t >= TWIST; // page 2 lies under page 1 while it turns

  // the camera: one move down the page; each pan pulls up a little first (anticipation) and settles past the mark
  const camYAt = (x: number) => {
    const pan = (at: number, from: number, to: number) => from + (to - from) * Easing.inOut(Easing.back(1.3))(Math.min(1, Math.max(0, (x - at) / 26)));
    return x < TWIST ? pan(FACE - 10, 960, 2560) : pan(PRACTICE - 10, 960, 2560) + pan(WHY - 10, 2560, 4160) - 2560;
  };
  const camY = camYAt(t), camYPrev = (t - 0.5 < TWIST) !== page2 ? camYAt(t - 0.5) : camY; // no blur across the page switch
  const look = { x: 540 + 6 * Math.sin(t / 37), r: 0.35 * Math.sin(t / 53), s: 1 + 0.02 * Math.sin(t / 61) + (scene === 0 ? 0.04 * Math.exp(-t / 20) : 0) };
  const cam = { ...CAM0, ...look, y: camY }, camPrev = { ...cam, y: camYPrev };

  // plucks: one string per word, from the arrangement's beats
  const pluck1: Record<number, number> = {}, pluck2: Record<number, number> = {};
  if (t < 2) [0, 1, 2, 3, 4, 5].forEach((k) => (pluck1[k] = k * 0.6)); // the strum on frame 0
  [0, 1, 2, 3, 4, 5].forEach((k) => { if (t >= WORDS1 + k * B) pluck1[k] = WORDS1 + k * B; });
  [5, 4, 3, 2, 1, 0].forEach((k, i) => { if (t >= WORDS2 + i * B) pluck2[k] = WORDS2 + i * B; });
  if (t >= WHY + 8 * B) [0, 1, 2, 3, 4, 5].forEach((k) => (pluck2[k] = WHY + 8 * B + k * 0.6));
  if (t >= PRACTICE) [0, 1, 2, 3, 4].forEach((k) => { if (t >= PRACTICE + k * B) pluck2[k] = PRACTICE + k * B; });
  const times1 = EDDIE_W.map((_, i) => WORDS1 + i * B), times2 = BUNNY_W.map((_, i) => WORDS2 + i * B);

  // ---- page 1 (hook, Eddie, the face) and page 2 (bunny, practice, why) in world coordinates ----
  const page1 = (
    <>
      <Neck t={t} words={EDDIE_W} times={times1} order={[0, 1, 2, 3, 4, 5]} c={N.blue} pluck={pluck1} drawIn={-30} />
      {/* the face: a player looking down at the strings, the thickest one nearest */}
      <div style={{ position: "absolute", left: 0, top: 1600, width: 1080, height: 1920 }}>
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <g fill="none" stroke={N.ink} strokeWidth={6} strokeLinecap="round">
            <circle cx={540 + boil(t, 90)[0]} cy={700 + boil(t, 90)[1]} r={92} fill={N.paper} />
            <path d="M 508 690 q 8 -10 16 0 M 556 690 q 8 -10 16 0" /><path d="M 515 736 q 25 18 50 0" />
          </g>
          {[0, 1, 2, 3, 4, 5].map((k) => <Ink key={k} x1={200} y1={900 + k * 56} x2={880} y2={900 + k * 56} t={t} seed={60 + k} p={draw(t, FACE + 4 + k * 3, 10)} w={WIDTH[k]} c={k === 0 ? N.blue : N.ink} />)}
          <Ink x1={700} y1={690} x2={640} y2={870} t={t} seed={70} p={draw(t, FACE + 26, 10)} w={6} c={N.pink} />
        </svg>
        <div style={{ position: "absolute", left: 660, top: 600, width: 340, fontFamily: hand, fontSize: 56, color: N.pink, rotate: "-4deg", opacity: draw(t, FACE + 30, 8) }}>thickest = closest</div>
        <div style={{ position: "absolute", left: 80, top: 878, fontFamily: hand, fontSize: 44, color: N.blue, opacity: draw(t, FACE + 16, 8) }}>low E</div>
        <div style={{ position: "absolute", left: 80, top: 1158, fontFamily: hand, fontSize: 44, color: N.pencil, opacity: draw(t, FACE + 20, 8) }}>high E</div>
      </div>
    </>
  );
  const ticks = ["Say it out loud", "Pluck each open string", "3 times, slowly"];
  const page2World = (
    <>
      <Neck t={t} words={BUNNY_W} times={times2} order={[5, 4, 3, 2, 1, 0]} c={N.pink} pluck={pluck2} keep />
      {t >= WORDS2 + 3 * B - 4 && t < PRACTICE + 20 && <Bunny t={t} x={880} y={570} spin={t >= WORDS2 + 3 * B ? (t - WORDS2 - 3 * B) * 24 * Math.exp(-(t - WORDS2 - 3 * B) / 40) : 0} />}
      <div style={{ position: "absolute", left: 0, top: 1600, width: 1080, height: 1920 }}>
        {ticks.map((r, i) => {
          const at = PRACTICE + 8 + i * 20;
          return (
            <div key={r} style={{ position: "absolute", left: 160, top: 700 + i * 150, display: "flex", alignItems: "center", gap: 32 }}>
              <svg width={84} height={84} style={{ overflow: "visible" }}>
                <rect x={6 + boil(t, 80 + i)[0]} y={6 + boil(t, 80 + i)[1]} width={72} height={72} rx={8} fill="none" stroke={N.ink} strokeWidth={5} />
                <path d="M 18 44 L 38 64 L 74 14" fill="none" stroke={N.green} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw(t, at, 6)} />
              </svg>
              <div style={{ fontFamily: hand, fontSize: 72, color: N.ink }}>{r}</div>
            </div>
          );
        })}
        <Sticky t={t} at={PRACTICE + 70} x={760} y={1190} w={380} rot={5} c={N.pink}><span style={{ color: "#fff" }}>Save this 🔖</span></Sticky>
      </div>
      <div style={{ position: "absolute", left: 0, top: 3200, width: 1080, height: 1920 }}>
        <div style={{ position: "absolute", left: 120, top: 640, opacity: draw(t, WHY + CUE[1] - 4, 8) }}>
          <div style={{ fontFamily: hand, fontSize: 48, color: N.pencil }}>6 letters</div>
          <div style={{ position: "relative", fontFamily: hand, fontSize: 110, color: N.pencil, letterSpacing: 18 }}>
            E A D G B E
            <svg width={760} height={120} style={{ position: "absolute", left: -20, top: 0, overflow: "visible" }}><Ink x1={0} y1={70} x2={720} y2={50} t={t} seed={95} p={draw(t, WHY + CUE[1] + 22, 8)} w={7} c={N.pink} /></svg>
          </div>
        </div>
        <div style={{ position: "absolute", left: 120, right: 80, top: 880, opacity: draw(t, WHY + CUE[1] + 30, 8) }}>
          <div style={{ fontFamily: hand, fontSize: 48, color: N.green }}>1 silly sentence ✓</div>
          <div style={{ fontFamily: hand, fontSize: 76, lineHeight: 1.05, color: N.ink }}><span style={{ background: `linear-gradient(176deg, transparent 22%, ${N.yellow} 22%, ${N.yellow} 88%, transparent 88%)` }}>Eddie Ate Dynamite, Good Bye Eddie</span></div>
        </div>
      </div>
    </>
  );

  // the page turn into the twist: page 1 swings over its left edge; page 2 is already underneath
  const turn = interpolate(t, [TWIST, TWIST + 16], [0, 1], { ...LINEAR, easing: Easing.inOut(Easing.cubic) });
  const turning = t >= TWIST && t < TWIST + 16;

  // titles: hand-written, rewritten for each scene
  const T = (text: ReactNode, at: number, size = 104, key?: string) => (
    <div key={key} style={{ position: "absolute", left: 80, right: 80, top: 290, height: 270, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", fontFamily: hand, fontSize: size, lineHeight: 0.98, color: N.ink, clipPath: `inset(0 ${100 - draw(t, at, 12) * 100}% 0 0)` }}><div>{text}</div></div>
  );
  const title = scene === 0 ? (t < ASK - 2 ? T(<>Never forget your<br /><span style={{ color: N.blue }}>guitar strings</span> again.</>, -12, 112) : T(<>What’s <span style={{ color: N.pink }}>your</span> trick?</>, ASK - 2, 120, "ask"))
    : scene === 1 ? T(<>Thickest first.</>, EDDIE + 2)
    : scene === 2 ? T(<>Top string = <span style={{ color: N.blue }}>thickest.</span></>, FACE + 2, 96)
    : scene === 3 ? T(<>Now <span style={{ color: N.pink }}>upside down.</span></>, TWIST + 18)
    : scene === 4 ? T(<>Your turn.</>, PRACTICE + 2)
    : T(<>Here’s <span style={{ color: N.pink }}>why.</span></>, WHY + 12);

  const sec = (i: number) => Math.ceil(timing[i].seconds * 30);
  const cap = scene === 0 ? { text: script[0].show, f, len, voice: 4 + sec(0) }
    : scene === 1 && t < WORDS1 ? { text: script[1].show, f, len: WORDS1 - EDDIE, voice: 4 + sec(1) }
    : scene === 1 ? { text: script[2].show, f: t - WORDS1, len: FACE - WORDS1, voice: sec(2) }
    : scene === 2 ? { text: script[3].show, f, len, voice: 6 + sec(3) }
    : scene === 3 && t < WORDS2 ? { text: script[4].show, f, len: WORDS2 - TWIST, voice: 16 + sec(4) }
    : scene === 3 ? { text: script[5].show, f: t - WORDS2, len: PRACTICE - WORDS2, voice: sec(5) }
    : scene === 4 ? { text: script[6].show, f, len, voice: 4 + sec(6) }
    : { text: script[7].show, f, len, voice: 8 + sec(7) };
  const S = ({ x, name, volume }: { x: number; name: string; volume: number }) => <Sequence from={Math.max(0, Math.round(x * 2))} durationInFrames={120} layout="none"><Audio src={staticFile(`sfx/${name}.wav`)} volume={volume} /></Sequence>;
  const VO = ({ x, n }: { x: number; n: number }) => <Sequence from={Math.round(x * 2)} layout="none"><Audio src={staticFile(`vertical/strings1/vo-${n}.wav`)} volume={0.95} /></Sequence>;

  return (
    <AbsoluteFill style={{ fontFamily: sans, color: N.ink, overflow: "hidden" }}>
      <Paper y={camY} />
      <Camera id={`p${page2 ? 2 : 1}`} cam={cam} prev={camPrev}>
        {page2 ? page2World : page1}
      </Camera>
      {turning && (
        <AbsoluteFill style={{ perspective: 2200, perspectiveOrigin: "0% 50%" }}>
          <AbsoluteFill style={{ transformOrigin: "0% 50%", transform: `rotateY(${-turn * 178}deg)`, backfaceVisibility: "hidden", boxShadow: `${30 * turn}px 0 ${80 * turn}px rgba(0,0,0,${0.35 * Math.sin(turn * Math.PI)})` }}>
            <Paper y={2560} />
            <Camera id="pt" cam={{ ...CAM0, x: 540, y: 2560, s: 1, r: 0 }} prev={{ ...CAM0, x: 540, y: 2560, s: 1, r: 0 }}>{page1}</Camera>
            <AbsoluteFill style={{ background: `linear-gradient(90deg, rgba(0,0,0,${0.18 * turn}), transparent 40%, rgba(255,255,255,${0.3 * turn}))` }} />
          </AbsoluteFill>
        </AbsoluteFill>
      )}
      {title}
      {scene === 0 && <Sticky t={t} at={ASK + 18} x={540} y={1214} w={620} rot={-3}>Comment it 👇</Sticky>}
      <Mono c={N.pencil} size={20} style={{ position: "absolute", right: 80, top: 1310, opacity: scene === 1 || scene === 3 ? 0.9 : 0 }}>{scene === 3 ? "thinnest → thickest" : "thickest → thinnest"}</Mono>
      {scene === 5 && <FollowCard f={f} at={CUE[2] + 50} next="Memory trick #2" ink={N.ink} paper="#FFFFFF" accent={N.pink} top={1236} />}

      <EdHeader tag="MEMORY TRICK #1" note={["comment yours 👇", "say it with me", "which is which", "the other way", "your turn 🎸", "the answer ↓"][scene]} chapters={["Hook", "Eddie", "Thickest", "Bunny", "Your turn", "Why"]} chapter={scene} progress={(f + 1) / len} dark={false} />
      <EdCaption dark={false} {...cap} />

      {/* sound: the arrangement carries the strum and every pluck; paper sounds for the pans, the page and the notes */}
      <Audio src={staticFile("vertical/strings1/seg-song.wav")} volume={(v) => (v / 2 >= WHY ? 0.4 : 0.55) * Math.min(1, (END * 2 - v) / 60)} />
      <VO x={4} n={1} />
      <VO x={EDDIE + 4} n={2} />
      <VO x={WORDS1} n={3} />
      <VO x={FACE + 6} n={4} />
      <VO x={TWIST + 16} n={5} />
      <VO x={WORDS2} n={6} />
      <VO x={PRACTICE + 4} n={7} />
      <VO x={WHY + 8} n={8} />
      <S x={ASK + 18} name="slap" volume={0.4} />
      {[FACE - 10, PRACTICE - 10, WHY - 10].map((x) => <S key={x} x={x} name="swish" volume={0.24} />)}
      <S x={TWIST} name="swish" volume={0.3} />
      <S x={TWIST + 12} name="slap" volume={0.25} />
      {[0, 1, 2].map((i) => <S key={i} x={PRACTICE + 8 + i * 20} name="tick" volume={0.18} />)}
      <S x={PRACTICE + 70} name="slap" volume={0.3} />
      <S x={WHY + CUE[2] + 50 + 24} name="pop" volume={0.3} />
    </AbsoluteFill>
  );
};

/** Cover, inside the 3:4 crop (y 240–1680). */
export const Strings1Cover = () => (
  <AbsoluteFill style={{ fontFamily: sans }}>
    <Paper y={960} />
    <div style={{ position: "absolute", left: 80, right: 80, top: 300, display: "flex", flexDirection: "column", alignItems: "center", gap: 24 }}>
      <div style={{ padding: "12px 28px", borderRadius: 999, fontSize: 34, fontWeight: 900, color: N.paper, backgroundColor: N.ink }}>MEMORY TRICK #1</div>
      <div style={{ fontFamily: hand, fontSize: 120, lineHeight: 0.95, color: N.ink, textAlign: "center" }}>Never forget your<br /><span style={{ color: N.blue }}>guitar strings.</span></div>
    </div>
    <Neck t={3} words={EDDIE_W} times={[999, 999, 999, 999, 999, 999]} order={[0, 1, 2, 3, 4, 5]} c={N.blue} pluck={{}} />
    <Sticky t={10} at={0} x={540} y={1340} w={600} rot={-3}>6 strings, 6 silly words</Sticky>
  </AbsoluteFill>
);
