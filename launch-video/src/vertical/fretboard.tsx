import type { ReactNode } from "react";
import { sans } from "../theme";
import { mono } from "./motion";

// A real-looking guitar neck for reels: rosewood with grain, a bone nut, nickel frets at true fret spacing (each fret
// 2^(-1/12) of the one before), pearl inlays, six strings (the three low ones wound) that vibrate when plucked, and
// finger dots. Tab orientation: string 1 (high E) on top, string 6 (low E) at the bottom. Standard tuning by default.

export const TUNING = [64, 59, 55, 50, 45, 40]; // strings 1 to 6: E4 B3 G3 D3 A2 E2
export const midiAt = (s: number, fret: number, tuning = TUNING) => tuning[s - 1] + fret;

export type FretDot = { s: number; fret: number; c: string; label?: ReactNode; ink?: string; scale?: number; ring?: boolean };
type Geo = { from: number; to: number; width: number; height: number };
const OPEN = 64; // room left of the nut for open-string dots
const pos = (n: number) => 1 - 2 ** (-n / 12);

/** x of fret wire `n` and y of string `s` in neck coordinates (add the neck's left/top). */
export const fretX = ({ from, to, width }: Geo, n: number) => {
  const left = from === 0 ? OPEN + 18 : 0, w = width - left - 24;
  return left + ((pos(n) - pos(from)) / (pos(to) - pos(from))) * w;
};
/** Where a finger goes: just behind the fret wire (fret 0: left of the nut). */
export const dotX = (g: Geo, fret: number) => (fret === 0 ? OPEN / 2 : fretX(g, fret) - (fretX(g, fret) - fretX(g, fret - 1)) * 0.42);
export const stringY = ({ height }: Geo, s: number, n = 6) => 34 + ((s - 1) * (height - 68)) / (n - 1);
export const BASS_TUNING = [43, 38, 33, 28]; // strings 1 to 4: G2 D2 A1 E1
export const BASS_GAUGE = [5.4, 6.4, 7.5, 8.7];

const GAUGE = [1.7, 2.2, 2.9, 3.6, 4.5, 5.4];

/**
 * The neck. `pluck` maps a string to frames since it was struck (it vibrates for about half a second); `dimStrings`
 * fades the strings not in use. `tilt` leans the top away like a camera looking down the neck. `gauge` sets the string
 * count and widths (BASS_GAUGE for a bass); `ys` can place each string by hand (for a morph).
 */
export const RealNeck = ({ from = 0, to = 12, width = 920, height = 330, left = 80, top, tilt = 16, turn = 0, zoom = 1, origin = "50% 50%", dots = [], pluck = {}, dimStrings = [], numbers = true, overlay, gauge = GAUGE, ys }: {
  from?: number; to?: number; width?: number; height?: number; left?: number; top: number; tilt?: number; turn?: number; zoom?: number; origin?: string;
  dots?: FretDot[]; pluck?: Record<number, number>; dimStrings?: number[]; numbers?: boolean; overlay?: ReactNode; gauge?: number[]; ys?: number[];
}) => {
  const g = { from, to, width, height }, x0 = from === 0 ? OPEN + 18 : 0, x1 = width - 6;
  const frets = Array.from({ length: to - from }, (_, i) => from + i + 1);
  const mid = (n: number) => (fretX(g, n) + fretX(g, n - 1)) / 2;
  const inlays = [3, 5, 7, 9, 15, 17, 19, 21].filter((n) => n > from && n <= to);
  const n = gauge.length, yAt = (s: number) => { const i = Math.min(n - 1, Math.max(1, Math.floor(s))); return ys ? ys[i - 1] + (s - i) * (ys[i] - ys[i - 1]) : stringY(g, s, n); }; // fractional s glides between strings
  const r = Math.min(30, ((height - 68) / 5) * 0.42);
  return (
    <div style={{ position: "absolute", left, top, width, height: height + 60, perspective: 1900 }}>
      <div style={{ transform: `rotateX(${tilt}deg) rotateY(${turn}deg) scale(${zoom})`, transformOrigin: origin, transformStyle: "preserve-3d" }}>
        <svg width={width} height={height + 60} style={{ display: "block", overflow: "visible" }}>
          <defs>
            <linearGradient id="rw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4A2B1A" /><stop offset="0.5" stopColor="#3A2014" /><stop offset="1" stopColor="#2A160D" /></linearGradient>
            <filter id="grain" x="0" y="0" width="100%" height="100%">
              <feTurbulence type="fractalNoise" baseFrequency="0.0035 0.16" numOctaves={3} seed={7} />
              <feColorMatrix values="0 0 0 0 0.12  0 0 0 0 0.06  0 0 0 0 0.03  0 0 0 0.9 -0.18" />
              <feComposite in2="SourceGraphic" operator="in" />
            </filter>
            <linearGradient id="nickel" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#7E8085" /><stop offset="0.45" stopColor="#F4F5F7" /><stop offset="1" stopColor="#8B8D92" /></linearGradient>
            <linearGradient id="bone" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#D9CFB6" /><stop offset="0.5" stopColor="#F6F0E0" /><stop offset="1" stopColor="#C9BEA2" /></linearGradient>
            <radialGradient id="pearl" cx="0.35" cy="0.35" r="0.7"><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.5" stopColor="#E8E4F0" /><stop offset="1" stopColor="#B9C4C9" /></radialGradient>
            <linearGradient id="sheen" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFF4E0" stopOpacity="0.16" /><stop offset="0.35" stopColor="#FFF4E0" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity="0.25" /></linearGradient>
            <filter id="soft" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="3" /></filter>
            <filter id="glow" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="7" /></filter>
          </defs>

          {/* shadow on the ground, the neck's side edge, then the fingerboard */}
          <ellipse cx={(x0 + x1) / 2} cy={height + 34} rx={(x1 - x0) / 2} ry={16} fill="#000" opacity={0.45} filter="url(#glow)" />
          <rect x={x0} y={10} width={x1 - x0} height={height} rx={6} fill="#1A0D07" />
          <rect x={x0} y={0} width={x1 - x0} height={height} rx={6} fill="url(#rw)" />
          <rect x={x0} y={0} width={x1 - x0} height={height} rx={6} fill="#fff" filter="url(#grain)" opacity={0.9} />
          <rect x={x0} y={0} width={x1 - x0} height={5} fill="#E9DFC6" />
          <rect x={x0} y={height - 5} width={x1 - x0} height={5} fill="#E9DFC6" />
          {from === 0 && <rect x={x0 - 18} y={-2} width={18} height={height + 4} rx={3} fill="url(#bone)" />}

          {inlays.map((n) => <circle key={n} cx={mid(n)} cy={height / 2} r={12} fill="url(#pearl)" />)}
          {[12, 24].filter((k) => k > from && k <= to).flatMap((k) => [yAt((n + 1) / 2 - 1), yAt((n + 1) / 2 + 1)].map((y) => <circle key={`${k}-${y}`} cx={mid(k)} cy={y} r={12} fill="url(#pearl)" />))}

          {frets.map((n) => (
            <g key={n}>
              <rect x={fretX(g, n) + 2} y={0} width={6} height={height} fill="#000" opacity={0.35} filter="url(#soft)" />
              <rect x={fretX(g, n) - 3} y={0} width={6} height={height} rx={2} fill="url(#nickel)" />
            </g>
          ))}
          <rect x={x0} y={0} width={x1 - x0} height={height} rx={6} fill="url(#sheen)" />

          {/* strings: a soft shadow on the wood, then the steel; wound strings get a winding texture */}
          {gauge.map((w, i) => {
            const s = i + 1, y = yAt(s), age = pluck[s], on = !dimStrings.includes(s);
            const amp = age !== undefined && age >= 0 && age < 30 ? 5 * Math.exp(-age / 9) * Math.sin(age * 2.4) : 0;
            const sx = from === 0 ? x0 - 18 : 0, ex = width;
            const d = `M ${sx} ${y} Q ${(sx + ex) / 2} ${y + amp * 2} ${ex} ${y}`;
            return (
              <g key={s} opacity={on ? 1 : 0.35}>
                <path d={d} transform="translate(0 6)" stroke="#000" strokeWidth={w + 1} opacity={0.45} fill="none" filter="url(#soft)" />
                <path d={d} stroke="#B9BDC4" strokeWidth={w} fill="none" />
                <path d={d} transform={`translate(0 ${-w * 0.22})`} stroke="#FFFFFF" strokeWidth={Math.max(0.8, w * 0.35)} opacity={0.75} fill="none" />
                {w >= 3.5 && <path d={d} stroke="#5E5A52" strokeWidth={w} strokeDasharray="1.2 2.2" fill="none" opacity={0.55} />}
                {Math.abs(amp) > 0.3 && <path d={`M ${sx} ${y} Q ${(sx + ex) / 2} ${y - amp * 2} ${ex} ${y}`} stroke="#fff" strokeWidth={w} opacity={0.35} fill="none" />}
              </g>
            );
          })}

          {numbers && [...(from === 0 ? [0] : []), ...frets].filter((n) => n === 0 || n % 2 === 1 || n === 12).map((n) => (
            <text key={n} x={n === 0 ? OPEN / 2 : mid(n)} y={height + 52} textAnchor="middle" fontFamily={mono} fontWeight={700} fontSize={22} fill="#EFE9DD" opacity={0.55}>{n}</text>
          ))}
          {overlay}

          {dots.map((d, i) => {
            const cx = dotX(g, d.fret), cy = yAt(d.s), k = d.scale ?? 1;
            if (k <= 0) return null;
            return (
              <g key={i} transform={`translate(${cx} ${cy}) scale(${k})`}>
                {d.ring && <circle r={r + 10} fill={d.c} opacity={0.45} filter="url(#glow)" />}
                <circle r={r} fill={d.c} stroke="#121214" strokeOpacity={0.35} strokeWidth={2} />
                <circle r={r} fill="url(#sheen)" />
                {d.label && <text y={r * 0.36} textAnchor="middle" fontFamily={sans} fontWeight={900} fontSize={r * 0.95} fill={d.ink ?? "#121214"}>{d.label}</text>}
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
};
