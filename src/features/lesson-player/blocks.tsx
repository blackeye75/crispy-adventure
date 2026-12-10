"use client";

import Link from "next/link";
import { useContext, useMemo, useRef, useState } from "react";
import { drumTrack, type BandEvent } from "@/core/instruments/band";
import { playbackSteps, resolveCanvas, type Marker } from "@/core/instruments/resolveCanvas";
import { canvasToQuery } from "@/core/schemas/canvas";
import { soundPlayback, soundSteps, type BlockOf } from "@/core/schemas/content";
import { playNotes, type SoundKind } from "@/features/audio/engine";
import type { Instrument } from "@/core/schemas/api";
import { InstrumentView, lessonState, Naming } from "./InstrumentView";
import { PlayButton } from "./PlayButton";

export function AudioBlock({ block }: { block: BlockOf<"audio"> }) {
  return <PlayButton {...soundPlayback(block.sound)} label={block.label} variant="default" />;
}

/** The lesson's selection on the learner's instrument: tap to hear, play it through, or open it in the Canvas. */
function LinkedInstrument({ canvas, instrument, positionsFor, playLabel, bpm, loop, steps, metronome, onStep, sound, drums, pocket }: {
  canvas: BlockOf<"instrument">["canvas"];
  instrument: Instrument;
  /** The instrument the canvas's string and position picks are written for. */
  positionsFor?: Instrument;
  playLabel: string;
  bpm?: number;
  loop?: boolean;
  steps?: ReturnType<typeof soundSteps>;
  metronome?: { every: number; accent: number };
  onStep?: (index: number | undefined) => void;
  /** The voice for `steps` ("bass" for a bass part). */
  sound?: SoundKind;
  drums?: BandEvent[];
  pocket?: number;
}) {
  const [focusPitch, setFocusPitch] = useState<string>();
  const [activeIndex, setActiveIndex] = useState(0); // which chord of a progression is showing
  const [sounding, setSounding] = useState<number[]>([]);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const naming = useContext(Naming);
  const state = useMemo(() => {
    const base = lessonState(canvas, instrument, positionsFor);
    // Do Re Mi and Sa Re Ga need a home note, so plain note pictures (show.kind "notes") keep their letters.
    const labels = base.labels === "notes" && naming !== "letters" && base.show.kind !== "notes" ? naming : base.labels;
    return { ...base, labels, show: base.show.kind === "progression" ? { ...base.show, activeIndex } : base.show, focusPitch };
  }, [canvas, instrument, positionsFor, focusPitch, activeIndex, naming]);
  const resolved = useMemo(() => resolveCanvas(state), [state]);
  const play = steps ?? playbackSteps(state, "up");
  const tap = (marker: Marker) => {
    clearTimeout(timer.current);
    setSounding([marker.midi]);
    playNotes([marker.midi], undefined, instrument === "bass" ? "bass" : undefined);
    timer.current = setTimeout(() => setSounding([]), 500);
  };
  return (
    <>
      {resolved.chords && (
        <p className="flex flex-wrap gap-x-4 gap-y-1 text-lg" aria-live="off">
          {resolved.chords.map((c, i) => (
            <span key={i} className={i === activeIndex ? "font-semibold text-primary" : "text-muted-foreground"}>{c.symbol}</span>
          ))}
        </p>
      )}
      <InstrumentView instrument={instrument} markers={resolved} position={state.position} frets={state.guitar.frets} sounding={sounding} onNoteHover={(m) => setFocusPitch(m?.pitch)} onNoteTap={tap} />
      <div className="flex flex-wrap items-center gap-4">
        {/* in a progression, the instrument follows the chord that is sounding */}
        <PlayButton steps={play} sound={steps ? sound : instrument === "bass" ? "bass" : undefined} drums={drums} pocket={pocket} label={playLabel} bpm={bpm} loop={loop} metronome={metronome} onSounding={setSounding} onStep={(i) => { setActiveIndex((i === undefined ? undefined : play[i]?.index) ?? 0); onStep?.(i); }} />
        <Link href={`/practice?${canvasToQuery(state)}`} target="_blank" className="text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground">
          Explore in the Canvas
        </Link>
      </div>
    </>
  );
}

export function InstrumentBlock({ block, instrument }: { block: BlockOf<"instrument">; instrument: Instrument }) {
  return (
    <figure className="flex flex-col gap-4">
      {block.caption && <figcaption className="text-lg text-foreground/85">{block.caption}</figcaption>}
      <LinkedInstrument canvas={block.canvas} instrument={block.only ?? instrument} positionsFor={block.only} playLabel={block.canvas.show.kind === "progression" ? "Play the chords" : "Play these notes"} />
    </figure>
  );
}

/** How far "ahead" or "behind" a play-along part sits from its drums: about 30 ms, a little more than players use, so it can be heard. */
const POCKET = 0.03;

export function PlayAlongBlock({ block, instrument }: { block: BlockOf<"play-along">; instrument: Instrument }) {
  const [bpm, setBpm] = useState(block.bpm);
  const steps = soundSteps(block.sound);
  const [bar, setBar] = useState<number>(); // which bar of a backing track is sounding
  const { metronome, sound } = soundPlayback(block.sound);
  // the beat each step starts on; a bar of a backing track is four beats
  const starts = useMemo(() => steps.reduce<number[]>((all, step, i) => [...all, i ? all[i - 1] + steps[i - 1].beats : 0], []), [steps]);
  const onStep = (i: number | undefined) => setBar(i === undefined ? undefined : Math.floor((starts[i] + 0.001) / 4));
  const pocket = { ahead: -POCKET, behind: POCKET, on: 0 }[block.feel ?? "on"];
  const drums = useMemo(() => block.drums ? drumTrack(block.drums, steps.reduce((sum, s) => sum + s.beats, 0)) : undefined, [block.drums, steps]);
  return (
    <div className="flex flex-col gap-4">
      <p className="text-xl">{block.prompt}</p>
      {block.bars && (
        <ol aria-label="Chords, one per bar" className="grid max-w-xl grid-cols-4 gap-2">
          {block.bars.map((name, i) => (
            <li key={i} aria-current={bar === i ? "true" : undefined} className={bar === i ? "rounded-md border border-primary bg-accent px-3 py-2 text-center font-medium transition-colors duration-150" : "rounded-md border px-3 py-2 text-center font-medium transition-colors duration-150"}>{name}</li>
          ))}
        </ol>
      )}
      <label className="flex items-center gap-3 text-sm tabular-nums">
        <span aria-hidden>♩ {bpm}</span>
        {/* key: restart from the new tempo rather than bending a running loop */}
        <input type="range" aria-label="Tempo in beats per minute" min={40} max={160} step={5} value={bpm} onChange={(e) => setBpm(Number(e.target.value))} className="h-11 w-48 accent-primary" />
      </label>
      {block.canvas
        ? <LinkedInstrument key={bpm} canvas={block.canvas} instrument={instrument} playLabel="Play along (loops)" bpm={bpm} loop steps={steps} metronome={metronome} onStep={onStep} sound={sound} drums={drums} pocket={pocket} />
        : <PlayButton key={bpm} steps={steps} label="Play along (loops)" bpm={bpm} loop metronome={metronome} onStep={onStep} sound={sound} drums={drums} pocket={pocket} />}
    </div>
  );
}
