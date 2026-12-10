// Bass track B1, Groove and timing, Basic stage (docs/BASS.md).
// OWNER REVIEW: the few lines about the hands (how a note is stopped) are standard teaching written from memory;
// they are marked below and point to the technique track. These lessons also still need their demo videos.
// Muting is in B3.
import type { LessonInput } from "@/core/schemas/content";
import { audio, backing, bassShape, bassTab, bassTabSound, choice, ear, findOnBass, onBass, rhythm, seq, text, withDrums, bassPart } from "../helpers";

const base = { moduleSlug: "bass-groove-basic", track: "bass-groove", strand: "bass", isFree: false, version: 1, minutes: 6 } as const;
const EM = "E3 G3 B3";
const A = "A3 C#4 E4";
const D = "D4 F#4 A4";
/** A bar of four: the same tab note on every quarter or eighth. */
const quarters = (note: string) => Array(4).fill(`${note}/q`).join(" ");
const eighths = (note: string) => Array(8).fill(`${note}/8`).join(" ");
/** The rock beat's kick as a bass line: 1, 3 and the "and" of 3, resting on 4. */
const LOCK = (note: string) => `${note}/h ${note}/8 ${note}/8 r/q`;

export const bassGrooveBasic: LessonInput[] = [
  {
    ...base,
    slug: "what-the-bass-does",
    title: "What the bass does in a band",
    order: 1,
    concepts: ["bass-role"],
    needs: ["pulse-and-tempo"],
    steps: [
      { kind: "understand", blocks: [text(`The bass is the lowest instrument in the band, and it does two jobs at once.

- **Rhythm.** The bass plays with the drums. Together they are the floor everyone else stands on.
- **Harmony.** The bass usually plays the **root** of each chord: the note the chord is named after. Your ear hears the lowest note first and takes it as the chord's foundation.

That is why a band without bass sounds thin, even when the guitar and piano play the same chords. The bass is the **bridge between the drums and the chords**.

**Your strings.** A standard bass has four strings, tuned **E A D G** from the thickest to the thinnest. They are the same notes as the lowest four strings of a guitar, one octave lower.

In tab the strings are numbered from the thinnest: **string 1 is G** and **string 4 is the low E**.`)] },
      { kind: "listen", blocks: [
        audio("The four open strings, low to high: E, A, D, G", seq("E1 A1 D2 G2", 70)),
        audio("Three chords, no bass", rhythm(`${EM.split(" ").join("+")}/h ${EM.split(" ").join("+")}/h | ${A.split(" ").join("+")}/h ${A.split(" ").join("+")}/h | ${D.split(" ").join("+")}/w`, 80)),
        audio("The same chords with the bass playing the roots", rhythm(`E1+${EM.split(" ").join("+")}/h E1+${EM.split(" ").join("+")}/h | A1+${A.split(" ").join("+")}/h A1+${A.split(" ").join("+")}/h | D2+${D.split(" ").join("+")}/w`, 80)),
      ] },
      { kind: "learn", blocks: [
        onBass(bassShape("4:0 3:0 2:0 1:0"), "The four open strings: E, A, D and G. The picture is drawn like tab, with the low E at the bottom."),
      ] },
      { kind: "practice", blocks: [
        choice("What are the bass player's two jobs?", ["Rhythm with the drums, and the roots of the chords", "The melody and the solos", "Only keeping time"], 0, "The bass joins the drums (rhythm) to the chords (harmony)."),
        choice("What are the open strings, thickest to thinnest?", ["E A D G", "G D A E", "E A D G B E"], 0, "The lowest four strings of a guitar, an octave lower."),
        choice("In bass tab, which string is string 4?", ["The low E", "The G", "The A"], 0, "Tab counts from the thinnest string: 1 is G, 4 is E."),
        ear("Which version has the bass?", rhythm(`E1+${EM.split(" ").join("+")}/h A1+${A.split(" ").join("+")}/h`, 80), ["With bass", "Without bass"], 0, "There is a deep note under each chord: its root."),
        findOnBass("Tap the open A string.", "A1", "A is string 3, the second thickest.", [3]),
      ] },
    ],
  },
  {
    ...base,
    slug: "quarter-notes-on-the-root",
    title: "Quarter notes on the root",
    order: 2,
    concepts: ["quarter-note-roots"],
    needs: ["what-the-bass-does", "counting-out-loud"],
    steps: [
      { kind: "understand", blocks: [text(`The first bass line is the simplest one: the **root on every beat**. Four quarter notes in a bar of 4/4.

Count out loud: **1, 2, 3, 4**. One note on each number.

Three things to aim for:

- **On the click.** Each note starts exactly with the click. Try to make the click disappear under your note.
- **Even.** No note louder than the others.
- **Joined.** Each note lasts until the next one starts, so the line sounds like one steady floor, with no gaps.

A bass player who is dependable is worth more than one who plays a lot of notes. This lesson stays on open strings so all your attention can go to time.`)] },
      { kind: "listen", blocks: [
        audio("Quarter notes on E, then on A", bassTabSound(`${quarters("4:0")} | ${quarters("3:0")}`, 80)),
        audio("The same, slower", bassTabSound(`${quarters("4:0")} | ${quarters("3:0")}`, 60)),
      ] },
      { kind: "learn", blocks: [
        bassTab(`${quarters("4:0")} | ${quarters("3:0")}`, "One bar on the open E string, one bar on the open A. Count 1, 2, 3, 4 under each bar.", 60),
      ] },
      { kind: "practice", blocks: [
        choice("How many notes are in a bar of quarter notes in 4/4?", ["Four", "Two", "Eight"], 0, "One on each beat."),
        choice("Where should each note start?", ["Exactly with the click", "A little after it", "Anywhere near it"], 0, "Being on the beat is the bass player's first job."),
        ear("How many notes in each bar?", bassTabSound("4:0/h 4:0/h | 4:0/h 4:0/h", 80), ["Two", "Four", "Eight"], 0, "Half notes: one every two beats."),
        ear("And here?", bassTabSound(`${quarters("4:0")} | ${quarters("4:0")}`, 80), ["Two", "Four", "Eight"], 1, "One on every click."),
        bassTab(`${quarters("4:0")} | ${quarters("3:0")} | ${quarters("4:0")} | ${quarters("3:0")}`, "Play along at 60. Count out loud.", 60),
        bassTab(`${quarters("4:0")} | ${quarters("3:0")} | ${quarters("4:0")} | ${quarters("3:0")}`, "Now at 80. Same relaxed hands, just closer together.", 80),
      ] },
    ],
  },
  {
    ...base,
    slug: "eighth-note-roots",
    title: "Driving eighth notes",
    order: 3,
    concepts: ["eighth-note-roots"],
    needs: ["quarter-notes-on-the-root", "note-lengths"],
    steps: [
      { kind: "understand", blocks: [text(`Double the quarter notes and you get **eighth notes**: two notes on every beat.

Count **1 & 2 & 3 & 4 &**. One note on every number and every "and".

Steady eighth notes on the root are the sound of countless rock and pop songs. They push the song forward, so players call it a **driving** line.

What makes it work:

- **All eight notes the same.** Same length, same volume. The "ands" are not weaker than the numbers.
- **Relaxed hands.** Eighth notes are fast enough to tense you up. If your hand tightens, slow down.

In the technique track you will pluck these with two fingers taking turns, so neither tires.`)] },
      { kind: "listen", blocks: [
        audio("Quarter notes on E", bassTabSound(quarters("4:0"), 80)),
        audio("Eighth notes on E: twice as many", bassTabSound(eighths("4:0"), 80)),
        audio("Eighth notes, changing to A", bassTabSound(`${eighths("4:0")} | ${eighths("3:0")}`, 90)),
      ] },
      { kind: "learn", blocks: [
        bassTab(`${eighths("4:0")} | ${eighths("3:0")}`, "Eight notes in every bar. The count under the tab shows where each beat falls.", 70),
      ] },
      { kind: "practice", blocks: [
        choice("How many eighth notes fit in a bar of 4/4?", ["Eight", "Four", "Sixteen"], 0, "Two on every beat."),
        choice("How do you count eighth notes?", ["1 & 2 & 3 & 4 &", "1 2 3 4", "1 e & a 2 e & a"], 0, "A number on the beat, an \"and\" halfway between."),
        ear("Quarter notes or eighth notes?", bassTabSound(eighths("3:0"), 80), ["Quarter notes", "Eighth notes"], 1, "Two notes for every click."),
        ear("And this?", bassTabSound(quarters("3:0"), 80), ["Quarter notes", "Eighth notes"], 0, "One note on each click."),
        bassTab(`${eighths("4:0")} | ${eighths("4:0")} | ${eighths("3:0")} | ${eighths("3:0")}`, "Play along at 70.", 70),
        bassTab(`${eighths("4:0")} | ${eighths("4:0")} | ${eighths("3:0")} | ${eighths("3:0")}`, "Now at 90.", 90),
      ] },
    ],
  },
  {
    ...base,
    slug: "note-length-and-rests",
    title: "Note length: the rests are part of the groove",
    order: 4,
    concepts: ["note-length"],
    needs: ["eighth-note-roots", "rests"],
    steps: [
      // OWNER REVIEW: how a note is stopped (easing the fretting finger, touching an open string).
      { kind: "understand", blocks: [text(`Two bass players can play the same notes at the same moments and still sound completely different. The difference is **how long each note lasts**.

- **Long notes** ring until the next one. The line feels smooth and full.
- **Short notes** stop early and leave a little silence. The line feels tight and bouncy.

That silence is not empty. On bass, **where a note stops is as important as where it starts**. The gaps let the drums and the other instruments breathe, and they give a groove its shape.

To stop a fretted note, ease the pressure of your fretting finger while it still touches the string. To stop an open string, touch it lightly with a free finger. You will practise this properly in the technique track's muting lesson.

Start by hearing it: the next three sounds use the same note, only the lengths change.`)] },
      { kind: "listen", blocks: [
        audio("Long: four quarter notes that ring into each other", rhythm("E1/q E1/q E1/q E1/q", 80)),
        audio("Short: the same four beats, each note cut to half its length", rhythm("E1/8 r/8 E1/8 r/8 E1/8 r/8 E1/8 r/8", 80)),
        audio("A groove made from notes and rests", rhythm("E1/q r/8 E1/8 E1/8 r/8 E1/q", 80)),
      ] },
      { kind: "learn", blocks: [
        bassTab("4:0/8 r/8 4:0/8 r/8 4:0/8 r/8 4:0/8 r/8 | 4:0/q 4:0/q 4:0/q 4:0/q", "Bar 1: short notes, a rest after each. Bar 2: long notes. Same beats, different feel.", 70),
        bassTab("4:0/q r/8 4:0/8 4:0/8 r/8 4:0/q | 3:0/q r/8 3:0/8 3:0/8 r/8 3:0/q", "A groove with rests in it. Stop the note on each rest; do not let it ring through.", 70),
      ] },
      { kind: "practice", blocks: [
        ear("Long notes or short notes?", rhythm("A1/8 r/8 A1/8 r/8 A1/8 r/8 A1/8 r/8", 80), ["Long", "Short"], 1, "Each note stops halfway to the next click."),
        ear("And these?", rhythm("A1/q A1/q A1/q A1/q", 80), ["Long", "Short"], 0, "Each note rings until the next one."),
        choice("Why do rests matter in a bass line?", ["They give the groove its shape and let the band breathe", "They give your hands a rest", "They do not; fill every beat"], 0, "Where a note stops is as important as where it starts."),
        choice("Two players play the same notes at the same times. What else can make them sound different?", ["How long each note lasts", "Nothing", "The key"], 0, "Length changes the feel completely."),
        bassTab("4:0/q r/8 4:0/8 4:0/8 r/8 4:0/q | 4:0/q r/8 4:0/8 4:0/8 r/8 4:0/q | 3:0/q r/8 3:0/8 3:0/8 r/8 3:0/q | 3:0/q r/8 3:0/8 3:0/8 r/8 3:0/q", "Play the groove along with the loop. Make every rest silent.", 70),
      ] },
    ],
  },
  {
    ...base,
    slug: "changing-roots-in-time",
    title: "Changing roots in time",
    order: 5,
    concepts: ["root-changes"],
    needs: ["note-length-and-rests"],
    steps: [
      { kind: "understand", blocks: [text(`When the chord changes, the bass moves to the new root, **exactly on beat 1** of the new bar. If the bass is late, the whole band sounds late.

The habit that makes this easy is **looking ahead**. While you play one bar, you already know the next chord and where its root is. By beat 4 your eyes and fingers are on their way.

Two practical rules:

- **Know the chord chart before you start.** Say the roots out loud once: "E, A, D, A".
- **Never stop the time to find a note.** If you miss the change, keep counting and come in on the next beat 1.

This lesson's roots are all open strings: E, A and D. The chords come from the backing track; your job is the bottom.`)] },
      { kind: "listen", blocks: [
        audio("Roots changing every bar: E, A, D, A", bassTabSound(`${quarters("4:0")} | ${quarters("3:0")} | ${quarters("2:0")} | ${quarters("3:0")}`, 80)),
        audio("The same roots with the chords above them", rhythm(`E1+E3+G3+B3/q E1/q E1/q E1/q | A1+A3+C#4+E4/q A1/q A1/q A1/q | D2+D4+F#4+A4/q D2/q D2/q D2/q | A1+A3+C#4+E4/q A1/q A1/q A1/q`, 80)),
      ] },
      { kind: "learn", blocks: [
        onBass(bassShape("4:0 3:0 2:0"), "The three roots: open E, A and D."),
        bassTab(`${quarters("4:0")} | ${quarters("3:0")} | ${quarters("2:0")} | ${quarters("3:0")}`, "Each change lands on beat 1. Say the next root on beat 4.", 70),
      ] },
      { kind: "practice", blocks: [
        choice("When does the bass move to the new root?", ["Exactly on beat 1 of the new bar", "On beat 2, once you are sure", "Whenever it is ready"], 0, "A late root makes the whole band sound late."),
        choice("You miss a change. What do you do?", ["Keep counting and come in on the next beat 1", "Stop and find the note", "Start the song again"], 0, "The time never stops for a wrong note."),
        ear("The bass starts on E. Which open string does it move to?", bassTabSound(`${quarters("4:0")} | ${quarters("2:0")}`, 80), ["A", "D", "G"], 1, "It jumps over A to the D string."),
        ear("And here?", bassTabSound(`${quarters("4:0")} | ${quarters("3:0")}`, 80), ["A", "D", "G"], 0, "It moves to the next string up: A."),
        backing("Play the root of each chord in quarter notes: E, A, D, A. Look ahead on beat 4.", [["Em", EM], ["A", A], ["D", D], ["A", A]], 70),
      ] },
    ],
  },
  {
    ...base,
    slug: "lock-in-with-the-kick",
    title: "Lock in with the kick drum",
    order: 6,
    concepts: ["kick-lock"],
    needs: ["changing-roots-in-time"],
    steps: [
      { kind: "understand", blocks: [text(`The kick drum is the lowest drum, and the bass is the lowest instrument. When they hit at the same moments, they sound like one big, deep instrument. Players call this **locking in** with the kick.

The simplest way to start: **play a note every time the kick plays, and rest when it does not.**

In this lesson's rock beat the kick plays on **1**, on **3**, and on the **"and" after 3**. The snare answers on **2** and **4**. So the bass plays:

- a long note on **1**,
- a short note on **3**,
- another on the **"and" of 3**,
- and rests on **4**.

Count it: **1** (2) **3 &** (4). Listen to the drums on their own first, and find the kick: the low thump under the snare.`)] },
      { kind: "listen", blocks: [
        audio("The bass line alone: a long note on 1, two short ones on 3 and its \"and\".", bassTabSound(`${LOCK("4:0")} | ${LOCK("4:0")}`, 90)),
        withDrums("The rock beat on its own. Tap your foot with the kick.", bassPart("r/w", 90), "rock", 90),
        withDrums("The bass locked to the kick: E on 1, 3 and the \"and\" of 3.", bassPart(`${LOCK("4:0")} | ${LOCK("4:0")}`, 90), "rock", 90),
        withDrums("Not locked: the bass plays on 2 and 4, with the snare. Hear how it fights the kick.", bassPart("r/q 4:0/q r/q 4:0/q | r/q 4:0/q r/q 4:0/q", 90), "rock", 90),
      ] },
      { kind: "learn", blocks: [
        bassTab(`${LOCK("4:0")} | ${LOCK("3:0")}`, "The rock kick pattern on E, then on A. A half note on 1, two eighth notes on 3 and its \"and\", a rest on 4.", 80),
      ] },
      { kind: "practice", blocks: [
        choice("Which drum does the bass lock in with?", ["The kick", "The snare", "The cymbals"], 0, "The kick is the lowest drum; together you sound like one instrument."),
        choice("In this rock beat, where does the kick play?", ["On 1, 3 and the \"and\" of 3", "On 2 and 4", "On every eighth note"], 0, "The snare has 2 and 4."),
        choice("What do you play when the kick is silent?", ["Rest, or let the note ring", "Fill the space with notes", "Play on the snare instead"], 0, "Locking in means the bass and the kick move together."),
        withDrums("Play along: E for two bars, then A for two, a note with every kick.", bassPart(`${LOCK("4:0")} | ${LOCK("4:0")} | ${LOCK("3:0")} | ${LOCK("3:0")}`, 80), "rock", 80),
        withDrums("Now a pop beat: its kick plays on every beat, so lock in with quarter notes. E, A, D, A.", bassPart(`${quarters("4:0")} | ${quarters("3:0")} | ${quarters("2:0")} | ${quarters("3:0")}`, 90), "pop", 90),
      ] },
    ],
  },
  {
    ...base,
    slug: "first-groove-study",
    title: "Study: your first grooves",
    order: 7,
    minutes: 8,
    concepts: ["groove-study"],
    needs: ["changing-roots-in-time"],
    steps: [
      { kind: "understand", blocks: [text(`Time to put it together: roots, steady time, note length and changes. Two original grooves, both on open strings.

**Groove 1: two chords, E minor and A.** Eighth notes with a short rest at the end of every second bar. The rest is the "breath" of the groove: stop the note cleanly.

**Groove 2: four chords, E, A, D, A.** Quarter notes in the first half of each bar, eighth notes in the second half. It builds energy towards every change.

How to practise each one:

1. **Listen** to it twice and count along.
2. **Play it slowly** with the loop, at 60.
3. **Play with the backing** at 70, then 80.
4. When it feels easy, **stop looking at the tab** and listen to the band instead.`)] },
      { kind: "listen", blocks: [
        audio("Groove 1", bassTabSound(`${eighths("4:0")} | 4:0/8 4:0/8 4:0/8 4:0/8 4:0/8 4:0/8 r/q | ${eighths("3:0")} | 3:0/8 3:0/8 3:0/8 3:0/8 3:0/8 3:0/8 r/q`, 80)),
        audio("Groove 2", bassTabSound("4:0/q 4:0/q 4:0/8 4:0/8 4:0/8 4:0/8 | 3:0/q 3:0/q 3:0/8 3:0/8 3:0/8 3:0/8 | 2:0/q 2:0/q 2:0/8 2:0/8 2:0/8 2:0/8 | 3:0/q 3:0/q 3:0/8 3:0/8 3:0/8 3:0/8", 80)),
      ] },
      { kind: "learn", blocks: [
        bassTab(`${eighths("4:0")} | 4:0/8 4:0/8 4:0/8 4:0/8 4:0/8 4:0/8 r/q | ${eighths("3:0")} | 3:0/8 3:0/8 3:0/8 3:0/8 3:0/8 3:0/8 r/q`, "Groove 1: E minor for two bars, A for two. A quarter rest on beat 4 of every second bar.", 60),
        bassTab("4:0/q 4:0/q 4:0/8 4:0/8 4:0/8 4:0/8 | 3:0/q 3:0/q 3:0/8 3:0/8 3:0/8 3:0/8 | 2:0/q 2:0/q 2:0/8 2:0/8 2:0/8 2:0/8 | 3:0/q 3:0/q 3:0/8 3:0/8 3:0/8 3:0/8", "Groove 2: E, A, D, A. Quarters, then eighths in every bar.", 60),
      ] },
      { kind: "practice", blocks: [
        ear("Which groove is this?", bassTabSound("4:0/q 4:0/q 4:0/8 4:0/8 4:0/8 4:0/8 | 3:0/q 3:0/q 3:0/8 3:0/8 3:0/8 3:0/8", 80), ["Groove 1", "Groove 2"], 1, "Quarter notes first, then eighth notes in each bar."),
        choice("In groove 1, what happens on beat 4 of every second bar?", ["A rest", "A change of string", "A louder note"], 0, "The groove breathes there; stop the note cleanly."),
        backing("Groove 1 with the band: E minor for two bars, then A for two.", [["Em", EM], ["Em", EM], ["A", A], ["A", A]], 70),
        backing("Groove 2 with the band: E, A, D, A.", [["E", "E3 G#3 B3"], ["A", A], ["D", D], ["A", A]], 70),
      ] },
    ],
  },
];
