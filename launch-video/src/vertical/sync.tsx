import { BEAT } from "./kit";
import { ring } from "./pro";

// Beat-sync kit (December 2026): motion driven by the music's own notes, so every hit lands on its frame with no
// hand-placed keyframes. A reel's arrangement.json already knows when each note sounds; these turn that into hits,
// a bouncing ball that lands on every hit (its arc set by the gap to the next one, so faster music means faster,
// lower bounces), squash and stretch on impact, a motion trail, sparks and beat pulses. See REEL-VIRAL.md §7.

export type SyncHit = { at: number; m: number; d: number; v: number };
type Part = { len: number; notes: number[][] };

/** Every note of a segment as a hit in frames (`parts` play one after another, as make-arrangement-music.mjs does). */
export const hitsOf = (parts: Record<string, Part>, names: string[], melodyOnly?: (m: number) => boolean): SyncHit[] => {
  let at = 0;
  return names.flatMap((name) => {
    const p = parts[name], start = at;
    at += p.len;
    return p.notes.filter(([, m]) => !melodyOnly || melodyOnly(m)).map(([b, m, d, v = 1]) => ({ at: Math.round((start + b) * BEAT), m, d: d * BEAT, v }));
  });
};

/** Peak height of a bounce that takes `gap` frames under constant gravity (h = g·gap²/8), capped. */
export const arc = (gap: number, g = 11, max = 360) => Math.min(max, (g * gap * gap) / 8);

export type BallState = { x: number; y: number; sx: number; sy: number; i: number };
/**
 * Where a ball is at frame t if it lands on every hit: x(hit) gives each hit's x, `floor` is the surface it lands on.
 * y is the ball's lowest point. Before the first hit it falls in from `dropFrom`; after the last it settles in place.
 */
export const bounce = (hits: SyncHit[], t: number, x: (h: SyncHit) => number, floor: number, dropFrom = 30): BallState => {
  const next = hits.findIndex((h) => h.at > t);
  let px: number, py: number;
  if (next === 0) {
    const s = Math.max(0, 1 - (hits[0].at - t) / dropFrom); // falling in: ease-in, like gravity
    px = x(hits[0]); py = floor - (1 - s * s) * arc(dropFrom * 2);
  } else if (next === -1) {
    const last = hits[hits.length - 1], k = t - last.at, h = 90 * Math.exp(-k / 14); // settling: smaller, quicker bounces
    px = x(last); py = floor - h * Math.abs(Math.sin((Math.PI * k) / (10 + 6 * Math.exp(-k / 14))));
  } else {
    const a = hits[next - 1], b = hits[next], gap = b.at - a.at, s = (t - a.at) / gap;
    px = x(a) + (x(b) - x(a)) * s; py = floor - 4 * arc(gap) * s * (1 - s);
  }
  // squash on contact (harder for louder notes), stretch while falling fast
  const near = hits.reduce((best, h) => (Math.abs(h.at - t) < Math.abs(best.at - t) ? h : best), hits[0]);
  const d = Math.abs(near.at - t), q = d < 4 ? (1 - d / 4) * (0.22 + 0.2 * near.v) : 0;
  const fall = Math.min(1, Math.max(0, (floor - py) / 300)) * (d < 8 ? 0.18 : 0.06);
  return { x: px, y: py, sx: 1 + q - fall * 0.5, sy: 1 - q + fall, i: Math.max(0, next === -1 ? hits.length - 1 : next - 1) };
};

/** A ball (bottom at y) with squash and stretch, and a fading trail of where it just was. */
export const Ball = ({ at, r, c, ink, trail = [] }: { at: BallState; r: number; c: string; ink: string; trail?: BallState[] }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible", pointerEvents: "none" }}>
    {trail.map((p, k) => <circle key={k} cx={p.x} cy={p.y - r} r={r * (1 - (k + 1) / (trail.length + 2))} fill={c} opacity={0.35 * (1 - (k + 1) / (trail.length + 1))} />)}
    <ellipse cx={at.x} cy={at.y - r * at.sy} rx={r * at.sx} ry={r * at.sy} fill={c} stroke={ink} strokeWidth={5} />
    <ellipse cx={at.x - r * 0.3 * at.sx} cy={at.y - r * at.sy * 1.35} rx={r * 0.22} ry={r * 0.14} fill="#fff" opacity={0.7} />
  </svg>
);

/** Short sparks thrown out sideways from an impact, bigger for louder notes. */
export const Sparks = ({ f, hits, x, y, c }: { f: number; hits: SyncHit[]; x: (h: SyncHit) => number; y: number; c: string }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible", pointerEvents: "none" }}>
    {hits.filter((h) => f >= h.at && f - h.at < 10).flatMap((h) => {
      const k = f - h.at, go = 1 - Math.exp(-k / 3), o = 1 - k / 10;
      return [-150, -125, -100, -80, -55, -30].map((deg, i) => {
        const a = (deg * Math.PI) / 180, len = (36 + 30 * h.v) * go, r0 = 18 + 40 * go;
        const x0 = x(h) + Math.cos(a) * r0, y0 = y + Math.sin(a) * r0;
        return <line key={`${h.at}${i}`} x1={x0} y1={y0} x2={x0 + Math.cos(a) * len * 0.5} y2={y0 + Math.sin(a) * len * 0.5} stroke={c} strokeWidth={6} strokeLinecap="round" opacity={o} />;
      });
    })}
  </svg>
);

/** Rings that open out from a point on each downbeat: the bar line, felt in the background. */
export const BeatRings = ({ f, beats, x, y, c }: { f: number; beats: number[]; x: number; y: number; c: string }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
    {beats.filter((b) => f >= b && f - b < 40).map((b) => {
      const k = f - b;
      return <circle key={b} cx={x} cy={y} r={60 + k * 22} fill="none" stroke={c} strokeWidth={10 * (1 - k / 40)} opacity={0.22 * (1 - k / 40)} />;
    })}
  </svg>
);

/** A 0-to-1 pulse on every hit (for zoom punches and glows). */
export const pulse = (f: number, hits: SyncHit[], decay = 4) => ring(f, hits.map((h) => h.at), decay);
