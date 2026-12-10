import { midi } from "../theory/notes";

const BLACK = new Set([1, 3, 6, 8, 10]);

export type Key = {
  midi: number;
  black: boolean;
  /** In white-key widths from the left edge: a white key's left side, a black key's centre. */
  x: number;
};

/** Keys of a keyboard between two pitches, inclusive ("E2" to "E6"). */
export function keyboardKeys(from: string, to: string): Key[] {
  const keys: Key[] = [];
  let whites = 0;
  for (let m = midi(from); m <= midi(to); m++) {
    const black = BLACK.has(m % 12);
    keys.push({ midi: m, black, x: whites });
    if (!black) whites++;
  }
  return keys;
}

/**
 * The key pressed in one MIDI message, or null if the message is anything else.
 * Note-on is status 0x90–0x9F; a note-on with velocity 0 is a key release, as many keyboards send it.
 */
export function midiKeyPressed(data: ArrayLike<number>): number | null {
  const [status = 0, key = 0, velocity = 0] = Array.from(data);
  return (status & 0xf0) === 0x90 && velocity > 0 ? key : null;
}
