import { Audio } from "@remotion/media";
import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, Sequence, staticFile, useCurrentFrame } from "remotion";
import { sans, serif } from "../../theme";
import { BEAT, Hit } from "../kit";
import { CircleWipe, FollowCard, Ground, Mono } from "../motion";
import { P, Sticker } from "../pop";
import {
  BACK_OUT, Blur, Burst, Cam, CAM0, Camera, Chars, Echo, EXPO_IN, EXPO_OUT, Flash, Floaters, Fx, keyboard, Neck3D, neckX, Piano3D, ProCaption, ProHeader, ring, shake, Shutter, Slam, track, tween, Waves, wordsOf, type Drop,
} from "../pro";
import ARR from "./arrangement.json";
import ENV from "./env.json";
import script from "./script.json";
import timing from "./timing.json";

// Reel 39, Pattern #9: two singers. Ode to Joy (Beethoven, 1824, public domain), phrase 1 in C, with a second voice a
// third above every note: on the white keys, skip one key and play the next. Twist: skip one more and every note
// becomes a three-note chord, a choir. Comment question: name the song (answered just before the why).
// Pro layer (src/vertical/pro.tsx): zoom-through match cut into a key, whip pan with motion blur, a drop with flash,
// shake and slam type, voice waves driven by the music's own loudness, parallax shapes, shutter into the why.
// OWNER REVIEW: the guitar view only places the notes (melody on the B string, second voice on the high e string);
// no fingering is shown or said. Sound is piano throughout.

const sec = (i: number) => Math.ceil(timing[i].seconds * 30);
const SHOW = 0, ALONE = 240, TEACH = 300, GUITAR = 480, TWIST = 600, WHY = 840, SONG = 130;
export const DUET_FRAMES = WHY + 8 + sec(6) + 50;
const SCENES = [
  { start: SHOW, bg: P.bg, seg: "seg-show", line: 0, lead: 4 },
  { start: ALONE, bg: P.coral, seg: "seg-alone", line: 1, lead: 4 },
  { start: TEACH, bg: P.bg, seg: "seg-teach", line: 2, lead: 4 },
  { start: GUITAR, bg: P.blue, seg: "seg-guitar", line: 3, lead: 4 },
  { start: TWIST, bg: P.navy, seg: "seg-twist", line: 4, lead: 4 },
  { start: WHY, bg: P.bg, seg: "bed-main", line: 6, lead: 8 },
];
const ENVS = ENV as Record<string, number[]>;
const VOICE = [P.coral, P.blue, P.mint]; // melody, second voice, third voice
const THIRD: Record<number, number> = { 60: 64, 62: 65, 64: 67, 65: 69, 67: 71, 69: 72, 71: 74 };
const PIANO = { from: 60, to: 74, width: 920 }, KB = keyboard(60, 74, 920);
const keyScreenX = (m: number) => 80 + KB.mid(m);
type Part = { len: number; notes: number[][] };
const PARTS = ARR.parts as Record<string, Part>;
const dropsOf = (part: string, start: number, colors = VOICE): Drop[] => PARTS[part].notes.map(([b, m, d, v]) => ({ m, at: start + Math.round(b * BEAT), d: Math.round(d * BEAT) - 3, c: colors[v === undefined ? 0 : v > 0.75 ? 1 : 2] }));
const firstWord = (line: number, word: string) => Math.round(wordsOf(script[line], timing[line]).find((w) => w.w.toLowerCase().startsWith(word))!.at * 30);

const big: CSSProperties = { fontFamily: sans, fontWeight: 900, letterSpacing: -4, lineHeight: 1 };
const italic: CSSProperties = { fontFamily: serif, fontStyle: "italic", fontWeight: 400, letterSpacing: -2 };
const Title = ({ children }: { children: ReactNode }) => (
  <div style={{ position: "absolute", left: 80, right: 80, top: 290, height: 270, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 18, textAlign: "center" }}>{children}</div>
);

/** Reel 39: Pattern #9, two singers. 9:16, about 37 s. */
export const DuetReel = () => {
  const frame = useCurrentFrame();
  const si = SCENES.filter((s) => frame >= s.start).length - 1, S = SCENES[si], f = frame - S.start;
  const len = (si + 1 < SCENES.length ? SCENES[si + 1].start : DUET_FRAMES) - S.start;
  const env = ENVS[S.seg] ?? [], level = env[S.seg.startsWith("bed") ? f % env.length : Math.min(env.length - 1, f)] ?? 0;
  const fg = S.bg === P.bg ? P.navy : P.white;
  const bars = [0, 60, 120, 180].map((b) => b);

  // ---- camera, per scene --------------------------------------------------------------------------------------------
  const camAt = (sc: number, t: number): Cam => {
    if (sc === 0) {
      const zoomX = keyScreenX(64), zoomY = 1120;
      return { x: track(t, [[0, 540], [224, 540], [240, zoomX]], EXPO_IN), y: track(t, [[0, 960], [224, 975], [240, zoomY]], EXPO_IN), s: track(t, [[0, 1], [224, 1.06], [240, 7]], EXPO_IN), r: 0 };
    }
    if (sc === 1) return { ...CAM0, s: tween(t, 0, 16, 1.45, 1) };
    if (sc === 2) return { x: track(t, [[0, 540], [24, 470], [150, 600]]), y: track(t, [[0, 960], [24, 1110]]), s: track(t, [[0, 1], [24, 1.2]]), r: track(t, [[0, 0], [24, -1.5], [150, 1]]) };
    if (sc === 3) {
      const pair = PARTS.guitar.notes.filter((n) => n[3] === undefined && t >= n[0] * BEAT).pop();
      const px = pair ? 58 + neckX(pair[1] - 59, 96) : 540; // follow the melody note along the neck
      return { x: 540 + (px - 540) * 0.08, y: 960, s: 1, r: 0 };
    }
    if (sc === 4) return { ...CAM0, s: 1 + 0.02 * ring(t, bars, 6) };
    return CAM0;
  };
  const add = (a: Cam, b: Cam): Cam => ({ x: a.x + b.x, y: a.y + b.y, s: a.s + b.s, r: a.r + b.r });
  const hits = si === 4 ? [0, SONG] : si === 1 ? [0] : [];
  const cam = add(camAt(si, f), shake(f, hits, 22)), prev = add(camAt(si, f - 1), shake(f - 1, hits, 22));

  // ---- one scene's picture -------------------------------------------------------------------------------------------
  const scene = (sc: number, t: number): ReactNode => {
    const sbg = SCENES[sc].bg, sfg = sbg === P.bg ? P.navy : P.white, c = sc === si ? cam : camAt(sc, t), p = sc === si ? prev : camAt(sc, t - 1);
    let world: ReactNode = null, title: ReactNode = null, front: ReactNode = null;
    const keys = (props: Partial<Parameters<typeof Piano3D>[0]> & { part?: string; colors?: string[] }) => (
      <Piano3D {...PIANO} f={t} h={300} lane={330} speed={9} tilt={18} drops={props.part ? dropsOf(props.part, 0, props.colors) : []} style={{ left: 80, top: 640 }} {...props} />
    );
    if (sc === 0) {
      const two = 4 + Math.round(timing[0].onsets[1] * 30), ask = 4 + Math.round(timing[0].onsets[2] * 30);
      world = (
        <>
          <div style={{ ...big, position: "absolute", left: 0, right: 0, top: 640, textAlign: "center", fontSize: 330, letterSpacing: -14, color: "transparent", WebkitTextStroke: `4px ${P.navy}`, opacity: 0.12, translate: `${-t * 0.6}px 0px` }}>DUET</div>
          {keys({ part: "show", sweep: 0 })}
        </>
      );
      title = t < ask ? (
        <>
          <div style={{ ...big, fontSize: 92, color: P.navy }}><Chars text="One melody." f={t} at={-30} /></div>
          {t >= two && (
            <div style={{ ...big, fontSize: 118, color: P.navy }}>
              <Slam f={t} at={two} from={1.8}>Two <Echo f={t} at={two} colors={[P.coral, P.blue]} dy={14} n={3} style={{ ...italic, color: P.coral }}>singers.</Echo></Slam>
            </div>
          )}
        </>
      ) : (
        <>
          <Mono c={P.navy} dot={P.coral}>Comment before I say it</Mono>
          <div style={{ ...big, fontSize: 112, color: P.navy }}><Slam f={t} at={ask}>Name the <span style={{ ...italic, color: P.coral }}>song</span> 👇</Slam></div>
        </>
      );
      front = <Waves f={t} top={1290} height={70} level={level} waves={[{ c: P.coral, freq: 3, phase: 0, on: 1 }, { c: P.blue, freq: 4, phase: 1.4, on: tween(t, two - 10, two + 10, 0, 1) }]} />;
    } else if (sc === 1) {
      world = keys({ part: "alone", sweep: 2, colors: [P.white] });
      title = (
        <>
          <Mono c={P.white} dot={P.white}>Voice 1 · the melody</Mono>
          <div style={{ ...big, fontSize: 124, color: P.white }}><Chars text="Just the tune." f={t} at={0} /></div>
        </>
      );
      front = <Waves f={t} top={1290} height={70} level={level} waves={[{ c: P.white, freq: 3, phase: 0, on: 1 }]} />;
    } else if (sc === 2) {
      const mel = PARTS.teach.notes.filter((n) => n[3] === undefined);
      world = keys({
        part: "teach", lane: 0, overlay: (k) => mel.map(([b, m, d], i) => {
          const at = Math.round(b * BEAT), end = at + Math.round(d * BEAT) - 6;
          if (t < at - 1 || t > end + 5) return null;
          const h = THIRD[m], skip = k.whites[k.whites.indexOf(m) + 1], x1 = k.mid(m), x2 = k.mid(h), xs = k.mid(skip);
          const draw = tween(t, at, at + 8, 0, 1), out = tween(t, end, end + 5, 1, 0, EXPO_IN);
          return (
            <g key={i} opacity={out}>
              <path d={`M${x1},-14 C${x1},-150 ${x2},-150 ${x2},-14`} fill="none" stroke={P.navy} strokeWidth={7} strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - draw} />
              <g style={{ scale: String(tween(t, at + 4, at + 12, 0, 1, BACK_OUT)), transformOrigin: `${xs}px -150px` }}>
                <rect x={xs - 62} y={-186} width={124} height={54} rx={27} fill={P.coral} stroke={P.navy} strokeWidth={4} />
                <text x={xs} y={-149} textAnchor="middle" fontFamily={sans} fontWeight={900} fontSize={30} fill={P.white}>skip</text>
              </g>
              <circle cx={xs} cy={60} r={22 * draw} fill={P.navy} />
              <text x={xs} y={70} textAnchor="middle" fontFamily={sans} fontWeight={900} fontSize={28} fill={P.white} opacity={draw}>×</text>
            </g>
          );
        }),
        labels: {},
        style: { left: 80, top: 960 },
      });
      title = (
        <>
          <Mono c={P.navy} dot={P.blue}>Voice 2 · skip one white key</Mono>
          <div style={{ ...big, fontSize: 124, color: P.navy }}><Chars text="Skip one key." f={t} at={0} accent={(w) => (w === "Skip" ? { color: P.coral } : undefined)} /></div>
        </>
      );
      front = <div style={{ position: "absolute", right: 70, top: 1196 }}><Sticker f={t} at={40} bg={P.coral} tilt={5}>🔖 Save this</Sticker></div>;
    } else if (sc === 3) {
      const notes = PARTS.guitar.notes, mel = notes.filter((n) => n[3] === undefined);
      const nowI = mel.filter((n) => t >= n[0] * BEAT).length - 1;
      const dots = mel.flatMap(([, m], i) => (i > nowI || i < nowI - 2 ? [] : [
        { s: 1, fret: m - 59, c: P.coral, label: "1", o: i === nowI ? 1 : 0.35 },
        { s: 0, fret: THIRD[m] - 64, c: P.navy, label: "2", o: i === nowI ? 1 : 0.35 },
      ]));
      const cur = mel[Math.max(0, nowI)];
      world = (
        <Neck3D frets={9} fw={96} sy={72} dots={nowI < 0 ? [] : dots} tilt={14} hiString={-1} style={{ left: 58, top: 680 }}
          overlay={nowI >= 0 && <line x1={neckX(cur[1] - 59, 96)} y1={60 + 72} x2={neckX(THIRD[cur[1]] - 64, 96)} y2={60} stroke={P.bg} strokeWidth={8} strokeLinecap="round" />} />
      );
      title = (
        <>
          <Mono c={P.white} dot={P.coral}>Guitar · next thinner string</Mono>
          <div style={{ ...big, fontSize: 124, color: P.white }}><Chars text="Same duet." f={t} at={6} /></div>
        </>
      );
      front = (
        <div style={{ position: "absolute", left: 80, right: 80, top: 1196, display: "flex", justifyContent: "center", gap: 24 }}>
          {[["1", "B string", P.coral], ["2", "high e string", P.navy]].map(([n, name, col]) => (
            <div key={n} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 22px", borderRadius: 999, backgroundColor: P.white, border: `4px solid ${P.navy}`, boxShadow: `5px 5px 0 ${P.navy}`, scale: String(tween(t, 14, 24, 0, 1, BACK_OUT)) }}>
              <div style={{ width: 40, height: 40, borderRadius: 99, backgroundColor: col, color: P.white, fontWeight: 900, fontSize: 24, display: "flex", alignItems: "center", justifyContent: "center" }}>{n}</div>
              <span style={{ fontSize: 32, fontWeight: 900, color: P.navy }}>{name}</span>
            </div>
          ))}
        </div>
      );
    } else if (sc === 4) {
      const song = t >= SONG;
      world = (
        <>
          <div style={{ ...big, position: "absolute", left: 0, right: 0, top: 650, textAlign: "center", fontSize: 300, letterSpacing: -12, color: "transparent", WebkitTextStroke: `4px ${P.white}`, opacity: 0.1, translate: `${-t * 0.8}px 0px` }}>CHOIR</div>
          {keys({ part: "twist", sweep: 0, glowC: P.mint })}
        </>
      );
      title = !song ? (
        <>
          <Mono c={P.white} dot={P.mint}>The twist · skip one more</Mono>
          <div style={{ ...big, fontSize: 168, color: P.white }}><Slam f={t} at={2} from={2.6}><Echo f={t} at={2} colors={VOICE} dy={16} n={3} keep>Choir.</Echo></Slam></div>
        </>
      ) : (
        <>
          <Mono c={P.bg} dot={P.bg}>The song</Mono>
          <div style={{ fontSize: 150, color: P.white, lineHeight: 1 }}><Slam f={t} at={SONG + firstWord(5, "ode")} from={2}><span style={{ ...italic }}>Ode to Joy</span></Slam></div>
          <Mono c={P.white} size={24} style={{ opacity: tween(t, SONG + 50, SONG + 60, 0, 1) }}>Beethoven · 1824 · public domain</Mono>
        </>
      );
      front = (
        <>
          <Waves f={t} top={1290} height={70} level={level} waves={[{ c: P.coral, freq: 3, phase: 0, on: 1 }, { c: P.blue, freq: 4, phase: 1.4, on: 1 }, { c: P.mint, freq: 5, phase: 2.6, on: 1 }]} />
          <Burst f={t} at={2} x={540} y={440} colors={[P.coral, P.blue, P.mint, P.bg, P.white]} n={30} />
          <Burst f={t} at={SONG + firstWord(5, "ode")} x={540} y={420} colors={[P.coral, P.blue, P.mint, P.bg, P.white]} n={40} power={1.3} />
        </>
      );
    } else {
      const c1 = 8 + Math.round(timing[6].onsets[1] * 30), c2 = 8 + Math.round(timing[6].onsets[2] * 30);
      const glow: Record<number, number> = {};
      if (t >= c2) KB.whites.forEach((m, i) => (glow[m] = Math.max(0, 1 - Math.abs(t - c2 - 6 - i * 3) / 10) + (t > c2 + 50 ? 0.35 : 0)));
      world = (
        <Piano3D {...PIANO} f={t} h={300} lane={0} tilt={18} glow={glow} glowC={P.mint} lit={t >= c1 ? { 64: P.coral, 67: P.blue } : {}} labels={t >= c1 ? { 64: "E", 67: "G" } : {}} sweep={c2}
          style={{ left: 80, top: 800 }} overlay={(k) => t < c1 ? null : (
            <g>
              <path d={`M${k.mid(64)},-14 C${k.mid(64)},-160 ${k.mid(67)},-160 ${k.mid(67)},-14`} fill="none" stroke={P.navy} strokeWidth={7} strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - tween(t, c1, c1 + 12, 0, 1)} />
              <g style={{ scale: String(tween(t, c1 + 8, c1 + 16, 0, 1, BACK_OUT)), transformOrigin: `${k.mid(65)}px -160px` }}>
                <rect x={k.mid(65) - 90} y={-196} width={180} height={58} rx={29} fill={P.coral} stroke={P.navy} strokeWidth={4} />
                <text x={k.mid(65)} y={-156} textAnchor="middle" fontFamily={sans} fontWeight={900} fontSize={32} fill={P.white}>a third</text>
              </g>
            </g>
          )} />
      );
      title = (
        <>
          <Mono c={P.navy} dot={P.coral}>The answer</Mono>
          <div style={{ ...big, fontSize: 124, color: P.navy }}><Chars text="Here’s why." f={t} at={10} accent={(w) => (w === "why." ? { ...italic, color: P.coral } : undefined)} /></div>
        </>
      );
      front = (
        <>
          {t >= c2 && <div style={{ position: "absolute", left: 0, right: 0, top: 1126, display: "flex", justifyContent: "center", opacity: tween(t, c2 + 70, c2 + 76, 1, 0) }}><Mono c={P.navy} dot={P.mint} size={28}>All white keys = one key (C major)</Mono></div>}
          <FollowCard f={t} at={c2 + 70} next="Pattern #10" ink={P.navy} paper={P.white} accent={P.coral} top={1176} />
        </>
      );
    }
    return (
      <AbsoluteFill>
        <Ground c={sbg} frame={frame} grain={0.07} />
        <Floaters frame={frame} cam={c} colors={[P.coral, P.blue, P.mint, P.white, P.navy].filter((x) => x !== sbg)} beat={ring(t, [0, 60, 120, 180, 240].filter((b) => b < (SCENES[sc + 1]?.start ?? DUET_FRAMES) - SCENES[sc].start), 6)} />
        <Camera id={`cam${sc}`} cam={c} prev={p}>{world}</Camera>
        <div style={{ color: sfg }}><Title>{title}</Title></div>
        {front}
        <Floaters frame={frame} cam={c} colors={[P.coral, P.blue, P.mint, P.white].filter((x) => x !== sbg)} front />
      </AbsoluteFill>
    );
  };

  // whip pan from the piano to the guitar: both scenes slide, blurred by their own speed
  const whipOut = tween(frame, GUITAR - 10, GUITAR, 0, -1300, EXPO_IN), whipIn = tween(frame, GUITAR, GUITAR + 12, 1300, 0, EXPO_OUT);
  const whipV = (a: number) => Math.min(60, Math.abs(a) * 0.5);
  let picture: ReactNode;
  if (frame >= GUITAR - 10 && frame < GUITAR) picture = <Blur id="whipA" bx={whipV(tween(frame, GUITAR - 10, GUITAR, 0, -1300, EXPO_IN) - tween(frame - 1, GUITAR - 10, GUITAR, 0, -1300, EXPO_IN))} by={0} style={{ translate: `${whipOut}px 0px` }}>{scene(2, frame - TEACH)}</Blur>;
  else if (frame >= GUITAR && frame < GUITAR + 12) picture = <Blur id="whipB" bx={whipV(whipIn - tween(frame - 1, GUITAR, GUITAR + 12, 1300, 0, EXPO_OUT))} by={0} style={{ translate: `${whipIn}px 0px` }}>{scene(3, f)}</Blur>;
  else picture = scene(si, f);

  const lineI = si === 4 && f >= SONG ? 5 : S.line, lead = si === 4 && f >= SONG ? SONG : S.lead;
  return (
    <AbsoluteFill style={{ fontFamily: sans, backgroundColor: P.navy }}>
      {picture}
      {si === 0 && <CircleWipe f={f} at={229} x={keyScreenX(64)} y={1120} c={P.coral} dur={11} />}
      <Flash f={frame} hits={[ALONE, TWIST, TWIST + SONG + firstWord(5, "ode")]} />
      <Shutter f={frame} at={WHY - 11} colors={[P.coral, P.blue, P.navy, P.mint, P.coral, P.blue]} />
      <ProHeader tag="PATTERN #9" level="EASY" promise={si === 5 ? "the answer ↓" : "song name at the end 👀"} chapters={["Hear it", "Melody", "Voice 2", "Guitar", "Twist", "Why"]} chapter={si} f={f} len={len} fg={fg} level01={level} />
      <ProCaption line={script[lineI]} timing={timing[lineI]} f={f} lead={lead} len={si === 4 && f < SONG ? SONG : len} />

      {/* music: each scene's own segment; a bed under the why */}
      {SCENES.slice(0, 5).map((s) => <Sequence key={s.seg} from={s.start} layout="none"><Audio src={staticFile(`vertical/duet/${s.seg}.wav`)} volume={s.start === SHOW ? (v) => (v < 4 ? 0.8 : 0.6) : 0.62} /></Sequence>)}
      <Sequence from={WHY} layout="none"><Audio src={staticFile("vertical/duet/bed-main.wav")} loop volume={(v) => 0.3 * Math.min(1, v / 10, (DUET_FRAMES - WHY - v) / 30)} /></Sequence>
      {/* voice */}
      {SCENES.map((s, i) => <Sequence key={i} from={s.start + s.lead} layout="none"><Audio src={staticFile(`vertical/duet/vo-${s.line + 1}.wav`)} volume={0.95} /></Sequence>)}
      <Sequence from={TWIST + SONG} layout="none"><Audio src={staticFile("vertical/duet/vo-6.wav")} volume={0.95} /></Sequence>
      {/* sound design */}
      <Fx at={4 + Math.round(timing[0].onsets[1] * 30)} name="swish" volume={0.3} />
      <Fx at={4 + Math.round(timing[0].onsets[2] * 30)} name="pop" volume={0.35} />
      <Fx at={ALONE - 22} name="reverse" volume={0.35} />
      <Fx at={ALONE} name="impact" volume={0.3} />
      <Fx at={TEACH} name="swish" volume={0.25} />
      {PARTS.teach.notes.filter((n) => n[3] === undefined).map(([b]) => <Fx key={b} at={TEACH + Math.round(b * BEAT) + 4} name="click" volume={0.18} />)}
      <Fx at={TEACH + 40} name="pop" volume={0.3} />
      <Fx at={GUITAR - 10} name="whoosh" volume={0.4} />
      <Fx at={TWIST - 26} name="reverse" volume={0.45} />
      <Fx at={TWIST} name="sub" volume={0.55} />
      <Fx at={TWIST} name="impact" volume={0.35} />
      <Fx at={TWIST + SONG + firstWord(5, "ode")} name="impact" volume={0.3} />
      <Fx at={TWIST + SONG + firstWord(5, "ode") + 2} name="ding" volume={0.25} />
      <Fx at={WHY - 11} name="shutter" volume={0.35} />
      <Fx at={WHY - 9} name="whoosh" volume={0.3} />
      <Hit at={WHY + 8 + Math.round(timing[6].onsets[1] * 30)} midis={[64, 67]} volume={0.5} />
      {[60, 62, 64, 65, 67, 69, 71, 72, 74].map((m, i) => <Hit key={m} at={WHY + 14 + Math.round(timing[6].onsets[2] * 30) + i * 3} midis={[m]} volume={0.22} />)}
      <Fx at={WHY + 8 + Math.round(timing[6].onsets[2] * 30) + 70 + 24} name="click" volume={0.4} />
    </AbsoluteFill>
  );
};

/** Cover, inside the 3:4 crop (y 240–1680). */
export const DuetCover = () => (
  <AbsoluteFill style={{ fontFamily: sans, color: P.navy }}>
    <Ground c={P.bg} frame={3} grain={0.07} />
    <Floaters frame={20} cam={CAM0} colors={[P.coral, P.blue, P.mint, P.white]} />
    <div style={{ position: "absolute", left: 80, right: 80, top: 300, display: "flex", flexDirection: "column", alignItems: "center", gap: 30 }}>
      <div style={{ display: "flex", gap: 16 }}>
        <div style={{ padding: "12px 28px", borderRadius: 999, fontSize: 36, fontWeight: 900, color: P.white, backgroundColor: P.navy }}>PATTERN #9</div>
        <div style={{ padding: "12px 28px", borderRadius: 999, fontSize: 36, fontWeight: 900, color: P.white, backgroundColor: P.mint, border: `3px solid ${P.navy}` }}>EASY</div>
      </div>
      <div style={{ ...big, fontSize: 120, textAlign: "center" }}>1 melody.</div>
      <div style={{ ...big, fontSize: 150, textAlign: "center" }}>2 <span style={{ ...italic, color: P.coral }}>singers.</span></div>
    </div>
    <Piano3D {...PIANO} f={0} h={320} lane={0} tilt={18} lit={{ 64: P.coral, 67: P.blue }} labels={{ 64: "E", 67: "G" }} style={{ left: 80, top: 1080 }}
      overlay={(k) => <path d={`M${k.mid(64)},-14 C${k.mid(64)},-150 ${k.mid(67)},-150 ${k.mid(67)},-14`} fill="none" stroke={P.navy} strokeWidth={7} strokeLinecap="round" />} />
    <div style={{ position: "absolute", left: 80, right: 80, top: 1480, display: "flex", justifyContent: "center" }}><Mono c={P.navy} dot={P.coral} size={34}>Name the song 👇</Mono></div>
  </AbsoluteFill>
);
