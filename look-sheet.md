# Look Sheet: grok-replica (wave 7, Signature Studio)

## Step 1. Know the product

- Who it is for: a student up late, stuck on one problem, with a free
  Gemini key and a question that will not wait until morning.
- What they feel right before: stuck, tired, a little alone with the
  work.
- What they want to feel after: unhurried and clear, like the problem
  finally gave way.
- Where it lives: a study desk at midnight, one lamp on, stars outside
  the window.
- What it feels like when it works well: lamplight on paper in a dark
  room, quiet, warm, exact.
- Compared to: a neon AI terminal, a bright classroom app, a generic
  chatbot. This looks like none of those.

## Step 2. Signature Idea

This product feels like a study desk at midnight with one lamp on, so
everything looks and moves like lamplight on paper in a dark room,
with stars outside the window.

## Step 3. Look Sheet

### Color

One warm family, one accent. Dark page #171512, surface #201D19,
surface 2 #2A261F, border #332E27, border strong #4A4234, text
#EDE6D6, muted #A39A8A, faint #8D8375. Light page #F3EDE2, surface
#EAE2D2, surface 2 #E0D5BE, text #2A251E, muted #6E6455, faint
#6B6151. Lamp amber #D97706 is the one accent, used in the chrome
only for the send button and the streaming caret, and in the scene
only for the lamp shade. Moon tokens: dark `--moon: #EDE6D6;
--moon-ring: #4A4234;`, light `--moon: #EAE2D2; --moon-ring:
#BFAE8E;`, so the moon is a pale disc with a hairline ring in both
themes. Danger red #EF5350 dark / #B42318 light is a
status colour only. No gradients except the functional composer fade.
No glow, no second hue.

### Type

One face: IBM Plex Mono only, weights 400 to 600. Scale: 12 meta, 13
small UI, 14 UI, 15 body, 16 wordmark and message headings, 18
section, 20 message h1, 24 mobile empty h1, 30 empty h1. No negative
tracking, no italic. Numbers that change use tabular figures.

### Shape

Stepped, no pills. Tag 6px, control 8px, code 10px, surface 12px,
panel 16px. Nested radii add up. One icon set, 16px at stroke 2.
Texture: flat paper tones only, no grain, no glass.

### Space

Airy and slow. Column 768px, sidebar 280px, spacing on the 4px
scale. The empty state sits close to the composer, with the desk
scene as its quiet end.

### Movement personality

Slow and floaty. Exactly one curve in the whole project:
cubic-bezier(0.16, 1, 0.3, 1), a long soft tail. Small feedback stays
quick (hover and press 120 to 150ms). Big moments take their time:
message entrance 320ms, drawer and modal 400ms, toast 280ms, sky
settle 900ms, stars fade in once over 900ms, staggered 0 to 400ms,
then stop. The empty state arrives in a short staged entrance:
mark, headline, support line, suggestions, scene, composer, each
rising a little and settling. The entrance plays only on the first
empty state of a session, via the session flag
`grok-replica-empty-played`; later visits open straight onto the
desk. Behind the empty state, a seeded lamplight flow (seed 7,
thin warm lines, low and quiet, never across the words) drifts
slowly and bends away from the pointer. Nothing loops except the live typing
dots and the streaming caret, which are live state, not decoration.
Reduced motion: everything still, stars already lit.

### The Signature Moment

The coded night-desk scene on the empty state: a wide window with a
big moon and six stars, a wall clock showing one in the morning, an
open notebook, a steaming mug, a stack of papers, a pencil, and one
amber lamp over a pool of lamplight. The sky drifts once toward the
pointer and settles. The scene is flat SVG in the warm ramp, no
gradient, no blur, no glow.

## Step 4. Check against the ledger

Read ~/workspace/design-ledger.md. This row already exists there with
these anchors; wave 7 keeps them. Against the other ten rows, this
project matches no other row on 2 or more of accent family, headline
font, corner style, movement personality and hero layout. Closest
neighbours: followthrough shares Slow and floaty only (different
accent red, Courier Prime, 4px corners, arch hero); leo shares an
amber accent only (different amber, Newsreader, Calm and precise,
lamplight rule hero); atlas shares a dark scenic hero only
(different khaki accent, Space Grotesk and Newsreader, Calm and
precise, pond hero). The row stays as written; nothing in it changes.

## Step 5. Landing page

There is no landing page surface in this app. The empty state is the
film opening: it shows the product's world, the desk at midnight,
with one headline that says what life is like with the product
("What are you studying tonight"), one line of support, three
suggestions in plain words, and the night-desk scene as the first
thing that moves. The About page (`about.html`, linked from
Settings) carries the same world further: the lamplight hero with
live seed, speed, line count, and tone controls, and a Three.js
lamp orb scroll story in three steps (ask, read, keep going),
turning only in step one and still in the two calm steps.

## Step 6. Product screens

One job: ask a question, read the answer. The chat screen stays
calm; the richness lives in the one signature piece, the empty-state
scene, and in the amber streaming caret at the end of a live reply.
Sections, order and features are unchanged from wave 6.

## Step 7. Movement

See Movement personality above. At most two big moments per page:
the staged empty-state entrance and the drifting sky. Move only
position and fade, never layout properties.

## Step 8. Words

Plain human words, no technical or AI words in the UI. Headlines
promise a feeling. The composer asks "What are you stuck on". The
empty state says "Pick one below, or ask it in your own words" and,
without a key, "Add your key in Settings. It takes a minute and it
costs nothing. Then ask away." No em-dashes anywhere.

## Step 9. Self-tests (scored after the build)

Cover, Swap, Squint, Five-second, Memory, Neighbor, Honesty. Scores
in docs/redesign/wave7/README.md. Anything below 8 out of 10 is
fixed before showing.

## Step 10. Handover

In docs/redesign/wave7/README.md and in the final report, under 120
words, in plain language.
