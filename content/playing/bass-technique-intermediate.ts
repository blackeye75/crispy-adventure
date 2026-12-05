// Bass track B3, Technique, Intermediate stage (docs/BASS.md).
// OWNER REVIEW: this stage is about the hands. Raking, the hand motions for hammer-ons, pull-offs and slides,
// shifting, how to touch a harmonic, and the practice limits for speed are standard teaching written from memory,
// not checked by a bassist. Marked below. Each lesson needs a close-up demo video of real hands.
import type { LessonInput } from "@/core/schemas/content";
import { along, audio, backing, bassPicking, bassShape, bassTab, bassTabSound, choice, ear, findOnBass, onBass, text } from "../helpers";

const base = { moduleSlug: "bass-technique-intermediate", track: "bass-technique", strand: "bass", stage: "intermediate", isFree: false, version: 1, minutes: 7 } as const;
const alternate = (count: number) => Array.from({ length: count }, (_, i) => (i % 2 ? "m" : "i")).join(" ");
const times = (n: number, part: string) => Array(n).fill(part).join(" ");
const CROSSING = "4:0/8 3:0/8 2:0/8 1:0/8 2:0/8 3:0/8 4:0/8 3:0/8";
const LEGATO = "4:3/q 4:5/q 3:2/q 3:3/q";
const STACCATO = "4:3/8 r/8 4:5/8 r/8 3:2/8 r/8 3:3/8 r/8";
const SLURS = "4:5/8 4:7/8^h 3:5/8 3:7/8^h 3:7/8 3:5/8^p 4:7/8 4:5/8^p";
const SLIDES = "4:3/q 4:5/q^s 3:5/q 3:7/q^s";
const SHIFTS = "4:3/q 3:5/q 2:5/q 3:5/q | 4:5/q 3:7/q 2:7/q 3:7/q | 4:7/q 3:9/q 2:9/q 3:9/q | 4:8/q 3:10/q 2:10/q 3:10/q";
const HARMONICS_12 = "4:12/q^n 3:12/q^n 2:12/q^n 1:12/q^n";
const HARMONICS_7 = "4:7/q^n 3:7/q^n 2:7/q^n 1:7/q^n";
const HARMONICS_5 = "4:5/q^n 3:5/q^n 2:5/q^n 1:5/q^n";
const SPEED = times(4, "4:1/16 4:2/16 4:3/16 4:4/16");
const STUDY = "3:0/8 3:2/8 3:3/8 2:0/8 2:2/8 2:3/8 2:5/q^s | 2:7/8 1:5/8 1:7/8^h 1:5/8 2:7/8 2:5/8 3:7/8 3:5/8 | 3:7/8 3:8/8 3:10/8^s 3:12/8^s 2:10/8 2:12/8^s 1:9/8 1:12/8 | 1:9/q 2:12/q 3:12/h^n";

export const bassTechniqueIntermediate: LessonInput[] = [
  {
    ...base,
    slug: "string-crossing-and-note-length",
    title: "Clean string crossing and note length",
    order: 1,
    concepts: ["string-crossing"],
    needs: ["first-position-study"],
    steps: [
      // OWNER REVIEW: raking, and stopping notes with either hand.
      { kind: "understand", blocks: [text(`Two skills separate a clean bass player from a noisy one: crossing strings without stray notes, and deciding exactly how long each note lasts.

**String crossing.** Keep alternating i and m as you change strings, and keep muting the strings you leave (the thumb moves with you, as in the muting lesson).

**Raking.** After a rest stroke, the finger is already lying on the next thicker string. When the next note is on that string, some players let **the same finger** pluck it, instead of forcing the alternation. It saves motion on lines that move from a thinner string to a thicker one. It is a choice, not a rule; try both.

**Legato and staccato.**

- **Legato:** each note rings until the next begins. Smooth.
- **Staccato:** each note is cut short, with silence after it. Bouncy and tight.

Stop a fretted note by easing the fretting finger's pressure; stop an open string by touching it with a plucking finger. Either hand can do the job, and good players use both.`)] },
      { kind: "listen", blocks: [
        audio("Crossing all four strings and back", bassTabSound(`${CROSSING} | ${CROSSING}`, 80)),
        audio("Legato: G, A, B, C ringing into each other", bassTabSound(LEGATO, 80)),
        audio("Staccato: the same notes, cut short", bassTabSound(STACCATO, 80)),
      ] },
      { kind: "learn", blocks: [
        bassPicking(`${CROSSING} | ${CROSSING}`, alternate(16), "Open strings up and down, alternating all the way. No string should ring after you leave it.", 60),
        bassTab(`${LEGATO} | ${STACCATO}`, "Bar 1 legato, bar 2 staccato. Same notes, same beats.", 60),
      ] },
      { kind: "practice", blocks: [
        choice("What is raking?", ["Letting the same finger pluck the next thicker string after a rest stroke", "Strumming all four strings", "Sliding the plucking hand"], 0, "The finger is already resting there."),
        choice("How do you stop an open string?", ["Touch it with a free finger of either hand", "Pluck it again", "Press it at fret 12"], 0, "No fretting finger is on it, so another finger has to stop it."),
        ear("Legato or staccato?", bassTabSound(STACCATO, 80), ["Legato", "Staccato"], 1, "Each note stops early, leaving silence."),
        ear("And this?", bassTabSound(LEGATO, 80), ["Legato", "Staccato"], 0, "Each note rings until the next."),
        backing("Play G, A, B, C under the band: one bar legato, one bar staccato, and so on.", [["G", "G3 B3 D4"], ["G", "G3 B3 D4"], ["C", "C4 E4 G4"], ["C", "C4 E4 G4"]], 70),
      ] },
    ],
  },
  {
    ...base,
    slug: "hammer-ons-pull-offs-and-slides",
    title: "Hammer-ons, pull-offs and slides",
    order: 2,
    concepts: ["bass-slurs"],
    needs: ["string-crossing-and-note-length"],
    steps: [
      // OWNER REVIEW: the hand motions for each.
      { kind: "understand", blocks: [text(`Three ways to play a note **without plucking it**. They make a line smoother and add expression.

- **Hammer-on (h):** pluck a note, then bring another fretting finger down **firmly** on a higher fret of the same string. The new note sounds from the impact. A to B: pluck fret 5, hammer fret 7.
- **Pull-off (p):** the reverse. With both fingers down, pluck the higher note, then **pull the top finger off sideways**, slightly plucking the string as it leaves, so the lower note sounds.
- **Slide (s):** pluck a note and **keep pressing** as you slide the finger along the string to the new fret. The note glides up or down.

Each one joins two notes into a single smooth gesture. On bass they are used sparingly, often on the way into a root or at the end of a fill.

The second note is always quieter than a plucked one. Practise until the difference is small.`)] },
      { kind: "listen", blocks: [
        audio("Hammer-ons and pull-offs", bassTabSound(SLURS, 70)),
        audio("Slides: G up to A, D up to E", bassTabSound(SLIDES, 70)),
      ] },
      { kind: "learn", blocks: [
        bassTab(SLURS, "Two hammer-ons (A to B, D to E), then two pull-offs (E to D, B to A). Pluck only the first note of each pair.", 60),
        bassTab(SLIDES, "Pluck G, slide to A without plucking again; the same from D to E.", 60),
      ] },
      { kind: "practice", blocks: [
        choice("How does the second note of a hammer-on sound?", ["From the fretting finger striking the string", "From plucking it", "From the open string"], 0, "Only the first note is plucked."),
        choice("In a pull-off, which note do you pluck?", ["The higher one", "The lower one", "Both"], 0, "Pulling the top finger off sounds the lower note."),
        choice("What keeps a slide sounding?", ["Keeping the pressure on as the finger moves", "Plucking at the end", "Lifting the finger"], 0, "Lose the pressure and the note dies."),
        findOnBass("You hammer on from A at fret 5 of the E string up two frets. Tap the note you land on.", "B1", "Two frets up from A: B, at fret 7.", [4]),
        bassTab(`${SLURS} | ${SLIDES}`, "Play both bars with the loop.", 60),
      ] },
    ],
  },
  {
    ...base,
    slug: "shifting-positions",
    title: "Shifting positions",
    order: 3,
    concepts: ["bass-shifting"],
    needs: ["hammer-ons-pull-offs-and-slides", "root-fifth-octave"],
    steps: [
      // OWNER REVIEW: how to shift.
      { kind: "understand", blocks: [text(`One position covers four frets. To use the whole neck, the hand has to **shift**: move along the neck to a new position, in time.

How to shift cleanly:

- **Look ahead.** Know the target fret before you move. Your eyes go there first.
- **Move the whole hand, thumb included.** The thumb behind the neck travels with the fingers, so the new position feels the same as the old one.
- **Use a guide finger.** A finger that stays lightly on its string during the move gives you a track to follow.
- **Shift during a longer note or an open string**, when you have time.

The **root–fifth–octave** shape is the perfect shifting exercise: the shape never changes, only its place. Below, the same shape moves from G to A to B to C, guided along the E string.`)] },
      { kind: "listen", blocks: [
        audio("Root, fifth, octave, fifth on G, A, B and C", bassTabSound(SHIFTS, 80)),
      ] },
      { kind: "learn", blocks: [
        onBass(bassShape("4:3 4:5 4:7 4:8"), "The four roots on the E string: G, A, B, C. The shape moves up with them."),
        bassTab(SHIFTS, "Shift on beat 1 of each bar, with your first finger sliding lightly along the E string as the guide.", 60),
      ] },
      { kind: "practice", blocks: [
        choice("When is the easiest moment to shift?", ["During a longer note or an open string", "In the middle of fast notes", "Never; stay in one position"], 0, "Shift when you have time."),
        choice("What does the thumb do when you shift?", ["Moves with the hand", "Stays where it was", "Leaves the neck"], 0, "The whole hand moves as one."),
        findOnBass("The shape starts on B, at fret 7 of the E string. Tap the octave.", "B2", "Two strings up, two frets up: the D string, fret 9.", [2]),
        ear("Is the shape moving up or down the neck?", bassTabSound("4:8/q 3:10/q 2:10/q 3:10/q | 4:7/q 3:9/q 2:9/q 3:9/q | 4:5/q 3:7/q 2:7/q 3:7/q | 4:3/q 3:5/q 2:5/q 3:5/q", 80), ["Up", "Down"], 1, "C, B, A, G: each bar starts lower."),
        bassTab(SHIFTS, "Play along. Once it is clean, play it backwards too: C, B, A, G.", 70),
      ] },
    ],
  },
  {
    ...base,
    slug: "natural-harmonics-on-bass",
    title: "Natural harmonics",
    order: 4,
    concepts: ["bass-harmonics"],
    needs: ["shifting-positions", "the-octave"],
    steps: [
      // OWNER REVIEW: how to touch a harmonic.
      { kind: "understand", blocks: [text(`A **natural harmonic** is a bell-like note you get by **touching** the string lightly, without pressing it down, at certain points. In tab it is marked **harm**.

How: rest a fingertip on the string **directly over the fret wire** (not behind it), pluck, then lift the finger. The string divides into equal parts and rings at a higher pitch.

| Touch over | Sounds | On the open E string |
|---|---|---|
| Fret 12 | one octave above the open string | E (E2) |
| Fret 7 | an octave and a fifth above | B (B2) |
| Fret 5 | two octaves above | E (E3) |

**Checking your tuning with harmonics.** The fret-5 harmonic of one string and the fret-7 harmonic of the next string up sound the **same note**: E string fret 5 and A string fret 7 both give E. If they beat against each other, one string is out. (The two are very slightly different in theory, so use the tuner for the final check.)`)] },
      { kind: "listen", blocks: [
        audio("Harmonics at fret 12 on each string", bassTabSound(HARMONICS_12, 70)),
        audio("At fret 7", bassTabSound(HARMONICS_7, 70)),
        audio("At fret 5", bassTabSound(HARMONICS_5, 70)),
      ] },
      { kind: "learn", blocks: [
        bassTab(`${HARMONICS_12} | ${HARMONICS_7} | ${HARMONICS_5}`, "Touch over the fret wire, pluck, lift. Fret 12, then 7, then 5, on each string.", 60),
        bassTab("4:5/h^n 3:7/h^n | 3:5/h^n 2:7/h^n | 2:5/h^n 1:7/h^n", "The tuning check: each pair should match exactly.", 60),
      ] },
      { kind: "practice", blocks: [
        choice("Where do you touch the string for a natural harmonic?", ["Directly over the fret wire, without pressing", "Just behind the fret, pressing down", "Anywhere between frets"], 0, "Over the wire, lightly."),
        choice("What does the harmonic at fret 12 sound?", ["An octave above the open string", "A fifth above", "Two octaves above"], 0, "Touching at the middle halves the string."),
        choice("Which harmonic matches the E string's fret-5 harmonic?", ["The A string's fret-7 harmonic", "The A string's fret-5 harmonic", "The D string's fret-12 harmonic"], 0, "Both sound E, two octaves above the open low E."),
        ear("Which harmonic is higher?", bassTabSound("4:7/h^n 4:5/h^n", 70), ["The first (fret 7)", "The second (fret 5)"], 1, "Fret 5 sounds two octaves up; fret 7 an octave and a fifth."),
        bassTab("4:5/h^n 3:7/h^n | 3:5/h^n 2:7/h^n | 2:5/h^n 1:7/h^n", "Check your own tuning with the three pairs.", 60),
      ] },
    ],
  },
  {
    ...base,
    slug: "speed-and-endurance",
    title: "Building speed and endurance",
    order: 5,
    concepts: ["bass-speed"],
    needs: ["natural-harmonics-on-bass", "sixteenth-note-bass-lines"],
    steps: [
      // OWNER REVIEW: the practice limits (tempo steps, stopping on pain).
      { kind: "understand", blocks: [text(`Speed on bass comes from **relaxation and accuracy**, not from effort. A tense hand is a slow hand.

The method:

1. **Find your clean tempo:** the fastest speed you can play the exercise three times in a row with no mistakes and no tension.
2. **Practise there**, not above it.
3. **Raise the tempo by 5** only after three clean passes. If it falls apart, go back down.
4. **Short and often** beats long and rare: ten focused minutes a day does more than an hour once a week.
5. **Stop at any pain.** Tiredness is normal; pain is a signal.

The exercise: four frets on the E string in sixteenth notes, one finger per fret (1 2 3 4), plucking i m all the way. Use the tempo slider on the play-along.`)] },
      { kind: "listen", blocks: [
        audio("The exercise at 60", bassTabSound(SPEED, 60)),
        audio("The same at 90", bassTabSound(SPEED, 90)),
      ] },
      { kind: "learn", blocks: [
        bassPicking(SPEED, alternate(16), "Frets 1 to 4 with fingers 1 to 4, four times. i and m alternate on every note.", 50),
      ] },
      { kind: "practice", blocks: [
        choice("When should you raise the tempo?", ["After three clean, relaxed passes", "Every time you play it", "When you feel bored"], 0, "Speed grows from clean repetitions."),
        choice("What do you do if your hand hurts?", ["Stop", "Push through", "Play faster to finish sooner"], 0, "Pain is a signal, not a challenge."),
        choice("Which practice plan builds speed best?", ["Ten focused minutes every day", "One long session a week", "Only playing songs fast"], 0, "Short and often."),
        ear("Is this at 60 or at 90?", bassTabSound(SPEED, 90), ["60", "90"], 1, "Half as fast again as the first sound in Listen."),
        along("Play the exercise with the loop. Start at your clean tempo and raise it by 5 after three clean passes.", bassTabSound(SPEED, 60), 60),
      ] },
    ],
  },
  {
    ...base,
    slug: "whole-neck-study",
    title: "Study: a line across the neck",
    order: 6,
    minutes: 8,
    concepts: ["whole-neck-study"],
    needs: ["speed-and-endurance"],
    steps: [
      { kind: "understand", blocks: [text(`This original study in **A minor** travels from the open strings up to the 12th fret and uses every technique from this stage.

- **Bar 1:** a scale run in first position, ending with a **slide** up to G.
- **Bar 2:** fifth position, with a **hammer-on** from C to D.
- **Bar 3:** **slides** carry the hand up to the 10th and 12th frets.
- **Bar 4:** down to a **harmonic** at the 12th fret of the A string to finish.

Every note is in the A minor scale. Learn one bar at a time, slowly, with the shifts planned: know where each slide lands before you play it.`)] },
      { kind: "listen", blocks: [
        audio("The study", bassTabSound(STUDY, 80)),
        audio("The study, slower", bassTabSound(STUDY, 60)),
      ] },
      { kind: "learn", blocks: [
        onBass(bassShape("3:0 2:5 2:7 3:12 1:12"), "The landmarks: open A to start, G and A in fifth position, A at the 12th fret, G high on the G string."),
        bassTab(STUDY, "Four bars, from the open A string to a harmonic at the 12th fret.", 60),
      ] },
      { kind: "practice", blocks: [
        choice("Which technique carries the hand up the neck in bar 3?", ["Slides", "Harmonics", "Pull-offs"], 0, "Each slide moves the hand to a new position."),
        choice("How does the study end?", ["With a harmonic at the 12th fret", "With an open E", "With a slide"], 0, "Touch the A string over the 12th fret."),
        ear("Which bar is this?", bassTabSound(STUDY.split(" | ")[1], 80), ["Bar 1, in first position", "Bar 2, in fifth position"], 1, "It starts on A, already up the neck, with a hammer-on."),
        backing("The study with the band: A minor, A minor, F, A minor.", [["Am", "A3 C4 E4"], ["Am", "A3 C4 E4"], ["F", "F3 A3 C4"], ["Am", "A3 C4 E4"]], 70),
      ] },
    ],
  },
];
