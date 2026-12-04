import type { CSSProperties, ReactNode } from "react";
import { interpolate, spring } from "remotion";
import { sans } from "../theme";
import { fade } from "./kit";

// The bright pop style shared by the Pattern series and the one-shape reels: sunny yellow, coral, blue, navy, white
// sticker cards with solid offset shadows, chunky type. Grid per CLAUDE.md: header 150–250, title 290–560, captions 1370–1500.

export const P = { bg: "#FFD84D", bg2: "#FFE88A", navy: "#1B1F3B", coral: "#FF5E5B", red: "#E8413E", blue: "#2E6BFF", mint: "#22C99A", white: "#FFFFFF", cream: "#FFF6DB", muted: "#4A4E6E" };
export const NAMES = ["C", "D♭", "D", "E♭", "E", "F", "G♭", "G", "A♭", "A", "B♭", "B"];
export const card: CSSProperties = { backgroundColor: P.white, border: `4px solid ${P.navy}`, borderRadius: 28, boxShadow: `8px 8px 0 ${P.navy}` };
export const hl = (t: ReactNode, bg = P.coral) => <span style={{ backgroundColor: bg, color: P.white, padding: "0 16px", borderRadius: 16, display: "inline-block", rotate: "-2deg", boxShadow: `5px 5px 0 ${P.navy}` }}>{t}</span>;

/** A word that springs in, tilted like a sticker. */
export const Sticker = ({ f, at, children, bg = P.mint, tilt = -4, style }: { f: number; at: number; children: ReactNode; bg?: string; tilt?: number; style?: CSSProperties }) => {
  const s = spring({ frame: f - at, fps: 30, config: { damping: 9, stiffness: 160 } });
  return f < at ? null : <div style={{ ...card, backgroundColor: bg, color: bg === P.white ? P.navy : P.white, padding: "16px 40px", fontSize: 64, fontWeight: 800, letterSpacing: 1, rotate: `${tilt}deg`, scale: String(s), ...style }}>{children}</div>;
};

/** C4 to G5, flat pop keys. `lit` colours keys, `rings` are bursts above keys just struck, `marks` text above keys. */
export const Keys = ({ lit = {}, rings = [], marks = {}, top = 720, height = 400 }: { lit?: Record<number, string>; rings?: [number, number][]; marks?: Record<number, ReactNode>; top?: number; height?: number }) => {
  const whites = [60, 62, 64, 65, 67, 69, 71, 72, 74, 76, 77, 79], W = 920 / whites.length, BW = W * 0.62, BH = height * 0.62;
  const blacks = [61, 63, 66, 68, 70, 73, 75, 78];
  const cx = (m: number) => (blacks.includes(m) ? whites.indexOf(m - 1) * W + W : whites.indexOf(m) * W + W / 2);
  return (
    <svg width={920} height={height} style={{ position: "absolute", left: 80, top, overflow: "visible" }}>
      <rect x={-8} y={-8} width={936} height={height + 16} rx={22} fill={P.navy} />
      {whites.map((m) => (
        <g key={m}>
          <rect x={cx(m) - W / 2 + 3} y={0} width={W - 6} height={height} rx={10} fill={lit[m] ?? P.white} />
          {lit[m] && NAMES[m % 12] && <text x={cx(m)} y={height - 24} textAnchor="middle" fontFamily={sans} fontSize={30} fontWeight={800} fill={P.white}>{NAMES[m % 12]}</text>}
        </g>
      ))}
      {blacks.map((m) => (
        <g key={m}>
          <rect x={cx(m) - BW / 2} y={0} width={BW} height={BH} rx={8} fill={lit[m] ?? P.navy} stroke={P.navy} strokeWidth={3} />
          {lit[m] && <text x={cx(m)} y={BH - 18} textAnchor="middle" fontFamily={sans} fontSize={24} fontWeight={800} fill={P.white}>{NAMES[m % 12]}</text>}
        </g>
      ))}
      {rings.map(([m, age], k) => <circle key={k} cx={cx(m)} cy={-44} r={10 + age * 2.2} fill="none" stroke={P.coral} strokeWidth={6} opacity={Math.max(0, 1 - age / 14)} />)}
      {Object.entries(marks).map(([m, t]) => <text key={m} x={cx(+m)} y={-30} textAnchor="middle" fontFamily={sans} fontSize={36} fontWeight={800} fill={P.navy}>{t}</text>)}
    </svg>
  );
};

/** Floating pop shapes behind everything, bobbing, a touch bigger on each beat. */
export const Shapes = ({ frame, beat }: { frame: number; beat: number }) => (
  <>
    {[[40, 600, P.coral, "circle"], [1040, 640, P.blue, "plus"], [40, 1330, P.mint, "zig"], [1040, 1320, P.white, "circle"], [120, 1640, P.blue, "plus"], [960, 1660, P.coral, "zig"]].map(([x, y, c, kind], k) => {
      const dy = 14 * Math.sin(frame / 25 + k), s = 1 + 0.08 * beat;
      const style: CSSProperties = { position: "absolute", left: Number(x) - 40, top: Number(y) - 40 + dy, width: 80, height: 80, scale: String(s), rotate: `${(frame + k * 40) % 360 * (k % 2 ? 1 : -1) * 0.3}deg`, opacity: 0.85 };
      if (kind === "circle") return <div key={k} style={{ ...style, borderRadius: 999, border: `10px solid ${c}` }} />;
      if (kind === "plus") return <div key={k} style={style}><div style={{ position: "absolute", left: 30, top: 0, width: 20, height: 80, backgroundColor: String(c), borderRadius: 6 }} /><div style={{ position: "absolute", left: 0, top: 30, width: 80, height: 20, backgroundColor: String(c), borderRadius: 6 }} /></div>;
      return <svg key={k} style={style} viewBox="0 0 80 80"><polyline points="4,56 20,24 36,56 52,24 68,56" fill="none" stroke={String(c)} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" /></svg>;
    })}
  </>
);

/** Header (tag, difficulty, the promise, chapter progress), the scene title and the caption: the same on every pop reel. */
export const PopChrome = ({ tag, level, promise, chapters, chapter, f, len, title, caption }: { tag: string; level: string; promise: string | false; chapters: string[]; chapter: number; f: number; len: number; title?: ReactNode; caption: string }) => (
  <>
      {/* header, y 150–250 */}
      <div style={{ position: "absolute", left: 80, right: 80, top: 150, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div style={{ padding: "8px 20px", borderRadius: 999, fontSize: 28, fontWeight: 800, color: P.white, backgroundColor: P.navy, letterSpacing: 1 }}>{tag}</div>
          <div style={{ padding: "8px 20px", borderRadius: 999, fontSize: 28, fontWeight: 800, color: P.white, backgroundColor: P.mint, letterSpacing: 1 }}>{level}</div>
        </div>
        {promise && <div style={{ fontSize: 28, fontWeight: 800 }}>{promise}</div>}
      </div>
      <div style={{ position: "absolute", left: 80, right: 80, top: 212, display: "flex", gap: 8 }}>
        {chapters.map((name, k) => (
          <div key={name} style={{ flex: 1 }}>
            <div style={{ height: 8, borderRadius: 4, backgroundColor: k < chapter ? P.navy : "#1B1F3B33", overflow: "hidden" }}>
              {k === chapter && <div style={{ height: 8, width: `${100 * Math.min(1, (f + 1) / len)}%`, backgroundColor: P.navy }} />}
            </div>
            <div style={{ fontSize: 22, fontWeight: 800, marginTop: 8, opacity: k === chapter ? 1 : 0.5 }}>{name}</div>
          </div>
        ))}
      </div>

      {/* title, y 290–560 */}
      {title && (
        <div style={{ position: "absolute", left: 80, right: 80, top: 300, height: 260, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", fontSize: 104, fontWeight: 800, lineHeight: 1.15, letterSpacing: -2, opacity: fade(f, len, 6, 4), scale: String(interpolate(spring({ frame: f, fps: 30, config: { damping: 11 } }), [0, 1], [0.85, 1])) }}>
          <div>{title}</div>
        </div>
      )}

      {/* captions, y 1370–1500 */}
      <div style={{ position: "absolute", left: 80, right: 80, top: 1376, display: "flex", justifyContent: "center", opacity: fade(f, len, 6, 4) }}>
        <div style={{ ...card, borderRadius: 24, boxShadow: `6px 6px 0 ${P.navy}`, padding: "16px 28px", fontSize: 42, lineHeight: 1.3, fontWeight: 700, textAlign: "center" }}>
          {caption.split("*").map((p, i) => <span key={i} style={{ color: i % 2 ? P.red : P.navy }}>{p}</span>)}
        </div>
      </div>

  </>
);

/**
 * A pop chord box: six strings, four frets, inside a sticker card. `frets` runs from string 6 to string 1, "x" for not
 * played, 0 for open. `base` above 1 draws a barre across all six strings at that fret and labels it.
 */
export const PopChordBox = ({ name, frets, base = 1, on = true, style }: { name: string; frets: (number | "x")[]; base?: number; on?: boolean; style?: CSSProperties }) => {
  const S = 48, F = 44, X = 72, Y = 40;
  return (
    <div style={{ ...card, backgroundColor: on ? P.white : P.cream, padding: "16px 24px 8px", display: "flex", flexDirection: "column", alignItems: "center", opacity: on ? 1 : 0.55, ...style }}>
      <div style={{ fontSize: 48, fontWeight: 800, color: P.navy, lineHeight: 1.2 }}>{name}</div>
      <svg width={S * 5 + X * 2} height={F * 4 + Y + 16}>
        <rect x={X} y={Y - (base > 1 ? 2 : 8)} width={S * 5} height={base > 1 ? 4 : 10} fill={P.navy} />
        {base > 1 && <text x={X - 26} y={Y + F * 0.5 + 10} textAnchor="end" fontFamily={sans} fontSize={28} fontWeight={800} fill={P.navy}>{base}fr</text>}
        {Array.from({ length: 6 }, (_, s) => <rect key={s} x={X + s * S - 1.5} y={Y} width={3} height={F * 4} fill={P.navy} />)}
        {Array.from({ length: 4 }, (_, f) => <rect key={f} x={X} y={Y + (f + 1) * F - 1.5} width={S * 5} height={3} fill={P.navy} opacity={0.5} />)}
        {base > 1 && <rect x={X - 18} y={Y + F * 0.5 - 18} width={S * 5 + 36} height={36} rx={18} fill={P.coral} stroke={P.navy} strokeWidth={3} />}
        {frets.map((fr, s) => {
          const x = X + s * S;
          if (fr === "x") return <text key={s} x={x} y={Y - 14} textAnchor="middle" fontFamily={sans} fontSize={30} fontWeight={800} fill={P.navy}>×</text>;
          if (fr === 0) return <circle key={s} cx={x} cy={Y - 22} r={11} fill="none" stroke={P.navy} strokeWidth={4} />;
          if (base > 1 && fr === base) return null; // under the barre
          return <circle key={s} cx={x} cy={Y + (fr - base + 0.5) * F} r={20} fill={P.coral} stroke={P.navy} strokeWidth={3} />;
        })}
      </svg>
    </div>
  );
};
