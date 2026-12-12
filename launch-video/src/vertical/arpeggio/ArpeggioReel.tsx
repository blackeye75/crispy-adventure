import { Audio } from "@remotion/media";
import type { ReactNode } from "react";
import { AbsoluteFill, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { LINEAR, sans } from "../../theme";
import { BEAT, Hit, segmentsOf } from "../kit";
import { pop, punch, Sfx, Words } from "../aurora";
import { Callout, CircleWipe, FlatPiano, flatMid, FollowCard, Ground, KaraokeCaption, Mono, SlotRoll } from "../motion";
import { card, P, Sticker } from "../pop";
import ARR from "./arrangement.json";
import script from "./script.json";
import timing from "./timing.json";

// Reel 38, Pattern #8: the pretty arpeggio. Root, fifth, octave and tenth (the 3rd an octave up) of any major or
// minor chord: 1 5 8 10. Bright pop palette with the reference-clip motion: the ground hard-cuts on every chord behind
// a locked piano, the chord name rolls like a slot machine, blueprint callouts name the four notes, a grid of all
// 24 chords multiplies out. Twist: lower the tenth a half step and C turns into C minor. The comment question
// ("which note makes it pretty?") is answered in the why: the 3rd, up on top.
// OWNER REVIEW: the guitar view shows only where the four notes are (A string fret 3, D, G and B strings fret 5 for C);
// no fingering is shown or said. Sound is piano throughout; a real guitar clip from the owner would be better.

const SEGS = segmentsOf(ARR);
const sec = (i: number) => Math.ceil(timing[i].seconds * 30);
const SHOW = 0, PIANO = 240, GUITAR = 420, TWIST = 540, WHY = 720;
export const ARPEGGIO_FRAMES = WHY + 8 + sec(4) + 52;
const cues = (i: number, lead: number) => timing[i].onsets.map((s) => lead + Math.round(s * 30));
const HOOK_CUE = cues(0, 4), PIANO_CUE = cues(1, 4), GUITAR_CUE = cues(2, 0), TWIST_CUE = cues(3, 0), WHY_CUE = cues(4, 8);
const FAST = 120; // the pattern at full speed, after the slow walk-through

const KEYS = { from: 41, to: 64, top: 760, h: 380 }; // F2 to E4
const keyX = (m: number) => 80 + flatMid(41, 64, m);
const C = [48, 55, 60, 64], CM = [48, 55, 60, 63];
const DEG = ["1", "5", "8", "10"];
const GROUND: Record<string, string> = { C: P.bg, G: P.navy, Am: P.coral, F: P.blue };
const CHORD_NAMES = ["C", "D♭", "D", "E♭", "E", "F", "G♭", "G", "A♭", "A", "B♭", "B"];

/** Notes of a segment as frames from its start, with the chord they belong to. */
const timed = (seg: string) => SEGS[seg].notes.map((n) => ({ at: Math.round(n.b * BEAT), m: n.m }));
const chordAt = (seg: string, f: number) => [...SEGS[seg].chords].reverse().find((c) => f >= c.b * BEAT)?.c ?? "C";
const ringsOf = (notes: { at: number; m: number }[], f: number): [number, number][] => notes.filter((n) => f >= n.at && f - n.at < 14).map((n) => [n.m, f - n.at]);
const VOICINGS: Record<string, number[]> = { C, G: [43, 50, 55, 59], Am: [45, 52, 57, 60], F: [41, 48, 53, 57], D: [50, 57, 62, 66], Cm: CM };

/** A neck from fret 0 to 8, high e on top: the four notes of the shape, sliding `shift` frets up. */
const Neck = ({ f, shift, rings }: { f: number; shift: number; rings: number[] }) => {
  const X0 = 70, FW = 100, SY = 62, Y0 = 60;
  const dots = [{ s: 4, fret: 3 }, { s: 3, fret: 5 }, { s: 2, fret: 5 }, { s: 1, fret: 5 }]; // strings 5, 4, 3, 2 (0 = high e)
  return (
    <div style={{ ...card, position: "absolute", left: 80, top: 610, width: 920, height: 470 }}>
      <svg width={912} height={462}>
        <rect x={X0 - 8} y={Y0 - 6} width={10} height={SY * 5 + 12} rx={4} fill={P.navy} />
        {Array.from({ length: 8 }, (_, k) => <rect key={k} x={X0 + (k + 1) * FW - 2} y={Y0} width={4} height={SY * 5} fill={P.navy} opacity={0.35} />)}
        {[3, 5, 7].map((fr) => <circle key={fr} cx={X0 + (fr - 0.5) * FW} cy={Y0 + SY * 2.5} r={10} fill={P.navy} opacity={0.12} />)}
        {Array.from({ length: 6 }, (_, s) => <rect key={s} x={X0} y={Y0 + s * SY - (1 + s * 0.4)} width={FW * 8 + 6} height={2 + s * 0.8} fill={P.navy} />)}
        {["e", "B", "G", "D", "A", "E"].map((n, s) => <text key={n + s} x={X0 - 34} y={Y0 + s * SY + 10} textAnchor="middle" fontFamily={sans} fontWeight={800} fontSize={28} fill={P.navy}>{n}</text>)}
        {[1, 3, 5, 7].map((fr) => <text key={fr} x={X0 + (fr - 0.5) * FW} y={Y0 + SY * 5 + 52} textAnchor="middle" fontFamily={sans} fontWeight={800} fontSize={26} fill={P.muted}>{fr}</text>)}
        {dots.map((d, k) => {
          const s = pop(f, 4 + k * 6, 11, 200), cx = X0 + (d.fret + shift - 0.5) * FW, cy = Y0 + d.s * SY, age = rings[k];
          return (
            <g key={k} style={{ scale: String(s), transformOrigin: `${cx}px ${cy}px` }}>
              {age >= 0 && age < 14 && <circle cx={cx} cy={cy} r={26 + age * 2.2} fill="none" stroke={P.coral} strokeWidth={5} opacity={1 - age / 14} />}
              <circle cx={cx} cy={cy} r={26} fill={k === 3 ? P.blue : P.coral} stroke={P.navy} strokeWidth={4} />
              <text x={cx} y={cy + 10} textAnchor="middle" fontFamily={sans} fontWeight={900} fontSize={k === 3 ? 24 : 28} fill={P.white}>{DEG[k]}</text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};

/** Reel 38: Pattern #8, the pretty arpeggio. 9:16, about 32 s. */
export const ArpeggioReel = () => {
  const frame = useCurrentFrame();
  const scene = frame >= WHY ? 4 : frame >= TWIST ? 3 : frame >= GUITAR ? 2 : frame >= PIANO ? 1 : 0;
  const start = [SHOW, PIANO, GUITAR, TWIST, WHY][scene], f = frame - start;
  const len = [PIANO, GUITAR, TWIST, WHY, ARPEGGIO_FRAMES][scene] - start;

  const showChord = chordAt("show", f);
  const sad = scene === 3 && f >= 60;
  const ground = scene === 0 ? GROUND[showChord] : scene === 2 ? P.blue : scene === 3 ? (sad ? P.navy : P.bg) : P.bg;
  const fg = ground === P.bg ? P.navy : P.white;

  // keys and rings for this frame
  const lit: Record<number, string> = {}, labels: Record<number, ReactNode> = {};
  let rings: [number, number][] = [], hits: number[] = [];
  if (scene === 0) {
    VOICINGS[showChord].forEach((m) => (lit[m] = P.coral));
    if (f >= 90) VOICINGS[showChord].forEach((m, k) => (labels[m] = DEG[k]));
    rings = ringsOf(timed("show"), f);
    hits = SEGS.show.chords.map((c) => c.b * BEAT);
  } else if (scene === 1) {
    C.forEach((m, k) => { if (f >= PIANO_CUE[k] || f >= FAST) { lit[m] = k === 3 ? P.blue : P.coral; labels[m] = DEG[k]; } });
    rings = f < FAST ? PIANO_CUE.map((c, k): [number, number] => [C[k], f - c]).filter(([, a]) => a >= 0 && a < 14) : ringsOf(timed("fast"), f - FAST);
    hits = [FAST];
  } else if (scene === 3) {
    (sad ? CM : C).forEach((m, k) => { lit[m] = k === 3 ? P.blue : P.coral; labels[m] = DEG[k]; });
    rings = ringsOf(timed("twist"), f);
    hits = [60];
  } else if (scene === 4) {
    C.forEach((m, k) => { lit[m] = k === 3 ? P.blue : P.coral; labels[m] = DEG[k]; });
  }

  let title: ReactNode = null, stage: ReactNode = null;
  if (scene === 0) {
    const ask = f >= HOOK_CUE[2];
    title = !ask ? (
      <div style={{ fontSize: 112, fontWeight: 900, letterSpacing: -4, lineHeight: 1.02, textAlign: "center" }}>
        <Words f={f} at={0} step={3} instant={f < 2} words={["4", "notes."]} /><br />
        <span style={{ fontSize: 84 }}><Words f={f} at={HOOK_CUE[1]} step={3} words={["Pretty", "on", <span key="a" style={{ backgroundColor: P.coral, color: P.white, padding: "0 14px", borderRadius: 14, boxShadow: `5px 5px 0 ${P.navy}`, display: "inline-block", rotate: "-2deg" }}>any</span>, "chord."]} /></span>
      </div>
    ) : (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 22 }}>
        <Mono c={fg} dot={P.coral}>Comment before the answer</Mono>
        <div style={{ fontSize: 96, fontWeight: 900, letterSpacing: -3, lineHeight: 1.02, textAlign: "center" }}><Words f={f} at={HOOK_CUE[2]} step={3} words={["Which", "note", "makes", "it", "pretty?", "👇"]} /></div>
      </div>
    );
    // the chord name rolls to the next one on every change, pinned above the locked piano
    const idx = SEGS.show.chords.filter((c) => f >= c.b * BEAT).length - 1;
    const names = SEGS.show.chords.map((c) => c.c);
    const changeAt = SEGS.show.chords[idx].b * BEAT;
    const step = Math.floor(f / (BEAT / 2)) % 8;
    stage = (
      <>
      <div style={{ position: "absolute", left: 80, right: 80, top: 1186, display: "flex", justifyContent: "space-between" }}>
        {[0, 1, 2, 3, 2, 1, 2, 3].map((d, k) => (
          <div key={k} style={{ width: 96, height: 96, borderRadius: 99, border: `4px solid ${fg}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 40, fontWeight: 900,
            backgroundColor: k === step ? (d === 3 ? P.blue : P.coral) : "transparent", color: k === step ? P.white : fg, scale: String(k === step ? 1.12 : 1), opacity: f >= 90 ? 1 : 0.35 }}>{f >= 90 ? DEG[d] : ""}</div>
        ))}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 606, display: "flex", justifyContent: "center" }}>
        <div style={{ ...card, padding: "0 36px", display: "flex", alignItems: "center", gap: 18 }}>
          <Mono c={P.navy} size={22}>Chord</Mono>
          <SlotRoll id="chord" words={idx === 0 ? ["C"] : [names[idx - 1], names[idx]]} f={f} at={changeAt - 4} land={changeAt + 2} size={96} color={P.navy} hit={P.coral} style={{ width: 170 }} />
        </div>
      </div>
      </>
    );
  } else if (scene === 1) {
    title = (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
        <Mono c={P.navy} dot={P.coral}>{f < FAST ? "Piano · slow" : "Piano · full speed"}</Mono>
        <div style={{ display: "flex", gap: 64, fontSize: 168, fontWeight: 900, letterSpacing: -6, lineHeight: 1 }}>
          {DEG.map((d, k) => { const s = pop(f, PIANO_CUE[k], 9, 220); return <span key={d} style={{ display: "inline-block", color: k === 3 ? P.blue : P.navy, scale: String(Math.max(0.001, s)), opacity: Math.min(1, s * 2) }}>{d}</span>; })}
        </div>
      </div>
    );
    stage = (
      <>
        <Callout f={f} at={PIANO_CUE[0]} from={[keyX(48), 756]} to={[keyX(48), 712]} label="1 · root" c={P.navy} />
        <Callout f={f} at={PIANO_CUE[1]} from={[keyX(55), 756]} to={[keyX(55), 662]} label="5 · fifth" c={P.navy} />
        <Callout f={f} at={PIANO_CUE[2]} from={[keyX(60), 756]} to={[keyX(60), 712]} label="8 · octave" c={P.navy} side="left" />
        <Callout f={f} at={PIANO_CUE[3]} from={[keyX(64), 756]} to={[keyX(64), 608]} label="10 · the 3rd, up high" c={P.blue} side="left" />
        <div style={{ position: "absolute", left: 0, right: 0, top: 1176, display: "flex", justifyContent: "center" }}><Sticker f={f} at={16} bg={P.coral} tilt={-3}>🔖 Save this</Sticker></div>
      </>
    );
  } else if (scene === 2) {
    const anyChord = f >= GUITAR_CUE[1];
    const count = Math.round(interpolate(f, [GUITAR_CUE[1] + 4, GUITAR_CUE[1] + 30], [1, 24], { ...LINEAR, easing: (t) => t * t }));
    const notes = timed("guitar"), shift = interpolate(pop(f, 60, 14, 160), [0, 1], [0, 2]);
    const voicing = VOICINGS[chordAt("guitar", f)];
    const ringAges = voicing.map((m) => { const last = notes.filter((n) => n.m === m && n.at <= f).pop(); return last ? f - last.at : -1; });
    title = (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 20 }}>
        <Mono c={P.white} dot={P.coral}>{anyChord ? "Guitar · slide it" : "Guitar · one note per string"}</Mono>
        <div style={{ fontSize: 104, fontWeight: 900, letterSpacing: -4, lineHeight: 1, textAlign: "center" }}>
          {anyChord ? <>Any chord. <span style={{ color: P.bg }}>All {count}.</span></> : <Words f={f} at={0} step={3} words={["Same", "4", "notes."]} />}
        </div>
      </div>
    );
    stage = (
      <>
        <Neck f={f} shift={shift} rings={ringAges} />
        <div style={{ position: "absolute", right: 104, top: 628 }}><Mono c={P.navy} size={24}>{f >= 60 ? "D · 2 frets up" : "C"}</Mono></div>
        <div style={{ position: "absolute", left: 80, top: 1112, width: 920, display: "grid", gridTemplateColumns: "repeat(12, 1fr)", gap: 6 }}>
          {Array.from({ length: 24 }, (_, k) => {
            const on = anyChord && k < count, name = CHORD_NAMES[k % 12] + (k >= 12 ? "m" : "");
            return (
              <div key={k} style={{ height: 66, borderRadius: 12, border: `3px solid ${P.navy}`, backgroundColor: on ? (k === 0 || k === 2 ? P.coral : P.white) : "rgba(255,255,255,0.12)",
                display: "flex", alignItems: "center", justifyContent: "center", fontSize: name.length > 2 ? 22 : 26, fontWeight: 900, color: P.navy, scale: String(on ? pop(f, GUITAR_CUE[1] + 4 + k, 10, 240) : 1), opacity: anyChord ? 1 : 0.0 }}>{on ? name : ""}</div>
            );
          })}
        </div>
      </>
    );
  } else if (scene === 3) {
    const moving = f >= TWIST_CUE[1] + 8;
    title = (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 20 }}>
        <Mono c={fg} dot={P.coral}>The twist</Mono>
        <div style={{ fontSize: 100, fontWeight: 900, letterSpacing: -3, lineHeight: 1.04, textAlign: "center" }}>
          {f < TWIST_CUE[1] ? <Words f={f} at={0} step={3} words={["Now", "the", "twist."]} /> : f < TWIST_CUE[2] ? <Words f={f} at={TWIST_CUE[1]} step={3} words={["Lower", "the", <span key="t" style={{ color: P.blue }}>top</span>, "note."]} />
            : <Words f={f} at={TWIST_CUE[2]} step={3} words={["Now", "it’s", <span key="s" style={{ color: P.coral }}>sad.</span>]} />}
        </div>
      </div>
    );
    stage = (
      <>
        {moving && <Callout f={f} at={TWIST_CUE[1] + 8} from={[keyX(sad ? 63 : 64), 756]} to={[keyX(64) - 40, 640]} label="E → E♭ · one key down" c={fg} side="left" />}
        <div style={{ position: "absolute", left: 0, right: 0, top: 1180, display: "flex", justifyContent: "center", gap: 32 }}>
          {[["C major", "happy", !sad], ["C minor", "sad", sad]].map(([name, mood, on]) => (
            <div key={String(name)} style={{ ...card, padding: "14px 30px", display: "flex", alignItems: "center", gap: 16, backgroundColor: on ? P.white : "transparent", borderColor: on ? P.navy : fg, boxShadow: on ? card.boxShadow : "none", scale: String(on ? 1.04 : 0.94), opacity: on ? 1 : 0.6 }}>
              <span style={{ fontSize: 40, fontWeight: 900, color: on ? P.navy : fg }}>{name}</span>
              <Mono c={on ? P.coral : fg} size={22}>{mood}</Mono>
            </div>
          ))}
        </div>
      </>
    );
  } else {
    title = (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 20, opacity: interpolate(f, [8, 14], [0, 1], LINEAR) }}>
        <Mono c={P.navy} dot={P.coral}>The answer</Mono>
        <div style={{ fontSize: 112, fontWeight: 900, letterSpacing: -4, lineHeight: 1 }}><Words f={f} at={10} step={3} words={["Here’s", <span key="w" style={{ color: P.coral }}>why.</span>]} /></div>
      </div>
    );
    stage = (
      <>
        <Callout f={f} at={WHY_CUE[1]} from={[keyX(64), 756]} to={[keyX(64) - 30, 664]} label="10 = the 3rd: happy or sad" c={P.blue} side="left" />
        <Callout f={f} at={WHY_CUE[2]} from={[keyX(64), 756]} to={[keyX(64) - 30, 612]} label="on top = heard first" c={P.navy} side="left" />
        {f >= WHY_CUE[2] + 14 && f < WHY_CUE[2] + 70 && (
          <div style={{ position: "absolute", left: 0, right: 0, top: 1180, display: "flex", justifyContent: "center" }}><Sticker f={f} at={WHY_CUE[2] + 14} bg={P.mint} tilt={-2}>Answer: the 10 ✓</Sticker></div>
        )}
        <FollowCard f={f} at={WHY_CUE[2] + 70} next="Pattern #9" ink={P.navy} paper={P.white} accent={P.coral} top={1176} />
      </>
    );
  }

  const capIdx = scene, voiceLead = [4, 4, 0, 0, 8][scene];
  const chapters = ["Hear it", "Piano", "Guitar", "Twist", "Why"];
  return (
    <AbsoluteFill style={{ color: fg, fontFamily: sans }}>
      <Ground c={ground} frame={frame} grain={0.07} />
      {scene === 4 && <><AbsoluteFill style={{ backgroundColor: P.coral }} /><CircleWipe f={f} at={1} x={keyX(64)} y={900} c={P.bg} dur={14} /><Ground c="transparent" frame={frame} grain={0.07} /></>}
      <AbsoluteFill style={{ scale: String(punch(f, hits, 0.025)) }}>
        <div style={{ position: "absolute", left: 80, right: 80, top: 290, height: 270, display: "flex", alignItems: "center", justifyContent: "center" }}>{title}</div>
        {scene !== 2 && (
          <>
            <div style={{ position: "absolute", left: 72, top: KEYS.top - 8, width: 936, height: KEYS.h + 16, borderRadius: 22, backgroundColor: P.navy, boxShadow: `8px 8px 0 ${fg === P.navy ? "rgba(27,31,59,0.35)" : "rgba(0,0,0,0.3)"}` }} />
            <FlatPiano {...KEYS} lit={lit} labels={labels} rings={rings} white={P.white} black={P.navy} edge={P.navy} ink={P.white} ring={fg} />
          </>
        )}
        {stage}
      </AbsoluteFill>
      {scene === 3 && <CircleWipe f={f} at={len - 10} x={keyX(63)} y={900} c={P.coral} dur={10} />}

      {/* header, y 150–250 */}
      <div style={{ position: "absolute", left: 80, right: 80, top: 150, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
          <div style={{ padding: "8px 20px", borderRadius: 999, fontSize: 28, fontWeight: 900, color: fg === P.navy ? P.white : P.navy, backgroundColor: fg }}>PATTERN #8</div>
          <div style={{ padding: "8px 20px", borderRadius: 999, fontSize: 28, fontWeight: 900, color: P.white, backgroundColor: P.mint, border: `3px solid ${P.navy}` }}>EASY</div>
        </div>
        <Mono c={fg} size={20}>{scene === 4 ? "the answer ↓" : "answer at the end 👀"}</Mono>
      </div>
      <div style={{ position: "absolute", left: 80, right: 80, top: 216, display: "flex", gap: 8 }}>
        {chapters.map((name, k) => (
          <div key={name} style={{ flex: 1 }}>
            <div style={{ height: 7, borderRadius: 4, backgroundColor: fg === P.navy ? "rgba(27,31,59,0.2)" : "rgba(255,255,255,0.25)", overflow: "hidden" }}>
              <div style={{ height: 7, width: `${k < scene ? 100 : k === scene ? 100 * Math.min(1, (f + 1) / len) : 0}%`, backgroundColor: fg }} />
            </div>
            <Mono c={fg} size={16} style={{ marginTop: 8, opacity: k === scene ? 1 : 0.55 }}>{name}</Mono>
          </div>
        ))}
      </div>
      <KaraokeCaption text={script[capIdx].show} f={f} len={len} voice={voiceLead + sec(capIdx)} card={{ backgroundColor: P.white, border: `4px solid ${P.navy}`, borderRadius: 24, boxShadow: `6px 6px 0 ${P.navy}` }}
        on={P.navy} off="rgba(27,31,59,0.28)" hit={P.coral} bar={P.coral} />

      {/* sound */}
      <Audio src={staticFile("vertical/arpeggio/seg-show.wav")} volume={(v) => interpolate(v, [0, HOOK_CUE[0], HOOK_CUE[0] + 6, 196, 210], [0.7, 0.7, 0.42, 0.42, 0.65], LINEAR)} />
      <Sequence from={HOOK_CUE[0]} layout="none"><Audio src={staticFile("vertical/arpeggio/vo-1.wav")} volume={0.95} /></Sequence>
      {SEGS.show.chords.slice(1).map((c) => <Sfx key={c.b} at={c.b * BEAT - 2} name="whoosh" volume={0.16} />)}
      <Sequence from={PIANO} durationInFrames={FAST + 6} layout="none"><Audio src={staticFile("vertical/arpeggio/bed-c.wav")} loop volume={0.36} /></Sequence>
      <Sequence from={PIANO + PIANO_CUE[0] - 4} layout="none"><Audio src={staticFile("vertical/arpeggio/vo-2.wav")} volume={0.95} /></Sequence>
      {C.map((m, k) => <Hit key={m} at={PIANO + PIANO_CUE[k]} midis={[m]} volume={0.38} />)}
      <Sequence from={PIANO + FAST} layout="none"><Audio src={staticFile("vertical/arpeggio/seg-fast.wav")} volume={0.62} /></Sequence>
      <Sfx at={PIANO - 3} name="whoosh" volume={0.25} />
      <Sequence from={GUITAR} layout="none"><Audio src={staticFile("vertical/arpeggio/seg-guitar.wav")} volume={0.42} /><Audio src={staticFile("vertical/arpeggio/vo-3.wav")} volume={0.95} /></Sequence>
      <Sfx at={GUITAR - 3} name="whoosh" volume={0.25} />
      <Sfx at={GUITAR + 60} name="pop" volume={0.22} />
      <Sfx at={GUITAR + GUITAR_CUE[1] + 4} name="riser" volume={0.14} />
      <Sequence from={TWIST} layout="none"><Audio src={staticFile("vertical/arpeggio/seg-twist.wav")} volume={0.42} /><Audio src={staticFile("vertical/arpeggio/vo-4.wav")} volume={0.95} /></Sequence>
      <Sfx at={TWIST - 3} name="whoosh" volume={0.25} />
      <Sfx at={TWIST + 60} name="impact" volume={0.28} />
      <Sfx at={WHY - 10} name="whoosh" volume={0.3} />
      <Sequence from={WHY} layout="none"><Audio src={staticFile("vertical/arpeggio/bed-c.wav")} loop volume={(v) => 0.3 * interpolate(v, [0, 10, ARPEGGIO_FRAMES - WHY - 30, ARPEGGIO_FRAMES - WHY], [0, 1, 1, 0], LINEAR)} /></Sequence>
      <Sequence from={WHY + WHY_CUE[0]} layout="none"><Audio src={staticFile("vertical/arpeggio/vo-5.wav")} volume={0.95} /></Sequence>
      <Hit at={WHY + WHY_CUE[1] + 4} midis={[64]} volume={0.45} />
      <Hit at={WHY + WHY_CUE[1] + 22} midis={[63]} volume={0.45} />
      {C.map((m, k) => <Hit key={m} at={WHY + WHY_CUE[2] + 4 + k * 7} midis={[m]} volume={0.4} />)}
      <Sfx at={WHY + WHY_CUE[2] + 14} name="ding" volume={0.25} />
      <Sfx at={WHY + WHY_CUE[2] + 70 + 24} name="pop" volume={0.3} />
    </AbsoluteFill>
  );
};

/** Cover, inside the 3:4 crop (y 240–1680). */
export const ArpeggioCover = () => (
  <AbsoluteFill style={{ color: P.navy, fontFamily: sans }}>
    <Ground c={P.bg} frame={3} grain={0.07} />
    <div style={{ position: "absolute", left: 80, right: 80, top: 300, display: "flex", flexDirection: "column", alignItems: "center", gap: 36 }}>
      <div style={{ display: "flex", gap: 16 }}>
        <div style={{ padding: "12px 28px", borderRadius: 999, fontSize: 36, fontWeight: 900, color: P.white, backgroundColor: P.navy }}>PATTERN #8</div>
        <div style={{ padding: "12px 28px", borderRadius: 999, fontSize: 36, fontWeight: 900, color: P.white, backgroundColor: P.mint, border: `3px solid ${P.navy}` }}>EASY</div>
      </div>
      <div style={{ fontSize: 150, fontWeight: 900, letterSpacing: -6, lineHeight: 0.98, textAlign: "center" }}>4 notes.<br /><span style={{ fontSize: 110 }}>Pretty on <span style={{ backgroundColor: P.coral, color: P.white, padding: "0 18px", borderRadius: 18, boxShadow: `7px 7px 0 ${P.navy}`, display: "inline-block", rotate: "-2deg" }}>any</span> chord</span></div>
    </div>
    <div style={{ position: "absolute", left: 72, top: 1052, width: 936, height: 356, borderRadius: 22, backgroundColor: P.navy }} />
    <FlatPiano from={41} to={64} top={1060} h={340} lit={{ 48: P.coral, 55: P.coral, 60: P.coral, 64: P.blue }} labels={{ 48: "1", 55: "5", 60: "8", 64: "10" }} white={P.white} black={P.navy} edge={P.navy} ink={P.white} />
    <div style={{ position: "absolute", left: 80, right: 80, top: 1470, display: "flex", justifyContent: "center" }}><Mono c={P.navy} dot={P.coral} size={34}>Save it for later</Mono></div>
  </AbsoluteFill>
);
