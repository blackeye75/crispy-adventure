// Bass track B3, Technique, Advanced stage (docs/BASS.md).
// OWNER REVIEW: this whole stage is about the hands. The thumb slap, the pop, the fretting-hand slap for ghost
// notes, three-finger plucking order, double-stop fingerings and two-hand tapping are standard teaching written
// from memory, not checked by a bassist. Marked below. Each lesson needs a close-up demo video of real hands.
// In the fingers line, p is the slapping thumb and i the popping finger. Tapping has no tab mark: the tapped note is
// written as a hammer-on, as in the guitar tapping lesson.
import type { LessonInput } from "@/core/schemas/content";
import { audio, backing, bassPicking, bassTab, bassTabSound, choice, ear, findOnBass, text } from "../helpers";

const base = { moduleSlug: "bass-technique-advanced", track: "bass-technique", strand: "bass", stage: "advanced", isFree: false, version: 1, minutes: 7 } as const;
const times = (n: number, part: string) => Array(n).fill(part).join(" ");
const OCTAVES = times(4, "4:5/8 2:7/8");
const OPEN_OCTAVES = times(4, "4:0/8 2:2/8");
const SLAP_GROOVE = "4:5/8 4:5/16^x 2:7/16 4:3/16 4:5/16^h 4:5/16^x 2:7/16 4:5/8 4:5/16^x 2:7/16 1:5/16 2:7/16 4:5/8";
const SLAP_FINGERS = "p - i p - - i p - i i i p";
const SLAP_PLAIN = "4:5/8 r/16 2:7/16 4:3/16 4:5/16 r/16 2:7/16 4:5/8 r/16 2:7/16 1:5/16 2:7/16 4:5/8";
const TRIPLETS = times(4, "3:5/8t 3:5/8t 3:5/8t");
const GALLOP = times(4, "3:5/8 3:5/16 3:5/16");
const TENTHS = "4:3+1:4/w | 4:0+1:0/w | 4:8+1:9/w | 4:10+1:11/w";
const FIFTHS = "3:3+2:5/h 3:5+2:7/h | 3:7+2:9/h 3:5+2:7/h";
const THIRDS = "2:7+1:6/h 2:7+1:5/h | 2:5+1:4/h 2:5+1:3/h";
const TAPPING = times(4, "1:12/8t^h 1:5/8t^p 1:9/8t^h").replace("1:12/8t^h", "1:12/8t");
const STUDY_SLAP = `${SLAP_GROOVE} | ${SLAP_GROOVE} | ${SLAP_GROOVE} | 4:5/8 2:7/8 4:5/8 2:7/8 4:3/8 4:5/8^h 1:5/8 2:7/8`;
const STUDY_SLAP_FINGERS = `${SLAP_FINGERS} ${SLAP_FINGERS} ${SLAP_FINGERS} p i p i p - i i`;
const STUDY_CHORDS = "4:5+1:6/h 4:5+1:5/h | 4:3+1:4/h 4:3+1:3/h | 4:1+1:2/h 4:1+1:1/h | 4:0+1:1/h 4:0+1:0/h";
const G = "G3 B3 D4";
const EM = "E3 G3 B3";
const C = "C4 E4 G4";
const D = "D4 F#4 A4";
const AM7 = "A3 C4 E4 G4";

export const bassTechniqueAdvanced: LessonInput[] = [
  {
    ...base,
    slug: "slap-and-pop",
    title: "Slap and pop",
    order: 1,
    concepts: ["slap-pop"],
    needs: ["whole-neck-study"],
    steps: [
      // OWNER REVIEW: thumb position, the bounce, which finger pops, and how hard to pull.
      { kind: "understand", blocks: [text(`**Slap and pop** is the percussive bass sound of funk. It uses two motions of the plucking hand.

- **Slap (thumb, p):** the side of the thumb strikes a thick string, usually at the end of the neck, and **bounces straight off**, like a drumstick. If the thumb stays on the string, the note dies.
- **Pop (i):** a finger hooks under a thin string, pulls it a little away from the body and lets go. The string snaps against the frets.

The first pattern is **octaves**: slap the root on the E string, pop the octave on the D string (two strings up, two frets up). In A: E string fret 5, D string fret 7.

Start slowly. The motion comes from **turning the forearm**, like turning a door handle, not from moving the thumb alone. Once the thumb slaps, the turn back brings the popping finger to its string.

Keep it quiet at first. A slap does not need force; it needs a quick bounce.`)] },
      { kind: "listen", blocks: [
        audio("Octaves in A: slap, pop", bassTabSound(OCTAVES, 90)),
        audio("Octaves on open E", bassTabSound(OPEN_OCTAVES, 90)),
      ] },
      { kind: "learn", blocks: [
        bassPicking(OCTAVES, "p i p i p i p i", "Slap (p) the A on the E string, pop (i) the A on the D string.", 60),
        bassPicking(OPEN_OCTAVES, "p i p i p i p i", "The same on open E and the D string, fret 2.", 60),
      ] },
      { kind: "practice", blocks: [
        choice("What should the thumb do after it slaps the string?", ["Bounce straight off", "Stay on the string", "Push it down"], 0, "A thumb left on the string stops the note."),
        choice("How does a pop work?", ["A finger pulls a thin string away and lets it snap", "The thumb strikes the G string", "The fretting hand taps"], 0, "The string snaps back against the frets."),
        choice("Where does the slap motion come from?", ["Turning the forearm", "Moving the thumb alone", "The shoulder"], 0, "Like turning a door handle."),
        findOnBass("Slap the A on the E string. Now tap the octave to pop on the D string.", "A2", "Two strings up, two frets up: the D string, fret 7.", [2]),
        ear("Slap octaves, or plucked eighths?", bassTabSound(OCTAVES, 90), ["Slap octaves", "Plucked eighths"], 0, "Low, high, low, high: root and octave."),
        backing("Slap octaves under A minor 7. Slowly and evenly before any faster.", [["Am7", AM7], ["Am7", AM7], ["Am7", AM7], ["Am7", AM7]], 70),
      ] },
    ],
  },
  {
    ...base,
    slug: "slap-grooves",
    title: "Slap grooves with ghost notes and hammer-ons",
    order: 2,
    concepts: ["slap-groove"],
    needs: ["slap-and-pop", "ghost-notes"],
    steps: [
      // OWNER REVIEW: fretting-hand slap for the ghost notes, and slap-then-hammer timing.
      { kind: "understand", blocks: [text(`Octaves become a groove when you fill the gaps. Two tools do it.

- **Ghost notes (x):** a muted, pitchless click. In slap, it is often made by the **fretting hand** slapping the strings lightly, or by the thumb on a muted string. It keeps the sixteenth notes moving without adding pitch.
- **Hammer-ons (h):** slap a note, then hammer a finger down two frets higher. Two notes from one strike, with a smooth, rubbery sound. Here: slap G (E string, fret 3), hammer to A (fret 5).

The groove below is one bar of sixteenths in A:

- slap A, ghost, pop A;
- slap G, hammer to A, ghost, pop A;
- slap A, ghost, pop A, pop C (G string, fret 5), pop A;
- slap A.

In the finger line, **-** marks a note that is not plucked: a ghost note or a hammer-on.

Compare it with the same groove with silence instead of the ghost notes, and hear how the ghosts glue it together.`)] },
      { kind: "listen", blocks: [
        audio("The slap groove", bassTabSound(`${SLAP_GROOVE} | ${SLAP_GROOVE}`, 90)),
        audio("Without the ghost notes", bassTabSound(`${SLAP_PLAIN} | ${SLAP_PLAIN}`, 90)),
        audio("Slowly", bassTabSound(SLAP_GROOVE, 60)),
      ] },
      { kind: "learn", blocks: [
        bassPicking(SLAP_GROOVE, SLAP_FINGERS, "p slaps, i pops, - is a ghost note or a hammer-on.", 50),
      ] },
      { kind: "practice", blocks: [
        choice("What does a ghost note add to a slap groove?", ["A rhythmic click that fills the gaps", "A new pitch", "A pause"], 0, "It keeps the sixteenths moving."),
        choice("How many notes does a slap with a hammer-on give?", ["Two", "One", "Three"], 0, "The slapped note, then the hammered one."),
        choice("In this groove, which note does the hammer-on land on?", ["A, fret 5 of the E string", "G, fret 3", "C, fret 5 of the G string"], 0, "Slap G at fret 3, hammer to fret 5."),
        ear("With ghost notes, or without?", bassTabSound(SLAP_PLAIN, 90), ["With ghost notes", "Without"], 1, "Silence where the clicks were."),
        bassTab(`${SLAP_GROOVE} | ${SLAP_GROOVE}`, "Play along, slowly. Get the ghost notes even before you speed up.", 60),
      ] },
    ],
  },
  {
    ...base,
    slug: "three-finger-plucking",
    title: "Three-finger plucking",
    order: 3,
    concepts: ["three-finger-plucking"],
    needs: ["slap-grooves", "speed-and-endurance"],
    steps: [
      // OWNER REVIEW: the finger order (a m i or i m a), and keeping the three strokes even.
      { kind: "understand", blocks: [text(`Two fingers alternate well up to a point. For fast **triplets** and **gallops**, many players add the ring finger: **three-finger plucking**.

Each finger plays one note of a group of three, in a fixed order. A common order is **a m i** (ring, middle, index), rolling from the little-finger side towards the thumb, like drumming your fingers on a table. Some players prefer **i m a**. Try both and keep the one that feels even.

The challenge is that the ring finger is shorter and weaker. Two habits help:

- **Curve the fingers** so all three tips land on the string in a line.
- **Listen for evenness.** Record a bar of triplets: if one note of each three is quieter, that is the ring finger. Slow down until it matches.

A **gallop** (an eighth and two sixteenths, a classic metal bass rhythm) also fits three fingers neatly.`)] },
      { kind: "listen", blocks: [
        audio("Triplets on D, three fingers", bassTabSound(TRIPLETS, 90)),
        audio("A gallop: long, short, short", bassTabSound(GALLOP, 100)),
      ] },
      { kind: "learn", blocks: [
        bassPicking(TRIPLETS, times(4, "a m i"), "Triplets on the A string, fret 5: ring, middle, index, every beat.", 60),
        bassPicking(GALLOP, times(4, "a m i"), "The gallop: one finger for each note of the long-short-short.", 60),
      ] },
      { kind: "practice", blocks: [
        choice("Why add a third plucking finger?", ["For fast triplets and gallops", "To play louder", "To mute strings"], 0, "Three notes, three fingers."),
        choice("Which finger is usually the weakest of the three?", ["The ring finger", "The index finger", "The middle finger"], 0, "Listen for the quiet note in each group."),
        choice("What is a gallop rhythm?", ["An eighth note and two sixteenths", "Three equal eighths", "Two half notes"], 0, "Long, short, short."),
        ear("Triplets or a gallop?", bassTabSound(GALLOP, 100), ["Triplets", "Gallop"], 1, "Long, short, short: not three equal notes."),
        bassTab(TRIPLETS, "Play along with the triplets, keeping all three fingers equally loud.", 70),
      ] },
    ],
  },
  {
    ...base,
    slug: "double-stops-on-bass",
    title: "Double stops: tenths, fifths and thirds",
    order: 4,
    concepts: ["bass-double-stops"],
    needs: ["three-finger-plucking", "triad-arpeggios-on-bass"],
    steps: [
      // OWNER REVIEW: fretting fingers for each shape, and plucking two strings at once (thumb and finger, or two fingers).
      { kind: "understand", blocks: [text(`A **double stop** is two notes played together. On bass, low notes close together turn to mud, so the useful shapes are **wide** or **high**.

- **Tenths:** the root on the E string and the **third, an octave higher**, on the G string. The space between them keeps it clear. **Major tenth:** G string one fret **higher** than the root. **Minor tenth:** the **same** fret. This is the classic sound of a bass playing chords.
- **Fifths:** root, plus one string up and two frets up. A power chord for bass. Keep it off the E string, or it gets muddy.
- **Thirds:** on the D and G strings only, where they are high enough to be clear. **Major third:** the G string one fret **lower** than the D string note. **Minor third:** two frets lower.

Pluck the two notes together, with the thumb and a finger, or with two fingers.

The tenths below play **G, E minor, C, D**: each a tenth.`)] },
      { kind: "listen", blocks: [
        audio("Tenths: G, E minor, C, D", bassTabSound(TENTHS, 70)),
        audio("Fifths on the A and D strings", bassTabSound(FIFTHS, 80)),
        audio("Thirds on the D and G strings: A major, A minor, G major, G minor", bassTabSound(THIRDS, 80)),
      ] },
      { kind: "learn", blocks: [
        bassTab(TENTHS, "Tenths. G (major tenth: G string one fret higher), E minor (minor tenth: open strings), C and D (major).", 60),
        bassTab(THIRDS, "Thirds: major (one fret lower on the G string), then minor (two frets lower).", 60),
        bassTab(FIFTHS, "Fifths: one string up, two frets up. C, D, E, D.", 60),
      ] },
      { kind: "practice", blocks: [
        choice("Why are wide double stops used on bass?", ["Low notes close together sound muddy", "They are easier to fret", "They are louder"], 0, "Space keeps the notes clear."),
        choice("From a root on the E string, where is the major tenth?", ["On the G string, one fret higher", "On the G string, same fret", "On the A string, two frets higher"], 0, "The same fret gives the minor tenth."),
        choice("On the D and G strings, where is the minor third above a D string note?", ["The G string, two frets lower", "The G string, one fret lower", "The G string, same fret"], 0, "One fret lower would be the major third."),
        findOnBass("The root is G on the E string, fret 3. Tap the major tenth on the G string.", "B2", "One fret higher: the G string, fret 4.", [1]),
        ear("Major or minor third?", bassTabSound("2:7+1:5/w", 70), ["Major", "Minor"], 1, "A and C: three half steps."),
        backing("Play the tenths under G, E minor, C, D, one shape a bar.", [["G", G], ["Em", EM], ["C", C], ["D", D]], 70),
      ] },
    ],
  },
  {
    ...base,
    slug: "tapping-on-bass",
    title: "Tapping on bass",
    order: 5,
    concepts: ["bass-tapping"],
    needs: ["double-stops-on-bass", "hammer-ons-pull-offs-and-slides"],
    steps: [
      // OWNER REVIEW: which finger taps, where the plucking hand rests, and muting the other strings while tapping.
      { kind: "understand", blocks: [text(`**Tapping** means the plucking hand frets a note too, by hammering a finger straight onto the fretboard. It lets one string play notes far apart, very fast.

The pattern below uses only the G string:

1. **Tap** fret 12 (G) with a finger of the plucking hand.
2. **Pull off** the tapping finger, sideways, so the string sounds the fret 5 note (C) that the fretting hand is already holding.
3. **Hammer on** fret 9 (E) with the fretting hand.

C, E and G: a C major arpeggio, in even triplets. The tab has no symbol for a tap, so the tapped 12 is written as a hammer-on; read every 12 as a tap.

Mute the other strings, with the side of the plucking hand or a hair tie at the nut, because tapping makes them ring by sympathy.

Like slap, tapping is a colour. One tapped phrase in a solo is exciting; a whole song of it is a trick.`)] },
      { kind: "listen", blocks: [
        audio("Tap, pull off, hammer on: G, C, E", bassTabSound(TAPPING, 70)),
        audio("Slowly", bassTabSound(TAPPING, 45)),
      ] },
      { kind: "learn", blocks: [
        bassTab(TAPPING, "Every 12 is tapped. Pull off to 5, hammer to 9, tap 12 again.", 50),
      ] },
      { kind: "practice", blocks: [
        choice("In tapping, which hand frets the highest note?", ["The plucking hand", "The fretting hand", "Neither"], 0, "It hammers the string onto the fret."),
        choice("Which notes does the tapping pattern play?", ["C, E, G", "G, B, D", "A, C, E"], 0, "A C major arpeggio."),
        choice("Why mute the other strings while tapping?", ["They ring by sympathy", "To play louder", "To retune them"], 0, "Nothing else is stopping them."),
        findOnBass("Tap the note the tapping hand plays, on the G string.", "G3", "G, the G string, fret 12.", [1]),
        ear("Is this tapping pattern a major or a minor arpeggio?", bassTabSound(TAPPING, 70), ["Major", "Minor"], 0, "C, E, G: C major."),
      ] },
    ],
  },
  {
    ...base,
    slug: "slap-and-chordal-study",
    title: "Study: a slap groove and a chordal piece",
    order: 6,
    minutes: 8,
    concepts: ["slap-chordal-study"],
    needs: ["tapping-on-bass"],
    steps: [
      { kind: "understand", blocks: [text(`Two short original pieces put the stage together: one for the slapping hand, one for chords.

**Part 1, slap groove in A.** Three bars of the groove from the slap lesson, then a fourth bar that changes: slap and pop octaves, then a slap-hammer from G to A, popping C and A to finish.

**Part 2, a chordal piece.** Four bars of double stops over a descending bass: the root on the E string with a tenth on the G string above it. Each bar holds a root and moves the top note down by a half step: **A** (with C♯, then C), **G** (with B, then B♭), **F** (with A, then G♯), and **E** (with G♯, then G). Let every pair ring its full half note.

Play each part on its own, then one after the other. Part 1 is all attack; Part 2 is all sustain. Being able to switch is the skill.`)] },
      { kind: "listen", blocks: [
        audio("Part 1: the slap groove", bassTabSound(STUDY_SLAP, 90)),
        audio("Part 2: the chordal piece", bassTabSound(STUDY_CHORDS, 60)),
      ] },
      { kind: "learn", blocks: [
        bassPicking(STUDY_SLAP, STUDY_SLAP_FINGERS, "Part 1: three bars of the groove, then a changed fourth bar.", 60),
        bassTab(STUDY_CHORDS, "Part 2: a root on the E string with a tenth on the G string. Each top note falls a half step.", 50),
      ] },
      { kind: "practice", blocks: [
        choice("What changes in bar 4 of the slap groove?", ["Octaves and a slap-hammer replace the sixteenth groove", "Nothing", "It switches to tapping"], 0, "A turnaround back to the top."),
        choice("In the chordal piece, what moves within each bar?", ["The top note, down a half step", "The root", "Nothing"], 0, "The root on the E string holds; the top note falls."),
        ear("Part 1 or Part 2?", bassTabSound(STUDY_CHORDS, 60), ["Part 1", "Part 2"], 1, "Long, ringing pairs of notes."),
        bassTab(STUDY_SLAP, "Play Part 1 along with the click.", 70),
      ] },
    ],
  },
];
