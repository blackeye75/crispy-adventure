import { Audio } from "@remotion/media";
import type { CSSProperties, ReactNode } from "react";
import { Easing, interpolate, random, Sequence, staticFile } from "remotion";
import { sans } from "../theme";
import { isBlack } from "./aurora";
import { Mono, SlotRoll } from "./motion";
import { P } from "./pop";

// The pro layer for reels 39+ (December 2026): what a motion designer adds on top of the reel kits. A virtual camera
// with motion blur from its own speed, screen shake, impact flashes, slam and per-letter type, echo trails, RGB split,
// particle bursts, parallax shapes with depth of field, a 3D-tilted piano and neck, voice waves that move with the
// music's real loudness, shutter transitions, odometer numbers and short-form captions that pop word by word.

const CLAMP = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const EXPO_OUT = Easing.bezier(0.16, 1, 0.3, 1);
export const EXPO_IN = Easing.bezier(0.7, 0, 0.84, 0);
export const EXPO_IN_OUT = Easing.bezier(0.87, 0, 0.13, 1);
export const BACK_OUT = Easing.bezier(0.34, 1.56, 0.64, 1);
/** From `from` to `to` between frames a and b. */
export const tween = (f: number, a: number, b: number, from: number, to: number, easing = EXPO_OUT) => interpolate(f, [a, b], [from, to], { ...CLAMP, easing });
/** A value through keyframes [frame, value], eased in and out between each pair. */
export const track = (f: number, keys: [number, number][], easing = EXPO_IN_OUT) => {
  if (f <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (f <= keys[i][0]) return interpolate(f, [keys[i - 1][0], keys[i][0]], [keys[i - 1][1], keys[i][1]], { ...CLAMP, easing });
  return keys[keys.length - 1][1];
};
/** How hard each hit still rings at frame f (1 on the hit, fading over `decay` frames). */
export const ring = (f: number, hits: number[], decay = 4) => Math.max(0, ...hits.map((h) => (f >= h ? Math.exp(-(f - h) / decay) : 0)));

// ---- camera --------------------------------------------------------------------------------------------------------------
export type Cam = { x: number; y: number; s: number; r: number };
export const CAM0: Cam = { x: 540, y: 960, s: 1, r: 0 };
/** A decaying shake for every hit, as a camera offset. */
export const shake = (f: number, hits: number[], amp = 16): Cam => {
  let x = 0, y = 0, r = 0;
  hits.forEach((h) => {
    const t = f - h;
    if (t < 0 || t > 16) return;
    const d = Math.exp(-t / 3.2) * amp;
    x += Math.sin(t * 2.9 + h) * d; y += Math.cos(t * 3.7 + h) * d * 0.8; r += Math.sin(t * 2.3 + h) * d * 0.05;
  });
  return { x, y, s: 0, r };
};

/** Children blurred along x and y (px), for motion blur. */
export const Blur = ({ id, bx, by, children, style }: { id: string; bx: number; by: number; children: ReactNode; style?: CSSProperties }) => {
  const on = bx > 0.6 || by > 0.6;
  return (
    <div style={{ position: "absolute", inset: 0, filter: on ? `url(#${id})` : undefined, ...style }}>
      <svg width={0} height={0} style={{ position: "absolute" }}><filter id={id} x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation={`${on ? bx : 0} ${on ? by : 0}`} /></filter></svg>
      {children}
    </div>
  );
};

/** The world seen through a camera: (x, y) of the world sits at the centre of the frame. It blurs with its own speed. */
export const Camera = ({ id, cam, prev, children }: { id: string; cam: Cam; prev: Cam; children: ReactNode }) => {
  const zoom = Math.abs(cam.s - prev.s) * 70;
  const bx = Math.min(40, Math.abs(cam.x - prev.x) * cam.s * 0.5 + zoom), by = Math.min(40, Math.abs(cam.y - prev.y) * cam.s * 0.5 + zoom);
  return (
    <Blur id={id} bx={bx} by={by}>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transformOrigin: "0 0",
        transform: `translate(540px, 960px) rotate(${cam.r}deg) scale(${cam.s}) translate(${-cam.x}px, ${-cam.y}px)` }}>{children}</div>
    </Blur>
  );
};

// ---- impact ---------------------------------------------------------------------------------------------------------------
/** A white (or `c`) frame flash on each hit. */
export const Flash = ({ f, hits, c = "#fff", peak = 0.85 }: { f: number; hits: number[]; c?: string; peak?: number }) => {
  const o = ring(f, hits, 2.2) * peak;
  return o < 0.01 ? null : <div style={{ position: "absolute", inset: 0, backgroundColor: c, opacity: o, pointerEvents: "none" }} />;
};
/** A red/cyan split as a text shadow, strongest on the hit. */
export const rgb = (f: number, hits: number[], amount = 12) => {
  const d = ring(f, hits, 3) * amount;
  return d < 0.3 ? undefined : `${-d}px 0 rgba(255,40,110,0.85), ${d}px 0 rgba(0,210,255,0.85)`;
};

/** Type that slams in from big and blurred, overshoots and settles, with an RGB split. */
export const Slam = ({ f, at, children, from = 2.3, style }: { f: number; at: number; children: ReactNode; from?: number; style?: CSSProperties }) => {
  if (f < at) return null;
  const s = tween(f, at, at + 9, from, 1, BACK_OUT);
  return <div style={{ display: "inline-block", scale: String(s), opacity: tween(f, at, at + 3, 0, 1), filter: `blur(${tween(f, at, at + 6, 16, 0)}px)`, textShadow: rgb(f, [at]), ...style }}>{children}</div>;
};

/** Letters rising out of a mask one after another, with a little rotation. */
export const Chars = ({ text, f, at, stagger = 1.2, dur = 16, style, accent }: { text: string; f: number; at: number; stagger?: number; dur?: number; style?: CSSProperties; accent?: (word: string, k: number) => CSSProperties | undefined }) => {
  let n = 0;
  return (
    <span style={style}>
      {text.split(" ").map((word, k, words) => (
        <span key={k}>
        <span style={{ display: "inline-block", whiteSpace: "nowrap", ...accent?.(word, k) }}>
          {[...word].map((ch, i) => {
            const p = tween(f, at + n * stagger, at + n++ * stagger + dur, 0, 1);
            return (
              <span key={i} style={{ display: "inline-block", overflow: "hidden", verticalAlign: "bottom", paddingBottom: "0.14em", marginBottom: "-0.14em", paddingRight: "0.04em", marginRight: "-0.04em" }}>
                <span style={{ display: "inline-block", translate: `0px ${(1 - p) * 115}%`, rotate: `${(1 - p) * 10}deg` }}>{ch}</span>
              </span>
            );
          })}
        </span>
        {k < words.length - 1 ? " " : ""}
        </span>
      ))}
    </span>
  );
};

/** Outlined copies trailing behind a word, opening out from frame `at`. */
export const Echo = ({ f, at, children, n = 4, dx = 0, dy = 18, colors, style, keep }: { f: number; at: number; children: ReactNode; n?: number; dx?: number; dy?: number; colors: string[]; style?: CSSProperties; keep?: boolean }) => {
  const p = tween(f, at, at + 14, 0, 1) * (keep ? 1 : tween(f, at + 26, at + 40, 1, 0)); // the trail settles back into the word
  return (
    <div style={{ position: "relative", display: "inline-block", ...style }}>
      {Array.from({ length: n }, (_, i) => n - i).map((i) => (
        <div key={i} aria-hidden style={{ position: "absolute", inset: 0, color: "transparent", WebkitTextStroke: `3px ${colors[i % colors.length]}`, translate: `${dx * i * p}px ${dy * i * p}px`, opacity: (1 - i / (n + 1)) * p }}>{children}</div>
      ))}
      <div style={{ position: "relative" }}>{children}</div>
    </div>
  );
};

/** Confetti-like pop shapes bursting from (x, y). */
export const Burst = ({ f, at, x, y, colors, n = 26, power = 1 }: { f: number; at: number; x: number; y: number; colors: string[]; n?: number; power?: number }) => {
  const t = f - at;
  if (t < 0 || t > 40) return null;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none", overflow: "visible" }}>
      {Array.from({ length: n }, (_, i) => {
        const a = random(`ba${at}${i}`) * Math.PI * 2, v = (12 + random(`bv${at}${i}`) * 26) * power, go = 1 - Math.exp(-t / 7);
        const px = x + Math.cos(a) * v * 8 * go, py = y + Math.sin(a) * v * 8 * go + 0.18 * t * t, s = 10 + random(`bs${at}${i}`) * 16, c = colors[i % colors.length];
        const o = interpolate(t, [26, 40], [1, 0], CLAMP), rot = t * (8 + i) * (i % 2 ? 1 : -1), kind = i % 4;
        const common = { transform: `translate(${px}px, ${py}px) rotate(${rot}deg)`, opacity: o };
        if (kind === 0) return <circle key={i} cx={0} cy={0} r={s / 2} fill={c} style={common} />;
        if (kind === 1) return <rect key={i} x={-s / 2} y={-s / 4} width={s} height={s / 2} rx={3} fill={c} style={common} />;
        if (kind === 2) return <polygon key={i} points={`0,${-s / 1.6} ${s / 1.8},${s / 2.4} ${-s / 1.8},${s / 2.4}`} fill={c} style={common} />;
        return <circle key={i} cx={0} cy={0} r={s / 2.2} fill="none" stroke={c} strokeWidth={4} style={common} />;
      })}
    </svg>
  );
};

/** Pop shapes at different depths: near ones move more with the camera and go soft, like a real lens. */
export const Floaters = ({ frame, cam, colors, beat = 0, front = false }: { frame: number; cam: Cam; colors: string[]; beat?: number; front?: boolean }) => (
  <>
    {Array.from({ length: 12 }, (_, i) => {
      const z = 0.4 + random(`fz${i}`) * 1.4;
      if (front !== z > 1.35) return null;
      const x0 = random(`fx${i}`) * 1080, y0 = 560 + random(`fy${i}`) * 900, size = (28 + random(`fs${i}`) * 40) * z;
      const x = x0 - (cam.x - 540) * (z - 0.5) * 0.6 + Math.sin(frame / 40 + i) * 18, y = y0 - (cam.y - 960) * (z - 0.5) * 0.6 + Math.cos(frame / 50 + i) * 22;
      const blur = z > 1.35 ? (z - 1.35) * 14 : z < 0.6 ? 2 : 0, c = colors[i % colors.length], kind = i % 3;
      const st: CSSProperties = { position: "absolute", left: x - size / 2, top: y - size / 2, width: size, height: size, filter: blur ? `blur(${blur}px)` : undefined, opacity: z > 1.35 ? 0.55 : 0.8, scale: String(1 + beat * 0.12), rotate: `${frame * (i % 2 ? 0.6 : -0.5) + i * 30}deg` };
      if (kind === 0) return <div key={i} style={{ ...st, borderRadius: 999, border: `${size * 0.16}px solid ${c}` }} />;
      if (kind === 1) return <div key={i} style={{ ...st, borderRadius: size * 0.2, backgroundColor: c }} />;
      return <svg key={i} style={st} viewBox="0 0 80 80"><polyline points="4,56 20,24 36,56 52,24 68,56" fill="none" stroke={c} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" /></svg>;
    })}
  </>
);

/** Speed streaks across the frame, for fast runs. */
export const SpeedLines = ({ frame, amount, c, dir = -1 }: { frame: number; amount: number; c: string; dir?: number }) => (amount < 0.02 ? null : (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
    {Array.from({ length: 16 }, (_, i) => {
      const y = 600 + random(`sy${i}`) * 760, w = 160 + random(`sw${i}`) * 340, v = 40 + random(`sv${i}`) * 60;
      const x = (((random(`sx${i}`) * 1600 + dir * frame * v) % 1600) + 1600) % 1600 - 260;
      return <rect key={i} x={x} y={y} width={w} height={4 + (i % 3) * 2} rx={3} fill={c} opacity={amount * (0.25 + random(`so${i}`) * 0.4)} />;
    })}
  </svg>
));

/** Six bars that sweep down and cover the frame (fully at `at + 10`), then carry on out. */
export const Shutter = ({ f, at, colors }: { f: number; at: number; colors: string[] }) => {
  if (f < at || f > at + 26) return null;
  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none", display: "flex" }}>
      {Array.from({ length: 6 }, (_, i) => {
        const a = at + i * 1.4, y = f < at + 11 ? tween(f, a, a + 9, -100, 0, EXPO_OUT) : tween(f, at + 12 + i * 1.4, at + 21 + i * 1.4, 0, 105, EXPO_IN);
        return <div key={i} style={{ flex: 1, height: "100%", backgroundColor: colors[i % colors.length], translate: `0px ${y}%` }} />;
      })}
    </div>
  );
};

/** Coloured slices jumping sideways for a few frames: a glitch cut. */
export const Glitch = ({ f, at, dur = 8, colors }: { f: number; at: number; dur?: number; colors: string[] }) => {
  if (f < at || f > at + dur) return null;
  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none", mixBlendMode: "hard-light" }}>
      {Array.from({ length: 9 }, (_, i) => {
        const seed = `${at}-${Math.floor(f)}-${i}`;
        return <div key={i} style={{ position: "absolute", left: (random(`gx${seed}`) - 0.5) * 300, top: random(`gy${seed}`) * 1920, width: 1080 + 300, height: 10 + random(`gh${seed}`) * 70, backgroundColor: colors[i % colors.length], opacity: 0.85 }} />;
      })}
    </div>
  );
};

/** Waves for voices: one sine line each, as tall as the music is loud right now. */
export const Waves = ({ f, waves, top, height = 180, width = 920, left = 80, level }: { f: number; waves: { c: string; freq: number; phase: number; on: number }[]; top: number; height?: number; width?: number; left?: number; level: number }) => (
  <svg width={width} height={height} style={{ position: "absolute", left, top, overflow: "visible" }}>
    {waves.map((w, k) => {
      if (w.on < 0.01) return null;
      const amp = (height / 2 - 10) * (0.25 + 0.75 * level) * w.on;
      const d = Array.from({ length: 93 }, (_, i) => {
        const x = (i / 92) * width, win = Math.sin((Math.PI * x) / width) ** 1.6;
        return `${i ? "L" : "M"}${x.toFixed(1)},${(height / 2 + Math.sin((x / width) * Math.PI * 2 * w.freq + w.phase + f * 0.16) * amp * win).toFixed(1)}`;
      }).join(" ");
      return <path key={k} d={d} fill="none" stroke={w.c} strokeWidth={9} strokeLinecap="round" style={{ filter: `drop-shadow(0 0 10px ${w.c})` }} />;
    })}
  </svg>
);

/** A number whose digits roll like an odometer and land at `land`. */
export const Odometer = ({ value, f, at, land, size, color, hit }: { value: number; f: number; at: number; land: number; size: number; color: string; hit?: string }) => (
  <div style={{ display: "flex" }}>
    {[...String(value)].map((d, k) => (
      <SlotRoll key={k} id={`odo${k}${at}`} words={Array.from({ length: 10 * (k + 2) + Number(d) + 1 }, (_, i) => String(i % 10))} f={f} at={at} land={land + k * 4} size={size} color={color} hit={hit} style={{ width: size * 0.62 }} />
    ))}
  </div>
);

/** One sound effect from public/sfx at a frame. */
export const Fx = ({ at, name, volume = 0.4 }: { at: number; name: string; volume?: number }) => (
  <Sequence from={Math.max(0, Math.round(at))} durationInFrames={60} layout="none"><Audio src={staticFile(`sfx/${name}.wav`)} volume={volume} /></Sequence>
);

// ---- 3D instruments --------------------------------------------------------------------------------------------------------
export const keyboard = (from: number, to: number, width: number) => {
  const all = Array.from({ length: to - from + 1 }, (_, i) => from + i), whites = all.filter((m) => !isBlack(m));
  const ww = width / whites.length, bw = ww * 0.58;
  const x = (m: number) => (isBlack(m) ? whites.indexOf(m - 1) * ww + ww - bw / 2 : whites.indexOf(m) * ww);
  return { all, whites, ww, bw, x, w: (m: number) => (isBlack(m) ? bw : ww), mid: (m: number) => x(m) + (isBlack(m) ? bw : ww) / 2 };
};
export type Keys = ReturnType<typeof keyboard>;
/** A note falling onto its key: key, landing frame, length in frames, colour. */
export type Drop = { m: number; at: number; d: number; c: string };

/**
 * A chunky pop piano tilted back in 3D. Notes in `drops` fall through a `lane` above it and land on their keys;
 * `lit` colours keys outright, `glow` (0 to 1) leaves an after-glow. `overlay` draws in the piano's own coordinates
 * (keys from y 0 to h, the lane above at negative y). `sweep` runs a light across the keys from that frame.
 */
export const Piano3D = ({ from, to, width, h, lane = 0, speed = 8, f, lit = {}, glow = {}, glowC = P.coral, labels = {}, drops = [], tilt = 20, sweep, overlay, style }: {
  from: number; to: number; width: number; h: number; lane?: number; speed?: number; f: number; lit?: Record<number, string>; glow?: Record<number, number>; glowC?: string;
  labels?: Record<number, ReactNode>; drops?: Drop[]; tilt?: number; sweep?: number; overlay?: (k: Keys) => ReactNode; style?: CSSProperties;
}) => {
  const k = keyboard(from, to, width), bh = h * 0.6, down: Record<number, string> = { ...lit };
  drops.forEach((n) => { if (f >= n.at && f < n.at + Math.max(n.d, 5)) down[n.m] = n.c; });
  const id = `p${from}${to}${width}`;
  const key = (m: number) => {
    const b = isBlack(m), c = down[m], kh = b ? bh : h, x = k.x(m) + (b ? 0 : 3), w = k.w(m) - (b ? 0 : 6), press = c ? 5 : 0, g = glow[m] ?? 0;
    return (
      <g key={m} style={{ translate: `0px ${press}px` }}>
        {!b && <rect x={x} y={kh - 22} width={w} height={22 - press} rx={10} fill={c ? "rgba(0,0,0,0.25)" : "#C9CCE0"} />}
        <rect x={x} y={0} width={w} height={kh - (b ? 0 : 16)} rx={b ? 8 : 12} fill={c ?? (b ? P.navy : P.white)} stroke={P.navy} strokeWidth={b ? 3 : 0} />
        {b && !c && <rect x={x + 6} y={4} width={w - 12} height={kh - 26} rx={5} fill="#323866" />}
        {g > 0.02 && !c && <rect x={x} y={0} width={w} height={kh - (b ? 0 : 16)} rx={b ? 8 : 12} fill={glowC} opacity={g * 0.75} />}
        {labels[m] && <text x={k.mid(m)} y={kh - (b ? 22 : 44)} textAnchor="middle" fontFamily={sans} fontWeight={900} fontSize={Math.min(46, k.w(m) * 0.42)} fill={c || g > 0.4 ? P.white : b ? P.white : P.navy}>{labels[m]}</text>}
      </g>
    );
  };
  const sw = sweep === undefined ? -1 : f - sweep;
  return (
    <div style={{ position: "absolute", perspective: 1600, perspectiveOrigin: "50% 0%", ...style }}>
      <div style={{ transform: `rotateX(${tilt}deg)`, transformOrigin: "50% 100%" }}>
        <svg width={width} height={h + lane} viewBox={`0 ${-lane} ${width} ${h + lane}`} style={{ display: "block", overflow: "visible" }}>
          <defs>
            <clipPath id={`${id}lane`}><rect x={-60} y={-lane} width={width + 120} height={lane} /></clipPath>
            <clipPath id={`${id}keys`}><rect x={-14} y={-14} width={width + 28} height={h + 28} rx={26} /></clipPath>
            <linearGradient id={`${id}sw`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#fff" stopOpacity={0} /><stop offset="0.5" stopColor="#fff" stopOpacity={0.55} /><stop offset="1" stopColor="#fff" stopOpacity={0} /></linearGradient>
          </defs>
          <g clipPath={`url(#${id}lane)`}>
            {drops.map((n, i) => {
              const bottom = -(n.at - f) * speed, top = bottom - n.d * speed;
              if (bottom < -lane || top > 0) return null;
              const x = k.x(n.m) + (isBlack(n.m) ? 2 : 12), w = k.w(n.m) - (isBlack(n.m) ? 4 : 24);
              return <rect key={i} x={x} y={top} width={w} height={Math.max(10, n.d * speed - 8)} rx={Math.min(22, w / 2)} fill={n.c} stroke={P.navy} strokeWidth={4} />;
            })}
          </g>
          {drops.map((n, i) => {
            const t = f - n.at;
            return t < 0 || t > 14 ? null : <ellipse key={`r${i}`} cx={k.mid(n.m)} cy={-6} rx={14 + t * 4.5} ry={5 + t * 1.6} fill="none" stroke={n.c} strokeWidth={5} opacity={1 - t / 14} />;
          })}
          <rect x={-14} y={-14} width={width + 28} height={h + 28} rx={26} fill={P.navy} />
          {k.whites.map(key)}
          {k.all.filter(isBlack).map(key)}
          {sw >= 0 && sw < 30 && <rect clipPath={`url(#${id}keys)`} x={tween(sw, 0, 30, -400, width + 100, EXPO_IN_OUT)} y={-14} width={300} height={h + 28} fill={`url(#${id}sw)`} transform={`skewX(-20)`} />}
          {overlay?.(k)}
        </svg>
      </div>
    </div>
  );
};

/** A guitar neck (high e on top) tilted back in 3D, `fw` px per fret, frets 1 to `frets`. */
export type NeckDot = { s: number; fret: number; c: string; label?: ReactNode; o?: number };
export const neckX = (fret: number, fw: number) => 70 + (fret - 0.5) * fw;
export const Neck3D = ({ frets, fw, sy = 58, dots, tilt = 16, hiString, style, overlay, r = 24 }: { frets: number; fw: number; sy?: number; dots: NeckDot[]; tilt?: number; hiString?: number; style?: CSSProperties; overlay?: ReactNode; r?: number }) => {
  const W = 70 + frets * fw + 30, H = sy * 5 + 120, y0 = 60;
  return (
    <div style={{ position: "absolute", perspective: 1600, ...style }}>
      <div style={{ transform: `rotateX(${tilt}deg)`, transformOrigin: "50% 100%" }}>
        <svg width={W} height={H} style={{ display: "block", overflow: "visible" }}>
          <rect x={0} y={y0 - 34} width={W} height={sy * 5 + 68} rx={28} fill={P.navy} />
          <rect x={56} y={y0 - 34} width={14} height={sy * 5 + 68} fill="#E9E3CF" />
          {Array.from({ length: frets }, (_, i) => <rect key={i} x={70 + (i + 1) * fw - 3} y={y0 - 34} width={6} height={sy * 5 + 68} fill="#5A6190" />)}
          {[3, 5, 7, 9, 15, 17].filter((n) => n <= frets).map((n) => <circle key={n} cx={neckX(n, fw)} cy={y0 + sy * 2.5} r={13} fill="#3A4170" />)}
          {frets >= 12 && [1.5, 3.5].map((s) => <circle key={s} cx={neckX(12, fw)} cy={y0 + sy * s} r={13} fill="#3A4170" />)}
          {Array.from({ length: 6 }, (_, s) => <rect key={s} x={60} y={y0 + s * sy - (1.5 + s * 0.6)} width={W - 70} height={3 + s * 1.2} fill={s === hiString ? P.bg : "#E9ECF8"} opacity={hiString === undefined || s === hiString ? 1 : 0.55} />)}
          {Array.from({ length: frets }, (_, i) => i + 1).filter((n) => n % 2 === 1 || n === 12).map((n) => <text key={n} x={neckX(n, fw)} y={y0 + sy * 5 + 76} textAnchor="middle" fontFamily={sans} fontWeight={800} fontSize={26} fill={P.navy}>{n}</text>)}
          {overlay}
          {dots.map((d, i) => (
            <g key={i} opacity={d.o ?? 1}>
              <circle cx={neckX(d.fret, fw)} cy={y0 + d.s * sy} r={r} fill={d.c} stroke={P.white} strokeWidth={4} />
              {d.label && <text x={neckX(d.fret, fw)} y={y0 + d.s * sy + r * 0.375} textAnchor="middle" fontFamily={sans} fontWeight={900} fontSize={r} fill={P.white}>{d.label}</text>}
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
};

// ---- HUD ------------------------------------------------------------------------------------------------------------------
/** Header: series tag, difficulty, a live equaliser, the open loop and chapter progress. */
export const ProHeader = ({ tag, level, promise, chapters, chapter, f, len, fg, level01, chaptersIn = 1 }: { tag: string; level: string; promise: string; chapters: string[]; chapter: number; f: number; len: number; fg: string; level01: number; chaptersIn?: number }) => {
  const inv = fg === P.navy ? P.white : P.navy;
  return (
    <>
      <div style={{ position: "absolute", left: 80, right: 80, top: 150, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
          <div style={{ padding: "8px 20px", borderRadius: 999, fontSize: 28, fontWeight: 900, color: inv, backgroundColor: fg }}>{tag}</div>
          <div style={{ padding: "8px 20px", borderRadius: 999, fontSize: 28, fontWeight: 900, color: P.white, backgroundColor: P.mint, border: `3px solid ${P.navy}` }}>{level}</div>
        </div>
        <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
          <div style={{ display: "flex", gap: 4, alignItems: "flex-end", height: 26 }}>
            {[0.7, 1, 0.55, 0.85].map((k, i) => <div key={i} style={{ width: 6, borderRadius: 3, backgroundColor: fg, height: 6 + 20 * Math.min(1, level01 * k * (0.75 + 0.25 * Math.sin(f / 2 + i * 1.7))) }} />)}
          </div>
          <Mono c={fg} size={20}>{promise}</Mono>
        </div>
      </div>
      <div style={{ position: "absolute", left: 80, right: 80, top: 216, display: "flex", gap: 8, opacity: chaptersIn }}>
        {chapters.map((name, k) => (
          <div key={name} style={{ flex: 1 }}>
            <div style={{ height: 7, borderRadius: 4, backgroundColor: fg === P.navy ? "rgba(27,31,59,0.18)" : "rgba(255,255,255,0.24)", overflow: "hidden" }}>
              <div style={{ height: 7, width: `${k < chapter ? 100 : k === chapter ? 100 * Math.min(1, (f + 1) / len) : 0}%`, backgroundColor: fg }} />
            </div>
            <Mono c={fg} size={16} style={{ marginTop: 8, opacity: k === chapter ? 1 : 0.5 }}>{name}</Mono>
          </div>
        ))}
      </div>
    </>
  );
};

type Said = { say: string | string[]; hi?: string[] };
const norm = (w: string) => w.toLowerCase().replace(/[^a-z0-9']/g, "");
/** When each spoken word starts and ends (seconds), spread over its part of the line by length. */
export const wordsOf = (line: Said, t: { seconds: number; onsets: number[] }) => {
  const parts = Array.isArray(line.say) ? line.say : [line.say], hi = new Set((line.hi ?? []).map(norm));
  return parts.flatMap((p, i) => {
    const start = t.onsets[i] ?? 0, end = i + 1 < parts.length ? t.onsets[i + 1] - 0.22 : t.seconds;
    const ws = p.split(" ").filter(Boolean), total = ws.reduce((a, w) => a + w.length + 1, 0);
    let acc = 0;
    return ws.map((w, k) => { const a = start + ((end - start) * acc) / total; acc += w.length + 1; return { w, at: a, end: start + ((end - start) * acc) / total, hi: hi.has(norm(w)), last: k === ws.length - 1 }; });
  });
};

/**
 * Short-form captions: two or three words at a time, each popping in as it is spoken, the word being said on a
 * coral sticker. `lead` is the frame the voice starts at inside the scene.
 */
export const ProCaption = ({ line, timing, f, lead, len, stick = P.coral }: { line: Said; timing: { seconds: number; onsets: number[] }; f: number; lead: number; len: number; stick?: string }) => {
  const words = wordsOf(line, timing).map((w) => ({ ...w, f: lead + w.at * 30, fe: lead + w.end * 30 }));
  const chunks: (typeof words)[] = [[]];
  words.forEach((w) => { chunks[chunks.length - 1].push(w); if (chunks[chunks.length - 1].length === 3 || w.last || /[,.!?:]$/.test(w.w)) chunks.push([]); });
  const live = chunks.filter((c) => c.length && c[0].f - 2 <= f);
  const chunk = live[live.length - 1];
  if (!chunk) return null;
  const out = interpolate(f, [len - 5, len], [1, 0], CLAMP);
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: 1370, height: 130, display: "flex", alignItems: "center", justifyContent: "center", gap: 18, opacity: out }}>
      {chunk.map((w, i) => {
        const s = tween(f, w.f - 2, w.f + 5, 0.4, 1, BACK_OUT), now = f >= w.f - 1 && f <= w.fe + 3;
        return f < w.f - 2 ? null : (
          <span key={i} style={{ display: "inline-block", fontFamily: sans, fontSize: 66, fontWeight: 900, letterSpacing: -1.5, lineHeight: 1, scale: String(s), rotate: now ? "-3deg" : "0deg",
            padding: "8px 16px", borderRadius: 18, backgroundColor: now ? stick : "transparent", border: now ? `4px solid ${P.navy}` : "4px solid transparent", boxShadow: now ? `5px 6px 0 ${P.navy}` : undefined,
            color: w.hi && !now ? P.bg : P.white, WebkitTextStroke: now ? undefined : `12px ${P.navy}`, paintOrder: "stroke fill", textShadow: now ? undefined : `4px 6px 0 ${P.navy}` }}>
            {w.w.replace(/[,.!?:]$/, "")}
          </span>
        );
      })}
    </div>
  );
};
