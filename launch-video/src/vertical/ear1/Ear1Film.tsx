import { Audio } from "@remotion/media";
import type { ReactNode } from "react";
import { AbsoluteFill, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { LINEAR, sans } from "../../theme";
import { pop, Words } from "../aurora";
import { CircleWipe, FlatPiano, flatMid, FollowCard, Ghost, Ground, Mono } from "../motion";
import { E, EdCaption, EdHeader, KEY_WHITE, WhyGround } from "../editorial";
import { keyMid, RealKeys } from "../keys3d";
import arrangement from "./arrangement.json";
import script from "./script.json";
import timing from "./timing.json";

// Reel 54, Your ear knows #1: which chord comes next? C, F, G… then a freeze. The ear expects C (G's B leans up a half
// step into C, the V to I pull). The twist lands on A minor instead (V to vi, a deceptive cadence): A minor shares C and E
// with C major, so it almost sounds like home. Rendered at 60 fps; timing is in 30 fps units (t = frame / 2).

const B = 20; // 90 bpm
const at = (beat: number) => beat * B;
const sec = (i: number) => Math.ceil(timing[i].seconds * 30);
const on = (i: number, p: number) => Math.round(timing[i].onsets[p] * 30);
const ease = Easing.inOut(Easing.cubic);

const HOOK = at(8), ANS = HOOK, TWIST = ANS + at(8), TURN = TWIST + at(12), WHY = TURN + at(8), END = WHY + at(18); // the why line runs 10.4 s, plus a held frame
export const EAR1_FRAMES = END * 2;
const FREEZE = at(2), HOOK_VOICE = 6, ASK = HOOK_VOICE + on(0, 1), V = 3, WHY_VOICE = 8;
const AM = TWIST + at(5), TWIST_VOICE = AM + 8;
const CUE = timing[5].onsets.map((s) => WHY_VOICE + Math.round(s * 30));

const TONES: Record<string, number[]> = { C: [60, 64, 67], F: [60, 65, 69], G: [59, 62, 67], Am: [60, 64, 69] };
const NAMES: Record<number, string> = { 59: "B", 60: "C", 62: "D", 64: "E", 65: "F", 67: "G", 69: "A" };
// every chord change and every comp re-hit, on one absolute beat line (from the arrangement, so picture = sound)
const SEG = arrangement.segments.song as (keyof typeof arrangement.parts)[];
const EVENTS = (() => {
  const ev: { t: number; c: string; change: boolean }[] = [];
  let off = 0;
  SEG.forEach((name) => {
    const p = arrangement.parts[name];
    const changes = new Set(p.chords.map(([b]) => b as number));
    [...new Set(p.notes.map(([b]) => b as number))].forEach((b) => {
      const c = [...p.chords].reverse().find(([cb]) => (cb as number) <= b)![1] as string;
      ev.push({ t: at(off + b), c, change: changes.has(b) });
    });
    off += p.len;
  });
  return ev;
})();

const KEYS = { from: 55, to: 72, top: 830, height: 260, tilt: 22 };
const kx = (m: number) => 80 + keyMid(55, 72, m);
const noise = (t: number) => 0.5 + (Math.sin(t * 1.7) + Math.sin(t * 3.1 + 1) + Math.sin(t * 5.3 + 2)) / 6;

/** The key light: a cone onto the keys, a pool of light on them, dust (frozen in the freeze), and a vignette. */
const Light = ({ t, tDust, w, a, cool, vig }: { t: number; tDust: number; w: number; a: number; cool: number; vig: number }) => {
  const rgb = `${Math.round(255 - 115 * cool)},${Math.round(205 - 20 * cool)},${Math.round(150 + 105 * cool)}`;
  const angle = 2 * Math.sin(t / 40);
  const spotX = 540 + Math.tan((angle * Math.PI) / 180) * 960;
  return (
    <>
      <div style={{ position: "absolute", left: 540 - w / 2, top: -40, width: w, height: 1220, transformOrigin: "50% 0%", rotate: `${angle}deg`,
        background: `linear-gradient(180deg, rgba(${rgb},0) 0%, rgba(${rgb},${a}) 70%, rgba(${rgb},0) 100%)`, clipPath: "polygon(44% 0, 56% 0, 100% 100%, 0 100%)", filter: "blur(22px)" }} />
      <div style={{ position: "absolute", left: spotX - 470, top: 780, width: 940, height: 420, borderRadius: "50%", background: `radial-gradient(closest-side, rgba(${rgb},${a * 1.2}), transparent)` }} />
      {Array.from({ length: 34 }, (_, i) => {
        const sp = 0.35 * (0.6 + (i % 4) * 0.2);
        const x = ((i * 157) % 1080) + 20 * Math.sin(tDust / 37 + i), y = ((((i * 263) % 1300) - tDust * sp) % 1300 + 1300) % 1300 + 380;
        const inLight = Math.max(0, 1 - Math.abs(x - spotX) / (w * 0.7));
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: 2 + (i % 3) * 2, height: 2 + (i % 3) * 2, borderRadius: 4, backgroundColor: cool > 0.5 ? "#D6E4FF" : "#FFE6CC", opacity: 0.06 + 0.5 * inLight }} />;
      })}
      <AbsoluteFill style={{ background: `radial-gradient(ellipse ${78 - 16 * vig}% ${66 - 12 * vig}% at 50% 56%, transparent 50%, rgba(0,0,0,${0.62 + 0.18 * vig}))` }} />
    </>
  );
};

/** Four slots under the keys: the chords so far, and the one your ear is waiting for. */
const Slots = ({ items, f, t, wait, fourth, twist }: { items: (string | null)[]; f: number; t: number; wait: boolean; fourth?: { label: string; at: number }; twist?: boolean }) => (
  <div style={{ position: "absolute", left: 80, right: 80, top: 1192, height: 112, display: "flex", gap: 24, justifyContent: "center" }}>
    {[0, 1, 2, 3].map((k) => {
      const last = k === 3, filled = last ? !!fourth && f >= fourth.at : items[k] !== null;
      const s = last && fourth && f >= fourth.at ? pop(f, fourth.at, 9, 260) : 1, d = last && fourth ? f - fourth.at : 99;
      const sq = d >= 0 && d < 20 ? 0.14 * Math.exp(-d / 5) * Math.cos(d * 0.9) : 0;
      const breathe = last && wait && !filled ? 1 + 0.05 * Math.sin(t / 3) : 1;
      const bg = last && filled ? (twist ? "#4C7DFF" : E.accent) : filled ? E.paper : "transparent";
      return (
        <div key={k} style={{ width: 196, height: 112, borderRadius: 20, border: `3px solid ${last ? (twist && filled ? "#4C7DFF" : E.accent) : E.paper}`, backgroundColor: bg,
          display: "flex", alignItems: "center", justifyContent: "center", fontSize: 56, fontWeight: 900, color: last && filled ? E.paper : filled ? E.ink : E.paper,
          scale: `${s * breathe * (1 + sq)} ${s * breathe * (1 - sq)}`, transformOrigin: "50% 100%", boxShadow: last && (wait || filled) ? `0 0 40px rgba(${twist && filled ? "76,125,255" : "255,74,28"},0.45)` : "none" }}>
          {last ? (filled ? fourth!.label : "?") : items[k] ?? ""}
        </div>
      );
    })}
  </div>
);

/** Reel 54: Your ear knows #1. 9:16, 60 fps, 36 s. */
export const Ear1Film = () => {
  const t = useCurrentFrame() / 2;
  const scene = t >= WHY ? 4 : t >= TURN ? 3 : t >= TWIST ? 2 : t >= ANS ? 1 : 0;
  const start = [0, ANS, TWIST, TURN, WHY][scene], f = t - start;
  const len = [HOOK, TWIST - ANS, TURN - TWIST, WHY - TURN, END - WHY][scene];
  const why = scene === 4;
  const frozen = t >= FREEZE && t < ANS;
  const tDust = t < FREEZE ? t : frozen ? FREEZE : t - (ANS - FREEZE);

  // which chord sounds now, and how long since it was struck
  const past = EVENTS.filter((e) => e.t <= t), now = past[past.length - 1], next = EVENTS.find((e) => e.t > t && e.change);
  const since = t - now.t, chord = now.c;
  const press: Record<number, number> = {}, lit: Record<number, string> = {};
  const twisted = t >= AM && t < TURN;
  if (!why) {
    TONES[chord].forEach((m) => { press[m] = 0.75 + 0.45 * Math.exp(-since / 4) * Math.cos(since * 0.9); lit[m] = twisted ? "#4C7DFF" : E.accent; });
    // anticipation: the next chord's new keys lift a little before they go down
    if (next && next.t - t < 6) TONES[next.c].forEach((m) => { if (!TONES[chord].includes(m)) press[m] = -0.35 * Math.sin((1 - (next.t - t) / 6) * Math.PI); });
  }

  // the light: warm; the freeze dims and narrows it; home floods it; the twist turns it into a cool spot
  const k = (xs: number[], ys: number[]) => interpolate(t, xs, ys, { easing: ease, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const lw = k([0, FREEZE, ANS - 1, ANS, ANS + 30, AM, AM + 8, TURN, TURN + 20], [620, 620, 380, 380, 900, 900, 340, 340, 640]);
  const la = k([0, FREEZE, ANS - 1, ANS, ANS + 40, AM, AM + 8, TURN, TURN + 20], [0.16, 0.16, 0.1, 0.34, 0.18, 0.18, 0.26, 0.26, 0.15]);
  const cool = k([0, FREEZE, ANS - 1, ANS, AM, AM + 8, TURN, TURN + 20], [0, 0, 0.35, 0, 0, 1, 1, 0]);
  const vig = k([0, FREEZE, ANS - 1, ANS, ANS + 20, AM, AM + 8, TURN, TURN + 20], [0, 0, 1, 1, 0, 0, 0.8, 0.8, 0]);
  const homeFlash = t >= ANS ? 0.24 * Math.exp(-(t - ANS) / 10) : 0;

  // camera: an eased angle per scene, a slow push in through the freeze, a punch on each chord change, sway always
  const turn = k([0, FREEZE, ANS, ANS + 20, TWIST, AM, AM + 14, TURN, TURN + 20], [-5, -2, -2, 5, 5, 5, -6, -6, 3]) + 0.8 * Math.sin(t / 27);
  const tiltX = k([0, ANS, ANS + 20, AM, AM + 14, TURN], [2, 2, 6, 6, 10, 4]) + 0.6 * Math.sin(t / 33);
  const changeAge = now.change ? since : 99;
  const zoom = (frozen ? 1 + 0.12 * ease(Math.min(1, (t - FREEZE) / (ANS - FREEZE))) : t < FREEZE ? 1.04 - 0.04 * (t / FREEZE) : 1.02) + 0.03 * Math.exp(-changeAge / 5);
  const glitch = t >= AM && t < AM + 18 ? Math.exp(-(t - AM) / 5) : 0;

  let title: ReactNode = null, stage: ReactNode = null;
  const head = (tag: ReactNode, body: ReactNode, key?: string) => (
    <div key={key} style={{ position: "absolute", left: 80, right: 80, top: 290, height: 270, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16, textAlign: "center" }}>
      <Mono c={E.accent} dot={E.accent}>{tag}</Mono>
      {body}
    </div>
  );
  const big = { fontSize: 120, fontWeight: 900, letterSpacing: -4, lineHeight: 1 } as const;

  if (scene === 0) {
    title = f < ASK - 2 ? (
      <div style={{ position: "absolute", left: 80, right: 80, top: 290, height: 270, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", fontSize: 108, fontWeight: 900, letterSpacing: -4, lineHeight: 1 }}>
        <div>Your brain can<br /><span style={{ color: E.accent }}>predict</span> music.</div>
      </div>
    ) : head("Guess before it plays", <div style={big}><Words f={f} at={ASK - 2} step={4} words={["What", "comes", <span key="n" style={{ color: E.accent }}>next?</span>, "👇"]} /></div>, "ask");
    // the countdown ring hangs over the frozen keys: 3, 2, 1
    const c0 = at(5), cd = Math.max(0, Math.min(3, (f - c0) / B)), n = 3 - Math.floor(cd);
    stage = f >= c0 - 10 && (
      <div style={{ position: "absolute", left: 540 - 72, top: 640, width: 144, height: 144, scale: String(pop(f, c0 - 10, 10, 220)) }}>
        <svg width={144} height={144}><circle cx={72} cy={72} r={62} fill="rgba(0,0,0,0.4)" stroke="rgba(255,255,255,0.25)" strokeWidth={8} />
          <circle cx={72} cy={72} r={62} fill="none" stroke={E.accent} strokeWidth={8} strokeLinecap="round" strokeDasharray={`${390 * (1 - cd / 3)} 390`} transform="rotate(-90 72 72)" /></svg>
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 64, fontWeight: 900, scale: String(1 + 0.2 * Math.exp(-((f - c0) % B) / 4)) }}>{n > 0 ? n : ""}</div>
      </div>
    );
  } else if (scene === 1) {
    title = head("Your ear wanted it", <div style={big}><Words f={f} at={V} step={4} words={[<span key="h">Home<span style={{ color: E.accent }}>.</span></span>]} /></div>);
    // the countdown ring becomes the HOME badge, and stamps onto the C chord
    const s = pop(f, 0, 9, 260), d = f, sq = d < 20 ? 0.18 * Math.exp(-d / 5) * Math.cos(d * 0.9) : 0;
    stage = (
      <div style={{ position: "absolute", left: kx(64) - 110, top: 690 + (1 - s) * -60, width: 220, height: 84, borderRadius: 42, backgroundColor: E.accent, display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: 40, fontWeight: 900, letterSpacing: 2, color: E.paper, scale: `${s * (1 + sq)} ${s * (1 - sq)}`, transformOrigin: "50% 100%", boxShadow: "0 0 40px rgba(255,74,28,0.6)" }}>HOME ✓</div>
    );
  } else if (scene === 2) {
    title = t < AM ? head("Same start", <div style={big}><Words f={f} at={V} step={4} words={["Again…"]} /></div>)
      : head("A minor, not C", (
        <div style={{ ...big, position: "relative" }}>
          {glitch > 0 && <div style={{ position: "absolute", inset: 0, color: "#FF2A55", translate: `${-14 * glitch}px 0px`, opacity: 0.7 }}>Plot twist.</div>}
          {glitch > 0 && <div style={{ position: "absolute", inset: 0, color: "#3BE3FF", translate: `${14 * glitch}px ${4 * glitch}px`, opacity: 0.7 }}>Plot twist.</div>}
          <div style={{ position: "relative", translate: `${(Math.round(t * 3) % 2 ? 6 : -6) * glitch}px 0px` }}>Plot twist<span style={{ color: "#4C7DFF" }}>.</span></div>
        </div>
      ), "twist");
    const s = t >= AM ? pop(t, AM, 9, 260) : 0;
    stage = s > 0 && (
      <div style={{ position: "absolute", left: kx(64) - 180, top: 690, width: 360, height: 84, borderRadius: 42, backgroundColor: "#4C7DFF", whiteSpace: "nowrap", display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: 36, fontWeight: 900, letterSpacing: 2, color: E.paper, scale: String(s), rotate: `${(1 - s) * -12}deg`, boxShadow: "0 0 40px rgba(76,125,255,0.6)" }}>ALMOST HOME</div>
    );
  } else if (scene === 3) {
    title = (
      <div style={{ position: "absolute", left: 80, right: 80, top: 300, height: 250, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 24 }}>
        <Mono c={E.accent} dot={E.accent}>Your turn · piano or guitar</Mono>
        <div style={{ display: "flex", gap: 24, scale: String(pop(f, 2, 12, 220)) }}>
          {[["C F G → C", "Home", E.accent], ["C F G → Am", "Twist", "#4C7DFF"]].map(([a, b, c]) => (
            <div key={a} style={{ width: 436, height: 168, borderRadius: 24, border: `3px solid ${c}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10 }}>
              <Mono c={c} size={24}>{b}</Mono>
              <div style={{ fontSize: 54, fontWeight: 900, letterSpacing: -1 }}>{a}</div>
            </div>
          ))}
        </div>
      </div>
    );
    stage = <div style={{ position: "absolute", right: 80, top: 640, padding: "12px 26px", borderRadius: 999, backgroundColor: E.paper, color: E.ink, fontSize: 30, fontWeight: 900, rotate: "6deg", scale: String(pop(f, 12, 10, 260)), boxShadow: "0 10px 30px rgba(0,0,0,0.4)" }}>Save this 🔖</div>;
  } else {
    // why: (1) G's B leans up a half step into C; (2) C and A minor share C and E
    const rows = [
      { word: "Home", rule: "G's B → C · ½ step up", lit: { 59: E.accent, 62: "#FFCDBD", 67: "#FFCDBD", 60: "#FFE3D6" } as Record<number, string>, labels: { 59: "B", 60: "C" }, at: CUE[1] - 4 },
      { word: "Twist", rule: "C and Am share C E", lit: { 60: E.accent, 64: E.accent, 67: "#FFCDBD", 69: "#C9D7FF" } as Record<number, string>, labels: { 60: "C", 64: "E", 67: "G", 69: "A" }, at: CUE[2] - 4 },
    ];
    stage = (
      <>
        {rows.map((r, n) => {
          const s = pop(f, r.at, 14, 200), arrow = n === 0 && f >= r.at + 10;
          const x1 = 400 + flatMid(55, 72, 59, 520), x2 = 400 + flatMid(55, 72, 60, 520), p = interpolate(f, [r.at + 10, r.at + 22], [0, 1], { easing: ease, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          return f < r.at ? null : (
            <div key={r.word} style={{ position: "absolute", left: 80, right: 80, top: 660 + n * 220, height: 150, opacity: Math.min(1, s * 1.5), translate: `${(1 - s) * -60}px 0px` }}>
              <div style={{ position: "absolute", left: 0, top: 10, display: "flex", alignItems: "baseline", gap: 16 }}>
                <Mono c={E.ink} size={22} style={{ opacity: 0.55 }}>{`0${n + 1}`}</Mono>
                <span style={{ fontSize: 60, fontWeight: 900, letterSpacing: -2 }}>{r.word}<span style={{ color: E.accent }}>.</span></span>
              </div>
              <Mono c={E.accent} size={20} style={{ position: "absolute", left: 4, top: 96 }}>{r.rule}</Mono>
              <FlatPiano from={55} to={72} top={10} left={400} width={520} h={140} lit={r.lit} labels={r.labels} white={KEY_WHITE} black={E.ink} edge={E.ink} ink={E.ink} />
              {arrow && <svg width={920} height={160} style={{ position: "absolute", left: -80, top: -40, overflow: "visible" }}>
                <path d={`M ${x1 + 80} 40 Q ${(x1 + x2) / 2 + 80} ${-10} ${x1 + 80 + (x2 - x1) * p} 40`} fill="none" stroke={E.accent} strokeWidth={5} strokeLinecap="round" />
              </svg>}
            </div>
          );
        })}
        <FollowCard f={f} at={CUE[2] + 60} next="Your ear knows #2" ink={E.ink} paper={KEY_WHITE} accent={E.accent} top={1150} />
      </>
    );
    title = (
      <div style={{ position: "absolute", left: 80, right: 80, top: 290, height: 270, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 20, opacity: interpolate(f, [10, 16], [0, 1], LINEAR) }}>
        <Mono c={E.accent} dot={E.accent}>Why it works · the pull to home</Mono>
        <div style={{ fontSize: 112, fontWeight: 900, letterSpacing: -4, lineHeight: 1, textAlign: "center" }}><Words f={f} at={12} step={3} words={["Here’s", <span key="w" style={{ color: E.accent }}>why.</span>]} /></div>
      </div>
    );
  }

  // the slots: numbers in the hook (no chord names in the first seconds), names once the answer lands
  const n3 = [0, B, FREEZE].filter((x) => t >= x).length;
  const slots = scene === 0 ? <Slots items={[n3 > 0 ? "1" : null, n3 > 1 ? "2" : null, n3 > 2 ? "3" : null]} f={f} t={t} wait={frozen} />
    : scene === 1 ? <Slots items={["C", "F", "G"]} f={f} t={t} wait={false} fourth={{ label: "C", at: 0 }} />
    : scene === 2 ? <Slots items={["C", t >= TWIST + at(3) ? "F" : null, t >= TWIST + at(4) ? "G" : null]} f={t} t={t} wait={t >= TWIST + at(4)} fourth={{ label: "Am", at: AM }} twist />
    : null;

  const cap = scene === 0 ? { text: script[0].show, f, len, voice: HOOK_VOICE + sec(0) }
    : scene === 1 ? { text: script[1].show, f, len, voice: V + sec(1) }
    : scene === 2 && t < AM ? { text: script[2].show, f, len: AM - TWIST, voice: V + sec(2) }
    : scene === 2 ? { text: script[3].show, f: t - AM, len: TURN - AM, voice: 8 + sec(3) }
    : scene === 3 ? { text: script[4].show, f, len, voice: V + sec(4) }
    : { text: script[5].show, f, len, voice: WHY_VOICE + sec(5) };
  const S = ({ x, name, volume }: { x: number; name: string; volume: number }) => <Sequence from={Math.max(0, Math.round(x * 2))} durationInFrames={120} layout="none"><Audio src={staticFile(`sfx/${name}.wav`)} volume={volume} /></Sequence>;
  const VO = ({ x, n }: { x: number; n: number }) => <Sequence from={Math.round(x * 2)} layout="none"><Audio src={staticFile(`vertical/ear1/vo-${n}.wav`)} volume={0.95} /></Sequence>;

  return (
    <AbsoluteFill style={{ color: why ? E.ink : E.paper, fontFamily: sans, overflow: "hidden" }}>
      <Ground c={E.ink} frame={tDust} />
      {why ? <WhyGround f={f} frame={t} /> : <Light t={t} tDust={tDust} w={lw} a={la * (frozen ? 0.85 + 0.3 * noise(t) * 0.5 : 1)} cool={cool} vig={vig} />}
      {homeFlash > 0 && !why && <AbsoluteFill style={{ background: `radial-gradient(900px 760px at 50% 60%, rgba(255,170,90,${homeFlash}), transparent 70%)` }} />}
      {!why && <Ghost c={E.paper} size={900} style={{ left: 0, right: 0, top: 240 + turn * 3, textAlign: "center", opacity: 0.045, translate: `${-turn * 8}px 0px` }}>{scene === 2 && t >= AM ? "!" : "?"}</Ghost>}
      {title}
      {!why && (
        <div style={{ position: "absolute", inset: 0, perspective: 1600, perspectiveOrigin: "50% 55%" }}>
          <div style={{ position: "absolute", inset: 0, transformOrigin: "540px 960px", transform: `rotateY(${turn}deg) rotateX(${tiltX}deg) scale(${zoom})` }}>
            <RealKeys {...KEYS} lit={lit} labels={scene === 0 ? {} : Object.fromEntries(Object.keys(lit).map((m) => [m, NAMES[+m]]))} press={press} />
            {frozen && [0, 1].map((i) => {
              const p = (((t - FREEZE) / 40 + i * 0.5) % 1);
              return <div key={i} style={{ position: "absolute", left: kx(62) - 60 - 260 * p, top: KEYS.top + 40 - 60 - 120 * p, width: 120 + 520 * p, height: 120 + 240 * p, borderRadius: "50%", border: `3px solid rgba(255,74,28,${0.6 * (1 - p)})` }} />;
            })}
          </div>
        </div>
      )}
      {slots}
      {stage}
      {scene === 3 && <CircleWipe f={f} at={len - 12} x={540} y={450} c={E.accent} dur={12} />}
      {!why && [[140, 1500, 90], [930, 560, 120], [1010, 1280, 70], [60, 760, 60]].map(([x, y, r], i) => (
        <div key={i} style={{ position: "absolute", left: x - r - turn * 22 + 30 * Math.sin(tDust / 60 + i), top: y - r + 20 * Math.cos(tDust / 70 + i), width: r * 2, height: r * 2, borderRadius: r, background: "radial-gradient(circle, rgba(255,190,130,0.10), transparent 70%)", filter: "blur(6px)" }} />
      ))}

      <EdHeader tag="YOUR EAR KNOWS #1" note={["guess first 👇", "home", "plot twist", "your turn 🎹", "the answer ↓"][scene]} chapters={["Guess", "Home", "Twist", "Your turn", "Why"]} chapter={scene} progress={(f + 1) / len} dark={!why} />
      <EdCaption dark={!why} {...cap} />

      {/* sound: 90 bpm piano and drums; the drums cut on G (the freeze), C lands with a sub hit; the twist with a glitch */}
      <Audio src={staticFile("vertical/ear1/seg-song.wav")} volume={(v) => (v / 2 < HOOK_VOICE ? 0.85 : v / 2 >= WHY ? 0.38 : 0.5) * Math.min(1, (END * 2 - v) / 50)} />
      <S x={0} name="impact" volume={0.3} />
      <S x={0} name="sub" volume={0.3} />
      <VO x={HOOK_VOICE} n={1} />
      <S x={ASK - 2} name="pop" volume={0.26} />
      {[5, 6, 7].map((b) => <S key={b} x={at(b)} name="tick" volume={0.16} />)}
      <S x={ANS} name="sub" volume={0.45} />
      <S x={ANS} name="impact" volume={0.3} />
      <VO x={ANS + V} n={2} />
      {[TWIST, TURN].map((x) => <S key={x} x={x - 8} name="whoosh" volume={0.2} />)}
      <VO x={TWIST + V} n={3} />
      <S x={AM} name="glitch" volume={0.28} />
      <S x={AM} name="impact" volume={0.2} />
      <VO x={TWIST_VOICE} n={4} />
      <VO x={TURN + V} n={5} />
      <S x={WHY - 30} name="riser" volume={0.18} />
      <VO x={WHY + WHY_VOICE} n={6} />
      <S x={WHY + CUE[1] + 6} name="tick" volume={0.2} />
      <S x={WHY + CUE[2] + 60 + 24} name="pop" volume={0.3} />
    </AbsoluteFill>
  );
};

/** Cover, inside the 3:4 crop (y 240–1680). */
export const Ear1Cover = () => (
  <AbsoluteFill style={{ color: E.paper, fontFamily: sans }}>
    <Ground c={E.ink} frame={3} />
    <AbsoluteFill style={{ background: "radial-gradient(800px 620px at 50% 60%, rgba(255,150,70,0.18), transparent 70%)" }} />
    <div style={{ position: "absolute", left: 80, right: 80, top: 300, display: "flex", flexDirection: "column", alignItems: "center", gap: 36 }}>
      <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
        <div style={{ padding: "12px 28px", borderRadius: 999, fontSize: 34, fontWeight: 900, color: E.ink, backgroundColor: E.paper }}>YOUR EAR KNOWS #1</div>
        <div style={{ padding: "10px 24px", borderRadius: 999, border: `3px solid ${E.paper}` }}><Mono c={E.paper} dot={E.good} size={30}>Easy</Mono></div>
      </div>
      <div style={{ fontSize: 112, fontWeight: 900, letterSpacing: -4, lineHeight: 0.98, textAlign: "center" }}>Your brain can<br /><span style={{ color: E.accent }}>predict</span> music.</div>
    </div>
    <RealKeys {...KEYS} top={900} lit={{ 59: E.accent, 62: E.accent, 67: E.accent }} labels={{}} />
    <div style={{ position: "absolute", left: 80, right: 80, top: 1300, display: "flex", gap: 24, justifyContent: "center" }}>
      {["1", "2", "3", "?"].map((x, i) => <div key={x} style={{ width: 160, height: 100, borderRadius: 20, border: `3px solid ${i === 3 ? E.accent : E.paper}`, backgroundColor: i < 3 ? E.paper : "transparent", color: i < 3 ? E.ink : E.paper, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 50, fontWeight: 900 }}>{x}</div>)}
    </div>
    <div style={{ position: "absolute", left: 80, right: 80, top: 1480, display: "flex", justifyContent: "center" }}><Mono c={E.paper} dot={E.accent} size={32}>What comes next?</Mono></div>
  </AbsoluteFill>
);
