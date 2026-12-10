import { midiKeyPressed } from "@/core/instruments/keyboard";

/**
 * One MIDI connection for the whole session: once a learner connects a keyboard, every drill after it hears it.
 * Web MIDI exists in Chrome, Edge and Firefox; Safari and iPhones have none, so callers hide the option there.
 */
let access: MIDIAccess | undefined;
const keyListeners = new Set<(key: number) => void>();
const statusListeners = new Set<() => void>();

export const midiAvailable = () => typeof navigator !== "undefined" && "requestMIDIAccess" in navigator;

/** "unsupported", "off" (not connected yet), or the connected keyboards' names joined ("" when none is plugged in). */
export function midiStatus(): string {
  if (!midiAvailable()) return "unsupported";
  if (!access) return "off";
  return [...access.inputs.values()].filter((i) => i.state === "connected").map((i) => i.name || "MIDI keyboard").join(", ");
}

function attachInputs(a: MIDIAccess) {
  a.inputs.forEach((input) => {
    input.onmidimessage = (e) => {
      const key = e.data ? midiKeyPressed(e.data) : null;
      if (key !== null) keyListeners.forEach((fn) => fn(key));
    };
  });
}

/** Must start from a tap: the browser may ask permission. Rejects with a message a learner can act on. */
export async function connectMidi(): Promise<void> {
  if (!midiAvailable()) throw new Error("This browser cannot use a MIDI keyboard. Try Chrome or Edge on a computer.");
  try {
    access ??= await navigator.requestMIDIAccess();
  } catch {
    throw new Error("MIDI access was blocked. Allow it in your browser's site settings, then try again.");
  }
  const a = access;
  attachInputs(a);
  a.onstatechange = () => {
    attachInputs(a); // a keyboard plugged in later
    statusListeners.forEach((fn) => fn());
  };
  statusListeners.forEach((fn) => fn());
}

/** Calls `fn` with the MIDI number of each key pressed. Returns the unsubscribe function. */
export function onMidiKey(fn: (key: number) => void): () => void {
  keyListeners.add(fn);
  return () => keyListeners.delete(fn);
}

export function onMidiStatus(fn: () => void): () => void {
  statusListeners.add(fn);
  return () => statusListeners.delete(fn);
}
