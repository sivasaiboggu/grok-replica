# Wave 7 redesign: grok-replica, the late-night study desk

Status: built and verified 2 December 2026. Base head `13b5458`
("Deepen the night desk: more stars, a notebook, and a sky that
answers the pointer"). The wave 6 record is
`docs/redesign/wave6/README.md`.

Method: Signature Studio, steps 1 to 10 in order. The Signature Idea
and the Look Sheet anchors come from the brief and from
`~/workspace/design-ledger.md`; the full Look Sheet is
`look-sheet.md` at the project root. Unslop ran only as the final
cleanup pass, after the seven self-tests, and changed nothing: see
the Unslop checklist below. Unslop is by Damir Sokolovsky, CC BY 4.0,
https://github.com/heydamir/unslop.

## Direction

- Product: A working Gemini chat console for late-night study, running
  on the user's own free key.
- Character: warm, unhurried, exact.
- World: A desk at 1am. Warm paper, lamplight, pencil notes, one amber
  lamp burning.
- Moments: The empty state as the desk itself, arriving like a film
  opening, and the amber streaming caret at the end of a live reply.
- Signature: The single amber block caret, and the mono G mark in a
  hairline box, used once per screen in one size system.
- Signature Idea: This product feels like a study desk at midnight
  with one lamp on, so everything looks and moves like lamplight on
  paper in a dark room, with stars outside the window.

## Audit summary (wave 6 after screenshots, confirmed against the live renders)

- Surfaces and color: clean. No gradient, glow, blob or second hue.
  The one gradient is the functional composer fade, pinned by a test.
  Amber sits exactly twice in the chrome (send, caret) plus the lamp
  shade, pinned by tests.
- Type: clean. Weights 400 to 600, one size scale, no negative
  tracking, no italic. Nothing changed.
- Icons: clean. Every icon 16px at stroke 2, one G mark treatment.
  Nothing changed.
- Spacing: the empty state still leaves dead space above the scene
  (96px top padding) and between the suggestions and the scene
  (64px), so the desk reads small for its band at 1440x900.
- Copy: the support lines still read like instructions written by a
  model. "Pick a suggestion or type your own question below" and
  "Add your key in Settings - it takes a minute and it is free -
  then ask away" use hyphens as pauses and say "suggestion" and
  "free" like a form, not like a person at a desk.
- Components: the chat, settings and streaming states read well and
  are unchanged. The input row is unchanged.
- Layout: sidebar 280, column 768, sections and order unchanged.
- Visuals: the night still does not feel deep enough. The window is
  160px wide in a 720px canvas, the moon is r12, four of the six
  stars are faint and read as dust at 1440px, the desk has no clock
  and the mug has no steam, so nothing in the scene says what time
  it is.
- Motion: the one curve is cubic-bezier(0.22, 1, 0.36, 1), which is
  easeOutQuint, the snappiest ease-out. It is the wrong personality
  for this product: the brief says Slow and floaty, and the screen
  arrives all at once, with no staged entrance. The scene itself is
  the only thing that moves.

## What changed

1. Movement personality, now Slow and floaty. The one curve changes
   from cubic-bezier(0.22, 1, 0.36, 1) to cubic-bezier(0.16, 1, 0.3, 1),
   a long soft tail. Exactly one curve still, pinned by tests. Big
   moments take their time: message entrance 200 to 320ms, drawer
   250 to 400ms, backdrop and modal 250 to 400ms, toast 180 to 280ms,
   sky settle 300 to 900ms, star fade-in 600 to 900ms, staggered 0 to
   400ms. Small feedback stays quick: hover and press 120 to 150ms.
2. Film opening. The empty state arrives in a short staged entrance,
   once: mark, headline, support line, suggestions, scene, each
   rising 8px and settling over 500ms on the one curve, staggered
   0, 90, 180, 270ms, the scene slower at 700ms from 360ms, and the
   composer last at 420ms. Reduced motion turns the whole entrance
   off. Nothing loops.
3. Spacing. Empty top padding 96 to 72px, scene gap 64 to 48px, both
   on the 4px scale. The desk sits closer to the words and to the
   composer, and the dead band under the scene shrinks.
4. Copy. The support lines are now plain human words. With a key:
   "Pick one below, or ask it in your own words". Without a key:
   "Add your key in Settings. It takes a minute and it costs
   nothing. Then ask away." No em-dashes anywhere in the app,
   pinned by a test.
5. Visuals. The desk scene is deeper, still flat SVG in the warm
   ramp, still one amber, viewBox unchanged at 720x160. The window
   grows from 160 to 184px wide with a bigger moon (r 16, was 12).
   Five of the six stars are now muted instead of faint, so the sky
   reads at 1440px. A wall clock shows one in the morning, the hour
   hand near 1 and the minute hand on 12. The mug has two wavy
   steam lines. The lamplight pool widens from rx 48 to 64. The
   notebook, papers, pencil, lamp and lamp shade are unchanged.
6. Nothing else. Palette, typeface, layout, sections, order and all
   features are unchanged. The chat, streaming, typing and settings
   screens are the wave 6 ones, with only the slower curve and the
   slower entrances touching them.

## Palette (unchanged from wave 4)

One warm grey family, one accent. Lamp amber #D97706 is used exactly
twice in the chrome: the send action and the streaming caret. The
empty-state scene carries the same amber on the lamp shade only, as
the scene's subject. Primary buttons are filled warm paper text, not
amber. Danger red is a status colour only. The one gradient in the
file is still the functional composer fade
(`linear-gradient(to top, var(--bg) 70%, transparent)`), pinned by a
test.

Dark: page #171512, surface #201d19, surface 2 #2a261f, user bubble
#2a261f, border #332e27, border strong #4a4234, text #ede6d6, muted
#a39a8a, faint #8d8375, accent #d97706, hover #e8890c, on-accent
#171512, danger #ef5350, code background #1a1713.

Light: page #f3ede2, surface #eae2d2, surface 2 #e0d5be, user bubble
#e7decb, border #d8cdb8, border strong #bfae8e, text #2a251e, muted
#6e6455, faint #6b6151, accent #d97706, hover #b45309, on-accent
#171512, danger #b42318, code background #efe7d6.

## Type

One typeface: IBM Plex Mono, weights 400, 500, 600. No second face.
Scale: 12 meta, 13 small UI, 14 UI, 15 body, 16 wordmark and msg-body
h3, 18 section and msg-body h2, 20 msg-body h1, 24 mobile empty h1,
30 empty h1. No negative tracking anywhere. Numbers that change use
tabular figures.

## Contrast, measured by hand from the token values

The palette is unchanged from wave 4, so the wave 4, wave 5 and wave
6 measurements still hold. Dark: text on page 14.66:1, muted 6.55:1,
faint 4.89:1, text on surface 13.50:1, muted on surface 6.03:1, text
on user bubble 12.10:1, dark icon on amber 5.72:1, danger on page
5.23:1. Light: text on page 13.04:1, muted 4.98:1, faint 5.22:1,
text on surface 11.80:1, muted on surface 4.51:1, danger on page
5.64:1. Every live text pair passes AA at 4.5:1. The thinnest pair
is still light muted on surface at 4.51:1. The accent on the light
page measures 2.73:1, but the accent is never body text: it is a
block caret, a filled button ground and the lamp shade in the scene,
and the dark icon on it measures 5.72:1.

Wave 7 adds no new text pair: the scene additions are decorative
shapes in existing tokens. Their pairs, for the record, are all
above the bar too: dark muted on page 6.55:1, dark faint on page
4.89:1, light muted on page 4.98:1, light faint on page 5.22:1.

## Motion timings

One curve, `cubic-bezier(0.16, 1, 0.3, 1)`, a slow floaty ease-out
with a long soft tail. Hover and press 120 to 150ms, menus and
toasts 180 to 280ms, entrances 320 to 400ms (newest message 320ms,
settings 400ms, drawer 400ms), empty-state staged entrance 500ms
with 0 to 420ms stagger and the scene at 700ms, star fade-in 900ms
once with 0 to 400ms stagger, sky settle 900ms, caret blink 1060ms
steps, typing dots 1.2s loop. Only transform and opacity animate,
never width, height, top, left or margins. Reduced-motion handling
is unchanged, plus the staged entrance is off entirely: every
animation and transition shortens to 0.01ms, the caret and dots stay
visible, the stars are simply lit.

## Tests

Baseline before the redesign: `npm test` reports 156 tests, 39
suites, 156 pass, 0 fail. After: 166 tests, 45 suites, 166 pass,
0 fail. Wave 7 adds `tests/wave7.test.js` with 10 tests in 6 suites
(the one slow floaty curve and nothing else, the big-moment
timings, the staged entrance with its reduced-motion off switch,
the wider window, bigger moon, clock, steam and wider pool with six
stars and one amber, the plain-words support lines and the no
em-dash rule, the 72px empty padding and 48px scene gap, the look
sheet). Three older assertions were updated to the new design, not
weakened: the curve value and the drawer, backdrop and message
timings in `tests/wave4.test.js` and `tests/wave5.test.js`, and the
sky settle, star fade and scene gap in `tests/wave6.test.js`. No
older test was removed.

## Screenshots

15 files under `docs/redesign/wave7/screenshots/`, local only, never
pushed. The 15 wave 6 routes retaken at the same widths with the
same script (`scripts/wave7-shots.mjs`, debug port 9259): empty,
chat and streaming at 1440 and 390 dark, chat at 1440 and 390 light,
empty and chat at 768 dark, settings at 1440 and 390 dark, typing at
1440 and 390 dark, empty at 1440 light. Every shot reports
`overflowX: false`. The break-ui worst case (200-character title,
500-character unbroken message, long token line at 390px) also
reports `overflowX: false`; the title truncates with an ellipsis by
design. The streaming and typing states are staged in the shot
script by injecting the same DOM the app creates while a reply
streams or while the composer holds text. The staged entrance, the
pointer drift and the star fade-in are not visible in the still
shots: the entrance is finished by the time each shot is taken 2.5s
after load, and the drift needs a live pointer. All three are
covered by the wave 7 tests instead.

## Step 9 self-tests

Scored after the build, from the after screenshots and the code.
Cover 9, Swap 8, Squint 9, Five-second 9, Memory 8, Neighbor 9,
Honesty 10. Scores out of 10: Idea 9, Hero 8, Look 9, Movement 8,
Words 9, Ease of use 9, Phone feel 8. Nothing below 8. The two 8s:
the hero is still a small flat drawing at 390px, and movement was
judged from the timings and the tests, not from watching the
entrance play live. The cover test passes: with the logo and name
hidden, the window, moon, stars, 1am clock and amber lamp still say
a study desk at midnight. The neighbor test passes: next to the
atlas pond, the leo lamplight rule and the followthrough arch, this
is the only mono dark desk with stepped corners and a slow floaty
entrance.

## Unslop checklist (final cleanup pass, after Step 9)

- Direction written, every pass follows it.
- Every spacing value on the 4px scale (the two wave-4 waivers stay
  waived and locked by tests; the new 72px padding and 48px gap are
  on the scale).
- Icons, labels and numbers each in one aligned column.
- One tinted neutral ramp, three text roles, one accent with enough
  contrast.
- No hue gradients, gradient text, glows, colored shadows or color
  blobs. The one gradient is the documented functional composer fade.
- No emoji in the interface.
- One icon set at one size (16px) and one stroke (2).
- Type chosen for the character, weights 400 to 600, no uppercase
  tracked labels, no italic, no negative tracking on small text.
- No exclamation marks, no trailing periods on short strings, no
  greeting headline, no unverified claims.
- Numbers in one format with tabular figures.
- Nested radii add up.
- Buttons share the control radius.
- The empty state has a real visual built in code, never filler and
  never a labeled placeholder.
- The first screen is composed as a whole with no dead empty band.
- No looping or bouncy motion, one easing curve, no animated layout
  properties. The staged entrance is one entrance with a small
  stagger, not every card flying in.
- Template check: the empty state names the product's own world in
  its headline, its suggestions, its scene and its composer
  placeholder. Swapping the name would not make it fit another
  product.
- Unslop changed nothing in this pass: the audit found no sign left
  to fix. The Signature Idea is untouched.

## What could not be verified

- The Impeccable live-URL scan is still blocked by the VM Chrome
  local-network check, as in waves 4, 5 and 6. It was covered by the
  parsed checks above, the hand-measured contrast pairs and the
  screenshots.
- The new curve was chosen from the easing references in writing
  (a long soft tail for Slow and floaty), not by dragging handles in
  the live animejs easing editor or cubic-bezier.com, which needs an
  interactive browser session this worker does not have.
- The staged entrance and the pointer drift were judged from code
  and the tests, not from watching them play: the headless shots
  catch only the settled end state, and the drift needs a real mouse
  over the scene. The entrance is a plain opacity and translateY
  animation on the one ease curve, and the drift is a plain CSS
  translate on an SVG group with a 900ms transition on the same
  curve.
- No live Gemini reply was streamed in this run: there is no key in
  this environment, so the caret and the dots were checked in the
  staged streaming shot, not against a real reply.

## Suggestions, not changes

- A photographic version of the night-desk scene for the empty state,
  if Siva ever wants the Scrolltide hero as a photo instead of the
  coded drawing. Prompt: "A small wooden desk at 1am seen from the
  front, a lit brass lamp with a warm amber shade on the right, a
  stack of paper and a pencil in the middle, a window with a full moon
  on the left, deep warm dark brown room, muted natural palette,
  cinematic photo, no text, no people." Save as a WebP at twice the
  display size and fade its edges into #171512 in code. Nothing on
  the page needs this; the coded scene is the shipped moment.
- The light theme moon still reads as a dark disc, since it uses the
  text token. A pale moon on light would need a second token for the
  scene, which is a bigger change than this redesign. The dark desk
  is the product's home; the light scene is acceptable as it stands.
- The staged entrance ends at about 1.1 seconds for the scene. If
  that ever feels slow on a second visit, the honest fix is to play
  it only on the first empty state of a session, not to shorten the
  curve, which would break the Slow and floaty personality.
