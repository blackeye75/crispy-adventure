import { Audio } from "@remotion/media";
import type { ReactNode } from "react";
import { AbsoluteFill, Sequence, staticFile, useCurrentFrame } from "remotion";
import { sans } from "../../theme";
import { FollowCard, Ground, Mono } from "../motion";
import { P, Sticker } from "../pop";
import { BACK_OUT, Burst, CAM0, Camera, Chars, EXPO_IN_OUT, Flash, Fx, Glitch, Neck3D, Odometer, Piano3D, ProCaption, ProHeader, rgb, ring, shake, Shutter, Slam, tween, type Keys } from "../pro";
import { BAND, big, Chips, CW, DotGrid, GX, H1, H2, italic, Marker, notesOf, type Note, PIANO, pill, Roadmap, SLOT } from "../viral";
import ARR from "./arrangement.json";
import script from "./script.json";
import timing from "./timing.json";

// Reel 43, Pattern #11: the walk-up. Built with REEL-VIRAL.md. The bass walks by scale steps into the next chord
// (C D E into F, G A B into C), and that one move makes plain chords sound produced. Twist: walk down
// (C B A G F under C, G/B, Am, G, F) and it turns emotional. Comment question: how many notes make it pro? (two).
// Everything sits on one 120 bpm grid: a beat is 15 frames and every scene starts on a bar line of the song.
// OWNER REVIEW: the guitar scene only places the notes (G on the low E string, fret 3; A, B and C on the A string,
// open, fret 2 and fret 3). No fingering is shown or said.

const BT = 15, BAR = 60;
const SHOW = 0, PLAIN = 240, WALK = 360, GUITAR = 480, TWIST = 600, ANSWER = 780, WHY = 900;
export const WALKUP_FRAMES = 1140;
const SCENES = [
  { start: SHOW, part: "show", bg: P.bg, line: 0, lead: 2, ch: 0 }, { start: PLAIN, part: "plain", bg: P.bg, line: 1, lead: 4, ch: 0 },
  { start: WALK, part: "walk", bg: P.bg, line: 2, lead: -6, ch: 1 }, { start: GUITAR, part: "guitar", bg: P.bg, line: 3, lead: 4, ch: 2 },
  { start: TWIST, part: "twist", bg: P.navy, line: 4, lead: 4, ch: 3 }, { start: ANSWER, part: "answer", bg: P.coral, line: 5, lead: 4, ch: 4 },
  { start: WHY, part: "why", bg: P.bg, line: 6, lead: 8, ch: 4 },
];
const CHAPTERS = [[SHOW, WALK], [WALK, GUITAR], [GUITAR, TWIST], [TWIST, ANSWER], [ANSWER, WALKUP_FRAMES]];
const ROADMAP = ["Plain", "Walk", "Guitar", "Down", "Answer"];
const NOTES = SCENES.map((s) => notesOf(ARR, s.part, BT));
const ALL_HITS = SCENES.flatMap((s, i) => NOTES[i].map((n) => s.start + n.at));
const NAME: Record<number, string> = { 41: "F", 43: "G", 45: "A", 47: "B", 48: "C", 50: "D", 52: "E", 53: "F" };
const KEYS = { from: 41, to: 65 }; // F2 to F4: the walking bass and the chords' lower notes, 15 white keys of 61 px
const isBass = (n: Note) => n.m < 55;
const on = (line: number, part: number, lead: number) => lead + Math.round(timing[line].onsets[part] * 30);
const lineOf = (i: number) => { const l = script[i] as { say?: string | string[]; caption?: string[]; hi?: string[] }; return { say: l.caption ?? l.say ?? "", hi: l.hi }; };

/** The bass walk being played: the latest run of bass notes that each move one scale step (1 or 2 semitones). */
const walkNow = (notes: Note[], t: number) => {
  const bass = notes.filter((n) => isBass(n) && n.at <= t);
  const run: Note[] = [];
  for (let i = bass.length - 1; i >= 0; i--) {
    if (run.length && ![1, 2].includes(Math.abs(run[0].m - bass[i].m))) break;
    run.unshift(bass[i]);
  }
  return run.length >= 2 ? run : [];
};

/** Rising (or falling) stairs above the keys, one numbered step per walking note. */
const Stairs = ({ k, run, t, c, ink }: { k: Keys; run: Note[]; t: number; c: string; ink: string }) => {
  if (!run.length) return null;
  const sorted = [...new Set(run.map((n) => n.m))].sort((a, b) => a - b);
  const pt = (n: Note) => [k.mid(n.m), -40 - sorted.indexOf(n.m) * 34] as const;
  const d = run.map((n, i) => { const [x, y] = pt(n); if (!i) return `M${x},${y}`; const [px] = pt(run[i - 1]); return `L${(px + x) / 2},${pt(run[i - 1])[1]} L${(px + x) / 2},${y} L${x},${y}`; }).join(" ");
  return (
    <g>
      <path d={d} fill="none" stroke={ink} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round" opacity={0.85} />
      {run.map((n, i) => {
        const [x, y] = pt(n), s = tween(t, n.at, n.at + 6, 0.3, 1, BACK_OUT);
        return (
          <g key={i} style={{ scale: String(s), transformOrigin: `${x}px ${y}px` }}>
            <circle cx={x} cy={y} r={30} fill={i === run.length - 1 ? c : P.white} stroke={P.navy} strokeWidth={4} />
            <text x={x} y={y + 11} textAnchor="middle" fontFamily={sans} fontWeight={900} fontSize={32} fill={i === run.length - 1 && c !== P.mint ? P.white : P.navy}>{NAME[n.m]}</text>
          </g>
        );
      })}
    </g>
  );
};

export const WalkupReel = () => {
  const frame = useCurrentFrame();
  const si = SCENES.filter((s) => frame >= s.start).length - 1, S = SCENES[si], t = frame - S.start;
  const len = (si + 1 < SCENES.length ? SCENES[si + 1].start : WALKUP_FRAMES) - S.start;
  const ch = S.ch, fg = S.bg === P.bg ? P.navy : P.white;
  const H = { play: on(0, 1, 2), ask: on(0, 2, 2), secret: on(0, 3, 2) };
  const MORPH = H.ask - 18;
  const notes = NOTES[si];

  const keys = (c: string, extra?: (k: Keys) => ReactNode, labels: Record<number, ReactNode> = {}) => {
    const glow: Record<number, number> = {}, lit: Record<number, string> = {};
    notes.filter((n) => n.at <= t).forEach((n) => { glow[n.m] = Math.max(glow[n.m] ?? 0, Math.exp(-(t - n.at) / 9)); if (t < n.at + n.d) lit[n.m] = isBass(n) ? c : P.white; });
    const run = walkNow(notes, t), ink = S.bg === P.navy ? P.white : P.navy;
    return (
      <Piano3D from={KEYS.from} to={KEYS.to} width={CW} h={PIANO.h} f={t} tilt={18} glow={glow} glowC={c} lit={lit} labels={labels} sweep={si === 0 ? undefined : 2} style={{ left: GX, top: PIANO.top }}
        overlay={(k) => <>{extra?.(k)}<Stairs k={k} run={run} t={t} c={c} ink={ink} /></>} />
    );
  };

  let world: ReactNode = null, title: ReactNode = null, band: ReactNode = null, slot: ReactNode = null;
  const beat = (b: number) => b * BT;
  if (si === 0) {
    world = keys(P.coral);
    if (t >= H.play - 2 && t < MORPH + 24) band = (
      <>
        <div style={{ position: "absolute", left: GX, width: CW, top: BAND.top, height: 64, display: "flex", alignItems: "center", justifyContent: "center", gap: 14, ...big, fontSize: 56, letterSpacing: -2, color: P.navy, opacity: tween(t, MORPH, MORPH + 6, 1, 0) }}>
          <Chars text="You’ll play it in" f={t} at={H.play} />
          <span style={{ display: "inline-block", padding: "4px 18px", borderRadius: 16, backgroundColor: P.navy, color: P.bg, scale: String(tween(t, H.play + 10, H.play + 18, 0.3, 1, BACK_OUT)) }}>30 s</span>
        </div>
        <Roadmap t={t} steps={ROADMAP} at={H.play + 14} morph={MORPH} />
      </>
    );
    else if (t >= MORPH + 24) band = <Chips names={["C", "F", "G", "C"]} ats={[0, 4, 8, 12].map(beat)} t={t} c={P.coral} />;
    title = t < H.ask - 4 ? (
      <div style={{ ...big, fontSize: H1, color: P.navy, scale: String(tween(t, 0, 10, 1.06, 1)), display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
        <div>These chords</div>
        <div>sound <Marker f={t} at={0} c={P.white}><span style={{ ...italic, color: P.coral }}>pro.</span></Marker></div>
      </div>
    ) : t < H.secret - 2 ? (
      <>
        <Mono c={P.navy} dot={P.coral}>💬 Comment your guess</Mono>
        <div style={{ ...big, fontSize: H1, color: P.navy }}><Slam f={t} at={H.ask - 4} from={1.8}>How many <span style={{ ...italic, color: P.coral }}>notes?</span></Slam></div>
      </>
    ) : (
      <>
        <Mono c={P.navy} dot={P.coral}>The secret</Mono>
        <div style={{ ...big, fontSize: H1, color: P.navy }}><Chars text="Walk the bass." f={t} at={H.secret - 2} accent={(w) => (w === "bass." ? { ...italic, color: P.coral } : undefined)} /></div>
      </>
    );
  } else if (si === 1) {
    const now = on(1, 1, 4);
    world = keys(P.coral);
    band = <Chips names={["G", "C"]} ats={[0, beat(4)]} t={t} c={P.coral} />;
    title = t < now - 2 ? (
      <>
        <Mono c={P.navy} dot={P.coral}>Chapter 1 · plain</Mono>
        <div style={{ ...big, fontSize: H1, color: P.navy }}><Chars text="Plain chords." f={t} at={2} accent={(w) => (w === "Plain" ? { color: P.coral } : undefined)} /></div>
      </>
    ) : (
      <>
        <Mono c={P.navy} dot={P.coral}>Same chords · one move</Mono>
        <div style={{ ...big, fontSize: H1, color: P.navy }}><Slam f={t} at={now - 2} from={1.8}>Now walk <span style={{ ...italic, color: P.coral }}>up.</span></Slam></div>
      </>
    );
    slot = <Mono c={P.navy} dot={P.coral} size={24}>{t < now - 2 ? "The bass jumps · G to C" : "Step to the next chord"}</Mono>;
  } else if (si === 2) {
    world = keys(P.coral);
    band = <Chips names={["G", "A", "B", "C"]} ats={[0, 2, 3, 4].map(beat)} t={t} c={P.coral} />;
    title = (
      <>
        <Mono c={P.navy} dot={P.coral}>Chapter 2 · walk up</Mono>
        <div style={{ ...big, fontSize: H1, color: P.navy }}><Chars text="One step each." f={t} at={2} accent={(w) => (w === "step" ? { ...italic, color: P.coral } : undefined)} /></div>
      </>
    );
    slot = <Sticker f={t} at={beat(4)} bg={P.coral} tilt={-3} style={{ fontSize: 44, padding: "10px 32px" }}>🔖 Save this</Sticker>;
  } else if (si === 3) {
    // OWNER REVIEW: string and fret positions only, no fingering
    const POS = [{ m: 43, s: 5, fret: 3 }, { m: 45, s: 4, fret: 0.45 }, { m: 47, s: 4, fret: 2 }, { m: 48, s: 4, fret: 3 }];
    const bass = notes.filter(isBass), cur = bass.filter((n) => n.at <= t).length - 1;
    const dots = POS.map((p, i) => ({ s: p.s, fret: p.fret, c: i === cur ? P.coral : P.navy, label: NAME[p.m], o: i <= cur ? 1 : 0.25 }));
    const fw = 160, W = 70 + 5 * fw + 30;
    world = <Neck3D frets={5} fw={fw} sy={64} r={28} dots={dots} tilt={12} hiString={cur >= 1 ? 4 : 5} style={{ left: 540 - W / 2, top: 760 }} />;
    band = <Chips names={["G", "A", "B", "C"]} ats={[0, 2, 3, 4].map(beat)} t={t} c={P.coral} />;
    title = (
      <>
        <Mono c={P.navy} dot={P.coral}>Chapter 3 · guitar</Mono>
        <div style={{ ...big, fontSize: H1, color: P.navy }}><Chars text="Low strings." f={t} at={4} accent={(w) => (w === "strings." ? { ...italic, color: P.coral } : undefined)} /></div>
      </>
    );
    slot = <Mono c={P.navy} dot={P.coral} size={24}>{cur < 1 ? "G · low E string, fret 3" : "A · B · C on the A string"}</Mono>;
  } else if (si === 4) {
    const emo = on(4, 1, 4);
    world = keys(P.mint);
    band = <Chips names={["C", "G/B", "Am", "G", "F"]} ats={[0, 2, 4, 6, 8].map(beat)} t={t} c={P.mint} />;
    title = t < emo - 2 ? (
      <>
        <Mono c={P.white} dot={P.mint}>Chapter 4 · the twist</Mono>
        <div style={{ ...big, fontSize: H1, color: P.white }}><Chars text="Walk down." f={t} at={2} accent={(w) => (w === "down." ? { ...italic, color: P.mint } : undefined)} /></div>
      </>
    ) : (
      <>
        <Mono c={P.white} dot={P.mint}>Same move · downhill</Mono>
        <div style={{ ...big, fontSize: 136, color: P.white }}><Slam f={t} at={emo - 2} from={2.4}><span style={{ ...italic, color: P.mint }}>Emotional.</span></Slam></div>
      </>
    );
    slot = <Mono c={P.white} dot={P.mint} size={24}>C · B · A · G · F, one step each</Mono>;
  } else if (si === 5) {
    const land = on(5, 1, 4);
    title = (
      <>
        <Mono c={P.white} dot={P.navy}>Chapter 5 · the answer</Mono>
        <div style={{ display: "flex", alignItems: "baseline", gap: 24, color: P.white }}>
          <div style={{ textShadow: rgb(t, [land], 10) }}><Odometer value={2} f={t} at={0} land={land} size={180} color={P.white} hit={P.bg} /></div>
          <div style={{ ...big, fontSize: H2 }}>notes</div>
        </div>
      </>
    );
    const ext = (k: Keys) => t >= land && (
      <g>
        {[45, 47].map((m) => <rect key={m} x={k.mid(m) - 30} y={-20} width={60} height={16} rx={8} fill={P.navy} opacity={tween(t, land, land + 6, 0, 1)} />)}
      </g>
    );
    world = keys(P.navy, ext, t >= land ? { 45: "A", 47: "B" } : {});
    band = (
      <div style={{ position: "absolute", left: GX, width: CW, top: BAND.top + 32, display: "flex", justifyContent: "center", gap: 24 }}>
        {["G", "A", "B", "C"].map((n, i) => {
          const mid = i === 1 || i === 2;
          return <div key={n} style={{ width: 120, height: 80, display: "flex", alignItems: "center", justifyContent: "center", ...pill(mid && t >= land ? P.navy : P.white), ...big, fontSize: 48, letterSpacing: 0, color: mid && t >= land ? P.bg : P.navy,
            scale: String(mid && t >= land ? tween(t, land, land + 8, 1.3, 1, BACK_OUT) : 1) }}>{n}</div>;
        })}
      </div>
    );
    slot = t >= land ? <div style={{ ...big, fontSize: 44, letterSpacing: -1, color: P.white, backgroundColor: P.navy, padding: "10px 28px", borderRadius: 999, scale: String(tween(t, land + 6, land + 14, 0.3, 1, BACK_OUT)) }}>A and B, the notes between</div> : null;
  } else {
    const c1 = on(6, 1, 8), c2 = on(6, 2, 8);
    // the why: the walk again as a slow staircase, drawn while the voice explains it
    const steps: Note[] = [43, 45, 47, 48].map((m, i) => ({ m, at: c1 + i * 10, d: 999 }));
    world = (
      <Piano3D from={KEYS.from} to={KEYS.to} width={CW} h={PIANO.h} f={t} tilt={18} sweep={2} style={{ left: GX, top: PIANO.top }}
        lit={Object.fromEntries(steps.filter((n) => n.at <= t).map((n) => [n.m, P.coral]))} labels={Object.fromEntries(steps.filter((n) => n.at <= t).map((n) => [n.m, NAME[n.m]]))}
        overlay={(k) => <Stairs k={k} run={steps.filter((n) => n.at <= t)} t={t} c={P.coral} ink={P.navy} />} />
    );
    title = (
      <>
        <Mono c={P.navy} dot={P.coral}>The answer was 2</Mono>
        <div style={{ ...big, fontSize: H1, color: P.navy }}><Chars text="Here’s why." f={t} at={10} accent={(w) => (w === "why." ? { ...italic, color: P.coral } : undefined)} /></div>
      </>
    );
    band = t >= c1 ? <div style={{ position: "absolute", left: GX, width: CW, top: BAND.top + 48, display: "flex", justifyContent: "center", opacity: tween(t, c1, c1 + 8, 0, 1) }}><Mono c={P.navy} dot={P.coral} size={26}>One step at a time</Mono></div> : null;
    slot = t >= c2 && t < c2 + 40 ? <Mono c={P.navy} dot={P.mint} size={24}>Your ear follows the steps home</Mono> : null;
  }

  const cam = (x: number) => {
    const pulse = 0.012 * ring(x, Array.from({ length: 8 }, (_, i) => i * BAR), 6);
    const punch = si === 0 ? tween(x, 0, 12, 1.1, 1) : si === 4 ? 1 + 0.04 * tween(x, 0, len, 0, 1, EXPO_IN_OUT) : tween(x, 0, 10, 1.05, 1);
    const sh = shake(x, si === 5 ? [on(5, 1, 4)] : [], 8); // no shake in the twist: the keys are being taught there
    return { ...CAM0, s: punch + pulse + sh.s, x: CAM0.x + sh.x, y: CAM0.y + sh.y, r: sh.r };
  };

  return (
    <AbsoluteFill style={{ fontFamily: sans, backgroundColor: S.bg }}>
      <Ground c={S.bg} frame={frame} grain={0.06} />
      <DotGrid c={fg} />
      {band}
      <Camera id={`w${si}`} cam={cam(t)} prev={cam(t - 1)}>{world}</Camera>
      <div style={{ position: "absolute", left: GX, width: CW, top: 290, height: 270, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16, textAlign: "center" }}>{title}</div>
      {slot && <div style={{ position: "absolute", left: GX, width: CW, top: SLOT, height: 64, display: "flex", alignItems: "center", justifyContent: "center" }}>{slot}</div>}
      {si === 6 && <FollowCard f={t} at={on(6, 2, 8) + 44} next="Pattern #12" ink={P.navy} paper={P.white} accent={P.coral} top={1240} />}
      {si === 5 && <Burst f={t} at={on(5, 1, 4)} x={540} y={425} colors={[P.bg, P.white, P.navy]} n={36} power={1.2} />}
      <Glitch f={frame} at={TWIST - 4} dur={9} colors={[P.mint, P.navy, P.white]} />
      <Flash f={frame} hits={[PLAIN, TWIST + on(4, 1, 4) - 2, ANSWER, ANSWER + on(5, 1, 4)]} peak={0.55} />
      <Shutter f={frame} at={WHY - 11} colors={[P.navy, P.coral, P.navy, P.bg, P.navy, P.coral]} />
      <ProHeader tag="PATTERN #11" level="EASY" promise={si >= 5 ? "the answer ↓" : "answer at the end 👀"} chapters={ROADMAP} chapter={ch} f={frame - CHAPTERS[ch][0]} len={CHAPTERS[ch][1] - CHAPTERS[ch][0]} fg={fg}
        level01={0.35 + 0.65 * ring(frame, ALL_HITS, 5)} chaptersIn={tween(frame, MORPH + 12, MORPH + 22, 0, 1)} />
      <ProCaption line={lineOf(S.line)} timing={timing[S.line]} f={si === 0 ? t + 4 : t} lead={S.lead} len={len} stick={S.bg === P.coral ? P.navy : P.coral} />

      <Audio src={staticFile("vertical/walkup/seg-song.wav")} volume={(v) => (v < PLAIN ? 0.7 : v >= WHY ? 0.4 : 0.6) * Math.min(1, (WALKUP_FRAMES - v) / 25)} />
      {/* no voice on the walk: the piano plays G A B C alone and the names show on screen (sung names sounded odd) */}
      {SCENES.map((s, i) => s.line !== 2 && <Sequence key={i} from={s.start + s.lead} layout="none"><Audio src={staticFile(`vertical/walkup/vo-${s.line + 1}.wav`)} volume={0.95} /></Sequence>)}
      <Fx at={0} name="impact" volume={0.3} />
      <Fx at={0} name="sub" volume={0.35} />
      {ROADMAP.map((_, k) => <Fx key={k} at={H.play + 14 + k * 4} name="pop" volume={0.18} />)}
      <Fx at={MORPH} name="swish" volume={0.3} />
      <Fx at={MORPH + 16} name="click" volume={0.3} />
      <Fx at={H.ask - 4} name="impact" volume={0.22} />
      <Fx at={H.secret - 2} name="ding" volume={0.2} />
      <Fx at={PLAIN - 4} name="whoosh" volume={0.26} />
      <Fx at={PLAIN + on(1, 1, 4) - 2} name="impact" volume={0.2} />
      <Fx at={WALK + 60} name="click" volume={0.3} />
      <Fx at={GUITAR - 6} name="whoosh" volume={0.3} />
      <Fx at={TWIST - 4} name="glitch" volume={0.4} />
      <Fx at={TWIST} name="sub" volume={0.45} />
      <Fx at={TWIST + on(4, 1, 4) - 2} name="impact" volume={0.32} />
      <Fx at={ANSWER - 18} name="riser" volume={0.25} />
      {Array.from({ length: 8 }, (_, k) => <Fx key={k} at={ANSWER + 2 + k * 5} name="tick" volume={0.15} />)}
      <Fx at={ANSWER + on(5, 1, 4)} name="sub" volume={0.4} />
      <Fx at={ANSWER + on(5, 1, 4)} name="ding" volume={0.28} />
      <Fx at={WHY - 11} name="shutter" volume={0.35} />
      {[0, 1, 2, 3].map((i) => <Fx key={i} at={WHY + on(6, 1, 8) + i * 10} name="pop" volume={0.2} />)}
      <Fx at={WHY + on(6, 2, 8) + 68} name="click" volume={0.4} />
    </AbsoluteFill>
  );
};

/** Cover, inside the 3:4 crop (y 240–1680): the promise, one keyboard with the walk, the question. */
export const WalkupCover = () => {
  const run: Note[] = [43, 45, 47, 48].map((m, i) => ({ m, at: -99 + i, d: 999 }));
  return (
    <AbsoluteFill style={{ fontFamily: sans, color: P.navy }}>
      <Ground c={P.bg} frame={3} grain={0.06} />
      <DotGrid c={P.navy} />
      <div style={{ position: "absolute", left: GX, width: CW, top: 320, display: "flex", flexDirection: "column", alignItems: "center", gap: 32 }}>
        <div style={{ display: "flex", gap: 16 }}>
          <div style={{ padding: "12px 28px", borderRadius: 999, fontSize: 36, fontWeight: 900, color: P.white, backgroundColor: P.navy }}>PATTERN #11</div>
          <div style={{ padding: "12px 28px", borderRadius: 999, fontSize: 36, fontWeight: 900, color: P.white, backgroundColor: P.mint, border: `3px solid ${P.navy}` }}>EASY</div>
        </div>
        <div style={{ ...big, fontSize: 124, textAlign: "center" }}>Walk <span style={{ ...italic, color: P.coral }}>the bass.</span></div>
        <div style={{ ...big, fontSize: 64, letterSpacing: -2 }}>Plain chords → pro</div>
      </div>
      <Piano3D from={KEYS.from} to={KEYS.to} width={CW} h={PIANO.h} f={0} tilt={18} lit={{ 43: P.coral, 45: P.coral, 47: P.coral, 48: P.coral }} style={{ left: GX, top: 1040 }}
        overlay={(k) => <Stairs k={k} run={run} t={0} c={P.coral} ink={P.navy} />} />
      <div style={{ position: "absolute", left: GX, width: CW, top: 1440, display: "flex", justifyContent: "center" }}><Mono c={P.navy} dot={P.coral} size={34}>How many notes make it pro? 👇</Mono></div>
    </AbsoluteFill>
  );
};
