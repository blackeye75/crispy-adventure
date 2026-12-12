import { Audio } from "@remotion/media";
import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, Sequence, staticFile, useCurrentFrame } from "remotion";
import { sans, serif } from "../../theme";
import { Hit } from "../kit";
import { FollowCard, Ground, Mono } from "../motion";
import { P } from "../pop";
import { BACK_OUT, CAM0, Camera, Chars, EXPO_IN_OUT, Flash, Fx, Piano3D, ProCaption, ProHeader, ring, Shutter, Slam, tween } from "../pro";
import script from "./script.json";
import timing from "./timing.json";

// Reel 36, remade with REEL-VIRAL.md: Sa Re Ga = Do Re Mi = C D E. One major scale in three naming systems, for the
// Indian audience. Sargam (shuddha swaras) and movable-do solfège name the steps of the scale; letters name the keys.
// The twist proves it: start on D and Sa and Do still name steps 1 to 8, while the letters become D E F♯ G A B C♯ D.
// Voice: the original's English voice said the sargam syllables one at a time and they came out hissy. Now a native
// Hindi voice (hf_alpha) sings सा रे गा मा पा धा नी सा and af_aoede sings Do Re Mi and C D E, each syllable re-pitched to
// its piano note (make-reel-voice.py "sing"). Everything sits on one beat grid: 100 bpm, a beat is exactly 18 frames,
// every sung vowel and piano note lands on a beat, and the bed (arrangement.json) moves from C to D with the twist.

const sec = (i: number) => Math.ceil(timing[i].seconds * 30);
const B = 18; // frames per beat; bar lines on beats 1, 5, 9...
const HOOK = 0, SARGAM = 9 * B, SOLFEGE = 17 * B, LETTERS = 25 * B, TWIST = 33 * B, RUN_AT = 37 * B, MOVE = 45 * B, WHY = 53 * B;
const PRE = -6; // sung lines start 0.2 s early so each consonant leads and the vowel lands on the beat
export const SARGAM2_FRAMES = WHY + 8 + sec(6) + 70;
const SCENES = [
  { id: "hook", start: HOOK, lead: 2 }, { id: "sargam", start: SARGAM, lead: PRE }, { id: "solfege", start: SOLFEGE, lead: PRE }, { id: "letters", start: LETTERS, lead: PRE },
  { id: "twist", start: TWIST, lead: 4 }, { id: "move", start: MOVE, lead: 6 }, { id: "why", start: WHY, lead: 8 },
];
const CHAPTER_OF = [0, 0, 1, 2, 3, 3, 4], CHAPTERS = ["Sa Re Ga", "Do Re Mi", "C D E", "Twist", "Why"];

const C_MAJOR = [60, 62, 64, 65, 67, 69, 71, 72], D_MAJOR = [62, 64, 66, 67, 69, 71, 73, 74];
const ROWS = [
  { names: ["Sa", "Re", "Ga", "Ma", "Pa", "Dha", "Ni", "Sa"], c: P.coral, label: "Sargam" },
  { names: ["Do", "Re", "Mi", "Fa", "Sol", "La", "Ti", "Do"], c: P.blue, label: "Do Re Mi" },
  { names: ["C", "D", "E", "F", "G", "A", "B", "C"], c: P.navy, label: "Letters" },
];
const D_LETTERS = ["D", "E", "F♯", "G", "A", "B", "C♯", "D"];
const cue = (si: number, k: number) => SCENES[si].start + SCENES[si].lead + Math.round(timing[si].onsets[k] * 30);
// every note: [frame, scale step, midi, which row it belongs to (-1: all rows, the hook run)]
const NOTES: [number, number, number, number][] = [
  ...[0, 1, 2, 3, 4, 5, 6, 7, 6, 5, 4, 3, 2, 1, 0].map((s, k): [number, number, number, number] => [k * 6, s, C_MAJOR[s], -1]),
  ...[1, 2, 3].flatMap((si) => C_MAJOR.map((m, s): [number, number, number, number] => [cue(si, s), s, m, si - 1])),
  ...D_MAJOR.map((m, s): [number, number, number, number] => [RUN_AT + s * B, s, m, -1]),
];

// ---- the grid ----
const GX = 80, CW = 920, COL = CW / 8;
const TABLE = { steps: 600, row0: 664, rowH: 72, gap: 16 }; // step numbers 600–648, rows 664–912
const PIANO = { top: 944, h: 260, from: 60, to: 76 };
const big: CSSProperties = { fontFamily: sans, fontWeight: 900, letterSpacing: -4, lineHeight: 1 };
const italic: CSSProperties = { fontFamily: serif, fontStyle: "italic", fontWeight: 400, letterSpacing: -2 };
// captions show the usual spelling, the voice says it phonetically
const SPELL: Record<string, string> = { Saa: "Sa", Ray: "Re", Gaa: "Ga", Doh: "Do", Mee: "Mi" };
const captionLine = (i: number) => {
  const l = script[i] as { say?: string | string[]; items?: string[]; caption?: string[]; hi?: string[] };
  const say = l.caption ?? (Array.isArray(l.say) ? l.say : [l.say ?? ""]).map((p) => p.split(" ").map((w) => SPELL[w.replace(/[,.]$/, "")] ? SPELL[w.replace(/[,.]$/, "")] + (w.match(/[,.]$/)?.[0] ?? "") : w).join(" "));
  return { say, hi: l.hi };
};

export const Sargam2Reel = () => {
  const f = useCurrentFrame();
  const si = SCENES.filter((s) => f >= s.start).length - 1, S = SCENES[si], t = f - S.start;
  const len = (si + 1 < SCENES.length ? SCENES[si + 1].start : SARGAM2_FRAMES) - S.start;
  const twist = si === 4 || si === 5, bg = twist ? P.navy : P.bg, ink = twist ? P.white : P.navy;
  const sounding = [...NOTES].reverse().find(([at]) => f >= at && f < at + 12), step = sounding?.[1] ?? -1, row = sounding?.[3] ?? -2;
  const onD = f >= RUN_AT - 20; // Sa has moved to D
  const slide = tween(f, TWIST + 36, TWIST + 52, 0, 1, EXPO_IN_OUT);
  const hits = NOTES.map(([at]) => at);

  // the name table: a row per system, a column per scale step
  const table = (
    <>
      {si === 6 && C_MAJOR.map((_, s) => {
        const at = cue(6, 1) + 8 + s * 3;
        return <div key={s} style={{ position: "absolute", left: GX + s * COL, width: COL, top: TABLE.steps, height: 48, display: "flex", alignItems: "center", justifyContent: "center", ...big, fontSize: 34, letterSpacing: 0, color: ink, scale: String(f >= at ? tween(f, at, at + 8, 0.3, 1, BACK_OUT) : 0) }}>{s + 1}</div>;
      })}
      {ROWS.map((r, ri) => {
        const top = TABLE.row0 + ri * (TABLE.rowH + TABLE.gap);
        const focus = si >= 1 && si <= 3 ? si - 1 === ri : true, done = si >= 1 && si <= 3 ? ri < si - 1 : true;
        const ring1 = si === 5 && f >= cue(5, ri < 2 ? 0 : 1);
        return (
          <div key={ri} style={{ position: "absolute", left: GX, width: CW, top, height: TABLE.rowH, display: "flex", opacity: focus ? 1 : done ? 0.55 : 0.3 }}>
            {ring1 && <div style={{ position: "absolute", inset: "-8px -4px", borderRadius: 28, border: `5px solid ${ri < 2 ? P.mint : P.coral}`, scale: String(tween(f, cue(5, ri < 2 ? 0 : 1), cue(5, ri < 2 ? 0 : 1) + 8, 1.1, 1, BACK_OUT)) }} />}
            {r.names.map((n, s) => {
              const flipAt = RUN_AT + s * B, name = ri === 2 && f >= flipAt ? D_LETTERS[s] : n;
              const flipY = ri === 2 && f >= flipAt - 4 && f < flipAt + 6 ? (f < flipAt ? tween(f, flipAt - 4, flipAt, 1, 0.05) : tween(f, flipAt, flipAt + 6, 0.05, 1, BACK_OUT)) : 1; // a card flip as the letter changes
              const now = step === s && (row === -1 || row === ri), c = ri === 2 && onD ? P.mint : r.c;
              const pop = now ? tween(f, sounding![0], sounding![0] + 6, 1.25, 1.1, BACK_OUT) : 1;
              return (
                <div key={s} style={{ width: COL, display: "flex", justifyContent: "center" }}>
                  <div style={{ width: COL - 16, height: TABLE.rowH, borderRadius: 20, display: "flex", alignItems: "center", justifyContent: "center", ...big, letterSpacing: -1, fontSize: name.length > 2 ? 34 : 40,
                    color: now ? (c === P.mint ? P.navy : P.white) : P.navy, backgroundColor: now ? c : P.white, border: `4px solid ${now ? P.navy : c}`, boxShadow: `5px 5px 0 ${P.navy}`,
                    scale: `${pop} ${pop * flipY}` }}>{name}</div>
                </div>
              );
            })}
          </div>
        );
      })}
    </>
  );

  // the piano: the key just played carries the name of the system being taught; in the twist, Sa slides to D
  const curRow = si >= 1 && si <= 3 ? si - 1 : 0;
  const labels: Record<number, ReactNode> = {};
  if (sounding && si <= 3) labels[sounding[2]] = ROWS[row >= 0 ? row : curRow].names[sounding[1]];
  if (si === 6 && f >= cue(6, 2)) D_MAJOR.forEach((m, s) => (labels[m] = D_LETTERS[s]));
  const glow: Record<number, number> = {};
  NOTES.filter(([at]) => at <= f).forEach(([at, , m]) => (glow[m] = Math.max(glow[m] ?? 0, Math.exp(-(f - at) / 8))));
  const litC = si === 4 || si === 5 ? P.mint : si === 2 ? P.blue : P.coral;
  const lit: Record<number, string> = sounding ? { [sounding[2]]: litC } : {};
  if (si === 6 && f >= cue(6, 2)) D_MAJOR.forEach((m) => (lit[m] = P.navy));
  const cam = { ...CAM0, s: 1 + 0.01 * ring(f, hits, 4) + (si === 0 ? tween(f, 0, 10, 0.06, 0) : 0) };
  const piano = (
    <Piano3D from={PIANO.from} to={PIANO.to} width={CW} h={PIANO.h} f={f} tilt={14} glow={glow} glowC={litC} lit={lit} labels={labels} style={{ left: GX, top: PIANO.top }}
      overlay={(k) => (si === 4 || si === 5) && (
        <g transform={`translate(${k.mid(60) + (k.mid(62) - k.mid(60)) * slide}, ${PIANO.h - 120})`}>
          <circle r={38} fill={P.coral} stroke={P.navy} strokeWidth={5} />
          <text y={13} textAnchor="middle" fontFamily={sans} fontWeight={900} fontSize={34} fill={P.white}>Sa</text>
        </g>
      )} />
  );

  let title: ReactNode;
  const ask = cue(0, 1), stay = cue(0, 2);
  if (si === 0) title = f < ask - 2 ? (
    <div style={{ ...big, fontSize: 112, color: ink, display: "flex", flexDirection: "column", alignItems: "center", gap: 8, scale: String(tween(f, 0, 10, 1.06, 1)) }}>
      <div>One scale.</div><div>Three <span style={{ ...italic, color: P.coral }}>names.</span></div>
    </div>
  ) : (
    <>
      <Mono c={ink} dot={P.coral}>💬 Comment · {f < stay ? "which one?" : "then stay for the twist"}</Mono>
      <div style={{ ...big, fontSize: 104, color: ink }}><Slam f={f} at={ask - 2} from={1.8}>Which did you<br />learn <span style={{ ...italic, color: P.coral }}>first?</span></Slam></div>
    </>
  );
  else if (si <= 3) {
    const r = ROWS[si - 1];
    title = (
      <>
        <Mono c={ink} dot={r.c}>{["India · sargam", "Solfège", "Letter names"][si - 1]} · {si} of 3</Mono>
        <div key={si} style={{ ...big, fontSize: 128, color: ink }}><Chars text={r.names.slice(0, 3).join(" ")} f={t} at={2} accent={(_, k) => (k === 0 ? { color: r.c === P.navy ? P.coral : r.c } : undefined)} />{t >= 22 && <span style={{ ...italic, color: r.c === P.navy ? P.coral : r.c }}>…</span>}</div>
      </>
    );
  } else if (si === 4) title = (
    <>
      <Mono c={ink} dot={P.mint}>The twist · same scale, new start</Mono>
      <div style={{ ...big, fontSize: 120, color: ink }}><Chars text="Start on D." f={t} at={2} accent={(w) => (w === "D." ? { color: P.mint } : undefined)} /></div>
    </>
  );
  else if (si === 5) title = (
    <>
      <Mono c={ink} dot={P.mint}>What moved?</Mono>
      <div style={{ ...big, fontSize: 104, color: ink }}><Slam f={t} at={4} from={1.8}><span style={{ color: P.mint }}>Sa</span> moved<br />with you.</Slam></div>
    </>
  );
  else title = (
    <>
      <Mono c={ink} dot={P.coral}>Here’s why it works</Mono>
      <div style={{ ...big, fontSize: 104, color: ink }}><Chars text="Steps vs keys." f={t} at={10} accent={(w) => (w === "keys." ? { ...italic, color: P.coral } : w === "Steps" ? { color: P.coral } : undefined)} /></div>
    </>
  );

  let slot: ReactNode = null;
  if (si === 1 && t >= 40) slot = <div style={{ ...big, fontSize: 40, letterSpacing: -1, color: P.white, backgroundColor: P.coral, border: `4px solid ${P.navy}`, boxShadow: `5px 5px 0 ${P.navy}`, padding: "8px 28px", borderRadius: 999, rotate: "-3deg", scale: String(tween(t, 40, 48, 0.3, 1, BACK_OUT)) }}>🔖 Save this</div>;
  if (si === 4 && f >= TWIST + 36) slot = <Mono c={ink} dot={P.coral} size={24}>Sa (home) slides from C to D</Mono>;
  if (si === 5) slot = <Mono c={ink} dot={P.mint} size={24}>{f >= cue(5, 1) ? "Letters: D E F♯ G A B C♯ D" : "Sa Re Ga · Do Re Mi: same names"}</Mono>;
  if (si === 6 && f >= cue(6, 1) && f < cue(6, 2) + 40) slot = <Mono c={ink} dot={P.coral} size={24}>{f >= cue(6, 2) ? "Letters → the keys" : "Sa Re Ga, Do Re Mi → steps 1 to 8"}</Mono>;

  return (
    <AbsoluteFill style={{ fontFamily: sans, backgroundColor: bg }}>
      <Ground c={bg} frame={f} grain={0.06} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <defs><pattern id={`dg${twist}`} x={GX} y={120} width={40} height={40} patternUnits="userSpaceOnUse"><circle cx={2} cy={2} r={2} fill={ink} /></pattern></defs>
        <rect x={GX - 2} y={120} width={CW + 4} height={1440} fill={`url(#dg${twist})`} opacity={0.14} />
      </svg>
      <Camera id="s2" cam={cam} prev={{ ...cam, s: 1 + 0.01 * ring(f - 1, hits, 4) + (si === 0 ? tween(f - 1, 0, 10, 0.06, 0) : 0) }}>
        {table}
        {piano}
      </Camera>
      <div style={{ position: "absolute", left: GX, width: CW, top: 290, height: 270, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16, textAlign: "center" }}>{title}</div>
      {slot && <div style={{ position: "absolute", left: GX, width: CW, top: 1256, height: 64, display: "flex", alignItems: "center", justifyContent: "center" }}>{slot}</div>}
      {si === 6 && <FollowCard f={t} at={cue(6, 2) - WHY + 46} next="Sargam #2" ink={P.navy} paper={P.white} accent={P.coral} top={1236} />}
      <Flash f={f} hits={[TWIST]} peak={0.55} />
      <Shutter f={f} at={WHY - 11} colors={[P.navy, P.coral, P.navy, P.bg, P.navy, P.coral]} />
      <ProHeader tag="ONE SCALE · 3 NAMES" level="EASY" promise={si < 4 ? "twist at the end 👀" : "the twist ↓"} chapters={CHAPTERS} chapter={CHAPTER_OF[si]}
        f={f - SCENES[[0, 2, 3, 4, 6][CHAPTER_OF[si]]].start} len={[SOLFEGE, LETTERS - SOLFEGE, TWIST - LETTERS, WHY - TWIST, SARGAM2_FRAMES - WHY][CHAPTER_OF[si]]} fg={ink} level01={0.4 + 0.6 * ring(f, hits, 5)} />
      {si === 4 && f >= RUN_AT + PRE
        ? <ProCaption line={captionLine(7)} timing={timing[7]} f={f - RUN_AT} lead={PRE} len={MOVE - RUN_AT} stick={P.mint} />
        : <ProCaption line={captionLine(si)} timing={timing[si]} f={t + (si === 0 ? 4 : 0)} lead={S.lead} len={si === 4 ? RUN_AT + PRE - TWIST : len} stick={P.coral} />}

      <Audio src={staticFile("vertical/sargam2/seg-song.wav")} volume={(v) => 0.2 * Math.min(1, (SARGAM2_FRAMES - v) / 25)} />
      {SCENES.map((s, i) => <Sequence key={s.id} from={s.start + s.lead} layout="none"><Audio src={staticFile(`vertical/sargam2/vo-${i + 1}.wav`)} volume={0.95} /></Sequence>)}
      <Sequence from={RUN_AT + PRE} layout="none"><Audio src={staticFile("vertical/sargam2/vo-8.wav")} volume={0.95} /></Sequence>
      {NOTES.map(([at, , m], k) => <Hit key={k} at={at} midis={[m]} volume={at < SARGAM ? 0.4 : 0.3} />)}
      <Fx at={0} name="sub" volume={0.3} />
      <Fx at={ask - 2} name="impact" volume={0.18} />
      <Fx at={SARGAM - 4} name="whoosh" volume={0.22} />
      <Fx at={TWIST} name="sub" volume={0.4} />
      <Fx at={TWIST} name="impact" volume={0.25} />
      <Fx at={TWIST + 36} name="swish" volume={0.35} />
      <Fx at={cue(5, 0)} name="ding" volume={0.22} />
      <Fx at={WHY - 11} name="shutter" volume={0.35} />
      <Fx at={cue(6, 2) + 46 + 24} name="click" volume={0.4} />
    </AbsoluteFill>
  );
};

/** Cover, inside the 3:4 crop (y 240–1680). */
export const Sargam2Cover = () => (
  <AbsoluteFill style={{ fontFamily: sans, backgroundColor: P.bg }}>
    <Ground c={P.bg} frame={3} grain={0.06} />
    <div style={{ position: "absolute", left: GX, width: CW, top: 320, display: "flex", flexDirection: "column", alignItems: "center", gap: 28 }}>
      <div style={{ display: "flex", gap: 16 }}>
        <div style={{ padding: "12px 28px", borderRadius: 999, fontSize: 34, fontWeight: 900, color: P.white, backgroundColor: P.navy }}>ONE SCALE · 3 NAMES</div>
        <div style={{ padding: "12px 28px", borderRadius: 999, fontSize: 34, fontWeight: 900, color: P.white, backgroundColor: P.mint, border: `3px solid ${P.navy}` }}>EASY</div>
      </div>
      {ROWS.map((r) => <div key={r.label} style={{ ...big, fontSize: 132, color: r.c === P.navy ? P.navy : r.c, textShadow: r.c === P.navy ? undefined : `5px 5px 0 ${P.navy}` }}>{r.names.slice(0, 3).join(" ")}</div>)}
    </div>
    <Piano3D from={PIANO.from} to={PIANO.to} width={CW} h={PIANO.h} f={0} tilt={14} lit={{ 60: P.coral, 62: P.coral, 64: P.coral }} labels={{ 60: "Sa", 62: "Re", 64: "Ga" }} style={{ left: GX, top: 1040 }} />
    <div style={{ position: "absolute", left: GX, width: CW, top: 1440, display: "flex", justifyContent: "center" }}><Mono c={P.navy} dot={P.coral} size={34}>Which did you learn first? 👇</Mono></div>
  </AbsoluteFill>
);
