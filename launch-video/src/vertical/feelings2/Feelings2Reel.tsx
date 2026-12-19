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

// Reel 46, Name the feeling #2 (editorial, the reel 37 format): five more chords that all start on C: C7, Cadd9, Caug,
// Cm7 and Cm(maj7). The hook flashes all five on the beat while the ground hard-cuts, then asks viewers to name each
// feeling in the comments; each round a slot roll lands on the word most players use. Why: one C, notes added or moved.
// The feeling words are the usual descriptions, not facts (OWNER REVIEW): a viewer who hears something else is not wrong.
// Music: one 120 bpm song (a beat is 15 frames); every hook flash, round, arpeggio note and landing sits on the grid.

export const CHORDS = [
  { word: "Bluesy", name: "C7", tones: [60, 64, 67, 70], moved: { 70: "+ B♭" } as Record<number, string> },
  { word: "Hopeful", name: "C add9", tones: [60, 64, 67, 74], moved: { 74: "+ D" } as Record<number, string> },
  { word: "Suspense", name: "C aug", tones: [60, 64, 68], moved: { 68: "G → G♯" } as Record<number, string> },
  { word: "Chill", name: "C minor 7", tones: [60, 63, 67, 70], moved: { 63: "E → E♭", 70: "+ B♭" } as Record<number, string> },
  { word: "Spy", name: "C minor-major 7", tones: [60, 63, 67, 71], moved: { 63: "E → E♭", 71: "+ B" } as Record<number, string> },
];
export const NAMES: Record<number, string> = { 60: "C", 62: "D", 63: "E♭", 64: "E", 65: "F", 67: "G", 68: "G♯", 69: "A", 70: "B♭", 71: "B", 72: "C", 74: "D" };
const DECOYS = [["Calm", "Angry", "Proud", "Lonely", "Bright"], ["Tense", "Sleepy", "Sad", "Proud", "Lost"], ["Calm", "Sweet", "Happy", "Brave", "Silly"], ["Angry", "Tense", "Scary", "Bold", "Proud"], ["Happy", "Sleepy", "Brave", "Sweet", "Calm"]];

const B = 15; // one beat at 120 bpm
const sec = (i: number) => Math.ceil(timing[i].seconds * 30);
export const HOOK = 12 * B, ROUND = 8 * B, LAND = 3 * B, WHY = HOOK + 5 * ROUND;
export const FLASH = [0, 1, 2, 2.5, 3].map((b) => Math.round(b * B)); // the five chords in the hook, closer and closer
export const HOOK_VOICE = 6, ASK = HOOK_VOICE + Math.round(timing[0].onsets[1] * 30);
export const WHY_VOICE = 8, CUE = timing[6].onsets.map((s) => WHY_VOICE + Math.round(s * 30));
export const q = (x: number) => Math.round(Math.round(x / (B / 2)) * (B / 2)); // snap to the nearest half beat
export const FEELINGS2_FRAMES = WHY + 18 * B;
export const ARP = [1, 1.5, 2, 2.5].map((b) => Math.round(b * B)); // the chord broken upwards in each round

const PIANO = { from: 60, to: 74, top: 700, h: 400 };
const keyX = (m: number) => 80 + flatMid(60, 74, m);
export const arpOf = (t: number[]) => (t.length === 4 ? t : [...t, 72]);

/** Reel 46: Name the feeling #2. 9:16, 35 s. */
export const Feelings2Reel = () => {
  const frame = useCurrentFrame();
  const why = frame >= WHY;
  const r = why ? 5 : frame < HOOK ? -1 : Math.floor((frame - HOOK) / ROUND);
  const start = why ? WHY : r < 0 ? 0 : HOOK + r * ROUND, f = frame - start;
  const len = why ? FEELINGS2_FRAMES - WHY : r < 0 ? HOOK : ROUND;
  const flash = r < 0 ? FLASH.filter((h) => f >= h).length - 1 : -1;
  const asking = r < 0 && f >= FLASH[4] + 10;
  // the ground cuts on every chord of the hook, then on every round
  const dark = why ? false : r < 0 ? !asking && flash % 2 === 1 : r % 2 === 0;
  const { fg } = tone(dark);
  const ch = r >= 0 && r < 5 ? CHORDS[r] : flash >= 0 && !asking ? CHORDS[flash] : undefined;
  const landed = r >= 0 && r < 5 && f >= LAND;

  const lit: Record<number, string> = {};
  if (ch && !why) ch.tones.forEach((m) => (lit[m] = E.accent));
  const hits = r < 0 ? FLASH : [0, 4 * B];
  const rings: [number, number][] = r >= 0 && r < 5 ? ARP.map((a, k): [number, number] => [arpOf(CHORDS[r].tones)[k], f - a]).filter(([, a]) => a >= 0 && a < 14) : [];

  let title: ReactNode = null, stage: ReactNode = null;
  if (r < 0) {
    title = !asking ? (
      <>
        <Ghost c={fg} size={760} style={{ left: 0, right: 0, top: 170, textAlign: "center", opacity: 0.1 }}>{flash + 1}</Ghost>
        <div style={{ position: "absolute", left: 80, right: 80, top: 300, height: 250, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", fontSize: 104, fontWeight: 900, letterSpacing: -4, lineHeight: 1 }}>
          <div>5 new chords.<br />5 new <span style={{ color: E.accent }}>feelings.</span></div>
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
    stage = landed && Object.entries(c.moved).map(([m, label], k) => (
      <Callout key={m} f={f} at={LAND + 8 + k * 6} from={[keyX(+m), 690]} to={[keyX(+m) + (k ? -30 : 30), 628]} side={k ? "left" : "right"} label={label} c={E.accent} />
    ));
  } else {
    // why: the five chords stacked, each on its own octave of keys, the C column shared
    const rows = CHORDS.map((c, k) => ({ ...c, at: CUE[1] - 30 + k * 5 }));
    const cx = 80 + 400 + flatMid(60, 74, 60, 520);
    stage = (
      <>
        {rows.map((c, k) => {
          const s = pop(f, c.at, 14, 200), p = q(CUE[2]) + k * 8, pulse = f >= p ? 1 + 0.08 * Math.exp(-(f - p) / 5) : 1;
          const litRow: Record<number, string> = {};
          c.tones.forEach((m) => (litRow[m] = c.moved[m] ? E.accent : "#FFCDBD")); // kept notes pale, added or moved ones full orange
          return f < c.at ? null : (
            <div key={c.word} style={{ position: "absolute", left: 80, right: 80, top: 624 + k * 102, height: 88, opacity: Math.min(1, s * 1.5), translate: `${(1 - s) * -60}px 0px` }}>
              <div style={{ position: "absolute", left: 0, top: 4, display: "flex", alignItems: "baseline", gap: 16 }}>
                <Mono c={E.ink} size={22} style={{ opacity: 0.55 }}>{`0${k + 1}`}</Mono>
                <span style={{ fontSize: 50, fontWeight: 900, letterSpacing: -1.5, scale: String(pulse), display: "inline-block", transformOrigin: "left center" }}>{c.word}<span style={{ color: E.accent }}>.</span></span>
              </div>
              <Mono c={E.ink} size={18} style={{ position: "absolute", left: 4, top: 64, opacity: 0.55 }}>{c.name}</Mono>
              <FlatPiano from={60} to={74} top={0} left={400} width={520} h={88} lit={litRow}
                labels={Object.fromEntries(c.tones.map((m) => [m, NAMES[m]]))} white={KEY_WHITE} black={E.ink} edge={E.ink} ink={E.ink} />
            </div>
          );
        })}
        {f >= CUE[1] && (
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            <line x1={cx} y1={612} x2={cx} y2={interpolate(f, [CUE[1], CUE[1] + 14], [612, 1124], OUT)} stroke={E.accent} strokeWidth={4} strokeDasharray="10 8" />
          </svg>
        )}
        <Callout f={f} at={CUE[1] + 4} from={[cx, 612]} to={[cx + 40, 596]} label="Same C" c={E.accent} />
        <FollowCard f={f} at={CUE[2] + 66} next="Name the feeling #3" ink={E.ink} paper={KEY_WHITE} accent={E.accent} top={1160} />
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
    : f < LAND ? { text: `Chord ${r + 1}: *what do you feel?*`, f, len: LAND, voice: 30 } : { text: script[r + 1].show, f: f - LAND, len: ROUND - LAND, voice: 30 };

  return (
    <AbsoluteFill style={{ color: fg, fontFamily: sans }}>
      <Ground c={tone(dark).bg} frame={frame} />
      {why && <WhyGround f={f} frame={frame} />}
      <AbsoluteFill style={{ scale: String(why ? 1 : punch(f, hits, 0.03)) }}>
        {title}
        {!why && <EdPiano dark={dark} {...PIANO} lit={lit} labels={Object.fromEntries(Object.keys(lit).map((m) => [m, NAMES[+m]]))} rings={rings} />}
        {!why && (r >= 0 || asking) && <Cards items={CHORDS.map((c) => c.word)} r={r} landed={landed} f={f} popAt={r < 0 ? FLASH[4] + 14 : undefined} dark={dark} />}
        {stage}
      </AbsoluteFill>
      {/* the orange circle that closes round 5 into the why */}
      {r === 4 && <CircleWipe f={f} at={ROUND - 12} x={540} y={450} c={E.accent} dur={12} />}

      <EdHeader tag="NAME THE FEELING #2" note={why ? "the answer ↓" : "comment yours 👇"} chapters={["Start", "1", "2", "3", "4", "5", "Why"]} chapter={why ? 6 : r + 1} progress={(f + 1) / len} dark={dark} />
      <EdCaption dark={dark} {...cap} />

      {/* sound: one 120 bpm song (drums, bass on C, every chord and arpeggio note), whooshes into rounds, the voice */}
      <Audio src={staticFile("vertical/feelings2/seg-song.wav")} volume={(v) => (v < HOOK ? 0.62 : v >= WHY ? 0.4 : 0.55) * Math.min(1, (FEELINGS2_FRAMES - v) / 25)} />
      {FLASH.slice(1).map((h) => <Sfx key={h} at={h - 1} name="tick" volume={0.18} />)}
      {CHORDS.map((c, k) => {
        const s = HOOK + k * ROUND;
        return (
          <Sequence key={c.word} from={s} layout="none">
            <Sfx at={-3} name="whoosh" volume={0.22} />
            {[8, 13, 18, 24, 31, 38].map((t) => <Sfx key={t} at={t} name="tick" volume={0.1} />)}
            <Sfx at={LAND} name="impact" volume={0.26} />
            <Sequence from={LAND + 1} layout="none"><Audio src={staticFile(`vertical/feelings2/vo-${k + 2}.wav`)} volume={0.95} /></Sequence>
          </Sequence>
        );
      })}
      <Sequence from={HOOK_VOICE} layout="none"><Audio src={staticFile("vertical/feelings2/vo-1.wav")} volume={0.95} /></Sequence>
      <Sfx at={ASK} name="pop" volume={0.3} />
      <Sfx at={WHY - 12} name="whoosh" volume={0.3} />
      <Sequence from={WHY + WHY_VOICE} layout="none"><Audio src={staticFile("vertical/feelings2/vo-7.wav")} volume={0.95} /></Sequence>
      <Hit at={WHY + CUE[1] + 4} midis={[48, 60]} volume={0.35} />
      {CHORDS.map((c, k) => <Hit key={c.word} at={WHY + q(CUE[2]) + k * 8} midis={c.tones} volume={0.22} />)}
      <Sfx at={WHY + CUE[2] + 66 + 24} name="pop" volume={0.3} />
    </AbsoluteFill>
  );
};

/** Cover, inside the 3:4 crop (y 240–1680). */
export const Feelings2Cover = () => (
  <AbsoluteFill style={{ color: E.ink, fontFamily: sans }}>
    <Ground c={E.ink} frame={3} />
    <Ghost c={E.paper} size={900} style={{ left: 0, right: 0, top: 260, textAlign: "center", opacity: 0.1 }}>5</Ghost>
    <div style={{ position: "absolute", left: 80, right: 80, top: 300, display: "flex", flexDirection: "column", alignItems: "center", gap: 36 }}>
      <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
        <div style={{ padding: "12px 28px", borderRadius: 999, fontSize: 34, fontWeight: 900, color: E.ink, backgroundColor: E.paper }}>NAME THE FEELING #2</div>
        <div style={{ padding: "10px 24px", borderRadius: 999, border: `3px solid ${E.paper}` }}><Mono c={E.paper} dot={E.good} size={30}>Easy</Mono></div>
      </div>
      <div style={{ fontSize: 150, fontWeight: 900, letterSpacing: -6, lineHeight: 0.95, textAlign: "center", color: E.paper }}>5 new chords.<br />5 <span style={{ color: E.accent }}>feelings.</span></div>
    </div>
    <EdPiano dark from={60} to={74} top={1000} h={380} lit={{ 60: E.accent, 64: E.accent, 68: E.accent }} labels={{ 60: "C", 64: "E", 68: "G♯" }} />
    <div style={{ position: "absolute", left: 80, right: 80, top: 1450, display: "flex", justifyContent: "center" }}><Mono c={E.paper} dot={E.accent} size={34}>Name them in the comments</Mono></div>
  </AbsoluteFill>
);
