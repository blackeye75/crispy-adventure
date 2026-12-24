import { Audio } from "@remotion/media";
import type { ReactNode } from "react";
import { AbsoluteFill, Easing, interpolate, random, Sequence, staticFile, useCurrentFrame } from "remotion";
import { sans } from "../../theme";
import { FollowCard, Ground, Mono } from "../motion";
import { card, P, Sticker } from "../pop";
import { BACK_OUT, Burst, CAM0, Camera, Chars, Flash, Piano3D, ProCaption, ProHeader, ring, Shutter, Slam, tween } from "../pro";
import { big, CW, DotGrid, GX, H1, italic, Marker, pill } from "../viral";
import ARR from "./arrangement.json";
import script from "./script.json";
import timing from "./timing.json";

// Reel 55, Pattern #13: the wedding chords, Pachelbel's Canon in D (public domain, about 1680). D, A/C♯, Bm, F♯m/A,
// G, D/F♯, G, A: the left hand walks down D C♯ B A G F♯, then G A, one step per chord, drawn as a staircase with a ball
// bouncing down it. Twist: every chord minor (Dm, Am/C, B♭, F/A, Gm, Dm/F, Gm, A), the same steps in a darker key.
// Rendered at 60 fps; timing is in 30 fps units (t = frame / 2). 90 bpm, a beat is 20 units.
// OWNER REVIEW: "every wedding" (a claim of how common it is); guitar shows chord names only (Bm and F♯m as barre chords).

const B = 20;
const SHOW = 0, PATTERN = 8 * B, GUITAR = 24 * B, TWIST = 32 * B, WHY = 48 * B, END = 58 * B;
export const CANON_FRAMES = END * 2;
const SCENES = [
  { start: SHOW, part: "show", line: 0, lead: 4, ch: 0, bg: P.bg },
  { start: PATTERN, part: "pattern", line: 1, lead: 6, ch: 1, bg: P.bg },
  { start: GUITAR, part: "guitar", line: 2, lead: 4, ch: 2, bg: P.bg },
  { start: TWIST, part: "twist", line: 3, lead: 6, ch: 3, bg: P.navy },
  { start: WHY, part: "why", line: 4, lead: 8, ch: 4, bg: P.bg },
];
const ROADMAP = ["Hear it", "Piano", "Guitar", "Minor", "Why"];
type Part = { len: number; notes: number[][]; chords: (string | number)[][] };
const parts = ARR.parts as unknown as Record<string, Part>;
const on = (line: number, p: number, lead: number) => lead + Math.round(timing[line].onsets[p] * 30);
// each scene's chords: when (units from the scene start), name, and the bass note the left hand plays
const CHORDS = SCENES.map((s) => parts[s.part].chords.map(([b, name]) => {
  const at = (b as number) * B, bass = parts[s.part].notes.filter((n) => n[0] === b).map((n) => n[1]).sort((x, y) => x - y)[0];
  return { at, name: name as string, bass };
}));
const ALL_HITS = SCENES.flatMap((s, i) => CHORDS[i].map((c) => s.start + c.at));
const KEYS = { from: 41, to: 67 }; // F2 to G4: every bass and chord note in reach
const NAME: Record<number, string> = { 41: "F", 42: "F♯", 43: "G", 45: "A", 46: "B♭", 47: "B", 48: "C", 49: "C♯", 50: "D" };
const STEP_W = 92, STEP_GAP = (CW - 8 * STEP_W) / 7;
const stepX = (i: number) => GX + i * (STEP_W + STEP_GAP);
const BASE = 920, stepY = (m: number) => BASE - 100 - (m - 41) * 20; // F2 100 px tall, D3 280 px: room for both labels

/** The staircase: one step per chord, its height the bass note; steps light as they are reached. */
const Stairs = ({ chords, t, c, ink, dim, names = true, lightAll }: { chords: { at: number; name: string; bass: number }[]; t: number; c: string; ink: string; dim: string; names?: boolean; lightAll?: number[] }) => (
  <>
    {chords.map((ch, i) => {
      const reached = t >= ch.at - 1, lit = lightAll ? lightAll[i] > 0 : reached, g = lightAll ? lightAll[i] : reached ? Math.exp(-(t - ch.at) / 8) : 0;
      const rise = lightAll ? 1 : tween(t, ch.at - 6, ch.at + 2, 0.55, 1, BACK_OUT), y = stepY(ch.bass), h = BASE - y;
      return (
        <div key={i} style={{ position: "absolute", left: stepX(i), top: BASE - h * rise, width: STEP_W, height: h * rise, borderRadius: "18px 18px 6px 6px", backgroundColor: lit ? c : dim,
          border: `4px solid ${ink}`, boxShadow: `6px 6px 0 ${ink}`, filter: g > 0.05 ? `brightness(${1 + 0.35 * g})` : undefined }}>
          {names && <div style={{ position: "absolute", left: -20, right: -20, top: 10, textAlign: "center", ...big, fontSize: ch.name.length > 3 ? 24 : 32, letterSpacing: -0.5, color: lit ? P.white : ink, opacity: lit ? 1 : 0.55 }}>{ch.name}</div>}
          {lit && <div style={{ position: "absolute", left: 0, right: 0, bottom: 12, textAlign: "center", ...big, fontSize: 26, letterSpacing: 0, color: P.white, opacity: 0.85 }}>{NAME[ch.bass]}</div>}
        </div>
      );
    })}
  </>
);

/** The ball: rests on the step of the chord now playing, hops in an arc to the next one, squashes as it lands. */
const Ball = ({ chords, t, c, ink, hop = 10, tops }: { chords: { at: number }[]; t: number; c: string; ink: string; hop?: number; tops: { x: number; y: number }[] }) => {
  const i = Math.max(0, chords.filter((ch) => ch.at <= t).length - 1), next = chords[i + 1];
  let { x, y } = tops[i], sx = 1, sy = 1;
  if (next && t > next.at - hop) {
    const p = (t - (next.at - hop)) / hop, e = Easing.inOut(Easing.quad)(p), to = tops[i + 1];
    x = x + (to.x - x) * e; y = y + (to.y - y) * e - Math.sin(Math.PI * p) * 50;
    sx = 0.88; sy = 1.14; // stretched in the air
  } else {
    const since = t - chords[i].at;
    const sq = since >= 0 && since < 18 ? 0.3 * Math.exp(-since / 4) * Math.cos(since * 0.8) : 0;
    sx = 1 + sq; sy = 1 - sq;
  }
  const r = 30;
  return (
    <>
      <div style={{ position: "absolute", left: tops[i].x - 26, top: tops[i].y - 8, width: 52, height: 12, borderRadius: "50%", backgroundColor: ink, opacity: 0.25 }} />
      <div style={{ position: "absolute", left: x - r, top: y - 2 * r, width: 2 * r, height: 2 * r, borderRadius: "50%", backgroundColor: c, border: `5px solid ${ink}`,
        boxShadow: `inset -8px -10px 0 rgba(0,0,0,0.18), inset 8px 8px 0 rgba(255,255,255,0.45)`, scale: `${sx} ${sy}`, transformOrigin: "50% 100%" }} />
    </>
  );
};

/** Reel 55: Pattern #13. 9:16, 60 fps, 38.7 s. */
export const CanonFilm = () => {
  const t = useCurrentFrame() / 2;
  const si = SCENES.filter((s) => t >= s.start).length - 1, S = SCENES[si], f = t - S.start;
  const len = (si + 1 < SCENES.length ? SCENES[si + 1].start : END) - S.start;
  const night = si === 3, fg = night ? P.white : P.navy;
  const chords = CHORDS[si], cur = Math.max(0, chords.filter((c) => c.at <= f).length - 1);
  const ASK = on(0, 1, 4);

  // keys: the bass note coral, the chord notes blue; everything struck glows on its arpeggio note
  const notes = parts[S.part].notes;
  const glow: Record<number, number> = {}, lit: Record<number, string> = {};
  notes.forEach(([b, m]) => { const a = b * B; if (a <= f && m <= KEYS.to) glow[m] = Math.max(glow[m] ?? 0, Math.exp(-(f - a) / 9)); });
  const curNotes = notes.filter((n) => n[0] >= chords[cur].at / B && n[0] < (chords[cur + 1]?.at ?? 1e9) / B && n[1] <= KEYS.to).map((n) => n[1]);
  if (si !== 2) curNotes.forEach((m) => { lit[m] = m === chords[cur].bass ? P.coral : P.blue; });

  let title: ReactNode = null, stage: ReactNode = null, slot: ReactNode = null;
  const piano = (labels: Record<number, ReactNode> = {}) => (
    <Piano3D from={KEYS.from} to={KEYS.to} width={CW} h={240} f={f} tilt={18} glow={glow} glowC={P.coral} lit={lit} labels={labels} sweep={si === 0 ? undefined : 2} style={{ left: GX, top: 960 }} />
  );

  if (si === 0) {
    stage = (
      <>
        <Stairs chords={CHORDS[1]} t={f} c={P.coral} ink={P.navy} dim={P.cream} names={false} />
        <Ball chords={chords} t={f} c={P.white} ink={P.navy} tops={chords.map((c, i) => ({ x: stepX(i) + STEP_W / 2, y: stepY(c.bass) }))} />
        {piano()}
      </>
    );
    title = f < ASK - 2 ? (
      <div style={{ ...big, fontSize: 92, color: P.navy, display: "flex", flexDirection: "column", alignItems: "center", gap: 8, scale: String(tween(f, 0, 10, 1.06, 1)) }}>
        <div>You’ve heard these</div>
        <div>at <Marker f={f} at={0} c={P.white}><span style={{ ...italic, color: P.coral }}>every wedding.</span></Marker></div>
      </div>
    ) : (
      <>
        <Mono c={P.navy} dot={P.coral}>💬 Comment before the answer</Mono>
        <div style={{ ...big, fontSize: H1, color: P.navy }}><Slam f={f} at={ASK - 2} from={1.8}>Where <span style={{ ...italic, color: P.coral }}>else?</span> 👇</Slam></div>
      </>
    );
  } else if (si === 1) {
    const walk = on(1, 1, 6);
    stage = (
      <>
        <Stairs chords={chords} t={f} c={P.coral} ink={P.navy} dim={P.cream} />
        <Ball chords={chords} t={f} c={P.white} ink={P.navy} tops={chords.map((c, i) => ({ x: stepX(i) + STEP_W / 2, y: stepY(c.bass) }))} />
        {piano({ [chords[cur].bass]: NAME[chords[cur].bass] })}
      </>
    );
    title = f < walk - 2 ? (
      <>
        <Mono c={P.navy} dot={P.coral}>The answer · public domain</Mono>
        <div style={{ ...big, fontSize: 96, color: P.navy }}><Chars text="Pachelbel’s Canon." f={f} at={4} accent={(w) => (w === "Canon." ? { ...italic, color: P.coral } : undefined)} /></div>
      </>
    ) : (
      <>
        <Mono c={P.navy} dot={P.coral}>Chapter 1 · piano · 8 chords</Mono>
        <div style={{ ...big, fontSize: H1, color: P.navy }}><Slam f={f} at={walk - 2} from={1.8}>Left hand <span style={{ ...italic, color: P.coral }}>walks down.</span></Slam></div>
      </>
    );
    slot = <Sticker f={f} at={4 * B} bg={P.coral} tilt={-3} style={{ fontSize: 44, padding: "10px 32px" }}>🔖 Save this</Sticker>;
  } else if (si === 2) {
    // guitar: the same eight chords on a card, the ball hopping chip to chip. OWNER REVIEW: names only, no fingering.
    const pos = chords.map((_, i) => ({ x: GX + 40 + (i % 4) * 214 + 95, y: 700 + Math.floor(i / 4) * 230 + 4 }));
    stage = (
      <>
        <div style={{ position: "absolute", left: GX, top: 620, width: CW, height: 560, ...card, scale: String(tween(f, 0, 10, 0.9, 1, BACK_OUT)) }} />
        {chords.map((c, i) => {
          const barre = c.name === "Bm" || c.name === "F♯m", now = i === cur;
          return (
            <div key={i} style={{ position: "absolute", left: pos[i].x - 95, top: pos[i].y, width: 190, height: 150, ...pill(now ? P.coral : i < cur ? P.cream : P.white), display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6,
              scale: String(now ? tween(f, c.at, c.at + 6, 1.14, 1.04, BACK_OUT) : 1) }}>
              <div style={{ ...big, fontSize: 60, letterSpacing: -2, color: now ? P.white : P.navy }}>{c.name}</div>
              {barre && <Mono c={now ? P.white : P.coral} size={20}>barre</Mono>}
            </div>
          );
        })}
        <Ball chords={chords} t={f} c={P.bg} ink={P.navy} hop={8} tops={pos} />
      </>
    );
    title = (
      <>
        <Mono c={P.navy} dot={P.coral}>Chapter 2 · guitar · real strums</Mono>
        <div style={{ ...big, fontSize: H1, color: P.navy }}><Chars text="Same 8 chords." f={f} at={4} accent={(w) => (w === "chords." ? { ...italic, color: P.coral } : undefined)} /></div>
      </>
    );
    slot = <Mono c={P.navy} dot={P.coral} size={26}>Two barre chords: Bm and F♯m</Mono>;
  } else if (si === 3) {
    const breakup = on(3, 2, 6);
    stage = (
      <>
        <Stairs chords={chords} t={f} c={P.blue} ink={P.navy} dim="#2A3060" />
        <Ball chords={chords} t={f} c={P.white} ink={P.navy} hop={14} tops={chords.map((c, i) => ({ x: stepX(i) + STEP_W / 2, y: stepY(c.bass) }))} />
        {piano({ [chords[cur].bass]: NAME[chords[cur].bass] })}
      </>
    );
    title = f < breakup - 2 ? (
      <>
        <Mono c={P.white} dot={P.blue}>Chapter 3 · the twist</Mono>
        <div style={{ ...big, fontSize: H1, color: P.white }}><Chars text="Every chord minor." f={f} at={4} accent={(w) => (w === "minor." ? { ...italic, color: "#8FB0FF" } : undefined)} /></div>
      </>
    ) : (
      <>
        <Mono c={P.white} dot={P.blue}>Same steps · darker</Mono>
        <div style={{ ...big, fontSize: 92, color: P.white }}><Slam f={f} at={breakup - 2} from={1.8}>Now it’s a <span style={{ ...italic, color: "#8FB0FF" }}>breakup.</span></Slam></div>
      </>
    );
  } else {
    // the why: the steps of the walk light top to bottom on "walks down one step at a time"
    const c1 = on(4, 1, 8), stairs = CHORDS[1].slice(0, 6);
    const lights = stairs.map((_, i) => (f >= c1 + i * 7 ? 1 : 0));
    stage = (
      <>
        <Stairs chords={stairs.map((c, i) => ({ ...c, at: c1 + i * 7 }))} t={f} c={P.coral} ink={P.navy} dim={P.cream} lightAll={lights} />
        {stairs.slice(0, 5).map((c, i) => f >= c1 + (i + 1) * 7 && (
          <div key={i} style={{ position: "absolute", left: stepX(i) + STEP_W - 6, top: stepY(stairs[i + 1].bass) - 62, width: STEP_GAP + 12, textAlign: "center", ...big, fontSize: 22, letterSpacing: 0, color: P.navy, scale: String(tween(f, c1 + (i + 1) * 7, c1 + (i + 1) * 7 + 6, 0.3, 1, BACK_OUT)) }}>↘</div>
        ))}
        <div style={{ position: "absolute", left: stepX(6), top: 700, width: STEP_W * 2 + STEP_GAP, height: 200, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", opacity: tween(f, c1 + 44, c1 + 52, 0, 1) }}>
          <Mono c={P.navy} dot={P.coral} size={22}>one step each</Mono>
        </div>
        {piano(f >= c1 ? { [chords[cur].bass]: NAME[chords[cur].bass] } : {})}
      </>
    );
    title = (
      <>
        <Mono c={P.navy} dot={P.coral}>Why it works · the bass line</Mono>
        <div style={{ ...big, fontSize: H1, color: P.navy }}><Chars text="Here’s why." f={f} at={10} accent={(w) => (w === "why." ? { ...italic, color: P.coral } : undefined)} /></div>
      </>
    );
  }

  // camera: a slow push in, an eased side drift per scene, a soft punch on every chord, a sway always
  const cam = (x: number) => {
    const cc = chords.filter((c) => c.at <= x - S.start).length - 1, age = cc >= 0 ? x - S.start - chords[cc].at : 99;
    const push = 1 + 0.05 * interpolate(x - S.start, [0, len], [0, 1], { extrapolateRight: "clamp" }) + 0.015 * Math.exp(-age / 5);
    return { ...CAM0, s: push, x: CAM0.x + 10 * Math.sin(x / 45), y: CAM0.y + 6 * Math.cos(x / 53), r: 0.3 * Math.sin(x / 61) };
  };
  const rain = night ? Array.from({ length: 46 }, (_, i) => {
    const sp = 34 + random(`rs${i}`) * 20, x = random(`rx${i}`) * 1160 - 40, y = ((random(`ry${i}`) * 2200 + f * sp) % 2200) - 200;
    return <div key={i} style={{ position: "absolute", left: x - y * 0.12, top: y, width: 4, height: 70 + random(`rh${i}`) * 50, borderRadius: 2, backgroundColor: "#8FB0FF", opacity: 0.22, rotate: "7deg" }} />;
  }) : null;

  const SFX = ({ x, name, volume }: { x: number; name: string; volume: number }) => <Sequence from={Math.max(0, Math.round(x * 2))} durationInFrames={120} layout="none"><Audio src={staticFile(`sfx/${name}.wav`)} volume={volume} /></Sequence>;
  return (
    <AbsoluteFill style={{ fontFamily: sans, backgroundColor: S.bg }}>
      <Ground c={S.bg} frame={t} grain={0.06} />
      <DotGrid c={fg} />
      {rain}
      <Camera id={`c${si}`} cam={cam(t)} prev={cam(t - 0.5)}>{stage}</Camera>
      <div style={{ position: "absolute", left: GX, width: CW, top: 290, height: 270, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16, textAlign: "center" }}>{title}</div>
      {slot && <div style={{ position: "absolute", left: GX, width: CW, top: 1270, height: 72, display: "flex", alignItems: "center", justifyContent: "center" }}>{slot}</div>}
      {si === 4 && <FollowCard f={f} at={on(4, 1, 8) + 70} next="Pattern #14" ink={P.navy} paper={P.white} accent={P.coral} top={1270} />}
      <Burst f={t} at={WHY} x={540} y={760} colors={[P.coral, P.white, P.blue, P.navy]} n={40} power={1.1} />
      <Flash f={t} hits={[PATTERN, GUITAR, TWIST]} peak={0.45} />
      <Shutter f={t} at={WHY - 11} colors={[P.navy, P.coral, P.navy, P.bg, P.navy, P.coral]} />
      <ProHeader tag="PATTERN #13" level="MEDIUM" promise={si >= 4 ? "the answer ↓" : si === 0 ? "answer at 6 s 👀" : "save it 🔖"} chapters={ROADMAP} chapter={S.ch} f={f} len={len} fg={fg}
        level01={0.35 + 0.65 * ring(t, ALL_HITS, 5)} />
      <ProCaption line={script[S.line]} timing={timing[S.line]} f={f} lead={S.lead} len={len} stick={night ? P.blue : P.coral} />

      <Audio src={staticFile("vertical/canon/seg-song.wav")} volume={(v) => (v / 2 < PATTERN ? 0.8 : v / 2 >= WHY ? 0.42 : 0.6) * Math.min(1, (END * 2 - v) / 60)} />
      {SCENES.map((s, i) => <Sequence key={i} from={(s.start + s.lead) * 2} layout="none"><Audio src={staticFile(`vertical/canon/vo-${s.line + 1}.wav`)} volume={0.95} /></Sequence>)}
      <SFX x={0} name="impact" volume={0.3} />
      <SFX x={0} name="sub" volume={0.35} />
      <SFX x={ASK - 2} name="pop" volume={0.3} />
      {[PATTERN, GUITAR].map((x) => <SFX key={x} x={x - 8} name="whoosh" volume={0.22} />)}
      <SFX x={TWIST - 10} name="reverse" volume={0.25} />
      <SFX x={WHY - 11} name="shutter" volume={0.3} />
      <SFX x={WHY + on(4, 1, 8) + 70 + 24} name="pop" volume={0.3} />
    </AbsoluteFill>
  );
};

/** Cover, inside the 3:4 crop (y 240–1680). */
export const CanonCover = () => {
  const chords = CHORDS[1];
  return (
    <AbsoluteFill style={{ fontFamily: sans, backgroundColor: P.bg }}>
      <Ground c={P.bg} frame={3} grain={0.06} />
      <DotGrid c={P.navy} />
      <div style={{ position: "absolute", left: GX, width: CW, top: 300, display: "flex", flexDirection: "column", alignItems: "center", gap: 32 }}>
        <div style={{ display: "flex", gap: 16 }}>
          <div style={{ padding: "12px 28px", borderRadius: 999, fontSize: 36, fontWeight: 900, color: P.white, backgroundColor: P.navy }}>PATTERN #13</div>
          <div style={{ padding: "12px 28px", borderRadius: 999, fontSize: 36, fontWeight: 900, color: P.white, backgroundColor: P.mint, border: `3px solid ${P.navy}` }}>MEDIUM</div>
        </div>
        <div style={{ ...big, fontSize: 116, color: P.navy, textAlign: "center" }}>The <span style={{ ...italic, color: P.coral }}>wedding</span><br />chords.</div>
      </div>
      <Stairs chords={chords} t={999} c={P.coral} ink={P.navy} dim={P.cream} lightAll={chords.map(() => 1)} />
      <Ball chords={[{ at: 0 }]} t={999} c={P.white} ink={P.navy} tops={[{ x: stepX(0) + STEP_W / 2, y: stepY(50) }]} />
      <Piano3D from={KEYS.from} to={KEYS.to} width={CW} h={240} f={0} tilt={18} lit={{ 50: P.coral, 57: P.blue, 62: P.blue, 66: P.blue }} style={{ left: GX, top: 960 }} />
      <div style={{ position: "absolute", left: GX, width: CW, top: 1330, display: "flex", justifyContent: "center" }}><Mono c={P.navy} dot={P.coral} size={30}>8 chords · piano + guitar</Mono></div>
    </AbsoluteFill>
  );
};
