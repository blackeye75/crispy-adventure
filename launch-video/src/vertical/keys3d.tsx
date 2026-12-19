import type { ReactNode } from "react";
import { sans } from "../theme";

// A real-looking piano for reels: ivory white keys with a front lip, glossy black keys, a felt strip and a dark key bed,
// keys that sink when pressed (`press`: 0 to 1, a little negative lifts a key for anticipation), and lit keys that glow.
// Seen from the player's side with a perspective tilt. Note x positions match `flatMid` in motion.tsx.

const isBlack = (m: number) => [1, 3, 6, 8, 10].includes(((m % 12) + 12) % 12);
const whitesOf = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i).filter((k) => !isBlack(k));

/** x of a key's centre, in keyboard coordinates. */
export const keyMid = (from: number, to: number, m: number, width = 920) => {
  const w = whitesOf(from, to), ww = width / w.length;
  return isBlack(m) ? w.indexOf(m - 1) * ww + ww : w.indexOf(m) * ww + ww / 2;
};

export const RealKeys = ({ from, to, width = 920, height = 300, left = 80, top, tilt = 18, lit = {}, labels = {}, press = {} }: {
  from: number; to: number; width?: number; height?: number; left?: number; top: number; tilt?: number;
  lit?: Record<number, string>; labels?: Record<number, ReactNode>; press?: Record<number, number>;
}) => {
  const whites = whitesOf(from, to), ww = width / whites.length, bw = ww * 0.58, bh = height * 0.6, FELT = 10;
  const blacks = Array.from({ length: to - from + 1 }, (_, i) => from + i).filter(isBlack);
  const p = (m: number) => press[m] ?? 0;
  return (
    <div style={{ position: "absolute", left, top, width, height: height + 40, perspective: 1400 }}>
      <div style={{ transform: `rotateX(${tilt}deg)`, transformOrigin: "50% 100%" }}>
        <svg width={width} height={height + 40} style={{ display: "block", overflow: "visible" }}>
          <defs>
            <linearGradient id="ivory" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFFDF7" /><stop offset="0.85" stopColor="#F1EADB" /><stop offset="1" stopColor="#E2D9C6" /></linearGradient>
            <linearGradient id="ebony" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#101012" /><stop offset="0.8" stopColor="#2E2E34" /><stop offset="1" stopColor="#47474F" /></linearGradient>
            <filter id="kglow" x="-50%" y="-30%" width="200%" height="160%"><feGaussianBlur stdDeviation="10" /></filter>
            <filter id="ksoft" x="-10%" y="-10%" width="120%" height="140%"><feGaussianBlur stdDeviation="4" /></filter>
          </defs>
          <ellipse cx={width / 2} cy={height + 22} rx={width / 2} ry={18} fill="#000" opacity={0.5} filter="url(#kglow)" />
          <rect x={-8} y={-6} width={width + 16} height={height + 18} rx={10} fill="#140C08" />
          <rect x={-8} y={-6} width={width + 16} height={FELT + 6} fill="#6E1B17" />

          {whites.map((m, i) => {
            const d = p(m), y = FELT + d * 5, h = height - FELT - d * 3, x = i * ww + 1.5, w = ww - 3;
            return (
              <g key={m}>
                {lit[m] && <rect x={x - 4} y={y} width={w + 8} height={h} rx={10} fill={lit[m]} opacity={0.55} filter="url(#kglow)" />}
                <rect x={x} y={y} width={w} height={h} rx={7} fill="url(#ivory)" />
                <rect x={x} y={y + h - 16} width={w} height={16} rx={6} fill="#CFC5AF" />
                {d > 0 && <rect x={x} y={y} width={w} height={h} rx={7} fill="#000" opacity={0.12 * d} />}
                {lit[m] && <rect x={x} y={y} width={w} height={h - 16} rx={7} fill={lit[m]} opacity={0.88} />}
                {labels[m] && <text x={x + w / 2} y={y + h - 34} textAnchor="middle" fontFamily={sans} fontWeight={900} fontSize={ww * 0.36} fill={lit[m] ? "#FFFFFF" : "#121214"}>{labels[m]}</text>}
              </g>
            );
          })}
          {blacks.map((m) => {
            const d = p(m), x = keyMid(from, to, m, width) - bw / 2, y = FELT + d * 4;
            return (
              <g key={m}>
                <rect x={x + 4} y={y + 6} width={bw} height={bh} rx={5} fill="#000" opacity={0.45} filter="url(#ksoft)" />
                {lit[m] && <rect x={x - 4} y={y} width={bw + 8} height={bh} rx={8} fill={lit[m]} opacity={0.6} filter="url(#kglow)" />}
                <rect x={x} y={y} width={bw} height={bh} rx={5} fill={lit[m] ?? "url(#ebony)"} />
                <rect x={x + 3} y={y + bh - 20 + d * 3} width={bw - 6} height={12} rx={4} fill="#FFFFFF" opacity={lit[m] ? 0.25 : 0.16} />
                {labels[m] && <text x={x + bw / 2} y={y + bh - 32} textAnchor="middle" fontFamily={sans} fontWeight={900} fontSize={ww * 0.28} fill="#FFFFFF">{labels[m]}</text>}
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
};
