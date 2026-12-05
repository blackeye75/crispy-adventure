// Bass track B3, Technique, Basic stage (docs/BASS.md).
// OWNER REVIEW: this whole stage is about the hands. Posture, the plucking hand, the rest stroke, the thumb anchor,
// fretting-hand fingering and muting are standard teaching written from memory, not checked by a bassist.
// Every such passage is marked "OWNER REVIEW" below, and each lesson needs a close-up demo video of real hands.
// Not here yet: the optional pick path (docs/BASS.md, B3 Basic).
import type { LessonInput } from "@/core/schemas/content";
import { audio, backing, bassPicking, bassShape, bassTab, bassTabSound, choice, ear, findOnBass, onBass, rhythm, text } from "../helpers";

const base = { moduleSlug: "bass-technique-basic", track: "bass-technique", strand: "bass", isFree: false, version: 1, minutes: 6 } as const;
const EM = "E3 G3 B3";
const AM = "A3 C4 E4";
const alternate = (count: number) => Array.from({ length: count }, (_, i) => (i % 2 ? "m" : "i")).join(" ");
const CHROMATIC = "4:1/q 4:2/q 4:3/q 4:4/q | 3:1/q 3:2/q 3:3/q 3:4/q | 2:1/q 2:2/q 2:3/q 2:4/q | 1:1/q 1:2/q 1:3/q 1:4/q";
const STUDY = "4:0/8 4:0/8 4:3/8 4:0/8 3:0/8 3:2/8 3:3/8 3:2/8 | 4:0/8 4:0/8 4:3/8 4:0/8 3:0/8 3:2/8 4:3/8 4:2/8 | 3:0/8 3:0/8 3:3/8 3:0/8 2:0/8 2:2/8 2:0/8 3:3/8 | 3:0/8 3:2/8 3:3/8 3:2/8 4:3/8 4:2/8 4:0/q";

export const bassTechniqueBasic: LessonInput[] = [
  {
    ...base,
    slug: "bass-posture-and-plucking-hand",
    title: "Posture and the plucking hand",
    order: 1,
    concepts: ["bass-posture"],
    needs: ["what-the-bass-does"],
    steps: [
      // OWNER REVIEW: posture, strap height, thumb anchor, where to pluck, the rest stroke.
      { kind: "understand", blocks: [text(`Good technique on bass is mostly about staying relaxed, so you can play steadily for a whole song.

**Sitting.** Rest the bass on your leg on the side of your plucking hand, with the neck pointing slightly upwards. Sit up straight, shoulders loose.

**Standing.** Set the strap so the bass sits at about the same height as when you sit. Then your hands do not have to relearn anything when you stand up. Very low straps look good but bend the plucking wrist sharply.

**The plucking-hand thumb.** Rest your thumb on the pickup, or on the low E string when you play the higher strings. This anchor steadies the hand and tells it where the strings are without looking.

**Where to pluck.** Somewhere between the end of the neck and the bridge. Nearer the neck the note is rounder and deeper; nearer the bridge it is tighter and brighter.

**The stroke.** Pull your fingertip across the string towards you, so it comes to rest on the next thicker string. This is called a **rest stroke**. It gives a full, even note and stops the finger from flying away from the strings.

Left-handed? Everything is the same, mirrored.`)] },
      { kind: "listen", blocks: [
        audio("Each open string, plucked slowly: E, A, D, G", bassTabSound("4:0/h 3:0/h | 2:0/h 1:0/h", 60)),
        audio("Open E, one note per beat: the sound to aim for, steady and even", bassTabSound("4:0/q 4:0/q 4:0/q 4:0/q | 4:0/q 4:0/q 4:0/q 4:0/q", 70)),
      ] },
      { kind: "learn", blocks: [
        onBass(bassShape("4:0 3:0 2:0 1:0"), "The four open strings you will pluck in this lesson."),
        bassTab("4:0/q 4:0/q 4:0/q 4:0/q | 3:0/q 3:0/q 3:0/q 3:0/q", "Rest strokes on the open E, then the open A. Let each finger land on the next thicker string.", 60),
      ] },
      { kind: "practice", blocks: [
        choice("What does the plucking-hand thumb do?", ["Rests on the pickup or the E string as an anchor", "Plucks every note", "Holds the neck"], 0, "The anchor steadies the hand and tells it where the strings are."),
        choice("After a rest stroke, where does the plucking finger end up?", ["Resting on the next thicker string", "In the air, away from the strings", "On the fretboard"], 0, "Pull through the string and come to rest on the one beside it."),
        choice("Where does a plucked note sound tighter and brighter?", ["Near the bridge", "Near the neck", "It sounds the same everywhere"], 0, "Nearer the neck is rounder and deeper."),
        choice("Why set the strap so the bass sits as high as when you sit?", ["Your hands do not have to change between sitting and standing", "It looks better", "It makes the bass louder"], 0, "The same height keeps the same hand positions."),
        findOnBass("Tap the open D string.", "D2", "D is string 2, the second thinnest.", [2]),
      ] },
    ],
  },
  {
    ...base,
    slug: "two-finger-plucking",
    title: "Plucking with two fingers",
    order: 2,
    concepts: ["two-finger-plucking"],
    needs: ["bass-posture-and-plucking-hand", "counting-out-loud"],
    steps: [
      // OWNER REVIEW: strict index–middle alternation, and keeping it across string changes.
      { kind: "understand", blocks: [text(`Most bass players pluck with **two fingers taking turns**: the index (**i**) and the middle (**m**). One finger alone tires quickly and cannot keep up with eighth notes.

The rules:

- **Alternate every note.** i, m, i, m. Never the same finger twice in a row.
- **Keep alternating when you change string.** Do not restart on i each time.
- **Make both fingers sound the same.** The middle finger is longer, so it often plays louder. Listen for any difference and even it out.
- **Rest strokes**, as in the last lesson, for both fingers.

The letters under the tab show the finger for each note. Start slowly: even and relaxed matters far more than fast.`)] },
      { kind: "listen", blocks: [
        audio("Quarter notes on open E, alternating i and m", bassTabSound("4:0/q 4:0/q 4:0/q 4:0/q | 4:0/q 4:0/q 4:0/q 4:0/q", 70)),
        audio("Eighth notes, crossing from E to A and back", bassTabSound("4:0/8 4:0/8 4:0/8 4:0/8 3:0/8 3:0/8 3:0/8 3:0/8 | 4:0/8 4:0/8 4:0/8 4:0/8 3:0/8 3:0/8 3:0/8 3:0/8", 80)),
      ] },
      { kind: "learn", blocks: [
        bassPicking("4:0/q 4:0/q 4:0/q 4:0/q | 3:0/q 3:0/q 3:0/q 3:0/q", alternate(8), "i, m, i, m on the open E, then keep going on the A string: no restart.", 60),
        bassPicking("4:0/8 4:0/8 4:0/8 4:0/8 3:0/8 3:0/8 3:0/8 3:0/8 | 2:0/8 2:0/8 2:0/8 2:0/8 3:0/8 3:0/8 3:0/8 3:0/8", alternate(16), "Eighth notes across three strings. The fingers never stop alternating.", 60),
      ] },
      { kind: "practice", blocks: [
        choice("Which two fingers pluck most bass lines?", ["Index and middle", "Thumb and index", "Middle and ring"], 0, "i and m, taking turns."),
        choice("You play four notes on E, then move to A. Which finger plays the first A?", ["Whichever is next: keep alternating", "Always the index", "Always the middle"], 0, "Restarting on i breaks the alternation and the time."),
        choice("Why is the middle finger often louder?", ["It is longer, so it digs in more", "It is stronger", "It plucks nearer the bridge"], 0, "Listen for it and even the two out."),
        ear("Quarter notes or eighth notes?", bassTabSound("3:0/8 3:0/8 3:0/8 3:0/8 3:0/8 3:0/8 3:0/8 3:0/8", 80), ["Quarter notes", "Eighth notes"], 1, "Two notes per click: you need both fingers for this."),
        bassPicking("4:0/8 4:0/8 4:0/8 4:0/8 4:0/8 4:0/8 4:0/8 4:0/8 | 3:0/8 3:0/8 3:0/8 3:0/8 3:0/8 3:0/8 3:0/8 3:0/8", alternate(16), "Play along at 60, then raise the tempo while it stays even.", 60),
      ] },
    ],
  },
  {
    ...base,
    slug: "one-finger-per-fret",
    title: "The fretting hand: one finger per fret",
    order: 3,
    concepts: ["one-finger-per-fret"],
    needs: ["two-finger-plucking"],
    steps: [
      // OWNER REVIEW: thumb position, pressing just behind the fret, and the 1-2-4 note for the low frets.
      { kind: "understand", blocks: [text(`The fretting hand chooses the notes. Number its fingers: **1 index, 2 middle, 3 ring, 4 little finger.**

**First position** means one finger per fret: finger 1 on fret 1, 2 on fret 2, 3 on fret 3, 4 on fret 4. With the open strings, that covers every note from low E up to the B on the G string without moving your hand.

How to press:

- Put the fingertip **just behind the fret**, not on top of it and not in the middle of the space.
- Press **only as hard as you need** for a clean note. Bass strings are thick, but squeezing tires the hand fast.
- The **thumb rests behind the neck**, roughly behind your middle finger, relaxed.
- Keep fingers close to the strings when they are not pressing.

**A note on the low frets.** Frets near the nut are wide on a bass, and many teachers use only fingers **1, 2 and 4** there (the ring and little finger work together), spreading to one finger per fret higher up the neck. If the full stretch hurts, use 1-2-4 for now.

The exercise below plays four frets on each string in turn. It is not a tune; it is a workout for the hand and for keeping the plucking fingers alternating.`)] },
      { kind: "listen", blocks: [
        audio("Frets 1 to 4 on each string, low E to G", bassTabSound(CHROMATIC, 80)),
      ] },
      { kind: "learn", blocks: [
        onBass(bassShape("4:1 4:2 4:3 4:4 3:1 3:2 3:3 3:4 2:1 2:2 2:3 2:4 1:1 1:2 1:3 1:4"), "First position: frets 1 to 4 on every string, one finger for each fret."),
        bassPicking(CHROMATIC, alternate(16), "Finger 1 on fret 1, 2 on fret 2, and so on. Pluck i, m all the way through.", 60),
      ] },
      { kind: "practice", blocks: [
        choice("In first position, which finger presses fret 3?", ["The ring finger (3)", "The middle finger (2)", "The little finger (4)"], 0, "One finger per fret: the finger number matches the fret."),
        choice("Where does the fingertip go?", ["Just behind the fret", "On top of the fret", "In the middle between two frets"], 0, "Just behind the fret gives a clean note with the least pressure."),
        choice("The stretch over frets 1 to 4 hurts. What is a common fix?", ["Use fingers 1, 2 and 4 in the low frets", "Press harder", "Skip the little finger entirely"], 0, "Many teachers use 1-2-4 near the nut, where the frets are widest."),
        findOnBass("Tap G in first position on the E string.", "G1", "Fret 3 of the E string, with finger 3.", [4]),
        findOnBass("Tap C in first position on the A string.", "C2", "Fret 3 of the A string, with finger 3.", [3]),
        bassPicking(CHROMATIC, alternate(16), "Play the exercise along with the loop at 60.", 60),
      ] },
    ],
  },
  {
    ...base,
    slug: "muting-with-both-hands",
    title: "Muting with both hands",
    order: 4,
    concepts: ["bass-muting"],
    needs: ["one-finger-per-fret", "note-length-and-rests"],
    steps: [
      // OWNER REVIEW: every muting technique described here.
      { kind: "understand", blocks: [text(`Bass strings are long and heavy. Once plucked, they ring for a long time, and **strings you are not playing ring too**, just from the vibration around them. Unwanted ringing is the main reason a beginner's bass sounds muddy.

So bass players mute all the time, with both hands.

**Fretting hand.**

- To stop a fretted note, **ease the pressure** but keep the finger touching the string.
- Let the fingers you are not using **lie lightly across the higher strings**, so they cannot ring.

**Plucking hand.**

- After a rest stroke, the finger lies on the next thicker string and keeps it quiet.
- As you move to the higher strings, **move the thumb down with you**: from the pickup to resting on the E string, then on the A, so the strings below are always covered.

**Open strings** are the hardest, because no fretting finger is on them. To stop one, touch it with a free finger of either hand.

The goal: **only the note you mean is ever sounding.**`)] },
      { kind: "listen", blocks: [
        audio("Muddy: the open E keeps ringing under the A", rhythm("E1/q E1+A1/q E1+A1/q E1+A1/q | E1/q E1+A1/q E1+A1/q E1+A1/q", 70)),
        audio("Clean: the E is stopped when the A starts", rhythm("E1/q A1/q A1/q A1/q | E1/q A1/q A1/q A1/q", 70)),
      ] },
      { kind: "learn", blocks: [
        bassTab("4:0/q 3:0/q 3:0/q 3:0/q | 4:0/q 3:0/q 3:0/q 3:0/q", "Open E, then open A. Stop the E the moment the A starts: the thumb or a free finger lands on it.", 60),
        bassTab("4:3/8 r/8 4:3/8 r/8 3:3/8 r/8 3:3/8 r/8 | 4:3/8 r/8 4:3/8 r/8 3:3/8 r/8 3:3/8 r/8", "Short fretted notes, G and C. Ease the pressure on every rest; no note should ring into it.", 60),
      ] },
      { kind: "practice", blocks: [
        ear("Muddy or clean?", rhythm("E1/q E1+A1/q E1+A1/q E1+A1/q", 70), ["Muddy", "Clean"], 0, "The low E is still ringing under the A."),
        ear("And this one?", rhythm("E1/q A1/q A1/q A1/q", 70), ["Muddy", "Clean"], 1, "Only one note sounds at a time."),
        choice("Why does an unplayed string ring?", ["It picks up the vibration of the notes around it", "It is out of tune", "The pickup makes it ring"], 0, "Heavy bass strings ring easily, even untouched."),
        choice("How do you stop a fretted note?", ["Ease the pressure while the finger still touches the string", "Lift the finger right off", "Pluck it again"], 0, "Lifting off lets the open string ring instead."),
        choice("As you move to the higher strings, what does the plucking thumb do?", ["Moves down to rest on the lower strings", "Stays on the pickup", "Plucks the low E"], 0, "The thumb keeps the strings below the one you play quiet."),
        backing("Play the groove from the last tab over the band: short notes, clean rests.", [["G", "G3 B3 D4"], ["C", "C4 E4 G4"], ["G", "G3 B3 D4"], ["C", "C4 E4 G4"]], 70),
      ] },
    ],
  },
  {
    ...base,
    slug: "first-position-study",
    title: "Study: first position groove",
    order: 5,
    minutes: 8,
    concepts: ["first-position-study"],
    needs: ["muting-with-both-hands"],
    steps: [
      { kind: "understand", blocks: [text(`This original study puts the whole stage together: alternating fingers, first-position fretting, and clean muting, in a steady eighth-note groove in **E minor**.

The line moves between the open strings and frets 2 and 3, all inside first position. Every note is in the E minor scale.

Things to listen for as you play:

- **Even eighth notes**, i and m sounding the same.
- **No ringing** when you cross from one string to the next.
- A **clean stop** on the last note.

Practise it in four steps: one bar at a time at 60, then two bars, then all four with the loop, then with the band.`)] },
      { kind: "listen", blocks: [
        audio("The study", bassTabSound(STUDY, 80)),
        audio("The study, slower", bassTabSound(STUDY, 60)),
      ] },
      { kind: "learn", blocks: [
        bassPicking(STUDY, alternate(31), "Four bars in E minor. Fret 2 with finger 2, fret 3 with finger 3, fingers alternating all the way.", 60),
      ] },
      { kind: "practice", blocks: [
        choice("Which fretting finger plays the notes at fret 2 in first position?", ["Finger 2, the middle", "Finger 1, the index", "Finger 4, the little finger"], 0, "One finger per fret."),
        choice("You cross from the open E to the A string. What stops the E from ringing?", ["The plucking finger or thumb resting on it", "Nothing; let it ring", "Plucking harder"], 0, "Mute as you cross, every time."),
        ear("Which bar is this?", bassTabSound("3:0/8 3:0/8 3:3/8 3:0/8 2:0/8 2:2/8 2:0/8 3:3/8", 80), ["Bar 1", "Bar 3"], 1, "It starts on the open A, not the open E."),
        backing("The study with the band: E minor, E minor, A minor, E minor.", [["Em", EM], ["Em", EM], ["Am", AM], ["Em", EM]], 70),
      ] },
    ],
  },
];
