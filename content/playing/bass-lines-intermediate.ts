// Bass track B2, Bass lines and harmony, Intermediate stage (docs/BASS.md).
// Every shape is checked note by note against the bass tuning (content.test.ts checks every note shown or asked for
// is on the neck, and every bar of tab is full). These lessons still need their demo videos.
import type { LessonInput } from "@/core/schemas/content";
import { audio, backing, bassShape, bassTab, bassTabSound, build, choice, ear, findOnBass, onBass, text } from "../helpers";

const base = { moduleSlug: "bass-lines-intermediate", track: "bass-lines", strand: "bass", stage: "intermediate", isFree: false, version: 1, minutes: 7 } as const;
const C = "C4 E4 G4";
const G = "G3 B3 D4";
const AM = "A3 C4 E4";
const F = "F3 A3 C4";
const A7 = "A3 C#4 E4 G4";
const D7 = "D4 F#4 A4 C5";
const E7 = "E3 G#3 B3 D4";
const AM7 = "A3 C4 E4 G4";
// A 12-bar blues in A, walking: the root on beat 1, a note leading into the next root on beat 4.
const WALK_A_TO_A = "4:5/q 3:4/q 3:7/q 4:4/q"; // A C# E G#: G# is a half step below A
const BLUES = [
  WALK_A_TO_A, WALK_A_TO_A, WALK_A_TO_A,
  "4:5/q 3:4/q 3:7/q 3:6/q", // A C# E E♭ → D: down by half steps
  "3:5/q 2:4/q 2:7/q 3:4/q", // D F# A C# → D
  "3:5/q 3:3/q 3:2/q 3:1/q", // D C B B♭ → A: walking down
  WALK_A_TO_A,
  "4:5/q 3:4/q 3:5/q 3:6/q", // A C# D D# → E: walking up
  "3:7/q 2:6/q 3:7/q 3:6/q", // E G# E E♭ → D
  "3:5/q 2:4/q 2:7/q 2:6/q", // D F# A G# → A
  "2:7/q 2:5/q 3:7/q 3:8/q", // A G E F → E
  "3:7/q 3:5/q 3:2/q 3:1/q", // E D B B♭ → A (back to the top)
];
const BLUES_CHORDS: [string, string][] = [["A7", A7], ["A7", A7], ["A7", A7], ["A7", A7], ["D7", D7], ["D7", D7], ["A7", A7], ["A7", A7], ["E7", E7], ["D7", D7], ["A7", A7], ["E7", E7]];
const FILL = "4:5/q 4:5/q 4:5/q 4:5/q | 4:5/q 4:5/q 4:5/q 4:5/q | 4:5/q 4:5/q 4:5/q 4:5/q | 4:5/q 4:5/q 4:8/8 3:5/8 3:7/8 3:5/8";

export const bassLinesIntermediate: LessonInput[] = [
  {
    ...base,
    slug: "triad-arpeggios-on-bass",
    title: "Triad arpeggios",
    order: 1,
    concepts: ["bass-triad-arpeggios"],
    needs: ["first-bass-line-study", "major-and-minor-triads"],
    steps: [
      { kind: "understand", blocks: [text(`Root and fifth fit under major and minor chords alike. To tell them apart, the bass needs the **third**.

An **arpeggio** is a chord played one note at a time: **root, third, fifth**.

- **Major third:** four frets above the root, or **one string up, one fret back**.
- **Minor third:** three frets above the root, or **one string up, two frets back**.

From G on the E string, fret 3:

- **G major:** G (E string, 3), B (A string, 2), D (A string, 5).
- **G minor:** G (E string, 3), B♭ (A string, 1), D (A string, 5).

Only the middle note moves, by one fret. That one fret is the whole difference between major and minor, and now your bass line can say which it is.

The same shapes move to any root on the E or A string.`)] },
      { kind: "listen", blocks: [
        audio("G major arpeggio: G, B, D", bassTabSound("4:3/q 3:2/q 3:5/q 3:2/q | 4:3/w", 80)),
        audio("G minor arpeggio: G, B♭, D", bassTabSound("4:3/q 3:1/q 3:5/q 3:1/q | 4:3/w", 80)),
      ] },
      { kind: "learn", blocks: [
        onBass(bassShape("4:3 3:2 3:5"), "G major: root, major third (one string up, one fret back), fifth."),
        onBass(bassShape("4:3 3:1 3:5", "Bb"), "G minor: the third moves down one fret, to B♭."),
        bassTab("4:3/q 3:2/q 3:5/q 3:2/q | 4:3/q 3:1/q 3:5/q 3:1/q", "Major, then minor. Only the middle note changes.", 70),
      ] },
      { kind: "practice", blocks: [
        choice("Where is the major third, from a root on the E string?", ["One string up, one fret back", "One string up, two frets back", "One string up, two frets up"], 0, "Four half steps above the root."),
        choice("What changes between a major and a minor arpeggio?", ["Only the third, by one fret", "The root", "The fifth"], 0, "Root and fifth are the same in both."),
        findOnBass("The root is A, at fret 5 of the E string. Tap the major third on the A string.", "C#2", "One string up, one fret back: the A string, fret 4.", [3]),
        findOnBass("Now tap the minor third of A on the A string.", "C2", "One string up, two frets back: the A string, fret 3.", [3]),
        ear("Major or minor arpeggio?", bassTabSound("4:5/q 3:3/q 3:7/q 3:3/q", 80), ["Major", "Minor"], 1, "A, C, E: the third is three half steps up."),
        backing("Arpeggios under each chord: C, G, A minor, F. Root, third, fifth, third.", [["C", C], ["G", G], ["Am", AM], ["F", F]], 70),
      ] },
    ],
  },
  {
    ...base,
    slug: "pentatonic-scales-on-bass",
    title: "The pentatonic scales on bass",
    order: 2,
    concepts: ["bass-pentatonic"],
    needs: ["triad-arpeggios-on-bass", "the-minor-pentatonic-scale", "the-major-pentatonic-scale"],
    steps: [
      { kind: "understand", blocks: [text(`The **pentatonic scales** have five notes, and none of them clash with the chord. That makes them the bass player's safest scale for lines and fills.

**Minor pentatonic:** root, ♭3, 4, 5, ♭7. From A on the E string, fret 5:

- A (E string, 5), C (E string, 8)
- D (A string, 5), E (A string, 7)
- G (D string, 5), A (D string, 7)

Two notes per string, fingers on frets 5 and 8, then 5 and 7: one compact box.

**Major pentatonic:** root, 2, 3, 5, 6. From C on the A string, fret 3: C, D, E, G, A, C.

Notice that **A minor pentatonic and C major pentatonic contain the same five notes** (A C D E G). They are relatives, like A minor and C major. Which one you are in depends on which note feels like home, and that comes from the chord underneath.`)] },
      { kind: "listen", blocks: [
        audio("A minor pentatonic, up and down", bassTabSound("4:5/q 4:8/q 3:5/q 3:7/q | 2:5/q 2:7/q 2:5/q 3:7/q | 3:5/q 4:8/q 4:5/h", 90)),
        audio("C major pentatonic, up and down", bassTabSound("3:3/q 3:5/q 2:2/q 2:5/q | 2:7/q 1:5/q 2:7/q 2:5/q | 2:2/q 3:5/q 3:3/h", 90)),
      ] },
      { kind: "learn", blocks: [
        onBass(bassShape("4:5 4:8 3:5 3:7 2:5 2:7"), "A minor pentatonic: two notes on each of three strings."),
        onBass(bassShape("3:3 3:5 2:2 2:5 2:7 1:5"), "C major pentatonic: the same five note names, starting from C."),
        bassTab("4:5/8 4:8/8 3:5/8 3:7/8 2:5/8 2:7/8 2:5/8 3:7/8 | 3:5/8 4:8/8 4:5/q 4:5/h", "A minor pentatonic in eighth notes, up and back to A.", 70),
      ] },
      { kind: "practice", blocks: [
        build("Build A minor pentatonic.", "A C D E G", "Root, ♭3, 4, 5, ♭7 from A.", "bass"),
        choice("Which major pentatonic has the same notes as A minor pentatonic?", ["C major pentatonic", "A major pentatonic", "G major pentatonic"], 0, "C is the relative major of A minor."),
        choice("What is the minor pentatonic formula?", ["1 ♭3 4 5 ♭7", "1 2 3 5 6", "1 2 ♭3 5 6"], 0, "The major pentatonic is 1 2 3 5 6."),
        findOnBass("Tap the C of A minor pentatonic on the E string.", "C2", "Three frets above A: the E string, fret 8.", [4]),
        backing("Make up a line from A minor pentatonic over the vamp. Start and end on A.", [["Am7", AM7], ["Am7", AM7], ["Am7", AM7], ["Am7", AM7]], 70),
      ] },
    ],
  },
  {
    ...base,
    slug: "seventh-chord-arpeggios-on-bass",
    title: "Seventh-chord arpeggios",
    order: 3,
    concepts: ["bass-seventh-arpeggios"],
    needs: ["pentatonic-scales-on-bass", "major-dominant-and-minor-sevenths", "half-diminished-diminished-and-minor-major"],
    steps: [
      { kind: "understand", blocks: [text(`Add the seventh to a triad arpeggio and you have the four-note arpeggios of seventh chords. From C on the A string, fret 3:

| Chord | Notes | Formula |
|---|---|---|
| **Cmaj7** | C E G B | 1 3 5 7 |
| **C7** | C E G B♭ | 1 3 5 ♭7 |
| **Cm7** | C E♭ G B♭ | 1 ♭3 5 ♭7 |
| **Cm7♭5** | C E♭ G♭ B♭ | 1 ♭3 ♭5 ♭7 |

On the neck: root on the A string, third on the D string (fret 2 for E, fret 1 for E♭), fifth on the D string (fret 5, or fret 4 for G♭), and the seventh on the G string (fret 4 for B, fret 3 for B♭).

The seventh is what makes jazz, soul and blues lines sound like themselves. In a dominant 7 chord the ♭7 is what pulls the chord towards the next one.`)] },
      { kind: "listen", blocks: [
        audio("Cmaj7: C E G B", bassTabSound("3:3/q 2:2/q 2:5/q 1:4/q", 80)),
        audio("C7: C E G B♭", bassTabSound("3:3/q 2:2/q 2:5/q 1:3/q", 80)),
        audio("Cm7: C E♭ G B♭", bassTabSound("3:3/q 2:1/q 2:5/q 1:3/q", 80)),
        audio("Cm7♭5: C E♭ G♭ B♭", bassTabSound("3:3/q 2:1/q 2:4/q 1:3/q", 80)),
      ] },
      { kind: "learn", blocks: [
        onBass(bassShape("3:3 2:2 2:5 1:4"), "Cmaj7: C, E, G, B."),
        onBass(bassShape("3:3 2:2 2:5 1:3", "Bb"), "C7: the seventh drops a fret to B♭."),
        onBass(bassShape("3:3 2:1 2:5 1:3", "Eb Bb"), "Cm7: the third drops too, to E♭."),
        bassTab("3:3/q 2:2/q 2:5/q 1:4/q | 3:3/q 2:2/q 2:5/q 1:3/q | 3:3/q 2:1/q 2:5/q 1:3/q | 3:3/q 2:1/q 2:4/q 1:3/q", "Cmaj7, C7, Cm7, Cm7♭5: each one lowers one more note by a fret.", 70),
      ] },
      { kind: "practice", blocks: [
        build("Build C7.", "C E G Bb", "1 3 5 ♭7: C, E, G, B♭.", "bass"),
        build("Build Cm7.", "C Eb G Bb", "1 ♭3 5 ♭7: C, E♭, G, B♭.", "bass"),
        choice("What is the difference between Cmaj7 and C7?", ["The seventh: B in Cmaj7, B♭ in C7", "The third", "The root"], 0, "Major 7 has a major seventh; dominant 7 has a flat seventh."),
        ear("Cmaj7 or C7?", bassTabSound("3:3/q 2:2/q 2:5/q 1:3/q", 80), ["Cmaj7", "C7"], 1, "The top note is B♭, a flat seventh."),
        backing("Arpeggios up from each root: Am7, D7, Gmaj7, Cmaj7.", [["Am7", AM7], ["D7", D7], ["Gmaj7", "G3 B3 D4 F#4"], ["Cmaj7", "C4 E4 G4 B4"]], 70),
      ] },
    ],
  },
  {
    ...base,
    slug: "approach-notes",
    title: "Approach notes",
    order: 4,
    concepts: ["approach-notes"],
    needs: ["seventh-chord-arpeggios-on-bass", "passing-and-neighbour-tones"],
    steps: [
      { kind: "understand", blocks: [text(`An **approach note** is the note just before a new root, chosen because it leads into it. It goes on the **last beat of the bar**, and the root lands on beat 1.

Three kinds:

- **Half step below.** One fret under the target. The strongest pull: F♯ into G, B into C.
- **Half step above.** One fret over the target. A♭ into G, D♭ into C.
- **Scale step.** The scale note above or below. A into G, D into C.

A half-step approach does not have to be in the key. It only lasts one beat and resolves at once, so the ear hears it as **leaning into** the next note, not as a wrong one.

This is the single most useful trick for making a bass line sound connected: the band always hears where you are going.`)] },
      { kind: "listen", blocks: [
        audio("C to G, no approach", bassTabSound("3:3/q 3:3/q 3:3/q 3:3/q | 4:3/w", 80)),
        audio("C to G, from a half step below: F♯", bassTabSound("3:3/q 3:3/q 3:3/q 4:2/q | 4:3/w", 80)),
        audio("C to G, from a half step above: A♭", bassTabSound("3:3/q 3:3/q 3:3/q 4:4/q | 4:3/w", 80)),
        audio("C to G, from a scale step above: A", bassTabSound("3:3/q 3:3/q 3:3/q 4:5/q | 4:3/w", 80)),
      ] },
      { kind: "learn", blocks: [
        onBass(bassShape("4:2 4:3 4:4", "F# Ab"), "Around the target G: F♯ a fret below, A♭ a fret above."),
        bassTab("3:3/q 3:3/q 3:3/q 4:2/q | 4:3/q 4:3/q 4:3/q 3:2/q | 3:3/w", "C, then F♯ leads to G; G, then B leads back to C.", 70),
      ] },
      { kind: "practice", blocks: [
        choice("On which beat does an approach note usually go?", ["The last beat before the new root", "Beat 1", "Any beat"], 0, "The new root lands on beat 1."),
        findOnBass("The next root is G, at fret 3 of the E string. Tap the approach note a half step below it.", "F#1", "One fret down: the E string, fret 2.", [4]),
        findOnBass("Now tap the approach a half step above G, on the same string.", "G#1", "One fret up: the E string, fret 4 (A♭).", [4]),
        choice("F♯ is not in C major. Why can it lead to G in a C major song?", ["It lasts one beat and resolves at once", "It is a mistake", "It changes the key"], 0, "The ear hears it leaning into G."),
        ear("Approach from below or above?", bassTabSound("3:3/q 3:3/q 3:3/q 4:4/q | 4:3/w", 80), ["Below", "Above"], 1, "The note before G is higher: A♭."),
        backing("C for a bar, G for a bar. Put an approach note on beat 4 of every bar.", [["C", C], ["G", G], ["C", C], ["G", G]], 70),
      ] },
    ],
  },
  {
    ...base,
    slug: "slash-chords-on-bass",
    title: "Slash chords: when the bass is not the root",
    order: 5,
    concepts: ["bass-slash-chords"],
    needs: ["approach-notes", "slash-chords"],
    steps: [
      { kind: "understand", blocks: [text(`A **slash chord** names a chord and then the bass note: **C/E** means a C chord with E in the bass. **G/B** is G with B in the bass.

For you that means: **play the note after the slash, not the root.**

Usually the bass note is the chord's **third** (C/E, G/B) or **fifth** (C/G). Composers use slash chords to make the bass line move **by step** while the chords change, which sounds smooth and purposeful.

A famous kind of line: the bass walks down the scale under changing chords. **C, G/B, Am, Am/G, F**: the bass plays C, B, A, G, F, one step at a time, while the chords on top barely move.

When you see a slash in a chart, the songwriter is telling the bass player exactly what to do. Follow it; it is usually the whole point of the bar.`)] },
      { kind: "listen", blocks: [
        audio("C, G, Am, F with roots in the bass", bassTabSound("3:3/w | 4:3/w | 3:0/w | 4:1/w", 80)),
        audio("C, G/B, Am, Am/G, F: the bass walks down", bassTabSound("3:3/w | 3:2/w | 3:0/w | 4:3/w | 4:1/w", 80)),
      ] },
      { kind: "learn", blocks: [
        onBass(bassShape("3:3 3:2 3:0 4:3 4:1"), "C, B, A, G, F: one step at a time down the A and E strings."),
        bassTab("3:3/q 3:3/q 3:3/q 3:3/q | 3:2/q 3:2/q 3:2/q 3:2/q | 3:0/q 3:0/q 3:0/q 3:0/q | 4:3/q 4:3/q 4:3/q 4:3/q | 4:1/w", "C, G/B, Am, Am/G, F. The note after the slash is your note.", 70),
      ] },
      { kind: "practice", blocks: [
        choice("What does the bass play in C/E?", ["E", "C", "G"], 0, "The note after the slash is the bass note."),
        choice("In G/B, which chord note is in the bass?", ["The third", "The root", "The fifth"], 0, "B is the third of G."),
        findOnBass("Tap the bass note of D/F♯ on the E string.", "F#1", "F♯ is at fret 2 of the E string.", [4]),
        ear("Roots or a walking slash-chord line?", bassTabSound("3:3/w | 3:2/w | 3:0/w | 4:3/w", 80), ["Roots", "Walking down by step"], 1, "C, B, A, G: every note one step below the last."),
        backing("Play the walking line: C, G/B, Am, Am/G.", [["C", C], ["G/B", G], ["Am", AM], ["Am/G", AM]], 70),
      ] },
    ],
  },
  {
    ...base,
    slug: "walking-bass-basics",
    title: "Walking bass basics",
    order: 6,
    concepts: ["walking-bass"],
    needs: ["slash-chords-on-bass", "twelve-bar-blues"],
    steps: [
      { kind: "understand", blocks: [text(`A **walking bass line** plays **four quarter notes in every bar**, never stopping, moving through the chords. It is the sound of jazz and of much blues.

The basic recipe for each bar:

1. **Beat 1: the root** of the chord.
2. **Beats 2 and 3:** chord tones (the third, the fifth) or scale steps.
3. **Beat 4: an approach note** into the next bar's root, usually a half step below or above.

That is everything from the last few lessons put together: arpeggios, scale steps and approach notes.

This lesson builds the first four bars of a **12-bar blues in A**. Bar after bar on A7 the line goes **A, C♯, E, G♯**, and the G♯ leads straight back into A. In bar 4 the next chord is D7, so the line walks **A, C♯, E, E♭** down into D.`)] },
      { kind: "listen", blocks: [
        audio("Bars 1 to 4 of the blues, walking", bassTabSound(BLUES.slice(0, 4).join(" | ") + " | 3:5/w", 100)),
        audio("The same bars, slower", bassTabSound(BLUES.slice(0, 4).join(" | ") + " | 3:5/w", 70)),
      ] },
      { kind: "learn", blocks: [
        onBass(bassShape("4:5 3:4 3:7 4:4"), "A7 walking shape: A, C♯, E, then G♯ leading back to A."),
        bassTab(BLUES.slice(0, 4).join(" | ") + " | 3:5/w", "Root, third, fifth, approach. The last bar's E♭ leads down into D.", 70),
      ] },
      { kind: "practice", blocks: [
        choice("How many notes in each bar of a walking line?", ["Four quarter notes", "Two half notes", "Eight eighth notes"], 0, "The walk never stops."),
        choice("What usually goes on beat 4?", ["An approach note into the next root", "The root", "A rest"], 0, "It leads the ear to the next bar."),
        choice("Over A7, why does the line use G♯ on beat 4?", ["It is a half step below A, the next root", "It is the seventh of A7", "It is the fifth"], 0, "The seventh of A7 is G natural; G♯ is the approach."),
        findOnBass("Tap the third of A7 on the A string, as in the walking shape.", "C#2", "C♯ is at fret 4 of the A string.", [3]),
        backing("Walk bars 1 to 4 of the blues over the band.", [["A7", A7], ["A7", A7], ["A7", A7], ["A7", A7]], 80),
      ] },
    ],
  },
  {
    ...base,
    slug: "bass-fills",
    title: "Fills that keep the groove",
    order: 7,
    concepts: ["bass-fills"],
    needs: ["walking-bass-basics"],
    steps: [
      { kind: "understand", blocks: [text(`A **fill** is a short burst of extra notes that marks the end of a phrase. Done well, it lifts the song. Done badly, it gets in everyone's way.

Rules that keep fills musical:

- **At the end of a phrase.** Usually the last two beats of bar 4 or bar 8.
- **Short.** Two beats is plenty.
- **From the pentatonic scale.** Its notes never clash with the chord.
- **Land on beat 1.** The fill is a run-up; the next root is the jump. If you are late for beat 1, the fill has failed.
- **Not every phrase.** One fill every four or eight bars feels special. A fill in every bar is just noise.

Here, three bars of A in quarter notes, then a fill on beats 3 and 4 of bar 4: **C, D, E, D** from A minor pentatonic, landing back on A.`)] },
      { kind: "listen", blocks: [
        audio("Four bars of A, no fill", bassTabSound(`${FILL.split(" | ").slice(0, 3).join(" | ")} | 4:5/q 4:5/q 4:5/q 4:5/q | 4:5/w`, 90)),
        audio("The same four bars with a fill at the end", bassTabSound(`${FILL} | 4:5/w`, 90)),
      ] },
      { kind: "learn", blocks: [
        bassTab(`${FILL} | 4:5/w`, "The fill is the last four eighth notes of bar 4: C, D, E, D, then A on beat 1.", 70),
      ] },
      { kind: "practice", blocks: [
        choice("Where does a fill usually go?", ["The last beats of a phrase", "Beat 1 of every bar", "The middle of a verse"], 0, "It marks the end of the phrase."),
        choice("What must happen right after the fill?", ["The next root lands on beat 1", "Another fill", "A rest"], 0, "A late beat 1 ruins the fill."),
        choice("How often should you fill?", ["Every four or eight bars at most", "Every bar", "Never"], 0, "Rare fills feel special."),
        ear("No fill, or a fill?", bassTabSound(`${FILL.split(" | ")[3]} | 4:5/w`, 90), ["No fill", "A fill"], 1, "Eighth notes run up and back on beats 3 and 4."),
        backing("Groove on A minor 7 and make up a two-beat pentatonic fill at the end of every fourth bar.", [["Am7", AM7], ["Am7", AM7], ["Am7", AM7], ["Am7", AM7]], 80),
      ] },
    ],
  },
  {
    ...base,
    slug: "walking-blues-study",
    title: "Study: a walking 12-bar blues",
    order: 8,
    minutes: 8,
    concepts: ["walking-blues-study"],
    needs: ["bass-fills"],
    steps: [
      { kind: "understand", blocks: [text(`The whole 12-bar blues in A, walking. Every bar starts on the root and ends with a note that leads into the next bar.

| Bars | Chords |
|---|---|
| 1–4 | A7, A7, A7, A7 |
| 5–8 | D7, D7, A7, A7 |
| 9–12 | E7, D7, A7, E7 |

Things to notice:

- **Bar 6** walks straight down: D, C, B, B♭, into A.
- **Bar 8** walks up: A, C♯, D, D♯, into E.
- **Bar 12** walks down from E (E, D, B, B♭) and turns the form around to the top.

Learn it four bars at a time at 70. Then play the whole form with the band, twice through without stopping.`)] },
      { kind: "listen", blocks: [
        audio("The walking blues", bassTabSound(BLUES.join(" | "), 100)),
      ] },
      { kind: "learn", blocks: [
        bassTab(BLUES.slice(0, 4).join(" | "), "Bars 1–4: A7.", 70),
        bassTab(BLUES.slice(4, 8).join(" | "), "Bars 5–8: D7, D7, A7, A7.", 70),
        bassTab(BLUES.slice(8).join(" | "), "Bars 9–12: E7, D7, A7, E7.", 70),
      ] },
      { kind: "practice", blocks: [
        choice("Which chords are in bars 9 to 12?", ["E7, D7, A7, E7", "D7, D7, A7, A7", "A7, A7, A7, A7"], 0, "The last line of the blues: V, IV, I, V."),
        ear("Which bar is this: walking down from D or walking up to E?", bassTabSound(BLUES[5], 90), ["Down from D (bar 6)", "Up to E (bar 8)"], 0, "D, C, B, B♭: stepping down to A."),
        backing("The whole blues with the band. Twice through.", BLUES_CHORDS, 90),
      ] },
    ],
  },
];
