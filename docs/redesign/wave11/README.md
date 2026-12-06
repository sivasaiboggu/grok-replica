# Wave 11 redesign: grok-replica, first light over the roofs (EXECUTED)

Status: DONE, committed locally on main, not pushed. Base verified
`82575dcdec72` (Wave 10 live head). Siva gave his plain-words
go-ahead, so execution inside this checkout was allowed for this
round.

## Method

The video method (`~/workspace/projects/design-skills-2026-11-29/video-method.md`):
"This Claude Skill Changed Web Design Forever!" (youtu.be/85Avki4ihNE).
Six prompts in order, in the repo's own stack (plain JS modules, no
build step). Kept skills: Scrolltide AI Studio + Taste Skill only.
Wave 11 is a full redesign, not a layer on Wave 10: it flips the
night desk to first light. The student stayed up all night; first
light comes through the window over the roofs; the question that
kept them up finally gets asked.

## 1. Baseline

`npm test` before any change: 190 pass, 17 fail, 207 total. All 17
failures were stale superseded-wave assertions (wave 10: 2, wave 7:
6, wave 8 rework: 3, wave 8: 6). Two of them were caused by dead
files Wave 10 never removed (`src/lamplight.js`,
`vendor/three.module.js`, `vendor/gsap.min.js`,
`vendor/ScrollTrigger.min.js`). The README claim of "173 tests,
173 pass" was already wrong at head.

## 2. Taste Skill

References collected first, per the design playbook: Recent
(ex Godly, godly.website: one typeface, motion that means
something), cta.gallery (the action as the designed moment, plain
words on the button), 60fps.design (one small rising motion carries
the feeling). One strong font, one limited palette, one signature
idea. Photo credit appears only in footers, never as a caption
under the photo. The night-desk photograph and the lamp glow are
gone; a real sunrise photograph carries the meaning now.

## 3. First light: plain CSS, no GPU layer

The mapped tool for the signature layer was a shader layer, but
Wave 10 already proved WebGPU does not present in headless Chromium
on this VM, and a shader over a sunrise would fight the photo
anyway. So the first light is plain CSS in `src/dawn.js`, engine
"plain CSS, no GPU layer": a soft teal wash (linear gradient from
42% dawn teal at the bottom to clear at 55%), a faint SVG
feTurbulence grain (strength 0.12), and one thin 2px teal line that
climbs the photo plate once, from the bottom edge to the horizon
at 38% of the plate height, in 900ms on the one motion curve. It
plays once per page load; reduced motion and already-played empty
states rest the line at 38% with no climb. There is no GPU layer to
fail and no fallback to keep, so the light looks the same in every
browser, including headless Chromium here.

## 4. Photograph

One photo, used everywhere: "Early Sunrise Above Roofs Through
the Window" by **Helder Sato**, Pexels, photo 8454560.
URL: `https://images.pexels.com/photos/8454560/pexels-photo-8454560.jpeg?auto=compress&cs=tinysrgb&w=1600`
Curl-verified 5 Dec 2026: HTTP 200, image/jpeg. Remote URL, so the
repo stays text-only. Every photo surface holds if the image fails:
the empty-state plate and the film plate hold a 16:9 shape on their
deep teal ground, and a photo that fails to load hides itself
(`hideImageIfBroken` in `src/dawn.js`) instead of showing a broken
image icon.

## 5. Tokens, type, motion

- Light (morning paper): bg #F8F3E6, surface #FFFDF6, text
  #20302A, accent deep teal #0E5A51, border #DDD3BA. Dark (before
  dawn): bg #101B17, surface #182622, text #F0EBDD, accent #7FC4B6
  (lighter teal for legibility). Dawn tokens both themes: light wash
  #0E5A51 over ground #12312C; dark wash #2E7D6F over ground
  #101B17.
- Radii: panels 16px, controls 12px, buttons pill 999px, marks and
  dots 50%. No sharp corners anywhere.
- Type: Bricolage Grotesque 400 to 700 for everything; headlines
  at 700, never 800; code falls back to the system ui-monospace
  stack.
- One ease curve, `cubic-bezier(0.22, 1, 0.36, 1)`, "light and
  rising". Message entrance 240ms rising 8px, empty entrance
  staged, first-light line 900ms.

## 6. Landing and About

`landing.html` + `landing.css` + `src/landing.js`: a two-column
hero on morning paper (words left, sunrise photo right with the
first light climbing it), a working preview (tap a sample question,
it fills the mini composer; Send or Enter opens
`index.html#ask=<text>`, the app prefills the composer, focuses it,
and clears the hash; it never auto-sends), three features, four
honest questions, closing call to start asking.

`about.html` + `about.css` + `src/about.js`: sunrise photo hero
with the first light and a real switch (`#lightToggle`,
aria-pressed) that turns the first light off and on; a vanilla
scroll film (pinned sticky stage, rAF, photo scale 1 to 1.18, the
morning haze lifts from 0.4 to 0, SVG route draws from the window
to the desk with getTotalLength and stroke-dashoffset, dot at the
end, beats 01/02/03 one at a time); reduced motion gets the still
film with all beats in plain flow. No GSAP, no Three.js, no seeded
lines. The film route is drawn in a viewBox that matches the 16:9
plate, so it draws as one line.

Removed in this round: `src/lamp-glow.js`, `src/lamplight.js`,
`vendor/shaders.bundle.js`, `vendor/shaders-LICENSE.txt`,
`vendor/three.module.js`, `vendor/gsap.min.js`,
`vendor/ScrollTrigger.min.js`, `tests/wave7.test.js`,
`tests/wave8.test.js`, `tests/wave8-rework.test.js`,
`tests/wave10.test.js` (they pinned the night desk, the lamp glow,
the shaders layer, and the sharp corners). The live guards from
them were carried forward into `tests/wave11.test.js`.

## Verification

- Tests: `npm test`, 178 pass, 0 fail (baseline 207 total, 190 pass,
  17 fail; the drop is the removed superseded suites, replaced by
  the Wave 11 guards in `tests/wave11.test.js` covering tokens,
  corners, ease, the photograph, the first light, the landing page,
  the About film and toggle, and the no-em-dash rule).
- Screenshots: `scripts/wave11-shots.mjs` (CDP over file://),
  landing + empty + sample chat + About at 1440, 768 and 390,
  dark and light. Zero horizontal overflow everywhere. Console
  errors in the run were only the external HTTPS failures per page
  (Google Fonts + Pexels), which headless Chrome on this VM cannot
  reach through the egress proxy; no app errors. The shots live in
  `shots/wave11-before/` and `shots/wave11-after/` and are not
  committed.
- Interactions verified live: preview question fills the mini
  composer, Send opens the app with the question prefilled and the
  hash cleared; the light switch toggles both ways with
  aria-pressed; the film goes live, wash lifts 0.4 to 0, route draws
  from full length 59.4 to about 0, dot appears, beats advance 1 to
  3, camera scales to 1.18; the dawn line finishes at exactly 38%
  of the plate.
- Contrast (measured, node calc, 5 Dec 2026): light text on sheet
  13.60:1, light muted 5.42:1, light faint 5.09:1, light accent
  7.29:1, dark text 13.17:1, dark muted 8.14:1, dark faint 5.73:1,
  dark accent 8.79:1. All pass WCAG AA 4.5:1.
- Impeccable detect, run as the closing audit: 12 findings at
  first run, 0 after. Fixed: 4 low-contrast pairs (dark faint
  #7E8A81 to #8A968D, dark danger #EF5350 to #F4706A, the "Ctrl K"
  hint from 0.6 to 0.75 opacity), 4 side-tab findings (the active
  chat's 2px inset bar removed; the surface tint and text colour
  already mark it). Honestly waived with inline comments: the
  pulsing dots (they show live generation state, not decoration),
  the landing eyebrow (it is the affiliation disclaimer, not
  decoration), the film's full-bleed stage (intentional; the plate
  and beats have room inside it).
- Copy lint: no em-dashes in any touched or created file. No banned
  marketing words on the landing or About pages.

## Bugs found and fixed during verification

1. The preview "New chat" link on the landing page was invisible:
   its dark text lost to `.landing a`, which sets links to inherit,
   so the words vanished into the filled-paper pill. The rule is
   now `.mini-side .mini-new`, which beats the inherited colour, and
   a test pins it. This was a pre-existing Wave 10 bug, confirmed
   in the before screenshot.
2. The dark faint grey and the dark danger red sat just under WCAG
   AA on the surface tone (4.36:1 and 4.49:1), and the "Ctrl K" hint
   at 0.6 opacity read 4.37:1 on the filled-paper button. Faint is
   now #8A968D, danger is #F4706A, and the hint sits at 0.75
   opacity.

## Handover

First light over the roofs: deep teal, Bricolage Grotesque, round
corners, a real sunrise photo, and one thin teal line climbing to
the horizon, drawn in plain CSS with no GPU layer to fail. Tests
178 green, Impeccable clean, no overflow at 1440, 768 or 390, dark
and light. Commit is local only, not pushed. Siva still needs to
look at the sunrise photo, add his Gemini key, and tap the push.
