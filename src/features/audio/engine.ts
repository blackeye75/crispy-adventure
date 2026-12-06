// Audio engine. Tone.js is loaded lazily and the audio context starts on the first user gesture;
// nothing here runs during first paint.
import type { PlaybackStep } from "@/core/instruments/resolveCanvas";

type Tone = typeof import("tone");
type Voice = { triggerAttackRelease(notes: number[], duration: number | number[], time?: number, velocity?: number): unknown };
type Engine = { Tone: Tone; voice: Voice; click: Voice };
/** Which voice plays: the default (piano samples or a synth) or the bass. */
export type SoundKind = "bass";

let loading: Promise<Engine> | undefined;
let bassLoading: Promise<Voice> | undefined;
let engine: Engine | undefined;
let muted = false;
let endCurrent: (() => void) | undefined; // onEnd of whatever is playing
let run = 0; // bumped on every play/stop so a slow load cannot start stale playback

const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12); // A4 = 440 Hz

// Sample set layout: one file every minor third, named A2.mp3, C3.mp3, Ds3.mp3, Fs3.mp3 ...
const SAMPLES = Object.fromEntries(
  [1, 2, 3, 4, 5, 6].flatMap((o) => [[`A${o}`, `A${o}.mp3`], [`C${o + 1}`, `C${o + 1}.mp3`], [`D#${o + 1}`, `Ds${o + 1}.mp3`], [`F#${o + 1}`, `Fs${o + 1}.mp3`]]),
);

// Bass sample set layout (the tonejs-instruments electric bass): one file every minor third from C#1 to G4,
// named Cs1.mp3, E1.mp3, G1.mp3, As1.mp3 ... Notes between samples are pitched from the nearest one.
const BASS_SAMPLES = Object.fromEntries(
  [1, 2, 3, 4].flatMap((o) => [[`C#${o}`, `Cs${o}.mp3`], [`E${o}`, `E${o}.mp3`], [`G${o}`, `G${o}.mp3`], [`A#${o}`, `As${o}.mp3`]]),
);

/** Fetch the Tone.js chunk ahead of the first tap, so the tap itself can start audio at once. */
export function preloadAudio() {
  void import("tone");
}

function load(): Promise<Engine> {
  return (loading ??= (async () => {
    const Tone = await import("tone");
    await Tone.start();
    const synth = () =>
      new Tone.PolySynth(Tone.Synth, {
        oscillator: { type: "triangle" },
        envelope: { attack: 0.005, decay: 0.3, sustain: 0.2, release: 0.8 },
        volume: -8,
      }).toDestination();
    // shortcut: with no sample set configured this is a plain synth, not a real instrument.
    // Set NEXT_PUBLIC_SAMPLES_URL to a hosted sample folder (see SAMPLES) before sharing publicly.
    const baseUrl = process.env.NEXT_PUBLIC_SAMPLES_URL;
    const voice: Voice = baseUrl
      ? await new Promise<Voice>((resolve) => {
          const sampler = new Tone.Sampler({
            urls: SAMPLES,
            baseUrl,
            release: 1,
            onload: () => resolve(sampler),
            onerror: () => resolve(synth()),
          }).toDestination();
        })
      : synth();
    const click = new Tone.Synth({ envelope: { attack: 0.001, decay: 0.05, sustain: 0, release: 0.01 }, volume: -10 }).toDestination();
    Tone.getDestination().mute = muted;
    engine = { Tone, voice, click: { triggerAttackRelease: (n, d, t) => click.triggerAttackRelease(n[0], Array.isArray(d) ? d[0] : d, t) } };
    return engine;
  })().catch((err) => {
    loading = undefined; // retry on the next tap
    throw err;
  }));
}

/** The bass voice, loaded the first time a bass part plays. */
function loadBass(): Promise<Voice> {
  return (bassLoading ??= load().then(async ({ Tone }) => {
    // shortcut: with no bass sample set this is a synth bass (a filtered sawtooth that closes like a plucked string),
    // not a recorded bass. Set NEXT_PUBLIC_BASS_SAMPLES_URL to a hosted folder (see BASS_SAMPLES) for the real sound.
    const synth = () =>
      new Tone.PolySynth(Tone.MonoSynth, {
        oscillator: { type: "sawtooth" },
        filter: { type: "lowpass", rolloff: -24, Q: 1 },
        envelope: { attack: 0.004, decay: 0.6, sustain: 0.35, release: 0.25 },
        filterEnvelope: { attack: 0.004, decay: 0.3, sustain: 0.15, release: 0.25, baseFrequency: 90, octaves: 3.5 },
        volume: -10,
      }).toDestination();
    const baseUrl = process.env.NEXT_PUBLIC_BASS_SAMPLES_URL;
    if (!baseUrl) return synth();
    return new Promise<Voice>((resolve) => {
      const sampler = new Tone.Sampler({ urls: BASS_SAMPLES, baseUrl, release: 0.4, onload: () => resolve(sampler), onerror: () => resolve(synth()) }).toDestination();
    });
  }).catch((err) => {
    bassLoading = undefined;
    throw err;
  }));
}

/** The engine with the voice for this kind of sound. */
const ready = (sound?: SoundKind) => (sound === "bass" ? Promise.all([load(), loadBass()]).then(([e, bass]) => ({ ...e, voice: bass })) : load());

const report = (err: unknown) => console.error("Audio unavailable", err);

/** Play one note or a chord now. */
export function playNotes(midis: number[], seconds = 0.8, sound?: SoundKind) {
  ready(sound).then(({ voice }) => voice.triggerAttackRelease(midis.map(hz), seconds), report);
}

export type PlayOptions = {
  bpm: number;
  loop?: boolean;
  /** A click every `every` beats; each `accent`-th click is higher (the first beat of the bar). */
  metronome?: { every: number; accent: number };
  /** Called in time with the audio as each step sounds. */
  onStep: (index: number) => void;
  /** Called once when the sequence finishes or is stopped or replaced. */
  onEnd: () => void;
  /** "bass" for a bass part; otherwise the default voice. */
  sound?: SoundKind;
};

/** Play a sequence on the transport. Replaces whatever was playing. */
export function playSteps(steps: PlaybackStep[], { bpm, loop = false, metronome, onStep, onEnd, sound }: PlayOptions) {
  stopAudio(); // ends whatever else was playing, and tells it so
  const id = ++run;
  endCurrent = onEnd;
  ready(sound).then(({ Tone, voice, click }) => {
    if (id !== run) return;
    const transport = Tone.getTransport();
    const draw = Tone.getDraw();
    transport.stop();
    transport.cancel();
    transport.bpm.value = bpm;
    const beat = 60 / bpm;
    let at = 0;
    steps.forEach((step, i) => {
      transport.schedule((time) => {
        if (step.midis.length) voice.triggerAttackRelease(step.midis.map(hz), step.holds ? step.holds.map((b) => b * beat * 0.95) : step.beats * beat * 0.95, time, step.velocity);
        draw.schedule(() => id === run && onStep(i), time);
      }, at);
      at += step.beats * beat;
    });
    for (let n = 0; metronome && n * metronome.every * beat < at - 0.001; n++) {
      transport.schedule((time) => click.triggerAttackRelease([hz(n % metronome.accent === 0 ? 96 : 84)], 0.03, time), n * metronome.every * beat);
    }
    transport.loop = loop;
    transport.loopStart = 0;
    transport.loopEnd = at;
    if (!loop) {
      transport.schedule((time) => draw.schedule(() => id === run && stopAudio(), time), at);
    }
    transport.start("+0.05");
  }, report);
}

/** Stop playback. The sequence that was playing gets its onEnd call. */
export function stopAudio() {
  run++;
  const end = endCurrent;
  endCurrent = undefined;
  end?.();
  if (!engine) return;
  const transport = engine.Tone.getTransport();
  transport.stop();
  transport.cancel();
}

/** Change tempo while playing. */
export function setBpm(bpm: number) {
  if (engine) engine.Tone.getTransport().bpm.value = bpm;
}

export function setMuted(value: boolean) {
  muted = value;
  if (engine) engine.Tone.getDestination().mute = value;
}
