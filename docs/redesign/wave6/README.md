# Wave 6 polish: grok-replica, the late-night study desk

Status: built and verified 1 December 2026. Base head `b92fe04`
("Polish the study desk: one easing curve, quieter type, and a night
scene for the empty state"). The wave 5 record is
`docs/redesign/wave5/README.md`.

Method: unslop only, by Damir Sokolovsky, CC BY 4.0,
https://github.com/heydamir/unslop. No other design skill was used.
Wave 5 is the base; this wave polishes on top of it and does not
redesign. The audit was written from the wave 5 after screenshots and
confirmed against the live renders before changing anything. Verdict:
light slop, polish mode. The wave 5 palette, typeface and layout stay;
the desk character is deepened, not replaced.

## Direction

- Product: A working Gemini chat console for late-night study, running
  on the user's own free key.
- Character: warm, unhurried, exact.
- World: A desk at 1am. Warm paper, lamplight, pencil notes, one amber
  lamp burning.
- Moments: The amber streaming caret at the end of a live reply, and
  the empty state as the desk itself, now with a night sky that
  answers the pointer and settles still, the composer as the lit
  surface.
- Signature: The single amber block caret, and the mono G mark in a
  hairline box, used once per screen in one size system.

## Scrolltide direction (Siva, 1 Dec 2026, on top of unslop)

The placements for this project, each in its one place:

- Shaders, drawn in code: the night sky over the desk now carries the
  shader idea as a slow ambient settle, not a loop. Six stars fade in
  once on load, staggered 0 to 250ms, and stop. On a fine pointer the
  whole sky drifts a few pixels toward it and eases back to rest when
  the pointer leaves. No timer runs behind it, nothing loops, and it
  is off on touch and on reduced motion. The scene stays a flat coded
  SVG.
- affectui.com discipline for the chat components: the streaming states
  were checked first. The typing dots stay muted grey and the caret
  stays the one amber live signal, both correct, so neither changed.
  The input row got two small fixes: the placeholder now asks like a
  desk instead of a chatbot, and the send button names its transition
  instead of the background shorthand. A focus background lift for the
  composer was tried and reverted, see below.
- The easing curve was checked against the easing references:
  `cubic-bezier(0.22, 1, 0.36, 1)` is easeOutQuint, the snappiest
  ease-out, the right feel for small parts settling in. No better
  curve showed itself, so exactly one curve stays, unchanged.
- The PinUI arch does not fit: it is light-page heroes only and grok
  is a dark night desk. Serif display plus script accent stays out:
  mono is the pinned brand and unslop forbids italic emphasis.
- No landing or footer surface exists in this app, so the dark
  cinematic footer treatment has nowhere to go. The composer footnote
  is one line of plain text, not a footer surface.

## Audit summary (confirmed against the wave 5 after screenshots)

- Surfaces and color: clean. No gradient, glow, blob or second hue.
  The one gradient is the functional composer fade, pinned by a test.
  Amber sits exactly twice in the chrome (send, caret) plus the lamp
  shade, pinned by tests.
- Type: clean. Weights 400 to 600, one size scale, no negative
  tracking, no italic. Nothing changed.
- Icons: clean. Every icon 16px at stroke 2, one G mark treatment.
  Nothing changed.
- Spacing: the empty state leaves a thin dead band between the desk
  scene and the composer at 1440x900, about 90px of bare page. The
  scene itself is small for its band: the window is 120px wide in a
  720px canvas, one star, a small moon. `.composer-send` transitions
  the `background` shorthand instead of naming `background-color`.
- Copy: the composer placeholder still reads "Ask anything", the
  generic line wave 5 took out of the headline. It fits any chat
  product.
- Components: the streaming states read, but quietly, and correctly.
  The input row does not answer focus with anything except a border
  step, and the disabled send reads as inactive only because the
  amber is gone.
- Layout: sidebar 280, column 768, sections and order unchanged. The
  first screen composes except for the thin dead band under the scene.
- Details: nested radii add up. The toast, modal and code blocks are
  quiet. Nothing changed except the send transition.
- Visuals: the night does not feel deep enough. One star, a small
  window, a small moon, and the desk objects cluster to the right
  with the left half of the desk line bare.
- Motion: one curve, kept. The scene is fully still: no drift, no
  shimmer, no settle.

## What changed, per pass

1. Spacing. `.empty-scene` margin-top 48px to 64px, on the 4px scale.
   The desk sits lower, closer to the composer, and the dead band
   under the scene shrinks. Nothing else moved.
2. Color. No changes. The warm ramp and the one lamp amber accent are
   exactly as wave 5 left them. The new lamplight pool in the scene
   is a flat `--surface-2` ellipse, a tone from the ramp, not a glow.
3. Icons. No changes. Every icon is still 16px at stroke 2.
4. Copy. The composer placeholder is now "What are you stuck on",
   plain words that only fit a study desk. "Ask anything" is gone.
5. Type. No changes. One face, IBM Plex Mono, weights 400 to 600,
   one size scale.
6. Layout. No structural change. Sections, order and proportions are
   the wave 5 ones.
7. Details. `.composer-send` now transitions `background-color`
   instead of the `background` shorthand, naming the property as
   unslop asks. A focus background lift for the composer
   (`background: var(--surface-2)` on `:focus-within`) was tried and
   reverted in this wave: it drops light muted text to 3.99:1, below
   the 4.5:1 bar, so focus stays the border step it already was. A
   test guards the revert.
8. Visuals. The desk scene is deeper, still flat SVG in the warm
   ramp, still one amber. The window grows from 120x88 to 160x104
   with a bigger moon (r 12, was 10). Six stars now cross the open
   sky instead of one, in muted and faint, in one `.sky` group. An
   open notebook with ruled lines fills the bare left half of the
   desk. A flat pool of lamplight sits under the lamp. The lamp shade
   is still the only amber in the scene, pinned by a test. The scene
   is still aria-hidden and the viewBox is unchanged at 720x160.
9. Motion. One easing curve still, `cubic-bezier(0.22, 1, 0.36, 1)`
   as `--ease`. Two additions, both on it. The stars fade in once on
   load, 600ms, staggered 0 to 250ms, and stop. The sky group drifts
   up to 4px toward a fine pointer with a 300ms settle, and eases
   back on pointer leave. No timer, no loop, off on touch and on
   reduced motion, where the stars are simply lit.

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

The palette is unchanged from wave 4, so the wave 4 and wave 5
measurements still hold. Dark: text on page 14.66:1, muted 6.55:1,
faint 4.89:1, text on surface 13.50:1, muted on surface 6.03:1, text
on user bubble 12.10:1, dark icon on amber 5.72:1, danger on page
5.23:1. Light: text on page 13.04:1, muted 4.98:1, faint 5.22:1,
text on surface 11.80:1, muted on surface 4.51:1, danger on page
5.64:1. Every live text pair passes AA at 4.5:1. The thinnest pair
is still light muted on surface at 4.51:1. The accent on the light
page measures 2.73:1, but the accent is never body text: it is a
block caret, a filled button ground and the lamp shade in the scene,
and the dark icon on it measures 5.72:1.

Measured again in this wave for the new surface-2 text pairs: dark
text on surface-2 12.10:1, dark muted on surface-2 5.41:1, light
text on surface-2 10.44:1. Light muted on surface-2 measures
3.99:1, below the bar, which is why the composer focus background
lift was reverted: no live text sits on surface-2 in light except
text at 10.44:1, in the user bubble and inline code, both fine.

## Motion timings

One curve, `cubic-bezier(0.22, 1, 0.36, 1)`, confirmed against the
easing references as easeOutQuint. Hover and press 120 to 150ms,
menus and toasts 160 to 220ms, entrances 200 to 250ms (newest
message 200ms, settings 250ms, drawer 250ms), star fade-in 600ms
once with 0 to 250ms stagger, sky settle 300ms, caret blink 1060ms
steps, typing dots 1.2s loop. Only transform and opacity animate,
never width, height, top, left or margins. Reduced-motion handling
is unchanged, plus the stars are lit with no fade-in: every
animation and transition shortens to 0.01ms and the caret and dots
stay visible.

## Tests

Baseline before the polish: `npm test` reports 147 tests, 34 suites,
147 pass, 0 fail. After: 156 tests, 39 suites, 156 pass, 0 fail.
Wave 6 adds `tests/wave6.test.js` with 9 tests in 5 suites (desk
placeholder copy, six stars in one sky group with one amber, the
pointer shimmer with its fine-pointer and reduced-motion guards and
no timer, the one-time star fade-in, the named send transition, the
reverted focus lift, the 64px scene gap). No older test was changed:
the wave 5 scene test still passes with the viewBox unchanged and
amber used exactly once in the scene.

## Screenshots

15 files under `docs/redesign/wave6/screenshots/`, local only, never
pushed. The 14 wave 5 routes retaken at the same widths, plus one
extra the wave 5 record asked for: the light empty state at 1440,
which wave 5 had never seen rendered. Empty, chat and streaming at
1440 and 390 dark, chat at 1440 and 390 light, empty and chat at 768
dark, settings at 1440 and 390 dark, typing at 1440 and 390 dark,
empty at 1440 light. Every shot reports `overflowX: false`. The
break-ui worst case (200-character title, 500-character unbroken
message, long token line at 390px) also reports `overflowX: false`;
the title truncates with an ellipsis by design. The streaming and
typing states are staged in the shot script by injecting the same
DOM the app creates while a reply streams or while the composer
holds text. The pointer shimmer and the star fade-in are not visible
in the still shots: the shimmer needs a live pointer, and the stars
are fully in by the time each shot is taken 2.5s after load. Both
are covered by the wave 6 tests instead.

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
- Template check: the empty state names the product's own world in
  its headline, its suggestions, its scene and now its composer
  placeholder. Swapping the name would not make it fit another
  product.

## What could not be verified

- The Impeccable live-URL scan is still blocked by the VM Chrome
  local-network check, as in waves 4 and 5. It was covered by the
  parsed checks above, the hand-measured contrast pairs and the
  screenshots.
- The easing curve was checked against the easing references in
  writing (easeOutQuint, the snappiest ease-out), not by dragging
  handles in the live animejs easing editor or cubic-bezier.com,
  which needs an interactive browser session this worker does not
  have. No better curve showed itself in the references, so the
  curve is unchanged.
- The pointer shimmer was judged from code and the tests, not from a
  live pointer session: it needs a real mouse over the scene in a
  browser. The headless shots cannot move a pointer. The transform
  it sets is a plain CSS translate on an SVG group with a 300ms
  transition on the one ease curve.
- The composer focus lift was verified only as a revert: the
  unfocused composer is what the shots show, and the focus state is
  the border step wave 5 shipped, pinned by a test.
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
- The light theme moon reads as a dark disc, since it uses the text
  token. A pale moon on light would need a second token for the
  scene, which is a bigger change than this polish. The dark desk is
  the product's home; the light scene is acceptable as it stands.
- A lamp-lit suggestion row was in the wave 5 audit as a bigger idea
  and stays a suggestion: the chips already read as desk notes, and
  a second lit row would put a second bright element on the screen.
