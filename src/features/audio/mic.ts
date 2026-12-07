import { detectPitch } from "@/core/instruments/tuner";

export type PitchRange = { minHz: number; maxHz: number };

/** Detector ranges by instrument. The piano range stops where drills stop; its lowest keys are rarely asked for. */
export const MIC_RANGE = { guitar: { minHz: 60, maxHz: 1400 }, bass: { minHz: 27, maxHz: 700 }, piano: { minHz: 27, maxHz: 1400 } } satisfies Record<string, PitchRange>;

/**
 * Opens the microphone and reports a pitch reading about 20 times a second (null for silence or noise).
 * Must start from a tap. Sound is analysed on the device and never recorded or sent.
 * Resolves to a function that stops listening; rejects with a message a learner can act on.
 */
export async function listenToMic(range: () => PitchRange, onReading: (hz: number | null, now: number) => void): Promise<() => void> {
  if (!navigator.mediaDevices?.getUserMedia) throw new Error("This browser cannot use a microphone. Try Chrome, Safari or Firefox.");
  let stream: MediaStream;
  try {
    // raw sound: voice processing would filter out the low strings
    stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
  } catch {
    throw new Error("Microphone access was blocked. Allow it in your browser's site settings, then try again.");
  }
  const context = new AudioContext();
  const analyser = context.createAnalyser();
  analyser.fftSize = 4096; // holds two periods of B0, the lowest string on a 5-string bass
  context.createMediaStreamSource(stream).connect(analyser);
  const buffer = new Float32Array(analyser.fftSize);
  let frame = 0, last = 0;
  const tick = (now: number) => {
    frame = requestAnimationFrame(tick);
    if (now - last < 50) return; // about 20 readings a second is plenty, and keeps phones cool
    last = now;
    analyser.getFloatTimeDomainData(buffer);
    onReading(detectPitch(buffer, context.sampleRate, range())?.hz ?? null, now);
  };
  frame = requestAnimationFrame(tick);
  return () => {
    cancelAnimationFrame(frame);
    stream.getTracks().forEach((t) => t.stop());
    void context.close();
  };
}
