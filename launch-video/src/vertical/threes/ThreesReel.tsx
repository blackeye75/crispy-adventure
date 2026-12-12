import { Audio } from "@remotion/media";
import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, random, Sequence, staticFile, useCurrentFrame } from "remotion";
import { sans, serif } from "../../theme";
import { BEAT, Hit } from "../kit";
import { FollowCard, Ground, Mono } from "../motion";
import { P, Sticker } from "../pop";
import {
  BACK_OUT, Blur, Burst, Cam, CAM0, Camera, Chars, EXPO_IN, EXPO_OUT, Flash, Floaters, Fx, Glitch, keyboard, Neck3D, neckX, Odometer, Piano3D, ProCaption, ProHeader, rgb, ring, shake, Shutter, Slam, SpeedLines, tween,
} from "../pro";
import ARR from "./arrangement.json";
import ENV from "./env.json";
import script from "./script.json";
import timing from "./timing.json";

// Reel 40, Pattern #10: groups of three. The C major scale played as 1-2-3, 2-3-4, 3-4-5…, eight groups up and eight
// down in triplets: 48 notes that sound like a shred run. Comment question: how many notes? (48, revealed before the
// why). Twist: the same white keys from A, so it turns dark (A natural minor). Why: each group is the same three-note
// shape moved up one step (a sequence), and the ear follows a pattern it can predict.
// Pro layer: a camera that tracks the run along a long keyboard (with motion blur and speed lines), a live pitch graph
// of the run, a whip pan to the guitar, a glitch cut into the twist, an odometer answer, and a "copy and move" diagram.
// OWNER REVIEW: the guitar view only places the notes on the B string (frets 1 to 17); no fingering is shown or said.

const sec = (i: number) => Math.ceil(timing[i].seconds * 30);
const SHOW = 0, TEACH = 240, FAST = 375, GUITAR = 495, TWIST = 615, ANSWER = 795, WHY = 870;
export const THREES_FRAMES = WHY + 8 + sec(6) + 45;
const SCENES = [
  { start: SHOW, bg: P.bg, line: 0, lead: 4, ch: 0 }, { start: TEACH, bg: P.bg, line: 1, lead: 4, ch: 1 }, { start: FAST, bg: P.blue, line: 2, lead: 4, ch: 1 },
  { start: GUITAR, bg: P.coral, line: 3, lead: 4, ch: 2 }, { start: TWIST, bg: P.navy, line: 4, lead: 4, ch: 3 }, { start: ANSWER, bg: P.coral, line: 5, lead: 4, ch: 4 },
  { start: WHY, bg: P.bg, line: 6, lead: 8, ch: 4 },
];
const CHAPTERS = [[SHOW, TEACH], [TEACH, GUITAR], [GUITAR, TWIST], [TWIST, ANSWER], [ANSWER, 99999]];
const ENVS = ENV as Record<string, number[]>;
type Note = { at: number; m: number };
const PARTS = ARR.parts as Record<string, { notes: number[][] }>;
const notesOf = (part: string): Note[] => PARTS[part].notes.map(([b, m]) => ({ at: Math.round(b * BEAT), m }));
const RUN: Record<number, Note[]> = { 0: notesOf("show"), 2: notesOf("fast"), 3: notesOf("fast"), 4: notesOf("twist") };
// the counting line: three spoken groups, three notes spread over each
const TEACH_NOTES: Note[] = [0, 1, 2].flatMap((g) => {
  const a = timing[1].onsets[g], b = g < 2 ? timing[1].onsets[g + 1] - 0.3 : timing[1].seconds - 0.1;
  return [0, 1, 2].map((i) => ({ at: 4 + Math.round((a + ((b - a) * i) / 3) * 30), m: [60, 62, 64, 65, 67][g + i] }));
});
const DEGREE: Record<number, string> = { 60: "1", 62: "2", 64: "3", 65: "4", 67: "5" };

const KW = 1960, KB = keyboard(57, 79, KW); // A3 to G5, wider than the frame: the camera follows the run
const NFW = 110; // guitar: px per fret on the long neck
const big: CSSProperties = { fontFamily: sans, fontWeight: 900, letterSpacing: -4, lineHeight: 1 };
const italic: CSSProperties = { fontFamily: serif, fontStyle: "italic", fontWeight: 400, letterSpacing: -2 };
const clampX = (x: number, w: number) => Math.min(w - 470, Math.max(470, x));
const lastNote = (notes: Note[], t: number) => notes.filter((n) => n.at <= t).pop();
/** Where the camera wants to be: the key (or fret) just played, smoothed over the last ten frames. */
const follow = (notes: Note[], t: number, xOf: (m: number) => number, w: number) => {
  let sum = 0;
  for (let k = 0; k < 10; k++) { const n = lastNote(notes, t - k) ?? notes[0]; sum += clampX(xOf(n.m), w); }
  return sum / 10;
};

/** A live graph of the run: one dot per note, pitch up, time across, drawn as it plays. */
const RunGraph = ({ notes, t, total, c }: { notes: Note[]; t: number; total: number; c: string }) => {
  const lo = Math.min(...notes.map((n) => n.m)), hi = Math.max(...notes.map((n) => n.m));
  const xy = (n: Note) => [80 + (n.at / total) * 920, 812 - ((n.m - lo) / (hi - lo)) * 200] as const;
  const shown = notes.filter((n) => n.at <= t);
  if (!shown.length) return null;
  const head = xy(shown[shown.length - 1]);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      <path d={shown.map((n, i) => `${i ? "L" : "M"}${xy(n)[0]},${xy(n)[1]}`).join(" ")} fill="none" stroke={c} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round" />
      {shown.map((n, i) => (i % 3 === 0 ? <circle key={i} cx={xy(n)[0]} cy={xy(n)[1]} r={7} fill={P.white} stroke={c} strokeWidth={4} /> : null))}
      <circle cx={head[0]} cy={head[1]} r={16 + 6 * ring(t, [shown[shown.length - 1].at], 3)} fill={c} stroke={P.white} strokeWidth={5} style={{ filter: `drop-shadow(0 0 14px ${c})` }} />
    </svg>
  );
};

/** Reel 40: Pattern #10, groups of three. 9:16, about 38 s. */
export const ThreesReel = () => {
  const frame = useCurrentFrame();
  const si = SCENES.filter((s) => frame >= s.start).length - 1, S = SCENES[si], f = frame - S.start;
  const len = (si + 1 < SCENES.length ? SCENES[si + 1].start : THREES_FRAMES) - S.start;
  const ch = S.ch, chStart = CHAPTERS[ch][0], chLen = Math.min(CHAPTERS[ch][1], THREES_FRAMES) - chStart;
  const seg = si === 0 ? "seg-show" : si === 2 || si === 3 ? "seg-fast" : si === 4 ? "seg-twist" : si === 1 ? "bed-c" : "bed-main";
  const env = ENVS[seg], level = env[seg.startsWith("bed") ? f % env.length : Math.min(env.length - 1, Math.max(0, f))] ?? 0;
  const fg = S.bg === P.bg ? P.navy : P.white;

  const camAt = (sc: number, t: number): Cam => {
    if (sc === 0 || sc === 2 || sc === 4) return { x: follow(RUN[sc], t, KB.mid, KW), y: 960, s: sc === 0 ? 1 + 0.03 * Math.sin(t / 30) : 1, r: sc === 2 ? -1.2 : 0 };
    if (sc === 1) return { x: tween(t, 0, 20, 540, KB.mid(64)), y: 960, s: tween(t, 0, 20, 1, 1.08), r: 0 };
    if (sc === 3) return { x: follow(RUN[3], t, (m) => neckX(m - 59, NFW), 70 + 17 * NFW + 30), y: 960, s: 1, r: 0 };
    return CAM0;
  };
  const shakes = si === 4 ? [0, 98] : si === 5 ? [48] : [];
  const add = (a: Cam, b: Cam): Cam => ({ x: a.x + b.x, y: a.y + b.y, s: a.s + b.s, r: a.r + b.r });

  const scene = (sc: number, t: number): ReactNode => {
    const sbg = SCENES[sc].bg, sfg = sbg === P.bg ? P.navy : P.white;
    const c = add(camAt(sc, t), shake(t, sc === si ? shakes : [], 20)), p = add(camAt(sc, t - 1), shake(t - 1, sc === si ? shakes : [], 20));
    const speed = Math.min(1, Math.abs(c.x - p.x) / 14);
    let world: ReactNode = null, title: ReactNode = null, front: ReactNode = null, back: ReactNode = null;
    const keysAt = (notes: Note[], lit: string, labels: Record<number, ReactNode> = {}) => {
      const glow: Record<number, number> = {}, now = notes.filter((n) => n.at <= t);
      now.forEach((n) => (glow[n.m] = Math.max(glow[n.m] ?? 0, Math.exp(-(t - n.at) / 9))));
      const cur = now.length - 1, g0 = cur < 0 ? -1 : cur - (cur % 3), group = cur < 0 ? [] : notes.slice(g0, g0 + 3);
      const litNow: Record<number, string> = {};
      if (cur >= 0 && t - now[cur].at < 6) litNow[now[cur].m] = lit;
      return (
        <Piano3D from={57} to={79} width={KW} h={330} f={t} tilt={22} glow={glow} glowC={lit} lit={litNow} labels={labels} style={{ left: 0, top: 950 }}
          overlay={(k) => group.length === 3 && (
            <g>
              {(() => {
                const xs = group.map((n) => k.mid(n.m)), x1 = Math.min(...xs) - 46, x2 = Math.max(...xs) + 46;
                return <path d={`M${x1},-18 L${x1},-44 L${x2},-44 L${x2},-18`} fill="none" stroke={sbg === P.navy ? P.white : P.navy} strokeWidth={8} strokeLinejoin="round" strokeLinecap="round" />;
              })()}
              {group.map((n, i) => (
                <g key={i} style={{ scale: String(t >= n.at ? tween(t, n.at, n.at + 6, 0.3, 1, BACK_OUT) : 0.001), transformOrigin: `${k.mid(n.m)}px -92px` }}>
                  <circle cx={k.mid(n.m)} cy={-92} r={30} fill={lit} stroke={P.navy} strokeWidth={4} />
                  <text x={k.mid(n.m)} y={-81} textAnchor="middle" fontFamily={sans} fontWeight={900} fontSize={32} fill={P.white}>{i + 1}</text>
                </g>
              ))}
            </g>
          )} />
      );
    };
    if (sc === 0) {
      const c1 = 4 + Math.round(timing[0].onsets[1] * 30), c2 = 4 + Math.round(timing[0].onsets[2] * 30);
      world = keysAt(RUN[0], P.coral);
      back = <RunGraph notes={RUN[0]} t={t} total={240} c={P.coral} />;
      title = t < c2 ? (
        <>
          <div style={{ ...big, fontSize: 132, color: P.navy }}><Slam f={t} at={-7} from={2}>Sounds <span style={{ ...italic, color: P.coral }}>hard?</span></Slam></div>
          {t >= c1 && <div style={{ ...big, fontSize: 84, color: P.navy }}><Chars text="It’s just groups of 3." f={t} at={c1} accent={(w) => (w === "3." ? { color: P.coral } : undefined)} /></div>}
        </>
      ) : (
        <>
          <Mono c={P.navy} dot={P.coral}>Comment your guess</Mono>
          <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
            <div style={{ ...big, fontSize: 108, color: P.navy }}><Slam f={t} at={c2}>How many notes?</Slam></div>
          </div>
          <div style={{ ...big, fontSize: 64, color: P.coral, padding: "4px 24px", borderRadius: 16, backgroundColor: P.navy, textShadow: rgb(t, [c2, c2 + 20, c2 + 40], 8) }}>
            {t >= c2 + 4 ? String(10 + Math.floor(random(`n${Math.floor(t / 2)}`) * 89)) : "??"} 👇
          </div>
        </>
      );
    } else if (sc === 1) {
      const labels: Record<number, ReactNode> = {};
      TEACH_NOTES.forEach((n) => { if (t >= n.at) labels[n.m] = DEGREE[n.m]; });
      world = keysAt(TEACH_NOTES, P.coral, labels);
      const steps = [0, 1, 2].map((g) => ({ g, at: TEACH_NOTES[g * 3].at }));
      title = (
        <>
          <Mono c={P.navy} dot={P.coral} style={{ position: "absolute", left: 0, top: 6 }}>Step up one · repeat</Mono>
          <svg width={920} height={270} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
            <path d="M110,240 L110,205 L380,205 L380,140 L650,140 L650,75 L900,75" fill="none" stroke={P.navy} strokeWidth={5} strokeDasharray="12 10" opacity={0.35} />
          </svg>
          {steps.map(({ g, at }) => (
            <div key={g} style={{ position: "absolute", left: 20 + g * 270, top: 150 - g * 65, scale: String(t >= at ? tween(t, at, at + 9, 0.2, 1, BACK_OUT) : 0), display: "flex", gap: 10,
              padding: "12px 20px", borderRadius: 22, backgroundColor: P.white, border: `4px solid ${P.navy}`, boxShadow: `6px 6px 0 ${P.navy}` }}>
              {[1, 2, 3].map((d) => <span key={d} style={{ ...big, fontSize: 56, letterSpacing: 0, color: d === 1 ? P.coral : P.navy }}>{g + d}</span>)}
            </div>
          ))}
        </>
      );
      front = <div style={{ position: "absolute", right: 80, top: 600 }}><Sticker f={t} at={30} bg={P.coral} tilt={4}>🔖 Save this</Sticker></div>;
    } else if (sc === 2) {
      world = keysAt(RUN[2], P.bg);
      back = <RunGraph notes={RUN[2]} t={t} total={120} c={P.bg} />;
      title = (
        <>
          <Mono c={P.white} dot={P.bg}>Same groups · full speed</Mono>
          <div style={{ ...big, fontSize: 150, color: P.white }}><Slam f={t} at={4} from={2.4}>Now <span style={{ ...italic, color: P.bg }}>fast.</span></Slam></div>
        </>
      );
    } else if (sc === 3) {
      const now = RUN[3].filter((n) => n.at <= t), cur = now.length - 1, g0 = cur < 0 ? -1 : cur - (cur % 3);
      const dots = cur < 0 ? [] : RUN[3].slice(Math.max(0, g0 - 3), g0 + 3).map((n, i) => {
        const inGroup = i >= (g0 >= 3 ? 3 : 0);
        return { s: 1, fret: n.m - 59, c: inGroup ? P.coral : P.navy, label: inGroup ? String((i % 3) + 1) : undefined, o: n.at <= t ? (inGroup ? 1 : 0.35) : inGroup ? 0.25 : 0 };
      });
      world = <Neck3D frets={17} fw={NFW} sy={70} dots={dots} tilt={14} hiString={1} style={{ left: 0, top: 720 }} />;
      title = (
        <>
          <Mono c={P.white} dot={P.navy}>Guitar · three notes at a time</Mono>
          <div style={{ ...big, fontSize: 132, color: P.white }}><Chars text="One string." f={t} at={6} /></div>
        </>
      );
      front = <SpeedLines frame={frame} amount={speed} c={P.white} />;
    } else if (sc === 4) {
      const c2 = 4 + Math.round(timing[4].onsets[2] * 30);
      world = keysAt(RUN[4], P.mint, Object.fromEntries(RUN[4].filter((n) => n.m === 57 && n.at <= t).map((n) => [n.m, "A"])));
      back = <RunGraph notes={RUN[4]} t={t} total={180} c={P.mint} />;
      title = t < c2 ? (
        <>
          <Mono c={P.white} dot={P.mint}>The twist · same keys</Mono>
          <div style={{ ...big, fontSize: 128, color: P.white, textShadow: rgb(t, [0], 14) }}><Chars text="Start on A." f={t} at={2} accent={(w) => (w === "A." ? { color: P.mint } : undefined)} /></div>
        </>
      ) : (
        <>
          <Mono c={P.white} dot={P.mint}>A minor · white keys only</Mono>
          <div style={{ ...big, fontSize: 190, color: P.white }}><Slam f={t} at={c2} from={2.6}><span style={{ ...italic, color: P.mint }}>Dark.</span></Slam></div>
        </>
      );
    } else if (sc === 5) {
      const land = 4 + Math.round(timing[5].onsets[1] * 30);
      title = (
        <>
          <Mono c={P.white} dot={P.bg}>How many notes?</Mono>
          <div style={{ display: "flex", alignItems: "baseline", gap: 20, color: P.white }}>
            <div style={{ textShadow: rgb(t, [land], 10) }}><Odometer value={48} f={t} at={0} land={land} size={210} color={P.white} hit={P.bg} /></div>
            <div style={{ ...big, fontSize: 80 }}>notes</div>
          </div>
        </>
      );
      world = (
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          {Array.from({ length: 48 }, (_, n) => {
            const g = Math.floor(n / 3), i = n % 3, row = g < 8 ? 0 : 1, gi = g % 8, up = row === 0;
            const x = 112 + gi * 112 + i * 30, y = (row ? 1020 : 800) + (up ? -i * 26 : i * 26);
            const on = t >= 2 + n * 0.85;
            return <circle key={n} cx={x} cy={y} r={on ? 13 : 9} fill={on ? (row ? P.navy : P.white) : "rgba(255,255,255,0.25)"} stroke={on ? P.navy : "none"} strokeWidth={3} />;
          })}
          <text x={80} y={720} fontFamily={sans} fontWeight={900} fontSize={30} fill={P.white}>8 groups up</text>
          <text x={80} y={1130} fontFamily={sans} fontWeight={900} fontSize={30} fill={P.white}>8 groups down</text>
          <text x={1000} y={1130} textAnchor="end" fontFamily={sans} fontWeight={900} fontSize={30} fill={P.navy}>16 × 3 = 48</text>
        </svg>
      );
      front = <Burst f={t} at={land} x={540} y={430} colors={[P.bg, P.white, P.blue, P.mint, P.navy]} n={40} power={1.3} />;
    } else {
      const c1 = 8 + Math.round(timing[6].onsets[1] * 30), c2 = 8 + Math.round(timing[6].onsets[2] * 30);
      const NAMES = ["C", "D", "E", "F", "G", "A"], pt = (g: number, i: number) => ({ x: 150 + g * 215 + i * 56, y: 1060 - (g + i) * 46 });
      world = (
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <path d={[0, 1, 2, 3].map((g, k) => `${k ? "L" : "M"}${pt(g, 0).x},${pt(g, 0).y + 70}`).join(" ")} fill="none" stroke={P.navy} strokeWidth={5} strokeDasharray="12 10" opacity={0.4} pathLength={1} />
          {[0, 1, 2, 3].map((g) => {
            const at = 14 + g * 6;
            return (
              <g key={g} opacity={tween(t, at, at + 8, 0, 1)}>
                {[0, 1, 2].map((i) => (
                  <g key={i}>
                    <circle cx={pt(g, i).x} cy={pt(g, i).y} r={26} fill={i === 0 ? P.coral : P.white} stroke={P.navy} strokeWidth={4} />
                    <text x={pt(g, i).x} y={pt(g, i).y + 10} textAnchor="middle" fontFamily={sans} fontWeight={900} fontSize={26} fill={i === 0 ? P.white : P.navy}>{NAMES[g + i]}</text>
                  </g>
                ))}
              </g>
            );
          })}
          {[0, 1, 2, 3].map((g) => {
            // the same outline, copied and moved one step up onto each group
            const at = c1 + g * 9, p = g === 0 ? tween(t, 14, 24, 0, 1) : tween(t, at, at + 10, 0, 1, EXPO_OUT);
            const from = pt(0, 0), to = pt(g, 0), x = from.x + (to.x - from.x) * p, y = from.y + (to.y - from.y) * p;
            if ((g === 0 && t < 14) || (g > 0 && t < at)) return null;
            return <rect key={`o${g}`} x={x - 46} y={y - 142} width={204} height={188} rx={40} fill="none" stroke={P.navy} strokeWidth={5} strokeDasharray={g === 0 ? undefined : "14 10"} transform={`rotate(-38 ${x + 56} ${y - 46})`} opacity={g === 0 ? 1 : 0.8} />;
          })}
        </svg>
      );
      title = (
        <>
          <Mono c={P.navy} dot={P.coral}>The answer was 48</Mono>
          <div style={{ ...big, fontSize: 124, color: P.navy }}><Chars text="Here’s why." f={t} at={10} accent={(w) => (w === "why." ? { ...italic, color: P.coral } : undefined)} /></div>
        </>
      );
      front = (
        <>
          {t >= c1 && <div style={{ position: "absolute", left: 80, top: 640, opacity: tween(t, c1 + 20, c1 + 30, 0, 1) }}><Mono c={P.navy} dot={P.coral} size={26}>Same shape · one step up</Mono></div>}
          {t >= c2 && <div style={{ position: "absolute", right: 80, top: 1120, opacity: tween(t, c2, c2 + 8, 0, 1) * tween(t, c2 + 36, c2 + 42, 1, 0) }}><Mono c={P.navy} dot={P.mint} size={26}>= a sequence</Mono></div>}
          <FollowCard f={t} at={c2 + 40} next="Pattern #11" ink={P.navy} paper={P.white} accent={P.coral} top={1176} />
        </>
      );
    }
    return (
      <AbsoluteFill>
        <Ground c={sbg} frame={frame} grain={0.07} />
        <Floaters frame={frame} cam={c} colors={[P.coral, P.blue, P.mint, P.white, P.navy].filter((x) => x !== sbg)} beat={ring(t, [0, 60, 120, 180], 6)} />
        {sc !== 3 && <SpeedLines frame={frame} amount={speed} c={sfg} />}
        {back}
        <Camera id={`cam${sc}`} cam={sc === 5 || sc === 6 ? CAM0 : c} prev={sc === 5 || sc === 6 ? CAM0 : p}>{world}</Camera>
        <div style={{ position: "absolute", left: 80, right: 80, top: 290, height: 270, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16, textAlign: "center" }}>{title}</div>
        {front}
        <Floaters frame={frame} cam={c} colors={[P.coral, P.blue, P.mint, P.white].filter((x) => x !== sbg)} front />
      </AbsoluteFill>
    );
  };

  // whip pan from the fast run to the guitar
  const out = (t: number) => tween(t, GUITAR - 10, GUITAR, 0, -1300, EXPO_IN), inn = (t: number) => tween(t, GUITAR, GUITAR + 12, 1300, 0, EXPO_OUT);
  let picture: ReactNode;
  if (frame >= GUITAR - 10 && frame < GUITAR) picture = <Blur id="wa" bx={Math.min(60, Math.abs(out(frame) - out(frame - 1)) * 0.5)} by={0} style={{ translate: `${out(frame)}px 0px` }}>{scene(2, frame - FAST)}</Blur>;
  else if (frame >= GUITAR && frame < GUITAR + 12) picture = <Blur id="wb" bx={Math.min(60, Math.abs(inn(frame) - inn(frame - 1)) * 0.5)} by={0} style={{ translate: `${inn(frame)}px 0px` }}>{scene(3, f)}</Blur>;
  else picture = scene(si, f);

  const runVol = 0.62;
  return (
    <AbsoluteFill style={{ fontFamily: sans, backgroundColor: P.navy }}>
      {picture}
      <Glitch f={frame} at={TWIST - 4} dur={9} colors={[P.mint, P.coral, P.blue, P.white]} />
      <Flash f={frame} hits={[FAST, TWIST, TWIST + 4 + Math.round(timing[4].onsets[2] * 30), ANSWER, ANSWER + 4 + Math.round(timing[5].onsets[1] * 30)]} peak={0.7} />
      <Shutter f={frame} at={WHY - 11} colors={[P.coral, P.blue, P.navy, P.mint, P.coral, P.blue]} />
      <ProHeader tag="PATTERN #10" level="EASY" promise={si >= 5 ? "the answer ↓" : "answer at the end 👀"} chapters={["Hear it", "Piano", "Guitar", "Twist", "Answer"]} chapter={ch} f={frame - chStart} len={chLen} fg={fg} level01={level} />
      <ProCaption line={script[S.line]} timing={timing[S.line]} f={f} lead={S.lead} len={len} />

      {/* music */}
      <Sequence from={SHOW} layout="none"><Audio src={staticFile("vertical/threes/seg-show.wav")} volume={(v) => (v < 4 ? 0.8 : runVol)} /></Sequence>
      <Sequence from={TEACH} durationInFrames={FAST - TEACH} layout="none"><Audio src={staticFile("vertical/threes/bed-c.wav")} loop volume={0.3} /></Sequence>
      {TEACH_NOTES.map((n, i) => <Hit key={i} at={TEACH + n.at} midis={[n.m]} volume={0.5} />)}
      <Sequence from={FAST} layout="none"><Audio src={staticFile("vertical/threes/seg-fast.wav")} volume={runVol} /></Sequence>
      <Sequence from={GUITAR} layout="none"><Audio src={staticFile("vertical/threes/seg-fast.wav")} volume={runVol * 0.9} /></Sequence>
      <Sequence from={TWIST} layout="none"><Audio src={staticFile("vertical/threes/seg-twist.wav")} volume={runVol} /></Sequence>
      <Sequence from={ANSWER} layout="none"><Audio src={staticFile("vertical/threes/bed-main.wav")} loop volume={(v) => 0.28 * Math.min(1, v / 8, (THREES_FRAMES - ANSWER - v) / 30)} /></Sequence>
      {/* voice */}
      {SCENES.map((s, i) => <Sequence key={i} from={s.start + s.lead} layout="none"><Audio src={staticFile(`vertical/threes/vo-${s.line + 1}.wav`)} volume={0.95} /></Sequence>)}
      {/* sound design */}
      <Fx at={4 + Math.round(timing[0].onsets[2] * 30)} name="glitch" volume={0.25} />
      <Fx at={TEACH - 8} name="whoosh" volume={0.3} />
      {[0, 1, 2].map((g) => <Fx key={g} at={TEACH + TEACH_NOTES[g * 3].at} name="pop" volume={0.25} />)}
      <Fx at={TEACH + 30} name="click" volume={0.3} />
      <Fx at={FAST - 22} name="reverse" volume={0.35} />
      <Fx at={FAST} name="impact" volume={0.3} />
      <Fx at={GUITAR - 10} name="whoosh" volume={0.4} />
      <Fx at={TWIST - 4} name="glitch" volume={0.4} />
      <Fx at={TWIST} name="sub" volume={0.45} />
      <Fx at={TWIST + 4 + Math.round(timing[4].onsets[2] * 30)} name="impact" volume={0.35} />
      <Fx at={ANSWER - 18} name="riser" volume={0.25} />
      {Array.from({ length: 8 }, (_, k) => <Fx key={k} at={ANSWER + 2 + k * 5} name="tick" volume={0.15} />)}
      <Fx at={ANSWER + 4 + Math.round(timing[5].onsets[1] * 30)} name="sub" volume={0.4} />
      <Fx at={ANSWER + 4 + Math.round(timing[5].onsets[1] * 30)} name="ding" volume={0.28} />
      <Fx at={WHY - 11} name="shutter" volume={0.35} />
      <Fx at={WHY - 9} name="whoosh" volume={0.3} />
      {[0, 1, 2, 3].map((g) => <Fx key={g} at={WHY + 8 + Math.round(timing[6].onsets[1] * 30) + g * 9} name="click" volume={0.3} />)}
      {[0, 1, 2, 3].flatMap((g) => [0, 1, 2].map((i) => <Hit key={`${g}${i}`} at={WHY + 8 + Math.round(timing[6].onsets[1] * 30) + g * 9 + i * 3} midis={[[60, 62, 64, 65, 67, 69][g + i]]} volume={0.2} />))}
      <Fx at={WHY + 8 + Math.round(timing[6].onsets[2] * 30) + 40 + 24} name="click" volume={0.4} />
    </AbsoluteFill>
  );
};

/** Cover, inside the 3:4 crop (y 240–1680). */
export const ThreesCover = () => (
  <AbsoluteFill style={{ fontFamily: sans, color: P.navy }}>
    <Ground c={P.bg} frame={3} grain={0.07} />
    <Floaters frame={30} cam={CAM0} colors={[P.coral, P.blue, P.mint, P.white]} />
    <div style={{ position: "absolute", left: 80, right: 80, top: 300, display: "flex", flexDirection: "column", alignItems: "center", gap: 30 }}>
      <div style={{ display: "flex", gap: 16 }}>
        <div style={{ padding: "12px 28px", borderRadius: 999, fontSize: 36, fontWeight: 900, color: P.white, backgroundColor: P.navy }}>PATTERN #10</div>
        <div style={{ padding: "12px 28px", borderRadius: 999, fontSize: 36, fontWeight: 900, color: P.white, backgroundColor: P.mint, border: `3px solid ${P.navy}` }}>EASY</div>
      </div>
      <div style={{ ...big, fontSize: 132, textAlign: "center" }}>Sounds <span style={{ ...italic, color: P.coral }}>hard?</span></div>
      <div style={{ ...big, fontSize: 96, textAlign: "center" }}>It’s just groups of <span style={{ color: P.coral }}>3</span></div>
    </div>
    {[0, 1, 2].map((g) => (
      <div key={g} style={{ position: "absolute", left: 120 + g * 290, top: 1180 - g * 90, display: "flex", gap: 12, padding: "14px 24px", borderRadius: 24, backgroundColor: P.white, border: `5px solid ${P.navy}`, boxShadow: `8px 8px 0 ${P.navy}` }}>
        {[1, 2, 3].map((d) => <span key={d} style={{ ...big, fontSize: 72, letterSpacing: 0, color: d === 1 ? P.coral : P.navy }}>{g + d}</span>)}
      </div>
    ))}
    <div style={{ position: "absolute", left: 80, right: 80, top: 1480, display: "flex", justifyContent: "center" }}><Mono c={P.navy} dot={P.coral} size={34}>How many notes? 👇</Mono></div>
  </AbsoluteFill>
);
