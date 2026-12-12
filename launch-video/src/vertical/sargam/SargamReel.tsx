import { Audio } from "@remotion/media";
import type { ReactNode } from "react";
import { AbsoluteFill, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { LINEAR, OUT, sans } from "../../theme";
import { timeline } from "../kit";
import { A, Aurora, Chrome, Cover, Follow, Hi, Key, NeonPiano, pop, Sfx, Sweep, type Fall } from "../aurora";
import script from "./script.json";
import timing from "./timing.json";

// Sa Re Ga = Do Re Mi = C D E: one major scale in three naming systems, for the Indian audience. Sargam (shuddha
// swaras, Bilawal thaat) and solfège are movable: they name the steps of the scale. Letters name the keys. The twist
// proves it: start on D and Sa and Do still name steps 1, 2, 3…, while the letters become D E F♯ G A B C♯ D.
// The voice spells the syllables phonetically ("Saa", "Ray", "Dah") so the English model says them close to how
// they are sung; the screen shows the usual spelling.

const tl = timeline(script, timing, { hook: 10, sargam: 6, solfege: 6, letters: 8, twist: 84, move: 10, why: 46 });
export const SARGAM_FRAMES = tl.total;
const C_MAJOR = [60, 62, 64, 65, 67, 69, 71, 72];
const D_MAJOR = [62, 64, 66, 67, 69, 71, 73, 74];
const ROWS = [
  { id: "sargam", names: ["Sa", "Re", "Ga", "Ma", "Pa", "Dha", "Ni", "Sa"], c: A.cyan },
  { id: "solfege", names: ["Do", "Re", "Mi", "Fa", "Sol", "La", "Ti", "Do"], c: A.violet },
  { id: "letters", names: ["C", "D", "E", "F", "G", "A", "B", "C"], c: A.pink },
];
const D_LETTERS = ["D", "E", "F♯", "G", "A", "B", "C♯", "D"];
const PIANO = { from: 60, to: 76 }; // C4 to E5
const CHAPTERS: [string, string[]][] = [["Hear", ["hook"]], ["Sa Re Ga", ["sargam"]], ["Do Re Mi", ["solfege"]], ["C D E", ["letters"]], ["Twist", ["twist", "move"]], ["Why", ["why"]]];

// Every note, by frame from the start of the reel: [frame, scale step 0–7, midi]
const HOOK_RUN = [0, 1, 2, 3, 4, 5, 6, 7, 6, 5, 4, 3, 2, 1, 0].map((s, k): [number, number, number] => [k * 6, s, C_MAJOR[s]]);
const PASS = (id: string) => C_MAJOR.map((m, s): [number, number, number] => [tl.start(id) + tl.cue(id, s), s, m]);
const TWIST_AT = tl.start("twist") + tl.voice("twist") + 6;
const TWIST_RUN = D_MAJOR.map((m, s): [number, number, number] => [TWIST_AT + s * 9, s, m]);
const NOTES = [...HOOK_RUN, ...PASS("sargam"), ...PASS("solfege"), ...PASS("letters"), ...TWIST_RUN];
const colourAt = (at: number) => (at < tl.start("sargam") ? A.cyan : at < tl.start("solfege") ? ROWS[0].c : at < tl.start("letters") ? ROWS[1].c : ROWS[2].c);
const FALLS: Fall[] = NOTES.map(([at, , m]) => ({ m, at, d: 8, c: colourAt(at) }));

const TITLES: Record<string, ReactNode> = {
  hook: <span style={{ fontSize: 82, letterSpacing: -1, wordSpacing: 8 }}><Hi>Sa Re Ga</Hi> = <Hi c={A.violet}>Do Re Mi</Hi><br />= <Hi c={A.pink}>C D E</Hi></span>,
  sargam: <>The <Hi>Indian</Hi> names</>, solfege: <>The <Hi c={A.violet}>Do Re Mi</Hi> names</>, letters: <>The <Hi c={A.pink}>letter</Hi> names</>,
  twist: <>Now start<br />on <Hi c={A.pink}>D</Hi></>, move: <>What <Hi>moved</Hi>?</>, why: <>Here’s <Hi c={A.violet}>why</Hi><br />it works</>,
};

/** Reel 36: Sa Re Ga = Do Re Mi = C D E. 9:16, about 35 s. */
export const SargamReel = () => {
  const frame = useCurrentFrame();
  const { id, f, len } = tl.at(frame);
  const cue = (k: number) => tl.cue(id, k);
  const chapter = CHAPTERS.findIndex(([, ids]) => ids.includes(id));
  const sounding = [...NOTES].reverse().find(([at]) => frame >= at && frame < at + 12);
  const step = sounding?.[1] ?? -1;
  const twisted = frame >= TWIST_AT;
  const passRow = ROWS.findIndex((r) => r.id === id);

  // the table: step numbers, then a row of names per system, one column per step
  const COL = 920 / 8;
  const table = (
    <div style={{ position: "absolute", left: 80, top: 600, width: 920 }}>
      <div style={{ display: "flex", height: 50, opacity: id === "why" ? interpolate(f, [cue(1), cue(1) + 8], [0, 1], LINEAR) : 0 }}>
        {C_MAJOR.map((_, s) => <div key={s} style={{ width: COL, textAlign: "center", fontSize: 34, fontWeight: 900, color: A.text, scale: String(id === "why" ? pop(f, cue(1) + s * 3) : 1) }}>{s + 1}</div>)}
      </div>
      {ROWS.map((r, ri) => {
        const rowOn = id === "hook" || id === "why" || passRow === ri || (id === "letters" && ri < 2) || (passRow > ri) || id === "twist" || id === "move";
        const frameIt = id === "move" && (ri < 2 ? f >= cue(0) : f >= cue(1));
        return (
          <div key={r.id} style={{ display: "flex", height: 90, alignItems: "center", position: "relative", opacity: rowOn ? (passRow >= 0 && passRow !== ri ? 0.45 : 1) : 0.3 }}>
            {frameIt && <div style={{ position: "absolute", inset: "4px -10px", borderRadius: 26, border: `3px solid ${ri < 2 ? A.good : A.pink}`, boxShadow: `0 0 30px ${ri < 2 ? A.good : A.pink}88`, scale: String(pop(f, ri < 2 ? cue(0) : cue(1))) }} />}
            {r.names.map((n, s) => {
              const now = step === s && (id === "hook" || passRow === ri || (twisted && id === "twist"));
              const flipAt = TWIST_RUN[s][0];
              const name = ri === 2 && frame >= flipAt ? D_LETTERS[s] : n;
              const flip = ri === 2 ? interpolate(frame, [flipAt - 4, flipAt, flipAt + 4], [1, 0, 1], LINEAR) : 1;
              return (
                <div key={s} style={{ width: COL, display: "flex", justifyContent: "center" }}>
                  <div style={{ width: COL - 14, height: 72, borderRadius: 20, display: "flex", alignItems: "center", justifyContent: "center", fontSize: name.length > 2 ? 34 : 40, fontWeight: 900,
                    color: now ? A.bg : A.text, backgroundColor: now ? r.c : "rgba(255,255,255,0.07)", border: `2px solid ${now ? "#fff" : r.c + "99"}`,
                    boxShadow: now ? `0 0 40px ${r.c}` : undefined, scale: `${now ? 1.12 : 1} ${flip * (now ? 1.12 : 1)}` }}>{name}</div>
                </div>
              );
            })}
          </div>
        );
      })}
    </div>
  );

  const lettersOnKeys = id === "why" && f >= cue(2);
  const stage = (
    <>
      {table}
      <NeonPiano {...PIANO} f={frame} falls={FALLS} top={1010} h={290} lane={80} speed={8}
        lit={lettersOnKeys ? Object.fromEntries(D_MAJOR.map((m) => [m, A.pink])) : {}}
        labels={lettersOnKeys ? Object.fromEntries(D_MAJOR.map((m, s) => [m, D_LETTERS[s]])) : {}} />
      {id === "why" && <Follow f={f} at={cue(2) + 46} next="Sargam #2" />}
    </>
  );

  const quiet: [number, number][] = [[TWIST_AT - 6, TWIST_AT + 80]];
  return (
    <AbsoluteFill style={{ color: A.text, fontFamily: sans }}>
      <Aurora frame={frame} energy={sounding && frame === sounding[0] ? 0.4 : 0} />
      <AbsoluteFill style={{ translate: `0px ${id === "why" ? interpolate(f, [0, 14], [30, 0], OUT) : 0}px` }}>{stage}</AbsoluteFill>
      <Chrome instant={frame < 4} tag="ONE SCALE, 3 NAMES" level="EASY" promise={id !== "why" && "Twist at the end 👀"} chapters={CHAPTERS.map(([n]) => n)} chapter={chapter}
        f={f} len={len} title={TITLES[id]} caption={script[tl.index(id)].show} />
      <Sweep f={id === "hook" ? -1 : f} />

      <Audio src={staticFile("vertical/sargam/bed-main.wav")} loop volume={(v) => 0.12 * Math.min(1, ...quiet.map(([a, b]) => interpolate(v, [a - 6, a, b, b + 8], [1, 0, 0, 1], LINEAR))) * interpolate(v, [0, 4, SARGAM_FRAMES - 25, SARGAM_FRAMES], [1, 1, 1, 0], LINEAR)} />
      {script.map((line, i) => (
        <Sequence key={line.id} from={tl.start(line.id) + (line.id === "hook" ? 8 : 0)} durationInFrames={tl.voice(line.id) + 10} layout="none">
          <Audio src={staticFile(`vertical/sargam/vo-${i + 1}.wav`)} volume={0.95} />
        </Sequence>
      ))}
      {NOTES.map(([at, , m], k) => <Key key={k} at={at} m={m} volume={at < tl.start("sargam") ? 0.4 : 0.5} />)}
      {CHAPTERS.slice(1).map(([, ids]) => <Sfx key={ids[0]} at={tl.start(ids[0]) - 4} name="whoosh" volume={0.28} />)}
      <Sfx at={tl.start("move") + tl.cue("move", 0)} name="ding" volume={0.2} />
    </AbsoluteFill>
  );
};

export const SargamCover = () => (
  <Cover tag="ONE SCALE, 3 NAMES" level="EASY" title={<span style={{ fontSize: 116 }}><Hi>Sa Re Ga</Hi><br /><Hi c={A.violet}>Do Re Mi</Hi><br /><Hi c={A.pink}>C D E</Hi></span>} piano={PIANO}
    lit={{ 60: A.cyan, 62: A.violet, 64: A.pink }} labels={{ 60: "Sa", 62: "Re", 64: "Ga" }} line={<>Which did you <span style={{ color: A.text }}>learn first</span>?</>} />
);
