import type { Metadata } from "next";
import Link from "next/link";
import { JamRoom } from "@/features/jam/JamRoom";

export const metadata: Metadata = { title: "Jam room · Fretkey" };

export default function JamPage() {
  return (
    <main className="flex-1">
      <p className="mx-auto w-full max-w-5xl px-4 pt-6 text-sm lg:px-8"><Link href="/practice" className="text-muted-foreground underline underline-offset-4 hover:text-foreground">Back to the Theory Canvas</Link></p>
      <JamRoom />
    </main>
  );
}
