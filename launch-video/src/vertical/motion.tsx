import { loadFont } from "@remotion/fonts";
import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, interpolate, staticFile } from "remotion";
import { LINEAR, Mark, OUT, sans } from "../theme";
import { isBlack, pop } from "./aurora";

// Motion-design pieces for reels 37+ (December 2026, from the owner's reference clips): hard cuts between a light and a
// dark ground on the beat, a locked centre that stays still while the ground cuts behind it, slot-machine word rolls with
// real vertical motion blur, mono micro-labels, circle wipes, blueprint callouts, a karaoke caption card and a
// "Follow → Following" button. Colours come from each reel, so the same pieces serve the editorial and the pop palettes.

export const mono = "JetBrains Mono";
void Promise.all(["500", "700"].map((w) => loadFont({ family: mono, url: staticFile(`fonts/jetbrains-mono-latin-${w}-normal.woff2`), weight: w })));

/** A tiny uppercase monospace label, with an optional dot in front. */
export const Mono = ({ children, c, dot, size = 26, style }: { children: ReactNode; c: string; dot?: string; size?: number; style?: CSSProperties }) => (
  <div style={{ fontFamily: mono, fontWeight: 700, fontSize: size, letterSpacing: size * 0.16, textTransform: "uppercase", color: c, display: "flex", alignItems: "center", gap: 12, whiteSpace: "nowrap", ...style }}>
    {dot && <span style={{ width: size * 0.5, height: size * 0.5, borderRadius: 99, backgroundColor: dot, flexShrink: 0 }} />}
    {children}
  </div>
);

/** A flat ground with paper grain, so a plain colour still feels printed. */
export const Ground = ({ c, frame, grain = 0.09 }: { c: string; frame: number; grain?: number }) => (
  <AbsoluteFill style={{ backgroundColor: c }}>
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <filter id="paper"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={3} seed={(Math.floor(frame / 2) % 5) + 1} /><feColorMatrix values="0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 1.2 -0.25" /></filter>
      <rect width={1080} height={1920} filter="url(#paper)" opacity={grain} />
    </svg>
    <AbsoluteFill style={{ background: "radial-gradient(1300px 1800px at 50% 45%, transparent 60%, rgba(0,0,0,0.16))" }} />
  </AbsoluteFill>
);

/** Outlined, oversized text behind everything (a chapter number, a chord name). */
export const Ghost = ({ children, c, size, style }: { children: ReactNode; c: string; size: number; style?: CSSProperties }) => (
  <div style={{ position: "absolute", fontFamily: sans, fontWeight: 900, fontSize: size, lineHeight: 0.8, letterSpacing: -size * 0.04, color: "transparent", WebkitTextStroke: `3px ${c}`, ...style }}>{children}</div>
);

/**
 * Words rolling past like a slot machine, blurred by their own speed, landing on the last word at `land` with a small
 * overshoot. Before `at` it shows the first word.
 */
export const SlotRoll = ({ id, words, f, at, land, size, color, hit, style }: { id: string; words: ReactNode[]; f: number; at: number; land: number; size: number; color: string; hit?: string; style?: CSSProperties }) => {
  const n = words.length - 1, line = size * 1.12;
  const p = (t: number) => {
    if (t >= land) return n + 0.16 * Math.sin((t - land) / 2.1) * Math.exp(-(t - land) / 5);
    const x = interpolate(t, [at, land], [0, 1], LINEAR);
    return n * (1 - (1 - x) ** 3);
  };
  const blur = Math.min(26, Math.abs(p(f) - p(f - 1)) * line * 0.22);
  return (
    <div style={{ position: "relative", height: line, overflow: "hidden", WebkitMaskImage: "linear-gradient(transparent, #000 18%, #000 82%, transparent)", ...style }}>
      <svg width={0} height={0} style={{ position: "absolute" }}><filter id={id} x="-10%" y="-50%" width="120%" height="200%"><feGaussianBlur stdDeviation={`0 ${blur}`} /></filter></svg>
      <div style={{ translate: `0px ${-p(f) * line}px`, filter: blur > 0.4 ? `url(#${id})` : undefined }}>
        {words.map((w, k) => (
          <div key={k} style={{ height: line, lineHeight: `${line}px`, fontFamily: sans, fontWeight: 900, fontSize: size, letterSpacing: -size * 0.035, textAlign: "center", whiteSpace: "nowrap",
            color: k === n && f >= land && hit ? hit : color }}>{w}</div>
        ))}
      </div>
    </div>
  );
};

/** A circle growing from (x, y) until it covers the frame. */
export const CircleWipe = ({ f, at, x, y, c, dur = 14 }: { f: number; at: number; x: number; y: number; c: string; dur?: number }) => {
  if (f < at) return null;
  const r = interpolate(f, [at, at + dur], [0, 2300], { ...OUT, easing: (t) => t * t * (3 - 2 * t) });
  return <div style={{ position: "absolute", left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: "50%", backgroundColor: c }} />;
};

/** A blueprint callout: a dot on the thing, a line drawing out to a mono label. */
export const Callout = ({ f, at, from, to, label, c, side = "right", size = 24 }: { f: number; at: number; from: [number, number]; to: [number, number]; label: ReactNode; c: string; side?: "left" | "right"; size?: number }) => {
  if (f < at) return null;
  const p = interpolate(f, [at, at + 10], [0, 1], OUT), [x1, y1] = from, [x2, y2] = to;
  return (
    <>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none", overflow: "visible" }}>
        <circle cx={x1} cy={y1} r={9 * Math.min(1, p * 2)} fill="none" stroke={c} strokeWidth={3} />
        <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={c} strokeWidth={2.5} />
      </svg>
      <div style={{ position: "absolute", top: y2 - size * 0.7, ...(side === "right" ? { left: x2 + 10 } : { right: 1080 - x2 + 10 }), opacity: interpolate(f, [at + 6, at + 12], [0, 1], LINEAR) }}>
        <Mono c={c} size={size}>{label}</Mono>
      </div>
    </>
  );
};

/**
 * A flat keyboard from `from` to `to` (white keys at both ends), `width` wide at (left, top). `lit` paints keys,
 * `labels` names them, `rings` are bursts above keys just struck as [key, age in frames].
 */
export const FlatPiano = ({ from, to, top, left = 80, width = 920, h, lit = {}, labels = {}, rings = [], white, black, edge, ink, ring }: {
  from: number; to: number; top: number; left?: number; width?: number; h: number; lit?: Record<number, string>; labels?: Record<number, ReactNode>; rings?: [number, number][];
  white: string; black: string; edge: string; ink: string; ring?: string;
}) => {
  const all = Array.from({ length: to - from + 1 }, (_, i) => from + i), whites = all.filter((m) => !isBlack(m));
  const ww = width / whites.length, bw = ww * 0.6, bh = h * 0.6;
  const x = (m: number) => (isBlack(m) ? whites.indexOf(m - 1) * ww + ww - bw / 2 : whites.indexOf(m) * ww);
  const mid = (m: number) => x(m) + (isBlack(m) ? bw : ww) / 2;
  const key = (m: number) => {
    const b = isBlack(m), c = lit[m], kh = b ? bh : h, kw = b ? bw : ww;
    return (
      <g key={m}>
        <rect x={x(m) + (b ? 0 : 2)} y={0} width={kw - (b ? 0 : 4)} height={kh} rx={b ? 6 : 10} fill={c ?? (b ? black : white)} stroke={edge} strokeWidth={3} />
        {labels[m] && <text x={mid(m)} y={kh - Math.min(b ? 20 : 28, h * 0.11)} textAnchor="middle" fontFamily={sans} fontWeight={900} fontSize={Math.min(44, kw * 0.46, h * 0.3)} fill={c ? ink : b ? white : ink}>{labels[m]}</text>}
      </g>
    );
  };
  return (
    <svg width={width} height={h} style={{ position: "absolute", left, top, overflow: "visible" }}>
      {whites.map(key)}
      {all.filter(isBlack).map(key)}
      {rings.map(([m, age], k) => <circle key={`r${k}`} cx={mid(m)} cy={-36} r={8 + age * 2.4} fill="none" stroke={ring ?? edge} strokeWidth={5} opacity={Math.max(0, 1 - age / 14)} />)}
    </svg>
  );
};
/** The x of a key's centre on a FlatPiano with the same range and width (add the piano's `left`). */
export const flatMid = (from: number, to: number, m: number, width = 920) => {
  const whites = Array.from({ length: to - from + 1 }, (_, i) => from + i).filter((k) => !isBlack(k)), ww = width / whites.length;
  return isBlack(m) ? whites.indexOf(m - 1) * ww + ww : whites.indexOf(m) * ww + ww / 2;
};

/**
 * The caption as a card whose words light up one by one while the voice speaks (`voice` frames), with a thin progress
 * bar underneath. *Starred* words take the `hit` colour once lit.
 */
export const KaraokeCaption = ({ text, f, len, voice, card, on, off, hit, bar, extra }: { text: string; f: number; len: number; voice: number; card: CSSProperties; on: string; off: string; hit: string; bar: string; extra?: CSSProperties }) => {
  const raw = text.split(" "), words = raw.map((w) => ({ w: w.split("*").join("") }));
  // a word is starred if it starts a *span* or sits inside one
  let inside = false;
  const starred = raw.map((w) => { const s = inside || w.startsWith("*"); if ((w.match(/\*/g) ?? []).length % 2) inside = !inside; return s; });
  const lit = interpolate(f, [2, Math.max(3, voice)], [0, words.length], LINEAR);
  const show = interpolate(f, [0, 5, len - 4, len], [0, 1, 1, 0], LINEAR);
  return (
    <div style={{ position: "absolute", left: 80, right: 80, top: 1370, height: 130, display: "flex", alignItems: "center", justifyContent: "center", opacity: show, translate: `0px ${(1 - show) * 16}px` }}>
      <div style={{ position: "relative", padding: "14px 28px 20px", fontFamily: sans, fontSize: 40, lineHeight: 1.28, fontWeight: 800, textAlign: "center", overflow: "hidden", ...card, ...extra }}>
        {words.map((w, k) => <span key={k} style={{ color: k < lit ? (starred[k] ? hit : on) : off }}>{w.w}{k < words.length - 1 ? " " : ""}</span>)}
        <div style={{ position: "absolute", left: 0, bottom: 0, height: 5, width: `${100 * Math.min(1, f / Math.max(1, len - 4))}%`, backgroundColor: bar }} />
      </div>
    </div>
  );
};

/** A profile card whose Follow button gets tapped at `at + 24` and turns into Following. */
export const FollowCard = ({ f, at, next, ink, paper, accent, top = 1196 }: { f: number; at: number; next: string; ink: string; paper: string; accent: string; top?: number }) => {
  if (f < at) return null;
  const s = pop(f, at, 13, 180), tap = at + 24, done = f >= tap + 2, press = 1 - 0.1 * Math.exp(-Math.abs(f - tap) / 2.5);
  const age = f - tap;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top, display: "flex", justifyContent: "center", scale: String(s), opacity: Math.min(1, s * 2) }}>
      <div style={{ display: "flex", alignItems: "center", gap: 22, padding: "14px 16px 14px 14px", borderRadius: 999, backgroundColor: paper, border: `3px solid ${ink}`, boxShadow: `6px 6px 0 ${ink}` }}>
        <div style={{ width: 76, height: 76, borderRadius: 99, backgroundColor: "#12110e", display: "flex", alignItems: "center", justifyContent: "center" }}><Mark height={46} /></div>
        <div style={{ display: "flex", flexDirection: "column", gap: 2, fontFamily: sans }}>
          <div style={{ fontSize: 36, fontWeight: 900, color: ink }}>@fret.key</div>
          <Mono c={ink} size={20} style={{ opacity: 0.7 }}>Next: {next}</Mono>
        </div>
        <div style={{ position: "relative", marginLeft: 12, padding: "16px 34px", borderRadius: 999, fontFamily: sans, fontSize: 34, fontWeight: 900, scale: String(press),
          backgroundColor: done ? paper : accent, color: done ? ink : paper, border: `3px solid ${done ? ink : accent}` }}>
          {done ? "Following ✓" : "Follow"}
          {age >= 0 && age < 18 && <div style={{ position: "absolute", left: "50%", top: "50%", width: 20 + age * 14, height: 20 + age * 14, translate: "-50% -50%", borderRadius: 999, border: `4px solid ${accent}`, opacity: 1 - age / 18 }} />}
        </div>
      </div>
    </div>
  );
};
