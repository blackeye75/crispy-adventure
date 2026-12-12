import { Audio } from "@remotion/media";
import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, Sequence, staticFile, useCurrentFrame } from "remotion";
import { sans, serif } from "../../theme";
import { BEAT } from "../kit";
import { FollowCard, Ground, Mono } from "../motion";
import { P } from "../pop";
import { BACK_OUT, Burst, CAM0, Camera, Chars, EXPO_OUT, Flash, Fx, Glitch, ProCaption, ProHeader, ring, shake, Shutter, Slam, tween } from "../pro";
import ENV from "./env.json";
import HITS from "./hits-song.json";
import script from "./script.json";
import timing from "./timing.json";

// Reel 42 · Sync #2: six layers, one song. Twinkle Twinkle Little Star (traditional, public domain). The full mix plays
// first and stops on an unfinished phrase; then the song is rebuilt from zero, one layer a bar, and each layer moves
// the picture the way a motion designer would map it (REEL-VIRAL.md §7c): kick → impact and scale punch, snare →
// shape change, hi-hat → ticks, bass → size pulse, chords → a blob that morphs, melody → height. The drop brings the
// melody back and resolves the phrase. Every movement reads hits-song.json, written by make-arrangement-music.mjs
// from the same notes that made the audio, so the sync is exact.

const fr = (b: number) => Math.round(b * BEAT);
const K = HITS.kick.map(([b, v]) => ({ at: fr(b), v })), SN = HITS.snare.map(([b]) => fr(b)), HAT = HITS.hat.map(([b, v]) => ({ at: fr(b), v }));
const BASS = HITS.bass.map(([b]) => fr(b)), CH = HITS.chords.map(([b, c]) => ({ at: fr(b as number), c: c as string }));
const MEL = HITS.notes.map(([b, m, d]) => ({ at: fr(b), m, d: d * BEAT }));
const BAR = 4 * BEAT, BUILD = 3 * BAR, DROP = 8 * BAR, WHY = 12 * BAR + 8;
export const SYNC2_FRAMES = WHY + Math.ceil(timing[7].seconds * 30) + 70;
const LAYERS = ["Kick", "Snare", "Hi-hat", "Bass", "Chords", "Melody"];
const MAP = ["impact + punch", "shape change", "ticks", "size pulse", "blob morph", "height"];
const layersOn = (f: number) => (f < BUILD || f >= DROP ? 6 : Math.floor((f - BUILD) / BAR) + 1);
const LINES = [
  { at: 2, end: BUILD }, ...[0, 1, 2, 3, 4].map((k) => ({ at: BUILD + k * BAR + 2, end: BUILD + (k + 1) * BAR })),
  { at: DROP - 12, end: DROP + BAR }, { at: WHY + 8, end: SYNC2_FRAMES },
];
const ASK = LINES[0].at + Math.round(timing[0].onsets[1] * 30);

const GX = 80, CW = 920, CX = 540, CY = 1008; // the core fits 780–1236: below the band, above the layer chips
const BAND = { top: 632, h: 136 };
const big: CSSProperties = { fontFamily: sans, fontWeight: 900, letterSpacing: -4, lineHeight: 1 };
const italic: CSSProperties = { fontFamily: serif, fontStyle: "italic", fontWeight: 400, letterSpacing: -2 };
const CHORD_C: Record<string, string> = { C: P.coral, F: P.blue, G: P.mint };
const since = (f: number, hits: number[]) => hits.filter((h) => h <= f).length;

/** Chords → a liquid blob that morphs into a new shape (and colour) on every chord change. */
const Blob = ({ f, ink }: { f: number; ink: string }) => {
  const past = CH.filter((c) => c.at <= f);
  if (!past.length) return null;
  const cur = past[past.length - 1], k = past.length, m = tween(f, cur.at, cur.at + 14, 0, 1, EXPO_OUT);
  const shape = (n: number, th: number) => 0.09 * Math.sin(3 * th + n * 1.9) + 0.06 * Math.sin(5 * th - n * 2.7) + 0.04 * Math.sin(2 * th + n);
  const R = 180 * (0.92 + 0.08 * tween(f, cur.at, cur.at + 10, 1.2, 1, BACK_OUT));
  const d = Array.from({ length: 73 }, (_, i) => {
    const th = (i / 72) * Math.PI * 2, r = R * (1 + shape(k - 1, th) * (1 - m) + shape(k, th) * m + 0.02 * Math.sin(th * 4 + f / 9));
    return `${i ? "L" : "M"}${(CX + Math.cos(th) * r).toFixed(1)},${(CY + Math.sin(th) * r).toFixed(1)}`;
  }).join(" ");
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <path d={`${d} Z`} fill={CHORD_C[cur.c]} stroke={ink} strokeWidth={6} opacity={0.95} />
    </svg>
  );
};

/** The core: kick punches it, bass grows it, the snare turns its frame, hi-hats tick around it. */
const Core = ({ f, n, ink, fill }: { f: number; n: number; ink: string; fill: string }) => {
  const kick = ring(f, K.map((h) => h.at), 3.5), bass = n >= 4 ? ring(f, BASS, 9) : 0;
  const sn = since(f, SN), last = SN[sn - 1] ?? -99, turn = (sn - 1 + tween(f, last, last + 8, 0, 1, BACK_OUT)) * 45;
  const r = (88 + 24 * bass) * (1 + 0.14 * kick), hat = HAT.filter((h) => h.at <= f), cur = CH.filter((c) => c.at <= f).pop();
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      {/* kick: a shockwave out of the core */}
      {K.filter((h) => f >= h.at && f - h.at < 18).map((h) => <circle key={h.at} cx={CX} cy={CY} r={r + (f - h.at) * 9} fill="none" stroke={ink} strokeWidth={8 * h.v * (1 - (f - h.at) / 18)} opacity={0.5 * (1 - (f - h.at) / 18)} />)}
      {/* snare: a square that turns 45° on every hit, flashing as it lands */}
      {n >= 2 && <rect x={CX - 134} y={CY - 134} width={268} height={268} rx={26} fill={ink} fillOpacity={0.18 * ring(f, SN, 3)} stroke={ink} strokeWidth={8} transform={`rotate(${sn ? turn : 0} ${CX} ${CY})`} />}
      {/* hi-hat: sixteen ticks round a clock; each hit lights the next one */}
      {n >= 3 && Array.from({ length: 16 }, (_, i) => {
        const lit = hat.length && (hat.length - 1) % 16 === i ? ring(f, [hat[hat.length - 1].at], 4) : 0, th = (i / 16) * Math.PI * 2 - Math.PI / 2;
        const r1 = 196, r2 = 212 + 16 * lit;
        return <line key={i} x1={CX + Math.cos(th) * r1} y1={CY + Math.sin(th) * r1} x2={CX + Math.cos(th) * r2} y2={CY + Math.sin(th) * r2} stroke={lit > 0.05 ? P.coral : ink} strokeWidth={8} strokeLinecap="round" opacity={0.35 + 0.65 * lit} />;
      })}
      <circle cx={CX} cy={CY} r={r} fill={fill} stroke={ink} strokeWidth={6} />
      <text x={CX} y={CY + 26} textAnchor="middle" fontFamily={sans} fontWeight={900} fontSize={76} letterSpacing={-2} fill={fill === P.white ? P.navy : P.white}>{n >= 5 && cur ? cur.c : `${n}/6`}</text>
    </svg>
  );
};

/** Melody → height: notes scroll in from the right and land on the playhead at their frame, higher notes higher. */
const MelodyRoll = ({ f, ink }: { f: number; ink: string }) => {
  const y = (m: number) => BAND.top + BAND.h - 40 - ((m - 60) / 9) * (BAND.h - 56), px = 6;
  const cur = MEL.filter((n) => n.at <= f).pop();
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <defs><clipPath id="roll"><rect x={GX} y={BAND.top - 8} width={CW} height={BAND.h + 16} /></clipPath></defs>
      <g clipPath="url(#roll)">
        {MEL.map((n, i) => {
          const x = CX + (n.at - f) * px, w = Math.max(24, n.d * px - 8), on = f >= n.at && f < n.at + n.d;
          return x > GX + CW || x + w < GX ? null : <rect key={i} x={x} y={y(n.m) - 11} width={w} height={22} rx={11} fill={on ? P.coral : n.at < f ? ink : P.white} stroke={ink} strokeWidth={3} opacity={n.at < f && !on ? 0.3 : 1} />;
        })}
      </g>
      <line x1={CX} x2={CX} y1={BAND.top - 8} y2={BAND.top + BAND.h - 16} stroke={ink} strokeWidth={4} />
      {cur && <circle cx={CX} cy={y(cur.m)} r={16 + 6 * ring(f, [cur.at], 3)} fill={P.coral} stroke={ink} strokeWidth={4} />}
    </svg>
  );
};

/** The beat markers a motion designer would place: one bar of the drum machine, rows for the layers playing. */
const StepGrid = ({ f, n, ink }: { f: number; n: number; ink: string }) => {
  const bar = Math.floor(f / BAR) * BAR, step = 98, x0 = 216, rows = [K.map((h) => h.at), SN, HAT.map((h) => h.at), BASS, CH.map((c) => c.at)];
  const head = x0 + ((f - bar) / BAR) * 8 * step;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      {rows.map((hits, r) => {
        const y = BAND.top + r * 28, live = r < n;
        return (
          <g key={r} opacity={live ? 1 : 0.25}>
            <text x={GX} y={y + 17} fontFamily="JetBrains Mono" fontWeight={700} fontSize={18} letterSpacing={2} fill={ink}>{LAYERS[r].toUpperCase()}</text>
            {Array.from({ length: 8 }, (_, i) => {
              const at = bar + i * (BEAT / 2), hit = live && hits.some((h) => Math.abs(h - at) < 1), lit = hit && f >= at ? ring(f, [at], 5) : 0;
              return <rect key={i} x={x0 + i * step + 4} y={y} width={step - 8} height={22} rx={6} fill={hit ? (lit > 0.05 ? P.coral : ink) : "none"} stroke={ink} strokeWidth={2} opacity={hit ? 0.55 + 0.45 * lit : 0.3} />;
            })}
          </g>
        );
      })}
      <rect x={head - 3} y={BAND.top - 6} width={6} height={BAND.h + 4} rx={3} fill={P.coral} />
    </svg>
  );
};

export const Sync2Reel = () => {
  const f = useCurrentFrame();
  const part = f < BUILD ? 0 : f < DROP ? 1 : f < WHY ? 2 : 3, n = layersOn(f);
  const bg = part === 1 ? P.navy : P.bg, ink = part === 1 ? P.white : P.navy, fill = part === 1 ? P.white : P.navy;
  const layerK = part === 1 ? Math.floor((f - BUILD) / BAR) : -1, layerAt = BUILD + layerK * BAR;
  const li = LINES.filter((l) => f >= l.at - 2).length - 1, line = Math.max(0, li);
  const level = (ENV as Record<string, number[]>)["seg-song"][Math.min(779, f)] ?? 0;
  const punch = f < WHY ? 0.018 * ring(f, K.filter((h) => h.v === 1).map((h) => h.at), 4) : 0;
  const sh = shake(f, [BUILD, DROP], 16), cam = { ...CAM0, x: CAM0.x + sh.x, y: CAM0.y + sh.y, r: sh.r, s: 1 + punch + (f >= DROP && f < WHY ? tween(f, DROP, DROP + 14, 0.1, 0) : 0) };

  let title: ReactNode;
  if (f < ASK - 2) title = (
    <div style={{ ...big, fontSize: 112, color: ink, display: "flex", flexDirection: "column", alignItems: "center", gap: 8, scale: String(tween(f, 0, 10, 1.06, 1)) }}>
      <div>6 layers.</div><div><span style={{ ...italic, color: P.coral }}>1</span> song.</div>
    </div>
  );
  else if (part === 0) title = (
    <>
      <Mono c={ink} dot={P.coral}>💬 Comment 1 to 6</Mono>
      <div style={{ ...big, fontSize: 104, color: ink }}><Slam f={f} at={ASK - 2} from={1.8}>Which one gives<br />you <span style={{ ...italic, color: P.coral }}>chills?</span></Slam></div>
    </>
  );
  else if (part === 1) title = (
    <>
      <Mono c={ink} dot={P.coral}>{layerK === 0 ? "From zero · " : ""}Layer {layerK + 1} · {LAYERS[layerK].toLowerCase()} → {MAP[layerK]}</Mono>
      <div key={layerK} style={{ ...big, fontSize: 132, color: ink }}><Slam f={f} at={layerAt} from={2.2}>{LAYERS[layerK]}<span style={{ color: P.coral }}>.</span></Slam></div>
    </>
  );
  else if (part === 2) title = (
    <>
      <Mono c={ink} dot={P.coral}>Layer 6 · melody → {MAP[5]}</Mono>
      <div style={{ ...big, fontSize: 132, color: ink }}><Slam f={f} at={DROP} from={2.6}>All <span style={{ ...italic, color: P.coral }}>six.</span></Slam></div>
    </>
  );
  else title = (
    <>
      <Mono c={ink} dot={P.coral}>Here’s why it works</Mono>
      <div style={{ ...big, fontSize: 112, color: ink }}><Chars text="One job each." f={f - WHY} at={6} accent={(w) => (w === "each." ? { ...italic, color: P.coral } : undefined)} /></div>
    </>
  );

  const why = [
    { at: LINES[7].at + Math.round(timing[7].onsets[1] * 30), k: "Drums", v: "keep the time", c: P.navy },
    { at: LINES[7].at + Math.round(timing[7].onsets[2] * 30), k: "Bass + chords", v: "set the mood", c: P.blue },
    { at: LINES[7].at + Math.round(timing[7].onsets[3] * 30), k: "Melody", v: "is what you sing", c: P.coral },
  ];

  return (
    <AbsoluteFill style={{ fontFamily: sans, backgroundColor: bg }}>
      <Ground c={bg} frame={f} grain={0.06} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <defs><pattern id={`dg${part === 1}`} x={GX} y={120} width={40} height={40} patternUnits="userSpaceOnUse"><circle cx={2} cy={2} r={2} fill={ink} /></pattern></defs>
        <rect x={GX - 2} y={120} width={CW + 4} height={1440} fill={`url(#dg${part === 1})`} opacity={0.14} />
      </svg>
      {part < 3 ? (
        <>
          {part === 1 ? <StepGrid f={f} n={n} ink={ink} /> : <MelodyRoll f={f} ink={ink} />}
          <Camera id="core" cam={cam} prev={{ ...cam, s: cam.s - punch * 0.3 }}>
            {n >= 5 && <Blob f={f} ink={ink} />}
            <Core f={f} n={n} ink={ink} fill={fill} />
          </Camera>
        </>
      ) : (
        <div style={{ position: "absolute", left: GX, width: CW, top: 664, display: "flex", flexDirection: "column", gap: 32 }}>
          {why.map((w) => f >= w.at - 2 && (
            <div key={w.k} style={{ display: "flex", alignItems: "center", gap: 24, padding: "24px 32px", borderRadius: 28, backgroundColor: P.white, border: `5px solid ${P.navy}`, boxShadow: `8px 8px 0 ${P.navy}`,
              translate: `${tween(f, w.at - 2, w.at + 10, 120, 0, EXPO_OUT)}px 0px`, opacity: tween(f, w.at - 2, w.at + 4, 0, 1) }}>
              <div style={{ width: 24, height: 88, borderRadius: 12, backgroundColor: w.c }} />
              <div style={{ ...big, fontSize: 56, letterSpacing: -2, color: P.navy }}>{w.k} <span style={{ ...italic, color: w.c === P.navy ? P.coral : w.c }}>{w.v}</span></div>
            </div>
          ))}
        </div>
      )}
      <div style={{ position: "absolute", left: GX, width: CW, top: 290, height: 270, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16, textAlign: "center" }}>{title}</div>
      {/* the layer stack: all lit in the show-off, dark at the strip-down, one more each bar */}
      {part < 3 && (
        <div style={{ position: "absolute", left: GX, width: CW, top: 1256, height: 64, display: "flex", gap: 16 }}>
          {LAYERS.map((name, k) => {
            const on = k < n, at = part === 1 ? BUILD + k * BAR : part === 2 && k === 5 ? DROP : -99;
            return (
              <div key={name} style={{ flex: 1, height: 56, borderRadius: 999, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: sans, fontWeight: 900, fontSize: 22, letterSpacing: -0.5,
                backgroundColor: on ? (k === n - 1 && part === 1 ? P.coral : fill) : "transparent", color: on ? (fill === P.white && !(k === n - 1 && part === 1) ? P.navy : P.white) : ink,
                border: `3px solid ${on ? P.navy : ink}`, opacity: on ? 1 : 0.4, scale: String(f >= at && f < at + 10 ? tween(f, at, at + 10, 1.35, 1, BACK_OUT) : 1) }}>{name}</div>
            );
          })}
        </div>
      )}
      {part === 3 && <FollowCard f={f} at={SYNC2_FRAMES - 60} next="Sync #3" ink={P.navy} paper={P.white} accent={P.coral} top={1192} />}
      <Burst f={f} at={DROP} x={CX} y={CY} colors={[P.coral, P.blue, P.mint, P.white, P.navy]} n={40} power={1.3} />
      <Glitch f={f} at={BUILD - 3} dur={6} colors={[P.coral, P.white, P.navy]} />
      <Flash f={f} hits={[DROP]} peak={0.7} />
      <Shutter f={f} at={WHY - 11} colors={[P.navy, P.coral, P.navy, P.bg, P.navy, P.coral]} />
      <ProHeader tag="SYNC #2" level="EASY" promise={f < DROP ? "the drop is coming 👀" : "the drop ↓"} chapters={["Hear it", "Build", "Drop", "Why"]} chapter={part} f={f - [0, BUILD, DROP, WHY][part]}
        len={[BUILD, DROP - BUILD, WHY - DROP, SYNC2_FRAMES - WHY][part]} fg={ink} level01={level} />
      <ProCaption line={script[line]} timing={timing[line]} f={f - LINES[line].at + 4 + (line === 0 ? 4 : 0)} lead={4} len={LINES[line].end - LINES[line].at + 4} stick={P.coral} />

      <Sequence layout="none"><Audio src={staticFile("vertical/sync2/seg-song.wav")} volume={0.85} /></Sequence>
      <Sequence from={WHY} layout="none"><Audio src={staticFile("vertical/sync2/bed-c.wav")} loop volume={(v) => 0.24 * Math.min(1, v / 15, (SYNC2_FRAMES - WHY - v) / 25)} /></Sequence>
      {LINES.map((l, i) => <Sequence key={i} from={l.at} layout="none"><Audio src={staticFile(`vertical/sync2/vo-${i + 1}.wav`)} volume={0.95} /></Sequence>)}
      <Fx at={0} name="sub" volume={0.3} />
      <Fx at={ASK - 2} name="impact" volume={0.2} />
      <Fx at={BUILD - 3} name="glitch" volume={0.35} />
      {[1, 2, 3, 4].map((k) => <Fx key={k} at={BUILD + k * BAR} name="pop" volume={0.22} />)}
      <Fx at={DROP - 36} name="riser" volume={0.3} />
      <Fx at={DROP} name="impact" volume={0.35} />
      <Fx at={DROP} name="sub" volume={0.4} />
      <Fx at={WHY - 11} name="shutter" volume={0.35} />
      {why.map((w) => <Fx key={w.k} at={w.at - 2} name="swish" volume={0.25} />)}
      <Fx at={SYNC2_FRAMES - 60 + 24} name="click" volume={0.4} />
    </AbsoluteFill>
  );
};

/** Cover, inside the 3:4 crop (y 240–1680). */
export const Sync2Cover = () => (
  <AbsoluteFill style={{ fontFamily: sans, backgroundColor: P.bg }}>
    <Ground c={P.bg} frame={3} grain={0.06} />
    <div style={{ position: "absolute", left: GX, width: CW, top: 330, display: "flex", flexDirection: "column", alignItems: "center", gap: 32 }}>
      <div style={{ display: "flex", gap: 16 }}>
        <div style={{ padding: "12px 28px", borderRadius: 999, fontSize: 36, fontWeight: 900, color: P.white, backgroundColor: P.navy }}>SYNC #2</div>
        <div style={{ padding: "12px 28px", borderRadius: 999, fontSize: 36, fontWeight: 900, color: P.white, backgroundColor: P.mint, border: `3px solid ${P.navy}` }}>EASY</div>
      </div>
      <div style={{ ...big, fontSize: 136, color: P.navy, textAlign: "center" }}>6 layers.<br /><span style={{ ...italic, color: P.coral }}>1</span> song.</div>
    </div>
    <Blob f={CH[4].at + 30} ink={P.navy} />
    <Core f={CH[4].at + 30} n={6} ink={P.navy} fill={P.navy} />
    <div style={{ position: "absolute", left: GX, width: CW, top: 1300, display: "flex", gap: 16 }}>
      {LAYERS.map((name) => <div key={name} style={{ flex: 1, height: 56, borderRadius: 999, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 900, fontSize: 22, color: P.white, backgroundColor: P.navy, border: `3px solid ${P.navy}` }}>{name}</div>)}
    </div>
    <div style={{ position: "absolute", left: GX, width: CW, top: 1440, display: "flex", justifyContent: "center" }}><Mono c={P.navy} dot={P.coral} size={34}>Which gives you chills? 👇</Mono></div>
  </AbsoluteFill>
);
