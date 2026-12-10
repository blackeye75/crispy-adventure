"use client";

import { Minus, Pause, Pencil, Play, Plus } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { arrange, CHORD_CHOICES, GROOVES, JAM_PROGRESSIONS, jamView, scalePositions, type BandPart, type BassSound } from "@/core/instruments/band";
import { BASS_TUNING, STANDARD_TUNING } from "@/core/instruments/fretboard";
import { parseNumeral } from "@/core/theory/keys";
import { resolveCanvas } from "@/core/instruments/resolveCanvas";
import { INSTRUMENT_NAMES, type Instrument } from "@/core/schemas/api";
import { glyphs, respellRoot, rootChoices } from "@/core/theory/notes";
import { SCALES, scaleIntervals, type ScaleId } from "@/core/theory/scales";
import { playBand, playNotes, preloadAudio, setBpm as setAudioBpm, stopAudio } from "@/features/audio/engine";
import { InstrumentView, lessonState } from "@/features/lesson-player/InstrumentView";
import { Button } from "@/components/ui/button";
import { Segmented } from "@/components/ui/segmented";
import { cn } from "@/lib/utils";

const field = "h-11 rounded-md border bg-card px-3 text-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50";
const DRUMS: BandPart[] = ["kick", "snare", "clap", "hat", "open", "tom"];
const FRETS = 15;
const PART_NAMES = [["drums", "Drums"], ["bass", "Bass"], ["chords", "Chords"]] as const;
type Lane = (typeof PART_NAMES)[number][0];

/**
 * A backing band to improvise over: a drum groove, a bass line (808 or bass guitar) and chords, looping a progression.
 * The instrument shows the scale to play, with the tones of the chord sounding now lit up.
 */
export function JamRoom() {
  const [grooveId, setGrooveId] = useState(GROOVES[0].id);
  const groove = GROOVES.find((g) => g.id === grooveId)!;
  const [root, setRoot] = useState(groove.root);
  const [numerals, setNumerals] = useState(groove.numerals);
  const [scale, setScale] = useState<ScaleId>(groove.scale);
  const [bpm, setBpm] = useState(groove.bpm);
  const [bassSound, setBassSound] = useState<BassSound>(groove.bassSound);
  const [lanes, setLanes] = useState<Set<Lane>>(new Set(["drums", "bass", "chords"]));
  const [hidden, setHidden] = useState(false); // ear practice: chord names hidden until tapped
  const [revealed, setRevealed] = useState<Set<number>>(new Set());
  const [instrument, setInstrument] = useState<Instrument>("guitar");
  const [playing, setPlaying] = useState(false);
  const [bar, setBar] = useState(0); // bar of the loop; a short progression repeats, so its chord is bar % numerals.length
  const [fills, setFills] = useState(true);
  const [countIn, setCountIn] = useState(false);
  const [editing, setEditing] = useState(false);
  const [box, setBox] = useState(""); // "" = whole neck, else "from-to" frets

  const arrangement = useMemo(() => arrange(groove, root, numerals, { fills }), [groove, root, numerals, fills]);
  const lowest = (instrument === "bass" ? BASS_TUNING : STANDARD_TUNING)[0];
  const positions = instrument === "piano" ? [] : scalePositions(root, scaleIntervals(scale), lowest, FRETS);
  const [fromFret, toFret] = box.split("-").map(Number);
  const position = box && instrument !== "piano" ? { fromFret, toFret } : undefined;
  const resolved = useMemo(() => resolveCanvas(lessonState({ root, show: { kind: "scale", scale }, labels: "notes", frets: FRETS, position }, instrument)), [root, scale, instrument, fromFret, toFret]); // eslint-disable-line react-hooks/exhaustive-deps
  const current = arrangement.bars[Math.min(Math.max(bar, 0), arrangement.bars.length - 1)];
  const chordIndex = Math.max(bar, 0) % numerals.length;
  const counting = playing && bar < 0; // the count-in bar: no chord is playing yet
  const markers = jamView(resolved, root, hidden && !revealed.has(chordIndex) ? undefined : current);

  useEffect(() => {
    preloadAudio();
    return stopAudio;
  }, []);

  /** Start (or restart, after a change) the band with these settings. */
  const play = (settings: { arr?: typeof arrangement; sound?: BassSound; on?: Set<Lane>; count?: boolean } = {}) => {
    const on = settings.on ?? lanes;
    const parts = new Set<BandPart>([...(on.has("drums") ? DRUMS : []), ...(on.has("bass") ? ["bass" as const] : []), ...(on.has("chords") ? ["chords" as const] : [])]);
    setPlaying(true);
    if (settings.count ?? countIn) setBar(-1);
    playBand(settings.arr ?? arrangement, { bpm, parts, bassSound: settings.sound ?? bassSound, countIn: settings.count ?? countIn, onBar: setBar, onEnd: () => setPlaying(false) });
  };
  const stop = () => {
    stopAudio();
    setPlaying(false);
  };
  /** A change to the music restarts the band if it was playing. */
  const retune = (next: { root?: string; numerals?: string[]; fills?: boolean }) => {
    const arr = arrange(groove, next.root ?? root, next.numerals ?? numerals, { fills: next.fills ?? fills });
    setBar(0);
    setRevealed(new Set());
    if (playing) play({ arr, count: false }); // no count-in when the band is already going
  };
  const editChords = (next: string[]) => {
    setNumerals(next);
    retune({ numerals: next });
  };

  const chooseGroove = (id: string) => {
    const g = GROOVES.find((x) => x.id === id)!;
    setGrooveId(id);
    setRoot(g.root);
    setNumerals(g.numerals);
    setScale(g.scale);
    setBpm(g.bpm);
    setAudioBpm(g.bpm);
    setBassSound(g.bassSound);
    setBox("");
    if (playing) stop(); // a new groove has its own tempo and sound: start it fresh
    setBar(0);
    setRevealed(new Set());
  };
  const progressionId = numerals.join("-");
  const progressions = [{ name: `${groove.name}: ${groove.numerals.join("–")}`, numerals: groove.numerals, scale: groove.scale }, ...JAM_PROGRESSIONS.filter((p) => p.numerals.join("-") !== groove.numerals.join("-"))];
  const custom = !progressions.some((p) => p.numerals.join("-") === progressionId);
  const symbol = (numeral: string) => glyphs(parseNumeral(root, numeral).symbol);

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 p-4 pb-32 lg:p-8">
      <header className="flex flex-col gap-2">
        <h1 className="font-heading text-3xl">Jam room</h1>
        <p className="text-muted-foreground">Pick a groove and press play. Improvise with the notes shown: the bright ones belong to the chord playing now, so land on them when the chord changes.</p>
      </header>

      <div className="flex flex-wrap items-center gap-2">
        <select aria-label="Groove" className={field} value={grooveId} onChange={(e) => chooseGroove(e.target.value)}>
          {GROOVES.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
        </select>
        <select aria-label="Key" className={field} value={root} onChange={(e) => { setRoot(e.target.value); setBox(""); retune({ root: e.target.value }); }}>
          {rootChoices(scaleIntervals(scale)).map((r) => <option key={r} value={r}>Key of {glyphs(r)}</option>)}
        </select>
        <select aria-label="Progression" className={field} value={progressionId}
          onChange={(e) => {
            const p = progressions.find((x) => x.numerals.join("-") === e.target.value)!;
            const nextRoot = respellRoot(root, scaleIntervals(p.scale));
            setNumerals(p.numerals);
            setScale(p.scale);
            setRoot(nextRoot);
            setBox("");
            retune({ numerals: p.numerals, root: nextRoot });
          }}>
          {custom && <option value={progressionId}>Your chords: {numerals.join("–")}</option>}
          {progressions.map((p) => <option key={p.name} value={p.numerals.join("-")}>{p.name}</option>)}
        </select>
        <select aria-label="Scale to improvise with" className={field} value={scale} onChange={(e) => { const next = e.target.value as ScaleId; setScale(next); setBox(""); setRoot(respellRoot(root, scaleIntervals(next))); }}>
          {SCALES.map((s) => <option key={s.id} value={s.id}>Play: {s.name}</option>)}
        </select>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <ol aria-label="Chords" className="flex flex-wrap gap-2">
          {numerals.map((numeral, i) => {
            const shown = !hidden || revealed.has(i);
            const active = playing && !counting && i === chordIndex;
            return (
              <li key={i}>
                {editing ? (
                  <select aria-label={`Bar ${i + 1} chord`} className={cn(field, active && "border-primary")} value={numeral}
                    onChange={(e) => editChords(numerals.map((n, j) => (j === i ? e.target.value : n)))}>
                    {[...new Set([numeral, ...CHORD_CHOICES])].map((n) => <option key={n} value={n}>{symbol(n)} ({n})</option>)}
                  </select>
                ) : (
                  <button type="button" aria-current={active ? "step" : undefined}
                    aria-label={shown ? `Bar ${i + 1}: ${symbol(numeral)}` : `Bar ${i + 1}: hidden chord, tap to show`}
                    onClick={() => (shown ? playNotes(arrangement.events.find((e) => e.part === "chords" && e.at >= arrangement.bars[i].at)?.midis ?? []) : setRevealed(new Set(revealed).add(i)))}
                    className={cn("min-h-11 min-w-14 rounded-md border px-3 text-base tabular-nums outline-none transition-colors duration-150 focus-visible:ring-[3px] focus-visible:ring-ring/50",
                      active ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:bg-secondary")}>
                    {shown ? symbol(numeral) : "?"}
                  </button>
                )}
              </li>
            );
          })}
        </ol>
        {editing && (
          <>
            <Button variant="ghost" size="icon" aria-label="Add a bar" disabled={numerals.length >= 16} onClick={() => editChords([...numerals, numerals.at(-1)!])}><Plus /></Button>
            <Button variant="ghost" size="icon" aria-label="Remove the last bar" disabled={numerals.length <= 1} onClick={() => editChords(numerals.slice(0, -1))}><Minus /></Button>
          </>
        )}
        <Button variant={editing ? "secondary" : "ghost"} aria-pressed={editing} onClick={() => setEditing(!editing)}><Pencil aria-hidden />{editing ? "Done" : "Edit chords"}</Button>
      </div>

      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Segmented label="Instrument" value={instrument} options={INSTRUMENT_NAMES} onChange={(next) => { setInstrument(next); setBox(""); }} />
          {positions.length > 0 && (
            <select aria-label="Position on the neck" className={field} value={box} onChange={(e) => setBox(e.target.value)}>
              <option value="">Whole neck</option>
              {positions.map(([a, b]) => <option key={a} value={`${a}-${b}`}>Frets {a}–{b}</option>)}
            </select>
          )}
        </div>
        <InstrumentView instrument={instrument} markers={markers} frets={FRETS} position={position} onNoteTap={(m) => playNotes([m.midi], undefined, instrument === "bass" ? "bass" : undefined)} />
        <p className="text-sm text-muted-foreground">
          {hidden && !revealed.has(chordIndex) ? "Chord names are hidden: listen for the change, name it, then tap the ? to check." : <>Now: <strong className="text-foreground">{glyphs(current.symbol)}</strong>. Scale: {glyphs(root)} {SCALES.find((s) => s.id === scale)!.name}.</>}
        </p>
      </div>

      <div role="group" aria-label="Playback" className="fixed inset-x-0 bottom-0 z-10 flex items-center gap-2 overflow-x-auto border-t bg-background px-4 py-2 lg:static lg:flex-wrap lg:rounded-xl lg:border lg:bg-card lg:px-6 lg:py-3">
        <Button onClick={() => (playing ? stop() : play())} aria-label={playing ? "Stop" : "Play"} className="shrink-0">
          {playing ? <Pause /> : <Play />}
          <span className="max-sm:hidden">{playing ? "Stop" : "Play"}</span>
        </Button>
        <label className="flex shrink-0 items-center gap-2 text-sm tabular-nums">
          <span aria-hidden>{groove.beats === 2 ? "♩." : "♩"} {bpm}</span>
          <input type="range" aria-label="Tempo in beats per minute" min={50} max={160} step={2} value={bpm} className="h-11 w-24 accent-primary sm:w-36"
            onChange={(e) => { const next = Number(e.target.value); setBpm(next); setAudioBpm(next); }} />
        </label>
        <div role="group" aria-label="Parts" className="flex shrink-0 gap-1">
          {PART_NAMES.map(([lane, name]) => (
            <Button key={lane} variant={lanes.has(lane) ? "secondary" : "ghost"} aria-pressed={lanes.has(lane)} className="shrink-0"
              onClick={() => { const on = new Set(lanes); if (on.has(lane)) on.delete(lane); else on.add(lane); setLanes(on); if (playing) play({ on }); }}>
              {name}
            </Button>
          ))}
        </div>
        <Segmented label="Bass sound" value={bassSound} options={[["808", "808"], ["bass", "Bass guitar"]]} onChange={(sound) => { setBassSound(sound); if (playing) play({ sound }); }} />
        <label className="flex min-h-11 shrink-0 items-center gap-2 text-sm">
          <input type="checkbox" className="size-5 accent-primary" checked={fills} onChange={(e) => { setFills(e.target.checked); retune({ fills: e.target.checked }); }} />
          Drum fill
        </label>
        <label className="flex min-h-11 shrink-0 items-center gap-2 text-sm">
          <input type="checkbox" className="size-5 accent-primary" checked={countIn} onChange={(e) => setCountIn(e.target.checked)} />
          Count-in
        </label>
        <label className="flex min-h-11 shrink-0 items-center gap-2 text-sm">
          <input type="checkbox" className="size-5 accent-primary" checked={hidden} onChange={(e) => { setHidden(e.target.checked); setRevealed(new Set()); }} />
          Hide chord names
        </label>
      </div>
      <p className="sr-only" aria-live="polite">{playing && (!hidden || revealed.has(chordIndex)) ? `Now ${glyphs(current.symbol)}` : ""}</p>
    </div>
  );
}
