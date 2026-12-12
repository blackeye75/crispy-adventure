import { Audio } from "@remotion/media";
import type { ReactNode } from "react";
import { AbsoluteFill, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { LINEAR, OUT, sans } from "../../theme";
import { BEAT, segmentsOf, type Segment } from "../kit";
import { A, Aurora, Chrome, Confetti, Cover, Follow, Glass, Grad, Key, NeonPiano, NOTE, pop, punch, Sfx, Sweep, type Fall } from "../aurora";
import ARR from "./arrangement.json";
import script from "./script.json";
import timing from "./timing.json";

// 3 chords, 4 songs: C, F and G (I, IV and V in C major) under four public-domain tunes: Twinkle Twinkle, Mary Had
// a Little Lamb, Old MacDonald and Jingle Bells. Hook: Twinkle is already playing on frame 0, with the promise on
// screen; song 4 stays hidden ("Guess song 4") until its second bar. Why: C E G + F A C + G B D hold all seven notes
// of C major. Only the tunes fall onto the big keys; each chord card shows its own three keys.

const SEGS = segmentsOf(ARR);
const SONGS = [
  { seg: "s1", name: "Twinkle Twinkle" }, { seg: "s2", name: "Mary Had a Little Lamb" }, { seg: "s3", name: "Old MacDonald" }, { seg: "s4", name: "Jingle Bells" },
];
const STARTS = SONGS.reduce<number[]>((all, s, i) => [...all, i ? all[i - 1] + SEGS[SONGS[i - 1].seg].len * BEAT + 15 : 0], []);
const WHY = STARTS[3] + SEGS.s4.len * BEAT + 15;
const sec = (i: number) => Math.ceil(timing[i].seconds * 30);
const HOOK_VOICE = 10;
const WHY_VOICE = 6;
const WHY_CUES = timing[1].onsets.map((s) => WHY_VOICE + Math.round(s * 30));
export const THREE_CHORDS_FRAMES = WHY + WHY_VOICE + sec(1) + 40;
const REVEAL4 = 4 * BEAT; // song 4's name appears after "Jingle bells, jingle bells"

const PIANO = { from: 60, to: 76 }; // C4 to E5
const CHORDS = [{ name: "C", num: "I", tones: [0, 4, 7], c: A.cyan }, { name: "F", num: "IV", tones: [5, 9, 0], c: A.violet }, { name: "G", num: "V", tones: [7, 11, 2], c: A.pink }];
const tuneOf = (seg: Segment, start: number): Fall[] => seg.notes.filter((n) => n.m >= 60).map((n) => ({ m: n.m, at: start + n.b * BEAT, d: n.d * BEAT - 3, c: A.cyan }));
const FALLS = SONGS.flatMap((s, i) => tuneOf(SEGS[s.seg], STARTS[i]));

/** A chord card: its name, its number in the key and its three keys on a one-octave keyboard. */
const ChordCard = ({ ch, on, f }: { ch: (typeof CHORDS)[number]; on: boolean; f: number }) => {
  const whites = [0, 2, 4, 5, 7, 9, 11], kw = 34;
  return (
    <Glass glow={on ? ch.c : undefined} style={{ width: 280, height: 226, display: "flex", flexDirection: "column", alignItems: "center", gap: 8, paddingTop: 14,
      opacity: on ? 1 : 0.5, scale: String(on ? 1.04 + 0.04 * Math.exp(-f / 5) : 0.96) }}>
      <div style={{ display: "flex", alignItems: "baseline", gap: 14 }}>
        <span style={{ fontSize: 96, fontWeight: 900, lineHeight: 1, color: on ? ch.c : A.text, textShadow: on ? `0 0 40px ${ch.c}` : undefined }}>{ch.name}</span>
        <span style={{ fontSize: 34, fontWeight: 800, color: A.muted }}>{ch.num}</span>
      </div>
      <svg width={kw * 7} height={84}>
        {whites.map((pc, k) => <rect key={pc} x={k * kw + 1.5} y={0} width={kw - 3} height={84} rx={5} fill={ch.tones.includes(pc) ? ch.c : "#e9ecfa"} />)}
        {[1, 3, 6, 8, 10].map((pc) => <rect key={pc} x={whites.indexOf(pc - 1) * kw + kw * 0.68} y={0} width={kw * 0.64} height={50} rx={3} fill="#0d1030" />)}
      </svg>
    </Glass>
  );
};

/** Reel 35: 3 chords, 4 songs. 9:16, about 39 s. */
export const ThreeChordsReel = () => {
  const frame = useCurrentFrame();
  const why = frame >= WHY;
  const i = why ? 4 : STARTS.filter((s) => frame >= s).length - 1;
  const start = why ? WHY : STARTS[i], f = frame - start;
  const len = why ? THREE_CHORDS_FRAMES - WHY : (i < 3 ? STARTS[i + 1] : WHY) - start;
  const seg = why ? undefined : SEGS[SONGS[i].seg];
  const chord = seg ? [...seg.chords].reverse().find((c) => f / BEAT >= c.b)?.c : undefined;
  const changes = seg ? seg.chords.map((c) => start + c.b * BEAT) : [];
  const known = i < 3 || (i === 3 && f >= REVEAL4);

  let title: ReactNode, stage: ReactNode;
  if (i === 0) title = <span style={{ fontSize: 92 }}><Grad>3 chords.</Grad><br />4 songs you know.</span>;
  else if (!why) title = (
    <div>
      <div style={{ fontSize: 40, fontWeight: 800, letterSpacing: 6, color: A.muted }}>SONG {i + 1} OF 4</div>
      <div style={{ fontSize: 88, textWrap: "balance", scale: String(i === 3 && known ? pop(f, REVEAL4, 9, 200) : 1) }}>{known ? (i === 3 ? <Grad>{SONGS[i].name}!</Grad> : SONGS[i].name) : "???"}</div>
    </div>
  );
  else title = <>Here’s <Grad>why</Grad><br />it works</>;

  if (!why) {
    stage = (
      <>
        <div style={{ position: "absolute", left: 80, right: 80, top: 610, display: "flex", justifyContent: "space-between" }}>
          {CHORDS.map((ch) => <ChordCard key={ch.name} ch={ch} on={ch.name === chord} f={frame - Math.max(...changes.filter((c) => c <= frame), -99)} />)}
        </div>
        <AbsoluteFill style={{ scale: String(punch(frame, changes, 0.012)) }}>
          <NeonPiano {...PIANO} f={frame} falls={FALLS} top={1040} h={260} lane={180} speed={7} />
        </AbsoluteFill>
        {i === 3 && <Confetti f={f} at={REVEAL4} x={540} y={420} n={50} />}
      </>
    );
  } else {
    // C E G, then F A C, then G B D light up: together, every white key from C to B
    const groups = [{ ms: [60, 64, 67], at: WHY_CUES[1] + 20, c: A.cyan }, { ms: [65, 69, 60], at: WHY_CUES[1] + 44, c: A.violet }, { ms: [67, 71, 62], at: WHY_CUES[1] + 72, c: A.pink }]; // by note name, inside one octave;
    const lit: Record<number, string> = {};
    groups.forEach((g) => { if (f >= g.at) g.ms.forEach((m) => { lit[m] ??= g.c; }); });
    const all = f >= WHY_CUES[2];
    stage = (
      <>
        <div style={{ position: "absolute", left: 80, right: 80, top: 610, display: "flex", justifyContent: "space-between" }}>
          {CHORDS.map((ch, k) => <ChordCard key={ch.name} ch={ch} on={f >= groups[k].at} f={f - groups[k].at} />)}
        </div>
        <NeonPiano from={60} to={71} f={f} top={900} h={280} lane={40} lit={lit}
          labels={Object.fromEntries([60, 62, 64, 65, 67, 69, 71].map((m) => [m, NOTE[m % 12]]))} />
        {all && (
          <div style={{ position: "absolute", left: 0, right: 0, top: 1196, display: "flex", justifyContent: "center", opacity: interpolate(f, [WHY_CUES[2] + 40, WHY_CUES[2] + 48], [1, 0], LINEAR) }}>
            <Glass glow={A.good} style={{ padding: "14px 40px", fontSize: 48, fontWeight: 900, scale: String(pop(f, WHY_CUES[2] + 10)) }}>All 7 notes ✓</Glass>
          </div>
        )}
        <Follow f={f} at={WHY_CUES[2] + 50} next="3 chords, part 2" />
      </>
    );
  }

  const segVol = (k: number) => (v: number) => (k === 0 ? interpolate(v, [HOOK_VOICE - 4, HOOK_VOICE, HOOK_VOICE + sec(0), HOOK_VOICE + sec(0) + 8], [0.9, 0.55, 0.55, 0.9], LINEAR) : 0.9);
  return (
    <AbsoluteFill style={{ color: A.text, fontFamily: sans }}>
      <Aurora frame={frame} energy={changes.includes(frame) ? 0.6 : 0} />
      <AbsoluteFill style={{ opacity: why ? interpolate(f, [0, 8], [0, 1], LINEAR) : 1, translate: `0px ${why ? interpolate(f, [0, 14], [40, 0], OUT) : 0}px` }}>{stage}</AbsoluteFill>
      <Chrome instant={frame < 4} tag="3 CHORDS" level="EASY" promise={!why && (known && i === 3 ? "Why it works ↓" : "Song 4 is a surprise 👀")}
        chapters={["Song 1", "Song 2", "Song 3", i >= 3 && (why || known) ? "Song 4" : "Song ?", "Why"]} chapter={i} f={f} len={len} title={title}
        caption={why ? script[1].show : i === 0 ? script[0].show : i === 3 && known ? "*Jingle Bells!* Still only C, F and G." : `Song ${i + 1}: only *C*, *F* and *G*.`} />
      <Sweep f={i > 0 ? f : -1} />

      {SONGS.map((s, k) => (
        <Sequence key={s.seg} from={STARTS[k]} durationInFrames={SEGS[s.seg].frames + 30} layout="none">
          <Audio src={staticFile(`vertical/three-chords/seg-${s.seg}.wav`)} volume={segVol(k)} />
        </Sequence>
      ))}
      {STARTS.slice(1).map((s) => <Sfx key={s} at={s - 6} name="whoosh" volume={0.3} />)}
      <Sfx at={STARTS[3] - 42} name="riser" volume={0.22} />
      <Sfx at={STARTS[3] + REVEAL4} name="impact" volume={0.3} />
      <Sequence from={HOOK_VOICE} layout="none"><Audio src={staticFile("vertical/three-chords/vo-1.wav")} volume={0.95} /></Sequence>
      <Sfx at={WHY - 4} name="whoosh" volume={0.3} />
      <Audio src={staticFile("vertical/three-chords/bed-main.wav")} loop volume={(v) => (v < WHY ? 0 : 0.12 * interpolate(v, [WHY, WHY + 10, THREE_CHORDS_FRAMES - 25, THREE_CHORDS_FRAMES], [0, 1, 1, 0], LINEAR))} />
      <Sequence from={WHY + WHY_VOICE} layout="none"><Audio src={staticFile("vertical/three-chords/vo-2.wav")} volume={0.95} /></Sequence>
      {[[60, 64, 67], [65, 69, 72], [67, 71, 74]].map((ms, k) => ms.map((m) => <Key key={`${k}${m}`} at={WHY + WHY_CUES[1] + [20, 44, 72][k]} m={m} volume={0.28} />))}
    </AbsoluteFill>
  );
};

export const ThreeChordsCover = () => (
  <Cover tag="3 CHORDS" level="EASY" title={<><Grad>3 chords</Grad><br />4 songs</>} piano={PIANO} lit={{ 60: A.cyan, 64: A.cyan, 67: A.cyan }} labels={{ 60: "C", 64: "E", 67: "G" }} line={<>Song 4 is a <span style={{ color: A.text }}>surprise</span></>} />
);
