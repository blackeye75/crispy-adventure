# Fretkey launch video

A 60-second launch video (1920 × 1080, 30 fps), built with [Remotion](https://remotion.dev). It is a separate project from the app, with its own dependencies.

```bash
npm install
npm run dev          # open the editor (Remotion Studio)
npx remotion render LaunchVideo out/fretkey-launch.mp4 --codec=h264 --crf=18
npx remotion render LaunchVideoVertical out/fretkey-launch-vertical.mp4 --codec=h264 --crf=18   # 1080 × 1920, for Reels and Shorts
```

There is also a longer promo (about 84 seconds, 16:9) with a calmer soundtrack:

```bash
npx remotion render PromoVideo out/fretkey-promo.mp4 --codec=h264 --crf=18
npx remotion render PromoVideoVertical out/fretkey-promo-vertical.mp4 --codec=h264 --crf=18   # 1080 × 1920
```

Its scene order and lengths are the `PROMO_SCENES` list in `src/promo/PromoVideo.tsx`. The eight lessons it shows, with their captions, are the `LESSONS` list in `src/promo/Showcase.tsx`. Its music is `public/focus.wav`, from `node scripts/make-focus-music.mjs`.

## Narrated reels and story posters

Three 16:9 reels with an English voice-over, and three story posters (1080 × 1920 stills):

```bash
npx remotion render ReelLearn out/fretkey-reel-1-how-you-learn.mp4 --codec=h264 --crf=19
npx remotion render ReelLesson out/fretkey-reel-2-inside-a-lesson.mp4 --codec=h264 --crf=19
npx remotion render ReelBlues out/fretkey-reel-3-twelve-bar-blues.mp4 --codec=h264 --crf=19
npx remotion still PosterUsp ../brand/story-1-why-fretkey.png      # also PosterLesson, PosterJourney
```

- **The words** are in `src/reels/voice.json`, one line per segment. Each line is also shown as a caption.
- **The voice** is generated locally by [Piper](https://github.com/rhasspy/piper) with the "cori" voice (British English, female, trained on public-domain LibriVox recordings). After editing the words, run `pip install piper-tts`, download `vits-piper-en_GB-cori-medium` from the sherpa-onnx `tts-models` release on GitHub, then `PIPER_MODEL=/path/to/en_GB-cori-medium.onnx node scripts/make-voice.mjs`. It rewrites `public/vo/` and `src/reels/voice-timing.json`; every segment is as long as its recording, so the reels re-time themselves.
- **The pictures** for each line are in `src/reels/LearnReel.tsx`, `LessonReel.tsx` and `BluesReel.tsx`. The blues reel plays `public/blues.wav` (from `node scripts/make-blues.mjs`) while its twelve bars light up.
- **The posters** are in `src/reels/Posters.tsx`.

## Beginner lesson reel (9:16)

"All twelve notes", taught in full in about 80 seconds, with the keyboard and a guitar string following the voice:

```bash
npx remotion render ReelBeginner out/fretkey-reel-4-twelve-notes-vertical.mp4 --codec=h264 --crf=18
```

- **Words and captions:** `src/beginner/script.json`. `say` is spoken, `show` is the caption (`*word*` turns gold). Lists such as the letters and the count use `items` and are spoken one item per `beat`, so they are never rushed and the keys light exactly on each word. The brand is written "Fret key" in `say` so the voice stresses it as two words.
- **Voice:** [Kokoro](https://huggingface.co/hexgrad/Kokoro-82M) (Apache-2.0), voice `af_heart`, run locally. Install with `pip install kokoro-onnx`, download `kokoro-v1.0.onnx` and `voices-v1.0.bin` from the `model-files-v1.0` release of thewh1teagle/kokoro-onnx on GitHub, then `python3 scripts/make-reel-voice.py src/beginner public/beginner /folder/with/those/files`. It rewrites `public/beginner/` and `src/beginner/timing.json`, and the reel re-times itself.
- **Notes:** `public/notes/45.wav` to `69.wav`, from `node scripts/make-notes.mjs`.
- **Picture:** `src/beginner/BeginnerReel.tsx`, one continuous scene; what the keyboard shows at each moment is in `keysAt`.

## More lesson reels (9:16)

Built from the shared pieces in `src/vertical/kit.tsx` (timeline, captions, piano, chord box, closing cards):

```bash
npx remotion render ReelMajorMinor out/fretkey-reel-5-major-minor-vertical.mp4 --codec=h264 --crf=18   # easy
npx remotion render ReelEarTest out/fretkey-reel-7-ear-test-vertical.mp4 --codec=h264 --crf=18   # challenge: three ear-test rounds
npx remotion render ReelHarmony out/fretkey-reel-8-harmony-vertical.mp4 --codec=h264 --crf=18   # neon look: intervals drawn as Lissajous figures (slow: about 10 min)
npx remotion render ReelHarmonyPlate out/fretkey-reel-8b-harmony-plates-vertical.mp4 --codec=h264 --crf=18   # same reel as printed plates: paper, ink, one vermilion accent
npx remotion render ReelHomeChord out/fretkey-reel-9-home-chord-vertical.mp4 --codec=h264 --crf=18     # why the last chord feels like home
npx remotion render ReelBittersweet out/fretkey-reel-10-bittersweet-vertical.mp4 --codec=h264 --crf=18 # the bittersweet chord (minor iv)
npx remotion render ReelPowerChord out/fretkey-reel-11-power-chord-vertical.mp4 --codec=h264 --crf=18  # why rock sounds heavy
# Short reels (30–40 s), rendered with high-bitrate audio:
npx remotion render ReelBarre out/fretkey-reel-12-barre-vertical.mp4 --codec=h264 --crf=16 --audio-bitrate=320k            # one shape, twelve chords
npx remotion render ReelPentatonic out/fretkey-reel-13-pentatonic-vertical.mp4 --codec=h264 --crf=16 --audio-bitrate=320k  # the minor pentatonic box
npx remotion render ReelSus out/fretkey-reel-14-sus-vertical.mp4 --codec=h264 --crf=16 --audio-bitrate=320k                # sus chords
npx remotion render ReelChordQuiz out/fretkey-reel-15-chord-quiz-vertical.mp4 --codec=h264 --crf=16 --audio-bitrate=320k   # comment quiz: happy or sad
npx remotion render ReelFrets out/fretkey-reel-16-frets-vertical.mp4 --codec=h264 --crf=16 --audio-bitrate=320k            # night-palette plates: fret spacing
npx remotion render ReelPromo2 out/fretkey-reel-17-promo-vertical.mp4 --codec=h264 --crf=16 --audio-codec=aac --audio-bitrate=320k  # teal/tangerine promo; music from scripts/make-promo-music.mjs, drop on "Meet Fretkey"
npx remotion render ReelMajorScale out/fretkey-reel-18-major-scale-vertical.mp4 --codec=h264 --crf=16 --audio-codec=aac --audio-bitrate=320k  # lesson: major scale (Easy); beat from scripts/make-lesson-beat.mjs
npx remotion render ReelMinorScale out/fretkey-reel-19-minor-scale-vertical.mp4 --codec=h264 --crf=16 --audio-codec=aac --audio-bitrate=320k  # lesson: natural minor scale (Medium)
npx remotion render ReelBirthday out/fretkey-reel-20-birthday-improvise-vertical.mp4 --codec=h264 --crf=16 --audio-codec=aac --audio-bitrate=320k  # improvise on Happy Birthday, major + minor (neon); audio: node scripts/make-arrangement-music.mjs src/vertical/birthday/arrangement.json public/vertical/birthday
npx remotion render ReelBlackKeys out/fretkey-reel-21-pattern-1-black-keys-vertical.mp4 --codec=h264 --crf=16 --audio-codec=aac --audio-bitrate=320k  # Pattern #1, black keys (pop style); audio: node scripts/make-arrangement-music.mjs src/vertical/black-keys/arrangement.json public/vertical/black-keys
npx remotion render ReelMinorShape out/fretkey-reel-22-one-shape-minor-vertical.mp4 --codec=h264 --crf=16 --audio-codec=aac --audio-bitrate=320k  # One shape #2, every minor chord (pop style); audio: node scripts/make-arrangement-music.mjs src/vertical/minor-shape/arrangement.json public/vertical/minor-shape
npx remotion render ReelJazz out/fretkey-reel-23-pattern-2-instant-jazz-vertical.mp4 --codec=h264 --crf=16 --audio-codec=aac --audio-bitrate=320k  # Pattern #2, instant jazz (pop style); audio: node scripts/make-arrangement-music.mjs src/vertical/jazz/arrangement.json public/vertical/jazz
npx remotion render ReelFindC out/fretkey-reel-24-find-c-vertical.mp4 --codec=h264 --crf=16 --audio-codec=aac --audio-bitrate=320k  # Find it fast #1, find C (notebook style); audio: node scripts/make-arrangement-music.mjs src/vertical/find-c/arrangement.json public/vertical/find-c
npx remotion render ReelVictory out/fretkey-reel-25-pattern-3-victory-vertical.mp4 --codec=h264 --crf=16 --audio-codec=aac --audio-bitrate=320k  # Pattern #3, the victory ending (pop style); audio: node scripts/make-arrangement-music.mjs src/vertical/victory/arrangement.json public/vertical/victory
npx remotion render ReelSpanish out/fretkey-reel-26-pattern-4-spanish-vertical.mp4 --codec=h264 --crf=16 --audio-codec=aac --audio-bitrate=320k  # Pattern #4, Spanish in 4 chords (black and gold); audio: node scripts/make-arrangement-music.mjs src/vertical/spanish/arrangement.json public/vertical/spanish
npx remotion render ReelSpy out/fretkey-reel-27-pattern-5-spy-sound-vertical.mp4 --codec=h264 --crf=16 --audio-codec=aac --audio-bitrate=320k  # Pattern #5, the spy sound (black and gold); audio: node scripts/make-arrangement-music.mjs src/vertical/spy/arrangement.json public/vertical/spy
npx remotion render ReelSadTwinkle out/fretkey-reel-28-same-song-sad-1-twinkle-vertical.mp4 --codec=h264 --crf=16 --audio-codec=aac --audio-bitrate=320k  # Same song, but sad #1, Twinkle in minor (black and gold); audio: node scripts/make-arrangement-music.mjs src/vertical/sad-twinkle/arrangement.json public/vertical/sad-twinkle
npx remotion render ReelFourReorder out/fretkey-reel-29-pattern-6-four-chords-sad-vertical.mp4 --codec=h264 --crf=16 --audio-codec=aac --audio-bitrate=320k  # Pattern #6, same four chords starting on Am (black and gold); audio: node scripts/make-arrangement-music.mjs src/vertical/four-reorder/arrangement.json public/vertical/four-reorder
npx remotion render ReelBoogie out/fretkey-reel-30-pattern-7-boogie-vertical.mp4 --codec=h264 --crf=16 --audio-codec=aac --audio-bitrate=320k  # Pattern #7, the boogie bass line (black and gold); audio: node scripts/make-arrangement-music.mjs src/vertical/boogie/arrangement.json public/vertical/boogie
npx remotion render ReelHorror out/fretkey-reel-31-movie-sounds-1-scary-chord-vertical.mp4 --codec=h264 --crf=16 --audio-codec=aac --audio-bitrate=320k  # Movie sounds #1, the diminished chord (no drums) (black and gold); audio: node scripts/make-arrangement-music.mjs src/vertical/horror/arrangement.json public/vertical/horror
npx remotion render ReelCountChord out/fretkey-reel-32-find-it-fast-2-any-major-chord-vertical.mp4 --codec=h264 --crf=16 --audio-codec=aac --audio-bitrate=320k  # Find it fast #2, any major chord by counting (black and gold); audio: node scripts/make-arrangement-music.mjs src/vertical/count-chord/arrangement.json public/vertical/count-chord
npx remotion render ReelNameMelody out/fretkey-reel-33-your-name-played-1-vertical.mp4 --codec=h264 --crf=16 --audio-codec=aac --audio-bitrate=320k  # Your name, played #1, letters as notes (black and gold); audio: node scripts/make-arrangement-music.mjs src/vertical/name-melody/arrangement.json public/vertical/name-melody
# Aurora look (night blue, cyan/violet/pink light, falling notes): shared kit in src/vertical/aurora.tsx; sound effects from node scripts/make-sfx.mjs
npx remotion render ReelHigherLower out/fretkey-reel-34-ear-game-1-higher-lower-vertical.mp4 --codec=h264 --crf=16 --audio-codec=aac --audio-bitrate=320k  # Ear game #1, higher or lower, five levels; bed: node scripts/make-arrangement-music.mjs src/vertical/higher-lower/arrangement.json public/vertical/higher-lower
npx remotion render ReelThreeChords out/fretkey-reel-35-three-chords-four-songs-vertical.mp4 --codec=h264 --crf=16 --audio-codec=aac --audio-bitrate=320k  # 3 chords, 4 songs (public-domain tunes); audio: node scripts/make-arrangement-music.mjs src/vertical/three-chords/arrangement.json public/vertical/three-chords
npx remotion render ReelSargam out/fretkey-reel-36-sa-re-ga-three-names-vertical.mp4 --codec=h264 --crf=16 --audio-codec=aac --audio-bitrate=320k  # Sa Re Ga = Do Re Mi = C D E; bed: node scripts/make-arrangement-music.mjs src/vertical/sargam/arrangement.json public/vertical/sargam
npx remotion render ReelSargam2 out/fretkey-reel-36-sargam-v2-vertical.mp4 --codec=h264 --crf=16 --audio-codec=aac --audio-bitrate=320k  # Reel 36 remake, names sung on pitch and on a 100 bpm grid: python3 scripts/make-reel-voice.py src/vertical/sargam2 public/vertical/sargam2 <kokoro dir> ("sing" lines); bed: node scripts/make-arrangement-music.mjs src/vertical/sargam2/arrangement.json public/vertical/sargam2; cover: npx remotion still CoverSargam2 ../brand/reel-36-cover-sargam-v2.png
# Reference-clip motion (hard cuts on the beat, slot rolls with motion blur, mono labels, circle wipes, blueprint callouts, karaoke caption, Follow → Following): shared pieces in src/vertical/motion.tsx
npx remotion render ReelFeelings out/fretkey-reel-37-name-the-feeling-vertical.mp4 --codec=h264 --crf=16 --audio-codec=aac --audio-bitrate=320k  # Name the feeling #1 (editorial paper/ink/orange); bed: node scripts/make-arrangement-music.mjs src/vertical/feelings/arrangement.json public/vertical/feelings
npx remotion render ReelArpeggio out/fretkey-reel-38-pretty-arpeggio-vertical.mp4 --codec=h264 --crf=16 --audio-codec=aac --audio-bitrate=320k  # Pattern #8, the pretty arpeggio 1 5 8 10 (bright pop); audio: node scripts/make-arrangement-music.mjs src/vertical/arpeggio/arrangement.json public/vertical/arpeggio
# Pro kit (camera moves with motion blur, 3D piano with falling notes, slams with RGB split, shutters, glitch cuts, parallax shapes, sound-reactive EQ, sticker captions): src/vertical/pro.tsx. Loudness for audio-reactive visuals: node scripts/make-envelope.mjs public/vertical/<reel> src/vertical/<reel>/env.json
npx remotion render ReelDuet out/fretkey-reel-39-two-singers-vertical.mp4 --codec=h264 --crf=16 --audio-codec=aac --audio-bitrate=320k  # Pattern #9, two singers (harmony in thirds, Ode to Joy); audio: node scripts/make-arrangement-music.mjs src/vertical/duet/arrangement.json public/vertical/duet
npx remotion render ReelThrees out/fretkey-reel-40-groups-of-three-vertical.mp4 --codec=h264 --crf=16 --audio-codec=aac --audio-bitrate=320k  # Pattern #10, groups of three (sequence); audio: node scripts/make-arrangement-music.mjs src/vertical/threes/arrangement.json public/vertical/threes
npx remotion render ReelThrees41 out/fretkey-reel-41-groups-of-three-v2-vertical.mp4 --codec=h264 --crf=16 --audio-codec=aac --audio-bitrate=320k  # Pattern #10 remade with REEL-VIRAL.md (poster frame 0, 30 s promise, roadmap into the chapter bar, strict grid); reuses reel 40's music; voice: python3 scripts/make-reel-voice.py src/vertical/threes41 public/vertical/threes41 <kokoro dir>
npx remotion render ReelWalkup out/fretkey-reel-43-pattern-11-walk-up-vertical.mp4 --codec=h264 --crf=16 --audio-codec=aac --audio-bitrate=320k  # Reel 43, Pattern #11 walk-up; music: node scripts/make-arrangement-music.mjs src/vertical/walkup/arrangement.json public/vertical/walkup; voice: python3 scripts/make-reel-voice.py src/vertical/walkup public/vertical/walkup <kokoro dir>; cover: npx remotion still CoverWalkup ../brand/reel-43-walk-up-cover.png
npx remotion render ReelSlidein out/fretkey-reel-44-pattern-12-slide-in-vertical.mp4 --codec=h264 --crf=16 --audio-codec=aac --audio-bitrate=320k  # Reel 44, Pattern #12 slide-in (Mary Had a Little Lamb); same music/voice/cover steps with src/vertical/slidein, CoverSlidein
npx remotion render ReelMoods2 out/fretkey-reel-45-happy-or-sad-2-vertical.mp4 --codec=h264 --crf=16 --audio-codec=aac --audio-bitrate=320k  # Reel 45, Happy or sad? #2; same steps with src/vertical/moods2, CoverMoods2. Measure loudness after each render and add the difference as gain (REEL-VIRAL.md §8)
npx remotion render ReelFeelings2 out/fretkey-reel-46-name-the-feeling-2-vertical.mp4 --codec=h264 --crf=16 --audio-codec=aac --audio-bitrate=320k  # Reel 46, Name the feeling #2 (editorial); music: node scripts/make-arrangement-music.mjs src/vertical/feelings2/arrangement.json public/vertical/feelings2; voice: python3 scripts/make-reel-voice.py src/vertical/feelings2 public/vertical/feelings2 <kokoro dir>; cover CoverFeelings2
npx remotion render ReelMovie2 out/fretkey-reel-47-movie-sounds-2-vertical.mp4 --codec=h264 --crf=16 --audio-codec=aac --audio-bitrate=320k  # Reel 47, Movie sounds #2 (editorial); same steps with src/vertical/movie2, CoverMovie2
npx remotion render ReelSadBirthday out/fretkey-reel-48-same-song-but-sad-2-vertical.mp4 --codec=h264 --crf=16 --audio-codec=aac --audio-bitrate=320k  # Reel 48, Same song but sad #2 (editorial); same steps with src/vertical/sad-birthday, CoverSadBirthday. Measure loudness after each render (REEL-VIRAL.md §8)
npx remotion render ReelNeck1 out/fretkey-reel-49-fretboard-decoded-1-vertical.mp4 --codec=h264 --crf=16 --audio-codec=aac --audio-bitrate=320k  # Reel 49, Fretboard decoded #1 (editorial dark, real 3D neck from src/vertical/fretboard.tsx); guitar notes once: python3 -I scripts/make-guitar-notes.py "<FreePats EGuitarFSBS-clean bridge small SFZ+WAV folder>" public/guitar; then music and voice as above with src/vertical/neck1, CoverNeck1
npx remotion render ReelNeck2 out/fretkey-reel-50-fretboard-decoded-2-vertical.mp4 --codec=h264 --crf=16 --audio-codec=aac --audio-bitrate=320k  # Reel 50, Fretboard decoded #2 (remember the notes); music and voice as above with src/vertical/neck2, CoverNeck2
npx remotion render ReelNeck3 out/fretkey-reel-51-fretboard-decoded-3-vertical.mp4 --codec=h264 --crf=16 --audio-codec=aac --audio-bitrate=320k  # Reel 51, Fretboard decoded #3 (find a scale); music and voice as above with src/vertical/neck3, CoverNeck3
npx remotion render ReelNeck4 out/fretkey-reel-52-fretboard-decoded-4-vertical.mp4 --codec=h264 --crf=16 --audio-codec=aac --audio-bitrate=320k  # Reel 52, Fretboard decoded #4 (call and response; 60 fps); music and voice as above with src/vertical/neck4, CoverNeck4
npx remotion render ReelNeck5 out/fretkey-reel-53-fretboard-decoded-5-vertical.mp4 --codec=h264 --crf=16 --audio-codec=aac --audio-bitrate=320k  # Reel 53, Fretboard decoded #5 (bass vs guitar; 60 fps); bass notes once: python3 -I scripts/make-bass-notes.py "<FreePats FingerBassYR SFZ+WAV folder>" public/bass (CC0, a real Yamaha RBX); music ("inst": "bass") and voice as above with src/vertical/neck5, CoverNeck5
npx remotion render ReelEar1 out/fretkey-reel-54-your-ear-knows-1-vertical.mp4 --codec=h264 --crf=16 --audio-codec=aac --audio-bitrate=320k  # Reel 54, Your ear knows #1 (which chord comes next; 60 fps, keys3d.tsx; 36 s); music and voice as above with src/vertical/ear1, CoverEar1
npx remotion render ReelCanon out/fretkey-reel-55-pattern-13-vertical.mp4 --codec=h264 --crf=16 --audio-codec=aac --audio-bitrate=320k  # Reel 55, Pattern #13 (Pachelbel's Canon, the staircase; 60 fps, pop kit); music and voice as above with src/vertical/canon, CoverCanon
npx remotion render ReelNeck6 out/fretkey-reel-56-fretboard-decoded-6-vertical.mp4 --codec=h264 --crf=16 --audio-codec=aac --audio-bitrate=320k  # Reel 56, Fretboard decoded #6 (tune by the 5th fret; 60 fps); tuning pairs once: python3 -I scripts/make-tuning-pairs.py public/guitar public/vertical/neck6; music and voice as above with src/vertical/neck6, CoverNeck6
npx remotion render ReelStrings1 out/fretkey-reel-57-memory-trick-1-vertical.mp4 --codec=h264 --crf=16 --audio-codec=aac --audio-bitrate=320k  # Reel 57, Memory trick #1 (the guitar strings; 60 fps, notebook doodle, Caveat font); music and voice as above with src/vertical/strings1, CoverStrings1
npx remotion render ReelCapo1 out/fretkey-reel-58-fretboard-decoded-7-vertical.mp4 --codec=h264 --crf=16 --audio-codec=aac --audio-bitrate=320k  # Reel 58, Fretboard decoded #7 (the capo; 60 fps); music and voice as above with src/vertical/capo1, CoverCapo1
npx remotion render ReelMelt1 out/fretkey-reel-59-pattern-14-vertical.mp4 --codec=h264 --crf=16 --audio-codec=aac --audio-bitrate=320k  # Reel 59, Pattern #14 (melt one note, sus4 to major; 60 fps); music and voice as above with src/vertical/melt1, CoverMelt1; extra sfx (drip, slap, clamp): python3 -I scripts/make-extra-sfx.py public/sfx
npx remotion render ReelXmas1 out/fretkey-reel-60-pattern-15-vertical.mp4 --codec=h264 --crf=16 --audio-codec=aac --audio-bitrate=320k  # Reel 60, Pattern #15 (the Christmas-movie chord, C F Fm C; 60 fps); music and voice as above with src/vertical/xmas1, CoverXmas1; sfx jingle, crackle and ribbon also come from scripts/make-extra-sfx.py
npx remotion render ReelBell1 out/fretkey-reel-61-your-ear-knows-2-vertical.mp4 --codec=h264 --crf=16 --audio-codec=aac --audio-bitrate=320k  # Reel 61, Your ear knows #2 (one note is a chord: harmonics and bells; 60 fps); voice as above with src/vertical/bell1, CoverBell1; tones, stack, bell and bed: python3 -I scripts/make-overtones.py public/vertical/bell1
npx remotion render ReelJingle1 out/fretkey-reel-62-memory-trick-2-vertical.mp4 --codec=h264 --crf=16 --audio-codec=aac --audio-bitrate=320k  # Reel 62, Memory trick #2 (Jingle Bells as finger numbers; 60 fps); music and voice as above with src/vertical/jingle1, CoverJingle1
npx remotion render ReelEve1 out/fretkey-reel-63-christmas-in-notes-1-vertical.mp4 --codec=h264 --crf=16 --audio-codec=aac --audio-bitrate=320k  # Reel 63, Christmas in notes #1 (Silent Night, 1818, three chords; 60 fps); music and voice as above with src/vertical/eve1, CoverEve1
npx remotion render ReelSanta1 out/fretkey-reel-64-christmas-in-notes-2-vertical.mp4 --codec=h264 --crf=16 --audio-codec=aac --audio-bitrate=320k  # Reel 64, Christmas in notes #2 (Santa's route, Joy to the World is a scale; 60 fps); music and voice as above with src/vertical/santa1, CoverSanta1
npx remotion render ReelStairs1 out/fretkey-reel-65-christmas-in-notes-3-vertical.mp4 --codec=h264 --crf=16 --audio-codec=aac --audio-bitrate=320k  # Reel 65, Christmas in notes #3 (We Wish You a Merry Christmas is a sequence; 60 fps); music and voice as above with src/vertical/stairs1, CoverStairs1
npx remotion render ReelFilm1 out/fretkey-film-66-the-guitar-in-the-corner-vertical.mp4 --codec=h264 --crf=16 --audio-codec=aac --audio-bitrate=320k  # Film 66, The Guitar in the Corner (2:18 Christmas story promo; 60 fps, about 15 min to render); music and voice as above with src/vertical/film1, CoverFilm1
npx remotion render ReelNewYear1 out/fretkey-reel-67-new-year-midnight-song-vertical.mp4 --codec=h264 --crf=16 --audio-codec=aac --audio-bitrate=320k  # Reel 67, New Year special (Auld Lang Syne on the black keys; 60 fps); music and voice as above with src/vertical/newyear1, CoverNewYear1
npx remotion render ReelPieces1 out/fretkey-reel-68-fretboard-decoded-8-vertical.mp4 --codec=h264 --crf=16 --audio-codec=aac --audio-bitrate=320k  # Reel 68, Fretboard decoded #8 (the five pentatonic shapes as glass pieces; 60 fps); music and voice as above with src/vertical/pieces1, CoverPieces1
npx remotion render ReelPedal1 out/fretkey-reel-69-pattern-16-vertical.mp4 --codec=h264 --crf=16 --audio-codec=aac --audio-bitrate=320k  # Reel 69, Pattern #16 (one key never moves, a pedal point; 60 fps); music and voice as above with src/vertical/pedal1, CoverPedal1
npx remotion render ReelFeelings2Film out/fretkey-reel-46-name-the-feeling-2-remake-vertical.mp4 --codec=h264 --crf=16 --audio-codec=aac --audio-bitrate=320k  # Reel 46 remake, "Same key. Five lights." (director's method, 60 fps, RealKeys from keys3d.tsx); reuses reel 46's music and voice; then gain + limiter to -14 LUFS
npx remotion render ReelSadBirthdayFilm out/fretkey-reel-48-same-song-but-sad-2-remake-vertical.mp4 --codec=h264 --crf=16 --audio-codec=aac --audio-bitrate=320k  # Reel 48 remake, "The candle" (director's method, 60 fps); reuses reel 48's music and voice; then gain + limiter to -14 LUFS
# Beat sync (motion from the arrangement's notes: bouncing ball, sparks, beat rings): src/vertical/sync.tsx
npx remotion render ReelSync1 out/fretkey-sync-1-ode-to-joy-vertical.mp4 --codec=h264 --crf=16 --audio-codec=aac --audio-bitrate=320k  # Sync #1, Ode to Joy drop by drop (no voice); music: node scripts/make-arrangement-music.mjs src/vertical/sync1/arrangement.json public/vertical/sync1
npx remotion render ReelSync2 out/fretkey-reel-42-sync-2-six-layers-vertical.mp4 --codec=h264 --crf=16 --audio-codec=aac --audio-bitrate=320k  # Reel 42, Sync #2: six layers built one a bar (Twinkle Twinkle); music + hits-song.json: node scripts/make-arrangement-music.mjs src/vertical/sync2/arrangement.json public/vertical/sync2; then, if the measured loudness is off, add the difference as gain: ffmpeg -i in.mp4 -c:v copy -af "volume=<dB>dB,alimiter=limit=0.89:level=disabled" -c:a aac -b:a 320k out.mp4
npx remotion render ReelFourChords out/fretkey-reel-6-four-chords-vertical.mp4 --codec=h264 --crf=18   # moderate
```

Each lives in its own folder under `src/vertical/` with a `script.json`. Every line has an `id`, and the reel finds lines by id, so lines can be added or reordered without breaking the picture. Voice: `python3 scripts/make-reel-voice.py src/vertical/major-minor public/vertical/major-minor /folder/with/kokoro/files` (and the same for `four-chords`).

The two launch cuts use the same scenes. Each scene checks `useTall()` and has its own 9:16 layout, kept clear of the top and bottom of the frame where Instagram draws its buttons and caption.

## What is in here

- `src/LaunchVideo.tsx`: the eight scenes in order. Every cut falls on a bar line of the music (one bar = 72 frames).
- `src/scenes/`: one file per scene. Text, timings and colours are edited here.
- `src/theme.tsx`: the app's colours and fonts, the phone frame and the shared background.
- `public/shots/`: real screens captured from the app. Re-capture them when the app's look changes.
- `public/music.wav`: the soundtrack. It is original and generated by `node scripts/make-music.mjs`, so there is nothing to license.
- `public/fonts/`: Fraunces and Inter (SIL Open Font License), bundled so rendering needs no network.

## Facts stated in the video

Update these when they change (the promo states them too, in `src/promo/Showcase.tsx` and `src/promo/ComingSoon.tsx`): 236 lessons, 6 levels of theory, 4 playing tracks (`src/scenes/Numbers.tsx`), and "Level 1 is free" (`src/scenes/Cta.tsx`).
