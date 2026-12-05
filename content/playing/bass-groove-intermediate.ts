// Bass track B1, Groove and timing, Intermediate stage (docs/BASS.md).
// OWNER REVIEW: how a ghost note is played, and the short style descriptions (rock, disco, funk), are standard
// teaching written from memory. Marked below. These lessons also still need their demo videos.
// Not here yet: the reggae and Motown-style studies, which need the owner's (or a bassist's) input on feel.
import type { LessonInput } from "@/core/schemas/content";
import { audio, backing, bassTab, bassTabSound, choice, dynamic, ear, rhythm, text } from "../helpers";

const base = { moduleSlug: "bass-groove-intermediate", track: "bass-groove", strand: "bass", stage: "intermediate", isFree: false, version: 1, minutes: 7 } as const;
const times = (n: number, part: string) => Array(n).fill(part).join(" ");
const SIXTEENTHS = times(16, "4:0/16");
const GALLOP = times(4, "4:0/8 4:0/16 4:0/16");
const REVERSE = times(4, "4:0/16 4:0/16 4:0/8");
const SYNC = (s: string) => `${s}/8 ${s}/q ${s}/8 ${s}/q ${s}/q`; // 1, & of 1, & of 2, 3, 4: nothing starts on beat 2
const GHOSTS = "4:5/16 4:5/16^x 4:5/16^x 4:5/16 r/16 4:5/16^x 3:7/16 3:7/16^x 4:5/16 4:5/16^x 4:3/16 4:3/16^x 4:5/8 4:5/16^x 4:5/16^x";
const NO_GHOSTS = "4:5/16 r/16 r/16 4:5/16 r/16 r/16 3:7/16 r/16 4:5/16 r/16 4:3/16 r/16 4:5/8 r/16 r/16";
const BACKBEAT = "4:0/8 4:0/8 4:0/8^a 4:0/8 4:0/8 4:0/8 4:0/8^a 4:0/8";
const OFFBEAT = "4:0/8 4:0/8^a 4:0/8 4:0/8^a 4:0/8 4:0/8^a 4:0/8 4:0/8^a";
const SHUFFLE_E = "4:0/qt 4:0/8t 3:2/qt 3:2/8t 3:4/qt 3:4/8t 3:2/qt 3:2/8t";
const SHUFFLE_A = "3:0/qt 3:0/8t 2:2/qt 2:2/8t 2:4/qt 2:4/8t 2:2/qt 2:2/8t";
const ROCK = "4:5/8 4:5/8 4:5/8 4:5/8 4:5/8 4:5/8 2:7/8 3:7/8";
const DISCO = times(4, "4:5/8 2:7/8");
const FUNK = GHOSTS.replace("4:5/16", "4:5/16^a");
const AM7 = "A3 C4 E4 G4";
const E7 = "E3 G#3 B3 D4";
const A7 = "A3 C#4 E4 G4";
const VERSE = "4:3/8 4:3/8 4:3/8 4:3/8 4:3/8 4:3/8 4:3/8 4:3/8 | 4:0/8 4:0/8 4:0/8 4:0/8 4:0/8 4:0/8 4:0/8 4:0/8 | 3:3/8 3:3/8 3:3/8 3:3/8 3:3/8 3:3/8 3:3/8 3:3/8 | 3:5/8 3:5/8 3:5/8 3:5/8 3:5/8 3:3/8 3:2/8 3:0/8";
const CHORUS = `${times(4, "4:3/8 2:5/8")} | ${times(4, "3:5/8 1:7/8")} | ${times(4, "4:0/8 2:2/8")} | ${times(4, "3:3/8 1:5/8")}`;

export const bassGrooveIntermediate: LessonInput[] = [
  {
    ...base,
    slug: "sixteenth-note-bass-lines",
    title: "Sixteenth-note lines",
    order: 1,
    concepts: ["bass-sixteenths"],
    needs: ["first-groove-study", "sixteenth-notes"],
    steps: [
      { kind: "understand", blocks: [text(`Split each eighth note in two and you have **sixteenth notes**: four on every beat. Count them **1 e & a, 2 e & a**.

Four notes per beat on every beat is a lot of notes for a bass line. What bass players use far more often are **groups that mix eighths and sixteenths** inside one beat:

- **The gallop:** an eighth, then two sixteenths. Count **1 & a**. It pushes forward.
- **The reverse:** two sixteenths, then an eighth. Count **1 e &**. It trips into the beat.

The trick for both is **subdividing in your head**: keep the four sixteenths of every beat running silently, even when you only play some of them. Your notes then land on those silent clicks and never rush.

Start every exercise slowly, at 60. Sixteenths at a slow tempo teach your hands more than sloppy ones at a fast tempo.`)] },
      { kind: "listen", blocks: [
        audio("Steady sixteenth notes on E, at 60", bassTabSound(SIXTEENTHS, 60)),
        audio("The gallop: 1 & a", bassTabSound(GALLOP, 70)),
        audio("The reverse: 1 e &", bassTabSound(REVERSE, 70)),
      ] },
      { kind: "learn", blocks: [
        bassTab(SIXTEENTHS, "Four notes on every beat. Say 1 e & a, 2 e & a as you play.", 60),
        bassTab(`${GALLOP} | ${GALLOP.replaceAll("4:0", "3:0")}`, "The gallop on E, then on A. The eighth note lands on the beat; the two sixteenths fill the second half.", 60),
        bassTab(`${REVERSE} | ${REVERSE.replaceAll("4:0", "3:0")}`, "The reverse: two quick notes, then a longer one.", 60),
      ] },
      { kind: "practice", blocks: [
        choice("How many sixteenth notes fit in one beat?", ["Four", "Two", "Three"], 0, "Two eighths, each split in half."),
        choice("How is the gallop counted?", ["1 & a", "1 e &", "1 e & a"], 0, "An eighth on 1, sixteenths on & and a."),
        ear("Gallop or reverse?", bassTabSound(GALLOP, 70), ["Gallop", "Reverse"], 0, "Long note first, then two quick ones."),
        ear("And this?", bassTabSound(REVERSE, 70), ["Gallop", "Reverse"], 1, "Two quick notes, then the long one."),
        bassTab(`${GALLOP} | ${GALLOP} | ${GALLOP.replaceAll("4:0", "3:0")} | ${GALLOP.replaceAll("4:0", "3:0")}`, "Play the gallop along with the loop at 60, then 80.", 60),
      ] },
    ],
  },
  {
    ...base,
    slug: "bass-syncopation",
    title: "Syncopation and pushes",
    order: 2,
    concepts: ["bass-syncopation"],
    needs: ["sixteenth-note-bass-lines", "syncopation"],
    steps: [
      { kind: "understand", blocks: [text(`**Syncopation** means notes that start between the beats, where the ear does not expect them. It is what makes a line feel like it is dancing rather than marching.

A simple syncopated bar: notes on **1, the & of 1, the & of 2, 3 and 4**. Nothing starts on beat 2; the note from the & of 1 rings straight through it.

The bass player's favourite syncopation is the **push** (also called an anticipation): the next chord's root arrives **an eighth note early**, on the **& of 4**, and rings over the bar line into beat 1. The band feels the change coming a moment before it lands.

Two rules keep syncopation solid:

- **Count harder, not less.** The off-beat notes are only exciting if the beat underneath is perfectly steady.
- **Do not syncopate everything.** A line needs some notes on the beat for the pushes to push against.`)] },
      { kind: "listen", blocks: [
        audio("Straight: a note on every beat", bassTabSound("4:0/q 4:0/q 4:0/q 4:0/q | 3:0/q 3:0/q 3:0/q 3:0/q", 80)),
        audio("Syncopated: 1, & of 1, & of 2, 3, 4", bassTabSound(`${SYNC("4:0")} | ${SYNC("3:0")}`, 80)),
        audio("The push: the A arrives on the & of 4 and rings into the next bar", rhythm("E1/q E1/q E1/q E1/8 A1/8~ | A1/q A1/q A1/q A1/q", 80)),
      ] },
      { kind: "learn", blocks: [
        bassTab(`${SYNC("4:0")} | ${SYNC("3:0")}`, "No note starts on beat 2: the one before it rings through. Count every beat out loud anyway.", 70),
        bassTab("4:0/q 4:0/q 4:0/q 4:0/8 3:0/8 | 3:0/q 3:0/q 3:0/q 3:0/q", "The push, written inside the bars: the A comes on the & of 4. In a real song it is usually tied over and not plucked again on beat 1.", 70),
      ] },
      { kind: "practice", blocks: [
        choice("What makes a note syncopated?", ["It starts between the beats, where the ear does not expect it", "It is louder", "It is higher"], 0, "Off-beat starts are the heart of syncopation."),
        choice("In a push, when does the next chord's root arrive?", ["An eighth note early, on the & of 4", "On beat 2 of the new bar", "Exactly on beat 1"], 0, "It anticipates the change and rings into beat 1."),
        ear("Straight or syncopated?", bassTabSound(SYNC("4:0"), 80), ["Straight", "Syncopated"], 1, "Nothing starts on beat 2."),
        ear("Does the change to A arrive on beat 1 or early?", rhythm("E1/q E1/q E1/q E1/8 A1/8~ | A1/q A1/q A1/q A1/q", 80), ["On beat 1", "Early, on the & of 4"], 1, "The A sounds half a beat before the bar line."),
        backing("Play the syncopated bar under each chord: E minor, then A, round and round.", [["Em", "E3 G3 B3"], ["A", "A3 C#4 E4"], ["Em", "E3 G3 B3"], ["A", "A3 C#4 E4"]], 80),
      ] },
    ],
  },
  {
    ...base,
    slug: "ghost-notes",
    title: "Ghost notes",
    order: 3,
    concepts: ["ghost-notes"],
    needs: ["bass-syncopation", "muting-with-both-hands"],
    steps: [
      // OWNER REVIEW: how a ghost note is played.
      { kind: "understand", blocks: [text(`A **ghost note** is a muted, nearly pitchless note: more of a thud than a tone. In tab it is written as an **x**.

To play one, let your fretting finger **rest on the string without pressing it down**, and pluck as normal. The string cannot ring, so you hear a short, soft click.

Ghost notes are the secret of funk and many pop grooves. They:

- **fill the gaps between the real notes**, so the line keeps moving even where no pitch is wanted;
- **lock you to the sixteenth-note pulse**, because your plucking hand never stops;
- **make the real notes stand out** by contrast.

Keep them quiet. A ghost note that is too loud stops being a ghost and starts to muddy the line.`)] },
      { kind: "listen", blocks: [
        audio("A groove in A without ghost notes", bassTabSound(NO_GHOSTS, 70)),
        audio("The same groove with ghost notes filling the gaps", bassTabSound(GHOSTS, 70)),
      ] },
      { kind: "learn", blocks: [
        bassTab(NO_GHOSTS, "The real notes only: A, E, A, G, A.", 60),
        bassTab(GHOSTS, "The x's are ghost notes: the fretting finger rests on the string without pressing. Keep them soft.", 60),
      ] },
      { kind: "practice", blocks: [
        choice("How is a ghost note written in tab?", ["As an x", "As a 0", "In brackets"], 0, "The x means a muted, pitchless note."),
        choice("How do you play a ghost note?", ["Rest the fretting finger on the string without pressing, and pluck", "Pluck very hard", "Slide into the note"], 0, "The string cannot ring, so it thuds."),
        choice("Why use ghost notes?", ["They fill the gaps and keep you locked to the sixteenth-note pulse", "They make the line louder", "They change the chord"], 0, "And they make the real notes stand out."),
        ear("With or without ghost notes?", bassTabSound(GHOSTS, 70), ["With ghost notes", "Without"], 0, "Soft clicks fill the spaces between the real notes."),
        backing("Play the ghost-note groove over an A minor 7 vamp.", [["Am7", AM7], ["Am7", AM7], ["Am7", AM7], ["Am7", AM7]], 70),
      ] },
    ],
  },
  {
    ...base,
    slug: "bass-accents-and-dynamics",
    title: "Accents and dynamics",
    order: 4,
    concepts: ["bass-dynamics"],
    needs: ["ghost-notes"],
    steps: [
      { kind: "understand", blocks: [text(`The same notes can feel completely different depending on **which ones are louder**.

An **accent** (written **>** above the tab) is a note played louder than the ones around it. Move the accents and the groove changes, even though nothing else does:

- **Accents on 2 and 4** line up with the snare drum's backbeat. Solid, rock and pop.
- **Accents on every &** push against the beat. Restless, dance-like.

**Dynamics** are the overall loudness of a section. A good bass player plays a verse quietly and lifts the chorus, so the song grows. Most beginners play everything at one level, and the song stays flat.

Both come from the plucking hand: dig in a little more for an accent; pluck more lightly, nearer the neck, for a soft verse.`)] },
      { kind: "listen", blocks: [
        audio("Eighth notes, accents on beats 2 and 4", bassTabSound(BACKBEAT, 80)),
        audio("The same notes, accents on every &", bassTabSound(OFFBEAT, 80)),
        audio("A quiet verse line", dynamic("G1 G1 G1 G1 E1 E1 E1 E1", 0.3, 90)),
        audio("The same line, loud, as a chorus", dynamic("G1 G1 G1 G1 E1 E1 E1 E1", 1, 90)),
      ] },
      { kind: "learn", blocks: [
        bassTab(`${BACKBEAT} | ${BACKBEAT.replaceAll("4:0", "3:0")}`, "Accents on 2 and 4, with the snare. Every other note a little softer.", 70),
        bassTab(`${OFFBEAT} | ${OFFBEAT.replaceAll("4:0", "3:0")}`, "Accents on every &. Same notes, a different groove.", 70),
      ] },
      { kind: "practice", blocks: [
        ear("Where are the accents?", bassTabSound(OFFBEAT, 80), ["On beats 2 and 4", "On every &"], 1, "Every second note, between the clicks."),
        ear("And here?", bassTabSound(BACKBEAT, 80), ["On beats 2 and 4", "On every &"], 0, "With clicks 2 and 4."),
        ear("Verse or chorus?", dynamic("G1 G1 G1 G1", 0.3, 90), ["Quiet verse", "Loud chorus"], 0, "A soft touch keeps the verse low so the chorus can lift."),
        choice("Accents on 2 and 4 line up with which drum?", ["The snare", "The kick", "The cymbals"], 0, "The backbeat is the snare's job."),
        choice("Why play the verse quieter than the chorus?", ["So the song grows", "To save energy", "Because the verse is less important"], 0, "Dynamics shape the whole song."),
      ] },
    ],
  },
  {
    ...base,
    slug: "shuffle-and-swing-on-bass",
    title: "Shuffle and swing",
    order: 5,
    concepts: ["bass-shuffle"],
    needs: ["bass-accents-and-dynamics", "swing-and-shuffle"],
    steps: [
      { kind: "understand", blocks: [text(`In **swing** and **shuffle**, eighth notes are not even. Each pair is played **long–short**: the first note takes two thirds of the beat, the second one third. It is the bounce of blues, swing and many rock and roll songs.

Think of each beat as a **triplet** (1-trip-let) and play on the first and third parts: **1 . let, 2 . let**.

The classic shuffle bass line walks up the chord: **root, fifth, sixth, fifth**, two swung notes on each. Over E that is E, B, C♯, B; over A it is A, E, F♯, E. The same shape moves to every chord of a blues.

Keep the long notes full and the short notes light. If the short note gets too long, the shuffle turns back into straight eighths.`)] },
      { kind: "listen", blocks: [
        audio("Straight eighth notes", bassTabSound(times(8, "4:0/8"), 80)),
        audio("Swung eighth notes: long, short", bassTabSound(times(4, "4:0/qt 4:0/8t"), 80)),
        audio("The shuffle line over E, then A", bassTabSound(`${SHUFFLE_E} | ${SHUFFLE_A}`, 90)),
      ] },
      { kind: "learn", blocks: [
        bassTab(times(4, "4:0/qt 4:0/8t"), "Swung eighths on E. The count shows each beat; the second note of each pair is short.", 70),
        bassTab(`${SHUFFLE_E} | ${SHUFFLE_A}`, "Root, fifth, sixth, fifth, two swung notes each: over E, then the same shape over A.", 70),
      ] },
      { kind: "practice", blocks: [
        ear("Straight or swung?", bassTabSound(times(4, "3:0/qt 3:0/8t"), 80), ["Straight", "Swung"], 1, "Long–short pairs."),
        choice("In a swung pair, how long is the first note?", ["Two thirds of the beat", "Half the beat", "The whole beat"], 0, "Long–short: two thirds, then one third."),
        choice("Which notes make the shuffle line over E?", ["E, B, C♯, B", "E, G, A, G", "E, F♯, G♯, A"], 0, "Root, fifth, sixth, fifth."),
        choice("What is the sixth of A?", ["F♯", "F", "G"], 0, "A B C♯ D E F♯: the sixth note of A major."),
        backing("Play the shuffle line: two bars of E7, two of A7.", [["E7", E7], ["E7", E7], ["A7", A7], ["A7", A7]], 90),
      ] },
    ],
  },
  {
    ...base,
    slug: "grooves-in-three-and-six-eight",
    title: "Grooves in 3/4 and 6/8",
    order: 6,
    concepts: ["bass-triple-meter"],
    needs: ["shuffle-and-swing-on-bass", "three-four-and-six-eight"],
    steps: [
      { kind: "understand", blocks: [text(`Not every song is in four.

**3/4** has three beats in a bar. The waltz feel puts the weight on **beat 1**: the bass plays the root there and lets the chords take beats 2 and 3. A simple line: **root on beat 1 for two beats, the fifth on beat 3**.

**6/8** has six eighth notes in a bar, felt as **two big beats** of three: **1** 2 3 **4** 5 6. Ballads and many folk songs live here. A common bass pattern is **long–short, long–short**: a quarter note then an eighth, twice, root then fifth.

The difference to feel: 3/4 counts **three**; 6/8 counts **two**, each split in three. Tap your foot on the big beats and you will always know which one you are in.`)] },
      { kind: "listen", blocks: [
        audio("3/4: root for two beats, fifth on 3, over C and G", bassTabSound("3:3/h 2:5/q | 4:3/h 3:5/q | 3:3/h 2:5/q | 4:3/h 3:5/q", 100, 3)),
        audio("6/8: long–short, root then fifth, over C and G", bassTabSound("3:3/q 3:3/8 2:5/q 2:5/8 | 4:3/q 4:3/8 3:5/q 3:5/8 | 3:3/q 3:3/8 2:5/q 2:5/8 | 4:3/q 4:3/8 3:5/q 3:5/8", 70, 6, 0.5)),
      ] },
      { kind: "learn", blocks: [
        bassTab("3:3/h 2:5/q | 4:3/h 3:5/q", "3/4: count 1 2 3. Root on 1, fifth on 3.", 90, 3),
        bassTab("3:3/q 3:3/8 2:5/q 2:5/8 | 4:3/q 4:3/8 3:5/q 3:5/8", "6/8: count 1 2 3 4 5 6, feel two. Long on 1 and 4, short on 3 and 6.", 60, 6, 0.5),
      ] },
      { kind: "practice", blocks: [
        choice("How is 6/8 usually felt?", ["As two big beats, each split in three", "As six equal beats", "As three beats"], 0, "1 2 3 4 5 6, with the weight on 1 and 4."),
        choice("In a 3/4 waltz feel, where does the bass usually play the root?", ["Beat 1", "Beat 2", "Beat 3"], 0, "The chords take 2 and 3."),
        ear("3/4 or 6/8?", bassTabSound("3:3/q 3:3/8 2:5/q 2:5/8 | 4:3/q 4:3/8 3:5/q 3:5/8", 70, 6, 0.5), ["3/4", "6/8"], 1, "Two long–short groups in each bar: two big beats."),
        ear("And this?", bassTabSound("3:3/h 2:5/q | 4:3/h 3:5/q", 100, 3), ["3/4", "6/8"], 0, "Three even beats, the root on the first."),
        bassTab("3:3/q 3:3/8 2:5/q 2:5/8 | 4:3/q 4:3/8 3:5/q 3:5/8 | 4:5/q 4:5/8 3:7/q 3:7/8 | 4:1/q 4:1/8 3:3/q 3:3/8", "6/8 over C, G, A minor, F. Play along with the loop.", 60, 6, 0.5),
      ] },
    ],
  },
  {
    ...base,
    slug: "bass-style-studies",
    title: "Style studies: rock, disco and funk",
    order: 7,
    concepts: ["bass-styles"],
    needs: ["grooves-in-three-and-six-eight"],
    steps: [
      // OWNER REVIEW: the one-line descriptions of each style.
      { kind: "understand", blocks: [text(`Styles are mostly **rhythm**. The notes in these three lines are nearly the same (A, its octave and its fifth); what changes is where they fall and how they are played.

**Rock.** Steady eighth notes on the root, even and driving, often with a quick move to the octave or fifth at the end of a bar.

**Disco.** Eighth notes **jumping between the root and its octave**, all the way through. Bright, bouncing and relentless.

**Funk.** Sixteenth notes, **ghost notes**, and a strong **first beat of the bar** (funk players call it "the one"). The space between the notes matters as much as the notes.

All three lines here are original. Play each one over the same A minor 7 vamp and listen to how the song changes character.`)] },
      { kind: "listen", blocks: [
        audio("Rock", bassTabSound(`${ROCK} | ${ROCK}`, 100)),
        audio("Disco", bassTabSound(`${DISCO} | ${DISCO}`, 110)),
        audio("Funk", bassTabSound(`${FUNK} | ${FUNK}`, 85)),
      ] },
      { kind: "learn", blocks: [
        bassTab(ROCK, "Rock: six A's, then the octave and the fifth to turn the bar around.", 80),
        bassTab(DISCO, "Disco: root and octave, back and forth.", 80),
        bassTab(FUNK, "Funk: the ghost-note groove with a strong first note, \"the one\".", 70),
      ] },
      { kind: "practice", blocks: [
        ear("Which style is this?", bassTabSound(DISCO, 110), ["Rock", "Disco", "Funk"], 1, "Root and octave jumping on every eighth."),
        ear("And this?", bassTabSound(FUNK, 85), ["Rock", "Disco", "Funk"], 2, "Sixteenths, ghost notes and a strong first beat."),
        ear("And this?", bassTabSound(ROCK, 100), ["Rock", "Disco", "Funk"], 0, "Steady eighths on the root."),
        choice("What do funk players mean by \"the one\"?", ["The first beat of the bar, played strongly", "The root note", "The first song of a set"], 0, "A strong one anchors all the syncopation around it."),
        backing("Play each style in turn over the vamp: four bars rock, four disco, four funk.", [["Am7", AM7], ["Am7", AM7], ["Am7", AM7], ["Am7", AM7]], 90),
      ] },
    ],
  },
  {
    ...base,
    slug: "song-form-groove-study",
    title: "Study: a verse and a chorus",
    order: 8,
    minutes: 8,
    concepts: ["song-form-groove"],
    needs: ["bass-style-studies"],
    steps: [
      { kind: "understand", blocks: [text(`A song is not one groove; it is several, and the bass decides how each section feels. This original study has two.

**Verse (G, E minor, C, D).** Soft, steady eighth notes on the root. At the end of the D bar the line **walks down D, C, B, A** to land on the chorus's G: a fill that tells the band the chorus is coming.

**Chorus (G, D, E minor, C).** Louder, with **octaves** jumping on every eighth note. The same chords would feel flat if the bass did not lift.

Practise:

1. The verse alone, quietly, at 70.
2. The chorus alone, loudly, at 70.
3. Both together with the band, making the change in energy obvious.`)] },
      { kind: "listen", blocks: [
        audio("The verse", bassTabSound(VERSE, 90)),
        audio("The chorus", bassTabSound(CHORUS, 90)),
      ] },
      { kind: "learn", blocks: [
        bassTab(VERSE, "Verse: G, E minor, C, D. The last four notes walk down to G.", 70),
        bassTab(CHORUS, "Chorus: octaves on G, D, E minor and C. Play it louder.", 70),
      ] },
      { kind: "practice", blocks: [
        choice("What does the fill at the end of the verse do?", ["Tells the band the chorus is coming", "Changes the key", "Ends the song"], 0, "It walks down D, C, B, A into the chorus's G."),
        choice("How does the chorus lift compared with the verse?", ["Louder, with octaves", "Slower", "The same, but higher chords"], 0, "Dynamics and a busier pattern lift the section."),
        ear("Verse or chorus?", bassTabSound(CHORUS.split(" | ")[0], 90), ["Verse", "Chorus"], 1, "Octaves on every eighth note."),
        backing("The whole study with the band: four bars of verse, four of chorus.", [["G", "G3 B3 D4"], ["Em", "E3 G3 B3"], ["C", "C4 E4 G4"], ["D", "D4 F#4 A4"], ["G", "G3 B3 D4"], ["D", "D4 F#4 A4"], ["Em", "E3 G3 B3"], ["C", "C4 E4 G4"]], 70),
      ] },
    ],
  },
];
