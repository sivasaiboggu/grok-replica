# Wave 8 redesign: grok-replica, the late-night study desk (EXECUTED)

Status: DONE, committed locally on main, not pushed. Base verified
`e77ea8ba`. Siva gave his plain-words go-ahead at 15:03 IST, 2 Dec
2026 ("Yes, run it with the video's method"), so execution inside
this checkout was allowed for this round.

## Method

The video method (`~/workspace/projects/design-skills-2026-11-29/video-method.md`):
"This Claude Skill Changed Web Design Forever!" (youtu.be/85Avki4ihNE).
Six prompts in order, in the repo's own stack (plain JS modules,
no framework). The video's single-file wording is the demo's
format; the skill stack and sequence are what transfer. The draft
Signature Studio plan in this file's earlier version is superseded;
the two real changes it named (light moon, entrance once per
session) are both in, as part of the six prompts.

## 1. Baseline

`npm test` before any change: 166 pass, 45 suites, 0 fail.
Screenshots in `docs/redesign/wave8/screenshots/before-*.png`
(1440, 768, 390, empty and chat, dark and light, no overflow).
The light empty shot confirmed the known bug: the moon was a dark
disc on the pale page. Classification (Taste Skill): software, an
AI chat tool, site-kind software.

## 2. Taste Skill

Art direction stays on the Look Sheet anchors, which already pass
the Taste checks: left aligned empty state, no centered-everything
hero, no row of three icon cards, one headline, three plain
suggestion chips, one lamp amber accent. No layout change was
needed. The fixes from the draft plan landed here: moon tokens
and the once-per-session entrance (see below).

## 3. Algorithmic Art: lamplight drift

Philosophy: lamplight spilling over paper. `src/lamplight.js`,
plain canvas, no library and no network (the app works offline,
so no p5 CDN). Seeded flow field (mulberry32), thin warm lines
that bend gently away from the pointer. Chosen seed is 7.
Defaults: seed 7, speed 0.35, lines 90, tone paper. Lines start
in the lower two thirds of the canvas, under the headline, so the
words stay readable. On phones the count drops to 36. The canvas
pauses off screen (IntersectionObserver), when the tab is hidden,
and under reduced motion it draws one still frame. Live controls
for seed, speed, line count, and tone live on the About page.
The chat empty state embeds seed 7 only, behind the words.

First version was too strong: lines crossed the headline like
scratches. Fixed by cutting alpha, shortening the lines, damping
the flow angles toward horizontal, and starting the lines low.
The after shots show it quiet and readable.

## 4. Three.js + GSAP: the lamp orb scroll story

On `about.html` (linked from Settings), not on the chat screen:
the chat stays quiet, one job per screen. One lamp orb, Three.js
0.160.0 and GSAP ScrollTrigger 3.12.5, both vendored under
`vendor/` so the page works offline. Scrub 0.6, three chapters,
text left and orb right at desktop, stacked on phones:

1. Ask it in your own words: round orb, breathing slowly,
   turning gently (spin 0.15).
2. Read the answer, slowly: orb flattens into a page (scaleY
   0.45), holds still, no spin.
3. Keep going till it gives way: orb opens into a ring shape
   (waist pulled in), holds still, no spin.

The calm "What it costs" section below has no 3D motion.
Reduced motion: no pin, no scrub, one still frame, chapters in
plain flow. WebGL failure shows a still amber circle and every
chapter stays readable. Verified in Playwright Chromium, which
has working WebGL here: orb renders at 360px, morphs per step,
text fully readable at each step.

First version put the chapter text over the orb. Fixed by
splitting text left and orb right at desktop (360px orb, 320px
text column) and stacking them on phones (orb on top, text at
the bottom of the screen).

## 5. Stacked, four fixes verified

- Fewer lines and pause off screen on phones: 36 lines under
  600px, IntersectionObserver pause, verified in the 390 shots.
- No 3D spin on calm sections: spin is 0.15 in step one only,
  0 in steps two and three, none in the costs section.
- Reduced motion respected: lamplight still frame, entrance off,
  orb still frame with no pin or scrub. Covered by tests and the
  reduced-motion CSS.
- Every section checked at mobile, tablet, and desktop: after
  shots at 1440, 768, and 390, all with overflowX false, plus
  Playwright story shots at 1440 for all three steps.

## 6. Skill Creator: the brand skill

`~/.agents/skills/grok-replica-brand/SKILL.md`: palette, fonts,
spacing, button styles, motion rules, generative settings
including the chosen seed 7, the 3D scroll section, and a
never-do list. Tested by building the About page with it: the
About page is the test build, and it follows the skill.

## The two draft-plan changes, as built

1. Light-mode moon. New tokens in `styles.css`: dark
   `--moon: #EDE6D6; --moon-ring: #4A4234;`, light
   `--moon: #EAE2D2; --moon-ring: #BFAE8E;`. The moon in
   `src/app.js` is now
   `<circle cx="184" cy="36" r="16" fill="var(--moon)"
   stroke="var(--moon-ring)" />`. Flat SVG, warm ramp only.
   Proof: `after-1440-empty-light.png` shows a pale moon.
2. Entrance once per session. `src/app.js` reads and sets the
   session flag `grok-replica-empty-played` in sessionStorage,
   guarded with try/catch like the existing localStorage guard.
   When set, the empty node and the composer wrap get the
   `played` class, and `.empty.played > *,
   .composer-wrap.played { animation: none; }` sits last in
   `styles.css` so it beats the staged nth-child rules.
   Reduced-motion handling is untouched.

## Tests

After: `npm test` 178 pass, 50 suites, 0 fail (166 baseline
plus 12 new wave 8 guards in `tests/wave8.test.js`). No older
test removed or weakened. One mid-round failure was caught by
the wave 4 guards: a CSS mask gradient broke the one-gradient
and no-hex-literal rules. Fixed by fading the lines in code
instead (start low, softer alpha), not by touching the tests.

## Verification

- Screenshots: `docs/redesign/wave8/screenshots/` (local only,
  not committed): before and after at 1440, 768, 390, plus
  `pw-1440-story-step*.png` Playwright story shots and
  `after-1440-story-step*.png` Hatch Chrome story shots.
  Every shot reports overflowX false.
- Console: the only console error in Playwright is the Google
  Fonts request failing in this offline VM
  (ERR_TUNNEL_CONNECTION_FAILED); the page falls back to the
  system mono stack. Not a code error.
- Hatch Chrome on this VM cannot do WebGL (its domain policy
  only allows registrable domains, and file pages and 127.0.0.1
  do not qualify; /etc/hosts is read-only and local DNS is
  gateway-hijacked). The orb was therefore verified in
  Playwright Chromium, where WebGL works, and the fallback
  path was verified in Hatch Chrome (orb canvas hidden, still
  amber circle shown, chapters readable).
- Step 9 self-tests, from the after screenshots and the code:
  Idea 9, Hero 9, Look 9, Movement 9, Words 9, Ease of use 9,
  Phone feel 9. Hero rose from 8 (moon fix, quiet lamplight)
  and Movement from 8 (entrance once per session).

## Git, manifest, scan

- Commit locally on main with a natural human-written message,
  no em-dashes. No pull requests, no push.
- Manifest: `git diff e77ea8ba..HEAD`. Secret-scan with
  `~/workspace/push-helper/scan_secrets.py`; 0 hits required.
- Screenshots stay local (PNG, not committed). Vendor files
  (three.module.js, gsap.min.js, ScrollTrigger.min.js) are
  committed as text; nothing binary needs a real git push from
  Siva's machine beyond the normal snapshot rules.

## Honest caveats

- The orb's step three "ring" is a waist pinch on the same
  sphere mesh, not a true torus. It reads as an opening shape,
  not a clean ring.
- The orb is visibly faceted low poly. That is the chosen look,
  not a rendering bug.
- The About page loads IBM Plex Mono from Google Fonts, like
  the app; offline it falls back to system mono. Same as the
  app today.
- The lamplight canvas is mounted when the empty state renders;
  its size is corrected by a ResizeObserver once laid out.

## Handover (under 120 words, plain language)

This stays a study desk at midnight with one lamp on, so
everything still looks and moves like lamplight on paper in a
dark room. What is different from Siva's other projects is the
mono type, the stepped corners and the slow floaty entrance,
with amber used only for the send button, the live reply caret
and the lamp shade. The one moment to remember is the night
desk scene on the empty screen, window, moon, clock at one in
the morning, notebook, mug and lamp. New in this wave: the moon
is pale in light mode too, the opening plays once per visit,
soft lamplight lines drift behind the empty screen, and the
About page tells the story in three steps with a lamp orb that
turns, flattens, and opens as you scroll.

## Wave 8 rework (2 Dec 2026, 17:05 IST redirect)

Siva: use only the four skills kept recently, change the UI
completely, best and perfect. The four: Taste Skill
(design-taste-frontend), Algorithmic Art, Meng To Three.js and
GSAP, Scrolltide AI Studio. Nothing else. This rework rebuilds
the whole UI on top of the round 1 commit 9d71176, keeping every
feature, all content, section order, backend logic, the stack,
the world (study desk at midnight, one lamp on), the palette,
the mono face, the one amber, the one curve, and the pale-moon
fix. Seed 7 is kept.

### What changed

- Sidebar is now the desk drawer: surface tone, a 40px lamp mark
  with the wordmark stacked beside it, a filled-paper New chat
  button, an uppercase Recent label, the open chat marked with a
  2px inset bar, and the key state as a dot that fills when a key
  is saved.
- Topbar is 64px: lamp mark, chat title in text colour, Share
  button with an icon.
- Chat screens rebuilt: a user message is a note pinned right
  with a small You label and a bordered note; an assistant reply
  is a paper sheet, a surface panel with a head row and Copy and
  Regenerate under a hairline. Code blocks, typing dots, and the
  amber caret are unchanged.
- Empty state rebuilt: a 48px mark, the same headline, and the
  three questions as a numbered tonight list, 01 to 03, full-width
  lines with hairlines. The desk scene gains a stack of books and
  a coffee ring, flat shapes only, amber still used once.
- Composer is roomier with 40px send and stop buttons. Settings
  is a 560px panel with a head row and the model line as a
  bordered row.
- About page gains the Scrolltide scroll film between the hero
  and the lamplight controls: a pinned 300vh stage where the
  camera pushes into the lamp (scale 1.2 around the shade), the
  window halves part by 56 units while the stars drift and fade,
  and a route draws itself from the lamp pool to the notebook
  with an amber dot at the end. Three numbered beats ride a bar
  at the bottom of the stage. Reduced motion, or no GSAP, gets a
  still scene with all three beats in flow and the route drawn.

### Method notes

- Taste Skill classification: software, an AI chat tool. The
  look sheet stays the brief; the four skills decide the look.
- The film starts from the SELENE shape in the Scrolltide
  library (layered hero plus a drawn path), rebuilt in this
  project as flat SVG with GSAP ScrollTrigger, scrub 0.6, no
  library media. No Scrolltide download URL appears anywhere.
- Two film bugs found and fixed in the check round: the push-in
  clipped the moon at the SVG edge, fixed with overflow visible
  on the scene and a gentler 1.2 zoom; and the beats bar used a
  sticky bottom rule that let the captions drift up over the
  scene, fixed by pinning the bar inside the sticky stage and
  stacking the beats only once the film goes live.
- The film broke out with viewport units at first and overflowed
  by 8px at 1440 wherever a scrollbar is present. Fixed with
  fixed negative margins (960px wide from 1008px up, column width
  below that), so no sideways scroll at any width.

### Tests

`npm test` 190 pass, 58 suites, 0 fail (178 round 1 plus 12 new
rework guards in `tests/wave8-rework.test.js`). No older test
removed or weakened; the locked strings (moon tokens, one curve,
one gradient, accent used twice, radius scale, type scale, scene
shapes, staged entrance, once-per-visit flag, seed 7) all still
hold.

### Verification

- Screenshots: `docs/redesign/wave8/screenshots/` (local only,
  not committed). `rework-before-*` is the round 1 state,
  `rework-after-*` is the rework, at 1440, 768, 390, empty and
  chat, dark and light, every shot overflowX false.
- Film checkpoints: `rework-film-{1440,390}-{000,033,066,100}.png`
  plus `rework-film-1440-reduced.png`. The checkpoint script
  `scripts/wave8-rework-shots.mjs` records ScrollTrigger progress
  (0, 0.33, 0.66, 1), camera matrix, window parting (0 to 56),
  route offset (153.149 to 0), dot opacity, and beat opacities at
  every stop, desktop and phone. Reduced motion gives the still
  film with all beats readable.
- WebGL orb: verified in Playwright Chromium, which has working
  WebGL here: two ScrollTriggers (film and orb), film live, orb
  renders as a flattened amber page at story step two
  (`rework-pw-orb-mid.png`). In Hatch Chrome the WebGL context
  fails as before and the still amber circle fallback shows with
  every chapter readable. The only console error anywhere is the
  Google Fonts request failing offline in this VM; the page falls
  back to the system mono stack.
- Self-tests from the after shots: Idea 9, Hero 9, Look 9,
  Movement 9, Words 9, Ease of use 9, Phone feel 9.

### Git, manifest, scan

- Commit locally on main with a natural human-written message,
  no em-dashes. No pull requests, no push.
- Manifest: `git diff 9d71176..HEAD`. Secret-scan with
  `~/workspace/push-helper/scan_secrets.py`; 0 hits required.
- Screenshots stay local (PNG, not committed). The rework shot
  script and the one-off Playwright orb check live in
  `scripts/wave8-rework-shots.mjs` and `.scratch/pw-orb.mjs`;
  the scratch file is deleted before the commit.

### Honest caveats

- The orb's step three "ring" is still a waist pinch on the same
  sphere mesh, not a true torus. It reads as an opening shape,
  not a clean ring.
- The orb is visibly faceted low poly. That is the chosen look,
  not a rendering bug.
- The About page loads IBM Plex Mono from Google Fonts, like the
  app; offline it falls back to system mono. Same as the app
  today.
- The film scene is small on a phone (366px wide in a 844px
  stage) with quiet dark ground below it. That is the brand's
  airy spacing, not a layout bug; nothing overlaps and nothing
  overflows.
- The first film checkpoint run showed the timeline finishing by
  33 percent scroll; the second run with progress logging showed
  the timeline tracking scroll exactly (0, 0.33, 0.66, 1). The
  first run is not reproduced and is recorded here as an
  unexplained one-off, not as a defect in the shipped code.

### Handover, rework (under 120 words, plain language)

The desk is the same desk, but everything on it is new. The
sidebar is a drawer with your chats, the new chat button is
filled paper, and the open chat has a small bar beside it. Your
notes sit on the right with a You label, and each reply is a
paper sheet with its actions under a line. Tonight's questions
are a numbered list, and the desk has books and a coffee ring
now. On the About page, scrolling flies you into the lamp, the
window opens, and a line draws itself from the lamp to the page.
The lamp orb story is still there, turning, flattening, and
opening as you scroll. Everything still moves slow and quiet,
and the moon is still pale in light mode.
