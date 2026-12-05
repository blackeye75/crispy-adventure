// Bass track B2, Bass lines and harmony, Basic stage (docs/BASS.md).
// Every shape here is checked note by note against the bass tuning in src/core (content.test.ts checks that every
// note shown or asked for is on the neck). These lessons still need their demo videos.
import type { LessonInput } from "@/core/schemas/content";
import { audio, backing, bassShape, bassTab, bassTabSound, choice, ear, findOnBass, onBass, read, rhythm, text } from "../helpers";

const base = { moduleSlug: "bass-lines-basic", track: "bass-lines", strand: "bass", isFree: false, version: 1, minutes: 6 } as const;
const C = "C4 E4 G4";
const G = "G3 B3 D4";
const AM = "A3 C4 E4";
const F = "F3 A3 C4";
const D = "D4 F#4 A4";
const EM = "E3 G3 B3";
/** The bar shape used for most lines here: root, root, a second note, root. */
const bar = (root: string, other: string) => `${root}/q ${root}/q ${other}/q ${root}/q`;

export const bassLinesBasic: LessonInput[] = [
  {
    ...base,
    slug: "roots-on-the-e-and-a-strings",
    title: "Finding roots on the E and A strings",
    order: 1,
    concepts: ["bass-roots"],
    needs: ["natural-notes", "half-and-whole-steps", "what-the-bass-does"],
    steps: [
      { kind: "understand", blocks: [text(`Open strings give you only four roots. To play any song you need to find any root, and nearly every bass player finds them on the **two thickest strings: E and A**.

Each fret raises the note by **one half step**. The natural notes go up in whole steps, except **B to C** and **E to F**, which are a half step apart. So on each string:

| | Open | 1 | 3 | 5 | 7 | 8 | 10 | 12 |
|---|---|---|---|---|---|---|---|---|
| **E string** | E | F | G | A | B | C | D | E |

| | Open | 2 | 3 | 5 | 7 | 8 | 10 | 12 |
|---|---|---|---|---|---|---|---|---|
| **A string** | A | B | C | D | E | F | G | A |

At the **12th fret** the string's own note comes back, one octave higher.

Learn a few landmarks first: **G at fret 3** and **A at fret 5** on the E string; **C at fret 3** and **D at fret 5** on the A string. Sharps and flats sit one fret either side.`)] },
      { kind: "listen", blocks: [
        audio("The natural notes on the E string: E F G A B C D E", bassTabSound("4:0/q 4:1/q 4:3/q 4:5/q | 4:7/q 4:8/q 4:10/q 4:12/q", 90)),
        audio("The natural notes on the A string: A B C D E F G A", bassTabSound("3:0/q 3:2/q 3:3/q 3:5/q | 3:7/q 3:8/q 3:10/q 3:12/q", 90)),
      ] },
      { kind: "learn", blocks: [
        onBass(bassShape("4:0 4:1 4:3 4:5 4:7 4:8 4:10 4:12"), "Every natural note on the E string, open to fret 12."),
        onBass(bassShape("3:0 3:2 3:3 3:5 3:7 3:8 3:10 3:12"), "And on the A string."),
      ] },
      { kind: "practice", blocks: [
        findOnBass("Tap a G on the E string.", "G", "G is at the 3rd fret of the E string.", [4]),
        findOnBass("Tap a C on the A string.", "C", "C is at the 3rd fret of the A string.", [3]),
        findOnBass("Tap a D on the A string.", "D", "D is at the 5th fret of the A string.", [3]),
        findOnBass("Tap an F on the E string.", "F", "F is at the 1st fret: E to F is only a half step.", [4]),
        choice("Which pairs of natural notes are only one fret apart?", ["B–C and E–F", "A–B and D–E", "C–D and G–A"], 0, "Those are the two half steps in the musical alphabet."),
        choice("What is at the 12th fret of the A string?", ["A, an octave higher", "G", "B"], 0, "Twelve half steps make an octave."),
      ] },
    ],
  },
  {
    ...base,
    slug: "root-and-fifth",
    title: "Root and fifth",
    order: 2,
    concepts: ["root-fifth"],
    needs: ["roots-on-the-e-and-a-strings", "fourths-fifths-and-the-tritone"],
    steps: [
      { kind: "understand", blocks: [text(`After the root, the most useful note for a bass player is the **fifth**: five letter names up from the root, seven half steps.

On bass the fifth is always in the same place: **one string higher, two frets up.**

- Root G (E string, fret 3) → fifth D (A string, fret 5).
- Root C (A string, fret 3) → fifth G (D string, fret 5).

The same shape works from any root on the E, A or D string. You can also find a fifth **below** the root: **same fret, one string lower**. C on the A string, fret 3, has its lower G right beside it on the E string, fret 3.

Why it is so useful: **major and minor chords have the same fifth**. Only the third changes between them. So root and fifth fit under C and under C minor alike, and you can play it before you know a chord's quality.`)] },
      { kind: "listen", blocks: [
        audio("Roots only: C, G, A minor, F", bassTabSound("3:3/h 3:3/h | 4:3/h 4:3/h | 4:5/h 4:5/h | 4:1/h 4:1/h", 80)),
        audio("Root and fifth on the same chords", bassTabSound("3:3/h 2:5/h | 4:3/h 3:5/h | 4:5/h 3:7/h | 4:1/h 3:3/h", 80)),
      ] },
      { kind: "learn", blocks: [
        onBass(bassShape("4:3 3:5"), "Root G and its fifth, D: one string up, two frets up."),
        onBass(bassShape("3:3 2:5 4:3"), "Root C, the fifth above (G on the D string) and the fifth below (G on the E string, same fret)."),
        bassTab("3:3/q 3:3/q 2:5/q 3:3/q | 4:3/q 4:3/q 3:5/q 4:3/q", "Root, root, fifth, root: over C, then over G.", 70),
      ] },
      { kind: "practice", blocks: [
        choice("Where is the fifth above a root?", ["One string higher, two frets up", "Same string, five frets up", "Two strings higher, same fret"], 0, "The shape is the same from any root on the E, A or D string."),
        choice("Why does root and fifth work under both C and C minor?", ["Major and minor chords share the same fifth", "The fifth is not part of the chord", "It only works under major chords"], 0, "Only the third differs between major and minor."),
        findOnBass("The root is A, at fret 5 of the E string. Tap its fifth on the A string.", "E2", "One string up, two frets up: the A string, fret 7.", [3]),
        findOnBass("The root is C, at fret 3 of the A string. Tap the fifth below it, on the E string.", "G1", "Same fret, one string lower: the E string, fret 3.", [4]),
        ear("Roots only, or root and fifth?", bassTabSound("4:3/h 3:5/h | 3:3/h 2:5/h", 80), ["Roots only", "Root and fifth"], 1, "Each chord gets a second, higher note halfway through the bar."),
        backing("Play root, root, fifth, root under each chord: C, G, A minor, F.", [["C", C], ["G", G], ["Am", AM], ["F", F]], 70),
      ] },
    ],
  },
  {
    ...base,
    slug: "root-and-octave",
    title: "Root and octave",
    order: 3,
    concepts: ["root-octave"],
    needs: ["root-and-fifth", "the-octave"],
    steps: [
      { kind: "understand", blocks: [text(`The **octave** is the same note, higher. It adds lift to a line without changing the harmony at all, because it *is* the root.

On bass: **two strings higher, two frets up.**

- G on the E string, fret 3 → G on the D string, fret 5.
- C on the A string, fret 3 → C on the G string, fret 5.

Bouncing between root and octave is a sound you will know from disco and dance music. Played slower, it is a simple way to keep a line moving on one chord.

Notice that the octave sits on the **same fret as the fifth**, one string higher. Root, fifth and octave make a small box: you will join all three in the next lesson.`)] },
      { kind: "listen", blocks: [
        audio("G: root and octave, in quarter notes", bassTabSound("4:3/q 2:5/q 4:3/q 2:5/q | 4:3/q 2:5/q 4:3/q 2:5/q", 80)),
        audio("The octave bounce in eighth notes, G then C", bassTabSound("4:3/8 2:5/8 4:3/8 2:5/8 4:3/8 2:5/8 4:3/8 2:5/8 | 3:3/8 1:5/8 3:3/8 1:5/8 3:3/8 1:5/8 3:3/8 1:5/8", 100)),
      ] },
      { kind: "learn", blocks: [
        onBass(bassShape("4:3 2:5"), "G and the G an octave above: two strings up, two frets up."),
        onBass(bassShape("3:3 1:5"), "The same shape from C on the A string."),
        bassTab("4:3/q 2:5/q 4:3/q 2:5/q | 3:3/q 1:5/q 3:3/q 1:5/q", "Root and octave over G, then C.", 70),
      ] },
      { kind: "practice", blocks: [
        choice("Where is the octave above a root?", ["Two strings higher, two frets up", "One string higher, two frets up", "Same string, two frets up"], 0, "One string higher, two frets up is the fifth."),
        choice("Why does the octave never clash with the chord?", ["It is the root again, higher", "It is the fifth", "It is too high to hear"], 0, "Same note name, so same harmony."),
        findOnBass("The root is A, at fret 5 of the E string. Tap its octave on the D string.", "A2", "Two strings up, two frets up: the D string, fret 7.", [2]),
        findOnBass("The root is D, at fret 5 of the A string. Tap its octave on the G string.", "D3", "Two strings up, two frets up: the G string, fret 7.", [1]),
        ear("Root and fifth, or root and octave?", bassTabSound("4:3/q 2:5/q 4:3/q 2:5/q", 80), ["Root and fifth", "Root and octave"], 1, "The higher note is the same note name: a perfect match."),
        backing("Bounce root and octave in quarter notes: G for two bars, C for two.", [["G", G], ["G", G], ["C", C], ["C", C]], 80),
      ] },
    ],
  },
  {
    ...base,
    slug: "root-fifth-octave",
    title: "Root, fifth, octave",
    order: 4,
    concepts: ["root-fifth-octave"],
    needs: ["root-and-octave"],
    steps: [
      { kind: "understand", blocks: [text(`Put the last two lessons together and you have the bass player's most useful shape: **root, fifth, octave**.

From G on the E string, fret 3:

- **Root** G: E string, fret 3.
- **Fifth** D: A string, fret 5.
- **Octave** G: D string, fret 5.

The fifth and octave sit on the same fret, one above the other. Move the root and the whole shape moves with it, for any chord with its root on the E or A string.

Lines to try with it:

- **Root, fifth, octave, fifth**: up and back down, one note per beat.
- **Root, octave, fifth, octave**: more of a bounce.

These three notes fit under the major and the minor chord on that root alike, so they work under almost any chord in a pop song.`)] },
      { kind: "listen", blocks: [
        audio("Root, fifth, octave, fifth over G", bassTabSound("4:3/q 3:5/q 2:5/q 3:5/q | 4:3/q 3:5/q 2:5/q 3:5/q", 80)),
        audio("The same shape moved to C, A minor and F", bassTabSound("3:3/q 2:5/q 1:5/q 2:5/q | 4:5/q 3:7/q 2:7/q 3:7/q | 4:1/q 3:3/q 2:3/q 3:3/q", 80)),
      ] },
      { kind: "learn", blocks: [
        onBass(bassShape("4:3 3:5 2:5"), "Root, fifth and octave from G. The fifth and octave share fret 5."),
        bassTab("4:3/q 3:5/q 2:5/q 3:5/q | 3:3/q 2:5/q 1:5/q 2:5/q", "Root, fifth, octave, fifth: over G, then the same shape from C.", 70),
      ] },
      { kind: "practice", blocks: [
        choice("In the root–fifth–octave shape, which two notes share a fret?", ["The fifth and the octave", "The root and the fifth", "The root and the octave"], 0, "Both are two frets above the root, on the next two strings."),
        findOnBass("The root is F, at fret 1 of the E string. Tap its fifth.", "C2", "One string up, two frets up: the A string, fret 3.", [3]),
        findOnBass("Still on F: tap its octave.", "F2", "Two strings up, two frets up: the D string, fret 3.", [2]),
        ear("Which line is this?", bassTabSound("4:3/q 2:5/q 3:5/q 2:5/q", 80), ["Root, fifth, octave, fifth", "Root, octave, fifth, octave"], 1, "It jumps straight from the root to the octave."),
        backing("Root, fifth, octave, fifth under each chord: C, A minor, F, G.", [["C", C], ["Am", AM], ["F", F], ["G", G]], 70),
      ] },
    ],
  },
  {
    ...base,
    slug: "passing-notes",
    title: "Passing notes: walking to the next root",
    order: 5,
    concepts: ["passing-notes"],
    needs: ["root-fifth-octave", "the-major-scale-formula"],
    steps: [
      { kind: "understand", blocks: [text(`So far the line jumps from one root to the next. **Passing notes** fill the gap: notes from the key's scale that step towards the next root, so the line walks there.

In C major, going from **C to F**: C, D, E, **F**. The D and E pass by on beats 3 and 4, and F lands on beat 1 of the new bar.

Coming back from **F to C**: F, E, D, **C**.

Why they sound right: the passing notes come from the **scale of the key**, so they belong to the song even when they are not in the chord. And they always **arrive on the root on beat 1**, so the harmony stays clear where it matters.

Start with one walk per song section. A line that walks all the time loses the steady floor that makes a bass line work.`)] },
      { kind: "listen", blocks: [
        audio("C to F, jumping", bassTabSound("3:3/q 3:3/q 3:3/q 3:3/q | 2:3/w", 80)),
        audio("C to F, walking: C C D E | F", bassTabSound(`${"3:3/q 3:3/q 3:5/q 2:2/q"} | 2:3/w`, 80)),
        audio("And back: F F E D | C", bassTabSound("2:3/q 2:3/q 2:2/q 3:5/q | 3:3/w", 80)),
      ] },
      { kind: "learn", blocks: [
        onBass(bassShape("3:3 3:5 2:2 2:3"), "C, D, E, F: the walk from C up to F, on the A and D strings."),
        bassTab("3:3/q 3:3/q 3:5/q 2:2/q | 2:3/q 2:3/q 2:2/q 3:5/q | 3:3/w", "Up from C to F, then back down to C. Every passing note is in the C major scale.", 70),
      ] },
      { kind: "practice", blocks: [
        choice("Where do passing notes come from?", ["The scale of the key", "Any fret nearby", "The chord only"], 0, "Scale notes belong to the song even when they are not in the chord."),
        choice("On which beat does the walk land on the new root?", ["Beat 1 of the new bar", "Beat 4", "Any beat"], 0, "Arriving on beat 1 keeps the harmony clear."),
        ear("Jumping or walking?", bassTabSound("3:3/q 3:3/q 3:5/q 2:2/q | 2:3/w", 80), ["Jumping", "Walking"], 1, "Two passing notes step up to the F."),
        choice("You walk from C down to A in C major. Which note passes between them?", ["B", "B♭", "G"], 0, "C, B, A: B is in the C major scale."),
        backing("C for one bar, F for one bar, round and round. Walk up into F and back down into C.", [["C", C], ["F", F], ["C", C], ["F", F]], 70),
      ] },
    ],
  },
  {
    ...base,
    slug: "reading-bass-tab-and-clef",
    title: "Reading bass tab and the bass clef",
    order: 6,
    concepts: ["bass-reading"],
    needs: ["passing-notes", "the-bass-clef"],
    steps: [
      { kind: "understand", blocks: [text(`**Bass tab** has four lines, one for each string. The **top line is the G string** and the **bottom line is the low E**, the way the strings look if you hold the bass flat and look down. A number is a fret; 0 is an open string. Notes stacked above each other are played together; read left to right.

Tab tells you **where** to play. Rhythm in Fretkey's tab is shown by the spacing and the count underneath, but much printed tab has no rhythm at all, so you listen to the song for it.

**The bass clef.** Bass parts in standard notation use the bass clef, with one twist: **bass music is written one octave higher than it sounds**. Without that, almost every note would hang below the staff on ledger lines.

So the open strings are written:

- **E**: on the first ledger line below the staff.
- **A**: in the bottom space.
- **D**: on the middle line.
- **G**: in the top space.`)] },
      { kind: "listen", blocks: [
        audio("The four open strings: E, A, D, G", bassTabSound("4:0/q 3:0/q 2:0/q 1:0/q", 70)),
        audio("A short line to follow in the tab below", bassTabSound("4:3/q 4:5/q 3:2/q 3:3/q | 3:5/q 3:3/q 4:5/q 4:3/q", 80)),
      ] },
      { kind: "learn", blocks: [
        bassTab("4:3/q 4:5/q 3:2/q 3:3/q | 3:5/q 3:3/q 4:5/q 4:3/q", "Read along as it plays: G, A, B, C, D, C, A, G. Top line G string, bottom line E.", 70),
      ] },
      { kind: "practice", blocks: [
        choice("In bass tab, which string is the top line?", ["G", "E", "A"], 0, "Top line = thinnest string; bottom line = low E."),
        choice("A 0 on the second line from the bottom means…", ["The open A string", "The open D string", "Fret 2 of the E string"], 0, "Second from the bottom is the A string; 0 is open."),
        read("bass", "D3/w", ["D", "B", "F"], 0, "The middle line is D. On bass it is your open D string: the written note is an octave above the sound."),
        read("bass", "A2/w", ["A", "C", "G"], 0, "The bottom space is A: the open A string, written an octave above how it sounds."),
        choice("Why is bass music written an octave higher than it sounds?", ["So the notes sit on the staff instead of below it", "Because the bass is tuned higher", "It is not"], 0, "Written at pitch, nearly every bass note would need ledger lines."),
      ] },
    ],
  },
  {
    ...base,
    slug: "first-bass-line-study",
    title: "Study: one progression, two keys",
    order: 7,
    minutes: 8,
    concepts: ["bass-line-study"],
    needs: ["reading-bass-tab-and-clef", "four-chord-songs"],
    steps: [
      { kind: "understand", blocks: [text(`The **I–V–vi–IV** progression is behind a huge number of pop songs. In **C** it is **C, G, A minor, F**; in **G** it is **G, D, E minor, C**.

This original study plays it in both keys with what you have learned: root, root, fifth, root in every bar, and a walk at the end of each line.

**In C:** the roots are C (A string, 3), G (E string, 3), A (E string, 5) and F (E string, 1).

**In G:** G (E string, 3), D (A string, 5), E (open E) and C (A string, 3).

Notice that the shapes do not change between keys, only where they start. That is the bass player's advantage: learn a shape once, use it in every key.

Practise each key with the loop at 60 first, then with the band.`)] },
      { kind: "listen", blocks: [
        audio("The study in C", bassTabSound(`${bar("3:3", "2:5")} | ${bar("4:3", "3:5")} | ${bar("4:5", "3:7")} | 4:1/q 4:1/q 3:3/q 4:3/q`, 80)),
        audio("The study in G", bassTabSound(`${bar("4:3", "3:5")} | ${bar("3:5", "2:7")} | ${bar("4:0", "3:2")} | 3:3/q 3:3/q 2:5/q 3:5/q`, 80)),
        audio("The chords of the study in C, with the bass", rhythm(`C2+${C.split(" ").join("+")}/h C2/q G2/q | G1+${G.split(" ").join("+")}/h G1/q D2/q | A1+${AM.split(" ").join("+")}/h A1/q E2/q | F1+${F.split(" ").join("+")}/h C2/q G1/q`, 80)),
      ] },
      { kind: "learn", blocks: [
        bassTab(`${bar("3:3", "2:5")} | ${bar("4:3", "3:5")} | ${bar("4:5", "3:7")} | 4:1/q 4:1/q 3:3/q 4:3/q`, "In C: C, G, A minor, F. The last two notes of the F bar walk back towards C: its fifth, then G.", 60),
        bassTab(`${bar("4:3", "3:5")} | ${bar("3:5", "2:7")} | ${bar("4:0", "3:2")} | 3:3/q 3:3/q 2:5/q 3:5/q`, "In G: G, D, E minor, C. The C bar ends on D, the fifth of G, which leads back to G.", 60),
      ] },
      { kind: "practice", blocks: [
        choice("What is I–V–vi–IV in G?", ["G, D, E minor, C", "G, C, D, E minor", "C, G, A minor, F"], 0, "Count up the G major scale: I = G, V = D, vi = E minor, IV = C."),
        choice("What changes when you move this line from C to G?", ["Only where the shapes start", "Every shape", "The rhythm"], 0, "The same root–fifth shape works from any root."),
        backing("The study in C with the band.", [["C", C], ["G", G], ["Am", AM], ["F", F]], 70),
        backing("The study in G with the band.", [["G", G], ["D", D], ["Em", EM], ["C", C]], 70),
      ] },
    ],
  },
];
