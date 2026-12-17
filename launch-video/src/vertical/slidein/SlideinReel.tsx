import { Audio } from "@remotion/media";
import type { ReactNode } from "react";
import { AbsoluteFill, Sequence, staticFile, useCurrentFrame } from "remotion";
import { sans } from "../../theme";
import { FollowCard, Ground, Mono } from "../motion";
import { P, Sticker } from "../pop";
import { BACK_OUT, Burst, CAM0, Camera, Chars, EXPO_IN_OUT, EXPO_OUT, Flash, Fx, Glitch, Neck3D, neckX, Piano3D, ProCaption, ProHeader, rgb, ring, shake, Shutter, Slam, tween, type Keys } from "../pro";
import { BAND, big, Chips, CW, DotGrid, GX, H1, italic, Marker, notesOf, type Note, PIANO, pill, Roadmap, SLOT } from "../viral";
import ARR from "./arrangement.json";
import script from "./script.json";
import timing from "./timing.json";

// Reel 44, Pattern #12: the slide-in. Built with REEL-VIRAL.md. Tap the key a half step below a long note, then the
// note itself, fast (a crushed grace note, D♯ into E): a plain tune turns jazzy. The tune is Mary Had a Little Lamb
// (traditional, public domain), kept secret as the comment question. Twist: the same lean inside a chord (E♭ into E
// in C, A♭ into A in F) sounds bluesy. One 120 bpm grid: a beat is 15 frames, every scene starts on a bar line.
// OWNER REVIEW: the guitar scene shows positions only (B string, fret 4 sliding to fret 5 for D♯ to E; high E string,
// fret 2 sliding to fret 3 for F♯ to G). The slide technique itself is not described.

const BT = 15;
const SHOW = 0, PLAIN = 240, SLOW = 480, GUITAR = 600, TWIST = 720, ANSWER = 840, WHY = 960;
export const SLIDEIN_FRAMES = 1200;
const SCENES = [
  { start: SHOW, part: "show", bg: P.bg, line: 0, lead: 2, ch: 0 }, { start: PLAIN, part: "plain", bg: P.bg, line: 1, lead: 4, ch: 0 },
  { start: SLOW, part: "slow", bg: P.bg, line: 2, lead: 4, ch: 1 }, { start: GUITAR, part: "guitar", bg: P.bg, line: 3, lead: 4, ch: 2 },
  { start: TWIST, part: "twist", bg: P.navy, line: 4, lead: 4, ch: 3 }, { start: ANSWER, part: "answer", bg: P.coral, line: 5, lead: 4, ch: 4 },
  { start: WHY, part: "why", bg: P.bg, line: 6, lead: 8, ch: 4 },
];
const CHAPTERS = [[SHOW, SLOW], [SLOW, GUITAR], [GUITAR, TWIST], [TWIST, ANSWER], [ANSWER, SLIDEIN_FRAMES]];
const ROADMAP = ["Plain", "Slow", "Guitar", "Blues", "Answer"];
const NOTES = SCENES.map((s) => notesOf(ARR, s.part, BT));
const ALL_HITS = SCENES.flatMap((s, i) => NOTES[i].map((n) => s.start + n.at));
const KEYS = { from: 57, to: 72 }; // A3 to C5: 10 white keys of 92 px, every grace key in reach
const isGrace = (n: Note) => n.d < 8;
const NAME: Record<number, string> = { 59: "B", 60: "C", 61: "C♯", 62: "D", 63: "D♯", 64: "E", 65: "F", 66: "F♯", 67: "G", 68: "A♭", 69: "A", 72: "C" };
const on = (line: number, part: number, lead: number) => lead + Math.round(timing[line].onsets[part] * 30);

/** The lean: an arc that hops from the key below into the real note, drawn in the keyboard's own coordinates. */
const Leans = ({ k, notes, t, c }: { k: Keys; notes: Note[]; t: number; c: string }) => (
  <g>
    {notes.map((g, i) => {
      if (!isGrace(g) || t < g.at || t > g.at + 22 || !notes[i + 1]) return null;
      const x1 = k.mid(g.m), x2 = k.mid(notes.slice(i + 1).find((n) => !isGrace(n) && n.m !== g.m)?.m ?? g.m + 1), p = tween(t, g.at, g.at + 6, 0, 1, EXPO_OUT), o = tween(t, g.at + 12, g.at + 22, 1, 0);
      const mx = (x1 + x2) / 2, top = -150, path = `M${x1},-30 Q${mx},${top} ${x2},-30`;
      return (
        <g key={i} opacity={o}>
          <path d={path} fill="none" stroke={c} strokeWidth={12} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
          <circle cx={x1} cy={-30} r={18} fill={P.mint} stroke={P.navy} strokeWidth={4} />
          {p > 0.95 && <circle cx={x2} cy={-30} r={26 + 16 * (1 - o)} fill="none" stroke={c} strokeWidth={7} />}
        </g>
      );
    })}
  </g>
);

/** The tune as a line in the stage band: pitch up, time across; slid notes get a small hook from below. */
const TuneLine = ({ notes, t, total, c, ink }: { notes: Note[]; t: number; total: number; c: string; ink: string }) => {
  const main = notes.filter((n) => !isGrace(n) && n.at <= t);
  if (!main.length) return null;
  const xy = (n: Note) => [GX + 24 + (n.at / total) * (CW - 48), BAND.top + BAND.h - 24 - ((n.m - 59) / 9) * (BAND.h - 48)] as const;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      <line x1={GX} x2={GX + CW} y1={BAND.top + BAND.h} y2={BAND.top + BAND.h} stroke={ink} strokeWidth={3} opacity={0.2} />
      <path d={main.map((n, i) => `${i ? "L" : "M"}${xy(n)[0]},${xy(n)[1]}`).join(" ")} fill="none" stroke={ink} strokeWidth={5} strokeLinejoin="round" opacity={0.5} />
      {notes.map((n, i) => {
        if (isGrace(n) || n.at > t) return null;
        const slid = i > 0 && isGrace(notes[i - 1]), [x, y] = xy(n);
        return (
          <g key={i}>
            {slid && <path d={`M${x - 26},${y + 24} Q${x - 22},${y} ${x},${y}`} fill="none" stroke={P.mint} strokeWidth={6} strokeLinecap="round" />}
            <circle cx={x} cy={y} r={slid ? 14 : 10} fill={slid ? c : P.white} stroke={ink} strokeWidth={4} />
          </g>
        );
      })}
    </svg>
  );
};

export const SlideinReel = () => {
  const frame = useCurrentFrame();
  const si = SCENES.filter((s) => frame >= s.start).length - 1, S = SCENES[si], t = frame - S.start;
  const len = (si + 1 < SCENES.length ? SCENES[si + 1].start : SLIDEIN_FRAMES) - S.start;
  const ch = S.ch, fg = S.bg === P.bg ? P.navy : P.white;
  const H = { play: on(0, 1, 2), ask: on(0, 2, 2), secret: on(0, 3, 2) };
  const MORPH = H.ask - 18;
  const notes = NOTES[si];
  const beat = (b: number) => b * BT;

  const keys = (c: string, labels: Record<number, ReactNode> = {}) => {
    const glow: Record<number, number> = {}, lit: Record<number, string> = {};
    notes.filter((n) => n.at <= t).forEach((n) => {
      glow[n.m] = Math.max(glow[n.m] ?? 0, Math.exp(-(t - n.at) / 9));
      if (isGrace(n) ? t < n.at + 7 : t < n.at + n.d) lit[n.m] = isGrace(n) ? P.mint : c;
    });
    return (
      <Piano3D from={KEYS.from} to={KEYS.to} width={CW} h={PIANO.h} f={t} tilt={18} glow={glow} glowC={c} lit={lit} labels={labels} sweep={si === 0 ? undefined : 2} style={{ left: GX, top: PIANO.top }}
        overlay={(k) => <Leans k={k} notes={notes} t={t} c={si === 4 ? P.mint : P.navy} />} />
    );
  };

  let world: ReactNode = null, title: ReactNode = null, band: ReactNode = null, slot: ReactNode = null;
  if (si === 0) {
    world = keys(P.coral);
    if (t >= H.play - 2 && t < MORPH + 24) band = (
      <>
        <div style={{ position: "absolute", left: GX, width: CW, top: BAND.top, height: 64, display: "flex", alignItems: "center", justifyContent: "center", gap: 14, ...big, fontSize: 56, letterSpacing: -2, color: P.navy, opacity: tween(t, MORPH, MORPH + 6, 1, 0) }}>
          <Chars text="You’ll get it in" f={t} at={H.play} />
          <span style={{ display: "inline-block", padding: "4px 18px", borderRadius: 16, backgroundColor: P.navy, color: P.bg, scale: String(tween(t, H.play + 10, H.play + 18, 0.3, 1, BACK_OUT)) }}>30 s</span>
        </div>
        <Roadmap t={t} steps={ROADMAP} at={H.play + 14} morph={MORPH} />
      </>
    );
    else if (t >= MORPH + 24) band = <TuneLine notes={notes} t={t} total={240} c={P.coral} ink={P.navy} />;
    title = t < H.ask - 4 ? (
      <div style={{ ...big, fontSize: H1, color: P.navy, scale: String(tween(t, 0, 10, 1.06, 1)), display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
        <div>This tune</div>
        <div>sounds <Marker f={t} at={0} c={P.white}><span style={{ ...italic, color: P.coral }}>jazzy.</span></Marker></div>
      </div>
    ) : t < H.secret - 2 ? (
      <>
        <Mono c={P.navy} dot={P.coral}>💬 Comment before the answer</Mono>
        <div style={{ ...big, fontSize: H1, color: P.navy }}><Slam f={t} at={H.ask - 4} from={1.8}>Name the <span style={{ ...italic, color: P.coral }}>tune?</span></Slam></div>
      </>
    ) : (
      <>
        <Mono c={P.navy} dot={P.coral}>The trick</Mono>
        <div style={{ ...big, fontSize: H1, color: P.navy }}><Chars text="One key below." f={t} at={H.secret - 2} accent={(w) => (w === "below." ? { ...italic, color: P.coral } : undefined)} /></div>
      </>
    );
  } else if (si === 1) {
    const jazz = beat(8) - 4, now = on(1, 1, 4);
    world = keys(P.coral);
    band = <TuneLine notes={notes} t={t} total={240} c={P.coral} ink={P.navy} />;
    title = t < now - 2 ? (
      <>
        <Mono c={P.navy} dot={P.coral}>Chapter 1 · plain</Mono>
        <div style={{ ...big, fontSize: H1, color: P.navy }}><Chars text="Plain." f={t} at={2} accent={() => ({ color: P.coral })} /></div>
      </>
    ) : (
      <>
        <Mono c={P.navy} dot={P.mint}>Same tune · one key added</Mono>
        <div style={{ ...big, fontSize: H1, color: P.navy }}><Slam f={t} at={now - 2} from={1.8}>+ the key <span style={{ ...italic, color: P.coral }}>below.</span></Slam></div>
      </>
    );
    // a two-way switch: plain, then jazzy
    const m = tween(t, jazz, jazz + 8, 0, 1, BACK_OUT);
    slot = (
      <div style={{ position: "relative", width: 400, height: 64, ...pill(P.white), borderRadius: 999, display: "flex" }}>
        <div style={{ position: "absolute", top: 4, left: 4 + m * 192, width: 192, height: 48, borderRadius: 999, backgroundColor: m > 0.5 ? P.coral : P.navy }} />
        {["Plain", "Jazzy"].map((w, i) => <div key={w} style={{ position: "relative", flex: 1, display: "flex", alignItems: "center", justifyContent: "center", ...big, fontSize: 32, letterSpacing: -0.5, color: (i === 1) === m > 0.5 ? P.white : P.navy }}>{w}</div>)}
      </div>
    );
  } else if (si === 2) {
    world = keys(P.coral, Object.fromEntries(notes.filter((n) => n.at <= t).map((n) => [n.m, NAME[n.m]])));
    band = <Chips names={["D♯ → E", "F♯ → G"]} ats={[0, beat(4)]} t={t} c={P.coral} />;
    title = (
      <>
        <Mono c={P.navy} dot={P.coral}>Chapter 2 · slow motion</Mono>
        <div style={{ ...big, fontSize: H1, color: P.navy }}><Chars text="Tap, then land." f={t} at={2} accent={(w) => (w === "land." ? { ...italic, color: P.coral } : undefined)} /></div>
      </>
    );
    slot = <Sticker f={t} at={beat(4)} bg={P.coral} tilt={-3} style={{ fontSize: 44, padding: "10px 32px" }}>🔖 Save this</Sticker>;
  } else if (si === 3) {
    // OWNER REVIEW: positions only. B string (s 1): fret 4 = D♯, fret 5 = E. High E string (s 0): fret 2 = F♯, fret 3 = G.
    const second = t >= beat(4), fw = 128, W = 70 + 6 * fw + 30, s = second ? 0 : 1, from = second ? 2 : 4, to = second ? 3 : 5, at = second ? beat(4) : 0;
    const slideP = tween(t, at + 2, at + 8, 0, 1, EXPO_OUT);
    const dots = [{ s, fret: from + (to - from) * slideP, c: slideP > 0.9 ? P.coral : P.mint, label: slideP > 0.9 ? (second ? "G" : "E") : (second ? "F♯" : "D♯") }];
    world = (
      <Neck3D frets={6} fw={fw} sy={64} r={30} dots={dots} tilt={12} hiString={s} style={{ left: 540 - W / 2, top: 760 }}
        overlay={<g opacity={0.5}><circle cx={neckX(from, fw)} cy={60 + s * 64} r={30} fill="none" stroke={P.mint} strokeWidth={5} strokeDasharray="8 8" /></g>} />
    );
    band = <Chips names={["D♯ → E", "F♯ → G"]} ats={[0, beat(4)]} t={t} c={P.coral} />;
    title = (
      <>
        <Mono c={P.navy} dot={P.coral}>Chapter 3 · guitar</Mono>
        <div style={{ ...big, fontSize: H1, color: P.navy }}><Chars text="One fret low." f={t} at={4} accent={(w) => (w === "low." ? { ...italic, color: P.coral } : undefined)} /></div>
      </>
    );
    slot = <Mono c={P.navy} dot={P.mint} size={24}>{second ? "High E string · fret 2 → 3" : "B string · fret 4 → 5"}</Mono>;
  } else if (si === 4) {
    const blue = on(4, 1, 4);
    world = keys(P.coral, Object.fromEntries(notes.filter((n) => n.at <= t && t < n.at + n.d && !isGrace(n) && n.m >= 57).map((n) => [n.m, NAME[n.m]])));
    band = <Chips names={["C · E♭ → E", "F · A♭ → A"]} ats={[0, beat(4)]} t={t} c={P.mint} />;
    title = t < blue - 2 ? (
      <>
        <Mono c={P.white} dot={P.mint}>Chapter 4 · the twist</Mono>
        <div style={{ ...big, fontSize: H1, color: P.white }}><Chars text="Inside a chord." f={t} at={2} accent={(w) => (w === "chord." ? { ...italic, color: P.mint } : undefined)} /></div>
      </>
    ) : (
      <>
        <Mono c={P.white} dot={P.mint}>Same lean · in the chord</Mono>
        <div style={{ ...big, fontSize: 160, color: P.white }}><Slam f={t} at={blue - 2} from={2.4}><span style={{ ...italic, color: P.mint }}>Bluesy.</span></Slam></div>
      </>
    );
    slot = <Mono c={P.white} dot={P.mint} size={24}>The chord’s middle note, from below</Mono>;
  } else if (si === 5) {
    const land = on(5, 1, 4);
    world = keys(P.navy);
    title = t < land - 2 ? (
      <>
        <Mono c={P.white} dot={P.navy}>Chapter 5 · the answer</Mono>
        <div style={{ ...big, fontSize: H1, color: P.white }}><Chars text="The tune?" f={t} at={2} /></div>
      </>
    ) : (
      <>
        <Mono c={P.white} dot={P.navy}>Traditional · public domain</Mono>
        <div style={{ ...big, fontSize: 104, color: P.white, textShadow: rgb(t, [land], 10) }}><Slam f={t} at={land - 2} from={1.8}>Mary Had a<br /><span style={{ ...italic, color: P.navy }}>Little Lamb.</span></Slam></div>
      </>
    );
    band = <TuneLine notes={notes} t={t} total={120} c={P.navy} ink={P.white} />;
    slot = t >= land + 10 ? <div style={{ ...big, fontSize: 44, letterSpacing: -1, color: P.white, backgroundColor: P.navy, padding: "10px 28px", borderRadius: 999, scale: String(tween(t, land + 10, land + 18, 0.3, 1, BACK_OUT)) }}>Did you get it? 👇</div> : null;
  } else {
    const c1 = on(6, 1, 8), c2 = on(6, 2, 8);
    // the why: D♯ leans into E, a half step, drawn as a pull arrow and replayed on each spoken line
    const demo: Note[] = [c1, c2].flatMap((a) => [{ at: a, m: 63, d: 5 }, { at: a + 5, m: 64, d: 30 }]);
    world = (
      <Piano3D from={KEYS.from} to={KEYS.to} width={CW} h={PIANO.h} f={t} tilt={18} sweep={2} style={{ left: GX, top: PIANO.top }}
        lit={Object.fromEntries(demo.filter((n) => n.at <= t && t < n.at + n.d).map((n) => [n.m, n.m === 63 ? P.mint : P.coral]))}
        labels={t >= c1 ? { 63: "D♯", 64: "E" } : {}} overlay={(k) => <Leans k={k} notes={demo} t={t} c={P.navy} />} />
    );
    title = (
      <>
        <Mono c={P.navy} dot={P.coral}>The answer: Mary Had a Little Lamb</Mono>
        <div style={{ ...big, fontSize: H1, color: P.navy }}><Chars text="Here’s why." f={t} at={10} accent={(w) => (w === "why." ? { ...italic, color: P.coral } : undefined)} /></div>
      </>
    );
    band = t >= c1 ? <div style={{ position: "absolute", left: GX, width: CW, top: BAND.top + 48, display: "flex", justifyContent: "center", opacity: tween(t, c1, c1 + 8, 0, 1) }}><Mono c={P.navy} dot={P.coral} size={26}>Half a step below pulls hard</Mono></div> : null;
  }

  const cam = (x: number) => {
    const pulse = 0.012 * ring(x, Array.from({ length: 8 }, (_, i) => i * 60), 6);
    const punch = si === 0 ? tween(x, 0, 12, 1.1, 1) : si === 4 ? 1 + 0.04 * tween(x, 0, len, 0, 1, EXPO_IN_OUT) : tween(x, 0, 10, 1.05, 1);
    const sh = shake(x, si === 4 ? [on(4, 1, 4) - 2] : si === 5 ? [on(5, 1, 4) - 2] : [], 8);
    return { ...CAM0, s: punch + pulse + sh.s, x: CAM0.x + sh.x, y: CAM0.y + sh.y, r: sh.r };
  };

  return (
    <AbsoluteFill style={{ fontFamily: sans, backgroundColor: S.bg }}>
      <Ground c={S.bg} frame={frame} grain={0.06} />
      <DotGrid c={fg} />
      {band}
      <Camera id={`s${si}`} cam={cam(t)} prev={cam(t - 1)}>{world}</Camera>
      <div style={{ position: "absolute", left: GX, width: CW, top: 290, height: 270, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16, textAlign: "center" }}>{title}</div>
      {slot && <div style={{ position: "absolute", left: GX, width: CW, top: SLOT, height: 64, display: "flex", alignItems: "center", justifyContent: "center" }}>{slot}</div>}
      {si === 6 && <FollowCard f={t} at={on(6, 2, 8) + 44} next="Pattern #13" ink={P.navy} paper={P.white} accent={P.coral} top={1240} />}
      {si === 5 && <Burst f={t} at={on(5, 1, 4)} x={540} y={425} colors={[P.bg, P.white, P.navy]} n={36} power={1.2} />}
      <Glitch f={frame} at={TWIST - 4} dur={9} colors={[P.mint, P.navy, P.white]} />
      <Flash f={frame} hits={[PLAIN, TWIST + on(4, 1, 4) - 2, ANSWER, ANSWER + on(5, 1, 4) - 2]} peak={0.55} />
      <Shutter f={frame} at={WHY - 11} colors={[P.navy, P.coral, P.navy, P.bg, P.navy, P.coral]} />
      <ProHeader tag="PATTERN #12" level="EASY" promise={si >= 5 ? "the answer ↓" : "answer at the end 👀"} chapters={ROADMAP} chapter={ch} f={frame - CHAPTERS[ch][0]} len={CHAPTERS[ch][1] - CHAPTERS[ch][0]} fg={fg}
        level01={0.35 + 0.65 * ring(frame, ALL_HITS, 5)} chaptersIn={tween(frame, MORPH + 12, MORPH + 22, 0, 1)} />
      <ProCaption line={script[S.line]} timing={timing[S.line]} f={si === 0 ? t + 4 : t} lead={S.lead} len={len} stick={S.bg === P.coral ? P.navy : P.coral} />

      <Audio src={staticFile("vertical/slidein/seg-song.wav")} volume={(v) => (v < PLAIN ? 0.7 : v >= WHY ? 0.4 : 0.6) * Math.min(1, (SLIDEIN_FRAMES - v) / 25)} />
      {SCENES.map((s, i) => <Sequence key={i} from={s.start + s.lead} layout="none"><Audio src={staticFile(`vertical/slidein/vo-${s.line + 1}.wav`)} volume={0.95} /></Sequence>)}
      {[on(6, 1, 8), on(6, 2, 8)].map((a) => <Sequence key={a} from={WHY + a} layout="none"><Audio src={staticFile("notes/63.wav")} volume={0.22} /></Sequence>)}
      {[on(6, 1, 8), on(6, 2, 8)].map((a) => <Sequence key={`e${a}`} from={WHY + a + 5} layout="none"><Audio src={staticFile("notes/64.wav")} volume={0.3} /></Sequence>)}
      <Fx at={0} name="impact" volume={0.3} />
      <Fx at={0} name="sub" volume={0.35} />
      {ROADMAP.map((_, k) => <Fx key={k} at={H.play + 14 + k * 4} name="pop" volume={0.18} />)}
      <Fx at={MORPH} name="swish" volume={0.3} />
      <Fx at={MORPH + 16} name="click" volume={0.3} />
      <Fx at={H.ask - 4} name="impact" volume={0.22} />
      <Fx at={H.secret - 2} name="ding" volume={0.2} />
      <Fx at={PLAIN - 4} name="whoosh" volume={0.26} />
      <Fx at={PLAIN + beat(8) - 4} name="swish" volume={0.3} />
      <Fx at={SLOW - 4} name="whoosh" volume={0.26} />
      <Fx at={SLOW + beat(4)} name="click" volume={0.3} />
      <Fx at={GUITAR - 6} name="whoosh" volume={0.3} />
      <Fx at={TWIST - 4} name="glitch" volume={0.4} />
      <Fx at={TWIST} name="sub" volume={0.45} />
      <Fx at={TWIST + on(4, 1, 4) - 2} name="impact" volume={0.32} />
      <Fx at={ANSWER - 18} name="riser" volume={0.25} />
      <Fx at={ANSWER + on(5, 1, 4) - 2} name="sub" volume={0.4} />
      <Fx at={ANSWER + on(5, 1, 4) - 2} name="ding" volume={0.28} />
      <Fx at={WHY - 11} name="shutter" volume={0.35} />
      <Fx at={WHY + on(6, 2, 8) + 68} name="click" volume={0.4} />
    </AbsoluteFill>
  );
};

/** Cover, inside the 3:4 crop: the promise, one keyboard with the lean from D♯ into E, the question. */
export const SlideinCover = () => {
  const demo: Note[] = [{ at: -10, m: 63, d: 5 }, { at: -5, m: 64, d: 30 }];
  return (
    <AbsoluteFill style={{ fontFamily: sans, color: P.navy }}>
      <Ground c={P.bg} frame={3} grain={0.06} />
      <DotGrid c={P.navy} />
      <div style={{ position: "absolute", left: GX, width: CW, top: 320, display: "flex", flexDirection: "column", alignItems: "center", gap: 32 }}>
        <div style={{ display: "flex", gap: 16 }}>
          <div style={{ padding: "12px 28px", borderRadius: 999, fontSize: 36, fontWeight: 900, color: P.white, backgroundColor: P.navy }}>PATTERN #12</div>
          <div style={{ padding: "12px 28px", borderRadius: 999, fontSize: 36, fontWeight: 900, color: P.white, backgroundColor: P.mint, border: `3px solid ${P.navy}` }}>EASY</div>
        </div>
        <div style={{ ...big, fontSize: 124, textAlign: "center" }}>One key <span style={{ ...italic, color: P.coral }}>below.</span></div>
        <div style={{ ...big, fontSize: 64, letterSpacing: -2 }}>Plain tune → jazzy</div>
      </div>
      <Piano3D from={KEYS.from} to={KEYS.to} width={CW} h={PIANO.h} f={0} tilt={18} lit={{ 63: P.mint, 64: P.coral }} labels={{ 63: "D♯", 64: "E" }} style={{ left: GX, top: 1040 }}
        overlay={(k) => <Leans k={k} notes={demo} t={0} c={P.navy} />} />
      <div style={{ position: "absolute", left: GX, width: CW, top: 1440, display: "flex", justifyContent: "center" }}><Mono c={P.navy} dot={P.coral} size={34}>Name the tune? 👇</Mono></div>
    </AbsoluteFill>
  );
};
