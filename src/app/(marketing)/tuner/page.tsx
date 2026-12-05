import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/ui/logo";
import { Tuner } from "@/features/tuner/Tuner";

export const metadata: Metadata = {
  title: "Free guitar and bass tuner · Fretkey",
  description: "Tune your guitar or bass with your microphone. Standard, drop D, E♭, DADGAD, open G and 5-string bass. Free, no sign-up.",
};

// Free and public: no sign-in, no database. Works in landing-only mode too.
export default function TunerPage() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-10 px-4 py-8 sm:px-6 sm:py-12">
      <Link href="/" className="flex w-fit items-center gap-2 font-display text-xl"><Logo />Fretkey</Link>
      <div className="flex flex-col gap-3">
        <h1 className="text-4xl sm:text-5xl">Tuner</h1>
        <p className="text-lg text-muted-foreground">For guitar and bass. Tap Start, play one string, and turn the peg until the line sits in the middle.</p>
      </div>
      <Tuner />
    </main>
  );
}
