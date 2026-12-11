// Audio engine. Tone.js is loaded lazily and the audio context starts on the first user gesture;
// nothing here runs during first paint.
import type { Arrangement, BandEvent, BandPart, BassSound } from "@/core/instruments/band";
import type { PlaybackStep } from "@/core/instruments/resolveCanvas";

type Tone = typeof import("tone");
type Voice = { triggerAttackRelease(notes: number[], duration: number | number[], time?: number, velocity?: number): unknown };
type Engine = { Tone: Tone; voice: Voice; click: Voice };
/** Which voice plays: the default (piano samples or a synth) or the bass. */
export type SoundKind = "bass";

let loading: Promise<Engine> | undefined;
let bassLoading: Promise<Voice> | undefined;
let bandLoading: Promise<Band> | undefined;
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
  /** Drums to play with the steps (a lesson play-along's groove). */
  drums?: BandEvent[];
  /** Seconds the steps sit behind the drums (negative: ahead of them). For hearing the pocket. */
  pocket?: number;
};

/** Play a sequence on the transport. Replaces whatever was playing. */
export function playSteps(steps: PlaybackStep[], { bpm, loop = false, metronome, onStep, onEnd, sound, drums, pocket = 0 }: PlayOptions) {
  stopAudio(); // ends whatever else was playing, and tells it so
  const id = ++run;
  endCurrent = onEnd;
  Promise.all([ready(sound), drums?.length ? loadBand() : undefined]).then(([{ Tone, voice, click }, band]) => {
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
      }, at + Math.max(pocket, 0));
      at += step.beats * beat;
    });
    if (band && drums) scheduleBand(Tone, voice, band, undefined, { events: drums, beats: at / beat, barBeats: 4, countIn: [], bars: [] }, ALL_DRUMS, beat, Math.max(-pocket, 0));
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

type Hit = (duration: number, time: number, velocity: number, midi?: number) => void;
type Band = Record<Exclude<BandPart, "bass" | "chords"> | "808", Hit>;
const DRUM_FILES = ["kick", "snare", "clap", "hat", "open", "tom"] as const;
const ALL_DRUMS: ReadonlySet<BandPart> = new Set(DRUM_FILES);

/** Drums (recorded samples, synth if they fail to load) and the 808, made the first time the jam band plays. */
function loadBand(): Promise<Band> {
  return (bandLoading ??= load().then(async ({ Tone }): Promise<Band> => {
    const out = new Tone.Gain(0.9).toDestination();
    // An 808: a sine that drops in pitch at the start and rings long, with a little drive so phone speakers can hear it.
    const eight = new Tone.MembraneSynth({ pitchDecay: 0.02, octaves: 1.5, oscillator: { type: "sine" }, envelope: { attack: 0.003, decay: 1.4, sustain: 0.5, release: 0.4 }, volume: -2 })
      .connect(new Tone.Distortion(0.25).connect(out));
    const eightHit: Hit = (d, t, v, m = 36) => eight.triggerAttackRelease(hz(m), d, t, v);

    // Recorded drums: kick.mp3, snare.mp3, clap.mp3, hat.mp3, open.mp3 and tom.mp3 in one folder.
    // Default: FreePats synthesizer percussion (CC0), public/samples/drums.
    const baseUrl = process.env.NEXT_PUBLIC_DRUM_SAMPLES_URL || "/samples/drums/";
    {
      const players = await new Promise<InstanceType<Tone["Players"]> | undefined>((resolve) => {
        const p: InstanceType<Tone["Players"]> = new Tone.Players({ urls: Object.fromEntries(DRUM_FILES.map((d) => [d, `${d}.mp3`])), baseUrl, onload: () => resolve(p), onerror: () => resolve(undefined) }).connect(out);
      });
      if (players) {
        // Velocity sets the drum's volume at the hit, so accents stay louder.
        const sample = (d: (typeof DRUM_FILES)[number]): Hit => (_d, t, v = 1) => {
          const p = players.player(d);
          p.volume.setValueAtTime(Tone.gainToDb(v), t);
          p.start(t);
        };
        return { kick: sample("kick"), snare: sample("snare"), clap: sample("clap"), hat: sample("hat"), open: sample("open"), tom: sample("tom"), "808": eightHit };
      }
    }

    // Synth drums: used when the samples cannot load.
    const kick = new Tone.MembraneSynth({ pitchDecay: 0.04, octaves: 6, envelope: { attack: 0.001, decay: 0.35, sustain: 0, release: 0.1 }, volume: -4 }).connect(out);
    const tom = new Tone.MembraneSynth({ pitchDecay: 0.08, octaves: 2, envelope: { attack: 0.001, decay: 0.3, sustain: 0, release: 0.1 }, volume: -8 }).connect(out);
    const snare = new Tone.NoiseSynth({ noise: { type: "white" }, envelope: { attack: 0.001, decay: 0.16, sustain: 0 }, volume: -14 }).connect(new Tone.Filter(1800, "highpass").connect(out));
    const clap = new Tone.NoiseSynth({ noise: { type: "pink" }, envelope: { attack: 0.002, decay: 0.2, sustain: 0 }, volume: -10 }).connect(new Tone.Filter(1200, "bandpass").connect(out));
    const metal = (decay: number, volume: number) => new Tone.MetalSynth({ envelope: { attack: 0.001, decay, release: 0.01 }, harmonicity: 5.1, modulationIndex: 32, resonance: 6000, octaves: 1.5, volume }).connect(out);
    const hat = metal(0.04, -30);
    const open = metal(0.3, -32);
    return {
      kick: (d, t, v) => kick.triggerAttackRelease("C1", d, t, v),
      tom: (d, t, v) => tom.triggerAttackRelease("G2", d, t, v),
      snare: (d, t, v) => snare.triggerAttackRelease(d, t, v),
      clap: (d, t, v) => clap.triggerAttackRelease(d, t, v),
      hat: (d, t, v) => hat.triggerAttackRelease(400, d, t, v),
      open: (d, t, v) => open.triggerAttackRelease(400, d, t, v),
      "808": eightHit,
    };
  }).catch((err) => {
    bandLoading = undefined;
    throw err;
  }));
}

export type BandOptions = {
  bpm: number;
  /** The parts to play; the others are left out. */
  parts: ReadonlySet<BandPart>;
  bassSound: BassSound;
  /** One bar of clicks before the band comes in. */
  countIn?: boolean;
  /** Called in time with the audio as each bar starts. */
  onBar: (index: number) => void;
  onEnd: () => void;
};

/** Schedule an arrangement's events on the transport, `offset` seconds in. Shared by the jam band and lesson play-alongs. */
function scheduleBand(Tone: Tone, voice: Voice, band: Band, bass: Voice | undefined, arrangement: Arrangement, parts: ReadonlySet<BandPart>, beat: number, offset = 0) {
  const transport = Tone.getTransport();
  for (const e of arrangement.events) {
    if (!parts.has(e.part)) continue;
    const seconds = e.beats * beat;
    transport.schedule((time) => {
      if (e.part === "chords") voice.triggerAttackRelease(e.midis.map(hz), seconds * 0.95, time, e.velocity);
      else if (e.part === "bass") {
        if (bass) bass.triggerAttackRelease(e.midis.map(hz), seconds * 0.9, time, e.velocity);
        else band["808"](seconds * 0.95, time, e.velocity, e.midis[0]);
      } else band[e.part](seconds, time, e.velocity);
    }, offset + e.at * beat);
  }
}

/** Loop an arrangement until stopped. Replaces whatever was playing. */
export function playBand(arrangement: Arrangement, { bpm, parts, bassSound, countIn = false, onBar, onEnd }: BandOptions) {
  stopAudio();
  const id = ++run;
  endCurrent = onEnd;
  Promise.all([load(), loadBand(), bassSound === "bass" && parts.has("bass") ? loadBass() : undefined]).then(([{ Tone, voice, click }, band, bass]) => {
    if (id !== run) return;
    const transport = Tone.getTransport();
    const draw = Tone.getDraw();
    transport.stop();
    transport.cancel();
    transport.bpm.value = bpm;
    const beat = 60 / bpm;
    const lead = countIn ? arrangement.barBeats * beat : 0;
    arrangement.countIn.forEach((at, i) => countIn && transport.schedule((time) => click.triggerAttackRelease([hz(i === 0 ? 96 : 84)], 0.03, time), at * beat));
    scheduleBand(Tone, voice, band, bass, arrangement, parts, beat, lead);
    arrangement.bars.forEach((bar, i) => transport.schedule((time) => draw.schedule(() => id === run && onBar(i), time), lead + bar.at * beat));
    transport.loop = true;
    transport.loopStart = lead; // the count-in plays once, then the loop
    transport.loopEnd = lead + arrangement.beats * beat;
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
