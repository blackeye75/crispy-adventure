"use client";

import { Check, Mic, MicOff, Piano, X } from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { soundPlayback, type BlockOf } from "@/core/schemas/content";
import { chroma, glyphs, nameMidi, pitchClass } from "@/core/theory/notes";
import { steadyNotes } from "@/core/instruments/tuner";
import { playNotes } from "@/features/audio/engine";
import { listenToMic, MIC_RANGE } from "@/features/audio/mic";
import { connectMidi, midiStatus, onMidiKey, onMidiStatus } from "@/features/audio/midi";
import { InstrumentView, stringNumber, tapMarkers, type Tap } from "@/features/lesson-player/InstrumentView";
import { PlayButton } from "@/features/lesson-player/PlayButton";
import { NotationBlock } from "@/features/notation/Notation";
import { Button } from "@/components/ui/button";
import type { Instrument } from "@/core/schemas/api";
import { cn } from "@/lib/utils";

/** Called once, when the drill is solved: was the first answer right? */
type OnSolved = (firstTry: boolean) => void;

const chime = (ok: boolean) => playNotes(ok ? [76, 83] : [43], 0.25); // bright fifth, or a low thud

/** Instant feedback: an icon and words as well as colour, plus the one-line reason. */
function Feedback({ state, why, hint = "Not quite. Try again." }: { state: "idle" | "wrong" | "solved"; why: string; hint?: string }) {
  return (
    <p role="status" className={cn("flex min-h-12 items-start gap-2 text-lg", state === "solved" ? "text-success" : "text-destructive")}>
      {state === "solved" && <><Check className="mt-1 shrink-0" aria-hidden /><span><strong>Correct.</strong> {why}</span></>}
      {state === "wrong" && <><X className="mt-1 shrink-0" aria-hidden /><span>{hint}</span></>}
    </p>
  );
}

/** Multiple choice, with or without something to listen to first (quiz-choice and quiz-ear). */
export function ChoiceQuiz({ block, onSolved }: { block: BlockOf<"quiz-choice"> | BlockOf<"quiz-ear">; onSolved: OnSolved }) {
  const [wrong, setWrong] = useState<number[]>([]);
  const [solved, setSolved] = useState(false);
  const pick = (i: number) => {
    const ok = i === block.answer;
    chime(ok);
    if (!ok) return setWrong([...wrong, i]);
    setSolved(true);
    onSolved(wrong.length === 0);
  };
  return (
    <div className="flex flex-col gap-5">
      <p className="text-xl">{block.prompt}</p>
      {"staff" in block && block.staff && <NotationBlock block={{ type: "notation", staves: [block.staff], names: false, bpm: 80 }} />}
      {block.sound && <PlayButton {...soundPlayback(block.sound)} label="Listen" variant="default" />}
      <div className="flex flex-col gap-3">
        {block.options.map((option, i) => {
          const state = solved && i === block.answer ? "correct" : wrong.includes(i) ? "wrong" : undefined;
          return (
            <button key={i} type="button" disabled={solved || state === "wrong"} onClick={() => pick(i)}
              className={cn("flex min-h-14 items-center justify-between gap-3 rounded-lg border bg-card px-5 text-left text-lg outline-none transition-colors duration-150 focus-visible:ring-[3px] focus-visible:ring-ring/50 enabled:hover:bg-accent",
                state === "correct" && "border-success", state === "wrong" && "border-destructive opacity-60")}>
              {option}
              {state === "correct" && <Check className="text-success" aria-label="correct" />}
              {state === "wrong" && <X className="text-destructive" aria-label="wrong" />}
            </button>
          );
        })}
      </div>
      <Feedback state={solved ? "solved" : wrong.length ? "wrong" : "idle"} why={block.why} />
    </div>
  );
}

/**
 * Answer by playing: listens to the microphone and reports each note the learner holds steady.
 * Stops by itself once the drill is solved or the drill leaves the screen.
 */
function PlayIt({ instrument, done, heard, onNote }: { instrument: Instrument; done: boolean; heard?: string; onNote: (midi: number) => void }) {
  const [listening, setListening] = useState(false);
  const [error, setError] = useState<string>();
  const stop = useRef<() => void>(undefined);
  const latest = useRef(onNote);
  useEffect(() => {
    latest.current = onNote;
  });
  useEffect(() => () => stop.current?.(), []);
  useEffect(() => {
    if (done) stop.current?.();
  }, [done]);

  async function start() {
    setError(undefined);
    const next = steadyNotes();
    let deafUntil = 0;
    try {
      const stopMic = await listenToMic(() => MIC_RANGE[instrument], (hz, now) => {
        if (now < deafUntil) return; // the feedback chime is playing; the mic must not take it for an answer
        const m = next(hz);
        if (m === null) return;
        deafUntil = now + 500;
        latest.current(m);
      });
      stop.current = () => {
        stopMic();
        stop.current = undefined;
        setListening(false);
      };
      setListening(true);
    } catch (e) {
      setError((e as Error).message);
    }
  }

  if (done && !listening) return null;
  return (
    <div className="flex flex-col items-start gap-2">
      {listening
        ? <Button variant="secondary" onClick={() => stop.current?.()}><MicOff aria-hidden />Stop listening</Button>
        : <Button variant="secondary" onClick={start}><Mic aria-hidden />Play it on your {instrument}</Button>}
      {listening && <p className="text-sm text-muted-foreground">{heard ? <>Heard <strong className="text-foreground">{heard}</strong>. </> : "Listening… "}Play one note and let it ring.</p>}
      {error && <p role="alert" className="text-destructive">{error}</p>}
      {!listening && !error && <p className="text-xs text-muted-foreground">The microphone is used only while listening; nothing is recorded or uploaded.</p>}
    </div>
  );
}

/**
 * Answer on a MIDI keyboard: each key pressed counts as a tap on that key on screen.
 * The connection lasts the session, so later drills hear the keyboard without asking again.
 */
function MidiKeys({ onKey }: { onKey: (midi: number) => void }) {
  const status = useSyncExternalStore(onMidiStatus, midiStatus, () => "unsupported");
  const [error, setError] = useState<string>();
  const latest = useRef(onKey);
  useEffect(() => {
    latest.current = onKey;
  });
  useEffect(() => onMidiKey((k) => latest.current(k)), []);

  if (status === "unsupported") return null; // Safari and phones have no Web MIDI; the on-screen keys still work
  if (status === "off") {
    return (
      <div className="flex flex-col items-start gap-2">
        <Button variant="secondary" onClick={() => connectMidi().catch((e: Error) => setError(e.message))}><Piano aria-hidden />Use a MIDI keyboard</Button>
        {error && <p role="alert" className="text-destructive">{error}</p>}
      </div>
    );
  }
  return (
    <p className="text-sm text-muted-foreground" aria-live="polite">
      {status ? <><Piano aria-hidden className="mr-1 inline size-4" /><strong className="text-foreground">{status}</strong> is ready. Press a key to answer.</> : "No MIDI keyboard found. Plug one in by USB; it will be picked up."}
    </p>
  );
}

/** Tap the right note on the fretboard or keyboard, or play it. Wrong answers stay marked; keep going until it is found. */
export function FindQuiz({ block, instrument, onSolved }: { block: BlockOf<"quiz-find">; instrument: Instrument; onSolved: OnSolved }) {
  const shown = block.only ?? instrument;
  const [taps, setTaps] = useState<(Tap & { ok: boolean })[]>([]);
  const [played, setPlayed] = useState<{ midi: number; ok: boolean }[]>([]);
  const [heardWrong, setHeardWrong] = useState<string>();
  const solved = taps.some((t) => t.ok) || played.some((p) => p.ok);
  const tries = taps.length + played.length;
  const exact = /\d$/.test(block.answer);
  const rightNote = (m: number) => (exact ? nameMidi(m, [block.answer]) === block.answer : m % 12 === chroma(block.answer));
  const name = (m: number) => glyphs(exact ? nameMidi(m, [block.answer]) : pitchClass(nameMidi(m, [block.answer])));

  const tap = (t: Tap) => {
    if (solved) return;
    // string numbers are written for the block's own instrument (guitar unless it is bass-only); elsewhere any position counts
    const rightString = !block.strings || shown !== (block.only ?? "guitar") || t.string === undefined || block.strings.includes(stringNumber(t, shown)!);
    const ok = rightNote(t.midi) && rightString;
    playNotes([t.midi], undefined, shown === "bass" ? "bass" : undefined);
    setTaps((prev) => [...prev, { ...t, ok }]); // MIDI keys can arrive faster than renders
    setHeardWrong(undefined);
    if (ok) onSolved(tries === 0);
  };
  // shortcut: a played note cannot tell which string it came from, so the string limit is not checked; mic drills would need fret detection for that
  const play = (m: number) => {
    if (solved) return;
    const ok = rightNote(m);
    chime(ok);
    setPlayed([...played, { midi: m, ok }]);
    setHeardWrong(ok ? undefined : name(m));
    if (ok) onSolved(tries === 0);
  };
  const markers = tapMarkers(taps.map((t) => {
    const pitch = nameMidi(t.midi, [block.answer]);
    return { ...t, pitch, label: t.ok ? glyphs(pitchClass(pitch)) : "✕", state: t.ok ? "correct" as const : "wrong" as const };
  }));
  const lastPlayed = played.at(-1);

  return (
    <div className="flex flex-col gap-5">
      <p className="text-xl">{block.prompt}</p>
      <InstrumentView instrument={shown} markers={markers} onTap={tap} />
      {shown === "piano" && !solved && <MidiKeys onKey={(midi) => tap({ midi })} />}
      <PlayIt instrument={shown} done={solved} heard={lastPlayed && name(lastPlayed.midi)} onNote={play} />
      <Feedback state={solved ? "solved" : tries ? "wrong" : "idle"} why={block.why}
        hint={heardWrong && `That was ${heardWrong}. Not quite. Try again.`} />
    </div>
  );
}

/** Build a set of notes by tapping them, then check. Tap a note again to remove it. */
export function BuildQuiz({ block, instrument, onSolved }: { block: BlockOf<"quiz-build">; instrument: Instrument; onSolved: OnSolved }) {
  const shown = block.only ?? instrument;
  const [taps, setTaps] = useState<Tap[]>([]);
  const [checks, setChecks] = useState(0);
  const [result, setResult] = useState<"idle" | "wrong" | "solved">("idle");
  const wanted = new Set(block.notes.map(chroma));
  const chosen = new Set(taps.map((t) => t.midi % 12));
  const found = [...wanted].filter((c) => chosen.has(c)).length;
  const extra = [...chosen].filter((c) => !wanted.has(c)).length;

  const toggle = (t: Tap) => {
    if (result === "solved") return;
    const same = (a: Tap) => a.midi === t.midi && a.string === t.string;
    setResult("idle");
    if (!taps.some(same)) playNotes([t.midi], undefined, shown === "bass" ? "bass" : undefined);
    // functional update: the keys of a chord played on a MIDI keyboard arrive faster than renders
    setTaps((prev) => (prev.some(same) ? prev.filter((a) => !same(a)) : [...prev, t]));
  };
  const check = () => {
    const ok = found === wanted.size && extra === 0;
    chime(ok);
    setChecks(checks + 1);
    setResult(ok ? "solved" : "wrong");
    if (ok) onSolved(checks === 0);
  };
  const markers = tapMarkers(taps.map((t) => {
    const pitch = nameMidi(t.midi, block.notes);
    const state = result === "idle" ? undefined : wanted.has(t.midi % 12) ? "correct" as const : "wrong" as const;
    return { ...t, pitch, label: glyphs(pitchClass(pitch)), state };
  }));

  return (
    <div className="flex flex-col gap-5">
      <p className="text-xl">{block.prompt}</p>
      <InstrumentView instrument={shown} markers={markers} onTap={toggle} onNoteTap={(m) => toggle(taps.find((t) => t.midi === m.midi && ("string" in m ? t.string === m.string : true))!)} />
      {shown === "piano" && result !== "solved" && <MidiKeys onKey={(midi) => toggle({ midi })} />}
      <div className="flex flex-wrap items-center gap-4">
        <Button variant="secondary" onClick={check} disabled={taps.length === 0 || result === "solved"}>Check</Button>
        <Feedback state={result} why={block.why} hint={`${found} of ${wanted.size} found${extra ? `, and ${extra} that ${extra === 1 ? "does" : "do"} not belong` : ""}. Adjust and check again.`} />
      </div>
    </div>
  );
}
