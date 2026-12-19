import { Audio } from "@remotion/media";
import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, Easing, interpolate, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import { LINEAR, OUT, sans } from "../../theme";
import { pop, Words } from "../aurora";
import { Callout, CircleWipe, FlatPiano, flatMid, FollowCard, Ghost, Ground, Mono } from "../motion";
import { Cards, E, EdCaption, EdHeader, KEY_WHITE, WhyGround } from "../editorial";
import { keyMid, RealKeys } from "../keys3d";
import { ARP, arpOf, ASK, CHORDS, CUE, FEELINGS2_FRAMES, FLASH, HOOK, HOOK_VOICE, LAND, NAMES, q, ROUND, WHY, WHY_VOICE } from "./Feelings2Reel";
import script from "./script.json";
import timing from "./timing.json";

// Reel 46 remake, "Same key. Five lights." (the director's method, REEL-VIRAL §7d): one C under a spotlight, and each
// chord changes how the light behaves: smoke (bluesy), a sunrise (hopeful), a flicker (suspense), slow dust (chill), a
// sweeping searchlight (spy). Same chords, voice and 120 bpm song as reel 46. Rendered at 60 fps; timing is in 30 fps
// units (t = frame / 2). The feeling words are the usual descriptions, not facts (OWNER REVIEW).

const sec = (i: number) => Math.ceil(timing[i].seconds * 30);
const ease = Easing.inOut(Easing.cubic);
const KEYS = { from: 60, to: 74, top: 820, height: 300, tilt: 24 };
const kx = (m: number) => 80 + keyMid(60, 74, m);
const noise = (t: number) => 0.5 + (Math.sin(t * 1.7) + Math.sin(t * 3.1 + 1) + Math.sin(t * 5.3 + 2)) / 6;
const ANGLES: [number, number][] = [[-6, 0], [6, 0], [0, 12], [-7, 4], [7, -3]]; // camera turn and extra tilt per round

/** The light of one feeling: a key-light cone onto the keys, plus what that feeling's light does. */
const Mood = ({ k, f, t }: { k: number; f: number; t: number }) => {
  const rise = ease(Math.min(1, Math.max(0, f / LAND)));
  const flick = k === 2 ? noise(t * 1.3) : 1;
  const a = [0.16, 0.1 + 0.16 * rise, 0.06 + 0.16 * flick, 0.13, 0.2][k];
  const w = [620, 520 + 260 * rise, 560, 900, 340][k];
  const angle = k === 4 ? 24 * Math.sin(f / 13) : 2 * Math.sin(t / 40);
  const cone: CSSProperties = { position: "absolute", left: 540 - w / 2, top: -40, width: w, height: 1220, transformOrigin: "50% 0%", rotate: `${angle}deg`,
    background: `linear-gradient(180deg, rgba(255,214,160,0) 0%, rgba(255,210,150,${a}) 70%, rgba(255,200,140,0) 100%)`, clipPath: "polygon(44% 0, 56% 0, 100% 100%, 0 100%)", filter: "blur(22px)" };
  const spotX = 540 + Math.tan((angle * Math.PI) / 180) * 960;
  const dust = Array.from({ length: 34 }, (_, i) => {
    const sp = [0.35, 1.1, 0.4, 0.25, 0.3][k] * (0.6 + (i % 4) * 0.2), side = k === 3 ? 0.5 : 0;
    const x = ((i * 157 + t * side * (1 + (i % 3))) % 1080 + 1080) % 1080 + 20 * Math.sin(t / 37 + i), y = ((((i * 263) % 1300) - t * sp) % 1300 + 1300) % 1300 + 380;
    const inLight = Math.max(0, 1 - Math.abs(x - spotX) / (w * 0.7));
    return <div key={i} style={{ position: "absolute", left: x, top: y, width: 2 + (i % 3) * 2, height: 2 + (i % 3) * 2, borderRadius: 4, backgroundColor: "#FFE6CC", opacity: (0.06 + 0.5 * inLight) * (k === 2 ? flick : 1) }} />;
  });
  return (
    <>
      {k === 1 && <AbsoluteFill style={{ background: `radial-gradient(1100px 700px at 50% 112%, rgba(255,160,70,${0.3 * rise}), transparent 70%)` }} />}
      <div style={cone} />
      <div style={{ position: "absolute", left: spotX - 460, top: 760, width: 920, height: 420, borderRadius: "50%", background: `radial-gradient(closest-side, rgba(255,205,150,${a * 1.2}), transparent)` }} />
      {k === 0 && Array.from({ length: 6 }, (_, i) => (
        <div key={i} style={{ position: "absolute", left: (((i * 230 + t * 0.7 * (1 + (i % 2))) % 1500) + 1500) % 1500 - 300, top: 560 + (i % 3) * 190 + 30 * Math.sin(t / 50 + i), width: 560, height: 300, borderRadius: "50%",
          background: "radial-gradient(closest-side, rgba(220,200,180,0.10), transparent)", filter: "blur(18px)" }} />
      ))}
      {dust}
      {k === 3 && [[180, 700, 90], [900, 620, 120], [820, 1220, 80]].map(([x, y, r], i) => (
        <div key={i} style={{ position: "absolute", left: x - r + 30 * Math.sin(t / 60 + i), top: y - r, width: r * 2, height: r * 2, borderRadius: r, background: "radial-gradient(circle, rgba(255,200,150,0.12), transparent 70%)", filter: "blur(6px)" }} />
      ))}
      <AbsoluteFill style={{ background: `radial-gradient(ellipse ${k === 2 ? 62 - 14 * rise : 78}% ${k === 2 ? 52 - 10 * rise : 66}% at 50% 56%, transparent 50%, rgba(0,0,0,${k === 4 ? 0.8 : 0.62}))` }} />
    </>
  );
};

/** The word lands letter by letter: each letter drops in on its own spring and wobbles after it lands. */
const Drop = ({ word, f, at, size }: { word: string; f: number; at: number; size: number }) => (
  <div style={{ fontSize: size, fontWeight: 900, letterSpacing: -6, lineHeight: 1, display: "flex" }}>
    {[...word, "."].map((ch, i) => {
      const s = f >= at + i * 2 ? spring({ frame: f - at - i * 2, fps: 30, config: { damping: 9, stiffness: 180 } }) : 0;
      return <span key={i} style={{ display: "inline-block", color: ch === "." ? E.accent : undefined, opacity: Math.min(1, s * 2), translate: `0px ${(1 - s) * -90}px`, rotate: `${(1 - s) * (i % 2 ? 8 : -8)}deg` }}>{ch}</span>;
    })}
  </div>
);

/** Reel 46 remake. 9:16, 60 fps, 35 s. */
export const Feelings2Film = () => {
  const t = useCurrentFrame() / 2;
  const why = t >= WHY;
  const r = why ? 5 : t < HOOK ? -1 : Math.floor((t - HOOK) / ROUND);
  const start = why ? WHY : r < 0 ? 0 : HOOK + r * ROUND, f = t - start;
  const len = why ? FEELINGS2_FRAMES - WHY : r < 0 ? HOOK : ROUND;
  const flash = r < 0 ? FLASH.filter((h) => f >= h).length - 1 : -1;
  const asking = r < 0 && f >= FLASH[4] + 10;
  const k = r >= 0 && r < 5 ? r : Math.max(0, flash);
  const ch = CHORDS[k];
  const landed = r >= 0 && r < 5 && f >= LAND;
  const sinceChord = r < 0 ? f - FLASH[Math.max(0, flash)] : f;

  // keys: the chord sinks on its beat with a little overshoot; the next chord lifts first (anticipation); arpeggio notes pulse
  const press: Record<number, number> = {}, lit: Record<number, string> = {};
  if (!why) {
    ch.tones.forEach((m) => { press[m] = 0.8 + 0.4 * Math.exp(-sinceChord / 4) * Math.cos(sinceChord * 0.9); lit[m] = E.accent; });
    if (r >= 0 && r < 4 && f > ROUND - 6) CHORDS[r + 1].tones.forEach((m) => { if (!ch.tones.includes(m)) press[m] = -0.35 * Math.sin(((f - (ROUND - 6)) / 6) * Math.PI); });
    if (r >= 0) ARP.forEach((a, j) => { const m = arpOf(ch.tones)[j], d = f - a; if (d >= 0 && d < 12) press[m] = (press[m] ?? 0) + 0.25 * Math.exp(-d / 3); });
  }
  const sparks: ReactNode[] = r >= 0 && r < 5 ? ARP.flatMap((a, j) => {
    const m = arpOf(ch.tones)[j], d = f - a;
    if (d < 0 || d > 50) return [];
    return [0, 1, 2, 3].map((n) => {
      const u = Easing.out(Easing.cubic)(Math.min(1, (d - n * 2) / 46));
      if (d - n * 2 < 0) return null;
      const x = kx(m) + Math.sin(u * 3 + n) * 30 * (n % 2 ? 1 : -1), y = KEYS.top + 40 - u * (300 + n * 40);
      return <div key={`${j}-${n}`} style={{ position: "absolute", left: x - 6, top: y - 6, width: 12 - n * 2, height: 12 - n * 2, borderRadius: 8, backgroundColor: "#FFD9B8", boxShadow: `0 0 18px 6px rgba(255,74,28,${0.5 * (1 - u)})`, opacity: 1 - u }} />;
    });
  }) : [];

  // camera: a new angle each round (eased in over the first 14 units), a slow push in once the word lands, sway always
  const ang = r >= 0 && r < 5 ? ANGLES[r] : [0, 0], prev = r > 0 && r < 5 ? ANGLES[r - 1] : [0, 0];
  const mix = r >= 0 && r < 5 ? ease(Math.min(1, f / 14)) : 1;
  const turn = prev[0] + (ang[0] - prev[0]) * mix + 0.8 * Math.sin(t / 27), tiltX = prev[1] + (ang[1] - prev[1]) * mix + 0.6 * Math.sin(t / 33);
  const zoom = r < 0 ? 1.1 - 0.06 * ease(Math.min(1, f / HOOK)) + 0.03 * Math.exp(-sinceChord / 5) : 1 + 0.06 * (landed ? ease(Math.min(1, (f - LAND) / 40)) : 0);
  const shake = k === 2 && !why ? { x: 2 * Math.sin(t * 2.3), y: 1.5 * Math.cos(t * 3.1) } : { x: 0, y: 0 };

  let title: ReactNode = null, stage: ReactNode = null;
  if (r < 0) {
    title = !asking ? (
      <>
        <Ghost c={E.paper} size={760} style={{ left: 0, right: 0, top: 170, textAlign: "center", opacity: 0.07 }}>{flash + 1}</Ghost>
        <div style={{ position: "absolute", left: 80, right: 80, top: 290, height: 270, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", fontSize: 104, fontWeight: 900, letterSpacing: -4, lineHeight: 1 }}>
          <div>5 new chords.<br />5 new <span style={{ color: E.accent }}>feelings.</span></div>
        </div>
      </>
    ) : (
      <div style={{ position: "absolute", left: 80, right: 80, top: 290, height: 270, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 24 }}>
        <Mono c={E.accent} dot={E.accent}>Comment before the answer</Mono>
        <div style={{ fontSize: 128, fontWeight: 900, letterSpacing: -5, lineHeight: 1 }}><Words f={f} at={FLASH[4] + 10} step={3} words={["Name", "all", <span key="5" style={{ color: E.accent }}>5</span>, "👇"]} /></div>
      </div>
    );
  } else if (!why) {
    const guess = Math.max(0, Math.sin((f / 8) * Math.PI));
    title = (
      <div style={{ position: "absolute", left: 80, right: 80, top: 290, height: 270, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16 }}>
        <Mono c={E.paper} dot={E.accent}>{`Chord 0${r + 1} / 05`}{landed && <span style={{ color: E.accent }}>{` · ${ch.name}`}</span>}</Mono>
        {!landed ? (
          <div style={{ display: "flex", alignItems: "center", gap: 24, height: 168, opacity: interpolate(f, [4, 10], [0, 1], LINEAR) }}>
            <div style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: E.accent, scale: String(0.7 + 0.5 * guess), boxShadow: `0 0 ${30 * guess}px rgba(255,74,28,0.8)` }} />
            <span style={{ fontSize: 64, fontWeight: 900, letterSpacing: -2, opacity: 0.85 }}>What do you feel?</span>
          </div>
        ) : <Drop word={ch.word} f={f} at={LAND} size={168} />}
        <div style={{ display: "flex", gap: 12, height: 52 }}>
          {landed && Object.values(ch.moved).map((label, i) => (
            <div key={label} style={{ padding: "8px 22px", borderRadius: 999, backgroundColor: E.accent, color: E.paper, fontSize: 30, fontWeight: 900, scale: String(pop(f, LAND + 14 + i * 5, 11, 240)) }}>{label}</div>
          ))}
        </div>
      </div>
    );
  } else {
    // why: the five chords stacked, the C column shared (as reel 46)
    const rows = CHORDS.map((c, n) => ({ ...c, at: CUE[1] - 30 + n * 5 }));
    const cx = 80 + 400 + flatMid(60, 74, 60, 520);
    stage = (
      <>
        {rows.map((c, n) => {
          const s = pop(f, c.at, 14, 200), p = q(CUE[2]) + n * 8, pulse = f >= p ? 1 + 0.08 * Math.exp(-(f - p) / 5) : 1;
          const litRow: Record<number, string> = {};
          c.tones.forEach((m) => (litRow[m] = c.moved[m] ? E.accent : "#FFCDBD"));
          return f < c.at ? null : (
            <div key={c.word} style={{ position: "absolute", left: 80, right: 80, top: 624 + n * 102, height: 88, opacity: Math.min(1, s * 1.5), translate: `${(1 - s) * -60}px 0px` }}>
              <div style={{ position: "absolute", left: 0, top: 4, display: "flex", alignItems: "baseline", gap: 16 }}>
                <Mono c={E.ink} size={22} style={{ opacity: 0.55 }}>{`0${n + 1}`}</Mono>
                <span style={{ fontSize: 50, fontWeight: 900, letterSpacing: -1.5, scale: String(pulse), display: "inline-block", transformOrigin: "left center" }}>{c.word}<span style={{ color: E.accent }}>.</span></span>
              </div>
              <Mono c={E.ink} size={18} style={{ position: "absolute", left: 4, top: 64, opacity: 0.55 }}>{c.name}</Mono>
              <FlatPiano from={60} to={74} top={0} left={400} width={520} h={88} lit={litRow} labels={Object.fromEntries(c.tones.map((m) => [m, NAMES[m]]))} white={KEY_WHITE} black={E.ink} edge={E.ink} ink={E.ink} />
            </div>
          );
        })}
        {f >= CUE[1] && (
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            <line x1={cx} y1={612} x2={cx} y2={interpolate(f, [CUE[1], CUE[1] + 14], [612, 1124], OUT)} stroke={E.accent} strokeWidth={4} strokeDasharray="10 8" />
          </svg>
        )}
        <Callout f={f} at={CUE[1] + 4} from={[cx, 612]} to={[cx + 40, 596]} label="Same C" c={E.accent} />
        <FollowCard f={f} at={CUE[2] + 66} next="Name the feeling #3" ink={E.ink} paper={KEY_WHITE} accent={E.accent} top={1160} />
      </>
    );
    title = (
      <div style={{ position: "absolute", left: 80, right: 80, top: 290, height: 270, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 20, opacity: interpolate(f, [10, 16], [0, 1], LINEAR) }}>
        <Mono c={E.accent} dot={E.accent}>Why it works</Mono>
        <div style={{ fontSize: 112, fontWeight: 900, letterSpacing: -4, lineHeight: 1, textAlign: "center" }}><Words f={f} at={12} step={3} words={["Here’s", <span key="w" style={{ color: E.accent }}>why.</span>]} /></div>
      </div>
    );
  }

  const cap = why ? { text: script[6].show, f, len, voice: sec(6) + WHY_VOICE } : r < 0 ? { text: script[0].show, f, len, voice: HOOK_VOICE + sec(0) }
    : f < LAND ? { text: `Chord ${r + 1}: *what do you feel?*`, f, len: LAND, voice: 30 } : { text: script[r + 1].show, f: f - LAND, len: ROUND - LAND, voice: 30 };
  const S = ({ x, name, volume }: { x: number; name: string; volume: number }) => <Sequence from={Math.max(0, Math.round(x * 2))} durationInFrames={120} layout="none"><Audio src={staticFile(`sfx/${name}.wav`)} volume={volume} /></Sequence>;
  const H = ({ x, midis, volume }: { x: number; midis: number[]; volume: number }) => <Sequence from={Math.round(x * 2)} durationInFrames={96} layout="none">{midis.map((m) => <Audio key={m} src={staticFile(`notes/${m}.wav`)} volume={volume / Math.sqrt(midis.length)} />)}</Sequence>;
  const V = ({ x, n }: { x: number; n: number }) => <Sequence from={Math.round(x * 2)} layout="none"><Audio src={staticFile(`vertical/feelings2/vo-${n}.wav`)} volume={0.95} /></Sequence>;

  return (
    <AbsoluteFill style={{ color: why ? E.ink : E.paper, fontFamily: sans, overflow: "hidden" }}>
      <Ground c={E.ink} frame={t} />
      {why ? <WhyGround f={f} frame={t} /> : <Mood k={k} f={r < 0 ? sinceChord : f} t={t} />}
      {title}
      {!why && (
        <div style={{ position: "absolute", inset: 0, perspective: 1600, perspectiveOrigin: "50% 60%" }}>
          <div style={{ position: "absolute", inset: 0, transformOrigin: "540px 960px", transform: `translate(${shake.x}px, ${shake.y}px) rotateY(${turn}deg) rotateX(${tiltX}deg) scale(${zoom})` }}>
            <RealKeys {...KEYS} lit={lit} labels={Object.fromEntries(Object.keys(lit).map((m) => [m, NAMES[+m]]))} press={press} />
            {sparks}
          </div>
        </div>
      )}
      {!why && (r >= 0 || asking) && <Cards items={CHORDS.map((c) => c.word)} r={r} landed={landed} f={f} popAt={r < 0 ? FLASH[4] + 14 : undefined} dark top={1196} />}
      {stage}
      {r === 4 && <CircleWipe f={f} at={ROUND - 12} x={540} y={450} c={E.accent} dur={12} />}

      <EdHeader tag="NAME THE FEELING #2" note={why ? "the answer ↓" : "comment yours 👇"} chapters={["Start", "1", "2", "3", "4", "5", "Why"]} chapter={why ? 6 : r + 1} progress={(f + 1) / len} dark={!why} />
      <EdCaption dark={!why} {...cap} />

      {/* sound: reel 46's 120 bpm song and voice, every cue on its exact frame at 60 fps */}
      <Audio src={staticFile("vertical/feelings2/seg-song.wav")} volume={(v) => (v / 2 < HOOK ? 0.62 : v / 2 >= WHY ? 0.4 : 0.55) * Math.min(1, (FEELINGS2_FRAMES * 2 - v) / 50)} />
      {FLASH.slice(1).map((h) => <S key={h} x={h - 1} name="whoosh" volume={0.12} />)}
      {CHORDS.map((c, n) => {
        const s = HOOK + n * ROUND;
        return [<S key={`w${n}`} x={s - 3} name="whoosh" volume={0.22} />, <S key={`i${n}`} x={s + LAND} name="impact" volume={0.26} />, <V key={`v${n}`} x={s + LAND + 1} n={n + 2} />];
      })}
      <V x={HOOK_VOICE} n={1} />
      <S x={ASK} name="pop" volume={0.3} />
      <S x={WHY - 30} name="riser" volume={0.16} />
      <V x={WHY + WHY_VOICE} n={7} />
      <H x={WHY + CUE[1] + 4} midis={[48, 60]} volume={0.35} />
      {CHORDS.map((c, n) => <H key={c.word} x={WHY + q(CUE[2]) + n * 8} midis={c.tones} volume={0.22} />)}
      <S x={WHY + CUE[2] + 66 + 24} name="pop" volume={0.3} />
    </AbsoluteFill>
  );
};
