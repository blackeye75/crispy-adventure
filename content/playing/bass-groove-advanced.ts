// Bass track B1, Groove and timing, Advanced stage (docs/BASS.md).
// OWNER REVIEW: the pocket lesson's feel descriptions and its 30 ms offset (exaggerated so it can be heard).
// These lessons still need their demo videos.
import type { LessonInput } from "@/core/schemas/content";
import { audio, backing, bassTab, bassTabSound, choice, ear, text, withDrums, bassPart } from "../helpers";

const base = { moduleSlug: "bass-groove-advanced", track: "bass-groove", strand: "bass", stage: "advanced", isFree: false, version: 1, minutes: 7 } as const;
const times = (n: number, part: string) => Array(n).fill(part).join(" ");
/** The rock beat's kick as a bass line on E: 1, 3 and the "and" of 3. */
const LOCK = "4:0/h 4:0/8 4:0/8 r/q";
/** The funk beat's kick (1, & of 2, & of 3, e of 4) doubled on E, and the linear line that fills its gaps. */
const DOUBLED = "4:0/8 r/8 r/8 4:0/8 r/8 4:0/8 r/16 4:0/16 r/8";
const LINEAR = "r/8 4:0/8 2:2/8 r/8 4:0/8 r/8 4:0/16 r/16 2:2/8";
const C = "C4 E4 G4";
const G = "G3 B3 D4";
const AM = "A3 C4 E4";
const F = "F3 A3 C4";
const AM7 = "A3 C4 E4 G4";
const NORMAL = `${times(8, "3:3/8")} | ${times(8, "4:3/8")} | ${times(8, "4:5/8")} | ${times(8, "4:1/8")}`;
const HALF = "3:3/h 2:5/h | 4:3/h 3:5/h | 4:5/h 3:7/h | 4:1/h 3:3/h";
const DOUBLE = `${times(16, "3:3/16")} | ${times(16, "4:3/16")} | ${times(16, "4:5/16")} | ${times(16, "4:1/16")}`;
const FIGURE = "4:5/8 4:5/8 3:7/8 r/8 4:5/8 4:5/8 3:7/8 r/8";
const BY_EIGHTH = "r/8 4:5/8 4:5/8 3:7/8 r/8 4:5/8 4:5/8 3:7/8";
const BY_SIXTEENTH = "r/16 4:5/8 4:5/8 3:7/8 r/8 4:5/8 4:5/8 3:7/8 r/16";
const FIVE = "4:5/q^a 4:5/8 4:5/8 3:7/q 4:8/q^a 3:5/q"; // 3 + 2
const SEVEN_223 = "4:5/8^a 4:5/8 3:7/8^a 3:7/8 2:5/8^a 2:5/8 2:7/8";
const SEVEN_322 = "4:5/q.^a 3:7/q^a 2:5/q^a";
const STEP_1 = times(4, "4:5/q");
const STEP_2 = "4:5/8 r/8 r/8 4:5/8 r/8 4:5/8 4:5/q";
const STEP_3 = "4:5/8 r/8 r/8 2:7/8 r/8 4:5/8 3:7/q";
const STEP_4 = "4:5/8 4:5/16^x 4:5/16^x r/8 2:7/8 4:5/16^x 4:5/16^x 4:5/8 3:7/q";
const SECTION_A = `${times(8, "4:5/8")} | 4:5/8 4:5/8 4:5/8 4:5/8 4:8/8 4:8/8 3:5/8 3:5/8 | ${times(8, "4:5/8")} | 4:5/8 4:5/8 4:5/8 4:5/8 3:7/8 3:7/8 2:5/8 2:7/8`;
const SECTION_B = `${SEVEN_223} | ${SEVEN_223} | ${SEVEN_322} | 4:5/8^a 4:5/8 4:8/8^a 4:8/8 3:5/8^a 3:5/8 3:7/8`;

export const bassGrooveAdvanced: LessonInput[] = [
  {
    ...base,
    slug: "half-time-and-double-time",
    title: "Half-time and double-time feels",
    order: 1,
    concepts: ["half-double-time"],
    needs: ["song-form-groove-study"],
    steps: [
      { kind: "understand", blocks: [text(`The tempo of a song and the **feel** of a song are not the same thing. The bass can change the feel while the chords and the tempo stay exactly where they are.

- **Normal:** eighth notes on the root. The pulse you expect.
- **Half-time:** the bass plays **half as many notes**, longer and heavier. The song suddenly feels twice as slow and twice as big, though the click has not changed. Common in a bridge or a heavy last chorus.
- **Double-time:** the bass plays **twice as many notes**, sixteenths where there were eighths. The song feels twice as fast and urgent.

The skill is to change feel **without changing tempo**. Keep the click in your head; only your subdivision changes.

Below, one progression (C, G, A minor, F) at one tempo, in all three feels.`)] },
      { kind: "listen", blocks: [
        audio("Normal: eighth notes", bassTabSound(NORMAL, 90)),
        audio("Half-time: root and fifth, a half note each", bassTabSound(HALF, 90)),
        audio("Double-time: sixteenth notes", bassTabSound(DOUBLE, 90)),
      ] },
      { kind: "learn", blocks: [
        bassTab(HALF, "Half-time: same tempo, half the notes. Let each one ring its full length.", 80),
        bassTab(DOUBLE, "Double-time: same tempo, twice the notes. Keep it light.", 70),
      ] },
      { kind: "practice", blocks: [
        choice("What stays the same when the bass switches to half-time?", ["The tempo and the chords", "The number of notes", "The feel"], 0, "Only the feel changes; the click does not."),
        choice("Where is a half-time feel often used?", ["A bridge or a heavy last chorus", "The count-in", "Every verse"], 0, "It makes a section feel bigger without slowing down."),
        ear("Normal, half-time or double-time?", bassTabSound(HALF.split(" | ").slice(0, 2).join(" | "), 90), ["Normal", "Half-time", "Double-time"], 1, "Two long notes a bar."),
        ear("And this?", bassTabSound(DOUBLE.split(" | ").slice(0, 2).join(" | "), 90), ["Normal", "Half-time", "Double-time"], 2, "Four notes to every click."),
        backing("One progression, three feels: play it normal, then half-time, then double-time, without changing tempo.", [["C", C], ["G", G], ["Am", AM], ["F", F]], 90),
      ] },
    ],
  },
  {
    ...base,
    slug: "rhythmic-displacement",
    title: "Rhythmic displacement",
    order: 2,
    concepts: ["displacement"],
    needs: ["half-time-and-double-time"],
    steps: [
      { kind: "understand", blocks: [text(`**Displacement** means taking a figure you know and starting it **later** (or earlier) against the beat. The notes stay the same; their place in the bar moves, and the whole groove changes character.

The figure here: **A, A, E, rest**, twice a bar, starting on the beat.

- **Displaced by an eighth:** the same figure starts on the **&** of 1. What was on the beat is now off it.
- **Displaced by a sixteenth:** it starts on the **e** of 1. Now it sits in the cracks between the eighths: a much funkier, more unsettled feel.

The danger is losing the beat yourself. While you play the displaced figure, keep counting the beat underneath, out loud at first. The tension only works if *you* know exactly where 1 is.`)] },
      { kind: "listen", blocks: [
        audio("The figure, on the beat", bassTabSound(`${FIGURE} | ${FIGURE}`, 80)),
        audio("Displaced by an eighth", bassTabSound(`${BY_EIGHTH} | ${BY_EIGHTH}`, 80)),
        audio("Displaced by a sixteenth", bassTabSound(`${BY_SIXTEENTH} | ${BY_SIXTEENTH}`, 80)),
      ] },
      { kind: "learn", blocks: [
        bassTab(`${FIGURE} | ${BY_EIGHTH}`, "Bar 1 on the beat, bar 2 an eighth later. Compare where the A's fall against the count.", 60),
        bassTab(BY_SIXTEENTH, "A sixteenth later: the first A lands on the e of 1.", 60),
      ] },
      { kind: "practice", blocks: [
        choice("What changes when a figure is displaced?", ["Where it falls in the bar", "Its notes", "The tempo"], 0, "Same notes, new position against the beat."),
        choice("Displaced by an eighth, where does a figure that started on beat 1 now start?", ["On the & of 1", "On beat 2", "On the e of 1"], 0, "An eighth note later is the &."),
        ear("On the beat, or displaced?", bassTabSound(BY_EIGHTH, 80), ["On the beat", "Displaced"], 1, "The figure starts after the first click, not on it."),
        ear("Displaced by an eighth or a sixteenth?", bassTabSound(BY_SIXTEENTH, 80), ["An eighth", "A sixteenth"], 1, "It sits between the eighths: the e of 1."),
        backing("Play the figure on the beat for four bars, then displaced by an eighth for four. Count out loud.", [["Am7", AM7], ["Am7", AM7], ["Am7", AM7], ["Am7", AM7]], 80),
      ] },
    ],
  },
  {
    ...base,
    slug: "grooves-in-five-four",
    title: "Grooves in 5/4",
    order: 3,
    concepts: ["five-four"],
    needs: ["rhythmic-displacement", "odd-meters"],
    steps: [
      { kind: "understand", blocks: [text(`**5/4** has five beats in a bar. Nobody feels five equal beats; the bar always splits into two groups, **3 + 2** or **2 + 3**.

The groove below is **3 + 2**: count **1 2 3 4 5**, with the weight on **1** and **4**. Those two beats are accented (**>**).

How to own an odd meter:

- **Learn the grouping first**, by counting and clapping, before you play a note.
- **Accent the start of each group.** The accents are what make 5/4 feel like music instead of a mistake.
- **Loop one bar** until it feels like a single, repeating shape. Then it stops feeling odd.`)] },
      { kind: "listen", blocks: [
        audio("A 3 + 2 groove in 5/4", bassTabSound(`${FIVE} | ${FIVE}`, 100, 5)),
        audio("The same, slower", bassTabSound(`${FIVE} | ${FIVE}`, 70, 5)),
      ] },
      { kind: "learn", blocks: [
        bassTab(`${FIVE} | ${FIVE}`, "Count 1 2 3 4 5. A, A A, E for the group of three; C and D for the group of two. Accents on 1 and 4.", 70, 5),
      ] },
      { kind: "practice", blocks: [
        choice("How many beats are in a bar of 5/4?", ["Five", "Four", "Ten"], 0, "Five quarter notes."),
        choice("In this 3 + 2 groove, which beats are accented?", ["1 and 4", "1 and 3", "Every beat"], 0, "The start of each group: beat 1 and beat 4."),
        choice("What is the first step in learning an odd-meter groove?", ["Count and clap the grouping", "Play it fast", "Ignore the count"], 0, "The grouping is the groove."),
        ear("Is this in 4/4 or 5/4?", bassTabSound(`${FIVE} | ${FIVE}`, 100, 5), ["4/4", "5/4"], 1, "The pattern repeats every five clicks."),
        bassTab(`${FIVE} | ${FIVE} | ${FIVE} | ${FIVE}`, "Play along. Say the count while you play.", 80, 5),
      ] },
    ],
  },
  {
    ...base,
    slug: "grooves-in-seven-eight",
    title: "Grooves in 7/8",
    order: 4,
    concepts: ["seven-eight"],
    needs: ["grooves-in-five-four"],
    steps: [
      { kind: "understand", blocks: [text(`**7/8** has seven eighth notes in a bar, grouped in twos and threes. Two common groupings:

- **2 + 2 + 3:** **1** 2 **3** 4 **5** 6 7. Two short groups and a long one. The bar seems to "trip" at the end.
- **3 + 2 + 2:** **1** 2 3 **4** 5 **6** 7. The long group first.

The accents mark the start of each group. Count the eighth notes at first; then think in groups, saying "one-two, one-two, one-two-three", which is quicker than counting to seven.

7/8 at a fast tempo feels like a slightly shortened bar of 4/4. That is a useful way to hear it: a 4/4 bar with one eighth note cut off the end.`)] },
      { kind: "listen", blocks: [
        audio("7/8 as 2 + 2 + 3", bassTabSound(`${SEVEN_223} | ${SEVEN_223}`, 90, 7, 0.5)),
        audio("7/8 as 3 + 2 + 2", bassTabSound(`${SEVEN_322} | ${SEVEN_322}`, 90, 7, 0.5)),
      ] },
      { kind: "learn", blocks: [
        bassTab(`${SEVEN_223} | ${SEVEN_223}`, "2 + 2 + 3: accents on eighths 1, 3 and 5. A, E, then G and A.", 70, 7, 0.5),
        bassTab(`${SEVEN_322} | ${SEVEN_322}`, "3 + 2 + 2: a long A, then E and G.", 70, 7, 0.5),
      ] },
      { kind: "practice", blocks: [
        choice("How many eighth notes are in a bar of 7/8?", ["Seven", "Eight", "Fourteen"], 0, "Seven, grouped in twos and threes."),
        choice("In 2 + 2 + 3, on which eighths do the groups start?", ["1, 3 and 5", "1, 4 and 6", "1, 2 and 3"], 0, "Two, two, then three."),
        ear("2 + 2 + 3 or 3 + 2 + 2?", bassTabSound(`${SEVEN_322} | ${SEVEN_322}`, 90, 7, 0.5), ["2 + 2 + 3", "3 + 2 + 2"], 1, "The long note comes first."),
        choice("A fast 7/8 bar can feel like which other bar?", ["A 4/4 bar with one eighth cut off", "A bar of 3/4", "Two bars of 4/4"], 0, "Seven eighths instead of eight."),
        bassTab(`${SEVEN_223} | ${SEVEN_223} | ${SEVEN_223} | ${SEVEN_223}`, "Play along with the 2 + 2 + 3 groove. Say \"one-two, one-two, one-two-three\".", 70, 7, 0.5),
      ] },
    ],
  },
  {
    ...base,
    slug: "writing-your-own-groove",
    title: "Writing your own groove",
    order: 5,
    concepts: ["groove-writing"],
    needs: ["grooves-in-seven-eight"],
    steps: [
      { kind: "understand", blocks: [text(`Every groove in this track was built from the same few decisions. Here is the method, step by step, so you can build your own.

1. **Start with the root on the beat.** It is always right.
2. **Choose a rhythm.** Take away some notes, push one off the beat. A good groove has **space** in it.
3. **Add one other note**: the octave or the fifth. One extra note is plenty.
4. **Add feel**: ghost notes to fill the gaps, or accents to shape it.
5. **Repeat it, then vary bar 4.** Repetition makes it a groove; a small change at the end of each four bars keeps it alive.

Then test it: does it still work if you play it twenty times? Does it leave room for the singer? Does it lock with the beat? A groove that is fun to listen to for a minute is better than one that is impressive for a bar.

Below, one groove grows through the first four steps. Then it is your turn.`)] },
      { kind: "listen", blocks: [
        audio("Step 1: roots on the beat", bassTabSound(STEP_1, 85)),
        audio("Step 2: a rhythm with space", bassTabSound(STEP_2, 85)),
        audio("Step 3: the octave and the fifth added", bassTabSound(STEP_3, 85)),
        audio("Step 4: ghost notes in the gaps", bassTabSound(STEP_4, 85)),
      ] },
      { kind: "learn", blocks: [
        bassTab(`${STEP_2} | ${STEP_3}`, "Step 2, then step 3: the same rhythm with the octave and the fifth.", 70),
        bassTab(`${STEP_4} | ${STEP_4}`, "Step 4: ghost notes fill the space without crowding it.", 70),
      ] },
      { kind: "practice", blocks: [
        choice("What should a good groove leave?", ["Space", "No gaps at all", "Room for a solo every bar"], 0, "Space lets the band and the singer breathe."),
        choice("How many extra notes beyond the root does a groove usually need?", ["One or two", "As many as possible", "None, ever"], 0, "One extra note is often plenty."),
        choice("How do you keep a repeating groove alive?", ["Vary the last bar of each four", "Change it every bar", "Play it faster each time"], 0, "Repeat, then a small change at the end."),
        ear("Which step is this?", bassTabSound(STEP_4, 85), ["Step 2", "Step 3", "Step 4"], 2, "Ghost notes fill the gaps."),
        backing("Your turn. Write a groove over this A minor 7 vamp using the five steps. Play it twenty times without stopping.", [["Am7", AM7], ["Am7", AM7], ["Am7", AM7], ["Am7", AM7]], 85),
      ] },
    ],
  },
  {
    ...base,
    slug: "the-pocket",
    title: "The pocket: ahead, on and behind the beat",
    order: 6,
    concepts: ["pocket"],
    needs: ["lock-in-with-the-kick", "rhythmic-displacement"],
    steps: [
      { kind: "understand", blocks: [text(`Two bass players can play the same notes, in time, and still feel different. The difference is a few thousandths of a second: **where each note sits against the drums**.

- **On the beat.** Each note starts with the kick and snare. Solid and neutral.
- **Behind the beat.** Each note a hair late. The groove feels relaxed, heavy, laid back.
- **Ahead of the beat.** Each note a hair early. The groove feels urgent; it pushes forward.

Choosing one of these and staying there, bar after bar, is called **playing in the pocket**. The one thing that never works is wandering between them.

The play-alongs here move the bass about **30 milliseconds** (thousandths of a second) against the drums. Players often use less; it is a little exaggerated so you can hear it. Listen to the same line three ways.`)] },
      { kind: "listen", blocks: [
        audio("The line alone, with a click on every beat.", bassTabSound(`${LOCK} | ${LOCK}`, 84)),
        withDrums("On the beat.", bassPart(`${LOCK} | ${LOCK}`, 84), "rock", 84, "on"),
        withDrums("Behind the beat: the same line, laid back.", bassPart(`${LOCK} | ${LOCK}`, 84), "rock", 84, "behind"),
        withDrums("Ahead of the beat: the same line, pushing.", bassPart(`${LOCK} | ${LOCK}`, 84), "rock", 84, "ahead"),
      ] },
      { kind: "learn", blocks: [
        bassTab(`${LOCK} | ${LOCK}`, "The line from the kick-drum lesson. Play it three times: on, behind, then ahead. Keep the tempo the same; only where you sit changes.", 84),
      ] },
      { kind: "practice", blocks: [
        choice("A groove that feels relaxed and heavy is usually played…", ["Behind the beat", "Ahead of the beat", "Faster"], 0, "A hair late feels laid back."),
        choice("A groove that feels urgent and pushing is usually played…", ["Ahead of the beat", "Behind the beat", "Louder"], 0, "A hair early drives the band forward."),
        choice("What breaks the pocket?", ["Moving between ahead, on and behind from bar to bar", "Choosing to play behind the beat", "Resting on beat 4"], 0, "Any of the three works if it stays the same."),
        withDrums("Play with the laid-back version: sit just after each kick, the same amount every time.", bassPart(`${LOCK} | ${LOCK} | ${LOCK} | ${LOCK}`, 80), "rock", 80, "behind"),
        withDrums("Now push: sit just before each kick.", bassPart(`${LOCK} | ${LOCK} | ${LOCK} | ${LOCK}`, 80), "rock", 80, "ahead"),
      ] },
    ],
  },
  {
    ...base,
    slug: "linear-grooves",
    title: "Linear grooves: the bass and the kick take turns",
    order: 7,
    concepts: ["linear-groove"],
    needs: ["lock-in-with-the-kick"],
    steps: [
      { kind: "understand", blocks: [text(`So far the bass has doubled the kick: you play when it plays. A **linear groove** does the opposite. The bass plays **in the gaps** between the kick hits, so the two never sound at the same moment. Together they make one busy, interlocking line, and neither crowds the other. You hear it a lot in funk.

Count sixteenth notes: **1 e & a, 2 e & a…** In this funk beat the kick plays on **1**, the **"&" of 2**, the **"&" of 3** and the **"e" of 4**.

The bass takes the spaces: the **"&" of 1**, **2**, **3**, **4** and the **"&" of 4**. Write both parts on one grid and no note lines up.`)] },
      { kind: "listen", blocks: [
        audio("The linear bass line alone, with a click.", bassTabSound(`${LINEAR} | ${LINEAR}`, 80)),
        withDrums("The funk beat on its own. Find the kick.", bassPart("r/w", 80), "funk", 80),
        withDrums("Doubling: the bass plays with every kick.", bassPart(`${DOUBLED} | ${DOUBLED}`, 80), "funk", 80),
        withDrums("Linear: the bass plays only in the gaps.", bassPart(`${LINEAR} | ${LINEAR}`, 80), "funk", 80),
      ] },
      { kind: "learn", blocks: [
        bassTab(`${LINEAR} | ${LINEAR}`, "E and its octave (string 2, fret 2) in the gaps between the kicks. Every rest is a kick.", 70),
      ] },
      { kind: "practice", blocks: [
        choice("In a linear groove, the bass and the kick…", ["Never play at the same moment", "Always play together", "Play the same rhythm an octave apart"], 0, "Each fills the other's gaps."),
        choice("Here the kick plays on the \"&\" of 2. What does the bass do there?", ["Rests", "Plays its loudest note", "Plays with it"], 0, "A rest in the bass line is a kick."),
        withDrums("Play the linear groove with the drums. Feel each rest as the kick's turn.", bassPart(`${LINEAR} | ${LINEAR} | ${LINEAR} | ${LINEAR}`, 72), "funk", 72),
      ] },
    ],
  },
  {
    ...base,
    slug: "meter-change-study",
    title: "Study: a groove that changes meter",
    order: 8,
    minutes: 8,
    concepts: ["meter-change-study"],
    needs: ["writing-your-own-groove"],
    steps: [
      { kind: "understand", blocks: [text(`This original study switches meter halfway through, as many progressive rock and fusion pieces do.

**Section A, 4/4.** Four bars of driving eighths on A, with a turn at the end of every second bar.

**Section B, 7/8.** Four bars: twice 2 + 2 + 3, once 3 + 2 + 2, then 2 + 2 + 3 again leading back to A.

The hard part is the moment of change. Keep the **eighth note the same speed** across the switch: in 4/4 there are eight in a bar, in 7/8 there are seven. If the eighths stay steady, the bars take care of themselves.

Learn each section separately, then join them: A, B, A, B.`)] },
      { kind: "listen", blocks: [
        audio("Section A, in 4/4", bassTabSound(SECTION_A, 100)),
        audio("Section B, in 7/8", bassTabSound(SECTION_B, 100, 7, 0.5)),
      ] },
      { kind: "learn", blocks: [
        bassTab(SECTION_A, "Section A in 4/4: eighth notes on A, with a turn at the end of bars 2 and 4.", 80),
        bassTab(SECTION_B, "Section B in 7/8: the eighth notes stay the same speed as in section A.", 80, 7, 0.5),
      ] },
      { kind: "practice", blocks: [
        choice("What stays the same across the change from 4/4 to 7/8?", ["The speed of the eighth note", "The number of notes in a bar", "The accents"], 0, "Steady eighths make the switch smooth."),
        choice("How many eighth notes are in a bar of section A, and in a bar of section B?", ["Eight, then seven", "Seven, then eight", "Eight in both"], 0, "4/4, then 7/8."),
        ear("Which section is this?", bassTabSound(SECTION_B.split(" | ").slice(0, 2).join(" | "), 100, 7, 0.5), ["Section A (4/4)", "Section B (7/8)"], 1, "The bar is one eighth short and trips at the end."),
        bassTab(SECTION_B, "Play section B along with the loop until the change feels natural.", 80, 7, 0.5),
      ] },
    ],
  },
];
