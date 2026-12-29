# REEL-VIRAL.md: how we make reels people watch to the end

This is the playbook for every Fretkey reel. Read it before making a reel, and add to it whenever the owner gives new
feedback or the Instagram insights teach us something. It does not replace the rules in `CLAUDE.md` (lesson structure,
pattern series, music correctness, legal). It collects everything we have learned about the *craft*: the hook, layout,
colour, motion and sound.

The rule above all others: **the first 3 seconds decide reach.** If people skip there, nothing after it matters.

---

## 1. What the data and the owner told us

**Insights (December 2026)**

| Reel | Skip rate in the first 3 s | Views | What we learned |
|---|---|---|---|
| Pattern #1 | 46.5% | 1,394 | One clear idea that anyone can picture: the best hook we have had. |
| One-shape sequel | 58.8% | 487 | A sequel with the same promise does not work. It needs a new payoff. |
| Happy Birthday solo | 62.6% | 573 | A dense opening and a guitar-first picture lose people. |

- The average viewer leaves between 6 and 14 seconds, so the trick must land by about 12 s.
- Challenges at the end get no comments, because almost nobody gets there. Ask the comment question in the first 5 s.

**Owner feedback, in order**

1. Reels 29–33 did badly because of a high skip rate and weak hooks. The owner asked for strong hooks, premium motion
   graphics and a theme other than black and gold.
2. Reels 34–36 (Aurora theme) were good. Make more, with better motion graphics.
3. The owner shared four reference videos for the motion style:
   - hard cuts on the beat
   - slot-machine number rolls with motion blur
   - small mono labels
   - circle wipes
   - blueprint callouts
   - karaoke captions
   - a "Follow → Following" end card
4. For reels 37–38: more creativity. "Make it look edited by a professional. Level it up."
5. Reels 39–40 were close to what the owner wants. Still to improve:
   - **alignment**
   - **component placement**
   - **spacing**
   - **colour palette**
   - **a much stronger hook**: sound, editing and motion, plus saying what the video is about and what the viewer
     gains by watching to the end
6. Reel 41 is reel 40 remade with every rule in this file. Use it as the reference build.
7. Reel 36: the Sa Re Ga voice sounded fizzy and the single notes were unclear. A cleaner voice was not enough: the
   owner said the names still sounded weird and out of sync with the music. Fixed by singing every name on its
   piano note, on a 100 bpm beat grid, over a bed that changes key with the twist (see §8).
9. New series (reel 49 on): **Fretboard decoded**, lessons shown directly on a real-looking 3D guitar neck (the owner
   saw reels that show tabs, bends and arrangements on a fretboard do well). Guitar-first by the owner's request: the
   hook uses the real neck and real guitar samples, never synthesised guitar.
8. Reels 43–45 (pop): fine. Two notes for the next ones:
   - Reel 37's editorial look (paper, ink, orange) is the owner's favourite for palette, motion, editing, text and
     scene transitions, and it performed well. Reels 46–48 use it through `src/vertical/editorial.tsx`.
   - The sung "G A B C" over the walk-up in reel 43 sounded weird. Fixed by dropping the voice there: the piano plays the
     walk alone and the names show on screen. Sing note names only where the naming system is the lesson (sargam).

---

## 2. The hook (0–3 s), the part that matters most

**Frame 0 is a finished poster.**

- The very first frame already shows a readable title, a lit instrument and the header. No fade from black, no empty
  stage, no white flash on frame 0, no text that is still blurred or scaled up.
- Add energy with a camera punch instead: scale 1.06–1.10 down to 1 over about 10 frames. The picture stays readable
  the whole time.

**Sound on frame 0.**

- The show-off version is already playing on frame 0.
- Add an impact and a sub hit on frame 0.
- No silence and no slow intro.
- Piano samples only: no synthesised guitar in a hook.

**Say the payoff, concretely, within 2 seconds.** Tell viewers what they will be able to do and how soon:

- "In thirty seconds, you'll play it too."
- "By the end, you'll hear why it works."

**Show the roadmap.**

- At about 1.5–3 s, show 3–5 numbered steps for what the video gives them, for example Slow · Fast · Guitar · Dark · Answer.
- Then morph the steps into the chapter progress bar. Each step flies up and squashes into its own segment.
- The viewer now knows what they get by staying, and the header reminds them all the way through.

**Ask the comment question by 5 s,** both spoken and on screen, for example "How many notes? Comment your guess 👇".
Keep the answer for late in the video (an open loop).

**Name the secret by about 6 s, and show the trick by about 12 s.**

**Words a non-player understands.**

- No theory words, fret numbers, scale degrees or dense diagrams in the first 3 s.
- Reveal one layer at a time: in reel 41 the group brackets and the pitch graph only appear once the voice says "groups
  of three".

**Short text.** At most 7 words on screen in the first 3 s: a 2-line title of 2–3 words per line, then one promise line.

**Hook line templates:**

- "This [thing] sounds [pro / sad / expensive]. In [N] seconds, you'll play it too."
- "Only the [black keys / one string / three notes]: it sounds good every time."
- "Sounds hard? It's just [simple idea]."
- "[Happy or sad]? Comment before the answer."

---

## 3. Keeping people to the end

- **Open loop:** the header says "answer at the end 👀" until the answer.
- **Chapters:** the chapter bar is always on screen, filling as each chapter plays. Its names match the roadmap promised
  in the hook.
- **Pacing:** something changes about every 2 seconds (a cut, a camera move, a new element). Use quick cuts, with a beat
  under the voice-over the whole time.
- **Save sticker:** "🔖 Save this" appears while the pattern is on screen, never at the end.
- **The twist:** one logical change gives a new sound (happy to sad, plain to jazzy, start on A and it turns dark).
- **Payoff last:** the answer, the song or the "why".
- **Last spoken line:** always "Here's why it works", in one or two sentences.
- **Calls to action are value-first:** "Follow for Pattern #N+1", "Save this to practise". Never push the subscription.
- **Series:** use numbered series (Pattern #N, Find it fast #N, Name the feeling #N), and don't re-run a topic that
  already did well with the same promise.
- **Pin comment:** suggest one with the comment question for every reel.

---

## 4. Layout: one grid, everything on it

The canvas is 1080×1920, with 80 px gutters on each side, so content is **920 px** wide (x 80 to 1000).

| Zone | y (px) | What goes there |
|---|---|---|
| Header | 150–250 | Series tag, difficulty, live EQ, open-loop promise, chapter bar (bars at 216) |
| Title | 290–560 | At most: 1 mono label + 2 lines of H1, or 1 line H1 + 1 line H2. Centred vertically. |
| Stage band | 632–768 | One supporting row: roadmap, pitch graph, note chips, step chips |
| Instrument | 928–1208 | One keyboard (920 wide) or one neck (≤ 920 wide), centred |
| Stage slot | 1256–1320 | One centred item: a sticker, a badge or a mono label |
| Captions | 1370–1500 | Word-by-word captions |
| Instagram UI | below 1560 | Nothing important |

**Spacing**

- Use only steps of 8 px: 8, 16, 24, 32, 48, 64, 80.
- Keep at least 24 px between any two elements. Nothing touches or overlaps unless it is meant to (a sticker over a card).

**Alignment**

- Everything is centred on x = 540 or aligned to the 80 px gutter. Nothing sits anywhere else.
- A row of n items is laid out from the content width: `width = (920 − gaps) / n`.

**The instrument is the anchor**

- The keyboard sits in the same place in every piano scene. Only the colours, labels and overlays change.
- The viewer's eye never has to find it again.

**Fit, don't crop**

- The whole instrument is visible inside the gutters.
- A cropped keyboard behind a tracking camera looked busy in reel 40, so reel 41 shows the full range instead.
- Pick a key range that fits, for example A3–F5 = 13 white keys of about 71 px.

**No random decoration**

- Random floating shapes (`Floaters`) overlapped content in reels 39–40, so they are banned from the stage.
- For background texture, use the 40 px dot grid inside the gutters at about 14% opacity, plus paper grain and a vignette.

**Line breaks by hand**

- Never let a title wrap on its own and leave an orphan word ("This run sounds / pro.").
- Break it on purpose ("This run / sounds pro.") or shorten it.

**Contact sheet before delivery**

- Check every scene and every hook beat in a contact sheet.
- Fix any overlap, any element that is off the grid, and any empty hole.

---

## 5. Type

| Role | Font | Size |
|---|---|---|
| H1 title | Inter 900, letter-spacing −4 | 112 (one hero word at up to 160) |
| H2 promise line | Inter 900, letter-spacing −2 | 56–64 |
| Accent word | Fraunces italic 400, in the accent colour | One word per title |
| Mono label | JetBrains Mono 700, uppercase, tracked, with a coloured dot | 22–26 |
| Captions | Inter 900 | 66 |

- At most 2 type sizes in the title zone.
- Captions show 2–3 words at a time. The word being spoken sits on a tilted sticker; words in the `hi` list are yellow.

---

## 6. Colour

**Palettes used so far**

| Palette | Colours | Reels |
|---|---|---|
| Bright pop | Yellow #FFD84D, navy #1B1F3B, coral #FF5E5B, mint #22C99A, white, blue #2E6BFF | Pattern reels, 38–41 |
| Aurora | See `src/vertical/aurora.tsx` | 34–36 |
| Editorial | Paper #EFE9DD, ink #121214, orange #FF4A1C, green #1F9D55 (Easy dot only); kit in `src/vertical/editorial.tsx` | 37, 46–48. **The owner's favourite.** |
| Black and gold | See `src/theme.tsx` | Lesson videos, unless the owner asks for another |

**60-30-10**

| Share | Colour (pop) | Used for |
|---|---|---|
| 60% | Yellow | Background |
| 30% | Navy | Ink: text, the instrument frame, shadows, outlines |
| 10% | Coral | The thing that matters *right now*: the note being played, the key word, the current step |

**One meaning per colour (pop)**

| Colour | Means |
|---|---|
| Coral | Active, or the main idea |
| Mint | The twist, or the "new" sound. It also marks the EASY badge. |
| White | Cards and pills |
| Blue | Transitions only, or not at all |

**Background changes only when the meaning changes.**

- In reel 40 the background was different in every scene (yellow, blue, coral, navy, coral, yellow), and it felt random.
- In reel 41 it is yellow throughout. It turns navy for the twist ("dark") and floods coral once, for the answer (the
  payoff).
- Use at most 2 background colours plus 1 payoff flood per reel.
- Transitions (shutter, glitch) use only palette colours.

**Contrast**

- The caption sticker must contrast with the background. It is coral on yellow or navy, and navy on coral. A coral
  sticker on a coral scene was invisible in reel 40.
- Text on a colour is white or navy, whichever reaches WCAG AA.

---

## 7. Motion design toolkit (`src/vertical/pro.tsx`, `src/vertical/motion.tsx`)

**Easing**

- Expo out (`EXPO_OUT`) for things arriving, expo in for things leaving, back out (`BACK_OUT`) for pop-ins with overshoot.
- Never linear for UI.
- UI moves take 150–250 ms (5–8 frames); camera moves take 10–20 frames.

**Camera (`Camera`, `Cam`)**

- **Punch-in** on hits and scene starts: scale 1.1 down to 1.
- **Slow push** while explaining: up to +4% over the scene.
- A small zoom pulse on every downbeat or every group start: about +1.2%.
- **Shake** on drops (`shake`).
- Motion blur from the camera's own speed: blur only appears when the camera moves, like a real shutter.

**Transitions.** Always on a beat, always with a sound:

| Transition | Where we use it |
|---|---|
| Hard cut | Most scene changes |
| Whip pan with directional blur (`Blur`) and speed lines | Between instruments, e.g. piano → guitar |
| Zoom-through into an object, then a circle wipe | Into a detail |
| Glitch cut (`Glitch`) | Into a twist |
| Shutter bars (`Shutter`) | Into the "why" |
| Match cut | The keyboard stays put while everything around it changes |

**Type**

- `Slam`: in big and blurred, overshoots, red and cyan split on impact.
- `Chars`: letter-by-letter rise from a mask.
- `Echo`: an outline trail. It fades out after about 40 frames unless `keep`.
- `Marker`: a highlighter stroke wipes in under the key word.

**UI morphs**

- The roadmap pills fly up and squash into the chapter bar. Things that turn into other things feel edited, not
  templated.

**Data motion**

- `Odometer` and `SlotRoll` with vertical motion blur, for numbers.
- A live pitch graph drawn as the run plays.
- A dot grid that fills one dot per note.

**Instruments**

- `Piano3D`: a tilted keyboard with:
  - falling notes
  - landing rings
  - after-glow
  - a light sweep on scene starts
  - an `overlay` drawn in the keyboard's own coordinates, for brackets and numbered circles
- `Neck3D`: high E on top, inlays, a highlighted string, an `r` prop for the dot size.

**Audio-reactive**

- `scripts/make-envelope.mjs` measures loudness per frame.
- The header EQ bars and the `Waves` component move with the real music.

**Particles**

- `Burst` on the payoff only.
- Particles are a reward, not decoration.

**Captions:** `ProCaption`, with 2–3 word chunks, the spoken word on a sticker and a `stick` colour per background.

**Don'ts**

- Motion never covers the instrument while a note is being taught.
- No effect without a reason: every flash, shake and burst marks a hit in the music or the story.

---

## 7b. Beat sync: motion driven by the music (`src/vertical/sync.tsx`)

This is how top motion designers make a video feel *locked* to its music, and how we do the same in code.

**The pro method**

1. The music comes first.
2. Mark every beat.
3. Give each sound one kind of movement:

   | Sound | Movement |
   |---|---|
   | Kick | Drop, impact |
   | Snare | Cut, flash |
   | Hi-hat | Ticks |
   | Bass | Size pulse |
   | Melody | Height |
   | Tempo | Speed |

4. Start each movement before the beat so it lands exactly on it.
5. Shape it with squash, stretch and overshoot.
6. Phrase it like the music: repeat each bar, change every 4–8 bars, and make the biggest change on the drop.

**Our advantage: the notes are data**

Our music comes from `arrangement.json`, so every note's exact frame is known. Pros mark beats by hand or drive
motion from MIDI; we get perfect sync for free.

**Kit pieces**

| Piece | What it does |
|---|---|
| `hitsOf(parts, names)` | Every note of a segment as `{ at (frame), m, d, v }` |
| `bounce(hits, t, x, floor)` | A ball that lands on every hit (see below) |
| `arc(gap)` | Arc height under constant gravity, `g·gap²/8`, capped at 360 px |
| `Ball` | The ball, with a highlight and a fading trail |
| `Sparks` | Sparks on impact, sized by how hard the note is played |
| `BeatRings` | A ring on every bar downbeat |
| `pulse(f, hits)` | A 0–1 value on every hit, for zoom punches and glows |

How `bounce` works:

- The arc height comes from the gap to the next note, so faster music means faster, lower bounces.
- It squashes on contact (harder for louder notes) and stretches while falling.
- It falls in before the first note and settles after the last.

**Check the sync:** the ball must be on the floor on every hit frame, and in the air between hits. Sync #1 was checked
this way: 45 of 45 notes landed on their frames.

**Format that works:** a "satisfying" piece where the first frame is already an impact, with a "Name the tune?" comment
question. Show a tempo change halfway (×2), then land the payoff chord.

**Ideas for Sync #2 and later**

- Several balls, one per hand.
- Chords as stacked drops.
- The guitar neck as the floor.
- Note heights mapped to pitch.
- A drum-driven background: kick → zoom punch, snare → colour cut.

## 7c. Pro motion design: how the best editors build music-synced videos

Videos where every shape moves with the music (a circle dropping on the beat, changing speed and size with the tempo)
are called **music-synced motion design**, also "beat sync" or "kinetic motion". These are the owner's reference
notes (December 2026), taken from general knowledge of the field rather than a survey of current trends.

### How top motion designers build it

1. **They pick the music first.** The track decides the timing, so it is chosen before anything is designed.
2. **They mark every beat.** In After Effects or Premiere, they put a marker on each kick, snare and hi-hat, then make
   every movement land on a marker.
3. **Each sound gets one kind of movement:**

   | Sound | Movement |
   |---|---|
   | Kick drum | A drop, an impact or a scale punch |
   | Snare | A cut, a flash or a shape change |
   | Hi-hat | Small ticks and blinks |
   | Bass | Size pulses |
   | Melody | Position: higher notes sit higher on screen |
   | Tempo | When the music speeds up, the motion speeds up too |

4. **Movement starts before the beat and lands exactly on it.**
   - A dropping circle speeds up as it falls, like gravity.
   - It squashes when it hits on the beat, then bounces back.
   - The bounce height and timing equal the gap to the next beat.
5. **Easing is about 80% of the "pro feel".** Pros shape every speed curve by hand in the graph editor; nothing moves at
   a constant speed.
6. **They use the classic animation principles:** squash and stretch, anticipation, overshoot and follow-through.
7. **They phrase the motion like the music.**
   - A movement repeats each bar and changes every 4 or 8 bars.
   - The biggest visual change happens on the music's drop.
8. **Sound effects get their own layer:** whooshes, risers and hits matched to each movement.
9. **Loudness drives effects.**
   - The music's volume controls size, glow or blur.
   - Pros use After Effects' "Convert Audio to Keyframes" or the Sound Keys plugin.
   - We do this with `scripts/make-envelope.mjs`.
10. **The "satisfying" videos are driven by MIDI.**
    - Every note in the music file triggers a bounce or a hit automatically, so the sync is perfect.
    - Bouncing balls landing on piano keys are made this way.

### Their workflow

Brief → reference moodboard → style frames (still designs) → animatic (rough timing on the music) → full animation →
polish (easing, motion blur, sound effects) → review → render.

### Effects in fashion now

- Kinetic typography
- Shape morphs and mask reveals
- Line drawing (trim paths)
- 3D camera moves with motion blur
- Speed ramps
- Liquid or blob morphs
- Glitch and RGB split
- Particles
- Glow and light leaks
- Halftone and grain textures
- 2.5D parallax
- Interface elements that morph into each other
- "Satisfying" physics loops

### Their tools, and ours

- **Their tools:** After Effects (with the Flow, Motion Tools, Sound Keys and Deep Glow plugins), Cavalry, Blender and Rive.
- **Ours:** Remotion. It is code, the same idea as After Effects expressions, but every movement can be computed from
  the music data.

### How we work on this together

- **We already have the best ingredient:** our music is generated from note data, so we know every note's exact frame.
  Pros have to mark beats by hand; we get perfect sync for free.
- **Step 1, a beat-sync kit** (done, `src/vertical/sync.tsx`):
  - A beat map from our arrangements: `"hits": true` in an `arrangement.json` makes `make-arrangement-music.mjs`
    write `hits-<segment>.json`, with every kick, snare, hi-hat, bass note, chord change and melody note.
  - Beat detection for an outside track is still to do.
  - Ready-made pieces that land on the beat: a drop that falls, squashes and bounces; a pulse; a morph; a cut on the
    downbeat.
- **Step 2, a 15–20 s test reel** (done, Sync #1, Ode to Joy):
  - Circles drop onto piano keys and land exactly on each note.
  - A circle's size follows how hard the note is played; its speed follows the tempo.
  - Halfway through, the tempo doubles and the motion speeds up with it.
- **Step 3, use it everywhere:**
  - Sync #2 / reel 42 maps every instrument layer to its own movement (the table above).
  - Next: Pattern reels, Fretkey brand promos and lessons.

**Owner feedback:** Sync #1 "looks cool". The owner asked for more of this style, with a fresh idea each time.

## 7d. The director's method (owner's rule, December 2026)

Every new reel, and every remake, is planned like a short film by an animation director. Reel 52 was the first one made this way.

**Step 1: the director's brief comes first, with no code.** Show it to the owner and wait for a yes. It holds:

- the one feeling the viewer should be left with;
- a beat-by-beat shot list with timestamps: what moves, where the camera is, what is lit and what is heard;
- the format: 1080×1920 at 60 fps, as an MP4 made in Remotion, 30–40 s long. Instagram can't post an HTML or Canvas file, and our reach rules beat the template's 10 s;
- the sound plan for each beat;
- 3 ideas to make it even more cinematic.

Then build exactly what the brief says.

**Step 2: movement.** Nothing moves at one steady speed.

- Ease every move: ease in to start, ease out to stop, with cubic or expo curves or springs. Use linear only for things that are meant to look mechanical.
- Anticipation: before every big action, a small pull back the other way.
- Follow-through and overlap: when the main body stops, its loose parts (trails, tags, tails, bubbles) keep moving and settle a moment later.
- Move along arcs, not straight lines. Use a little squash and stretch for weight. Fast means light; slow means heavy.
- Secondary motion everywhere (breathing dots, drifting dust, floating particles): the frame is never fully still.

**Step 3: light.** It guides the eye.

- One key light. The subject is the brightest thing on screen, and everything else falls off into shadow.
- A glow on the subject, a rim light to lift it off the background, and a soft vignette.
- A limited palette. The background is darker and less saturated than the subject.
- Depth: soft contact shadows, and haze or dust visible in the light.

**Step 4: camera.** It is never locked off.

- Plan the camera moves in the shot list: a slow push in on key moments, a change of angle between beats, and gentle drift or handheld sway in between.
- Parallax: the foreground, the subject and the background move at different speeds.
- Blur the far layers for depth of field. Frame with intent (rule of thirds), with the subject always in the light.

**Step 5: sound.** It is half the experience.

- A sound plan for every beat: a whoosh on fast moves, a soft impact on landings, an ambient bed, and a music mood with a BPM.
- Every hit lands on the exact frame of its action.

**Step 6: finish.**

- Animation runs on time, not frame counts. In Remotion at 60 fps, work in 30 fps units (`t = frame / 2`) so the motion kit keeps its speed and every move gets in-between frames.
- Shots flow out of each other through matching motion, a morph or a camera move. No hard cuts unless they land on a beat.
- End on a clean loop, or on a held final frame with a slow fade.
- Before delivering, check the reel against movement, light, camera and sound, and fix anything that looks cheap, flat, stiff or static.
- Check the spacing at the camera's closest zoom. Owner feedback on reel 52: the zoomed neck ran into the caption. Size the subject for its largest zoom, centre it in the space between its neighbours, and leave at least 48 px clear on every side.

**The kit (from reel 52, `src/vertical/neck4/Neck4Reel.tsx`):**

- eased camera keys with sway;
- a key-light beam with dust in it;
- parallax foreground bokeh and a vignette;
- sparks on arcs with fading trails;
- spring bubbles with squash and settle;
- ripple rings on landings;
- a warm flash on the payoff.

## 7e. Experimental visuals (owner's approval, reels 57–59)

The owner liked the experimental reels (57, 58, 59) and wants this to be the base for every experimental reel, improved each time. An experimental reel still keeps every rule above: grid, hook, comment by 5 s, voice, loudness. It just changes **how** things move. Each one picks:

- one **world** idea: where the camera lives;
- one **material** idea: what things are made of;
- one **transition** idea: how scenes change.

Then it uses those three ideas the whole way through, so the reel feels designed, not busy.

**World: how the camera lives**

- **One-take world (57).** Every scene sits further along one big world (a notebook page, a tree, a street), in world coordinates. One camera glides between them with `Easing.back` (a pull back before each pan, a settle after). There are no cuts. `Camera` from `pro.tsx` adds motion blur from the move.
- **Page turn (57).** The next world is already rendered underneath. The old page rotates on `rotateY` around its left edge, with `backfaceVisibility: hidden`, a shadow that peaks halfway and a light sheen. The world under the page must be the next one from the first frame of the turn.
- **Colour worlds (58).** Each step of the idea (each capo fret) has its own hue, turned a fixed notch per step. Put the hue glow **after** `Ground` (Ground paints an opaque fill) with `mixBlendMode: "screen"`.
- **Ghost dial (58).** A huge, faint ring of the 12 note names behind everything turns with the idea, so the viewer sees the change without reading.

**Material: what things are made of**

- **Line boil (57).** Hand-drawn lines get a new small random offset every 4 units (7.5 times a second, `random()` seeded by the step), while the camera and everything else run at 60 fps. Only the drawings boil, never the text.
- **Words become things (57).** A word writes itself on (a `clipPath` wipe), then stretches sideways (`scale` x up, y down) into the line it stands for and fades.
- **Squash and drop (58).** An object falls in with `Easing.in`, lands with a damped-cosine squash, and the landing gets a **dolly-zoom kick**: the foreground pushes in while the background pulls out.
- **Liquid (59).** Use an SVG goo filter: `feGaussianBlur` (about 11), then `feColorMatrix` with alpha `22 −10`, then `feComposite atop`. Drops hang on tapered stems, a moving drop sags along an arc and leaves shrinking trail drops, and it ends in a splash ring. Add a white highlight outside the filter so the drops look wet.
- **Jelly (59).** Each struck object squashes and wobbles with `exp(-age/6) * cos(age*1.1)` on scale x and y, from its top edge.

**Transition: how scenes change**

- **Whip-pan with colour split (58).** Out one side with `Easing.in`, in from the other with `Easing.out`, about 16 units. During it, stack coloured `drop-shadow` copies (red one way, cyan the other) and blur. Change the state while it's fastest, so the change is hidden.
- **Paint wipe (59).** A sheet of paint pours down with drips on its edge (the same goo filter). Start it 16 units before the cut, so the screen is **fully covered** when the content swaps (u ≈ 0.73 of a 22-unit wipe). If it starts later, the cut shows through the bottom half.

**Sound for the materials**

- Every new physical action gets its own small sound effect, made from scratch in `scripts/make-extra-sfx.py` (no samples, no dependency). So far: `drip`, `slap` (paper) and `clamp` (metal).
- Put the hit half a unit before the visual impact, so it feels exactly on the frame.

**Gotchas found the hard way**

- Frame 0 must be a full poster. Anything that grows in (drops, labels) has to be fully grown when its event starts at 0.
- A flex title container splits inline spans into columns. Wrap the title in one `<div>`.
- A hand font needs its own size check: Caveat reads about 15% smaller than Inter at the same px.
- Check a transition's middle frames in a contact sheet. A wipe or page turn that looks right at the start and end can still leak the old scene halfway.

**How to push it further next time**

- particles that react to the beat;
- real-world textures (paper grain, frost, glass) under the drawn layers;
- one real-instrument clip from the owner in each hook;
- an object that carries across scenes (a ball, a drop, a snowflake) instead of a wipe;
- chromatic aberration and lens breathing only on the biggest hit.

## 8. Sound

- Sound on frame 0: the show-off take plus impact and sub.
- A beat or a bed under the voice all the way through, with no silent gaps.
- Every visual hit has a sound effect: pop, click, whoosh, swish, impact, sub, riser, tick, ding, reverse, glitch or
  shutter. All are synthesised originals in `public/sfx/`, made by `scripts/make-sfx.mjs`.
- Mix:
  - Voice at about 0.95.
  - Music under the voice at about 0.28–0.35.
  - The show-off run at about 0.6–0.85.
  - Sound effects at 0.15–0.45.
- Loudness target: **−14 to −13 LUFS** integrated. Measure it with `ffmpeg -af ebur128`.
- If a render comes out quiet, measure it, then add the difference as plain gain, without re-encoding the video:
  `ffmpeg -i in.mp4 -c:v copy -af "volume=<dB>dB,alimiter=limit=0.89:level=disabled" -c:a aac -b:a 320k out.mp4`.
  Don't use one-pass `loudnorm`: on reel 42 it moved −13.6 LUFS to −14.7. Measure again afterwards.
- Voice: Kokoro via `scripts/make-reel-voice.py`. Split lines into parts so each part's onset is known and the
  picture can land on the words. Each line in `script.json` may set its own `voice`, `lang` and `speed`.
  - **Single syllables sound fizzy in `af_heart`** (reel 36: "Saa." "Ray." had about 10 dB more hiss than the other
    voices).
  - **Narration voices (owner's choice, December 2026):** female `af_bella`; male `am_michael` or `am_puck`. Use only
    these for narration (reels 46 Bella, 47 Puck, 48 Michael). `af_aoede` is retired for narration.
  - **Crystal clear and sharp (owner, reels 54 and 56):** `am_puck` and `am_michael` sounded heavy and muddy under
    the music. Default to `af_bella`, the brightest of the three (spectral centroid about 3.7 kHz vs 2.4–2.6 kHz).
    Use a male voice only when the owner asks for one. `make-reel-voice.py` now applies a clarity EQ to every spoken
    line (rumble cut below 90 Hz, −3 dB at 280 Hz, +4 dB at 3.5 kHz, +3 dB air above 7 kHz); `"clarity": false` skips it.
    Keep the music under the voice at about 0.5 or lower.
  - **Sargam in a native voice:** `hf_alpha`, `lang: "hi"`, Devanagari text (सा। रे। गा। …).
  - **Sing note names, never speak them over the piano.** A flat spoken "Re" over a piano D sounds wrong, and names at
    speech rhythm fight the beat. Give the line `"sing": [midi…]` and a fixed `"beat"`: each syllable is re-pitched to
    its note (TD-PSOLA, built in, self-checked to ±0.3 semitone) and its vowel lands exactly on the beat.
  - **Pick a tempo whose beat is a whole number of frames** (100 bpm = 18 frames, 90 = 20, 120 = 15) and put every
    note, sung vowel and scene cut on that grid. Render the bed from an arrangement that follows the key (C for the
    passes, D for a twist in D), never a looped bed in another key.
  - Voices whose speaking pitch sits near the sung range shift best: `hf_alpha` ≈ 260 Hz (C4), `af_aoede` ≈ 230 Hz.
    Shifting up an octave is fine; shifting down sounds hollow.
  - Hiss check: in vowel frames (over 70% of energy below 1 kHz), energy above 6 kHz relative to energy below 1 kHz.
    Aim for −33 dB or lower; `af_heart` syllables measured −23 to −25 dB.
  - Kokoro runs a comma-separated list of syllables together; give each syllable its own item instead.
  - **Never voice a one-word line** (reels 46–48: the owner found the reveals "Bluesy." "Dream." "Just one." off and
    weird, while full sentences sounded fine). Say the reveal as a short sentence: "This one sounds bluesy.",
    "That's the dream sound.", "Just one note changed." The big on-screen word still lands on the impact.
  - **Don't sing note names as an illustration** (reel 43: the owner found a sung "G A B C" over the piano walk weird).
    When the notes themselves teach the point, let the piano play them alone and show the names on screen.
- Music: original arrangements (`scripts/make-arrangement-music.mjs`) and public-domain tunes only.
- **Real guitar:** `public/guitar/<midi>.wav` (E2 40 to C6 84), built by `scripts/make-guitar-notes.py` from the FreePats
  "FSBS Electric Guitar Clean #1" bridge small set (a real Fender, CC0 1.0). Each note is the nearest real sample
  re-pitched by at most about 2 semitones and pitch-checked to ±35 cents. In an arrangement, give a part
  `"inst": "guitar"` to play its notes on guitar.
- **The neck:** `src/vertical/fretboard.tsx` (`RealNeck`): rosewood with grain, bone nut, nickel frets at true fret
  spacing, pearl inlays (double at 12), wound low strings, a string vibrates when plucked, finger dots with labels.
  String 1 (high E) on top, as in tab. Keep its `height` near 380 so dots stay readable at frets 0 to 12.

---

## 9. Words

- Plain words, short sentences, one idea per line.
- On-screen text never repeats the caption word for word: the caption carries the voice; the title carries the idea.
- **Caption:** a hook line with the comment question, 3–6 short lines of value, then "Save this… follow @fret.key for
  Pattern #N+1".
- **Hashtags:** about 10, mixing broad and niche, always ending with #fretkey.
- **Pin comment:** the comment question again, plus a nudge ("the answer is at the end").
- Never say "Level 1 is free", and never push the subscription.

---

## 10. Correctness and legal (from `CLAUDE.md`, never skip)

- Public-domain tunes or originals only. No film songs, pop songs or brand jingles, however famous.
- Fingering, picking and hand position are marked `OWNER REVIEW` in the code and the notes. Never invent them.
- Spell notes correctly for the key, and check every theory statement. If unsure, flag it.

---

## 11. Pipeline

```bash
cd launch-video
python3 scripts/make-reel-voice.py src/vertical/<reel> public/vertical/<reel> <kokoro model dir>   # voice + timing.json
node scripts/make-arrangement-music.mjs src/vertical/<reel>/arrangement.json public/vertical/<reel>  # music
node scripts/make-envelope.mjs public/vertical/<reel> src/vertical/<reel>/env.json                 # loudness for visuals
npx remotion render <Id> /tmp/prev.mp4 --scale=0.5 --crf=24 --concurrency=4                         # preview
# contact sheet: pull frames with ffmpeg (every hook beat + every scene), tile them, look at them
npx remotion render <Id> out/<name>.mp4 --codec=h264 --crf=16 --audio-codec=aac --audio-bitrate=320k
npx remotion still Cover<Id> ../brand/<cover>.png
```

- Shared pieces for new reels (grid constants, dot grid, highlighter, the roadmap that morphs into the chapter bar,
  chips, arrangement notes as frames) live in `src/vertical/viral.tsx`.
- Render the whole reel's music as **one continuous song segment** in `arrangement.json`, one part per scene, so
  every scene starts on a bar line and the picture reads its notes from the same file (reels 43–45).

---

## 12. Checklist before delivering a reel

**Director's method (§7d)**

- [ ] The brief was shown to the owner first, and the build matches it.
- [ ] Movement, light, camera and sound are checked. Nothing looks stiff, flat or static, and nothing crowds its neighbours at the closest zoom.

**Hook**

- [ ] Frame 0 is a readable poster with sound.
- [ ] The payoff is promised by 2 s, the roadmap shows by 3 s, the comment question comes by 5 s and the trick lands by 12 s.
- [ ] No theory words in the first 3 s. Piano first.

**Structure**

- [ ] The difficulty badge and series number show for the whole video.
- [ ] Chapter bar, open loop, Save sticker during the pattern, twist.
- [ ] The last spoken line is "Here's why it works".

**Layout**

- [ ] Every element sits in its zone, on the 8 px scale, centred or on the gutter.
- [ ] Nothing touches, nothing is cropped, there are no orphan words and no big holes.

**Colour**

- [ ] 60-30-10 is kept, with one meaning per colour.
- [ ] The background changes only for meaning.
- [ ] Captions contrast with every background.

**Motion and sound**

- [ ] Every transition is on a beat and has a sound.
- [ ] Loudness is −14 to −13 LUFS.

**Files and notes**

- [ ] A contact sheet of every scene has been checked.
- [ ] The cover reads inside the 3:4 crop (y 240–1680).
- [ ] Caption, hashtags and pin comment are added to `CAPTIONS.md`.
- [ ] Render lines are in `README.md`.
- [ ] The topic is ticked in `docs/CONTENT_CALENDAR.md`.
- [ ] Technique is marked `OWNER REVIEW`.
- [ ] Every tune is public domain or original.

---

## 13. Reel log

| Reel | Topic | Style | Notes |
|---|---|---|---|
| 34–36 | Hook-first beginner reels | Aurora | First reels after the theme change |
| 37 | Name the feeling #1 | Editorial paper, ink and orange | Reference-video motion: slot rolls, karaoke captions, circle wipes |
| 38 | Pattern #8, the pretty arpeggio | Pop | |
| 39 | Pattern #9, two singers | Pop + pro kit | 3D piano, camera, slams, shutter |
| 40 | Pattern #10, groups of three | Pop + pro kit | Background changed every scene; cropped tracking keyboard; random shapes |
| Sync #1 | Ode to Joy, drop by drop | Pop + beat-sync kit | One ball lands on every note; ×2 tempo halfway; a 3-ball chord as the payoff. No voice. |
| 42 · Sync #2 | Six layers, one song | Pop + beat-sync kit + hits file | Full mix first, strip-down to zero, one layer per bar, each layer mapped to its pro movement (kick → punch, snare → shape turn, hi-hat → ticks, bass → size, chords → blob morph, melody → height); drum-machine grid shows the beat markers; drop resolves the phrase. |
| 36 v2 | Sa Re Ga = Do Re Mi = C D E, remade | Pop + pro kit + this playbook | Names sung on pitch and on the beat (Hindi `hf_alpha` for sargam, `af_aoede` for the rest), 100 bpm grid, bed C → D; one 3-row name table over one piano; twist: Sa slides to D, sargam is sung again from D while the letters flip to D E F♯ G A B C♯ D. Original reel 36 kept. |
| 43 | Pattern #11, the walk-up | Pop + pro kit + `viral.tsx` | One continuous 120 bpm song, every scene on a bar line; numbered stairs rise over the keys as the bass walks; chord chips light per change; twist walks down on navy; answer "2" on a coral flood. |
| 44 | Pattern #12, the slide-in | Pop + pro kit + `viral.tsx` | Mary Had a Little Lamb kept secret as the comment question; an arc hops from the key below into the note; a live tune line with mint hooks on slid notes; Plain/Jazzy switch; twist: the lean inside a chord (bluesy). |
| 45 | Happy or sad? #2 | Pop + pro kit + `viral.tsx` | Ear game: five bar-locked rounds (chord, 3-2-1 countdown on the beat, reveal); five result chips fill in; navy floods in on sad, mint on the trick (Gsus4); why counts the keys to the 3rd. |
| 41 | Pattern #10 remade | Pop + pro kit + this playbook | Poster frame 0; "play it in 30 s" promise; roadmap → chapter bar; one anchored keyboard; strict grid; 2 backgrounds + 1 flood. **Reference build.** |
| 46 | Name the feeling #2 | Editorial + `editorial.tsx` | Reel 37's format on a 120 bpm song: C7, Cadd9, Caug, Cm7, Cm(maj7); hook flashes all five on the beat while the ground cuts; slot roll per round; callouts on added or moved notes; why stacks five mini keyboards on one C. |
| 47 | Movie sounds #2 | Editorial + `editorial.tsx` | Three scenes, 4 bars each: dream (whole-tone run, a "2" hop over every step), wonder (D/C, F → F♯), sad scene (Am → F, E → F); why rows name the one change in each. |
| 48 | Same song, but sad #2 | Editorial + `editorial.tsx` | Happy Birthday lines 1–2 as a 100 bpm waltz: sad version in the hook, then happy and sad with two rows of note chips; circle wipes turn the pages (ink, paper, orange); slot roll counts down to "1." (every A → A♭); why: chord C → Cm and tune A → A♭. |
| 49 | Fretboard decoded #1: the whole neck | Editorial dark + `fretboard.tsx` + real guitar | Real 3D neck as the hero; hook: Em arpeggio on real guitar samples, the natural notes fill the neck; slot roll lands on "12."; low E chromatic with a 13-chip note row ("no gap" at E F and B C); fret 12 = fret 0 with the double dots ringed; octave shape arrow, twist: every G; why maps the whole neck. Voice am_michael. |
| 50 | Fretboard decoded #2: remember the notes | Editorial dark + `fretboard.tsx` + real guitar | Hook: one big "?" dot (string 1, fret 8) plucked on real guitar, "Name any note in 2 seconds", comment question at 3 s, answer held to 23 s; landmarks frets 3 5 7 (G A B on low E, C D E on A); fill with a 1/2-fret step row; the high E copies the low E and the "?" turns into C; "Your turn" quiz of 3 with cards; why rings the dot frets. Voice am_michael. |
| 51 | Fretboard decoded #3: find a scale | Editorial dark + `fretboard.tsx` + real guitar over an Am vamp | Hook: the A minor pentatonic box at fret 5 lit on frame 0, a lick on real guitar lights each note, "One shape. Every note fits.", count question at 3 s; find A at fret 5; two notes per string with string chips (middle three 5–7 lit); roots = home; up and down; twist: 12 dots, only 5 notes; why: no half steps. Voice am_michael. |
| 52 | Fretboard decoded #4: my guitar just asked a question | Editorial dark + `fretboard.tsx`, 60 fps, cinematic camera | Director's brief first (owner's request). Improvising as a chat: each lick's notes fly off the neck as sparks into a message bubble; the question lick ends on D and stamps "?", the answer ends on A, stamps "." and ripples light across the neck. Comment question "Finished? YES or NO" at 4 s; rule by 12 s; practice cards; "Your turn" with an empty reply bubble and countdown. Key-light beam, dust, bokeh parallax, vignette, eased camera keys with sway. Voice am_michael. |
| 46R | Name the feeling #2, remake: "Same key. Five lights." | Editorial dark, 60 fps, `keys3d.tsx` real piano, §7d | Same chords, song and voice as 46. A key light on a real-looking piano; each chord changes the light (smoke for bluesy, sunrise for hopeful, flicker and a tightening vignette for suspense, slow side dust for chill, a sweeping searchlight for spy). Keys sink with overshoot, the next chord lifts first, sparks rise from the arpeggio; a new camera angle per round, push-in after the word drops letter by letter. |
| 48R | Same song, but sad #2, remake: "The candle" | Editorial dark, 60 fps, `keys3d.tsx`, §7d | Same tune, song and voice as 48. A birthday candle on the piano is the key light: tall and warm for happy (embers fly from each key into its note chip), small and cool with smoke for sad; the camera pushes in through the sad version. The answer drops both A chips heavily into the A♭ slots on the impact. Why as in 48. |
| 53 | Fretboard decoded #5: the bass | Editorial dark + `fretboard.tsx` (4-string `gauge`), 60 fps, real CC0 bass samples, §7d | Hook claim on frame 0 ("A bass is a guitar with 2 strings missing.") with the two thin strings glowing; at 0.8 s they snap and whip away, the other four thicken and the frets spread into a bass; "True or false?" at 3 s. Guitar neck racks into focus above the bass: fret 5 on low E is A on both, an octave arc. Twist: fret counts string to string, 5 5 5 on bass vs 5 5 5 4 5 on guitar (the 4 glitches). Payoff: the root-fifth shape glides E → A → D with anticipation and overshoot, on a real bass groove. Why: the two ladders. |
| 54 | Your ear knows #1: which chord comes next? | Editorial dark, 60 fps, `keys3d.tsx` real piano, §7d | Frame 0 poster "Your brain can predict music." with C pressed and an impact. C, F, G with springy key presses; on G the drums cut and the picture freezes (dust stops, light narrows, the camera keeps pushing in, a pulse ring hangs over the keys), with a spoken "What comes next? Guess before it plays" and a 3-2-1 ring by 5 s; numbers, not chord names, in the slots. C lands with a sub hit, the light floods warm, a HOME badge stamps on. Twist: the same start lands on A minor; the light swings to a cool blue spot and "Plot twist." glitches. Why: G's B leans a half step up to C (arc on a flat keyboard), C and Am share C and E. Last line is the why; follow card for #2. | Owner: is "Your ear knows" a series name you like? Close to reel 9 (G7 pulls home); the new payoff is the deceptive twist. Voice: re-voiced with af_bella and the clarity EQ (Puck sounded heavy). |
| 55 | Pattern #13: the wedding chords | Bright pop (`pro.tsx` Piano3D, `viral.tsx`), 60 fps, §7d | Show-off first: the Canon arpeggio and top line on frame 0 with an impact, "You've heard these at every wedding." over a big pop piano and a staircase of eight steps (one per chord, its height the bass note) with a ball that hops down them, squashing on each landing. "Where else? 👇" spoken and on screen by 3 s. Piano: the answer (Pachelbel's Canon, about 1680), the left hand walks down D C♯ B A G F♯ then G A; "Save this" sticker during the pattern. Guitar: the same 8 chords on a card on real strums, Bm and F♯m tagged barre. Twist: every chord minor (Dm Am/C B♭ F/A Gm Dm/F Gm A) on navy with rain, the ball hopping slower. Why: the six steps light top to bottom. | OWNER REVIEW: "every wedding" (how common it is); guitar shows chord names only, no fingering. |
| 56 | Fretboard decoded #6: no tuner? | Editorial dark + `fretboard.tsx`, 60 fps, real guitar pairs (`scripts/make-tuning-pairs.py`), §7d | Frame 0: two real guitar notes out of tune wobbling (beating) under "No tuner? Your guitar tunes itself.", two waves sliding against each other above the neck; by 2 s they lock with a click and glow green. "Which fret? Comment a number" by 3 s. Answer "Fret 5." with a rack focus from the neck to the waves as low E fret 5 and open A wobble and lock. Ladder: A to D and D to G lock, a ring of light runs along each tuned string. Twist: on the G string fret 5 (C) is a half step from B, it never locks ("NO MATCH", the neck shakes); fret 4 locks; then B to E. Practice card: tune low E once, then 5 5 5 4 5. Why: E A D G B E with 5 5 5 4 5 between them, fourths and one third. | OWNER REVIEW: which way to turn the peg is not stated; tune the low E to a reference first. Only a soft hi-hat under the tuning scenes, so the wobble stays clear. Voice: re-voiced with af_bella and the clarity EQ (Michael sounded heavy). |
| 57 | Memory trick #1: never forget your guitar strings | Notebook doodle (from `find-c`), 60 fps, Caveat hand font (SIL OFL, `public/fonts`), real guitar samples, §7d | Experimental: one unbroken camera move down a single notebook page, no cuts; the doodles redraw every 4 units (a stop-motion line boil) while the camera glides at 60 fps. Frame 0: a doodled neck under "Never forget your guitar strings again." with a real strum of all six open strings. "What's your trick? Comment it" spoken and slapped on as a sticky note (new `slap` sfx) by 4 s. Each word of "Eddie Ate Dynamite, Good Bye Eddie" writes itself, its first letter is circled, then it stretches sideways into its string, one real open string plucked per word, one word a beat (the chant is voiced word by word on a 0.8 s grid). Pan down the page with anticipation to a face looking down at the strings: the thickest is closest. Twist: a 3D page turn to "Every Bunny Gets Dizzy After Easter", thinnest first, with a spinning doodled bunny. Your turn checklist and Save this; "Here's why it works" crosses out the six letters and highlights the sentence. 36.0 s, −14.0 LUFS. OWNER REVIEW: none of technique; the mnemonics are common teaching phrases. |
| 58 | Fretboard decoded #7: the capo | Editorial dark + `fretboard.tsx`, 60 fps, real guitar samples (shape + capo), §7d | Experimental: every capo fret is its own colour world (the hue turns 30° a fret), a ghost dial of the 12 keys turns with the capo, the capo drops onto the neck with squash and a dolly-zoom kick (neck in, dial out) on a new `clamp` sfx, and the key change in the song whips across with an RGB split. Frame 0: G shape lit and strummed under "Same shape. Higher song."; the capo slams onto fret 2 at 1.3 s (A), slides to 5 (C). "Where's your capo? Comment the fret" by 4 s. A sum card SHAPE + CAPO = SOUNDS stays on the stage. Rule: capo off, the nut glows, then +½ per fret. Songs: G C D G open, whip to capo 3 (B♭). Twist: two necks, open G C D G against the C F G C shapes at capo 7, with sparkles. Practice: capo 2, 4, 5. Why: the strings behind the capo go dark. 38.0 s, −14.0 LUFS. The hook is real guitar, not piano (flagged in the brief). OWNER REVIEW: capo placement and the two-guitar claim. |
| 59 | Pattern #14: melt one note | Bright pop (`pop.tsx`, `pro.tsx` header and captions), 60 fps, §7d | Experimental: notes are drops of paint over jelly keys (an SVG goo filter); the moving note slides one key with a sag, leaves a trail and splashes (new `drip` sfx); struck keys squash and wobble; scenes change through a dripping paint wipe that fully covers the cut. Show-off first: Csus4 → C, Fsus4 → F, Gsus4 → G, C with a drip on each melt, the drops full on frame 0. "Before or after? Comment 1 or 2" by 3 s, with 1 and 2 badges on the chord names. Piano slow with Save this and a sub on each merge. Guitar: Dsus4 → D and Asus4 → A chord boxes (real strums). Twist in pastel blue: melt up, Csus2 → C, then sus2 → sus4 → C. Why: the held 4th trembles, then falls. 38.0 s. Reel 14 covered sus chords; the new payoff is the melt and the sus2 twist. OWNER REVIEW: guitar fingering (positions only). |
| 60 | Pattern #15: the Christmas-movie chord | Bright pop, Christmas night palette, 60 fps, §7d, §7e | Experimental: a snow globe holds the keyboard and every chord shakes it (snow swirls from the hit); the Fm chord turns the picture into a warm film flashback (sepia grade, grain, light leak, push-in, vinyl crackle); scenes change through a giant snowflake wipe; sleigh bells on beats 2 and 4. Show-off first: C F Fm C with numbered chord cards, "Which one? Comment 1, 2, 3 or 4" by 3 s. Piano: the A drops to A♭ with a splash and Save this. Guitar: C, F, Fm boxes, one string moves. Twist: the last line of Silent Night (public domain) over F, Fm, C. Why: borrowed from C minor. 36.7 s. Reel 10 covered the minor iv; the new payoff is the Christmas feel and the carol. OWNER REVIEW: Fm fingering, the Silent Night transcription, "nostalgia". |
| 61 | Your ear knows #2: one note is a chord | Dark editorial (midnight blue and gold), 60 fps, §7d, §7e | Experimental: world, a bell tower at midnight with one crane down from the bell to a glowing string and the keys; material, sound as light (a standing wave that splits into 1 to 6 loops, light drops falling into C3 C4 G4 C5 E5 G5, rings thrown out by the bell); transition, the camera flies through a ring of light. All sound is synthesised physics from `scripts/make-overtones.py` (pure harmonics of C3, a stack, a tuned bell with a minor-third tierce, a drone bed). Hook: the bell rings on frame 0, "One note. Hiding five more." and "How many notes? Comment a number" by 2 s. Why: the string's halves, thirds and quarters make the octave, fifth and third, so C E G lights. 39.2 s. OWNER REVIEW: bell-partial wording; the fret-12/7/5/≈4 node labels (playing harmonics is not taught). |
| 62 | Memory trick #2: Jingle Bells is a phone number | Kraft-paper notebook doodles (line boil as in reel 57), 60 fps, §7d, §7e | Experimental: world, one crane up a doodled Christmas tree whose ornaments light in each finger's colour; material, a gift tag that shows the code with the playing digit big and coloured; transition, a red ribbon pulled across the frame (new `ribbon` sfx); the star lights on the final C. Hook: the chorus plays on frame 0 with the tag "333 333 35123", "Which song next? Comment it" by 2 s. Five numbered fingers dip onto five keys (thumb on C). Line 2: 44444 33333 2232 5 with Save this. Twist: thumb on G, same numbers. Why: numbers beat note names, and the hand never moves; ending 55421. 39.0 s. OWNER REVIEW: the five-finger position as the method; the line-2 transcription. |
| 63 | Christmas in notes #1: Christmas Eve, 1818 | Minimal candlelight (near black, warm gold), 60 fps, §7d, §7e | Story reel. Experimental: world, one candle in the dark with only a slow push per scene; material, notes are flames (each chord lights its candle; the keyboard and guitar boxes sit under them); transition, every flame blows out before the cut and its smoke rises into the next scene. A guitar is drawn in one line of smoke. Hook: a candle on a piano, the first line of Silent Night on frame 0, "Christmas Eve, 1818.", "How many chords? Comment a number" by 2.3 s. Play: C, G7, F with "1 bass, 2 chord, 3 chord". Twist: the whole carol as 12 candles. Why: C F G hold all 7 notes (the notes fly into one row). 39.5 s. OWNER REVIEW: the 1818 wording (stated only: first sung on Christmas Eve 1818 in Oberndorf, with a guitar), chord shapes, slot 11 (C then G7). Gotcha: an `interpolate` over `[Infinity, Infinity]` crashes the last scene; give the last scene a finite "next". |
| 64 | Christmas in notes #2: Santa's route | Minimal night skyline (midnight blue, ivory, gold, one red), 60 fps, §7d, §7e | Story reel. Experimental: world, one skyline where the houses are white keys standing up, as tall as their pitch, so the half steps are the two close roofs; material, line-drawn snow and Santa as a red dot with a gold trail; transition, none: the trail carries the eye, and the town folds flat for the guitar string and rises again. Hook: Santa lands on 8 roofs to Joy to the World on frame 0, "Name the carol. Comment it" by 1.9 s. Answer with note names and W/H gaps. Piano high C to low C, then one B string (frets 13 12 10 8 6 5 3 1, real fret spacing, "1 fret" for each half step). Twist: start on G, the F♯ house is black. Why: Santa climbs back up as W W H W W W H lights. 39.6 s. OWNER REVIEW: the Joy to the World rhythm, the B-string positions. |
| 65 | Christmas in notes #3: It climbs the stairs | Paper cutout on cream (red, green, navy doors, gold), 60 fps, §7d, §7e | Story reel. Experimental: world, one paper cutaway house with three landings and a staircase; material, layered paper with soft drop shadows; transition, a warm slab of door light swings across the frame. A little paper person hops the six notes on each landing and knocks on the door at the end of the phrase; the tune's shape is drawn as a garland over each landing, the same shape one step higher. Hook: the song on frame 0, "How many times do you hear the same tune? Comment a number" by 1.9 s. Slow: the three phrases one note a beat. Twist: write your own (C D E C, D E F D, E F G E). Why: everyone comes down for "and a happy new year". In C, not the usual G. 36.8 s. OWNER REVIEW: the melody transcription. |
| 66 | Film: The Guitar in the Corner | Minimal room at night to dawn (midnight, gold, warm), serif titles, 60 fps, 2:18, §7d, §7e | The first story film (promo). One room in one take: the camera starts close on a guitar in the corner, pulls back to the room, pushes in on a gift under the tree ("Open me first"), and holds the room behind four lesson panels (the canvas: a flat neck and a keyboard lit as one, with the Understand, Listen, Learn, Practice steps). Each lesson folds into a point of light that flies into the guitar, which lights one more string (1.5 per lesson); the clock and window show the night passing. Lessons: 12 notes, a chord skips one, three chords hold every note, F to F minor. Christmas morning: dawn, tree lights, three family silhouettes, Silent Night on real guitar samples with the Fm ending, chord names in the title zone. Close: the Fretkey mark and wordmark, "Music theory, on your instrument.", Guitar · Piano · Bass, "Be first to play at launch · @fret.key". Hook: one real low E pluck on frame 0, "Three years in the corner.", "Got one too? Comment 🎸" by 2.3 s. Value first; no prices or plans. OWNER REVIEW: chord shapes, story wording. Suggest the owner swaps in a real clip of their own guitar for the first 3 s. |
| 67 | New Year special: the midnight song | Midnight glass and champagne gold, serif titles, 60 fps, §7d, §7e | Experimental: world, a glass clock whose 12 hours are the 12 notes (C at 12) and whose hand points at the note being played; material, every note bursts as a firework at its hour; transition, the second hand sweeps each new scene in (a conic sweep). Hook: Auld Lang Syne on frame 0 with fireworks, "The midnight song. Only black keys.", "How many notes? Comment" by 2.8 s. Answer: the five hours light one by one, 1 to 5, and join into a star. Slow first line with the gold keys named. Twist: count down 5 4 3 2 1 on the black keys (the scale degrees), midnight lands with a volley and an RGB split, then any order. Why: the gaps round the clock are 2 3 2 2 3, no gap of 1. Backing chords are black keys too (G♭, D♭sus4, E♭m). 39.6 s. A sequel to Pattern #7 (black keys only) with a new payoff: a song everyone already sings. OWNER REVIEW: the melody (bar 6 varies between editions). |
| 68 | Fretboard decoded #8: the neck is 5 pieces | Dark wood, tinted glass, serif titles, real 3D neck and guitar samples, 60 fps, §7d, §7e | Experimental: world, one continuous camera on one neck (frets 0 to 20) and no cuts; material, each pentatonic shape is a pane of tinted glass that splits off, hangs apart and snaps back on its note, and the shared edge notes weld with a flash; transition, none, the camera glides. Hook: every A minor pentatonic note lit like a field of light while a run climbs strings 2 and 1 across all five pieces, no fret numbers for 3 s, "Which piece do you know? Comment 1 to 5" by 2.3 s. Walk: the camera frames each piece as it plays up, roots gold. Twist: piece 1 flies up to fret 17, piece 5 flies down below fret 5. Why: each piece starts on the next note on string 6 (A C D E G). 38.7 s. Shapes checked by script (every note in the scale, each piece's top notes are the next piece's bottom notes). Gotcha: cap the camera zoom (1.2) or the piece labels climb into the title zone. OWNER REVIEW: the shapes and the "one piece a week" plan. |
| 69 | Pattern #16: one key never moves | Bright pop (yellow, coral, blue, navy), 60 fps, §7d, §7e | Experimental: world, a navy anchor sits on the held key and each chord card is tied to it by an elastic string; material, rubber: slack when the held note is in the chord, tight, red and trembling when it rubs; transition, the anchor drops and the camera follows it down into the next scene (the stage rises out and in from below, the anchor bounces and swings). Show-off first on frame 0 (held C under C Dm Em F G C), "Which chord gave you chills? Comment 1 to 6" by 1.6 s. Piano, then guitar (open low E under E F♯m G♯m A B E on strings 4 3 2, labelled with sharps), twist on a held G that hops home to C, why with "rests ✓ / rubs ↗" under each card. 39.3 s. Gotcha: the guitar scene is in E, so its labels need sharps (G♯, D♯), not the flat names the piano scene uses. OWNER REVIEW: the triad shapes and fingering. |
