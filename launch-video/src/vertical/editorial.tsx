import type { ReactNode } from "react";
import { AbsoluteFill } from "remotion";
import { pop } from "./aurora";
import { E } from "./feelings/FeelingsReel";
import { CircleWipe, FlatPiano, Ground, KaraokeCaption, Mono } from "./motion";

// The editorial look of reel 37 (Name the feeling #1), shared: paper, ink and one orange; the ground hard-cuts between
// paper and ink on the beat; thin chapter bar with mono labels; karaoke caption on a card that inverts the ground.
export { E };
export const KEY_WHITE = "#FBF8F2";
export const tone = (dark: boolean) => ({ fg: dark ? E.paper : E.ink, bg: dark ? E.ink : E.paper });

/** The header, y 150–250: series pill, level badge, a note on the right, and the chapter bar. */
export const EdHeader = ({ tag, level = "Easy", note, chapters, chapter, progress, dark }: {
  tag: string; level?: string; note: string; chapters: string[]; chapter: number; progress: number; dark: boolean;
}) => {
  const { fg, bg } = tone(dark), last = chapters.length - 1;
  return (
    <>
      <div style={{ position: "absolute", left: 80, right: 80, top: 150, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
          <div style={{ padding: "8px 20px", borderRadius: 999, fontSize: 26, fontWeight: 900, letterSpacing: 1, color: bg, backgroundColor: fg }}>{tag}</div>
          <div style={{ padding: "6px 18px", borderRadius: 999, border: `2px solid ${fg}` }}><Mono c={fg} dot={level === "Easy" ? E.good : E.accent} size={22}>{level}</Mono></div>
        </div>
        <Mono c={fg} size={20} style={{ opacity: 0.75 }}>{note}</Mono>
      </div>
      <div style={{ position: "absolute", left: 80, right: 80, top: 216, display: "flex", gap: 8 }}>
        {chapters.map((name, k) => (
          <div key={name} style={{ flex: k === 0 || k === last ? 1.4 : 1 }}>
            <div style={{ height: 5, borderRadius: 3, backgroundColor: dark ? "rgba(239,233,221,0.22)" : "rgba(18,18,20,0.16)", overflow: "hidden" }}>
              <div style={{ height: 5, width: `${k < chapter ? 100 : k === chapter ? 100 * Math.min(1, progress) : 0}%`, backgroundColor: k === chapter ? E.accent : fg }} />
            </div>
            <Mono c={fg} size={16} style={{ marginTop: 8, opacity: k === chapter ? 1 : 0.5 }}>{name}</Mono>
          </div>
        ))}
      </div>
    </>
  );
};

/** The caption card, inverted against the ground. */
export const EdCaption = ({ dark, text, f, len, voice }: { dark: boolean; text: string; f: number; len: number; voice: number }) => {
  const { bg } = tone(dark);
  return <KaraokeCaption text={text} f={f} len={len} voice={voice} card={{ backgroundColor: dark ? E.paper : E.ink, borderRadius: 20 }} on={bg}
    off={dark ? "rgba(18,18,20,0.32)" : "rgba(239,233,221,0.34)"} hit={E.accent} bar={E.accent} />;
};

/** A flat keyboard in the editorial colours for the current ground. */
export const EdPiano = ({ dark, ...p }: { dark: boolean; from: number; to: number; top: number; h: number; left?: number; width?: number; lit?: Record<number, string>; labels?: Record<number, ReactNode>; rings?: [number, number][] }) => (
  <FlatPiano {...p} white={dark ? E.paper : KEY_WHITE} black={dark ? "#2A2A2E" : E.ink} edge={dark ? E.paper : E.ink} ink={E.ink} ring={E.accent} />
);

/** A row of answer cards: "?" until each lands, the current one in orange. */
export const Cards = ({ items, r, landed, f, popAt, dark, top = 1150, w = 168 }: {
  items: string[]; r: number; landed: boolean; f: number; popAt?: number; dark: boolean; top?: number; w?: number;
}) => {
  const { fg, bg } = tone(dark);
  return (
    <div style={{ position: "absolute", left: 80, right: 80, top, display: "flex", justifyContent: items.length > 3 ? "space-between" : "center", gap: 24 }}>
      {items.map((word, k) => {
        const done = k < r || (k === r && landed), now = k === r, s = popAt === undefined ? 1 : pop(f, popAt + k * 4, 12, 200);
        return (
          <div key={word} style={{ width: w, height: 132, borderRadius: 18, border: `3px solid ${now ? E.accent : fg}`, backgroundColor: done ? (now ? E.accent : fg) : "transparent",
            display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6, scale: String(s), opacity: Math.min(1, s * 2) }}>
            <Mono c={done ? bg : fg} size={20} style={{ opacity: 0.8 }}>{`0${k + 1}`}</Mono>
            <div style={{ fontSize: done ? (word.length > 8 ? 26 : 30) : 48, fontWeight: 900, color: done ? bg : fg, lineHeight: 1 }}>{done ? word : "?"}</div>
          </div>
        );
      })}
    </div>
  );
};

/** The why scene's ground: an orange flood, then a paper circle wiping in from the centre. */
export const WhyGround = ({ f, frame }: { f: number; frame: number }) => (
  <>
    <AbsoluteFill style={{ backgroundColor: E.accent }} />
    <CircleWipe f={f} at={2} x={540} y={900} c={E.paper} dur={14} />
    <Ground c="transparent" frame={frame} />
  </>
);
