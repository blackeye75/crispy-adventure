import type { CSSProperties, ReactNode } from "react";
import { sans, serif } from "../theme";
import { P } from "./pop";
import { BACK_OUT, EXPO_IN_OUT, tween } from "./pro";

// Shared pieces for reels built with REEL-VIRAL.md (lifted from reel 41, the reference build): the 1080×1920 grid,
// the dot grid, the highlighter stroke, the hook roadmap that flies up into the chapter bar, and arrangement notes as
// frames so the picture lands on the music.

export const GX = 80, CW = 920;
export const BAND = { top: 632, h: 136 }; // one supporting row above the instrument
export const PIANO = { top: 928, h: 280 }; // the keyboard sits here in every piano scene
export const SLOT = 1256; // one centred item: a sticker, a badge or a mono label
export const H1 = 112, H2 = 64;
export const big: CSSProperties = { fontFamily: sans, fontWeight: 900, letterSpacing: -4, lineHeight: 1 };
export const italic: CSSProperties = { fontFamily: serif, fontStyle: "italic", fontWeight: 400, letterSpacing: -2 };

/** The 40 px dot grid inside the gutters. */
export const DotGrid = ({ c }: { c: string }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
    <defs><pattern id={`dg${c}`} x={GX} y={120} width={40} height={40} patternUnits="userSpaceOnUse"><circle cx={2} cy={2} r={2} fill={c} /></pattern></defs>
    <rect x={GX - 2} y={120} width={CW + 4} height={1440} fill={`url(#dg${c})`} opacity={0.14} />
  </svg>
);

/** A word on a highlighter stroke that wipes in from the left. */
export const Marker = ({ f, at, c, children }: { f: number; at: number; c: string; children: ReactNode }) => (
  <span style={{ position: "relative", display: "inline-block" }}>
    <span style={{ position: "absolute", left: "-4%", right: "-4%", bottom: "6%", height: "38%", backgroundColor: c, borderRadius: 8, rotate: "-1.5deg", transformOrigin: "0 50%", scale: `${tween(f, at, at + 10, 0, 1)} 1` }} />
    <span style={{ position: "relative" }}>{children}</span>
  </span>
);

/** The hook's numbered steps (row at BAND.top + 80), which fly up and squash into the header's chapter bar at `morph`. */
export const Roadmap = ({ t, steps, at, morph }: { t: number; steps: string[]; at: number; morph: number }) => {
  const n = steps.length, barW = (CW - 8 * (n - 1)) / n, pillW = Math.min(168, (CW - 20 * (n - 1)) / n), pillH = 72, row = BAND.top + 80;
  const x0 = 540 - (n * pillW + (n - 1) * 20) / 2;
  return (
    <>
      {steps.map((name, k) => {
        const on = at + k * 4, m = tween(t, morph + k * 2, morph + 14 + k * 2, 0, 1, EXPO_IN_OUT);
        if (t < on || m >= 1) return null;
        const x = x0 + k * (pillW + 20) + (GX + k * (barW + 8) - x0 - k * (pillW + 20)) * m, y = row + (216 - row) * m;
        return (
          <div key={name} style={{ position: "absolute", left: x, top: y, width: pillW + (barW - pillW) * m, height: pillH + (7 - pillH) * m, borderRadius: 999, backgroundColor: k === 0 ? P.coral : P.white,
            border: m < 0.6 ? `4px solid ${P.navy}` : undefined, boxShadow: m < 0.3 ? `5px 5px 0 ${P.navy}` : undefined, scale: String(tween(t, on, on + 8, 0.4, 1, BACK_OUT)), opacity: tween(t, on, on + 3, 0, 1),
            filter: m > 0.05 && m < 0.95 ? "blur(2px)" : undefined, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, overflow: "hidden" }}>
            <span style={{ opacity: 1 - m * 3, width: 32, height: 32, borderRadius: 99, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: sans, fontWeight: 900, fontSize: 20,
              backgroundColor: k === 0 ? P.white : P.navy, color: k === 0 ? P.coral : P.white }}>{k + 1}</span>
            <span style={{ opacity: 1 - m * 3, fontFamily: sans, fontWeight: 900, fontSize: 28, letterSpacing: -0.5, color: k === 0 ? P.white : P.navy, whiteSpace: "nowrap" }}>{name}</span>
          </div>
        );
      })}
    </>
  );
};

export type Note = { at: number; m: number; d: number };
type Arr = { parts: Record<string, { notes: number[][] }> };
/** A part's notes in frames (`beat` frames a beat), offset by `from` beats. */
export const notesOf = (A: Arr, part: string, beat: number, from = 0): Note[] =>
  A.parts[part].notes.map(([b, m, d]) => ({ at: Math.round((b + from) * beat), m, d: Math.round(d * beat) }));

/** A white pill with a navy outline and offset shadow, for chips and stamps. */
export const pill = (bg: string = P.white): CSSProperties => ({ backgroundColor: bg, border: `4px solid ${P.navy}`, boxShadow: `6px 6px 0 ${P.navy}`, borderRadius: 24 });

/** Names in the stage band (chords, notes), each lighting at its frame in `ats`. */
export const Chips = ({ names, ats, t, c }: { names: string[]; ats: number[]; t: number; c: string }) => {
  const n = names.length, w = Math.min(Math.max(168, ...names.map((x) => x.length * 26 + 56)), (CW - 24 * (n - 1)) / n), x0 = 540 - (n * w + (n - 1) * 24) / 2;
  const cur = ats.filter((a) => a <= t).length - 1;
  return (
    <>
      {names.map((name, i) => (
        <div key={i} style={{ position: "absolute", left: x0 + i * (w + 24), top: BAND.top + 32, width: w, height: 80, display: "flex", alignItems: "center", justifyContent: "center",
          ...pill(i === cur ? c : P.white), ...big, fontSize: name.length > 2 ? 40 : 48, letterSpacing: -1, color: i === cur && c !== P.mint ? P.white : P.navy,
          opacity: t >= ats[i] - 4 || i <= cur ? 1 : 0.35, scale: String(i === cur ? tween(t, ats[i], ats[i] + 6, 1.18, 1.06, BACK_OUT) : 1) }}>{name}</div>
      ))}
    </>
  );
};
