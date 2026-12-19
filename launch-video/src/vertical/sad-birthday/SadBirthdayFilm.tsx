import { Audio } from "@remotion/media";
import type { ReactNode } from "react";
import { AbsoluteFill, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { LINEAR, sans } from "../../theme";
import { pop, Words } from "../aurora";
import { CircleWipe, FlatPiano, FollowCard, Ghost, Ground, Mono, SlotRoll } from "../motion";
import { E, EdCaption, EdHeader, KEY_WHITE, WhyGround } from "../editorial";
import { keyMid, RealKeys } from "../keys3d";
import { ANS_AT, ANSWER, ASK, ASKING, B, chordAt, CUE, HAPPY, HAPPY_AT, HOOK, HOOK_VOICE, LAND, NAMES, NOTE_AT, now, PLAY, SAD, SAD_AT, SAD_BIRTHDAY_FRAMES, WHY, WHY_VOICE } from "./SadBirthdayReel";
import script from "./script.json";
import timing from "./timing.json";

// Reel 48 remake, "The candle" (the director's method, REEL-VIRAL §7d): one birthday candle on the piano is the key
// light. Happy: a tall warm flame, embers fly from each key into its note chip. Sad: the flame shrinks, the light turns
// cool and smoke curls up. The answer: both A chips drop heavily into the A♭ slots. Same tune, voice and 100 bpm waltz
// as reel 48. Rendered at 60 fps; timing is in 30 fps units (t = frame / 2).

const sec = (i: number) => Math.ceil(timing[i].seconds * 30);
const ease = Easing.inOut(Easing.cubic);
const KEYS = { from: 60, to: 76, width: 880, left: 100, top: 812, height: 210, tilt: 22 };
const kx = (m: number) => KEYS.left + keyMid(60, 76, m, 880);
const FX = 540, FY = 700, FY0 = FY, CANDLE_BASE = 830; // flame base and where the candle stands on the key bed
const ROW = [1104, 1224], CHIP = 72, CW = (920 - 11 * 8) / 12, cx = (k: number) => 80 + k * (CW + 8) + CW / 2;
const EMBER = 6; // an ember flies from the key to its chip, which pops when it lands
const noise = (t: number) => 0.5 + (Math.sin(t * 1.9) + Math.sin(t * 3.7 + 1) + Math.sin(t * 6.1 + 2)) / 6;
const ANGLES: [number, number][] = [[0, 6], [-5, 0], [5, 8], [0, 4]]; // camera turn and extra tilt per scene

/** The candle: a striped birthday candle with a flame that flickers, sways and gutters; `cool` 0 to 1 shrinks and cools it. */
const Candle = ({ t, cool, gust }: { t: number; cool: number; gust: number }) => {
  const n = noise(t), h = (96 - 30 * cool) * (0.9 + 0.2 * n) * (1 + 0.25 * gust), sway = 4 * Math.sin(t / 7) + 3 * (n - 0.5) + 6 * gust;
  const outer = cool > 0.5 ? "#7FA8FF" : "#FF8A2A";
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible", pointerEvents: "none" }}>
      <defs>
        <linearGradient id="flame" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor={outer} /><stop offset="0.35" stopColor="#FFC04D" /><stop offset="0.7" stopColor="#FFF1C2" /><stop offset="1" stopColor="#FFFFFF" stopOpacity="0.6" /></linearGradient>
        <filter id="fblur"><feGaussianBlur stdDeviation="2" /></filter>
        <filter id="fhalo"><feGaussianBlur stdDeviation="16" /></filter>
        <pattern id="stripe" width="44" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(-30)"><rect width="44" height="22" fill="#FFF4E0" /><rect width="44" height="9" fill={E.accent} /></pattern>
      </defs>
      <rect x={FX - 20} y={FY + 6} width={40} height={CANDLE_BASE - FY - 6} rx={6} fill="url(#stripe)" />
      <rect x={FX - 20} y={FY + 6} width={14} height={CANDLE_BASE - FY - 6} rx={6} fill="#FFF" opacity={0.25} />
      <line x1={FX} y1={FY + 8} x2={FX + sway * 0.1} y2={FY - 8} stroke="#2A1A10" strokeWidth={4} strokeLinecap="round" />
      <ellipse cx={FX + sway * 0.4} cy={FY - h * 0.45} rx={34} ry={h * 0.7} fill="#FFB347" opacity={0.5 - 0.3 * cool} filter="url(#fhalo)" />
      <path d={`M ${FX - 14} ${FY - 4} C ${FX - 18} ${FY - h * 0.45}, ${FX + sway - 4} ${FY - h * 0.7}, ${FX + sway} ${FY - h} C ${FX + sway + 4} ${FY - h * 0.7}, ${FX + 18} ${FY - h * 0.45}, ${FX + 14} ${FY - 4} Q ${FX} ${FY + 8} ${FX - 14} ${FY - 4} Z`}
        fill="url(#flame)" filter="url(#fblur)" />
      <ellipse cx={FX} cy={FY - 8} rx={6} ry={10} fill={cool > 0.5 ? "#3D5BBF" : "#4A6BFF"} opacity={0.7} />
    </svg>
  );
};

/** The candle's light: a warm (or cool) glow, a pool on the keys, smoke when it is sad, rising embers, dust and a vignette. */
const Light = ({ t, cool, gust, dy }: { t: number; cool: number; gust: number; dy: number }) => {
  const FY = FY0 + dy;
  const n = noise(t * 1.4), a = (0.34 - 0.16 * cool) * (0.85 + 0.3 * n) + 0.15 * gust;
  const rgb = cool > 0 ? `${Math.round(255 - 110 * cool)},${Math.round(190 - 10 * cool)},${Math.round(110 + 140 * cool)}` : "255,190,110";
  const smoke = Array.from({ length: 9 }, (_, i) => {
    const age = ((t + i * 11) % 99) / 99, x = FX + Math.sin(age * 7 + i) * 60 * age, y = FY - 100 - age * 460, s = 24 + age * 120;
    return <div key={i} style={{ position: "absolute", left: x - s, top: y - s, width: s * 2, height: s * 2, borderRadius: "50%", background: "radial-gradient(closest-side, rgba(200,210,230,0.5), transparent)", opacity: (1 - age) * 0.32 * cool, filter: "blur(10px)" }} />;
  });
  const embers = Array.from({ length: 10 }, (_, i) => {
    const age = ((t * (0.8 + (i % 3) * 0.2) + i * 17) % 80) / 80, x = FX + Math.sin(age * 5 + i * 2) * 50 * age + (i % 2 ? 1 : -1) * age * 40, y = FY - 60 - age * 380;
    return <div key={i} style={{ position: "absolute", left: x - 3, top: y - 3, width: 6, height: 6, borderRadius: 4, backgroundColor: "#FFD9A0", boxShadow: "0 0 10px 3px rgba(255,140,40,0.6)", opacity: (1 - age) * (1 - cool) * 0.9 }} />;
  });
  const dust = Array.from({ length: 30 }, (_, i) => {
    const x = ((i * 157) % 1080) + 18 * Math.sin(t / 41 + i), y = ((((i * 263) % 1200) - t * (0.25 + (i % 4) * 0.1)) % 1200 + 1200) % 1200 + 400;
    const near = Math.max(0, 1 - Math.hypot(x - FX, y - FY) / 700);
    return <div key={i} style={{ position: "absolute", left: x, top: y, width: 2 + (i % 3) * 2, height: 2 + (i % 3) * 2, borderRadius: 4, backgroundColor: "#FFE6CC", opacity: 0.05 + 0.45 * near }} />;
  });
  return (
    <>
      <AbsoluteFill style={{ background: `radial-gradient(900px 820px at ${FX}px ${FY - 40}px, rgba(${rgb},${a}), transparent 72%)` }} />
      <div style={{ position: "absolute", left: FX - 520, top: 820 + dy, width: 1040, height: 360, borderRadius: "50%", background: `radial-gradient(closest-side, rgba(${rgb},${a * 0.7}), transparent)` }} />
      {dust}
      {smoke}
      {embers}
      <AbsoluteFill style={{ background: `radial-gradient(ellipse ${74 - 10 * cool}% ${60 - 8 * cool}% at 50% 46%, transparent 48%, rgba(0,0,0,${0.6 + 0.2 * cool}))` }} />
    </>
  );
};

/** A row of twelve chips; each pops in when its ember lands (`f` units into the version), or all of them if `full`. */
const Row = ({ notes, f, full, top, label, chord, hide }: { notes: number[]; f: number; full?: boolean; top: number; label: string; chord?: string; hide?: number[] }) => (
  <>
    <Mono c={E.paper} size={18} style={{ position: "absolute", left: 80, top: top - 30, opacity: 0.6 }}>{label}</Mono>
    {chord && <Mono c={E.paper} size={18} style={{ position: "absolute", right: 80, top: top - 30, opacity: 0.6 }}>{`Chord: ${chord}`}</Mono>}
    <div style={{ position: "absolute", left: 80, top, display: "flex", gap: 8 }}>
      {notes.map((m, k) => {
        const at = NOTE_AT[k] + EMBER, s = full ? 1 : pop(f, at, 12, 220), changed = m === 68, playing = !full && now(f - EMBER) === k;
        const squash = changed && !full && f >= at ? Math.exp(-(f - at) / 5) : 0; // the A♭ lands heavy
        return (
          <div key={k} style={{ width: CW, height: CHIP, borderRadius: 14, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 30, fontWeight: 900,
            border: `3px solid ${changed ? E.accent : E.paper}`, backgroundColor: changed ? E.accent : playing ? E.paper : "rgba(255,255,255,0.04)", color: changed || !playing ? E.paper : E.ink,
            boxShadow: playing || changed ? `0 0 26px rgba(255,${changed ? 74 : 200},${changed ? 28 : 140},0.45)` : "none",
            scale: `${Math.max(0, s) * (1 + 0.14 * squash)} ${Math.max(0, s) * (1 - 0.18 * squash)}`, opacity: hide?.includes(k) ? 0 : full || f >= at ? 1 : 0 }}>{NAMES[m]}</div>
        );
      })}
    </div>
  </>
);

/** Reel 48 remake. 9:16, 60 fps, 37.8 s. */
export const SadBirthdayFilm = () => {
  const t = useCurrentFrame() / 2;
  const scene = t >= WHY ? 4 : t >= ANS_AT ? 3 : t >= SAD_AT ? 2 : t >= HAPPY_AT ? 1 : 0;
  const start = [0, HAPPY_AT, SAD_AT, ANS_AT, WHY][scene], f = t - start;
  const len = [HOOK, PLAY, PLAY, ANSWER, SAD_BIRTHDAY_FRAMES - WHY][scene];
  const asking = scene === 0 && f >= ASKING;
  const why = scene === 4;

  // the light: warm in the hook and the happy version, cooling through the sad one, half way back for the answer
  const cool = [0.2, 0, ease(Math.min(1, f / 30)), 0.6 - 0.3 * ease(Math.min(1, Math.max(0, f - LAND) / 20)), 0][scene];
  const gust = scene <= 3 ? Math.exp(-f / 6) * (scene === 0 ? 0 : 1) : 0; // the flame jumps at each new section

  // keys: the tune note sinks with a little overshoot; the next different key lifts just before it (anticipation)
  const tune = scene === 1 ? HAPPY : SAD, i = scene <= 2 ? now(f) : -1, playing = i >= 0 && !(scene === 0 && i > 5) ? tune[i] : undefined;
  const since = i >= 0 ? f - NOTE_AT[i] : 99;
  const press: Record<number, number> = {}, lit: Record<number, string> = {};
  if (playing && since < 2 * B) { press[playing] = 0.75 + 0.4 * Math.exp(-since / 4) * Math.cos(since * 0.9); lit[playing] = E.accent; }
  const nxt = i >= 0 && i < 11 ? tune[i + 1] : undefined, toNext = i >= 0 && i < 11 ? NOTE_AT[i + 1] - f : 99;
  if (nxt && nxt !== playing && toNext < 4 && !(scene === 0 && i >= 5)) press[nxt] = -0.3 * Math.sin((1 - toNext / 4) * Math.PI);
  if (scene === 3 && f >= LAND) { lit[68] = E.accent; press[68] = 0.7 + 0.4 * Math.exp(-(f - LAND) / 4); }

  const ang = ANGLES[Math.min(scene, 3)], prev = scene > 0 ? ANGLES[scene - 1] : ANGLES[0], mix = ease(Math.min(1, f / 16));
  const lift = scene === 0 ? 130 : scene === 1 ? 130 * (1 - mix) : 0; // the hook has no chip rows: centre the piano, then rise to make room

  // embers: from the key that just sounded, an arc down into that note's chip (the versions only)
  const embers: ReactNode[] = scene === 1 || scene === 2 ? tune.flatMap((m, k) => {
    const d = f - NOTE_AT[k];
    if (d < 0 || d > EMBER + 1) return [];
    return [0, 1, 2].map((n) => {
      const u = Easing.inOut(Easing.quad)(Math.max(0, Math.min(1, (d - n * 0.8) / EMBER)));
      const x0 = kx(m), y0 = 880 + lift, x1 = cx(k), y1 = ROW[scene - 1] + CHIP / 2;
      const x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u - Math.sin(u * Math.PI) * 120;
      return <div key={`${k}-${n}`} style={{ position: "absolute", left: x - 7 + n, top: y - 7 + n, width: 14 - n * 2, height: 14 - n * 2, borderRadius: 8, backgroundColor: "#FFE2B8", boxShadow: `0 0 18px 6px rgba(255,${scene === 2 ? 120 : 140},${scene === 2 ? 120 : 40},0.55)`, opacity: d - n * 0.8 < 0 ? 0 : 1 - 0.6 * u }} />;
    });
  }) : [];

  // camera: an eased new angle per scene, a slow push in (deepest in the sad one), a kick on the bar lines, sway always
  const turn = prev[0] + (ang[0] - prev[0]) * mix + 0.8 * Math.sin(t / 29), tiltX = prev[1] + (ang[1] - prev[1]) * mix + 0.6 * Math.sin(t / 37);
  const kick = scene <= 2 ? [0, B, 4 * B, 7 * B, 10 * B].filter((h) => f >= h).map((h) => 0.02 * Math.exp(-(f - h) / 5)).pop() ?? 0 : 0;
  const zoom = [1 + 0.04 * (f / HOOK), 1.02, 1.0 + 0.07 * ease(Math.min(1, f / PLAY)), 1.04, 1][scene] + kick;

  // the answer: both A chips leave the happy row and drop, heavy, into the A♭ slots
  const fall = scene === 3 ? Easing.in(Easing.quad)(Math.max(0, Math.min(1, (f - (LAND - 8)) / 8))) : 0;
  const landed = scene === 3 && f >= LAND, thud = landed ? Math.exp(-(f - LAND) / 5) : 0;

  let title: ReactNode = null, stage: ReactNode = null;
  if (scene === 0) {
    title = !asking ? (
      <>
        <Ghost c={E.paper} size={760} style={{ left: 0, right: 0, top: 170, textAlign: "center", opacity: 0.06 }}>?</Ghost>
        <div style={{ position: "absolute", left: 80, right: 80, top: 290, height: 270, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", fontSize: 104, fontWeight: 900, letterSpacing: -4, lineHeight: 1 }}>
          <div>Know this song?<br />Not like <span style={{ color: E.accent }}>this.</span></div>
        </div>
      </>
    ) : (
      <div style={{ position: "absolute", left: 80, right: 80, top: 290, height: 270, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 20 }}>
        <Mono c={E.accent} dot={E.accent}>Comment a number</Mono>
        <div style={{ fontSize: 104, fontWeight: 900, letterSpacing: -4, lineHeight: 1, textAlign: "center" }}><Words f={f} at={ASKING} step={3} words={["How", "many", <span key="c" style={{ color: E.accent }}>changed?</span>, "👇"]} /></div>
      </div>
    );
  } else if (scene <= 2) {
    const word = scene === 1 ? "Happy" : "Sad";
    title = (
      <div style={{ position: "absolute", left: 80, right: 80, top: 290, height: 270, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16 }}>
        <Mono c={E.paper} dot={E.accent}>{`Version 0${scene} / 02 · ${scene === 1 ? "C major" : "C minor"}`}</Mono>
        <div style={{ fontSize: 168, fontWeight: 900, letterSpacing: -6, lineHeight: 1 }}><Words f={f} at={2} step={4} words={[<>{word}<span key="d" style={{ color: E.accent }}>.</span></>]} /></div>
      </div>
    );
  } else if (scene === 3) {
    title = (
      <div style={{ position: "absolute", left: 80, right: 80, top: 296, display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
        <Mono c={E.paper} dot={E.accent}>How many changed?{landed && <span style={{ color: E.accent }}> · A → A♭</span>}</Mono>
        <SlotRoll id="count" words={["?", "5", "4", "3", "2", <>1<span key="d" style={{ color: E.accent }}>.</span></>]} f={f} at={4} land={LAND} size={190} color={E.paper} hit={E.paper} style={{ width: 920 }} />
      </div>
    );
    stage = [2, 8].map((k) => (
      <div key={k} style={{ position: "absolute", left: cx(k) - CW / 2, top: ROW[0] + (ROW[1] - ROW[0]) * fall, width: CW, height: CHIP, borderRadius: 14, display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: 30, fontWeight: 900, border: `3px solid ${E.accent}`, backgroundColor: landed ? E.accent : E.ink, color: E.paper, boxShadow: `0 0 ${20 + 30 * thud}px rgba(255,74,28,0.6)`,
        scale: `${1 + 0.16 * thud} ${1 - 0.22 * thud}`, transformOrigin: "50% 100%" }}>{landed ? "A♭" : "A"}</div>
    ));
  } else {
    const rows = [
      { word: "Chord", rule: "C major → C minor", keys: [60, 63, 67], moved: 63, at: CUE[1] - 4 },
      { word: "Tune", rule: "A → A♭", keys: [68], moved: 68, at: CUE[2] - 4 },
    ];
    stage = (
      <>
        {rows.map((r, k) => {
          const s = pop(f, r.at, 14, 200);
          const litRow: Record<number, string> = {};
          r.keys.forEach((m) => (litRow[m] = m === r.moved ? E.accent : "#FFCDBD"));
          return f < r.at ? null : (
            <div key={r.word} style={{ position: "absolute", left: 80, right: 80, top: 660 + k * 200, height: 140, opacity: Math.min(1, s * 1.5), translate: `${(1 - s) * -60}px 0px` }}>
              <div style={{ position: "absolute", left: 0, top: 10, display: "flex", alignItems: "baseline", gap: 16 }}>
                <Mono c={E.ink} size={22} style={{ opacity: 0.55 }}>{`0${k + 1}`}</Mono>
                <span style={{ fontSize: 60, fontWeight: 900, letterSpacing: -2 }}>{r.word}<span style={{ color: E.accent }}>.</span></span>
              </div>
              <Mono c={E.accent} size={20} style={{ position: "absolute", left: 4, top: 96 }}>{r.rule}</Mono>
              <FlatPiano from={60} to={71} top={0} left={400} width={520} h={140} lit={litRow}
                labels={Object.fromEntries(r.keys.map((m) => [m, NAMES[m]]))} white={KEY_WHITE} black={E.ink} edge={E.ink} ink={E.ink} />
            </div>
          );
        })}
        <FollowCard f={f} at={CUE[2] + 30} next="Same song, but sad #3" ink={E.ink} paper={KEY_WHITE} accent={E.accent} top={1140} />
      </>
    );
    title = (
      <div style={{ position: "absolute", left: 80, right: 80, top: 290, height: 270, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 20, opacity: interpolate(f, [10, 16], [0, 1], LINEAR) }}>
        <Mono c={E.accent} dot={E.accent}>Why it works</Mono>
        <div style={{ fontSize: 112, fontWeight: 900, letterSpacing: -4, lineHeight: 1, textAlign: "center" }}><Words f={f} at={12} step={3} words={["Here’s", <span key="w" style={{ color: E.accent }}>why.</span>]} /></div>
      </div>
    );
  }

  const cap = scene === 0 ? { text: script[0].show, f, len, voice: HOOK_VOICE + sec(0) }
    : scene === 3 && f < LAND ? { text: "How many notes *changed?*", f, len: LAND, voice: 20 }
    : scene === 3 ? { text: script[3].show, f: f - LAND, len: ANSWER - LAND, voice: sec(3) }
    : { text: script[scene].show, f, len, voice: sec(scene) + (why ? WHY_VOICE : 2) };
  const part = ["hook", "happy", "sad"][scene];

  const S = ({ x, name, volume }: { x: number; name: string; volume: number }) => <Sequence from={Math.max(0, Math.round(x * 2))} durationInFrames={120} layout="none"><Audio src={staticFile(`sfx/${name}.wav`)} volume={volume} /></Sequence>;
  const H = ({ x, midis, volume }: { x: number; midis: number[]; volume: number }) => <Sequence from={Math.round(x * 2)} durationInFrames={96} layout="none">{midis.map((m) => <Audio key={m} src={staticFile(`notes/${m}.wav`)} volume={volume / Math.sqrt(midis.length)} />)}</Sequence>;
  const V = ({ x, n }: { x: number; n: number }) => <Sequence from={Math.round(x * 2)} layout="none"><Audio src={staticFile(`vertical/sad-birthday/vo-${n}.wav`)} volume={n === 2 || n === 3 ? 0.9 : 0.95} /></Sequence>;

  return (
    <AbsoluteFill style={{ color: why ? E.ink : E.paper, fontFamily: sans, overflow: "hidden" }}>
      <Ground c={E.ink} frame={t} />
      {why ? <WhyGround f={f} frame={t} /> : <Light t={t} cool={cool} gust={gust} dy={lift} />}
      {title}
      {!why && (
        <div style={{ position: "absolute", inset: 0, perspective: 1600, perspectiveOrigin: "50% 50%" }}>
          <div style={{ position: "absolute", inset: 0, transformOrigin: "540px 860px", transform: `translateY(${lift}px) rotateY(${turn}deg) rotateX(${tiltX}deg) scale(${zoom})` }}>
            <RealKeys {...KEYS} lit={lit} labels={Object.fromEntries(Object.keys(lit).map((m) => [m, NAMES[+m]]))} press={press} />
            <Candle t={t} cool={cool} gust={gust} />
          </div>
        </div>
      )}
      {(scene === 1 || scene === 2 || scene === 3) && <Row notes={HAPPY} f={scene === 1 ? f : 0} full={scene > 1} top={ROW[0]} label="Happy" chord={scene === 1 ? chordAt(part, f) : undefined} hide={scene === 3 ? [2, 8] : undefined} />}
      {(scene === 2 || scene === 3) && <Row notes={SAD} f={scene === 2 ? f : 0} full={scene > 2} top={ROW[1]} label="Sad" chord={scene === 2 ? chordAt(part, f) : undefined} hide={scene === 3 ? [2, 8] : undefined} />}
      {embers}
      {stage}
      {scene === 3 && <CircleWipe f={f} at={ANSWER - 12} x={540} y={450} c={E.accent} dur={12} />}

      <EdHeader tag="SAME SONG, BUT SAD #2" note={why ? "the answer ↓" : "comment a number 👇"} chapters={["Start", "Happy", "Sad", "Answer", "Why"]} chapter={scene} progress={(f + 1) / len} dark={!why} />
      <EdCaption dark={!why} {...cap} />

      {/* sound: reel 48's 100 bpm waltz and voice, every cue on its exact frame at 60 fps */}
      <Audio src={staticFile("vertical/sad-birthday/seg-song.wav")} volume={(v) => (v / 2 < HOOK ? 0.6 : v / 2 >= ANS_AT ? 0.38 : 0.62) * Math.min(1, (SAD_BIRTHDAY_FRAMES * 2 - v) / 50)} />
      <V x={HOOK_VOICE} n={1} />
      <S x={ASK} name="pop" volume={0.3} />
      {[HAPPY_AT, SAD_AT, ANS_AT, WHY].map((at) => <S key={at} x={at - 10} name="whoosh" volume={0.26} />)}
      <V x={HAPPY_AT} n={2} />
      <V x={SAD_AT} n={3} />
      {[8, 14, 20, 27, 34, 42].map((d) => <S key={d} x={ANS_AT + d} name="tick" volume={0.1} />)}
      <S x={ANS_AT + LAND} name="impact" volume={0.3} />
      <V x={ANS_AT + LAND + 1} n={4} />
      <H x={ANS_AT + LAND + 2 * B} midis={[69]} volume={0.3} />
      <H x={ANS_AT + LAND + 3 * B} midis={[68]} volume={0.34} />
      <V x={WHY + WHY_VOICE} n={5} />
      <H x={WHY + CUE[1]} midis={[48, 60, 64, 67]} volume={0.24} />
      <H x={WHY + CUE[1] + 3 * B} midis={[48, 60, 63, 67]} volume={0.26} />
      <H x={WHY + CUE[2]} midis={[68]} volume={0.26} />
      <S x={WHY + CUE[2] + 30 + 24} name="pop" volume={0.3} />
    </AbsoluteFill>
  );
};
