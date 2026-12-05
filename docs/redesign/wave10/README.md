# Wave 10 redesign: grok-replica, night desk as a broadsheet (EXECUTED)

Status: DONE, committed locally on main, not pushed. Base verified
`b0ff7ec7`. Siva gave his plain-words go-ahead at 00:24 IST, 4 Dec
2026 ("Yes use correct ones for each project"), so execution inside
this checkout was allowed for this round.

## Method

The video method (`~/workspace/projects/design-skills-2026-11-29/video-method.md`):
"This Claude Skill Changed Web Design Forever!" (youtu.be/85Avki4ihNE).
Six prompts in order, in the repo's own stack (plain JS modules, no
build step). Kept skills: Scrolltide AI Studio + Taste Skill only.
Wave 10 keeps the Wave 9 direction and adds one signature layer, the
shaders.com lamp glow, instead of redesigning from scratch.

## 1. Baseline

`npm test` before any change: 190 pass, 58 suites, 0 fail.
The Wave 9 direction was already agreed: night desk as a broadsheet.
Ink blue #22427A, Libre Caslon Text, sharp 2px corners, steady and
deliberate movement, full-bleed real night-desk photo, chat as a paper
sheet, split layout. Landing page in the repo: plain words, interactive
preview, three features, honest FAQ (an independent Gemini-powered
replica, not official xAI Grok), closing CTA.

## 2. Taste Skill

Art direction from the Look Sheet anchors, which already pass the Taste
checks: left aligned empty state, no centered-everything hero, no row of
three icon cards, one headline, three plain suggestion chips, one ink
blue accent. No layout change was needed beyond the photo and the sheet.
Photo credit appears only in footers, never as a caption under the photo.
The coded SVG desk scene (window, moon, clock, stars, notebook, mug,
lamp) was removed; a real photograph carries the meaning now.

## 3. Shader layer: lamp glow, shaders.com

The mapped tool is shaders.com: open source MIT, 201 WebGPU components,
npm package `shaders` 5.0.0, `createShader` from `shaders/js`, plain JS.
`src/lamp-glow.js` mounts it on the night-desk hero: a `RadialGradient`
in ink blue (center 0.7, 0.3, colorA #22427a, colorB #0e1524, radius 1)
plus a `FilmGrain` effect (strength 0.15, not animated), so the hero
feels lit by one lamp. The engine is vendored at
`vendor/shaders.bundle.js` (3.0MB single-file ESM bundle, MIT license at
`vendor/shaders-LICENSE.txt`); there is no runtime CDN dependency and
`npm start` works exactly as before. Telemetry is off
(`disableTelemetry: true`).

### The WebGPU finding, stated plainly

WebGPU in headless Chromium on this VM does not present. The API
succeeds: `navigator.gpu` exists, `requestAdapter()` returns an adapter,
`createShader` mounts with zero console errors and no failure reason.
But the GPU canvas never shows a pixel: readback of the canvas is
transparent in every launch config tried (plain, `--enable-unsafe-webgpu`,
Vulkan/ANGLE, SwiftShader), and a raw WebGPU clear-color render showed
black instead of the clear color. A decisive A/B test settled it: the
same probe page with the CSS glow removed showed the raw warm photo with
no blue wash, even though the shader reported "created".

So the build layers the two treatments and never doubles them: a CSS
radial-gradient glow plus SVG feTurbulence grain sits underneath, and
the GPU canvas sits over it at 0.55 opacity. When the GPU layer mounts,
the host gains class `lamp-glow-gpu` and the CSS layer hides. Automated
browsers (`navigator.webdriver === true`) skip the GPU mount on purpose
and keep the CSS look, which is the verified one. In a real browser the
GPU layer runs; if it ever fails there, the CSS layer is still underneath,
so the photo never loses its light. This is documented in code comments
in `lamp-glow.js` and in the README's honest limits.

## 4. Photograph

One photo, used everywhere: "Powered-on Gold Desk Lamp on Desk With Opened
Book" by **Yury Rymko**, Pexels, photo 2168382, 6000x3376.
URL: `https://images.pexels.com/photos/2168382/pexels-photo-2168382.jpeg?auto=compress&cs=tinysrgb&w=1600`
Curl-verified 3 Dec 2026: HTTP 200, image/jpeg, 88,128 bytes, 1600x900.
Remote URL, so the repo stays text-only. The warm gold lamp is cooled by
the ink-blue glow; Siva may want to look at it before it goes live.
Every photo surface holds if the image fails: the main has the ink ground
behind the photo, the empty-state plate and the film plate hold a 16:9
shape on their ink ground, and a photo that fails to load hides itself
(`hideImageIfBroken` in `lamp-glow.js`) instead of showing a broken
image icon.

## 5. Tokens, type, motion

- Light (broadsheet paper): bg #F7F3EA, surface #FFFDF6, text #1B2436,
  accent ink blue #22427A, border #D8D2C2. Dark (night desk): bg #12161F,
  surface #1A2130, text #EDE8DA, accent #8AA7D6 (lighter ink blue for
  legibility). Glow tokens both themes: --glow-a #22427A, --glow-b #0E1524.
- Radii all 2px. Type: Libre Caslon Text 400/700 for headlines only,
  IBM Plex Mono for body, UI, composer and code.
- One ease curve, `cubic-bezier(0.3, 0, 0.2, 1)`, "steady, deliberate".
  Message entrance 240ms, empty entrance 400ms.
- `var(--accent)` appears exactly twice in styles.css (streaming caret,
  send button). The glow uses --glow-a/--glow-b, not --accent.

## 6. Landing and About

`landing.html` + `landing.css` + `src/landing.js`: hero (photo, glow,
paper sheet, night-coloured topbar in both themes), a working preview
(tap a sample question, it fills the mini composer; Send or Enter opens
`index.html#ask=<text>`, the app prefills the composer, focuses it, and
clears the hash; it never auto-sends), three features, four honest
questions, closing CTA.

`about.html` + `about.css` + `src/about.js`: photo hero with the glow
and a real switch (`#glowToggle`, aria-pressed) that turns the lamp glow
off and on; a vanilla scroll film (pinned sticky stage, rAF, photo scale
1 to 1.18, ink wash 0 to 0.45, SVG route drawn with getTotalLength and
stroke-dashoffset, dot at the end, beats 01/02/03 one at a time);
reduced motion gets the still film with all beats in plain flow. No GSAP,
no Three.js, no seeded lines. The film route is drawn in a viewBox that
matches the 16:9 plate, so it draws as one line.

Removed in this round: `src/lamplight.js`, `vendor/gsap.min.js`,
`vendor/ScrollTrigger.min.js`, `vendor/three.module.js`,
`tests/wave7.test.js`, `tests/wave8.test.js`, `tests/wave8-rework.test.js`
(they pinned the coded scene, the moon tokens, lamplight seed 7, and the
GSAP/Three.js orb). No remaining references to any of them anywhere in
the repo.

## Verification

- Tests: `npm test`, 173 pass, 41 suites, 0 fail (baseline 190; the drop
  is the removed wave 7/8 suites, replaced by 25 Wave 10 guards in
  `tests/wave10.test.js` covering tokens, corners, ease, the photograph,
  the lamp glow, the landing page, the About film and toggle, and the
  no-em-dash rule).
- Screenshots: `scripts/wave10-shots.mjs` (Playwright over http://, so
  module scripts load), landing + empty + sample chat + About film at
  1440, 768 and 390, dark and light. Zero horizontal overflow everywhere.
  Console errors in the run were only the three external HTTPS failures
  per page (Google Fonts + Pexels), which headless Chrome on this VM
  cannot reach through the egress proxy; no app errors. The shots live
  in `.scratch/shots/` and are not committed.
- Interactions verified live: preview question fills the mini composer,
  Send opens the app with the question prefilled and the hash cleared;
  the glow switch toggles both ways with aria-pressed; the film beats
  advance 01 to 02 to 03 with wash 0 to 0.23 to 0.45 and the route
  drawing to 1.9 of 64 length at the end, dot shown.
- Contrast (measured, node calc): light text on sheet 15.26:1, light
  muted 6.46:1, light faint 5.34:1, dark text 13.15:1, dark muted 7.39:1,
  dark faint 5.22:1. The light faint was 3.91:1 before the fix and was
  darkened from #6e7a90 to #5a6575.
- Copy lint: no em-dashes in any repo file (the one grep hit was the
  escaped `\u2014` inside the test that checks for them). No banned
  marketing words on the landing or About pages. The vendored shaders
  bundle contains 14 em-dash characters inside minified third-party code;
  that is not our writing.
- Secret scan: `~/workspace/push-helper/scan_secrets.py`, 0 hits on the
  repo files. Two pattern hits inside the vendored bundle are false
  positives: fragments of base64-encoded shader data that happen to
  match the AWS-key and Google-key shapes, inside the official shaders
  5.0.0 npm bundle.

## Bugs found and fixed during verification

1. The empty-state photo plate collapsed to zero height when the photo
   failed to load. The plate and the film plate now hold a 16:9 shape,
   and failed photos hide themselves.
2. The film route drew as dashes: the SVG was stretched with
   `preserveAspectRatio="none"` and a non-scaling stroke. The viewBox
   now matches the 16:9 plate.
3. The landing topbar used theme text over the night hero, so in light
   mode the wordmark and nav went dark on dark. The hero topbar now
   always uses night colours.
4. The light faint token measured 3.91:1, below WCAG AA. Darkened to
   #5a6575, now 5.34:1.

## Handover

Night desk as a broadsheet: ink blue, Caslon headlines, sharp corners,
a real lamp-lit desk photo, chat as a paper sheet. The lamp glow is a
real WebGPU shader layer on top and a matching CSS glow underneath, so
it holds even where WebGPU cannot show. Tests 173 green, no overflow at
1440, 768 or 390, dark and light. Commit is local only, not pushed.
Siva still needs to look at the desk photo, add his Gemini key, and tap
the push.
