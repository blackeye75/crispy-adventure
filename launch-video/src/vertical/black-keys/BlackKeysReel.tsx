import { Audio } from "@remotion/media";
import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, interpolate, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import { LINEAR, Mark, sans } from "../../theme";
import { fade, Hit, timeline } from "../kit";
import A from "./arrangement.json";
import script from "./script.json";
import timing from "./timing.json";

// Pattern #1: black keys only. Pattern-series format (CLAUDE.md): show-off first, the pattern on piano and guitar,
// the twist (home note G♭ = happy, E♭ = sad), a comment challenge, and it always ends on "Here's why it works".
// Bright pop style. Grid: gutters 80, header 150–250, title 290–560, stage 600–1300, captions 1370–1500.

const P = { bg: "#FFD84D", bg2: "#FFE88A", navy: "#1B1F3B", coral: "#FF5E5B", red: "#E8413E", blue: "#2E6BFF", mint: "#22C99A", white: "#FFFFFF", cream: "#FFF6DB", muted: "#4A4E6E" };
const BEAT = 15; // 120 bpm at 30 fps
const NAMES: Record<number, string> = { 1: "D♭", 3: "E♭", 6: "G♭", 8: "A♭", 10: "B♭", 4: "E", 5: "F" };
const BLACK = [61, 63, 66, 68, 70, 73, 75, 78];
const GUITAR = [40, 45, 50, 55, 59, 64];

type Note = { b: number; m: number; d: number };
const SEGS = Object.fromEntries(Object.entries(A.segments).map(([k, names]) => {
  const notes: Note[] = [];
  let at = 0;
  for (const n of names) { const p = A.parts[n as keyof typeof A.parts]; p.notes.forEach(([b, m, d]) => notes.push({ b: at + b, m, d })); at += p.len; }
  return [k, { notes, len: at }];
}));
const segFrames = (s: string) => SEGS[s].len * BEAT + 12;
const SEG_OF: Record<string, string> = { hook: "flex", any: "any", happy: "happy", sad: "sad" };

const INTRO = segFrames("flex"); // the show-off plays first; the voice comes in after it
const tl = timeline(script, timing, { hook: INTRO + 4, level: 4, any: segFrames("any"), happy: segFrames("happy"), sad: segFrames("sad"), guitar: 4, challenge: 4, why: 36 });
export const BLACK_KEYS_FRAMES = tl.total;
const voiceAt = (id: string) => tl.start(id) + (id === "hook" ? INTRO : 0);
const segAt = (id: string) => (id === "hook" ? 4 : tl.start(id) + tl.voice(id) + 4);

const CHAPTERS: [string, string[]][] = [["Play", ["hook", "level", "keys", "any"]], ["Twist", ["happy", "sad"]], ["Guitar", ["guitar"]], ["Try it", ["challenge"]], ["Why", ["why"]]];
const card: CSSProperties = { backgroundColor: P.white, border: `4px solid ${P.navy}`, borderRadius: 28, boxShadow: `8px 8px 0 ${P.navy}` };
const hl = (t: ReactNode, bg = P.coral) => <span style={{ backgroundColor: bg, color: P.white, padding: "0 16px", borderRadius: 16, display: "inline-block", rotate: "-2deg", boxShadow: `5px 5px 0 ${P.navy}` }}>{t}</span>;

/** A word that springs in, tilted like a sticker. */
const Sticker = ({ f, at, children, bg = P.mint, tilt = -4, style }: { f: number; at: number; children: ReactNode; bg?: string; tilt?: number; style?: CSSProperties }) => {
  const s = spring({ frame: f - at, fps: 30, config: { damping: 9, stiffness: 160 } });
  return f < at ? null : <div style={{ ...card, backgroundColor: bg, color: bg === P.white ? P.navy : P.white, padding: "16px 40px", fontSize: 64, fontWeight: 800, letterSpacing: 1, rotate: `${tilt}deg`, scale: String(s), ...style }}>{children}</div>;
};

/** C4 to G5, flat pop keys. `lit` colours keys, `rings` are bursts above keys just struck, `marks` text above keys. */
const Keys = ({ lit = {}, rings = [], marks = {}, top = 720, height = 400 }: { lit?: Record<number, string>; rings?: [number, number][]; marks?: Record<number, ReactNode>; top?: number; height?: number }) => {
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

/** The segment playing: struck keys light and burst. `home` keys keep a colour throughout. */
const playing = (seg: string, beat: number, colour: string, home: number[] = [], homeColour = P.blue) => {
  const lit: Record<number, string> = Object.fromEntries(home.map((m) => [m, homeColour]));
  const rings: [number, number][] = [];
  SEGS[seg].notes.forEach(({ b, m, d }) => {
    const age = (beat - b) * BEAT;
    if (beat >= b && beat < b + Math.max(d, 0.5)) lit[m] = colour;
    if (age >= 0 && age < 14) rings.push([m, age]);
  });
  return { lit, rings };
};

/** Frets 11–14 on guitar: E♭ minor pentatonic, the same five notes as the black keys. Roots (E♭) in coral. */
const Neck = ({ show }: { show: number }) => {
  const from = 10, to = 14, W = 920, H = 400, X = 80, Y = 720, cell = W / (to - from), gap = H / 5;
  const dots = GUITAR.flatMap((open, s) => [11, 12, 13, 14].filter((fr) => [1, 3, 6, 8, 10].includes((open + fr) % 12)).map((fr) => ({ s, fr, m: open + fr })));
  return (
    <svg width={1080} height={600} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <rect x={X} y={Y - 24} width={W} height={H + 48} rx={20} fill={P.cream} stroke={P.navy} strokeWidth={4} style={{ filter: `drop-shadow(8px 8px 0 ${P.navy})` }} />
      {Array.from({ length: to - from + 1 }, (_, k) => <rect key={k} x={X + k * cell - 2} y={Y - 24} width={4} height={H + 48} fill={P.navy} opacity={0.5} />)}
      {[11, 12, 13, 14].map((fr) => <text key={fr} x={X + (fr - from - 0.5) * cell} y={Y + H + 88} textAnchor="middle" fontFamily={sans} fontSize={32} fontWeight={800} fill={P.navy}>{fr}</text>)}
      {GUITAR.map((_, s) => <rect key={s} x={X} y={Y + H - s * gap - 2} width={W} height={3 + (5 - s) * 0.6} fill={P.navy} />)}
      {dots.map(({ s, fr, m }, k) => {
        const x = X + (fr - from - 0.5) * cell, y = Y + H - s * gap, root = m % 12 === 3;
        return (
          <g key={k} opacity={k < show ? 1 : 0}>
            <circle cx={x} cy={y} r={34} fill={root ? P.coral : P.white} stroke={P.navy} strokeWidth={4} />
            <text x={x} y={y + 11} textAnchor="middle" fontFamily={sans} fontSize={28} fontWeight={800} fill={root ? P.white : P.navy}>{NAMES[m % 12]}</text>
          </g>
        );
      })}
    </svg>
  );
};

const TITLES: Record<string, ReactNode> = {
  hook: <>Only the {hl("black keys")}</>, keys: <>{hl("Five")} keys</>, any: <>Any {hl("order")}</>, happy: <>Home = {hl("G♭", P.mint)}</>,
  sad: <>Home = {hl("E♭", P.blue)}</>, guitar: <>On {hl("guitar")}</>, challenge: <>Your {hl("turn")}</>, why: <>Here’s {hl("why")}<br />it works</>,
};

/** Floating pop shapes behind everything, bobbing, a touch bigger on each beat. */
const Shapes = ({ frame, beat }: { frame: number; beat: number }) => (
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

/** Reel 21: Pattern #1, black keys only. 9:16, about a minute. */
export const BlackKeysReel = () => {
  const frame = useCurrentFrame();
  const { id, f, len } = tl.at(frame);
  const cue = (k: number) => tl.cue(id, k) + (id === "hook" ? INTRO : 0);
  const chapter = CHAPTERS.findIndex(([, ids]) => ids.includes(id));
  const seg = SEG_OF[id];
  const segF = seg ? frame - segAt(id) : -1;
  const beat = segF / BEAT;
  const live = seg && segF >= 0 && segF < SEGS[seg].len * BEAT;
  const pulse = live ? Math.exp(-((segF % BEAT) / BEAT) * 5) : 0;

  let stage: ReactNode = null;
  if (id === "hook" || id === "any") {
    const p = live ? playing(seg, beat, P.coral) : { lit: {}, rings: [] };
    stage = <><Keys {...p} /><div style={{ position: "absolute", left: 0, right: 0, top: 1170, display: "flex", justifyContent: "center" }}>{id === "hook" ? <Sticker f={f} at={cue(1)} bg={P.blue} tilt={3}>Every. Time.</Sticker> : <Sticker f={segF} at={2 * BEAT} bg={P.mint} tilt={-3}>No wrong notes</Sticker>}</div></>;
  } else if (id === "level") {
    stage = (
      <AbsoluteFill style={{ top: 600, height: 700, alignItems: "center", justifyContent: "center", gap: 40 }}>
        <Sticker f={f} at={0} bg={P.navy} tilt={-3} style={{ fontSize: 120, padding: "24px 64px" }}>Pattern #1</Sticker>
        <Sticker f={f} at={cue(0) + 10} bg={P.mint} tilt={2}>Difficulty: Easy</Sticker>
        <Sticker f={f} at={cue(1)} bg={P.white} tilt={-2} style={{ fontSize: 48 }}>Any keyboard · or a guitar</Sticker>
      </AbsoluteFill>
    );
  } else if (id === "keys") {
    const five = [61, 63, 66, 68, 70], shown = Math.min(5, Math.floor(f / 8));
    const up = f >= cue(1);
    stage = <><Keys lit={Object.fromEntries([...five.slice(0, shown), ...(up ? [73, 75, 78] : [])].map((m) => [m, five.includes(m) ? P.coral : P.blue]))} marks={Object.fromEntries(five.slice(0, shown).map((m, k) => [m, k + 1]))} /><div style={{ position: "absolute", left: 0, right: 0, top: 1170, display: "flex", justifyContent: "center" }}><Sticker f={f} at={cue(1)} bg={P.blue} tilt={3}>…and repeat</Sticker></div></>;
  } else if (id === "happy" || id === "sad") {
    const home = id === "happy" ? [66, 78] : [63, 75], hc = id === "happy" ? P.mint : P.blue;
    const p = live ? playing(seg, beat, P.coral, home, hc) : { lit: Object.fromEntries(home.map((m) => [m, hc])), rings: [] };
    const ended = segF >= (SEGS[seg].len - 1) * BEAT;
    stage = (
      <>
        <Keys {...p} marks={Object.fromEntries(home.map((m) => [m, "HOME"]))} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 1170, display: "flex", justifyContent: "center" }}>
          {ended && <Sticker f={segF} at={(SEGS[seg].len - 1) * BEAT} bg={hc} tilt={id === "happy" ? -4 : 4}>{id === "happy" ? "HAPPY" : "SAD"}</Sticker>}
        </div>
      </>
    );
  } else if (id === "guitar") {
    stage = <Neck show={Math.floor(interpolate(f, [4, 40], [0, 20], LINEAR))} />;
  } else if (id === "challenge") {
    stage = (
      <AbsoluteFill style={{ top: 600, height: 700, alignItems: "center", justifyContent: "center", gap: 32 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 32 }}>
          <Sticker f={f} at={4} bg={P.mint} tilt={-5} style={{ fontSize: 88 }}>HAPPY</Sticker>
          <div style={{ fontSize: 56, fontWeight: 800, color: P.navy }}>or</div>
          <Sticker f={f} at={12} bg={P.blue} tilt={5} style={{ fontSize: 88 }}>SAD</Sticker>
        </div>
        <div style={{ fontSize: 48, fontWeight: 800, color: P.navy, opacity: interpolate(f, [20, 30], [0, 1], LINEAR) }}>Comment below ↓</div>
      </AbsoluteFill>
    );
  } else if (id === "why") {
    const clash = f >= cue(1) && f < cue(2), safe = f >= cue(2);
    const lit: Record<number, string> = clash ? { 64: P.red, 65: P.red } : safe ? Object.fromEntries(BLACK.map((m) => [m, P.blue])) : {};
    const marks: Record<number, ReactNode> = safe ? Object.fromEntries(BLACK.map((m) => [m, "✓"])) : clash ? { 64: "✗", 65: "✗" } : {};
    stage = (
      <>
        <Keys lit={lit} marks={marks} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 1170, display: "flex", justifyContent: "center", gap: 24 }}>
          {clash && <Sticker f={f} at={cue(2) - 26} bg={P.red} tilt={-4}>Clash!</Sticker>}
          {f >= cue(3) && <Sticker f={f} at={cue(3)} bg={P.navy} tilt={2} style={{ fontSize: 44, display: "flex", alignItems: "center", gap: 20 }}><Mark height={56} />Follow @fret.key · Pattern #2</Sticker>}
          {safe && f < cue(3) && <Sticker f={f} at={cue(2)} bg={P.blue} tilt={3} style={{ fontSize: 48 }}>No neighbours</Sticker>}
        </div>
      </>
    );
  }

  const bed = (v: number) => {
    const line = tl.at(v).id, s = SEG_OF[line], start = s ? segAt(line) : Infinity;
    const duck = s ? interpolate(v, [start - 8, start, start + SEGS[s].len * BEAT + 8, start + SEGS[s].len * BEAT + 18], [1, 0, 0, 1], LINEAR) : 1;
    return 0.15 * duck * interpolate(v, [0, 10, tl.total - 30, tl.total], [0, 1, 1, 0], LINEAR);
  };

  return (
    <AbsoluteFill style={{ fontFamily: sans, color: P.navy, background: `linear-gradient(170deg, ${P.bg2} 0%, ${P.bg} 55%, #FFC83A 100%)` }}>
      <Shapes frame={frame} beat={pulse} />

      {/* header, y 150–250 */}
      <div style={{ position: "absolute", left: 80, right: 80, top: 150, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div style={{ padding: "8px 20px", borderRadius: 999, fontSize: 28, fontWeight: 800, color: P.white, backgroundColor: P.navy, letterSpacing: 1 }}>PATTERN #1</div>
          <div style={{ padding: "8px 20px", borderRadius: 999, fontSize: 28, fontWeight: 800, color: P.white, backgroundColor: P.mint, letterSpacing: 1 }}>EASY</div>
        </div>
        {id !== "why" && <div style={{ fontSize: 28, fontWeight: 800 }}>Why it works ↓ at the end</div>}
      </div>
      <div style={{ position: "absolute", left: 80, right: 80, top: 212, display: "flex", gap: 8 }}>
        {CHAPTERS.map(([name], k) => (
          <div key={name} style={{ flex: 1 }}>
            <div style={{ height: 8, borderRadius: 4, backgroundColor: k < chapter ? P.navy : "#1B1F3B33", overflow: "hidden" }}>
              {k === chapter && <div style={{ height: 8, width: `${100 * Math.min(1, (f + 1) / len)}%`, backgroundColor: P.navy }} />}
            </div>
            <div style={{ fontSize: 22, fontWeight: 800, marginTop: 8, opacity: k === chapter ? 1 : 0.5 }}>{name}</div>
          </div>
        ))}
      </div>

      {/* title, y 290–560 */}
      {TITLES[id] && (
        <div style={{ position: "absolute", left: 80, right: 80, top: 300, height: 260, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", fontSize: 104, fontWeight: 800, lineHeight: 1.15, letterSpacing: -2, opacity: fade(f, len, 6, 4), scale: String(interpolate(spring({ frame: f, fps: 30, config: { damping: 11 } }), [0, 1], [0.85, 1])) }}>
          <div>{TITLES[id]}</div>
        </div>
      )}

      <AbsoluteFill style={{ opacity: fade(f, len, 6, 4), scale: String(1 + 0.01 * pulse) }}>{stage}</AbsoluteFill>

      {/* captions, y 1370–1500 */}
      <div style={{ position: "absolute", left: 80, right: 80, top: 1376, display: "flex", justifyContent: "center", opacity: fade(f, len, 6, 4) }}>
        <div style={{ ...card, borderRadius: 24, boxShadow: `6px 6px 0 ${P.navy}`, padding: "16px 28px", fontSize: 42, lineHeight: 1.3, fontWeight: 700, textAlign: "center" }}>
          {script[tl.index(id)].show.split("*").map((p, i) => <span key={i} style={{ color: i % 2 ? P.red : P.navy }}>{p}</span>)}
        </div>
      </div>

      <Audio src={staticFile("vertical/black-keys/bed-main.wav")} loop volume={bed} />
      {script.map((line, i) => (
        <Sequence key={line.id} from={voiceAt(line.id)} durationInFrames={tl.voice(line.id) + 10} layout="none">
          <Audio src={staticFile(`vertical/black-keys/vo-${i + 1}.wav`)} volume={0.85} />
        </Sequence>
      ))}
      {Object.entries(SEG_OF).map(([line, s]) => (
        <Sequence key={s} from={segAt(line)} durationInFrames={segFrames(s) + 30} layout="none">
          <Audio src={staticFile(`vertical/black-keys/seg-${s}.wav`)} volume={0.9} />
        </Sequence>
      ))}
      {[61, 63, 66, 68, 70].map((m, k) => <Hit key={m} at={tl.start("keys") + k * 8} midis={[m]} volume={0.22} />)}
      <Hit at={tl.start("why") + tl.cue("why", 2) - 26} midis={[64, 65]} volume={0.45} />
      <Hit at={tl.start("why") + tl.cue("why", 3) + 50} midis={[61, 63, 66, 68, 70]} volume={0.5} />
    </AbsoluteFill>
  );
};

/** Grid cover, inside the 3:4 crop (y 240–1680). */
export const BlackKeysCover = () => (
  <AbsoluteFill style={{ fontFamily: sans, color: P.navy, background: `linear-gradient(170deg, ${P.bg2} 0%, ${P.bg} 55%, #FFC83A 100%)` }}>
    <Shapes frame={0} beat={0} />
    <div style={{ position: "absolute", left: 80, right: 80, top: 300, display: "flex", flexDirection: "column", alignItems: "center", gap: 32 }}>
      <div style={{ display: "flex", gap: 16 }}>
        <div style={{ padding: "12px 28px", borderRadius: 999, fontSize: 36, fontWeight: 800, color: P.white, backgroundColor: P.navy }}>PATTERN #1</div>
        <div style={{ padding: "12px 28px", borderRadius: 999, fontSize: 36, fontWeight: 800, color: P.white, backgroundColor: P.mint }}>EASY</div>
      </div>
      <div style={{ fontSize: 120, fontWeight: 800, lineHeight: 1.12, textAlign: "center", letterSpacing: -3 }}>Only the {hl("black keys")}</div>
    </div>
    <Keys top={880} lit={Object.fromEntries(BLACK.map((m) => [m, P.coral]))} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 1380, display: "flex", justifyContent: "center", alignItems: "center", gap: 24 }}>
      <Mark height={80} /><span style={{ fontSize: 48, fontWeight: 800 }}>Sounds good. Every time.</span>
    </div>
  </AbsoluteFill>
);
