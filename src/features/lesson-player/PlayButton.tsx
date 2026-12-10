"use client";

import { Play, Square } from "lucide-react";
import { useEffect, useState } from "react";
import type { BandEvent } from "@/core/instruments/band";
import type { PlaybackStep } from "@/core/instruments/resolveCanvas";
import { playSteps, stopAudio, type SoundKind } from "@/features/audio/engine";
import { Button } from "@/components/ui/button";

type Props = {
  steps: PlaybackStep[];
  label: string;
  bpm?: number;
  loop?: boolean;
  /** The click to play underneath, if any. */
  metronome?: { every: number; accent: number };
  /** Which step is sounding, in time with the audio; undefined when playback ends. */
  onStep?: (index: number | undefined) => void;
  variant?: "default" | "secondary";
  /** The notes sounding right now, in time with the audio; empty when playback ends. */
  onSounding?: (midis: number[]) => void;
  /** "bass" plays the part on the bass voice. */
  sound?: SoundKind;
  /** Drums to play along with the steps. */
  drums?: BandEvent[];
  /** Seconds the steps sit behind the drums (negative: ahead). */
  pocket?: number;
};

/** Plays a sequence. Starting another one, or leaving the screen, stops it. */
export function PlayButton({ steps, label, bpm = 90, loop, metronome, variant = "secondary", onSounding, onStep, sound, drums, pocket }: Props) {
  const [playing, setPlaying] = useState(false);
  useEffect(() => stopAudio, []);

  const toggle = () => {
    if (playing) return stopAudio();
    setPlaying(true);
    playSteps(steps, {
      bpm,
      loop,
      metronome,
      sound,
      drums,
      pocket,
      onStep: (i) => {
        onSounding?.(steps[i].midis);
        onStep?.(i);
      },
      onEnd: () => {
        setPlaying(false);
        onSounding?.([]);
        onStep?.(undefined);
      },
    });
  };

  return (
    <Button variant={variant} size="lg" onClick={toggle} aria-pressed={playing} className="h-auto min-h-12 justify-start py-3 text-left whitespace-normal">
      {playing ? <Square /> : <Play />}
      {label}
    </Button>
  );
}
