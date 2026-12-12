import { Audio } from "@remotion/media";
import { loadFont } from "@remotion/fonts";
import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, interpolate, random, Sequence, spring, staticFile } from "remotion";
import { LINEAR, Mark, OUT, sans } from "../theme";

// The Aurora look for short reels (December 2026, after reels 29–33 lost viewers in the first 3 seconds): a night-blue
// stage under moving cyan, violet and pink light, glass cards, heavy Inter type, and a glowing piano whose notes fall
// onto the keys and burst into sparks. Same grid as every reel: gutters 80, header 150–250, title 290–560,
// stage 600–1300, captions 1370–1500.

void Promise.all([
  loadFont({ family: sans, url: staticFile("fonts/inter-latin-800-normal.woff2"), weight: "800" }),
  loadFont({ family: sans, url: staticFile("fonts/inter-latin-900-normal.woff2"), weight: "900" }),
]);

export const A = {
  bg: "#060818", text: "#f4f6ff", muted: "#a3acd6", cyan: "#38e8e1", violet: "#9b7bff", pink: "#ff5fa8",
  glass: "rgba(255,255,255,0.07)", edge: "rgba(255,255,255,0.16)", good: "#3ee08f",
};
export const LEVEL = { EASY: A.good, MEDIUM: "#ffb547", HARD: "#ff5468" } as const;
export const GRAD = `linear-gradient(95deg, ${A.cyan}, ${A.violet} 55%, ${A.pink})`;
export const NOTE = ["C", "C♯", "D", "E♭", "E", "F", "F♯", "G", "G♯", "A", "B♭", "B"];

/** Text painted with the aurora gradient. */
export const Grad = ({ children, style }: { children: ReactNode; style?: CSSProperties }) => (
  <span style={{ backgroundImage: GRAD, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", WebkitBoxDecorationBreak: "clone", ...style }}>{children}</span>
);
export const Hi = ({ children, c = A.cyan }: { children: ReactNode; c?: string }) => <span style={{ color: c, textShadow: `0 0 40px ${c}66` }}>{children}</span>;

/** A spring from frame `at` (0 before, settling at 1). */
export const pop = (f: number, at: number, damping = 12, stiffness = 170) => spring({ frame: f - at, fps: 30, config: { damping, stiffness } });
/** A quick zoom kick on each frame in `hits`, for a punch on the beat. */
export const punch = (f: number, hits: number[], amount = 0.035) => 1 + amount * Math.max(0, ...hits.map((h) => (f >= h ? Math.exp(-(f - h) / 5) : 0)));

/** The night stage: three drifting lights, faint stars, film grain and a vignette. `energy` (0 to 1) brightens the lights. */
export const Aurora = ({ frame, energy = 0 }: { frame: number; energy?: number }) => {
  const blob = (c: string, x: number, y: number, r: number, o: number) => (
    <AbsoluteFill style={{ background: `radial-gradient(${r}px ${r * 1.15}px at ${x}% ${y}%, ${c}, transparent 70%)`, opacity: o + energy * 0.25, mixBlendMode: "screen" }} />
  );
  return (
    <AbsoluteFill style={{ backgroundColor: A.bg, overflow: "hidden" }}>
      {blob("rgba(56,232,225,0.45)", 18 + Math.sin(frame / 70) * 14, 22 + Math.cos(frame / 95) * 8, 900, 0.55)}
      {blob("rgba(155,123,255,0.55)", 82 + Math.cos(frame / 80) * 12, 40 + Math.sin(frame / 60) * 10, 1000, 0.6)}
      {blob("rgba(255,95,168,0.45)", 40 + Math.sin(frame / 110) * 20, 88 + Math.cos(frame / 75) * 6, 950, 0.5)}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        {Array.from({ length: 46 }, (_, i) => (
          <circle key={i} cx={random(`x${i}`) * 1080} cy={((random(`y${i}`) * 1920 - frame * (0.3 + random(`s${i}`) * 0.6)) % 1920 + 1920) % 1920} r={1 + random(`r${i}`) * 2.2}
            fill="#fff" opacity={0.15 + 0.35 * (0.5 + 0.5 * Math.sin(frame / 9 + i))} />
        ))}
        <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={(frame % 6) + 1} /><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.5 0" /></filter>
        <rect width={1080} height={1920} filter="url(#grain)" opacity={0.07} />
      </svg>
      <AbsoluteFill style={{ background: "radial-gradient(1200px 1700px at 50% 45%, transparent 55%, rgba(0,0,0,0.6))" }} />
    </AbsoluteFill>
  );
};

/** A frosted-glass panel. */
export const Glass = ({ children, style, glow }: { children?: ReactNode; style?: CSSProperties; glow?: string }) => (
  <div style={{ background: "linear-gradient(160deg, rgba(255,255,255,0.12), rgba(255,255,255,0.03))", border: `2px solid ${glow ?? A.edge}`, borderRadius: 32,
    boxShadow: `0 30px 80px rgba(0,0,0,0.45)${glow ? `, 0 0 60px ${glow}55, inset 0 0 30px ${glow}22` : ""}`, backdropFilter: "blur(18px)", ...style }}>{children}</div>
);

/** Words that spring up one after another from frame `at`, sharpening out of a blur. `instant` shows them settled. */
export const Words = ({ words, f, at = 0, step = 4, instant }: { words: ReactNode[]; f: number; at?: number; step?: number; instant?: boolean }) => (
  <>
    {words.map((w, k) => {
      const s = instant ? 1 : pop(f, at + k * step, 13, 190);
      return (
        <span key={k} style={{ display: "inline-block", whiteSpace: "pre", opacity: Math.min(1, s * 1.5), translate: `0px ${(1 - s) * 60}px`, scale: String(0.85 + 0.15 * s), filter: `blur(${(1 - Math.min(1, s)) * 14}px)` }}>
          {w}{k < words.length - 1 ? " " : ""}
        </span>
      );
    })}
  </>
);

/** Header (series tag, difficulty, the open loop, chapter progress), title zone, caption. */
export const Chrome = ({ tag, level, promise, chapters, chapter, f, len, title, caption, instant }: {
  tag: string; level: keyof typeof LEVEL; promise?: ReactNode; chapters: string[]; chapter: number; f: number; len: number; title?: ReactNode; caption: string; instant?: boolean;
}) => (
  <>
    <div style={{ position: "absolute", left: 80, right: 80, top: 150, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
      <div style={{ display: "flex", gap: 16 }}>
        <div style={{ padding: "8px 22px", borderRadius: 999, fontSize: 28, fontWeight: 800, letterSpacing: 2, color: A.bg, backgroundImage: GRAD }}>{tag}</div>
        <div style={{ padding: "6px 20px", borderRadius: 999, fontSize: 28, fontWeight: 800, letterSpacing: 2, color: LEVEL[level], border: `2px solid ${LEVEL[level]}`, backgroundColor: "rgba(6,8,24,0.5)" }}>{level}</div>
      </div>
      {promise && <div style={{ fontSize: 28, fontWeight: 700, color: A.text, opacity: 0.9 }}>{promise}</div>}
    </div>
    <div style={{ position: "absolute", left: 80, right: 80, top: 214, display: "flex", gap: 8 }}>
      {chapters.map((name, k) => (
        <div key={name} style={{ flex: 1 }}>
          <div style={{ height: 6, borderRadius: 3, backgroundColor: "rgba(255,255,255,0.14)", overflow: "hidden" }}>
            <div style={{ height: 6, width: `${k < chapter ? 100 : k === chapter ? 100 * Math.min(1, (f + 1) / len) : 0}%`, backgroundImage: GRAD, boxShadow: `0 0 12px ${A.violet}` }} />
          </div>
          <div style={{ fontSize: 22, fontWeight: 700, marginTop: 8, color: k === chapter ? A.text : A.muted, opacity: k === chapter ? 1 : 0.7 }}>{name}</div>
        </div>
      ))}
    </div>
    {title && (
      <div style={{ position: "absolute", left: 80, right: 80, top: 290, height: 270, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center",
        fontSize: 100, fontWeight: 900, letterSpacing: -3, lineHeight: 1.02, opacity: instant ? 1 : interpolate(f, [len - 4, len], [1, 0], LINEAR) }}>
        <div>{title}</div>
      </div>
    )}
    <Caption text={caption} f={f} len={len} instant={instant} />
  </>
);

/** The spoken words for sound-off viewers; *starred* words light up. */
export const Caption = ({ text, f, len, instant }: { text: string; f: number; len: number; instant?: boolean }) => (
  <div style={{ position: "absolute", left: 80, right: 80, top: 1370, height: 130, display: "flex", alignItems: "center", justifyContent: "center",
    opacity: instant ? 1 : interpolate(f, [0, 5, len - 4, len], [0, 1, 1, 0], LINEAR) }}>
    <div style={{ textAlign: "center", fontSize: 46, lineHeight: 1.25, fontWeight: 700, color: A.text, textShadow: "0 4px 24px rgba(0,0,0,0.7)" }}>
      {text.split("*").map((part, i) => <span key={i} style={i % 2 ? { color: A.cyan } : undefined}>{part}</span>)}
    </div>
  </div>
);

/** A light band that sweeps across the frame when a scene starts, with a soft flash. */
export const Sweep = ({ f }: { f: number }) => (f < 0 || f > 12 ? null : (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <AbsoluteFill style={{ backgroundColor: "#fff", opacity: interpolate(f, [0, 2, 10], [0.18, 0.1, 0], LINEAR) }} />
    <div style={{ position: "absolute", top: -400, bottom: -400, width: 380, left: interpolate(f, [0, 12], [-500, 1300], OUT), rotate: "14deg",
      background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.22), transparent)" }} />
  </AbsoluteFill>
));

// ---- the piano ----------------------------------------------------------------------------------------------------------
export const isBlack = (m: number) => [1, 3, 6, 8, 10].includes(m % 12);
/** A note on the timeline of a scene: key, first frame, length in frames, colour. */
export type Fall = { m: number; at: number; d: number; c: string };
const W = 920; // keyboard width, inside the 80 px gutters

/** The x of a key's left edge and its width, for a keyboard from `from` to `to` (white keys). */
export const keyGeo = (from: number, to: number) => {
  const whites = Array.from({ length: to - from + 1 }, (_, i) => from + i).filter((m) => !isBlack(m));
  const ww = W / whites.length, bw = ww * 0.6;
  return { whites, ww, bw, x: (m: number) => (isBlack(m) ? whites.indexOf(m - 1) * ww + ww - bw / 2 : whites.indexOf(m) * ww), w: (m: number) => (isBlack(m) ? bw : ww), mid: (m: number) => (isBlack(m) ? whites.indexOf(m - 1) * ww + ww : whites.indexOf(m) * ww + ww / 2) };
};

/**
 * A glowing keyboard at `top` (height `h`). Notes in `falls` drop through the `lane` above it at `speed` px per frame,
 * land on their key at `at`, light it for `d` frames and burst into sparks. `lit` lights keys outright.
 */
export const NeonPiano = ({ from, to, f, falls = [], lit = {}, labels = {}, top = 1010, h = 290, lane = 390, speed = 10, dim = 0 }: {
  from: number; to: number; f: number; falls?: Fall[]; lit?: Record<number, string>; labels?: Record<number, ReactNode>; top?: number; h?: number; lane?: number; speed?: number; dim?: number;
}) => {
  const g = keyGeo(from, to), bh = h * 0.62;
  const down: Record<number, string> = { ...lit };
  falls.forEach((n) => { if (f >= n.at && f < n.at + Math.max(n.d, 6)) down[n.m] = n.c; });
  const keys = Array.from({ length: to - from + 1 }, (_, i) => from + i);
  const key = (m: number) => {
    const c = down[m], black = isBlack(m), x = g.x(m), w = g.w(m) - (black ? 0 : 6), kh = black ? bh : h;
    return (
      <g key={m} style={{ translate: `0px ${c ? 4 : 0}px` }}>
        <rect x={x + (black ? 0 : 3)} y={0} width={w} height={kh} rx={black ? 8 : 14} fill={c ? `url(#lit-${m})` : black ? "url(#black)" : "url(#white)"}
          stroke={black ? "#2a2f52" : "none"} strokeWidth={2} style={{ filter: c ? `drop-shadow(0 0 26px ${c})` : undefined }} />
        {c && <linearGradient id={`lit-${m}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" /><stop offset="0.35" stopColor={c} /><stop offset="1" stopColor={c} /></linearGradient>}
        {labels[m] && <text x={x + g.w(m) / 2} y={kh - (black ? 26 : 34)} textAnchor="middle" fontFamily={sans} fontWeight={800} fontSize={Math.min(46, g.w(m) * 0.5)} fill={c || !black ? A.bg : A.text}>{labels[m]}</text>}
      </g>
    );
  };
  return (
    <svg width={W} height={h + lane} viewBox={`0 ${-lane} ${W} ${h + lane}`} style={{ position: "absolute", left: 80, top: top - lane, overflow: "visible" }}>
      <defs>
        <linearGradient id="white" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#d8dcf0" /></linearGradient>
        <linearGradient id="black" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1b2045" /><stop offset="1" stopColor="#070914" /></linearGradient>
        <clipPath id="lane"><rect x={-40} y={-lane} width={W + 80} height={lane} /></clipPath>
      </defs>
      {/* falling notes */}
      <g clipPath="url(#lane)">
        {falls.map((n, k) => {
          const bottom = -(n.at - f) * speed, height = n.d * speed;
          if (bottom - height > 0 || bottom < -lane) return null;
          const x = g.x(n.m) + (isBlack(n.m) ? 0 : 8), w = g.w(n.m) - (isBlack(n.m) ? 0 : 16);
          return <rect key={k} x={x} y={bottom - height} width={w} height={Math.max(8, height - 6)} rx={Math.min(16, w / 3)} fill={n.c} opacity={0.92} style={{ filter: `drop-shadow(0 0 18px ${n.c})` }} />;
        })}
        {/* beams and sparks where a note lands */}
        {falls.map((n, k) => {
          const age = f - n.at;
          if (age < 0 || age > 26) return null;
          const cx = g.mid(n.m);
          return (
            <g key={`s${k}`}>
              <rect x={cx - g.w(n.m) / 2} y={-lane} width={g.w(n.m)} height={lane} fill={`url(#beam-${k})`} opacity={interpolate(age, [0, 2, 26], [0, 0.6, 0], LINEAR)} />
              <linearGradient id={`beam-${k}`} x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor={n.c} /><stop offset="1" stopColor={n.c} stopOpacity={0} /></linearGradient>
              {Array.from({ length: 12 }, (_, i) => {
                const a = -Math.PI / 2 + (random(`a${k}-${i}`) - 0.5) * 2.2, v = 9 + random(`v${k}-${i}`) * 13;
                return <circle key={i} cx={cx + Math.cos(a) * v * age} cy={Math.sin(a) * v * age + 0.35 * age * age} r={Math.max(0, 5 - age * 0.18)} fill={i % 3 ? n.c : "#fff"} opacity={interpolate(age, [0, 22], [1, 0], LINEAR)} />;
              })}
            </g>
          );
        })}
      </g>
      <linearGradient id="hitline" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor={A.cyan} /><stop offset="0.55" stopColor={A.violet} /><stop offset="1" stopColor={A.pink} /></linearGradient>
      <rect x={0} y={-5} width={W} height={5} rx={2} fill="url(#hitline)" style={{ filter: `drop-shadow(0 0 12px ${A.violet})` }} />
      <g opacity={1 - dim}>
        {keys.filter((m) => !isBlack(m)).map(key)}
        {keys.filter(isBlack).map(key)}
      </g>
    </svg>
  );
};

/** One sound effect from public/sfx at a frame. */
export const Sfx = ({ at, name, volume = 0.5 }: { at: number; name: "whoosh" | "riser" | "impact" | "pop" | "tick" | "ding"; volume?: number }) => (
  <Sequence from={Math.max(0, Math.round(at))} durationInFrames={50} layout="none"><Audio src={staticFile(`sfx/${name}.wav`)} volume={volume} /></Sequence>
);
/** One piano sample (public/notes, MIDI 40 to 79) at a frame. */
export const Key = ({ at, m, volume = 0.5, d = 48 }: { at: number; m: number; volume?: number; d?: number }) => (
  <Sequence from={Math.max(0, Math.round(at))} durationInFrames={d} layout="none"><Audio src={staticFile(`notes/${m}.wav`)} volume={volume} /></Sequence>
);

/** A burst of confetti from (x, y) at frame `at`. */
export const Confetti = ({ f, at, x = 540, y = 800, n = 40 }: { f: number; at: number; x?: number; y?: number; n?: number }) => {
  const age = f - at;
  if (age < 0 || age > 45) return null;
  const colours = [A.cyan, A.violet, A.pink, A.good, "#fff"];
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {Array.from({ length: n }, (_, i) => {
        const a = random(`ca${at}-${i}`) * Math.PI * 2, v = 14 + random(`cv${at}-${i}`) * 22, drag = 1 - Math.exp(-age / 9);
        const px = x + Math.cos(a) * v * 9 * drag, py = y + Math.sin(a) * v * 9 * drag + 0.25 * age * age * 0.4;
        return <rect key={i} x={px} y={py} width={14} height={8} rx={3} fill={colours[i % colours.length]} opacity={interpolate(age, [30, 45], [1, 0], LINEAR)}
          style={{ transformBox: "fill-box", transformOrigin: "center", rotate: `${age * (10 + i)}deg` }} />;
      })}
    </svg>
  );
};

/** The closing follow pill. */
export const Follow = ({ f, at, next }: { f: number; at: number; next: string }) => {
  const s = pop(f, at);
  return f < at ? null : (
    <div style={{ position: "absolute", left: 0, right: 0, top: 1196, display: "flex", justifyContent: "center", scale: String(s) }}>
      <Glass glow={A.violet} style={{ padding: "18px 40px", display: "flex", alignItems: "center", gap: 20, fontSize: 40, fontWeight: 800 }}><Mark height={52} />Follow @fret.key · {next}</Glass>
    </div>
  );
};

/** Cover, inside the 3:4 grid crop (y 240–1680): tag, title, keys, the promise. */
export const Cover = ({ tag, level, title, piano, lit, labels = {}, line }: {
  tag: string; level: keyof typeof LEVEL; title: ReactNode; piano: { from: number; to: number }; lit: Record<number, string>; labels?: Record<number, ReactNode>; line: ReactNode;
}) => (
  <AbsoluteFill style={{ color: A.text, fontFamily: sans }}>
    <Aurora frame={40} energy={0.4} />
    <div style={{ position: "absolute", left: 80, right: 80, top: 300, display: "flex", flexDirection: "column", alignItems: "center", gap: 36 }}>
      <div style={{ display: "flex", gap: 16 }}>
        <div style={{ padding: "12px 30px", borderRadius: 999, fontSize: 36, fontWeight: 800, letterSpacing: 3, color: A.bg, backgroundImage: GRAD }}>{tag}</div>
        <div style={{ padding: "10px 28px", borderRadius: 999, fontSize: 36, fontWeight: 800, letterSpacing: 3, color: LEVEL[level], border: `3px solid ${LEVEL[level]}` }}>{level}</div>
      </div>
      <div style={{ fontSize: 132, fontWeight: 900, letterSpacing: -4, lineHeight: 1, textAlign: "center" }}>{title}</div>
    </div>
    <NeonPiano {...piano} f={0} top={1130} lit={lit} labels={labels} lane={240} />
    <div style={{ position: "absolute", left: 80, right: 80, top: 1500, display: "flex", justifyContent: "center", alignItems: "center", gap: 24 }}>
      <Mark height={80} /><span style={{ fontSize: 46, fontWeight: 700, color: A.muted }}>{line}</span>
    </div>
  </AbsoluteFill>
);
