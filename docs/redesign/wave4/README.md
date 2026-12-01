# Wave 4 redesign: grok-replica, the late-night study desk

Status: built and verified 1 December 2026, pushed the same day as
`76a802113a95fcbb8b9609f6e0f333c5a6078b9c`. Base head `deb69e3b` on
GitHub. This push carries the wave 3 work (local only until now) plus
the wave 4 work. The wave 3 record is `docs/redesign/wave3/README.md`;
its "New main head SHA" line was filled with the new head after this
push landed, in a second small push.

## The plan

Grok-replica is a study-clone chat console, a place to think out loud late
at night. Wave 3 was a small polish on the wave 2 dark minimal console
(blinking caret, three dots instead of a Thinking line, tidied radii and
quotes). Siva looked at the wave 3 preview and said the UIs do not suit
the projects, there is too much technical and AI content, there are no
animations, and nothing is neat and perfect. Wave 4 is a strict redesign
from scratch: a late-night study desk. Dark but warm, amber light,
messages that read clearly, nothing cold or blue.

The chat is the whole room: messages set large and readable, the composer
low and quiet, history kept in a slim drawer. No cold blues, no glow
effects, no glass.

References (design-playbook: 2 to 3 sites, design from those, never from
tool defaults): chatgpt.com, a chat console that stays out of the way of
the conversation; claude.ai, warm readable chat typography; linear.app,
clean console hierarchy without decoration. Borrowed: the centered column
and quiet chrome, the warm readable type, the 1px rules and restrained
motion.

## Palette (exact colors)

One warm grey family, one accent. No second hue anywhere except danger
red, which is a status color and never an action color.

Dark (default):
- Page `--bg`: #171512
- Surface `--surface`: #201d19
- Surface 2 `--surface-2`: #2a261f
- User bubble `--user-bubble`: #2a261f
- Border `--border`: #332e27
- Border strong `--border-strong`: #4a4234
- Text `--text`: #ede6d6
- Muted `--muted`: #a39a8a
- Faint `--faint`: #8d8375
- Accent `--accent`: #d97706, hover #e8890c, on-accent #171512
- Danger `--danger`: #ef5350
- Code background `--code-bg`: #1a1713

Light (warm paper):
- Page #f3ede2, surface #eae2d2, surface 2 #e0d5be, user bubble #e7decb
- Border #d8cdb8, border strong #bfae8e
- Text #2a251e, muted #6e6455, faint #6b6151
- Accent #d97706, hover #b45309, on-accent #171512
- Danger #b42318, code background #efe7d6

Lamp amber is used exactly twice: the send action and the streaming
caret. Primary buttons are filled warm paper text, not amber. No
purple-blue gradients, no violet or indigo anywhere, no generic AI-slop
colors on any screen, including buttons, avatars and empty states. The
only gradient in the file is the functional composer fade
(`linear-gradient(to top, var(--bg) 70%, transparent)`), which keeps the
last line readable above the composer. That is the one documented
functional gradient, pinned by a test.

### Theme-factory check (new skill, section 17)

Theme-factory was run against the pinned palette. Its closest preset is
Golden Hour (rich warm autumnal: mustard #f4a900, terracotta #c1666b,
warm beige #d4b896, chocolate #4a403a, FreeSans headers and body). The
check kept the pinned palette unchanged, for three recorded reasons.
First, Golden Hour is a light-first preset; this design is dark-first
with a warm light variant, so its beige ground does not map. Second, its
mustard #f4a900 is brighter and yellower than lamp amber #d97706; the
deeper amber reads as lamplight on the dark ground and gives 5.72:1 for
the dark icon on the amber send button, while mustard would read as a
highlighter. Third, its terracotta is a second accent, which the brief
and the Uizze count both forbid, and its FreeSans pairing has less
character than the mono face the brief pins. The custom theme generated
in theme-factory format is: Late-Night Study Desk, palette as listed
above, IBM Plex Mono for headers and body. No hex value changed as a
result of this check.

## Type

One typeface: IBM Plex Mono, weights 400, 500, 600, 700, for messages and
interface text alike. A monospace study console is a deliberate choice:
it reads like notes taken by hand at a desk. No second display font. The
wave 3 Inter and JetBrains Mono faces are gone from the page and the
stylesheet. System mono fallbacks offline.

Type scale (semantic names, carried over from wave 3, face changed):
- Display (empty state h1): 30px, weight 650, tracking -0.03em,
  line-height 1.2 (26px on mobile)
- Section (modal h2, message h2): 18px, weight 600, tracking -0.02em
- Body (messages, composer): 15.5px, line-height 1.65 for assistant
  text, 1.55 for user bubbles
- UI (buttons, sidebar items): 14px, weight 550 for primary actions
- Caption (hints, usage, key state): 12 to 13px, muted or faint
- Code: 13px mono, line-height 1.55; inline code 0.86em

Measure: assistant text caps at the 768px column, about 70 characters
at 15.5px. Headings use `text-wrap: balance`. Numbers that change
(token usage) use `font-variant-numeric: tabular-nums`. No clipped text
at any width.

## Layout language

- App shell: flex row, sidebar 280px fixed, main column flexes. Height
  100dvh, internal scroll only, `overflow-x: clip` on html and body.
- One centered column, 768px max, 24px gutters (16px on mobile). Every
  screen aligns to the same left and right edges.
- Sidebar is a quiet index: wordmark, New chat, search, Recent list,
  footer with Settings, theme, key state. No section icons, no badges.
- Topbar: 57px, hairline bottom rule, open chat title left (plain
  words), Share right. The model name no longer appears here.
- Composer: 16px radius box, 1px strong border, textarea on top, row
  below with hint left and round send button right. Send is the only
  amber control on the screen.
- Radius scale: pill 999, panel 16, surface 12, code 10, control 8.
  Concentric radii on nested elements: outer radius equals inner radius
  plus padding.
- Spacing: 8px inside groups, 16px or more between groups, 28px between
  messages, 24px top padding on the chat column.
- Mobile at 768px and below: sidebar becomes a drawer with scrim, menu
  button appears, composer hint and the `Ctrl K` hint hide, user bubbles
  widen to 92 percent. At 390px the composer sits inside 12px layout
  margins with the home-indicator safe-area inset, and never crowds the
  edge.

## Motion and animation, per screen

Rule: motion answers an action or a state change. Nothing moves on load
except the one thing that needs to: the streaming caret. No staggered
entrances, no scroll reveals, no hover lifts, no shimmer. All animations
use `transform` and `opacity` only, never `transition: all`, never width,
height, top or left. Every animation has a `prefers-reduced-motion:
reduce` fallback: a blanket rule shortens every animation and transition
to 0.01ms, and the caret and dots are forced visible so nothing stays
hidden.

Motion-design (LottieFiles, new skill, section 17) was applied to the
whole set. Personality: Corporate, clean and professional, 200 to 400ms,
cubic-bezier(0.2, 0, 0, 1), 0 to 3 percent overshoot, which is the
default for UI in that skill. Brand motion identity for this console:
signature easing `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)` for 80
percent of animations, duration palette quick 100ms (press), standard
150 to 200ms (hovers, fades, message entry), slow 250ms (drawer,
settings), one entrance pattern (fade plus a 4px rise). Choreography:
the streaming sequence leads with the reply text, the caret follows as
the secondary layer, and the typing dots are the loading state that
resolves into text; during streaming only the caret and the dots move,
which keeps to the skill's 1/3 rule for elements in motion. The dots use
a 0.2s micro-cascade with a 0.4s total budget, under the skill's 500ms
stagger budget. The caret flips with steps, not an eased fade, because a
caret must flip; it has no spatial movement, so the skill's "never
linear for spatial movement" rule does not apply to it. No ambient layer
was added on purpose: a working console gets no decorative motion, and
the playbook bans it.

One refinement came out of the motion-design check: the settings dialog
entered at 180ms, below the skill's 200 to 400ms Corporate band for a
dialog and below Emil's 200 to 500ms modal band. The backdrop fade and
the panel rise are now both 250ms ease-out. The wave 4 test that pinned
180ms was updated to pin 250ms. Everything else already sat inside its
band, so nothing else changed.

| Screen | Animation | Timing |
|---|---|---|
| Chat, empty, settings, all widths | New message arrives: fade and rise 4px, once | 200ms ease-out |
| Chat, streaming | Block caret blinks at the text end while tokens arrive, amber, removed when done | 1060ms step blink (530ms on, 530ms off) |
| Chat, typing | Three dots cycle, 1.2s loop, stops the moment text arrives | opacity only, 0.2s cascade |
| Chat, empty, settings | Send button press: scale 0.97 | 100ms ease-out |
| All screens | Hover on icon buttons, chips, sidebar items: background color only, gated behind hover capability so taps never stick | 150ms ease |
| All screens | Focus: 2px outline, offset 2px, appears instantly | 0ms |
| Settings | Backdrop fades, panel fades and rises 4px | 250ms ease-out (was 180ms, see above) |
| Toast | Rise 8px and fade | 180ms ease |
| Sidebar drawer (768px and below) | Slide from left on the drawer curve, scrim fades | 250ms drawer curve, scrim 200ms ease |
| Stop button appears | Fade in place, no layout shift | 150ms ease |
| Code copy feedback | Label swaps to Copied, back after 1.5s, plus a 150ms color step | text plus color step |
| Composer | Send button steps to amber hover when enabled | 150ms ease |

Keyboard-initiated actions never animate: Ctrl K new chat, Esc close,
Enter send.

## Copy changes (plain human words)

Every visible string was rewritten in plain human words. Technical and
AI content is gone from user-facing screens: no "AI-powered", no
"cutting-edge", no "leverage", no model names outside Settings, no test
counts, no technical labels.

- Topbar: the model name ("Gemini 3.8 Flash") is gone. The topbar now
  shows the open chat title, or "New chat". The model name lives in
  Settings only, in plain words.
- Empty state: "Replies come from Google Gemini with your own free key"
  is gone from both branches. With a key: "Pick a suggestion or type
  your own question below." Without a key: "Add your key in Settings,
  it takes a minute and it is free, then ask away."
- Composer hint: "Enter to send, Shift+Enter for a new line" is now
  "Enter sends, Shift+Enter adds a line". No middle-dot meta string.
- Composer foot: "Replies come from Google Gemini with your own free
  key" is gone. It now reads "Study clone for learning, not affiliated
  with xAI. Your key stays in this browser."
- Key-needed box: "Paste your free Gemini key in Settings" is now
  "Paste your free key in Settings".
- Key state in the sidebar: "Key saved, Gemini 3.8 Flash" is now "Key
  saved".
- Truncation toast: "Older turns were left out of this reply so it
  stays within the model's context." is now "Older turns were left out
  of this reply."
- Thinking: the static "Thinking" text is gone. Three dots show, with
  the accessible name "Thinking", and stop the moment reply text
  arrives.
- Settings About: "the dark, minimal look" is now "the warm, minimal
  look". Settings still names the model plainly ("Gemini 3.8 Flash, the
  current Flash model") and still says where the key goes and that it
  stays in the browser. That is the one place a model name belongs.
- README: "pure black canvas" is now the late-night study desk
  description. The honest note stays: the app is not Grok and not xAI.

## New skills used, per screen (section 17 and the 49)

The library grew during wave 4: `~/.agents/skills/` now holds 124
entries, not 67. An earlier scout installed 49 animation and motion
skills on 1 Dec between 11:50 and 12:05 IST, and the final round added 8
more, all recorded in `skills-rules.md` section 17. The 8 new ones are
theme-factory, six framer-motion-* skills, and motion-design. This is
what was used where, and what was not, with reasons.

Used on every screen:
- theme-factory: palette and font pairings checked against Golden Hour,
  custom theme "Late-Night Study Desk" generated, no hex changed. See
  the palette section.
- motion-design: timing, easing and choreography for the whole motion
  set. Corporate archetype, duration palette, signature easing,
  entrance pattern, 1/3 rules, and the 250ms settings refinement.
- review-animations and improve-animations (Emil suite, new as
  top-level installs): the motion audit. Every animation was checked
  against Emil's decision framework (frequency, purpose, easing, speed)
  and the review format. No animation failed it.
- animation-performance, 60fps-animation, optimize-web-animations:
  compositor check. Only `transform` and `opacity` animate, no
  `transition: all`, no width, height, top or left. The drawer, the
  caret and the dots all pass.
- accessible-animation: reduced-motion handling. The blanket 0.01ms
  rule plus forced-visible caret and dots, and the toast's polite live
  region.
- better-motion (jakubkrehel original, new as a top-level install):
  motion decisions with exact values for duration, easing, scale and
  distance. The 4px message rise, the 0.97 press scale and the 250ms
  drawer all come from its recipes.
- wcag-audit-patterns: contrast and focus audit. Every live text pair
  measured by hand (table below), focus-visible on every interactive
  element, 44px minimum targets on touch.
- gsap-timeline: sequencing principles applied to the CSS sequences.
  Shared defaults through the `--ease-out` token, backdrop and panel
  starting together (the skill's "<" position), no delay chaining. The
  GSAP library itself was not adopted: this is a vanilla JS project
  with no runtime animation dependency, and CSS keyframes deliver the
  same motion at 60fps with zero bundle cost.
- gsap-core: transferable rules only. Its autoAlpha rule (never leave
  an invisible element blocking clicks) is met by `display: none` plus
  `.open`, and by the `[hidden]` override on the stop button. No tween
  or runtime control in this console needs the library.
- page-transition-animation: its rules applied to the view changes
  (sidebar open and close, settings open and close): entrances ease-out,
  durations in the 0.2 to 0.4s band. There are no route transitions in a
  single-page console, so no router work was needed.
- better-interface and interface-review: the whole-screen review, in
  order (accessibility, layout, writing, typography, colors, UI). See
  the review below.

Used on the phone screens (390px, 768px):
- mobile-native (Emil): every hover style gated behind
  `@media (hover: hover) and (pointer: fine)` so taps never stick,
  tap highlight killed, `touch-action: manipulation` so taps answer at
  once, inputs at 16px on coarse pointers so iOS never zooms, notch and
  home-indicator safe areas on the topbar and composer, overscroll
  contained so inner scroll never chains to the page.
- micro-interaction: press feedback (scale 0.97 at 100ms) and the copy
  button state change, which is a state, not decoration. Durations sit
  in its 100 to 250ms band.

Not applied, with reasons:
- framer-motion-core, framer-motion-gestures, framer-motion-layout,
  framer-motion-react, framer-motion-scroll, framer-motion-variants:
  React only. Grok-replica is vanilla JS with no React, so none of the
  six applies. Recorded here so the exclusion is explicit.
- gsap-scrolltrigger: scroll-driven animation, pinning and scrub. The
  chat scrolls, but nothing animates on scroll, and the playbook bans
  scroll animation on content. No scroll scene exists to drive.
- gsap-react: React only, same reason as the framer-motion skills.
- gsap-performance: its subject is GSAP runtime performance. No GSAP
  runs here, so there is nothing to profile; the 60fps and
  animation-performance checks above cover the CSS motion instead.
- staggered-word-reveal: word-by-word headline reveals, 0.8s with a
  0.07s stagger per word. Not used. The playbook bans staggered
  entrances, the only headline ("Ask anything.") is a working surface
  that must be readable at once, and messages already arrive one at a
  time, which is the staggered arrival this product needs. Its taste
  rules (transform and opacity only, static text under reduced motion)
  are already honored by `msg-in`.
- lottie-animation, cinematic-gsap-lenis-motion-system, masked-reveal,
  progressive-blur, container-lines, dxe-ui-motion-polish, swiss-design,
  bencium-innovative-ux-designer, frontend-ui-engineering,
  interaction-design, visual-style-presets, animation-on-scroll,
  canvas-design, framed-grid-layout, high-end-visual-design,
  industrial-brutalist-ui, minimalist-ui, learn-taste, prototype,
  pick-ui-library, break-ui, find-animation-opportunities, animate,
  animation-vocabulary, apple-design, choreograph, gestures,
  make-interfaces-feel-better, oklch-skill, tailwind-v4, tailwindcss,
  vercel-composition-patterns, vercel-react-view-transitions: checked
  and not used. None of them adds anything to a vanilla chat console
  that the skills above do not already cover, and several point the
  wrong way for this product (scroll scenes, Lottie files, Tailwind,
  staged reveals). oklch-skill in particular was set aside because the
  brief pins hex tokens.
- ThinkUI: needs Siva's account key. Not used.
- Stitch MCP: not configured. Not used.
- scroll-world: needs Siva's say-so plus budget. Not used.
- Uizze paid reference library: not bought. Only the free slop-count
  rules were used.

## Detectors and checks

Tests, before and after: the brief baseline is 112 pass, 21 suites.
After wave 4, `npm test` reports 132 tests, 28 suites, 132 pass, 0
fail. Wave 4 adds `tests/wave4.test.js` with 20 tests in 7 suites
(palette, type, accent discipline, plain-words copy, motion, mobile
composer, phone feel). No behaviour change beyond the redesign; every
existing suite stays green.

Impeccable: `impeccable detect index.html` reports 0 findings (parsed
page). `impeccable detect styles.css src/app.js` reports 0 findings
(regex rules only). `impeccable detect .` scans 23 files and reports 0
findings (regex rules only). P0 and P1 are clear. Two waivers are
recorded in `index.html` with reasons: `overused-font`, because the
brief pins IBM Plex Mono as the one typeface for the whole console, and
`pulsing-dot`, because the three dots show live generation state with an
accessible name and stop the moment reply text arrives. The live URL
scan could not run on this VM: Chrome blocks the loopback target with
`ERR_BLOCKED_BY_LOCAL_NETWORK_ACCESS_CHECKS`, tried twice (plain
`http://127.0.0.1:8932/` and `http://localhost:8932/`), with a wrapper
that supplies the VM's WebGL policy flags and disables the local
network access checks. The parsed-page rules were covered instead by
the screenshots (no script error, content renders at every width) and
by measuring every contrast pair by hand below.

Unslop: `detect --list-rules` returns exactly 33 rules. `detect .
--platform web` reports 0 findings in 13 files. Before using both
detectors on the same screen, the outputs were compared: both are
clean, and the one place they overlap is the typing dots, which
Impeccable covers with the `pulsing-dot` waiver in `index.html` and
Unslop covers with the `status-dot` rule, silenced in `styles.css`
with the skill's own inline ignore comment and the reason in the
comment (the dots show live generation state with an accessible name,
not decoration). No finding was hidden by running one detector after
the other.

Hallmark sloplint: `sloplint.mjs index.html styles.css` reports 0 FAIL,
0 WARN, 2 WAIVED across 2 files. The waivers are both rule 24b, both
documented in the CSS header: `.code-block` margin `0 0 14px` is locked
by the layout test exact string, and `.typing` gap 6px is the dot
spacing the wave 3 typing test locks in by class. The 4px scale would
crowd the dots and changing the margin breaks the guard that keeps code
blocks inside the column.

Uizze slop count, per screen (chat, empty, streaming, typing, settings,
at 1440, 768 and 390, dark and light): distinct accent hues 1 (lamp
amber; danger red is a status color only), corner radii outside the
stated scale 0, emoji in navigation, buttons and headings 0, gradients
with no brand reason 0 (the composer fade is the one documented
functional gradient), different labels for the same action 0, glass
effects 0, warm and cool greys together 0 (one warm grey family),
several accent colors across screens 0.

better-interface review, applied in order (accessibility, layout,
writing, typography, colors, UI). No HIGH or MEDIUM findings. Notes
kept, with reasons: light muted on surface measures 4.51:1, which
passes AA with a thin margin and was left as is; the worst-case 390px
title (200 characters) truncates with an ellipsis and keeps the full
title in a tooltip, which is the intended pattern, not a defect; the
toast keeps its 180ms enter because it is a transient note and the
enter speed hides no information; the backdrop fade is opacity-only
because a scrim has no position to move, and a fade is the pattern for
a scrim. Rules considered but not applied: Hallmark floor rules 12 and
13 (hero visible at 1280x800, 80 words a screen) are written for
landing pages; this is an Operate-mode app surface, so the chat column
and its states are the measure instead. Taste skill photo-led moments
and shader effects do not apply to a tool with no photographs, no
WebGL and no hero; the dealt moment is the streaming caret, which is
the product itself.

Contrast, measured by hand from the token values (the parsed-page
Impeccable rules could not run on the live URL, so this covers them):
dark text on page 14.66:1, muted 6.55:1, faint 4.89:1, text on surface
13.50:1, muted on surface 6.03:1, text on user bubble 12.10:1, dark
icon on amber 5.72:1, danger on page 5.23:1; light text on page 13.04:1,
muted 4.98:1, faint 5.22:1, text on surface 11.80:1, muted on surface
4.51:1, danger on page 5.64:1. Every live text pair passes AA at 4.5:1.
The accent on the light page measures 2.73:1, but the accent is never
body text: it is a block caret and a filled button ground, and the dark
icon on it measures 5.72:1.

Screenshots: 22 files under `docs/redesign/wave4/screenshots/`, local
only, never pushed. Before shots are the wave 3 after shots, copied in
as `before-*.png` (8 files: empty and chat at 1440 and 390, dark and
light, plus staged streaming at 1440 and 390 dark). After shots are 14
files, retaken from the final state with `scripts/wave4-shots.mjs`
(headless Chrome over file:// with the WebGL policy file, seeded
localStorage sample chat, zero external network): empty, chat and
streaming at 1440 and 390 dark, chat at 1440 and 390 light, empty and
chat at 768 dark, settings at 1440 and 390 dark, and typing at 1440 and
390 dark (the typing shots were missing from the first run and were
taken in the retake). The streaming and typing states are staged in the
shot script by injecting the same DOM the app creates while a reply
streams or while the composer holds text. Every shot reports
`overflowX: false`. The break-ui worst case (200-character title,
500-character unbroken message, long token line at 390px) also reports
`overflowX: false`; the title truncates with an ellipsis by design, as
noted above.

Secret scan before pushing: `~/workspace/push-helper/scan_secrets.py`
with newline-delimited paths, 0 hits required. Push manifest uses
NUL-delimited paths ending in NUL. Commit directly to main with a
natural human-written message. No pull request. Screenshots stay
local-only, never pushed.

## What the dead worker did, and what I finished

The wave 4 replacement worker got most of the way before two daemon
restarts killed it: the full palette, type, copy and motion rebuild, the
wave 4 tests, 12 after-shots, and the detector runs. I verified all of
that as if it were my own, and finished the rest: fixed an em dash the
dead worker left in `tokens.json` (the standing no em-dash rule; the
description now reads "Grok Replica, a study clone of a Grok-style chat
app"), fixed a stale comment in `src/app.js` that still called the
caret "one white block" (it is lamp amber), retook all 14 after-shots
from the final state (the settings shots still showed the old "dark,
minimal look" line, and the two typing shots were missing), applied the
motion-design 250ms settings refinement, ran theme-factory and the 49
new animation skills against the finished build, re-ran every detector
after the last edit, and wrote this record.

## Actuals

- New main head SHA: 76a802113a95fcbb8b9609f6e0f333c5a6078b9c
- Tests: `npm test` reports 132 tests, 28 suites, 132 pass, 0 fail.
  Base was 112 tests and 21 suites; wave 4 adds 20 tests in 7 suites
  (`tests/wave4.test.js`).
- Impeccable: 0 findings on the parsed page, 0 findings on the 23
  scanned files, P0 and P1 clear, 2 waivers recorded in `index.html`.
  Live URL scan blocked by the VM's Chrome local-network check; covered
  by hand contrast measurements and screenshots instead.
- Unslop: 33 rules listed, 0 findings in 13 files, 1 rule silenced with
  the skill's own inline ignore comment and a reason.
- Hallmark sloplint: 0 FAIL, 0 WARN, 2 WAIVED.
- Uizze slop count: 1 accent hue, 0 radii outside the scale, 0 emoji, 0
  gradients without a brand reason, 0 duplicate labels, 1 grey family.
- Screenshots: 22 files under `docs/redesign/wave4/screenshots/`
  (14 after, 8 before), local only, every shot `overflowX: false`.
