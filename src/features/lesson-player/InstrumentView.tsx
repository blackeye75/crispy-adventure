"use client";

import { createContext, useContext } from "react";
import { BASS_TUNING, STANDARD_TUNING, fretMidi } from "@/core/instruments/fretboard";
import type { ResolvedCanvas } from "@/core/instruments/resolveCanvas";
import type { CanvasState } from "@/core/schemas/canvas";
import { midi } from "@/core/theory/notes";
import type { NoteEvents } from "@/features/canvas/NoteMarker";
import { Fretboard } from "@/features/fretboard/Fretboard";
import { Keyboard } from "@/features/keyboard/Keyboard";
import type { Instrument } from "@/core/schemas/api";
import type { NoteNaming } from "@/core/theory/syllables";

// Lessons show twelve frets: one full octave per string, and less to scroll on a phone.
const GUITAR = { tuning: STANDARD_TUNING, frets: 12, leftHanded: false };
/** The fretboard tuning for a fretted instrument; piano lessons keep the guitar's, which they never draw. */
const tuningOf = (instrument: Instrument) => (instrument === "bass" ? BASS_TUNING : STANDARD_TUNING);

/** The learner's left-handed preference, set once by the lesson or review screen. Mirrors the fretboard only. */
export const LeftHanded = createContext(false);
/** The learner's note-name system. Lessons that label markers with letters use it instead. */
export const Naming = createContext<NoteNaming>("letters");
const KEYS = { from: "E2", to: "E6" };
const NO_EVENTS: NoteEvents = { sounding: [], onNoteHover: () => {}, onNoteTap: () => {} };

/**
 * A lesson's musical selection on the lesson instruments. String and position picks are written for one fretted instrument
 * (`positionsFor`, guitar unless the block is bass-only); on the other they are dropped and every position shows.
 */
export const lessonState = ({ frets, ...canvas }: Pick<CanvasState, "root" | "show" | "labels" | "position"> & { frets?: number }, instrument: Instrument = "guitar", positionsFor: Instrument = "guitar"): CanvasState => {
  const show = instrument === "bass" && positionsFor !== "bass" && canvas.show.kind === "notes" ? { kind: "notes" as const, pitches: canvas.show.pitches, within: canvas.show.within } : canvas.show;
  return { ...canvas, show, guitar: { ...GUITAR, tuning: tuningOf(instrument), frets: frets ?? GUITAR.frets }, keyboard: KEYS };
};

export type Tap = { midi: number; string?: number; fret?: number };
type Markers = Pick<ResolvedCanvas, "fretboard" | "keyboard">;

/** String number the way players count: 1 = thinnest. */
export const stringNumber = (tap: Tap, instrument: Instrument = "guitar") => (tap.string === undefined ? undefined : tuningOf(instrument).length - tap.string);

/** Drill markers for tapped positions, on whichever instrument is showing. */
export function tapMarkers(taps: (Tap & { label: string; pitch: string; state?: "correct" | "wrong" })[]): Markers {
  const base = (t: (typeof taps)[number]) => ({ midi: t.midi, pitch: t.pitch, pitchClass: t.pitch.replace(/\d+$/, ""), role: "chord" as const, label: t.label, focus: false, echo: false, dimmed: false, state: t.state });
  return {
    fretboard: taps.flatMap((t) => (t.string === undefined || t.fret === undefined ? [] : [{ ...base(t), string: t.string, fret: t.fret }])),
    keyboard: taps.flatMap((t) => (t.string === undefined ? [{ ...base(t), keyIndex: t.midi - midi(KEYS.from) }] : [])),
  };
}

type Props = Partial<NoteEvents> & {
  instrument: Instrument;
  markers: Markers;
  position?: CanvasState["position"];
  /** Frets to draw; lessons default to twelve. */
  frets?: number;
  /** Drills: taps on any position, marked or not. */
  onTap?: (tap: Tap) => void;
  /** A tuning other than the instrument's standard one (tab in another tuning). */
  tuning?: readonly string[];
};

/** The fretboard (guitar or bass) or the keyboard, whichever the learner plays. */
export function InstrumentView({ instrument, markers, position, frets = GUITAR.frets, onTap, tuning = tuningOf(instrument), ...events }: Props) {
  const all = { ...NO_EVENTS, ...events };
  const leftHanded = useContext(LeftHanded);
  return instrument !== "piano" ? (
    <Fretboard markers={markers.fretboard} strings={tuning.length} frets={frets} leftHanded={leftHanded} position={position}
      onCellTap={onTap && ((string, fret) => onTap({ midi: fretMidi(tuning, string, fret), string, fret }))} {...all} />
  ) : (
    <Keyboard markers={markers.keyboard} from={KEYS.from} to={KEYS.to} onKeyTap={onTap && ((m) => onTap({ midi: m }))} {...all} />
  );
}
