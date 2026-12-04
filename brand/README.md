# Fretkey logo

One mark, used everywhere: an **F** whose stem is a strip of piano keys (five white keys, three black, in the grouping of C to G) and whose arms are guitar strings, with a gold note on the string.

| File | Use |
|---|---|
| `instagram-profile-1080.png` | Instagram and other profile pictures. Square, full bleed; the mark sits inside the circle crop. |
| `logo-icon-1024.png`, `logo-icon.svg` | App icon with rounded corners, on the dark background. |
| `logo-mark-on-dark.svg`, `logo-mark-on-light.svg` | The mark alone, no background. |
| `logo-horizontal-on-dark.png`, `logo-horizontal-on-light.png` | Mark and name side by side, transparent background. |
| `launch-cover-reel-1080x1920.png` | Cover for the launch reel. The content sits inside the 3:4 crop Instagram shows on the profile grid. |
| `launch-cover-feed-1080x1350.png` | The same cover as a 4:5 feed post. |
| `promo-cover-reel-1080x1920.png`, `promo-cover-feed-1080x1350.png` | Covers for the longer promo: its opening line and "Coming soon". |
| `story-1-why-fretkey.png`, `story-2-how-a-lesson-works.png`, `story-3-your-journey.png` | Story posters (1080 × 1920): what is different, how a lesson works, and what each level gives you. From `launch-video/src/reels/Posters.tsx`. |

Colours: background `#17140f`, cream `#f3efe6`, gold `#eeb443`. The name is set in Fraunces 600.

The website uses the same mark: `src/app/icon.svg` (favicon), `src/app/apple-icon.png`, `public/icon-192.png`, `public/icon-512.png`, the header (`src/components/ui/logo.tsx`) and the link preview (`src/app/opengraph-image.tsx`).

To change the mark, edit the shapes in `render.mjs` and run `node brand/render.mjs` from the repo root: it rebuilds every PNG and SVG, including the favicon. The header (`src/components/ui/logo.tsx`) and the link preview (`src/app/opengraph-image.tsx`) draw the same shapes by hand and must be updated to match.

The two launch covers are stills from the video project: `cd launch-video && npx remotion still CoverReel ../brand/launch-cover-reel-1080x1920.png` (and `CoverFeed`). Edit them in `launch-video/src/scenes/Cover.tsx`. The promo covers are `PromoCoverReel` and `PromoCoverFeed`, from `launch-video/src/promo/PromoCover.tsx`.

## Reel covers (9:16, 1080 × 1920)

Covers for the vertical lesson reels. Content stays inside the 3:4 profile-grid crop. Source: `launch-video/src/vertical/Covers.tsx` (reels 4–7) and `launch-video/src/vertical/harmony/` (reels 8 and 8b).

- `reel-4-cover-twelve-notes.png`: Beginner, "All twelve notes"
- `reel-5-cover-major-minor.png`: Easy, "Major and minor"
- `reel-6-cover-four-chords.png`: Moderate, "The four chords"
- `reel-7-cover-ear-test.png`: Challenge, "Ear test"
- `reel-8-cover-harmony.png`: "This is what harmony looks like", neon
- `reel-8b-cover-harmony-plates.png`: the same reel as printed plates
- `reel-9-cover-home-chord.png`: Easy, "Why the last chord feels like home"
- `reel-10-cover-bittersweet.png`: Easy, "The bittersweet chord"
- `reel-11-cover-power-chord.png`: Guitar, "Why rock sounds heavy"
- `reel-12-cover-barre.png`: Guitar, "One shape, twelve chords"
- `reel-13-cover-pentatonic.png`: Guitar, "The minor pentatonic box"
- `reel-14-cover-sus.png`: Guitar, "Why sus chords sound unfinished"
- `reel-15-cover-chord-quiz.png`: Comment quiz, "Happy or sad?"
- `reel-16-cover-frets.png`: Night-palette plates, "Why frets get closer together"
- `reel-17-cover-promo.png`: Teal and tangerine promo, "Music theory can… make a song cry."
- `reel-18-cover-major-scale.png`: Lesson, "The major scale" (Easy)
- `reel-19-cover-minor-scale.png`: Lesson, "The minor scale" (Medium)
- `reel-20-cover-birthday.png`: Neon, "Happy Birthday… with a solo" (Medium, improvise)
- `reel-21-cover-black-keys.png`: Pop style, "Pattern #1: Only the black keys" (Easy)
- `reel-22-cover-minor-shape.png`: Pop style, "One shape #2: every minor chord" (Easy)
- `reel-23-cover-instant-jazz.png`: Pop style, "Pattern #2: Instant jazz" (Easy)
- `reel-24-cover-find-c.png`: Notebook style, "Find it fast #1: Find C in 1 second" (Easy)
- `reel-25-cover-victory.png`: Pop style, "Pattern #3: The victory ending" (Easy)
