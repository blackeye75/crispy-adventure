import { Audio } from "@remotion/media";
import type { ReactNode } from "react";
import { AbsoluteFill, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { LINEAR, OUT, sans } from "../../theme";
import { Hit } from "../kit";
import { pop, punch, Sfx, Words } from "../aurora";
import { Callout, CircleWipe, FlatPiano, flatMid, FollowCard, Ghost, Ground, KaraokeCaption, Mono, SlotRoll } from "../motion";
import script from "./script.json";
import timing from "./timing.json";

// Reel 37, Name the feeling #1 (editorial look, from the owner's reference clips): five chords that all start on C:
// major, minor, sus4, diminished and major 7th. The hook flashes all five with the ground hard-cutting behind a locked
// piano and asks viewers to name each feeling in the comments; then each chord gets a round where a slot roll lands
// on the word most musicians use for it. Why: each one is C major with one or two notes changed (or one added).
// The feeling words are the usual descriptions, not facts: a viewer who hears something else is not wrong.

export const E = { paper: "#EFE9DD", ink: "#121214", accent: "#FF4A1C", good: "#1F9D55" };
const CHORDS = [
  { word: "Happy", name: "C major", tones: [60, 64, 67], up: 72, moved: {} as Record<number, string> },
  { word: "Sad", name: "C minor", tones: [60, 63, 67], up: 72, moved: { 63: "E → E♭" } },
  { word: "Floating", name: "C sus4", tones: [60, 65, 67], up: 72, moved: { 65: "E → F" } },
  { word: "Scary", name: "C dim", tones: [60, 63, 66], up: 72, moved: { 63: "E → E♭", 66: "G → G♭" } },
  { word: "Dreamy", name: "C maj7", tones: [60, 64, 67, 71], up: 72, moved: { 71: "+ B" } },
];
const NAMES: Record<number, string> = { 60: "C", 62: "D", 63: "E♭", 64: "E", 65: "F", 66: "G♭", 67: "G", 69: "A", 71: "B", 72: "C" };
const DECOYS = [["Calm", "Angry", "Proud", "Lonely", "Bright"], ["Brave", "Calm", "Silly", "Happy", "Lost"], ["Tense", "Sleepy", "Happy", "Proud", "Lost"], ["Calm", "Sweet", "Proud", "Brave", "Sad"], ["Angry", "Tense", "Sad", "Bold", "Warm"]];

const sec = (i: number) => Math.ceil(timing[i].seconds * 30);
const HOOK = 150, ROUND = 105, LAND = 48, WHY = HOOK + 5 * ROUND;
const FLASH = [0, 18, 32, 42, 50]; // the five chords in the hook, closer and closer
const HOOK_VOICE = 6, ASK = HOOK_VOICE + Math.round(timing[0].onsets[1] * 30);
const WHY_VOICE = 8, CUE = timing[6].onsets.map((s) => WHY_VOICE + Math.round(s * 30));
export const FEELINGS_FRAMES = WHY + WHY_VOICE + sec(6) + 60;
const ARP = [15, 22, 29, 36]; // the chord broken upwards in each round

const PIANO = { from: 60, to: 72, top: 700, h: 400 };
const keyX = (m: number) => 80 + flatMid(60, 72, m);

/** Reel 37: Name the feeling #1. 9:16, about 32 s. */
export const FeelingsReel = () => {
  const frame = useCurrentFrame();
  const why = frame >= WHY;
  const r = why ? 5 : frame < HOOK ? -1 : Math.floor((frame - HOOK) / ROUND);
  const start = why ? WHY : r < 0 ? 0 : HOOK + r * ROUND, f = frame - start;
  const len = why ? FEELINGS_FRAMES - WHY : r < 0 ? HOOK : ROUND;
  const flash = r < 0 ? FLASH.filter((h) => f >= h).length - 1 : -1;
  const asking = r < 0 && f >= FLASH[4] + 10;
  // the ground cuts on every chord of the hook, then on every round
  const dark = why ? false : r < 0 ? !asking && flash % 2 === 1 : r % 2 === 0;
  const fg = dark ? E.paper : E.ink, bg = dark ? E.ink : E.paper;
  const ch = r >= 0 && r < 5 ? CHORDS[r] : flash >= 0 && !asking ? CHORDS[flash] : undefined;
  const landed = r >= 0 && r < 5 && f >= LAND;

  const lit: Record<number, string> = {};
  if (ch && !why) ch.tones.forEach((m) => (lit[m] = E.accent));
  const hits = r < 0 ? FLASH : [0];
  const rings: [number, number][] = r >= 0 && r < 5 ? ARP.map((a, k): [number, number] => [[...CHORDS[r].tones, CHORDS[r].up][k], f - a]).filter(([, a]) => a >= 0 && a < 14) : [];

  let title: ReactNode = null, stage: ReactNode = null;
  if (r < 0) {
    title = !asking ? (
      <>
        <Ghost c={fg} size={760} style={{ left: 0, right: 0, top: 170, textAlign: "center", opacity: 0.1 }}>{flash + 1}</Ghost>
        <div style={{ position: "absolute", left: 80, right: 80, top: 300, height: 250, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", fontSize: 104, fontWeight: 900, letterSpacing: -4, lineHeight: 1 }}>
          <div>Every chord has<br />a <span style={{ color: E.accent }}>feeling</span><span style={{ color: E.accent }}>.</span></div>
        </div>
      </>
    ) : (
      <div style={{ position: "absolute", left: 80, right: 80, top: 300, height: 250, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 24 }}>
        <Mono c={E.accent} dot={E.accent}>Comment before the answer</Mono>
        <div style={{ fontSize: 128, fontWeight: 900, letterSpacing: -5, lineHeight: 1 }}><Words f={f} at={FLASH[4] + 10} step={3} words={["Name", "all", <span key="5" style={{ color: E.accent }}>5</span>, "👇"]} /></div>
      </div>
    );
  } else if (!why) {
    const c = CHORDS[r];
    title = (
      <div style={{ position: "absolute", left: 80, right: 80, top: 296, display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
        <Mono c={fg} dot={E.accent}>{`Chord 0${r + 1} / 05`}{landed && <span style={{ color: E.accent }}>{` · ${c.name}`}</span>}</Mono>
        <SlotRoll id={`roll${r}`} words={["?", ...DECOYS[r], <>{c.word}<span style={{ color: E.accent }}>.</span></>]} f={f} at={4} land={LAND} size={168} color={fg} hit={fg} style={{ width: 920 }} />
      </div>
    );
    stage = (
      <>
        {landed && Object.entries(c.moved).map(([m, label], k) => (
          <Callout key={m} f={f} at={LAND + 8 + k * 6} from={[keyX(+m), 690]} to={[keyX(+m) + (k ? -30 : 30), 628]} side={k ? "left" : "right"} label={label} c={E.accent} />
        ))}
      </>
    );
  } else {
    // why: the five chords stacked, each on its own octave of keys, the C column shared
    const rows = CHORDS.map((c, k) => ({ ...c, at: CUE[1] - 30 + k * 5 }));
    stage = (
      <>
        {rows.map((c, k) => {
          const s = pop(f, c.at, 14, 200), pulse = f >= CUE[2] + k * 8 ? 1 + 0.08 * Math.exp(-(f - CUE[2] - k * 8) / 5) : 1;
          const litRow: Record<number, string> = {};
          c.tones.forEach((m) => (litRow[m] = c.moved[m] ? E.accent : "#FFCDBD")); // notes kept from C major in pale orange, changed ones in full orange
          return f < c.at ? null : (
            <div key={c.word} style={{ position: "absolute", left: 80, right: 80, top: 624 + k * 102, height: 88, opacity: Math.min(1, s * 1.5), translate: `${(1 - s) * -60}px 0px` }}>
              <div style={{ position: "absolute", left: 0, top: 4, display: "flex", alignItems: "baseline", gap: 16 }}>
                <Mono c={E.ink} size={22} style={{ opacity: 0.55 }}>{`0${k + 1}`}</Mono>
                <span style={{ fontSize: 50, fontWeight: 900, letterSpacing: -1.5, scale: String(pulse), display: "inline-block", transformOrigin: "left center" }}>{c.word}<span style={{ color: E.accent }}>.</span></span>
              </div>
              <Mono c={E.ink} size={18} style={{ position: "absolute", left: 4, top: 64, opacity: 0.55 }}>{c.name}</Mono>
              <FlatPiano from={60} to={71} top={0} left={400} width={520} h={88} lit={litRow}
                labels={Object.fromEntries(c.tones.map((m) => [m, NAMES[m]]))} white="#FBF8F2" black={E.ink} edge={E.ink} ink={E.ink} />
            </div>
          );
        })}
        {f >= CUE[1] && (
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            <line x1={80 + 400 + 520 / 14} y1={612} x2={80 + 400 + 520 / 14} y2={interpolate(f, [CUE[1], CUE[1] + 14], [612, 1124], OUT)} stroke={E.accent} strokeWidth={4} strokeDasharray="10 8" />
          </svg>
        )}
        <Callout f={f} at={CUE[1] + 4} from={[80 + 400 + 520 / 14, 612]} to={[80 + 400 + 520 / 14 + 40, 596]} label="Same C" c={E.accent} />
        <FollowCard f={f} at={CUE[2] + 66} next="Name the feeling #2" ink={E.ink} paper="#FBF8F2" accent={E.accent} top={1160} />
      </>
    );
    title = (
      <div style={{ position: "absolute", left: 80, right: 80, top: 300, height: 250, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 20, opacity: interpolate(f, [10, 16], [0, 1], LINEAR) }}>
        <Mono c={E.accent} dot={E.accent}>Why it works</Mono>
        <div style={{ fontSize: 112, fontWeight: 900, letterSpacing: -4, lineHeight: 1, textAlign: "center" }}><Words f={f} at={12} step={3} words={["Here’s", <span key="w" style={{ color: E.accent }}>why.</span>]} /></div>
      </div>
    );
  }

  // the caption hides the word until the slot roll lands
  const cap = why ? { text: script[6].show, f, len, voice: sec(6) + WHY_VOICE } : r < 0 ? { text: script[0].show, f, len, voice: HOOK_VOICE + sec(0) }
    : f < LAND ? { text: `Chord ${r + 1}: *what do you feel?*`, f, len: LAND, voice: 30 } : { text: script[r + 1].show, f: f - LAND, len: ROUND - LAND, voice: 24 };
  const card = dark ? { backgroundColor: E.paper, borderRadius: 20 } : { backgroundColor: E.ink, borderRadius: 20 };
  const chapter = why ? 6 : r + 1;

  return (
    <AbsoluteFill style={{ color: fg, fontFamily: sans }}>
      <Ground c={bg} frame={frame} />
      {why && (
        <>
          <AbsoluteFill style={{ backgroundColor: E.accent }} />
          <CircleWipe f={f} at={2} x={540} y={900} c={E.paper} dur={14} />
          <Ground c="transparent" frame={frame} />
        </>
      )}
      <AbsoluteFill style={{ scale: String(why ? 1 : punch(f, hits, 0.03)) }}>
        {title}
        {!why && <FlatPiano {...PIANO} lit={lit} labels={Object.fromEntries(Object.keys(lit).map((m) => [m, NAMES[+m]]))} rings={rings}
          white={dark ? E.paper : "#FBF8F2"} black={dark ? "#2A2A2E" : E.ink} edge={dark ? E.paper : E.ink} ink={E.ink} ring={E.accent} />}
        {!why && (r >= 0 || asking) && (
          <div style={{ position: "absolute", left: 80, right: 80, top: 1150, display: "flex", justifyContent: "space-between" }}>
            {CHORDS.map((c, k) => {
              const done = k < r || (k === r && landed), now = k === r, s = r < 0 ? pop(f, FLASH[4] + 14 + k * 4, 12, 200) : 1;
              return (
                <div key={c.word} style={{ width: 168, height: 132, borderRadius: 18, border: `3px solid ${now ? E.accent : fg}`, backgroundColor: done ? (now ? E.accent : fg) : "transparent",
                  display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6, scale: String(s * (now && f >= LAND ? 1 + 0.08 * Math.exp(-(f - LAND) / 5) : 1)), opacity: Math.min(1, s * 2) }}>
                  <Mono c={done ? bg : fg} size={20} style={{ opacity: 0.8 }}>{`0${k + 1}`}</Mono>
                  <div style={{ fontSize: done ? 30 : 48, fontWeight: 900, color: done ? bg : fg, lineHeight: 1 }}>{done ? c.word : "?"}</div>
                </div>
              );
            })}
          </div>
        )}
        {stage}
      </AbsoluteFill>
      {/* the ink, then orange, circle that closes round 5 into the why */}
      {r === 4 && <CircleWipe f={f} at={ROUND - 12} x={540} y={450} c={E.accent} dur={12} />}

      {/* header, y 150–250 */}
      <div style={{ position: "absolute", left: 80, right: 80, top: 150, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
          <div style={{ padding: "8px 20px", borderRadius: 999, fontSize: 26, fontWeight: 900, letterSpacing: 1, color: bg, backgroundColor: fg }}>NAME THE FEELING #1</div>
          <div style={{ padding: "6px 18px", borderRadius: 999, border: `2px solid ${fg}` }}><Mono c={fg} dot={E.good} size={22}>Easy</Mono></div>
        </div>
        <Mono c={fg} size={20} style={{ opacity: 0.75 }}>{why ? "the answer ↓" : "comment yours 👇"}</Mono>
      </div>
      <div style={{ position: "absolute", left: 80, right: 80, top: 216, display: "flex", gap: 8 }}>
        {["Start", "1", "2", "3", "4", "5", "Why"].map((name, k) => (
          <div key={name} style={{ flex: k === 0 || k === 6 ? 1.4 : 1 }}>
            <div style={{ height: 5, borderRadius: 3, backgroundColor: dark ? "rgba(239,233,221,0.22)" : "rgba(18,18,20,0.16)", overflow: "hidden" }}>
              <div style={{ height: 5, width: `${k < chapter ? 100 : k === chapter ? 100 * Math.min(1, (f + 1) / len) : 0}%`, backgroundColor: k === chapter ? E.accent : fg }} />
            </div>
            <Mono c={fg} size={16} style={{ marginTop: 8, opacity: k === chapter ? 1 : 0.5 }}>{name}</Mono>
          </div>
        ))}
      </div>
      <KaraokeCaption {...cap} card={card} on={bg} off={dark ? "rgba(18,18,20,0.32)" : "rgba(239,233,221,0.34)"} hit={E.accent} bar={E.accent} />

      {/* sound: chords and their arpeggios on piano samples, a drum bed under everything, the voice */}
      {FLASH.map((h, k) => <Hit key={h} at={h} midis={[48, ...CHORDS[k].tones]} volume={0.5} />)}
      {FLASH.slice(1).map((h) => <Sfx key={h} at={h - 1} name="tick" volume={0.2} />)}
      {CHORDS.map((c, k) => {
        const s = HOOK + k * ROUND;
        return (
          <Sequence key={c.word} from={s} layout="none">
            <Hit at={0} midis={[48, ...c.tones]} volume={0.55} />
            {ARP.map((a, i) => <Hit key={a} at={a} midis={[[...c.tones, c.up][i]]} volume={0.32} />)}
            <Sfx at={-3} name="whoosh" volume={0.22} />
            {[8, 13, 18, 24, 31, 40].map((t) => <Sfx key={t} at={t} name="tick" volume={0.12} />)}
            <Sfx at={LAND} name="impact" volume={0.28} />
            <Sequence from={LAND} layout="none"><Audio src={staticFile(`vertical/feelings/vo-${k + 2}.wav`)} volume={0.95} /></Sequence>
          </Sequence>
        );
      })}
      <Sequence from={HOOK_VOICE} layout="none"><Audio src={staticFile("vertical/feelings/vo-1.wav")} volume={0.95} /></Sequence>
      <Sfx at={ASK} name="pop" volume={0.3} />
      <Sfx at={WHY - 12} name="whoosh" volume={0.3} />
      <Sequence from={WHY + WHY_VOICE} layout="none"><Audio src={staticFile("vertical/feelings/vo-7.wav")} volume={0.95} /></Sequence>
      <Hit at={WHY + CUE[1] + 4} midis={[48, 60]} volume={0.35} />
      {CHORDS.map((c, k) => <Hit key={c.word} at={WHY + CUE[2] + k * 8} midis={c.tones} volume={0.22} />)}
      <Sfx at={WHY + CUE[2] + 66 + 24} name="pop" volume={0.3} />
      <Audio src={staticFile("vertical/feelings/bed-main.wav")} loop volume={(v) => 0.13 * interpolate(v, [0, 6, FEELINGS_FRAMES - 30, FEELINGS_FRAMES], [0.6, 1, 1, 0], LINEAR)} />
    </AbsoluteFill>
  );
};

/** Cover, inside the 3:4 crop (y 240–1680). */
export const FeelingsCover = () => (
  <AbsoluteFill style={{ color: E.ink, fontFamily: sans }}>
    <Ground c={E.paper} frame={3} />
    <Ghost c={E.ink} size={900} style={{ left: 0, right: 0, top: 260, textAlign: "center", opacity: 0.1 }}>5</Ghost>
    <div style={{ position: "absolute", left: 80, right: 80, top: 300, display: "flex", flexDirection: "column", alignItems: "center", gap: 36 }}>
      <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
        <div style={{ padding: "12px 28px", borderRadius: 999, fontSize: 34, fontWeight: 900, color: E.paper, backgroundColor: E.ink }}>NAME THE FEELING #1</div>
        <div style={{ padding: "10px 24px", borderRadius: 999, border: `3px solid ${E.ink}` }}><Mono c={E.ink} dot={E.good} size={30}>Easy</Mono></div>
      </div>
      <div style={{ fontSize: 150, fontWeight: 900, letterSpacing: -6, lineHeight: 0.95, textAlign: "center" }}>5 chords.<br />5 <span style={{ color: E.accent }}>feelings.</span></div>
    </div>
    <FlatPiano from={60} to={72} top={1000} h={380} lit={{ 60: E.accent, 64: E.accent, 67: E.accent }} labels={{ 60: "C", 64: "E", 67: "G" }} white="#FBF8F2" black={E.ink} edge={E.ink} ink={E.ink} />
    <div style={{ position: "absolute", left: 80, right: 80, top: 1450, display: "flex", justifyContent: "center" }}><Mono c={E.ink} dot={E.accent} size={34}>Name them in the comments</Mono></div>
  </AbsoluteFill>
);
