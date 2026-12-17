import { Audio } from "@remotion/media";
import type { ReactNode } from "react";
import { AbsoluteFill, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { LINEAR, OUT, sans } from "../../theme";
import { Hit } from "../kit";
import { pop, punch, Sfx, Words } from "../aurora";
import { Callout, CircleWipe, FlatPiano, flatMid, FollowCard, Ghost, Ground, Mono, SlotRoll } from "../motion";
import { Cards, E, EdCaption, EdHeader, EdPiano, KEY_WHITE, tone, WhyGround } from "../editorial";
import script from "./script.json";
import timing from "./timing.json";

// Reel 47, Movie sounds #2 (editorial, the reel 37 format): three sounds film scores lean on. Dream: the whole-tone
// scale (C D E F♯ G♯ A♯, every step two keys, so no note sounds like home). Wonder: D major over C (C Lydian; its F♯
// is the raised 4th). Sad scene: A minor to F (i to ♭VI; A and C stay, E moves up to F). The scene names are the usual
// film associations, not rules (OWNER REVIEW). One 120 bpm song (a beat is 15 frames); every sound sits on the grid.

const B = 15;
const RUN = [60, 62, 64, 66, 68, 70, 72];
type Ev = [beat: number, keys: number[], reset: boolean];
const chordEv = (b: number, keys: number[]): Ev => [b, keys, true];
const runEv = (from: number, step: number, n = 7): Ev[] => RUN.slice(0, n).map((m, i) => [from + i * step, [m], i === 0]);
const C_ = [60, 64, 67], DC = [60, 62, 66, 69], AM = [60, 64, 69], F_ = [60, 65, 69];
const SCENES = [
  { word: "Dream", name: "Whole-tone scale", ev: [...runEv(0, 0.5), ...runEv(8, 0.5)], keep: RUN, moved: [66, 68, 70] },
  { word: "Wonder", name: "D major over C", ev: [0, 8].flatMap((s) => [chordEv(s, C_), chordEv(s + 2, DC)]), keep: DC, moved: [66] },
  { word: "Sad scene", name: "A minor → F", ev: [0, 8].flatMap((s) => [chordEv(s, AM), chordEv(s + 2, F_)]), keep: F_, moved: [65] },
];
const HOOK_EV: Ev[] = [...runEv(0, 0.25, 6), chordEv(1.5, DC), chordEv(2.5, AM), chordEv(3.5, F_)];
const NAMES: Record<number, string> = { 60: "C", 62: "D", 64: "E", 65: "F", 66: "F♯", 67: "G", 68: "G♯", 69: "A", 70: "A♯", 72: "C" };
const DECOYS = [["Chase", "Horror", "Comedy", "Romance", "Battle"], ["Horror", "Chase", "Comedy", "Battle", "Sad"], ["Comedy", "Chase", "Hero", "Dream", "Horror"]];
const RULES = ["Equal steps: float", "Sharp 4th: shine", "Minor: sad"];

const sec = (i: number) => Math.ceil(timing[i].seconds * 30);
const HOOK = 12 * B, ROUND = 16 * B, LAND = 4 * B, WHY = HOOK + 3 * ROUND;
const FLASH = [0, 1.5, 2.5].map((b) => Math.round(b * B));
const ASKING = 4 * B;
const HOOK_VOICE = 6, ASK = HOOK_VOICE + Math.round(timing[0].onsets[1] * 30);
const WHY_VOICE = 8, CUE = timing[4].onsets.map((s) => WHY_VOICE + Math.round(s * 30));
const q = (x: number) => Math.round(Math.round(x / (B / 2)) * (B / 2));
const ROW = [0, 30, 60].map((d) => q(CUE[2] + d)); // "equal steps…", "a sharp fourth…", "and minor…"
export const MOVIE2_FRAMES = WHY + 20 * B;

const PIANO = { from: 60, to: 74, top: 700, h: 400 };
const keyX = (m: number) => 80 + flatMid(60, 74, m);

/** The keys lit at frame f by a list of events, and the rings of the ones just struck. */
const play = (ev: Ev[], f: number) => {
  let keys: number[] = [];
  const rings: [number, number][] = [];
  for (const [b, ks, reset] of ev) {
    const at = Math.round(b * B);
    if (f < at) break;
    keys = reset ? [...ks] : [...keys, ...ks];
    if (f - at < 14) ks.forEach((m) => rings.push([m, f - at]));
  }
  return { keys, rings };
};

/** Reel 47: Movie sounds #2. 9:16, 40 s. */
export const Movie2Reel = () => {
  const frame = useCurrentFrame();
  const why = frame >= WHY;
  const r = why ? 3 : frame < HOOK ? -1 : Math.floor((frame - HOOK) / ROUND);
  const start = why ? WHY : r < 0 ? 0 : HOOK + r * ROUND, f = frame - start;
  const len = why ? MOVIE2_FRAMES - WHY : r < 0 ? HOOK : ROUND;
  const flash = r < 0 ? FLASH.filter((h) => f >= h).length - 1 : -1;
  const asking = r < 0 && f >= ASKING;
  const dark = why ? false : r < 0 ? !asking && flash % 2 === 1 : r % 2 === 0;
  const { fg } = tone(dark);
  const landed = r >= 0 && r < 3 && f >= LAND;

  const sounding = r < 0 ? (asking ? { keys: [], rings: [] } : play(HOOK_EV, f)) : r < 3 ? play(SCENES[r].ev, f) : { keys: [], rings: [] };
  const lit: Record<number, string> = {};
  sounding.keys.forEach((m) => (lit[m] = E.accent));
  const hits = r < 0 ? FLASH : [0, 2 * B, 8 * B, 10 * B];

  let title: ReactNode = null, stage: ReactNode = null;
  if (r < 0) {
    title = !asking ? (
      <>
        <Ghost c={fg} size={760} style={{ left: 0, right: 0, top: 170, textAlign: "center", opacity: 0.1 }}>{flash + 1}</Ghost>
        <div style={{ position: "absolute", left: 80, right: 80, top: 300, height: 250, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", fontSize: 96, fontWeight: 900, letterSpacing: -4, lineHeight: 1.02 }}>
          <div>Every movie uses<br />these <span style={{ color: E.accent }}>3 sounds.</span></div>
        </div>
      </>
    ) : (
      <div style={{ position: "absolute", left: 80, right: 80, top: 300, height: 250, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 24 }}>
        <Mono c={E.accent} dot={E.accent}>Comment before the answer</Mono>
        <div style={{ fontSize: 112, fontWeight: 900, letterSpacing: -4, lineHeight: 1 }}><Words f={f} at={ASKING} step={3} words={["Which", <span key="s" style={{ color: E.accent }}>scene?</span>, "👇"]} /></div>
      </div>
    );
  } else if (!why) {
    const s = SCENES[r];
    title = (
      <div style={{ position: "absolute", left: 80, right: 80, top: 296, display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
        <Mono c={fg} dot={E.accent}>{`Scene 0${r + 1} / 03`}{landed && <span style={{ color: E.accent }}>{` · ${s.name}`}</span>}</Mono>
        <SlotRoll id={`roll${r}`} words={["?", ...DECOYS[r], <>{s.word}<span style={{ color: E.accent }}>.</span></>]} f={f} at={4} land={LAND} size={168} color={fg} hit={fg} style={{ width: 920 }} />
      </div>
    );
    stage = !landed ? null : r === 0 ? (
      // dream: a hop over every step, each one "2" keys
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none", overflow: "visible" }}>
        {RUN.slice(0, 6).map((m, k) => {
          const at = LAND + 8 + k * 3, p = interpolate(f, [at, at + 8], [0, 1], OUT);
          if (p <= 0) return null;
          const x1 = keyX(m), x2 = keyX(RUN[k + 1]), mx = (x1 + x2) / 2;
          return (
            <g key={m} opacity={p}>
              <path d={`M ${x1} 684 Q ${mx} ${684 - 64 * p} ${x2} 684`} fill="none" stroke={E.accent} strokeWidth={4} />
              <text x={mx} y={684 - 40 * p - 8} textAnchor="middle" fontFamily={sans} fontWeight={900} fontSize={32} fill={E.accent}>2</text>
            </g>
          );
        })}
      </svg>
    ) : (
      <Callout f={f} at={LAND + 8} from={[keyX(s.moved[0]), 690]} to={[keyX(s.moved[0]) + 30, 628]} label={r === 1 ? "F → F♯" : "E → F"} c={E.accent} />
    );
  } else {
    stage = (
      <>
        {SCENES.map((s, k) => {
          const at = CUE[1] - 24 + k * 6, sp = pop(f, at, 14, 200), pulse = f >= ROW[k] ? 1 + 0.08 * Math.exp(-(f - ROW[k]) / 5) : 1;
          const litRow: Record<number, string> = {};
          s.keep.forEach((m) => (litRow[m] = s.moved.includes(m) ? E.accent : "#FFCDBD"));
          return f < at ? null : (
            <div key={s.word} style={{ position: "absolute", left: 80, right: 80, top: 640 + k * 176, height: 120, opacity: Math.min(1, sp * 1.5), translate: `${(1 - sp) * -60}px 0px` }}>
              <div style={{ position: "absolute", left: 0, top: 8, display: "flex", alignItems: "baseline", gap: 16 }}>
                <Mono c={E.ink} size={22} style={{ opacity: 0.55 }}>{`0${k + 1}`}</Mono>
                <span style={{ fontSize: 54, fontWeight: 900, letterSpacing: -1.5, scale: String(pulse), display: "inline-block", transformOrigin: "left center" }}>{s.word}<span style={{ color: E.accent }}>.</span></span>
              </div>
              <Mono c={f >= ROW[k] ? E.accent : E.ink} size={20} style={{ position: "absolute", left: 4, top: 80, opacity: f >= ROW[k] ? 1 : 0.55 }}>{RULES[k]}</Mono>
              <FlatPiano from={60} to={74} top={0} left={400} width={520} h={120} lit={litRow}
                labels={Object.fromEntries(s.keep.map((m) => [m, NAMES[m]]))} white={KEY_WHITE} black={E.ink} edge={E.ink} ink={E.ink} />
            </div>
          );
        })}
        <FollowCard f={f} at={ROW[2] + 50} next="Movie sounds #3" ink={E.ink} paper={KEY_WHITE} accent={E.accent} top={1176} />
      </>
    );
    title = (
      <div style={{ position: "absolute", left: 80, right: 80, top: 300, height: 250, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 20, opacity: interpolate(f, [10, 16], [0, 1], LINEAR) }}>
        <Mono c={E.accent} dot={E.accent}>Why it works</Mono>
        <div style={{ fontSize: 112, fontWeight: 900, letterSpacing: -4, lineHeight: 1, textAlign: "center" }}><Words f={f} at={12} step={3} words={["Here’s", <span key="w" style={{ color: E.accent }}>why.</span>]} /></div>
      </div>
    );
  }

  const cap = why ? { text: script[4].show, f, len, voice: sec(4) + WHY_VOICE } : r < 0 ? { text: script[0].show, f, len, voice: HOOK_VOICE + sec(0) }
    : f < LAND ? { text: `Scene ${r + 1}: *which one is it?*`, f, len: LAND, voice: 30 } : { text: script[r + 1].show, f: f - LAND, len: ROUND - LAND, voice: sec(r + 1) };

  return (
    <AbsoluteFill style={{ color: fg, fontFamily: sans }}>
      <Ground c={tone(dark).bg} frame={frame} />
      {why && <WhyGround f={f} frame={frame} />}
      <AbsoluteFill style={{ scale: String(why ? 1 : punch(f, hits, 0.03)) }}>
        {title}
        {!why && <EdPiano dark={dark} {...PIANO} lit={lit} labels={Object.fromEntries(Object.keys(lit).map((m) => [m, NAMES[+m]]))} rings={sounding.rings} />}
        {!why && (r >= 0 || asking) && <Cards items={SCENES.map((s) => s.word)} r={r} landed={landed} f={f} popAt={r < 0 ? ASKING + 4 : undefined} dark={dark} w={280} />}
        {stage}
      </AbsoluteFill>
      {r === 2 && <CircleWipe f={f} at={ROUND - 12} x={540} y={450} c={E.accent} dur={12} />}

      <EdHeader tag="MOVIE SOUNDS #2" note={why ? "the answer ↓" : "comment yours 👇"} chapters={["Start", "Dream", "Wonder", "Sad", "Why"]} chapter={why ? 4 : r + 1} progress={(f + 1) / len} dark={dark} />
      <EdCaption dark={dark} {...cap} />

      {/* sound: one 120 bpm song (drums and piano), whooshes into rounds, the voice */}
      <Audio src={staticFile("vertical/movie2/seg-song.wav")} volume={(v) => (v < HOOK ? 0.62 : v >= WHY ? 0.4 : 0.55) * Math.min(1, (MOVIE2_FRAMES - v) / 25)} />
      {FLASH.slice(1).map((h) => <Sfx key={h} at={h - 1} name="tick" volume={0.18} />)}
      {SCENES.map((s, k) => (
        <Sequence key={s.word} from={HOOK + k * ROUND} layout="none">
          <Sfx at={-3} name="whoosh" volume={0.22} />
          {[10, 18, 26, 34, 44].map((t) => <Sfx key={t} at={t} name="tick" volume={0.1} />)}
          <Sfx at={LAND} name="impact" volume={0.26} />
          <Sequence from={LAND + 1} layout="none"><Audio src={staticFile(`vertical/movie2/vo-${k + 2}.wav`)} volume={0.95} /></Sequence>
        </Sequence>
      ))}
      <Sequence from={HOOK_VOICE} layout="none"><Audio src={staticFile("vertical/movie2/vo-1.wav")} volume={0.95} /></Sequence>
      <Sfx at={ASK} name="pop" volume={0.3} />
      <Sfx at={WHY - 12} name="whoosh" volume={0.3} />
      <Sequence from={WHY + WHY_VOICE} layout="none"><Audio src={staticFile("vertical/movie2/vo-5.wav")} volume={0.95} /></Sequence>
      {RUN.slice(0, 6).map((m, i) => <Hit key={m} at={WHY + ROW[0] + Math.round(i * 3.75)} midis={[m]} volume={0.2} />)}
      <Hit at={WHY + ROW[1]} midis={[48, ...DC]} volume={0.24} />
      <Hit at={WHY + ROW[2]} midis={[45, ...AM]} volume={0.24} />
      <Sfx at={WHY + ROW[2] + 50 + 24} name="pop" volume={0.3} />
    </AbsoluteFill>
  );
};

/** Cover, inside the 3:4 crop (y 240–1680). */
export const Movie2Cover = () => (
  <AbsoluteFill style={{ color: E.paper, fontFamily: sans }}>
    <Ground c={E.ink} frame={3} />
    <Ghost c={E.paper} size={900} style={{ left: 0, right: 0, top: 260, textAlign: "center", opacity: 0.1 }}>3</Ghost>
    <div style={{ position: "absolute", left: 80, right: 80, top: 300, display: "flex", flexDirection: "column", alignItems: "center", gap: 36 }}>
      <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
        <div style={{ padding: "12px 28px", borderRadius: 999, fontSize: 34, fontWeight: 900, color: E.ink, backgroundColor: E.paper }}>MOVIE SOUNDS #2</div>
        <div style={{ padding: "10px 24px", borderRadius: 999, border: `3px solid ${E.paper}` }}><Mono c={E.paper} dot={E.good} size={30}>Easy</Mono></div>
      </div>
      <div style={{ fontSize: 132, fontWeight: 900, letterSpacing: -5, lineHeight: 0.98, textAlign: "center" }}>Every movie<br />uses these<br /><span style={{ color: E.accent }}>3 sounds.</span></div>
    </div>
    <EdPiano dark from={60} to={74} top={1040} h={360} lit={{ 60: E.accent, 62: E.accent, 66: E.accent, 69: E.accent }} labels={{ 60: "C", 62: "D", 66: "F♯", 69: "A" }} />
    <div style={{ position: "absolute", left: 80, right: 80, top: 1460, display: "flex", justifyContent: "center" }}><Mono c={E.paper} dot={E.accent} size={34}>Guess the scene</Mono></div>
  </AbsoluteFill>
);
