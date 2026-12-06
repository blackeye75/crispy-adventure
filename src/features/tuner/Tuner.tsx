"use client";

import { Check, Mic, MicOff } from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { detectPitch, midiHz, nearestNote, nearestString, TUNER_TUNINGS } from "@/core/instruments/tuner";
import { glyphs, midi, nameMidi, pitchClass } from "@/core/theory/notes";
import { Button } from "@/components/ui/button";
import { Segmented } from "@/components/ui/segmented";
import { playNotes } from "@/features/audio/engine";
import { cn } from "@/lib/utils";

type Kind = keyof typeof TUNER_TUNINGS;
type Reading = { hz: number; at: number };

const IN_TUNE = 5; // cents
const RANGE: Record<Kind, { minHz: number; maxHz: number }> = { guitar: { minHz: 60, maxHz: 1400 }, bass: { minHz: 27, maxHz: 700 } };
const STORE = "fretkey-tuner";
const median = (xs: number[]) => [...xs].sort((a, b) => a - b)[xs.length >> 1];
const label = (pitch: string) => glyphs(pitchClass(pitch));
const noSubscribe = () => () => {};
const readSaved = () => {
  try {
    return localStorage.getItem(STORE);
  } catch {
    return null;
  }
};
function parseChoice(value: string | null): { kind: Kind; tuning: number } {
  try {
    const { kind, tuning } = JSON.parse(value ?? "null") ?? {};
    if (kind in TUNER_TUNINGS && TUNER_TUNINGS[kind as Kind][tuning]) return { kind, tuning };
  } catch {}
  return { kind: "guitar", tuning: 0 };
}

/** Free tuner for guitar and bass. The microphone opens only after a tap; sound is analysed on the device and never recorded or sent. */
export function Tuner() {
  const saved = useSyncExternalStore(noSubscribe, readSaved, () => null); // the last choice, after hydration
  const [choice, setChoice] = useState<string | null>(null);
  const { kind, tuning: tuningIndex } = parseChoice(choice ?? saved);
  const [locked, setLocked] = useState<number>();
  const [listening, setListening] = useState(false);
  const [error, setError] = useState<string>();
  const [reading, setReading] = useState<Reading>();
  const stop = useRef<() => void>(undefined);

  const [, tuning] = TUNER_TUNINGS[kind][tuningIndex];

  useEffect(() => () => stop.current?.(), []);

  const choose = (next: Kind, index: number) => {
    const value = JSON.stringify({ kind: next, tuning: index });
    setChoice(value);
    setLocked(undefined);
    try {
      localStorage.setItem(STORE, value);
    } catch {}
  };

  // The detector reads the range from a ref, so switching instrument while listening needs no restart.
  const range = useRef(RANGE[kind]);
  useEffect(() => {
    range.current = RANGE[kind];
  }, [kind]);

  async function start() {
    setError(undefined);
    if (!navigator.mediaDevices?.getUserMedia) return setError("This browser cannot use a microphone. Try Chrome, Safari or Firefox.");
    let stream: MediaStream;
    try {
      // raw sound: voice processing would filter out the low strings
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    } catch {
      return setError("Microphone access was blocked. Allow it in your browser's site settings, then tap Start again.");
    }
    const context = new AudioContext();
    const analyser = context.createAnalyser();
    analyser.fftSize = 4096; // holds two periods of B0, the lowest string on a 5-string bass
    context.createMediaStreamSource(stream).connect(analyser);
    const buffer = new Float32Array(analyser.fftSize);
    const recent: number[] = [];
    let frame = 0, last = 0;
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      if (now - last < 50) return; // about 20 readings a second is plenty, and keeps phones cool
      last = now;
      analyser.getFloatTimeDomainData(buffer);
      const found = detectPitch(buffer, context.sampleRate, range.current);
      if (!found) return;
      recent.push(found.hz);
      if (recent.length > 5) recent.shift();
      setReading({ hz: median(recent), at: now });
    };
    frame = requestAnimationFrame(tick);
    stop.current = () => {
      cancelAnimationFrame(frame);
      stream.getTracks().forEach((t) => t.stop());
      void context.close();
      stop.current = undefined;
      setListening(false);
      setReading(undefined);
    };
    setListening(true);
  }

  // Readings older than this are shown dimmed: the string has stopped ringing.
  const [now, setNow] = useState(0);
  useEffect(() => {
    if (!listening) return;
    const id = setInterval(() => setNow(performance.now()), 200);
    return () => clearInterval(id);
  }, [listening]);
  const fresh = reading && now - reading.at < 600;

  const target = reading ? (locked ?? nearestString(reading.hz, tuning).string) : locked;
  const cents = reading && target !== undefined ? 1200 * Math.log2(reading.hz / midiHz(midi(tuning[target]))) : undefined;
  const heard = reading && nameMidi(nearestNote(reading.hz).midi, tuning.map(pitchClass));
  const inTune = cents !== undefined && Math.abs(cents) <= IN_TUNE;
  const advice = cents === undefined ? "Play one string and let it ring" : inTune ? "In tune" : cents < 0 ? "Tune up" : "Tune down";
  const needle = Math.max(-50, Math.min(50, cents ?? 0));

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-center gap-3">
        <Segmented label="Instrument" value={kind} options={[["guitar", "Guitar"], ["bass", "Bass"]]} onChange={(k) => choose(k, 0)} />
        <label className="sr-only" htmlFor="tuning">Tuning</label>
        <select id="tuning" value={tuningIndex} onChange={(e) => choose(kind, Number(e.target.value))}
          className="h-11 rounded-md border bg-card px-3 text-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50">
          {TUNER_TUNINGS[kind].map(([name, t], i) => <option key={name} value={i}>{name} ({t.map(label).join(" ")})</option>)}
        </select>
      </div>

      <section aria-label="Reading" className="flex flex-col items-center gap-6 rounded-2xl border bg-card px-6 py-10">
        <p className={cn("font-display text-8xl leading-none transition-opacity duration-200", fresh ? "opacity-100" : "opacity-40")} aria-hidden>
          {heard ? label(heard) : "–"}
        </p>
        <div className="relative h-12 w-full max-w-md" aria-hidden>
          <div className="absolute inset-x-0 top-1/2 h-px bg-border" />
          {[-50, -25, 0, 25, 50].map((c) => <div key={c} className="absolute top-3 h-6 w-px bg-border" style={{ left: `${50 + c}%` }} />)}
          <div className="absolute inset-y-0 rounded-md bg-success/15" style={{ left: `${50 - IN_TUNE}%`, width: `${IN_TUNE * 2}%` }} />
          <div className={cn("absolute inset-y-0 w-1 -translate-x-1/2 rounded-full transition-[left,background-color] duration-150 motion-reduce:transition-none", inTune ? "bg-success" : "bg-primary", !fresh && "opacity-40")}
            style={{ left: `${50 + needle}%` }} />
        </div>
        <p role="status" aria-live="polite" className={cn("flex min-h-7 items-center gap-2 text-lg", inTune ? "text-success" : "text-muted-foreground")}>
          {inTune && <Check className="size-5" aria-hidden />}
          {advice}
          {cents !== undefined && !inTune && <span className="tabular-nums">({cents > 0 ? "+" : "−"}{Math.abs(Math.round(cents))} cents)</span>}
          {target !== undefined && <span className="sr-only">, string {tuning[target]}</span>}
        </p>
      </section>

      <div className="flex flex-col gap-3">
        <p className="text-sm text-muted-foreground">{locked === undefined ? "The tuner finds the string by itself. Tap a string to hear its note and tune only that one." : "Tuning one string. Tap it again to go back to automatic."}</p>
        <div role="group" aria-label="Strings, low to high" className="flex flex-wrap gap-2">
          {tuning.map((p, string) => (
            <button key={`${p}${string}`} type="button" aria-pressed={locked === string} aria-label={`${label(p)} string (${p}): play its note`}
              onClick={() => { setLocked(locked === string ? undefined : string); playNotes([midi(p)], 2, kind === "bass" ? "bass" : undefined); }}
              className={cn("flex size-12 flex-col items-center justify-center rounded-full border text-lg font-medium outline-none transition-colors duration-150 focus-visible:ring-[3px] focus-visible:ring-ring/50",
                target === string && fresh ? (inTune ? "border-success bg-success/15" : "border-primary bg-primary/15") : "bg-card",
                locked === string && "ring-2 ring-primary")}>
              {label(p)}<span className="text-[10px] text-muted-foreground">{p.replace(/^\D+/, "")}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col items-start gap-3">
        {listening
          ? <Button size="lg" variant="secondary" onClick={() => stop.current?.()}><MicOff aria-hidden />Stop</Button>
          : <Button size="lg" onClick={start}><Mic aria-hidden />Start tuner</Button>}
        {error && <p role="alert" className="text-destructive">{error}</p>}
        <p className="text-sm text-muted-foreground">Uses your microphone only while it is on. The sound is analysed on your device; nothing is recorded or uploaded.</p>
      </div>
    </div>
  );
}
