# Wave 5 redesign: grok-replica, the late-night study desk

Status: built and verified 1 December 2026. Base head `76173f9`
("Filled in the new commit number in the wave 3 and wave 4 design
notes"). The wave 4 record is `docs/redesign/wave4/README.md`.

Method: unslop only, by Damir Sokolovsky, CC BY 4.0,
https://github.com/heydamir/unslop. No other design skill was used.
The audit in `~/workspace/projects/design-skills-2026-11-29/
briefs-ui-wave5/grok-replica.md` was written from code reading only
(the first worker was stopped by an execution-risk check before it
could run anything). Siva gave explicit go-ahead at 20:58 IST on
1 Dec 2026 to proceed, and this run confirmed every audit finding
against live screenshots before changing anything. Verdict: light
slop, polish mode. The wave-4 palette, typeface and layout stay; the
desk character is deepened, not replaced.

## Direction

- Product: A working Gemini chat console for late-night study, running
  on the user's own free key.
- Character: warm, unhurried, exact.
- World: A desk at 1am. Warm paper, lamplight, pencil notes, one amber
  lamp burning.
- Moments: The amber streaming caret at the end of a live reply, and
  the empty state as the desk itself, with the composer as the lit
  surface.
- Signature: The single amber block caret, and the mono G mark in a
  hairline box, used once per screen in one size system.

## Scrolltide direction (Siva, 1 Dec 2026 ~21:02 IST, on top of unslop)

Siva shared an X post by @amananimates linking scrolltide.co and said
"Like this i want". The language applied here, with unslop still the
authority: a scenic ground taken from the product's world, built in
code; a muted natural palette, one per screen; website chrome kept
quiet and real. The night cabin template is the match: dark cinematic
with warm lit focal points, which is exactly the late-night study desk.
So the empty state, the one hero screen this app has, now carries a
coded night-desk scene: a window with the moon, the desk line, the
lamp, papers, a pencil and a mug, drawn as flat SVG shapes in the warm
ramp, no gradients, no glow, no blur. No paid image was generated.

Two parts of that language were deliberately not taken. First, the
large serif display type with an italic script accent does not fit
this product: the brief pins IBM Plex Mono as the one typeface, the
mono face is the brand, wave 5 forbids inventing a new look, and
unslop forbids italic for emphasis. The display headline stays mono
at 30px, and the editorial feel comes from the scene and the copy
instead. Second, no photographic hero: there is no image tool
connected, so the scene is built in code per the unslop visuals
guidance. A photographic version of the same scene is listed under
suggestions below, with a prompt, and nothing on the page depends on
it.

## Audit summary (confirmed against the before screenshots)

- Type: weights above the 600 cap (empty h1 650, wordmark-name 650,
  msg-mark 700); negative tracking on small text (msg-mark 11px,
  wordmark-name 17px, empty h1 30px); fourteen sizes from 11px to
  30px with half sizes doing most of the work.
- Icons: send at stroke 2.2 while every other icon uses 2; icon
  sizes 13, 14, 16 and 18px; the G mark in three treatments.
- Spacing: topbar 57px off the 4px scale; asymmetric sidebar-head and
  composer-box padding. The two wave-4 waivers stay waived: code-block
  margin 0 0 14px and typing gap 6px, both locked by tests.
- Copy: "Ask anything." fits any chat product and carries a trailing
  period; the suggestion chips read like textbook prompts; the sidebar
  empty line is wordy.
- Components: pill sprawl, radius 999 on the wordmark-tag, chips, send
  button, stop button and toast.
- Motion: three easing curves plus bare ease and ease-out keywords;
  msg-in replays on the whole history on every render.
- Surfaces and color: clean. No gradient, glow, blob or second hue.
  Nothing changed in the color pass.

## What changed, per pass

1. Spacing. Topbar min-height 57px to 56px. Sidebar-head padding
   12px 12px 8px 16px to 12px 16px. Composer-box padding 8px 12px 8px
   16px to 12px 16px. The two waived off-scale values are untouched.
2. Color. No changes. The warm ramp and the one lamp amber accent
   are exactly as wave 4 left them.
3. Icons. Send icon stroke 2.2 to 2. Every icon is now 16px: icon-btn
   18 to 16, sidebar-item-actions and msg-actions 14 to 16,
   code-block-head and composer-stop 13 to 16. The G mark is one
   treatment: msg-mark and empty-mark share the 8px hairline box, both
   at weight 600 with no tracking. The favicon is unchanged.
4. Copy. Empty headline is now "What are you studying tonight", no
   trailing period, true only of this product. The empty subheads lose
   their trailing periods. Suggestions now sound like a person at a
   desk: "Why does my recursion never stop", "Find the bug in my
   Python loop", "TCP vs UDP, in plain words". Sidebar empty line is
   now "No chats yet. New ones save here."
5. Type. Weights capped at 600: empty h1 650 to 600, wordmark-name 650
   to 600, msg-mark and empty-mark 700 to 600, new-chat-btn 550 to
   500. The 700 weight is no longer loaded from Google Fonts. All
   negative letter spacing is gone. Sizes now sit on one scale: 12,
   13, 14, 15, 16, 18, 20, 24, 30. Body text 15.5px to 15px, msg-body
   h1 21px to 20px, wordmark-name 17px to 16px, mobile empty h1 26px
   to 24px, half sizes 12.5, 13.5 and 14.5 to 12 and 14.
6. Layout. No structural change. Sections, order and proportions are
   the wave-4 ones.
7. Details. Radius by size, no pills: wordmark-tag 999 to 6px, chips,
   send, stop and toast 999 to 8px, typing dots 999 to 50% (a dot is a
   circle by geometry, not a pill). New scale: tag 6, control 8, code
   10, surface 12, panel 16, dots 50%. tokens.json carries the new
   scale.
8. Visuals. The empty state gains the coded night-desk scene described
   above, in `emptyStateNode` in `src/app.js`, styled by
   `.empty-scene` in `styles.css`. The lamp shade is lamp amber: the
   scene is the moment, and the lamp is what the amber means, so the
   amber there is the subject, not chrome. Chrome amber stays exactly
   twice, send and caret, pinned by a test. The scene is aria-hidden.
   No generated images, no gradients, no glow, no blur.
9. Motion. One easing curve for everything:
   `cubic-bezier(0.22, 1, 0.36, 1)` as `--ease`. The `--ease-out` and
   `--ease-drawer` tokens are gone, and every bare `ease` and
   `ease-out` keyword in a transition or animation is now
   `var(--ease)`. Press durations move from 100ms to 120ms, inside
   the 120 to 180ms token band. msg-in no longer runs on every
   message: only the newest message gets `.msg-enter`, so opening a
   chat no longer replays the fade and rise on the whole history. The
   typing dots loop and the caret blinks as before, both live state
   with accessible names.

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

The palette is unchanged from wave 4, so the wave-4 measurements
still hold. Dark: text on page 14.66:1, muted 6.55:1, faint 4.89:1,
text on surface 13.50:1, muted on surface 6.03:1, text on user bubble
12.10:1, dark icon on amber 5.72:1, danger on page 5.23:1. Light:
text on page 13.04:1, muted 4.98:1, faint 5.22:1, text on surface
11.80:1, muted on surface 4.51:1, danger on page 5.64:1. Every live
text pair passes AA at 4.5:1. The thinnest pair is still light muted
on surface at 4.51:1. The accent on the light page measures 2.73:1,
but the accent is never body text: it is a block caret, a filled
button ground and the lamp shade in the scene, and the dark icon on
it measures 5.72:1.

## Motion timings

One curve, `cubic-bezier(0.22, 1, 0.36, 1)`. Hover and press 120 to
150ms, menus and toasts 160 to 220ms, entrances 200 to 250ms (newest
message 200ms, settings 250ms, drawer 250ms), caret blink 1060ms
steps, typing dots 1.2s loop. Only transform and opacity animate,
never width, height, top, left or margins. Reduced-motion handling is
unchanged: every animation and transition shortens to 0.01ms and the
caret and dots stay visible.

## Tests

Baseline before the redesign: `npm test` reports 132 tests, 28
suites, 132 pass, 0 fail. After: 147 tests, 34 suites, 147 pass, 0
fail. Wave 5 adds `tests/wave5.test.js` with 15 tests in 6 suites
(one easing curve, type caps and scale, one icon size and stroke,
no pills, desk copy, the coded scene).

Three older tests pin values wave 5 deliberately changes, and each
was updated with a comment saying why, not weakened: the radius
scale in `tests/wave3.test.js` and `tests/wave4.test.js` (999 to the
6/8/10/12/16/50% scale), the easing tokens and backdrop string in
`tests/wave4.test.js` (drawer curve and bare ease-out to the one
`--ease` token), the font URL in `tests/wave4.test.js` (700 no longer
loaded), the three bare-`ease` transition strings in
`tests/wave3.test.js`, and the `.msg-body` rule string in
`tests/layout.test.js` (15.5px to 15px; the guard itself, the
min-width chain that keeps code blocks inside the column, is
untouched). Every updated assertion still checks the same property,
against the new value.

## Screenshots

28 files under `docs/redesign/wave5/screenshots/`, local only, never
pushed. Before shots are 14 files taken from the wave-4 head with
`scripts/wave5-shots.mjs before`: empty, chat and streaming at 1440
and 390 dark, chat at 1440 and 390 light, empty and chat at 768 dark,
settings at 1440 and 390 dark, typing at 1440 and 390 dark. After
shots are the same 14 routes retaken with `node
scripts/wave5-shots.mjs after`. Every shot reports `overflowX:
false`. The break-ui worst case (200-character title, 500-character
unbroken message, long token line at 390px) also reports
`overflowX: false`; the title truncates with an ellipsis by design.
The streaming and typing states are staged in the shot script by
injecting the same DOM the app creates while a reply streams or while
the composer holds text.

## Unslop checklist

- Direction written, every pass follows it.
- Every spacing value on the 4px scale (the two wave-4 waivers stay
  waived and locked by tests).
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
  properties.
- Template check: the empty state now names the product's own world
  in its headline, its suggestions and its scene. Swapping the name
  would not make it fit another product.

## What could not be verified

- The Impeccable live-URL scan is still blocked by the VM Chrome
  local-network check, as in wave 4. It was covered by the parsed
  checks above, the hand-measured contrast pairs and the screenshots.
- The scene was judged from the headless renders, not from a real
  browser session. It is flat SVG with no animation, so the render is
  a faithful check, but the lamp shade and the moon were not seen on a
  phone screen in hand.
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
- A lamp-lit suggestion row was in the audit as a bigger idea and
  stays a suggestion: the chips already read as desk notes, and a
  second lit row would put a second bright element on the screen.
- The light theme scene was checked in the renders only through the
  token values; a light empty-state shot was not in the shot list.
  The scene uses the same tokens as the rest of the page, so it
  adapts, but it has not been seen on a light render.

## Actuals

- New main head SHA: d56d211f0b75e48c9c10380fa01d881c3b14c044
- Tests: `npm test` reports 147 tests, 34 suites, 147 pass, 0 fail.
  Base was 132 tests and 28 suites; wave 5 adds 15 tests in 6 suites
  (`tests/wave5.test.js`).
- Screenshots: 28 files under `docs/redesign/wave5/screenshots/`
  (14 before, 14 after), local only, every shot `overflowX: false`.
- Secret scan before pushing: `~/workspace/push-helper/scan_secrets.py`
  with newline-delimited paths, 0 hits required. Push manifest uses
  NUL-delimited paths ending in NUL. Commit directly to main with a
  natural human-written message. No pull request. Screenshots stay
  local-only, never pushed.
