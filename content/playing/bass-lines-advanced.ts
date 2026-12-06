// Bass track B2, Bass lines and harmony, Advanced stage (docs/BASS.md).
// Every line is an original study, checked note by note against the bass tuning. The AABA form is 16 bars of
// 4-bar sections, the longest a backing track can loop. These lessons still need their demo videos.
import type { LessonInput } from "@/core/schemas/content";
import { along, audio, backing, bassShape, bassTab, bassTabSound, chords, choice, ear, findOnBass, onBass, rhythm, text, together } from "../helpers";

const base = { moduleSlug: "bass-lines-advanced", track: "bass-lines", strand: "bass", stage: "advanced", isFree: false, version: 1, minutes: 7 } as const;
const DM7 = "D4 F4 A4 C5";
const G7 = "G3 B3 D4 F4";
const CMAJ7 = "C4 E4 G4 B4";
const AM7 = "A3 C4 E4 G4";
const E7 = "E3 G#3 B3 D4";
const A7 = "A3 C#4 E4 G4";
const D7 = "D4 F#4 A4 C5";
const GM7 = "G3 Bb3 D4 F4";
const C7 = "C4 E4 G4 Bb4";
const FMAJ7 = "F3 A3 C4 E4";
const CM7 = "C4 Eb4 G4 Bb4";
const F7 = "F3 A3 C4 Eb4";
const BBMAJ7 = "Bb3 D4 F4 A4";
const C = "C4 E4 G4";
// ii–V–I in C, walking. Beat 4 of each bar leads into the next root.
const TWO_FIVE_C = "3:5/q 2:3/q 2:7/q 2:6/q | 2:5/q 2:3/q 3:5/q 3:2/q | 3:3/q 3:7/q 2:5/q 3:7/q | 3:3/q 3:2/q 3:1/q 4:5/q";
// The same line moved up five frets (F) and down two (B♭): one shape, every key.
const TWO_FIVE_F = "3:10/q 2:8/q 2:12/q 2:11/q | 2:10/q 2:8/q 3:10/q 3:7/q | 3:8/q 3:12/q 2:10/q 3:12/q | 3:8/q 3:7/q 3:6/q 4:10/q";
const TWO_FIVE_BB = "3:3/q 2:1/q 2:5/q 2:4/q | 2:3/q 2:1/q 3:3/q 3:0/q | 3:1/q 3:5/q 2:3/q 3:5/q | 3:1/q 3:0/q 4:4/q 4:3/q";
const DORIAN = "3:5/8 3:5/8 2:3/8 3:5/8 2:7/8 1:4/8 1:5/8 1:4/8";
const AEOLIAN = "3:5/8 3:5/8 2:3/8 3:5/8 2:7/8 1:3/8 1:5/8 1:3/8";
const MIXOLYDIAN = "4:3/8 4:3/8 3:2/8 3:5/8 2:2/8 2:3/8 3:5/8 3:2/8";
const IONIAN = "4:3/8 4:3/8 3:2/8 3:5/8 2:2/8 2:4/8 3:5/8 3:2/8";
const times = (n: number, part: string) => Array(n).fill(part).join(" ");
const PEDAL = Array(4).fill(times(8, "4:3/8")).join(" | ");
const COUNTER_BASS = "3:3/q 3:5/q 2:2/q 2:3/q | 2:5/q 1:4/q 1:5/h";
const COUNTER = rhythm("C2+G4/q D2+F4/q E2+E4/q F2+D4/q | G2+E4/q B2+D4/q C3+C4/h", 70);
const ROOTS_UNDER = rhythm("C2+G4/q C2+F4/q C2+E4/q C2+D4/q | G1+E4/q G1+D4/q C2+C4/h", 70);
const SOLO = "2:7/8 2:10/8 1:7/q 1:9/h | r/w | 2:7/8 2:10/8 1:7/8 2:10/8 2:7/h | r/w";
const BUSY = "2:7/8 2:10/8 1:7/8 1:9/8 1:7/8 2:10/8 2:7/8 2:10/8 | 1:7/8 1:9/8 1:7/8 2:10/8 2:7/8 2:10/8 1:7/8 1:9/8";
// A 16-bar AABA form: I–vi–ii–V in the A sections, a chain of dominants (E7 A7 D7 G7) in the bridge.
const A1 = "3:3/q 3:7/q 2:5/q 2:6/q | 2:7/q 2:5/q 3:7/q 3:6/q | 3:5/q 2:3/q 2:7/q 2:6/q | 2:5/q 2:3/q 3:5/q 3:2/q";
const A2 = "3:3/q 3:7/q 2:5/q 2:6/q | 2:7/q 2:5/q 3:7/q 3:6/q | 3:5/q 2:3/q 2:7/q 2:6/q | 2:5/q 2:3/q 3:5/q 3:6/q";
const BRIDGE = "3:7/q 2:6/q 2:9/q 2:8/q | 2:7/q 1:6/q 1:9/q 1:8/q | 1:7/q 1:5/q 2:7/q 2:6/q | 2:5/q 2:3/q 3:5/q 3:2/q";
const A_BARS: [string, string][] = [["Cmaj7", CMAJ7], ["Am7", AM7], ["Dm7", DM7], ["G7", G7]];
const AABA: [string, string][] = [...A_BARS, ...A_BARS, ["E7", E7], ["A7", A7], ["D7", D7], ["G7", G7], ...A_BARS];
const CHORUS_SOLO = "2:10/8 1:9/8 1:12/q 1:9/h | 1:9/8 1:12/8 1:9/8 1:7/8 2:10/q 2:7/q | r/q 1:7/8 1:10/8 1:7/q 2:7/q | 2:5/8 2:9/8 1:7/8 1:10/8 1:9/q 1:4/q";

export const bassLinesAdvanced: LessonInput[] = [
  {
    ...base,
    slug: "walking-two-five-one-in-every-key",
    title: "Walking the ii–V–I in every key",
    order: 1,
    concepts: ["walking-two-five-one"],
    needs: ["walking-blues-study", "major-and-minor-two-five-one"],
    steps: [
      { kind: "understand", blocks: [text(`The **ii–V–I** is the most common progression in jazz. In C it is **Dm7, G7, Cmaj7**. Walk it well and you can walk most standards.

The method from the walking blues still holds: **root on beat 1**, chord tones or scale notes on beats 2 and 3, and on **beat 4 a note that leads into the next root**. Two kinds of leading note:

- **Chromatic approach:** a half step above or below the next root. Over Dm7, beat 4 is A♭, falling to G.
- **Dominant approach:** the **fifth** of the next chord. At the end of the line, A leads back to D, because A is the fifth of D.

**Every key.** This line uses no open strings, so the whole shape moves. Slide it up five frets and it is a ii–V–I in **F** (Gm7, C7, Fmaj7); down two and it is in **B♭** (Cm7, F7, B♭maj7). Learn the shape, then take it around the circle of fifths, one key a day.`)] },
      { kind: "listen", blocks: [
        audio("Walking ii–V–I in C", bassTabSound(TWO_FIVE_C, 110)),
        audio("The same shape in F", bassTabSound(TWO_FIVE_F, 110)),
        audio("And in B♭", bassTabSound(TWO_FIVE_BB, 110)),
      ] },
      { kind: "learn", blocks: [
        bassTab(TWO_FIVE_C, "In C. Beat 4 leads in: A♭ to G (from above), B to C (from below), and A to D (the fifth of D).", 90),
        bassTab(TWO_FIVE_F, "The same shape, five frets up: now in F.", 90),
      ] },
      { kind: "practice", blocks: [
        choice("What is a chromatic approach?", ["A half step above or below the next root", "The fifth of the next chord", "The root played twice"], 0, "It slides into the target by one fret."),
        choice("What is a dominant approach to D?", ["A, the fifth of D", "C#, a half step below", "D again"], 0, "The fifth of the next chord, on beat 4."),
        choice("The line in C moves up five frets. Which key is it in now?", ["F", "G", "D"], 0, "Five half steps above C is F."),
        findOnBass("The next chord is G7. Tap the note on the D string that approaches G from a half step above.", "G#2", "A♭ (G♯), the D string, fret 6.", [2]),
        ear("Which approach ends this bar, chromatic or dominant?", bassTabSound("3:3/q 3:2/q 3:1/q 4:5/q | 3:5/w", 110), ["Chromatic", "Dominant"], 1, "A, the fifth of D, leads into D."),
        backing("Walk the ii–V–I in C, then try the F shape over the second loop.", [["Dm7", DM7], ["G7", G7], ["Cmaj7", CMAJ7], ["Cmaj7", CMAJ7], ["Gm7", GM7], ["C7", C7], ["Fmaj7", FMAJ7], ["Fmaj7", FMAJ7], ["Cm7", CM7], ["F7", F7], ["Bbmaj7", BBMAJ7], ["Bbmaj7", BBMAJ7]], 100),
      ] },
    ],
  },
  {
    ...base,
    slug: "dorian-and-mixolydian-grooves",
    title: "Dorian and Mixolydian grooves",
    order: 2,
    concepts: ["modal-bass-grooves"],
    needs: ["walking-two-five-one-in-every-key", "characteristic-notes"],
    steps: [
      { kind: "understand", blocks: [text(`A song that sits on one chord for a long time is a **modal** song, and the bass decides which mode it is. Each mode has one **characteristic note** that gives it away. Put that note in your groove and the mode comes alive.

**Dorian, over a minor chord.** D Dorian is D E F G A **B** C. Natural minor would have B♭; Dorian has **B natural**, the major sixth. It sounds minor but bright, funky and hopeful.

**Mixolydian, over a dominant chord.** G Mixolydian is G A B C D E **F**. The major scale would have F♯; Mixolydian has **F natural**, the flat seventh. It sounds major but bluesy and relaxed.

Both grooves below change only one note from the plain version. Listen for it.`)] },
      { kind: "listen", blocks: [
        audio("D Dorian groove: the B natural is the sound", bassTabSound(`${DORIAN} | ${DORIAN}`, 96)),
        audio("The same with B♭ (natural minor), for comparison", bassTabSound(`${AEOLIAN} | ${AEOLIAN}`, 96)),
        audio("G Mixolydian groove: the F natural", bassTabSound(`${MIXOLYDIAN} | ${MIXOLYDIAN}`, 96)),
        audio("The same with F♯ (major), for comparison", bassTabSound(`${IONIAN} | ${IONIAN}`, 96)),
      ] },
      { kind: "learn", blocks: [
        onBass(bassShape("3:5 3:7 2:3 2:5 2:7 1:4 1:5 1:7"), "D Dorian in one position. The B, G string fret 4, is the characteristic note."),
        bassTab(`${DORIAN} | ${DORIAN}`, "Dorian groove over Dm7: D, F, A, then B and C.", 80),
        onBass(bassShape("4:3 4:5 3:2 3:3 3:5 2:2 2:3 2:5"), "G Mixolydian in one position. The F, D string fret 3, is the characteristic note."),
        bassTab(`${MIXOLYDIAN} | ${MIXOLYDIAN}`, "Mixolydian groove over G7: G, B, D, E, F.", 80),
      ] },
      { kind: "practice", blocks: [
        choice("Which note makes D Dorian different from D natural minor?", ["B natural", "F natural", "C sharp"], 0, "Natural minor has B♭; Dorian raises it."),
        choice("Which note makes G Mixolydian different from G major?", ["F natural", "F sharp", "B flat"], 0, "The flat seventh."),
        choice("Over a long dominant 7 chord, which mode fits?", ["Mixolydian", "Dorian", "Natural minor"], 0, "Mixolydian has the major third and the flat seventh, like the chord."),
        findOnBass("Tap the characteristic note of D Dorian on the G string.", "B2", "B natural, the G string, fret 4.", [1]),
        ear("Dorian or natural minor?", bassTabSound(DORIAN, 96), ["Dorian", "Natural minor"], 0, "B natural: the bright major sixth."),
        backing("Groove on Dm7 with the Dorian line, then make up your own using the B.", [["Dm7", DM7], ["Dm7", DM7], ["Dm7", DM7], ["Dm7", DM7]], 96),
      ] },
    ],
  },
  {
    ...base,
    slug: "pedal-points",
    title: "Pedal points",
    order: 3,
    concepts: ["pedal-point"],
    needs: ["dorian-and-mixolydian-grooves"],
    steps: [
      { kind: "understand", blocks: [text(`A **pedal point** is one bass note held or repeated while the chords above it change. The name comes from the organ, where the feet hold a low note on the pedals.

- **Tonic pedal:** the bass stays on the key note. In G: the chords go G, C, D, G and the bass stays on **G**. The chords move, but the music feels anchored, calm, like a drone.
- **Dominant pedal:** the bass stays on the **fifth** of the key. In G, that is **D**. It builds tension, because the ear wants the bass to fall to G. Players use it at the end of a bridge before the last chorus.

The rule for a pedal: **commit**. Keep the rhythm steady and do not drift to the chord roots. The friction between your note and the moving chords is the whole effect.`)] },
      { kind: "listen", blocks: [
        audio("A tonic pedal: G under G, C, D, G", chords("G1 G3 B3 D4", "G1 C4 E4 G4", "G1 D4 F#4 A4", "G1 G3 B3 D4")),
        audio("The same chords with the bass on the roots", chords("G1 G3 B3 D4", "C2 C4 E4 G4", "D2 D4 F#4 A4", "G1 G3 B3 D4")),
        audio("A dominant pedal on D, resolving to G", chords("D2 D4 F#4 A4", "D2 C4 E4 G4", "D2 B3 D4 G4", "D2 D4 F#4 A4", "G1 G3 B3 D4")),
      ] },
      { kind: "learn", blocks: [
        bassTab(PEDAL, "Steady eighth notes on G for four bars, while the band plays G, C, D, G above.", 80),
      ] },
      { kind: "practice", blocks: [
        choice("What is a pedal point?", ["One bass note held while the chords change", "A note played with the foot", "A fast run"], 0, "The bass stays; the harmony moves."),
        choice("In the key of G, which note is the dominant pedal?", ["D", "G", "C"], 0, "The fifth of the key."),
        choice("Which pedal builds tension before a resolution?", ["The dominant pedal", "The tonic pedal", "Neither"], 0, "The ear wants it to fall to the key note."),
        ear("Pedal point, or moving roots?", chords("G1 G3 B3 D4", "G1 C4 E4 G4", "G1 D4 F#4 A4", "G1 G3 B3 D4"), ["Pedal point", "Moving roots"], 0, "The lowest note never changes."),
        backing("Hold a G pedal under G, C, D, G. Steady eighths; do not follow the chords.", [["G", "G3 B3 D4"], ["C/G", C], ["D/G", "D4 F#4 A4"], ["G", "G3 B3 D4"]], 80),
      ] },
    ],
  },
  {
    ...base,
    slug: "counter-melody-on-bass",
    title: "Counter-melody: a bass line that sings",
    order: 4,
    concepts: ["bass-counter-melody"],
    needs: ["pedal-points", "contrary-motion"],
    steps: [
      { kind: "understand", blocks: [text(`A great bass line can be a **second melody**: it holds the harmony together and is still worth humming on its own.

The strongest tool is **contrary motion**: when the melody goes down, the bass goes up, and the other way round. The two lines move apart and together like a pair of scissors, and each one stays clear.

Here, the melody falls **G, F, E, D**, then **E, D, C**. The bass climbs against it: **C, D, E, F**, then **G, B, C**. The two meet on C at the end.

Two more habits of a singing bass line:

- **Move when the melody holds.** When the melody sustains a long note, that is the bass's moment to move.
- **Hold when the melody is busy.** Get out of its way.`)] },
      { kind: "listen", blocks: [
        audio("The melody alone", rhythm("G4/q F4/q E4/q D4/q | E4/q D4/q C4/h", 70)),
        audio("With plain roots under it", ROOTS_UNDER),
        audio("With a counter-melody in contrary motion", COUNTER),
      ] },
      { kind: "learn", blocks: [
        bassTab(COUNTER_BASS, "The bass climbs C, D, E, F, then G, B, C, while the melody falls.", 60),
      ] },
      { kind: "practice", blocks: [
        choice("What is contrary motion?", ["The bass and the melody move in opposite directions", "Both lines move the same way", "The bass stays still"], 0, "One goes up as the other goes down."),
        choice("When is the best moment for the bass to move?", ["When the melody holds a long note", "When the melody is busiest", "Never"], 0, "Fill the space, do not fight for it."),
        ear("Plain roots, or a counter-melody?", COUNTER, ["Plain roots", "Counter-melody"], 1, "The bass climbs step by step against the falling melody."),
        ear("Which way does the bass move in bar 1 here?", COUNTER, ["Up", "Down", "It stays still"], 0, "C, D, E, F: up, as the melody comes down."),
        along("Play the counter-melody under the melody. Then invent your own: climb when the melody falls.", rhythm("G4/q F4/q E4/q D4/q | E4/q D4/q C4/h", 70), 70),
      ] },
    ],
  },
  {
    ...base,
    slug: "reharmonising-with-the-bass",
    title: "Reharmonising with the bass",
    order: 5,
    concepts: ["bass-reharmonisation"],
    needs: ["counter-melody-on-bass", "reharmonising-a-melody", "slash-chords-on-bass"],
    steps: [
      { kind: "understand", blocks: [text(`The bass has a power no one else in the band has: change **one note** and you change the **name of the chord**. The guitarist plays a C major triad (C, E, G) and does not move. You choose what it means.

- **Bass on C:** plain **C major**.
- **Bass on A:** A, C, E, G is **A minor 7**. The same triad now sounds sad.
- **Bass on F:** F, C, E, G is an **F major 7 with a ninth, but no third**. Open and dreamy.
- **Bass on D:** D, C, E, G is **D9sus4** (also written C/D). It floats, waiting to go somewhere.

This is how you reharmonise without asking anyone to change anything. Use it with care: when the singer is on a long note, check that your new bass note does not clash with it. And agree it with the band first; a surprise reharmonisation at a gig is a surprise for everybody.`)] },
      { kind: "listen", blocks: [
        audio("C major triad over C, A, F, then D", chords("C2 C4 E4 G4", "A1 C4 E4 G4", "F1 C4 E4 G4", "D2 C4 E4 G4")),
        audio("Bass on A: A minor 7", together("A1 C4 E4 G4")),
        audio("Bass on D: D9sus4", together("D2 C4 E4 G4")),
      ] },
      { kind: "learn", blocks: [
        onBass(bassShape("3:3 4:5 4:1 3:5"), "Four bass notes under one C triad: C, A, F, D."),
        bassTab("3:3/w | 4:5/w | 4:1/w | 3:5/w", "One note a bar under an unchanging C triad. Four chords from one.", 60),
      ] },
      { kind: "practice", blocks: [
        choice("A C major triad over an A in the bass is which chord?", ["A minor 7", "A major", "C major"], 0, "A, C, E, G."),
        choice("What does a C triad become over D?", ["D9sus4", "D minor", "D major 7"], 0, "D, then C (flat 7), E (9) and G (sus 4)."),
        choice("What should you check before moving the bass under a held vocal note?", ["That the new bass note does not clash with it", "That you play louder", "Nothing"], 0, "The melody note has to fit the new chord."),
        ear("Which bass note is under the C triad here: C or A?", together("A1 C4 E4 G4"), ["C", "A"], 1, "It sounds minor: A minor 7."),
        findOnBass("Tap the bass note that turns a C triad into F major 7 (no third), on the E string.", "F1", "F, the E string, fret 1.", [4]),
        backing("The band holds C for four bars. Play C, A, F, D under it, one per bar, and hear the chord change.", [["C", C], ["C", C], ["C", C], ["C", C]], 60),
      ] },
    ],
  },
  {
    ...base,
    slug: "soloing-on-bass",
    title: "Soloing on bass",
    order: 6,
    concepts: ["bass-soloing"],
    needs: ["reharmonising-with-the-bass", "motifs-and-phrasing"],
    steps: [
      { kind: "understand", blocks: [text(`A bass solo needs the same things as any solo, with three changes to suit the instrument.

- **Move up the neck.** Low notes turn to mud without the band's support. Solo on the D and G strings, from fret 5 upwards, where the notes are clear.
- **Leave space.** When the bass solos, the band usually plays quietly or stops. A phrase, then silence, then a reply: the gaps let the listener hear each idea.
- **Think in phrases, not scales.** Play a short idea (a **question**), rest, then repeat its start and end it differently (an **answer**).

The solo below uses four notes of A minor pentatonic, high on the neck: A, C, D, E. Bar 1 asks, ending up on E. Bar 3 answers, ending home on A. Bars 2 and 4 are silence, and that is on purpose.

Then compare a busy version that never stops. It uses the same notes but says nothing.`)] },
      { kind: "listen", blocks: [
        audio("Question, space, answer, space", bassTabSound(SOLO, 90)),
        audio("The same notes with no space", bassTabSound(BUSY, 90)),
      ] },
      { kind: "learn", blocks: [
        onBass(bassShape("2:7 2:10 1:7 1:9"), "A, C, D, E high on the D and G strings: clear notes for soloing."),
        bassTab(SOLO, "A question (ending up on E), a bar of space, the answer (ending on A), a bar of space.", 70),
      ] },
      { kind: "practice", blocks: [
        choice("Where on the neck does a bass solo usually sound clearest?", ["Higher, on the D and G strings", "Low, on the E string", "Only on open strings"], 0, "Low notes get muddy without the band."),
        choice("How does an answer phrase relate to the question?", ["It starts the same and ends differently", "It is completely new", "It is the question backwards"], 0, "Same start, a new ending: usually home."),
        ear("Does this solo leave space?", bassTabSound(BUSY, 90), ["Yes", "No"], 1, "It never stops: the same notes, but no phrases."),
        backing("Solo over A minor 7: a two-bar question, a two-bar answer, with space in each.", [["Am7", AM7], ["Am7", AM7], ["Am7", AM7], ["Am7", AM7]], 90),
      ] },
    ],
  },
  {
    ...base,
    slug: "walking-an-aaba-form",
    title: "Walking an AABA form",
    order: 7,
    concepts: ["aaba-walking"],
    needs: ["soloing-on-bass", "turnarounds", "other-secondary-dominants"],
    steps: [
      { kind: "understand", blocks: [text(`Many jazz standards use the **AABA** form: a section, the same section again, a contrasting **bridge** (B), and the first section once more.

This original form is 16 bars, four to a section:

- **A:** Cmaj7, Am7, Dm7, G7 (I, vi, ii, V). It turns around and lands back on C.
- **B (the bridge):** E7, A7, D7, G7. Each chord is a **secondary dominant** that resolves down a fifth to the next, until G7 leads home to C.

Walking it:

- Each A uses the same line, with chromatic approaches on beat 4.
- **The second A must lead into the bridge.** Its last note becomes D♯, rising to E (the root of E7), instead of B rising to C.
- In the bridge, the line climbs to the G string for the A7 and D7 bars, then comes down to land on C.

Always know where you are in the form. Count the sections: **A, A, B, A**.`)] },
      { kind: "listen", blocks: [
        audio("The A section", bassTabSound(A1, 120)),
        audio("The bridge", bassTabSound(BRIDGE, 120)),
      ] },
      { kind: "learn", blocks: [
        bassTab(A1, "A section: Cmaj7, Am7, Dm7, G7. Beat 4 always leads into the next root.", 100),
        bassTab(A2, "The second A: the last note becomes D♯, rising into the bridge's E7.", 100),
        bassTab(BRIDGE, "The bridge: E7, A7, D7, G7. Chord tones up to the G string, then down to C.", 100),
      ] },
      { kind: "practice", blocks: [
        choice("What is the order of an AABA form?", ["A section twice, the bridge, then A again", "Two different sections, alternating", "A bridge, then three A sections"], 0, "A, A, B, A."),
        choice("Why does the second A end differently?", ["It must lead into the bridge, not back to C", "To be louder", "It is a mistake"], 0, "Beat 4 always aims at the next root: here, E."),
        choice("What links the bridge chords E7, A7, D7, G7?", ["Each is the dominant of the next, a fifth below", "They are all in A minor", "Nothing"], 0, "A chain of secondary dominants leading back to C."),
        findOnBass("The bridge starts on E7. Tap its root on the A string.", "E2", "E, the A string, fret 7.", [3]),
        backing("Walk the whole 16-bar AABA form. Say the section letter on each first beat.", AABA, 110),
      ] },
    ],
  },
  {
    ...base,
    slug: "walking-chorus-and-solo-study",
    title: "Study: a walking chorus and a solo",
    order: 8,
    minutes: 8,
    concepts: ["walking-solo-study"],
    needs: ["walking-an-aaba-form"],
    steps: [
      { kind: "understand", blocks: [text(`This study is how a bassist spends a typical jazz tune: walk the band through the form, then take a solo when it is your turn.

**Part 1: the walking chorus.** All 16 bars of the AABA form from the last lesson, at a steady tempo. Keep the quarter notes even and the roots on beat 1.

**Part 2: the solo.** Four bars over the A section, high on the neck. It uses **chord tones** for each chord: C, E and G over Cmaj7; A, C, E and G over Am7 (with D passing between them); D, F and A over Dm7; then G, B, D and F over G7, ending on B to lead home to C.

Notice how the solo outlines each chord, so the listener can hear the changes even when the band drops out. That is the bassist's job even while soloing.`)] },
      { kind: "listen", blocks: [
        audio("Part 1: the walking chorus", bassTabSound(`${A1} | ${A2} | ${BRIDGE} | ${A1}`, 120)),
        audio("Part 2: a four-bar solo on the A section", bassTabSound(CHORUS_SOLO, 100)),
      ] },
      { kind: "learn", blocks: [
        bassTab(`${A1} | ${A2} | ${BRIDGE} | ${A1}`, "The walking chorus: A, A, B, A.", 100),
        bassTab(CHORUS_SOLO, "The solo: chord tones for each chord, high on the D and G strings.", 80),
      ] },
      { kind: "practice", blocks: [
        choice("What should a bass solo outline so the changes are still heard?", ["The chord tones of each chord", "One scale for everything", "Only the root"], 0, "The listener hears the harmony through your notes."),
        choice("The solo ends its G7 bar on B. Why?", ["B is a half step below C, leading home", "It is the root of G7", "It is the lowest note"], 0, "B, the third of G7, resolves up to C."),
        ear("Walking chorus, or solo?", bassTabSound(CHORUS_SOLO, 100), ["Walking chorus", "Solo"], 1, "Uneven rhythm, high on the neck, with a rest."),
        backing("Walk one full chorus.", AABA, 110),
        backing("Then solo over the A section, using chord tones.", A_BARS, 100),
      ] },
    ],
  },
];
