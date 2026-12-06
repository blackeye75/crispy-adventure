# Fretkey — Bass Guitar

Bass is Fretkey's third instrument, next to guitar and piano. It is a full instrument, not just a track:

- **Theory lessons and the Theory Canvas show on bass too.** The instrument toggle becomes Guitar / Piano / Bass. Theory stays instrument-agnostic (CLAUDE.md, architecture rule 7); bass is another view of the same notes.
- **Bass has its own playing syllabus** (below), from Basic to Advanced, in the same shape as the guitar and piano tracks in `PLAYING.md`.

Status: **draft for owner review.** Every technique item (plucking, fretting, muting, slap) needs the owner's or a bassist's check before lessons are written, and each technique lesson needs a short demo video of real hands.

## Bass constants (source of truth for `src/core/instruments`)

- **4-string standard tuning, low to high:** E1 A1 D2 G2 (MIDI 28, 33, 38, 43). This is one octave below the lowest four strings of a guitar. Every pair of adjacent strings is a perfect fourth apart (no major-third exception as on guitar).
- **5-string standard tuning:** B0 E1 A1 D2 G2 (MIDI 23, 28, 33, 38, 43). 4-string is the default; 5-string is a tuning setting, and lessons are written for 4 strings first.
- Open-string frequencies at A4 = 440 Hz: B0 30.87 Hz, E1 41.20 Hz, A1 55.00 Hz, D2 73.42 Hz, G2 98.00 Hz.
- **Range shown:** open strings to fret 15 by default, up to fret 24 as an option. Left-handed view supported, as on guitar.
- **Notation:** bass parts are written in bass clef **one octave higher than they sound** (an octave-transposing instrument, like guitar in treble clef). Tab has 4 lines (5 for 5-string), lowest string at the bottom.
- **Keyboard range shown with the bass fretboard:** E1 to G4 for 4-string (B0 for 5-string), which covers every note on a 24-fret bass.

## How the bass shows in theory lessons

Most theory blocks need nothing new: they define notes, intervals and chords once, and the bass fretboard draws them. The instrument-specific theory sections get a bass version:

| Curriculum section | Guitar | Bass version |
|---|---|---|
| 1.3 Finding notes on your instrument | notes on strings 6 and 5, octave shapes | notes on the E and A strings · one fret = one half step · the 12th fret repeats · octave shapes (two frets up, two strings up) · notes on all four strings |
| 3.6 Chords on your instrument | open and barre chords | bass plays chords **one note at a time**: roots, root–fifth, root–fifth–octave, arpeggio shapes; double stops (two notes) high on the neck |
| 4.2 Owning the whole instrument | CAGED, five positions | one-finger-per-fret position playing · major and minor scale shapes across 4 strings · arpeggios in every key · linking positions with shifts |

Chord diagrams and strumming blocks are not shown for bass; arpeggio and tab views are.

---

# Bass playing tracks

Same rules as `PLAYING.md`: each stage lists **Needs** (theory done first) and **Uses**, lessons keep the four steps (Understand, Listen, Learn, Practice), and every stage ends with an original **study piece** over an original backing track. No copyrighted bass lines.

## B1. Groove and timing (the bass player's main job)

### Basic
*Needs: Level 1 (notes, Rhythm I). Uses: 4/4, quarter and eighth notes, root notes.*
- What the bass does in a band: the bridge between the drums (rhythm) and the chords (harmony)
- Playing quarter notes on the root, exactly with the click
- Eighth-note root lines (the steady "driving" rock and pop line)
- Locking with the kick drum: playing where the kick plays
- Note length: letting notes ring vs. stopping them (the rest is part of the groove)
- Muting the strings you are not playing, so only one note sounds `OWNER REVIEW`
- Changing roots in time with the chords; the "look ahead" habit
- Study piece: a two-chord and a four-chord groove in E and A, with drums

### Intermediate
*Needs: Level 2 (Rhythm II). Uses: sixteenth notes, syncopation, 3/4 and 6/8, swing.*
- Sixteenth-note lines and subdividing in your head
- Syncopation: pushing a note ahead of the beat, and tied notes
- Ghost notes: muted, pitchless notes that add feel `OWNER REVIEW`
- Dynamics and accents inside one groove
- Shuffle and swing feel
- Grooves in 3/4 and 6/8
- Style studies (all original lines): rock, pop, Motown-style melodic pop, funk, reggae (space and the "one drop" feel), disco octaves
- Study piece: a full song form with different verse and chorus grooves

### Advanced
*Needs: Level 4 (Rhythm III). Uses: odd meters, displacement, polyrhythm.*
- Half-time and double-time feels over the same chords
- Rhythmic displacement: the same line started an eighth or sixteenth later
- Odd meters: 5/4 and 7/8 grooves
- Playing behind, on and ahead of the beat (pocket)
- Linear grooves with the drummer: bass and kick never doubling
- Writing your own groove for a drum loop
- Study piece: a groove piece with a meter change

## B2. Bass lines and harmony (what notes to play)

### Basic
*Needs: Level 1, Level 2.1–2.2 (intervals, major scale). Uses: roots, fifths, octaves.*
- Root notes on every chord change
- Root and fifth: the shape that works on every major and minor chord
- Root and octave
- Root–fifth–octave lines
- Passing notes: walking from one root to the next along the scale
- Reading bass tab; first steps in bass clef (with the octave rule above)
- Study piece: a I–V–vi–IV line in two keys

### Intermediate
*Needs: Level 3 (triads, chords of a key, minor keys, inversions), Level 4.1 and 4.3 (pentatonic, seventh chords). Uses: arpeggios, chord tones, approach notes.*
- Triad arpeggios: root, 3rd, 5th, and how the 3rd tells major from minor
- The major and minor pentatonic as a bass player's scale
- Seventh-chord arpeggios (maj7, 7, m7, m7♭5)
- Approach notes: arriving at the next root from a half step below or above, or from the scale
- Slash chords: when the bass plays the 3rd or 5th instead of the root (C/E, G/B)
- Walking bass basics: four quarter notes per bar over a 12-bar blues
- Fills: short pentatonic fills at the end of a phrase, without losing the groove
- Study piece: a walking 12-bar blues and a pop song with slash-chord bass

### Advanced
*Needs: Level 4.4, Level 5 (modes, secondary dominants, voice leading), Level 6.1 (jazz harmony). Uses: chord tones in any key, modes, chromatic approaches.*
- Walking over ii–V–I in every key; chromatic and dominant approach notes
- Walking a full original jazz form (AABA, 32 bars)
- Modal grooves: Dorian and Mixolydian bass lines
- Pedal points: holding one bass note under changing chords
- Counter-melody lines: the bass as a second melody
- How the bass changes harmony: reharmonising by changing the bass note
- Soloing on bass: phrasing, range and space
- Study piece: a walking jazz chorus plus a short bass solo

## B3. Technique (hands)

### Basic
*Needs: Level 1. Uses: open strings, frets 1–5.*
- Posture, strap height and where the plucking hand rests `OWNER REVIEW`
- Plucking with two fingers, alternating index and middle `OWNER REVIEW`
- Where to anchor the thumb, and moving it as you change strings `OWNER REVIEW`
- Fretting hand: one finger per fret in the first position `OWNER REVIEW`
- Muting with both hands `OWNER REVIEW`
- Playing with a pick (optional path): down-strokes, then alternate picking `OWNER REVIEW`
- Study piece: an open-string and first-position exercise over a drum loop

### Intermediate
*Needs: B3 Basic. Uses: the whole neck to fret 12.*
- String crossing without extra noise; raking (one finger falling to the next string) `OWNER REVIEW`
- Hammer-ons, pull-offs and slides on bass
- Staccato and legato: controlling note length with either hand
- Shifting positions smoothly; the octave and fifth shapes as shift guides
- Natural harmonics at frets 12, 7 and 5
- Building speed and endurance with the tempo trainer (sixteenth notes)
- Study piece: a melodic line that uses the whole neck

### Advanced
*Needs: B3 Intermediate. Uses: slap, tapping, double stops.*
- Slap (thumb) and pop (finger): the basic motion, then octave patterns `OWNER REVIEW`
- Slap grooves with ghost notes and hammer-ons `OWNER REVIEW`
- Three-finger plucking for fast lines `OWNER REVIEW`
- Double stops and chords on bass: tenths, fifths and thirds high on the neck
- Tapping basics `OWNER REVIEW`
- Study piece: a slap groove and a chordal bass piece

## Musicianship

The shared track `M1. Playing music and musicianship` in `PLAYING.md` applies to bass as well. Bass-specific additions: reading chord charts as a bass player, learning a song's bass line by ear (root first, then rhythm, then passing notes), and playing to a click and to a drummer.

---

## What this adds to the product

- **Data model:** `instrument` gains `"bass"` (content schemas, API contracts, the user's saved preference). Bass has its own tunings (4-string standard, 5-string standard) in `src/core/instruments`.
- **Instrument views:** the fretboard component draws 4 or 5 strings from the tuning; the keyboard view extends down to E1 (or B0) when shown with the bass.
- **Lesson blocks:** `tab` supports 4 and 5 lines. A `groove` view (kick drum and bass on one grid) is useful for B1 and can be built from the existing beat-grid code.
- **Audio:** bass samples for E1 to G4 (B0 for 5-string, pitched down from the lowest sample). Bass parts play on their own voice: a synth bass until `NEXT_PUBLIC_BASS_SAMPLES_URL` is set, then recorded samples in the tonejs-instruments electric bass layout (C#1 to G4, a file every minor third). That set is CC-BY 3.0, so it needs a credit if used; recorded bass samples of our own are the target. Backing chords and drill chimes keep the main voice.
- **Backing tracks:** a "drums only" and a "drums and chords, no bass" option, so the learner is the bass player.
- **Video:** like the guitar tracks, each technique lesson needs a short close-up demo. The owner plays guitar; bass footage needs the owner on bass or a bassist.
