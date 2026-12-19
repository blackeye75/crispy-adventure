import { Audio } from "@remotion/media";
import type { ReactNode } from "react";
import { AbsoluteFill, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { LINEAR, sans } from "../../theme";
import { Hit } from "../kit";
import { pop, punch, Sfx, Words } from "../aurora";
import { Callout, CircleWipe, FlatPiano, flatMid, FollowCard, Ghost, Ground, Mono, SlotRoll } from "../motion";
import { E, EdCaption, EdHeader, EdPiano, KEY_WHITE, tone, WhyGround } from "../editorial";
import script from "./script.json";
import timing from "./timing.json";

// Reel 48, Same song but sad #2 (editorial, the reel 37 look): Happy Birthday (traditional melody, public domain), its
// first two lines, in C major and then in C minor. In these two lines only one note name changes: every A becomes A♭.
// The chords go C → Cm (E → E♭); the G chord keeps B natural (harmonic minor), so the tune's B stays. No lyrics shown.
// One 100 bpm waltz (3/4, a beat is 18 frames); every note, ground cut and chip lands on the grid.

export const B = 18;
export const BEATS = [0, 0.75, 1, 2, 3, 4, 6, 6.75, 7, 8, 9, 10];
export const HAPPY = [67, 67, 69, 67, 72, 71, 67, 67, 69, 67, 74, 72];
export const SAD = HAPPY.map((m) => (m === 69 ? 68 : m));
export const NAMES: Record<number, string> = { 60: "C", 63: "E♭", 64: "E", 67: "G", 68: "A♭", 69: "A", 71: "B", 72: "C", 74: "D" };
export const CHORDS: Record<string, [number, string][]> = { // [beat, chord] for the label over the keys
  hook: [[0, "Cm"], [4, "G"], [7, "Cm"]], happy: [[0, "C"], [4, "G"], [10, "C"]], sad: [[0, "Cm"], [4, "G"], [10, "Cm"]],
};

const sec = (i: number) => Math.ceil(timing[i].seconds * 30);
export const HOOK = 12 * B, PLAY = 12 * B, ANSWER = 9 * B;
export const HAPPY_AT = HOOK, SAD_AT = HOOK + PLAY, ANS_AT = SAD_AT + PLAY, WHY = ANS_AT + ANSWER;
export const SAD_BIRTHDAY_FRAMES = WHY + 18 * B;
export const LAND = 3 * B;
const CUTS = [0, 1, 4].map((b) => b * B); // ground cuts on the hook's bar lines
export const ASKING = 6 * B;
export const HOOK_VOICE = 6, ASK = HOOK_VOICE + Math.round(timing[0].onsets[1] * 30);
export const WHY_VOICE = 8, CUE = timing[4].onsets.map((s) => WHY_VOICE + Math.round(s * 30));
export const NOTE_AT = BEATS.map((b) => Math.round(b * B));

const PIANO = { from: 60, to: 76, top: 680, h: 360 };
const keyX = (m: number) => 80 + flatMid(60, 76, m);

/** The tune note sounding at f (index), and the chord under it. */
export const now = (f: number) => NOTE_AT.filter((a) => f >= a).length - 1;
export const chordAt = (part: string, f: number) => [...CHORDS[part]].reverse().find(([b]) => f >= b * B)?.[1] ?? "";

/** One row of twelve note chips, popping in as each note plays (`f` frames into the version, or all if `full`). */
const Row = ({ notes, f, full, top, dark, label, ring }: { notes: number[]; f: number; full?: boolean; top: number; dark: boolean; label: string; ring?: number }) => {
  const { fg, bg } = tone(dark), w = (920 - 11 * 8) / 12;
  return (
    <>
      <Mono c={fg} size={18} style={{ position: "absolute", left: 80, top: top - 30, opacity: 0.6 }}>{label}</Mono>
      <div style={{ position: "absolute", left: 80, top, display: "flex", gap: 8 }}>
        {notes.map((m, k) => {
          const at = NOTE_AT[k], s = full ? 1 : pop(f, at, 12, 220), changed = m === 68, playing = !full && now(f) === k;
          const pulse = ring !== undefined && m === 68 && ring >= 0 ? 1 + 0.12 * Math.exp(-ring / 6) : 1;
          return (
            <div key={k} style={{ width: w, height: 80, borderRadius: 14, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 30, fontWeight: 900,
              border: `3px solid ${changed ? E.accent : fg}`, backgroundColor: changed ? E.accent : playing ? fg : "transparent", color: changed ? E.paper : playing ? bg : fg,
              scale: String(Math.max(0, s) * pulse), opacity: full || f >= at ? 1 : 0 }}>{NAMES[m]}</div>
          );
        })}
      </div>
    </>
  );
};

/** Reel 48: Same song, but sad #2. 9:16, 37.8 s. */
export const SadBirthdayReel = () => {
  const frame = useCurrentFrame();
  const scene = frame >= WHY ? 4 : frame >= ANS_AT ? 3 : frame >= SAD_AT ? 2 : frame >= HAPPY_AT ? 1 : 0;
  const start = [0, HAPPY_AT, SAD_AT, ANS_AT, WHY][scene], f = frame - start;
  const len = [HOOK, PLAY, PLAY, ANSWER, SAD_BIRTHDAY_FRAMES - WHY][scene];
  const asking = scene === 0 && f >= ASKING;
  const cut = CUTS.filter((c) => f >= c).length - 1;
  const dark = scene === 0 ? !asking && cut % 2 === 0 : scene === 2;
  const { fg } = tone(dark);
  const why = scene === 4;

  // the keys: the tune note sounding now (hook, happy, sad), or the changed key in the answer
  const tune = scene === 1 ? HAPPY : SAD, i = scene <= 2 ? now(f) : -1, playingKey = i >= 0 && !(scene === 0 && i > 5) ? tune[i] : undefined;
  const sinceNote = i >= 0 ? f - NOTE_AT[i] : 99;
  const lit: Record<number, string> = {};
  if (playingKey && sinceNote < 2 * B) lit[playingKey] = E.accent;
  if (scene === 3 && f >= LAND) lit[68] = E.accent;
  const rings: [number, number][] = playingKey && sinceNote < 14 ? [[playingKey, sinceNote]] : [];
  const hits = scene <= 2 ? [0, B, 4 * B, 7 * B, 10 * B] : [0, LAND];
  const part = ["hook", "happy", "sad"][scene];

  let title: ReactNode = null, stage: ReactNode = null;
  if (scene === 0) {
    title = !asking ? (
      <>
        <Ghost c={fg} size={760} style={{ left: 0, right: 0, top: 170, textAlign: "center", opacity: 0.1 }}>?</Ghost>
        <div style={{ position: "absolute", left: 80, right: 80, top: 300, height: 250, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", fontSize: 104, fontWeight: 900, letterSpacing: -4, lineHeight: 1 }}>
          <div>Know this song?<br />Not like <span style={{ color: E.accent }}>this.</span></div>
        </div>
      </>
    ) : (
      <div style={{ position: "absolute", left: 80, right: 80, top: 300, height: 250, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 20 }}>
        <Mono c={E.accent} dot={E.accent}>Comment a number</Mono>
        <div style={{ fontSize: 104, fontWeight: 900, letterSpacing: -4, lineHeight: 1, textAlign: "center" }}><Words f={f} at={ASKING} step={3} words={["How", "many", <span key="c" style={{ color: E.accent }}>changed?</span>, "👇"]} /></div>
      </div>
    );
  } else if (scene <= 2) {
    const word = scene === 1 ? "Happy" : "Sad";
    title = (
      <div style={{ position: "absolute", left: 80, right: 80, top: 300, height: 250, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16 }}>
        <Mono c={fg} dot={E.accent}>{`Version 0${scene} / 02 · ${scene === 1 ? "C major" : "C minor"}`}</Mono>
        <div style={{ fontSize: 168, fontWeight: 900, letterSpacing: -6, lineHeight: 1 }}><Words f={f} at={2} step={4} words={[<>{word}<span key="d" style={{ color: E.accent }}>.</span></>]} /></div>
      </div>
    );
  } else if (scene === 3) {
    title = (
      <div style={{ position: "absolute", left: 80, right: 80, top: 296, display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
        <Mono c={fg} dot={E.accent}>How many changed?{f >= LAND && <span style={{ color: E.accent }}> · A → A♭</span>}</Mono>
        <SlotRoll id="count" words={["?", "5", "4", "3", "2", <>1<span key="d" style={{ color: E.accent }}>.</span></>]} f={f} at={4} land={LAND} size={190} color={fg} hit={fg} style={{ width: 920 }} />
      </div>
    );
    stage = <Callout f={f} at={LAND + 8} from={[keyX(68), 670]} to={[keyX(68) + 30, 616]} label="A → A♭" c={E.accent} />;
  } else {
    const rows = [
      { word: "Chord", rule: "C major → C minor", keys: [60, 63, 67], moved: 63, label: "E → E♭", at: CUE[1] - 4 },
      { word: "Tune", rule: "A → A♭", keys: [68], moved: 68, label: "A → A♭", at: CUE[2] - 4 },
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
      <div style={{ position: "absolute", left: 80, right: 80, top: 300, height: 250, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 20, opacity: interpolate(f, [10, 16], [0, 1], LINEAR) }}>
        <Mono c={E.accent} dot={E.accent}>Why it works</Mono>
        <div style={{ fontSize: 112, fontWeight: 900, letterSpacing: -4, lineHeight: 1, textAlign: "center" }}><Words f={f} at={12} step={3} words={["Here’s", <span key="w" style={{ color: E.accent }}>why.</span>]} /></div>
      </div>
    );
  }

  const cap = scene === 0 ? { text: script[0].show, f, len, voice: HOOK_VOICE + sec(0) }
    : scene === 3 && f < LAND ? { text: "How many notes *changed?*", f, len: LAND, voice: 20 }
    : scene === 3 ? { text: script[3].show, f: f - LAND, len: ANSWER - LAND, voice: sec(3) }
    : { text: script[scene].show, f, len, voice: sec(scene) + (why ? WHY_VOICE : 2) };
  const happyF = scene === 1 ? f : 0, sadF = scene === 2 ? f : 0;

  return (
    <AbsoluteFill style={{ color: fg, fontFamily: sans }}>
      <Ground c={tone(dark).bg} frame={frame} />
      {why && <WhyGround f={f} frame={frame} />}
      <AbsoluteFill style={{ scale: String(why ? 1 : punch(f, hits, 0.025)) }}>
        {title}
        {!why && <EdPiano dark={dark} {...PIANO} lit={lit} labels={Object.fromEntries(Object.keys(lit).map((m) => [m, NAMES[+m]]))} rings={rings} />}
        {scene <= 2 && !asking && <Mono c={fg} size={22} style={{ position: "absolute", left: 80, top: 640, opacity: 0.7 }}>{`Chord: ${chordAt(part, f)}`}</Mono>}
        {(scene === 1 || scene === 2 || scene === 3) && <Row notes={HAPPY} f={happyF} full={scene > 1} top={1100} dark={dark} label="Happy" />}
        {(scene === 2 || scene === 3) && <Row notes={SAD} f={sadF} full={scene > 2} top={1226} dark={dark} label="Sad" ring={scene === 3 ? f - LAND - 8 : undefined} />}
        {stage}
      </AbsoluteFill>
      {/* page turns: ink circle into the sad version, paper into the answer, orange into the why */}
      {scene === 1 && <CircleWipe f={f} at={PLAY - 10} x={540} y={860} c={E.ink} dur={10} />}
      {scene === 2 && <CircleWipe f={f} at={PLAY - 10} x={540} y={860} c={E.paper} dur={10} />}
      {scene === 3 && <CircleWipe f={f} at={ANSWER - 12} x={540} y={450} c={E.accent} dur={12} />}

      <EdHeader tag="SAME SONG, BUT SAD #2" note={why ? "the answer ↓" : "comment a number 👇"} chapters={["Start", "Happy", "Sad", "Answer", "Why"]} chapter={scene} progress={(f + 1) / len} dark={dark} />
      <EdCaption dark={dark} {...cap} />

      {/* sound: one 100 bpm waltz (drums, piano tune and left hand), page-turn whooshes, the voice */}
      <Audio src={staticFile("vertical/sad-birthday/seg-song.wav")} volume={(v) => (v < HOOK ? 0.6 : v >= ANS_AT ? 0.38 : 0.62) * Math.min(1, (SAD_BIRTHDAY_FRAMES - v) / 25)} />
      <Sequence from={HOOK_VOICE} layout="none"><Audio src={staticFile("vertical/sad-birthday/vo-1.wav")} volume={0.95} /></Sequence>
      <Sfx at={ASK} name="pop" volume={0.3} />
      {[HAPPY_AT, SAD_AT, ANS_AT, WHY].map((at) => <Sfx key={at} at={at - 10} name="whoosh" volume={0.26} />)}
      <Sequence from={HAPPY_AT} layout="none"><Audio src={staticFile("vertical/sad-birthday/vo-2.wav")} volume={0.9} /></Sequence>
      <Sequence from={SAD_AT} layout="none"><Audio src={staticFile("vertical/sad-birthday/vo-3.wav")} volume={0.9} /></Sequence>
      {[8, 14, 20, 27, 34, 42].map((t) => <Sfx key={t} at={ANS_AT + t} name="tick" volume={0.1} />)}
      <Sfx at={ANS_AT + LAND} name="impact" volume={0.28} />
      <Sequence from={ANS_AT + LAND + 1} layout="none"><Audio src={staticFile("vertical/sad-birthday/vo-4.wav")} volume={0.95} /></Sequence>
      <Hit at={ANS_AT + LAND + 2 * B} midis={[69]} volume={0.3} />
      <Hit at={ANS_AT + LAND + 3 * B} midis={[68]} volume={0.34} />
      <Sequence from={WHY + WHY_VOICE} layout="none"><Audio src={staticFile("vertical/sad-birthday/vo-5.wav")} volume={0.95} /></Sequence>
      <Hit at={WHY + CUE[1]} midis={[48, 60, 64, 67]} volume={0.24} />
      <Hit at={WHY + CUE[1] + 3 * B} midis={[48, 60, 63, 67]} volume={0.26} />
      <Hit at={WHY + CUE[2]} midis={[68]} volume={0.26} />
      <Sfx at={WHY + CUE[2] + 30 + 24} name="pop" volume={0.3} />
    </AbsoluteFill>
  );
};

/** Cover, inside the 3:4 crop (y 240–1680). */
export const SadBirthdayCover = () => (
  <AbsoluteFill style={{ color: E.paper, fontFamily: sans }}>
    <Ground c={E.ink} frame={3} />
    <Ghost c={E.paper} size={900} style={{ left: 0, right: 0, top: 260, textAlign: "center", opacity: 0.1 }}>?</Ghost>
    <div style={{ position: "absolute", left: 80, right: 80, top: 300, display: "flex", flexDirection: "column", alignItems: "center", gap: 36 }}>
      <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
        <div style={{ padding: "12px 28px", borderRadius: 999, fontSize: 34, fontWeight: 900, color: E.ink, backgroundColor: E.paper }}>SAME SONG, BUT SAD #2</div>
        <div style={{ padding: "10px 24px", borderRadius: 999, border: `3px solid ${E.paper}` }}><Mono c={E.paper} dot={E.good} size={30}>Easy</Mono></div>
      </div>
      <div style={{ fontSize: 132, fontWeight: 900, letterSpacing: -5, lineHeight: 0.98, textAlign: "center" }}>Happy Birthday,<br />but <span style={{ color: E.accent }}>sad.</span></div>
    </div>
    <EdPiano dark from={60} to={76} top={1000} h={380} lit={{ 68: E.accent }} labels={{ 68: "A♭" }} />
    <div style={{ position: "absolute", left: 80, right: 80, top: 1450, display: "flex", justifyContent: "center" }}><Mono c={E.paper} dot={E.accent} size={34}>How many notes changed?</Mono></div>
  </AbsoluteFill>
);
