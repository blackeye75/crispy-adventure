import { Audio } from "@remotion/media";
import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { FPS, LINEAR, Mark, sans, serif } from "../../theme";
import { fade, Hit, timeline, Voices } from "../kit";
import script from "./script.json";
import timing from "./timing.json";

// The 9:16 marketing reel: what music theory can do, the problem, Fretkey, every feature, the call to action.
// Its own palette (deep teal, tangerine, mint, cream), and original music whose drop lands on "Meet Fretkey".
const tl = timeline(script, timing, { hook: 6, can: 8, but: 17, reveal: 12, steps: 6, canvas: 6, tracks: 6, tools: 6, you: 6, cta: 60 });
export const PROMO2_FRAMES = tl.total;

const T = { bg: "#0a2729", bg2: "#0f3a3c", card: "#103538", line: "#1f5052", accent: "#ff8a3d", mint: "#7fe0c3", cream: "#f7efe2", muted: "#9dbab6" };
const DROP_FRAMES = Math.round(((12 * 4 * 60) / 112) * FPS); // the drop is 12 bars into promo-music.wav
const MUSIC_START = tl.start("reveal") - DROP_FRAMES; // negative: the music starts part-way in, already grooving
const BEAT_FRAMES = (60 / 112) * FPS;

const hl = (text: ReactNode) => <span style={{ color: T.accent }}>{text}</span>;

/** A word or block that springs into place at frame `at`. */
const Pop = ({ f, at, children, style, from = 40 }: { f: number; at: number; children: ReactNode; style?: CSSProperties; from?: number }) => {
  const { fps } = useVideoConfig();
  const s = spring({ frame: f - at, fps, config: { damping: 14, stiffness: 170 } });
  return <div style={{ opacity: interpolate(f, [at, at + 5], [0, 1], LINEAR), translate: `0px ${(1 - s) * from}px`, scale: String(0.85 + 0.15 * s), ...style }}>{children}</div>;
};

/** Deep teal with two slow colour fields and a soft pulse on every beat of the music. */
const Background = ({ frame, beat }: { frame: number; beat: number }) => (
  <AbsoluteFill style={{ background: `linear-gradient(170deg, ${T.bg2} 0%, ${T.bg} 55%, #071c1e 100%)` }}>
    <div style={{ position: "absolute", width: 1400, height: 1400, left: -500 + 140 * Math.sin(frame / 90), top: -300 + 100 * Math.cos(frame / 110), background: `radial-gradient(closest-side, ${T.accent}, transparent)`, opacity: 0.16 + 0.06 * beat }} />
    <div style={{ position: "absolute", width: 1400, height: 1400, left: 200 + 120 * Math.cos(frame / 80), top: 900 + 120 * Math.sin(frame / 95), background: `radial-gradient(closest-side, ${T.mint}, transparent)`, opacity: 0.12 + 0.04 * beat }} />
    <AbsoluteFill style={{ backgroundImage: `linear-gradient(${T.line}33 2px, transparent 2px), linear-gradient(90deg, ${T.line}33 2px, transparent 2px)`, backgroundSize: "90px 90px", backgroundPosition: `0px ${frame * 0.8}px`, maskImage: "radial-gradient(circle at 50% 40%, black 30%, transparent 75%)" }} />
  </AbsoluteFill>
);

/** A phone with a real screenshot of the app in it. */
const Phone = ({ src, x, y, w = 500, tilt = 0, style }: { src: string; x: number; y: number; w?: number; tilt?: number; style?: CSSProperties }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: w * 2 + 28, borderRadius: w * 0.13, padding: 14, backgroundColor: "#0b1213", border: `3px solid ${T.cream}55`, boxShadow: `0 40px 120px #00000088, 0 0 80px ${T.accent}22`, rotate: `${tilt}deg`, ...style }}>
    <Img src={staticFile(`shots/${src}.png`)} style={{ width: "100%", height: "100%", borderRadius: w * 0.1, objectFit: "cover", display: "block" }} />
  </div>
);

const Chip = ({ children, on = true, style }: { children: ReactNode; on?: boolean; style?: CSSProperties }) => (
  <div style={{ display: "inline-flex", alignItems: "center", gap: 14, padding: "16px 30px", borderRadius: 999, fontSize: 40, fontWeight: 600, color: on ? "#1a0e05" : T.cream, backgroundColor: on ? T.accent : `${T.card}cc`, border: `3px solid ${on ? T.accent : T.line}`, ...style }}>{children}</div>
);

/** One octave of piano, for the hook: C major, then the E drops to E♭. */
const Keys = ({ lit, labels }: { lit: number[]; labels: Record<number, string> }) => {
  const whites = [60, 62, 64, 65, 67, 69, 71, 72], blacks: [number, number][] = [[61, 0], [63, 1], [66, 3], [68, 4], [70, 5]];
  const W = 112, H = 380;
  return (
    <svg width={W * 8} height={H} style={{ position: "absolute", left: (1080 - W * 8) / 2, top: 820 }}>
      {whites.map((m, i) => (
        <g key={m}>
          <rect x={i * W + 3} y={0} width={W - 6} height={H} rx={14} fill={lit.includes(m) ? T.accent : T.cream} />
          {labels[m] && <text x={i * W + W / 2} y={H - 30} textAnchor="middle" fontFamily={sans} fontWeight={700} fontSize={44} fill="#1a0e05">{labels[m]}</text>}
        </g>
      ))}
      {blacks.map(([m, after]) => (
        <g key={m}>
          <rect x={(after + 1) * W - 34} y={0} width={68} height={H * 0.6} rx={8} fill={lit.includes(m) ? T.accent : "#10191a"} />
          {labels[m] && <text x={(after + 1) * W} y={H * 0.6 - 24} textAnchor="middle" fontFamily={sans} fontWeight={700} fontSize={34} fill="#1a0e05">{labels[m]}</text>}
        </g>
      ))}
    </svg>
  );
};

const CAN = ["Play songs by ear", "Write your own", "Solo over anything", "Learn songs faster", "Jam with anyone"];
const STEPS: [string, string][] = [["Understand", "b-understand"], ["Hear", "b-listen"], ["See", "b-learn"], ["Play", "b-practice"]];

/** Reel: the Fretkey marketing video. 9:16, about a minute. */
export const PromoReel = () => {
  const frame = useCurrentFrame();
  const { id, f, len } = tl.at(frame);
  const cue = (k: number) => tl.cue(id, k);
  const musicTime = frame - MUSIC_START;
  const beat = musicTime < 0 ? 0 : Math.exp(-((musicTime % BEAT_FRAMES) / BEAT_FRAMES) * 6);
  const out = fade(f, len, 1, 6);
  const step = timing[tl.index(id)].onsets.filter((_, k) => f >= cue(k)).length - 1; // which spoken part of the line is playing

  return (
    <AbsoluteFill style={{ fontFamily: sans, color: T.cream, backgroundColor: T.bg }}>
      <Background frame={frame} beat={beat} />
      <div style={{ position: "absolute", left: 0, top: 0, height: 10, width: (1080 * frame) / tl.total, backgroundColor: T.accent }} />

      <AbsoluteFill style={{ opacity: out, scale: String(1 + 0.012 * beat) }}>
        {id === "hook" && (
          <>
            <Pop f={f} at={0} style={{ position: "absolute", left: 70, right: 70, top: 300, fontFamily: serif, fontSize: 140, fontWeight: 600, lineHeight: 1.02 }}>
              {f < cue(1) ? <>One note can make a song {hl("cry.")}</> : <>What else can music theory {hl("do?")}</>}
            </Pop>
            <Keys lit={f >= 44 ? [60, 63, 67] : [60, 64, 67]} labels={f >= 44 ? { 60: "C", 63: "E♭", 67: "G" } : { 60: "C", 64: "E", 67: "G" }} />
            <Pop f={f} at={46} style={{ position: "absolute", left: 0, right: 0, top: 1240, textAlign: "center", fontSize: 50, fontWeight: 600, color: T.mint }}>{f >= 46 ? "Happy → sad. One key down." : ""}</Pop>
          </>
        )}

        {id === "can" && (
          <div style={{ position: "absolute", left: 70, right: 70, top: 300, display: "flex", flexDirection: "column", gap: 26 }}>
            <div style={{ fontSize: 40, fontWeight: 700, letterSpacing: 6, color: T.mint, textTransform: "uppercase" }}>Music theory lets you</div>
            {CAN.map((item, k) => {
              const now = Math.max(0, step), on = k === now, seen = k <= now;
              return (
                <Pop key={item} f={f} at={cue(k)} from={60} style={{ opacity: seen ? 1 : 0 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 30, padding: "30px 40px", borderRadius: 36, backgroundColor: on ? T.accent : `${T.card}dd`, color: on ? "#1a0e05" : T.cream, border: `3px solid ${on ? T.accent : T.line}`, scale: on ? String(1.02 + 0.02 * beat) : "1" }}>
                    <span style={{ fontFamily: serif, fontSize: 64, fontWeight: 600, width: 90, opacity: 0.8 }}>{String(k + 1).padStart(2, "0")}</span>
                    <span style={{ fontSize: 64, fontWeight: 700, letterSpacing: -1 }}>{item}</span>
                  </div>
                </Pop>
              );
            })}
          </div>
        )}

        {id === "but" && (
          <AbsoluteFill style={{ filter: "saturate(0.3)" }}>
            <Pop f={f} at={0} style={{ position: "absolute", left: 70, right: 70, top: 300, fontFamily: serif, fontSize: 120, fontWeight: 600, lineHeight: 1.05 }}>But most theory lives {hl("on paper.")}</Pop>
            <div style={{ position: "absolute", left: 190, top: 720, width: 700, height: 560, rotate: `${-6 + 2 * Math.sin(f / 20)}deg`, backgroundColor: "#e9e2d2", borderRadius: 18, boxShadow: "0 30px 80px #0008", padding: 50, opacity: interpolate(f, [4, 14], [0, 1], LINEAR) }}>
              {[0, 1, 2].map((s) => (
                <div key={s} style={{ marginBottom: 70 }}>{[0, 1, 2, 3, 4].map((l) => <div key={l} style={{ height: 3, backgroundColor: "#8f8a7c", marginBottom: 18 }} />)}</div>
              ))}
            </div>
            {f >= cue(1) && <Pop f={f} at={cue(1)} style={{ position: "absolute", left: 0, right: 0, top: 1300, textAlign: "center", fontSize: 56, fontWeight: 700, color: T.muted }}>…far from your instrument.</Pop>}
          </AbsoluteFill>
        )}

        {id === "reveal" && (
          <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 260 }}>
            <AbsoluteFill style={{ backgroundColor: T.accent, opacity: interpolate(f, [0, 8], [0.55, 0], LINEAR) }} />
            {[0, 1, 2].map((r) => <div key={r} style={{ position: "absolute", top: 760 - 260, width: 520, height: 520, borderRadius: 999, border: `6px solid ${T.accent}`, scale: String(interpolate(f, [r * 5, r * 5 + 30], [0.3, 2.4], LINEAR)), opacity: interpolate(f, [r * 5, r * 5 + 30], [0.8, 0], LINEAR) }} />)}
            <div style={{ scale: String(interpolate(f, [0, 10], [1.8, 1], { ...LINEAR, easing: (t) => 1 - (1 - t) ** 3 })), translate: `${f < 10 ? Math.sin(f * 3) * 10 : 0}px 0px` }}><Mark height={230} at={-20} /></div>
            <Pop f={f} at={6} style={{ fontFamily: serif, fontSize: 190, fontWeight: 600, letterSpacing: -5, marginTop: 30 }}>Fret{hl("key")}</Pop>
            <Pop f={f} at={cue(1)} style={{ fontSize: 56, fontWeight: 600, color: T.mint, marginTop: 10, textAlign: "center" }}>Music theory, on your guitar & piano</Pop>
          </AbsoluteFill>
        )}

        {id === "steps" && (
          <>
            <Pop f={f} at={0} style={{ position: "absolute", left: 70, right: 70, top: 290, fontFamily: serif, fontSize: 104, fontWeight: 600, lineHeight: 1.05 }}>{hl("5–8 min")} lessons</Pop>
            <div style={{ position: "absolute", left: 70, top: 440, display: "flex", flexWrap: "wrap", gap: 14, width: 940 }}>
              {STEPS.map(([name], k) => <Chip key={name} on={f >= cue(k + 1)} style={{ fontSize: 34, padding: "12px 24px" }}>{k + 1} · {name}</Chip>)}
            </div>
            <Phone src={STEPS[Math.max(0, Math.min(3, step - 1))][1]} x={350} y={560} w={380} tilt={-3 + 2 * Math.sin(f / 40)} />
          </>
        )}

        {id === "canvas" && (
          <>
            <Pop f={f} at={0} style={{ position: "absolute", left: 70, right: 70, top: 290, fontFamily: serif, fontSize: 110, fontWeight: 600, lineHeight: 1.02 }}>The {hl("Theory Canvas")}</Pop>
            <Pop f={f} at={6} style={{ position: "absolute", left: 40, top: 600, width: 1000, borderRadius: 34, padding: 14, backgroundColor: "#0b1213", border: `3px solid ${T.cream}55`, boxShadow: `0 40px 120px #000a, 0 0 90px ${T.accent}33`, rotate: "-2deg" }}>
              <Img src={staticFile("shots/canvas.png")} style={{ width: "100%", borderRadius: 24, display: "block" }} />
            </Pop>
            {f >= cue(1) && <div style={{ position: "absolute", left: 70, right: 70, top: 1275, display: "flex", gap: 16, justifyContent: "center" }}><Chip>Fretboard</Chip><Chip on={false}>+</Chip><Chip>Keyboard</Chip></div>}
          </>
        )}

        {id === "tracks" && (
          <>
            <div style={{ position: "absolute", left: 70, right: 70, top: 280, display: "flex", alignItems: "baseline", gap: 24 }}>
              <span style={{ fontFamily: serif, fontSize: 230, fontWeight: 600, color: T.accent, lineHeight: 1 }}>{Math.round(interpolate(f, [0, 34], [0, 300], { ...LINEAR, easing: (t) => 1 - (1 - t) ** 3 }))}+</span>
              <span style={{ fontSize: 64, fontWeight: 700 }}>lessons</span>
            </div>
            <Pop f={f} at={cue(1)} style={{ position: "absolute", left: 70, top: 540, fontSize: 52, color: T.mint, fontWeight: 600 }}>from your first note to jazz</Pop>
            <div style={{ position: "absolute", left: 70, right: 70, top: 640, display: "flex", flexWrap: "wrap", gap: 14 }}>
              {["Strumming", "Solos", "Fingerstyle", "Piano"].map((t, k) => <Pop key={t} f={f} at={cue(3) + k * 6}><Chip on={f >= cue(3) + k * 6}>{t}</Chip></Pop>)}
            </div>
            {f >= cue(2) && (
              <>
                <Phone src="strum" x={60} y={830} w={300} tilt={-8} style={{ opacity: interpolate(f, [cue(2), cue(2) + 8], [0, 1], LINEAR) }} />
                <Phone src="tab" x={390} y={790} w={300} style={{ opacity: interpolate(f, [cue(2) + 4, cue(2) + 12], [0, 1], LINEAR) }} />
                <Phone src="hands" x={720} y={830} w={300} tilt={8} style={{ opacity: interpolate(f, [cue(2) + 8, cue(2) + 16], [0, 1], LINEAR) }} />
              </>
            )}
          </>
        )}

        {id === "tools" && (
          <>
            <Phone src="home" x={560} y={420} w={430} tilt={4} style={{ opacity: interpolate(f, [cue(2), cue(2) + 8], [0, 1], LINEAR) }} />
            <div style={{ position: "absolute", left: 60, top: 320, width: 620, display: "flex", flexDirection: "column", gap: 24 }}>
              {[["Ear trainer", "Intervals, chords, scales"], ["Practice room", "Metronome · tempo trainer · backing tracks"], ["Daily review", "Brings ideas back before you forget"]].map(([title, detail], k) => (
                <Pop key={title} f={f} at={cue(k)} style={{ opacity: f >= cue(k) ? 1 : 0 }}>
                  <div style={{ padding: "28px 34px", borderRadius: 32, backgroundColor: f >= cue(k) && step === k ? T.accent : `${T.card}ee`, color: f >= cue(k) && step === k ? "#1a0e05" : T.cream, border: `3px solid ${step === k ? T.accent : T.line}` }}>
                    <div style={{ fontSize: 56, fontWeight: 700 }}>{title}</div>
                    <div style={{ fontSize: 34, opacity: 0.85, marginTop: 6 }}>{detail}</div>
                  </div>
                </Pop>
              ))}
            </div>
          </>
        )}

        {id === "you" && (
          <div style={{ position: "absolute", left: 70, right: 70, top: 380, display: "flex", flexDirection: "column", gap: 60 }}>
            {[["Left-handed?", 0, 1], ["Sa Re Ga\nor Do Re Mi?", 2, 3]].map(([q, a, b]) => (
              <Pop key={String(q)} f={f} at={cue(Number(a))}>
                <div style={{ fontFamily: serif, fontSize: 104, fontWeight: 600, lineHeight: 1.05, whiteSpace: "pre-line" }}>{q}</div>
                {f >= cue(Number(b)) && <Pop f={f} at={cue(Number(b))} style={{ marginTop: 20 }}><Chip>✓ Covered</Chip></Pop>}
              </Pop>
            ))}
          </div>
        )}

        {id === "cta" && (
          <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 280 }}>
            <Pop f={f} at={0}><Mark height={160} at={-20} /></Pop>
            <Pop f={f} at={4} style={{ fontFamily: serif, fontSize: 120, fontWeight: 600, marginTop: 32, textAlign: "center", lineHeight: 1.05, width: 920 }}>Stop memorising.<br />Start {hl("understanding.")}</Pop>
            <Pop f={f} at={cue(1)} style={{ marginTop: 64 }}>
              <div style={{ backgroundColor: T.accent, color: "#1a0e05", fontSize: 64, fontWeight: 700, padding: "26px 64px", borderRadius: 999, scale: String(1 + 0.04 * beat), boxShadow: `0 0 60px ${T.accent}66` }}>Follow @fret.key</div>
            </Pop>
            <Pop f={f} at={cue(2)} style={{ marginTop: 32, fontSize: 46, color: T.mint, fontWeight: 600 }}>Be one of the first to play</Pop>
          </AbsoluteFill>
        )}
      </AbsoluteFill>

      {/* captions: every spoken line, large and on a backing so they read over any scene */}
      <div style={{ position: "absolute", left: 60, right: 60, top: 1380, display: "flex", justifyContent: "center", opacity: fade(f, len, 4, 4) }}>
        <div style={{ backgroundColor: "#06191bcc", borderRadius: 26, padding: "18px 28px", fontSize: 46, lineHeight: 1.3, fontWeight: 600, textAlign: "center" }}>
          {script[tl.index(id)].show.split("*").map((part, i) => <span key={i} style={{ color: i % 2 ? T.accent : T.cream }}>{part}</span>)}
        </div>
      </div>

      <Audio src={staticFile("promo-music.wav")} trimBefore={-MUSIC_START} volume={(v) => {
        // under the voice the music sits back; it comes forward on the drop and at the end
        const drop = interpolate(v, [tl.start("reveal"), tl.start("reveal") + 4, tl.start("reveal") + 30], [0.26, 0.5, 0.26], LINEAR);
        const end = interpolate(v, [tl.total - 90, tl.total - 40, tl.total], [0.26, 0.42, 0], LINEAR);
        return Math.max(drop, v > tl.total - 90 ? end : 0.26) * interpolate(v, [0, 12], [0, 1], LINEAR);
      }} />
      <Voices tl={tl} dir="vertical/promo2" />
      <Hit at={2} midis={[48, 60, 64, 67]} volume={0.38} />
      <Hit at={44} midis={[48, 60, 63, 67]} volume={0.4} />
    </AbsoluteFill>
  );
};

/** Cover for the profile grid: everything sits inside the 3:4 crop (y 240–1680). */
export const Promo2Cover = () => (
  <AbsoluteFill style={{ fontFamily: sans, color: T.cream }}>
    <Background frame={0} beat={0} />
    <div style={{ position: "absolute", left: 80, right: 80, top: 330, fontSize: 44, fontWeight: 700, letterSpacing: 6, color: T.mint, textTransform: "uppercase" }}>Music theory can…</div>
    <div style={{ position: "absolute", left: 80, right: 80, top: 410, fontFamily: serif, fontSize: 132, fontWeight: 600, lineHeight: 1.02 }}>make a song {hl("cry.")}</div>
    <Keys lit={[60, 63, 67]} labels={{ 60: "C", 63: "E♭", 67: "G" }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 1300, display: "flex", alignItems: "center", justifyContent: "center", gap: 28 }}>
      <Mark height={130} />
      <span style={{ fontFamily: serif, fontSize: 120, fontWeight: 600, letterSpacing: -3 }}>Fret{hl("key")}</span>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1470, textAlign: "center", fontSize: 46, fontWeight: 600, color: T.muted }}>One note. And so much more ↓</div>
  </AbsoluteFill>
);
