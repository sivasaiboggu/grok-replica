# Wave 3 redesign plan: grok-replica

Status: IN PROGRESS. Written 1 December 2026 from a read-only review of
main at `deb69e3b`, then built in the working copy. Actuals are filled in
at the end of this file.

## Identity seed

A midnight study console. True black, white text, one signal color only,
minimal chrome, keyboard first, streaming text with a caret, history as a
quiet index.

What makes this project different from Siva's other ten: it is the only one
that is a tool you sit with in the dark. No color, no cards, no marketing
surface anywhere. The screen should read like a notebook page under a desk
lamp: black paper, white ink, one thin line that says where you are. The
one memorable element is the streaming caret. While a reply arrives, a
single white block caret blinks at the end of the text, the way a terminal
cursor does. Everything else stays still.

References: grok.com (black canvas, centered composer), Linear (hairline
rules, restrained motion), Raycast (keyboard density, instant response).
Borrowed: grok's centered column and quiet chrome, Linear's 1px rules and
150ms state changes, Raycast's rule that keyboard actions never animate.

## Palette (exact colors)

One grey family, warm-neutral, one accent. No second hue anywhere except the
danger red, which is a status color and never an action color.

Dark (default):
- Page `--bg`: #000000
- Surface `--surface`: #0d0d0d
- Surface 2 `--surface-2`: #141414
- User bubble `--user-bubble`: #1d1d1d
- Border `--border`: #232323
- Border strong `--border-strong`: #383838
- Text `--text`: #ededed
- Muted `--muted`: #9a9a9a
- Faint `--faint`: #767676 (text on page background only, 4.6:1, passes AA)
- Accent `--accent`: #ffffff, hover #d9d9d9, on-accent #000000
- Danger `--danger`: #e5484d
- Code background `--code-bg`: #0f0f0f

Light:
- Page #ffffff, surface #f7f7f5, surface 2 #efefed, user bubble #efefed
- Border #e5e5e2, border strong #cfcfca
- Text #111111, muted #6f6f6b, faint #767670
- Accent #111111, hover #2e2e2e, on-accent #ffffff
- Danger #c92a2e, code background #f2f2f0

No gradients, no glows, no glass. The composer fade (`linear-gradient`
to transparent at the bottom of the scroll area) stays because it is
functional: it keeps the last line readable above the composer. That is the
only gradient in the file and it is documented as a waiver.

## Type

One typeface: Inter, weights 400, 500, 600, 700. Mono for code, usage
numbers and the `Ctrl K` hint only: JetBrains Mono, weights 400 and 500.
System fallbacks offline. No third face anywhere.

Type scale (semantic names):
- Display (empty state h1): 30px, weight 650, tracking -0.03em, line-height 1.2
- Section (modal h2): 18px, weight 600, tracking -0.02em
- Body (messages, composer): 15.5px, line-height 1.65 for assistant text,
  1.55 for user bubbles
- UI (buttons, sidebar items): 14px, weight 550 for primary actions
- Caption (hints, usage, key state): 12 to 13px, muted or faint
- Code: 13px mono, line-height 1.55; inline code 0.86em

Measure: assistant text caps at the 768px column, about 70 characters at
15.5px. Headings use `text-wrap: balance`. Numbers that change (token
usage) use `font-variant-numeric: tabular-nums`.

## Layout language

- App shell: flex row, sidebar 280px fixed, main column flexes. Height
  100dvh, internal scroll only, `overflow-x: clip` on html and body.
- One centered column, 768px max, 24px gutters (16px on mobile). Every
  screen aligns to the same left and right edges.
- Sidebar is a quiet index: wordmark, New chat, search, Recent list,
  footer with Settings, theme, key state. No section icons, no badges.
- Topbar: 57px, hairline bottom rule, model name left, Share right.
- Composer: 16px radius box, 1px strong border, textarea on top, row
  below with hint left and round send button right. Send is the only
  filled control on the screen.
- Radius scale: pill 999, panel 16, surface 12, code 10, control 8.
  Concentric radii on nested elements: outer radius equals inner radius
  plus padding.
- Spacing: 8px inside groups, 16px or more between groups, 28px between
  messages, 24px top padding on the chat column.
- Mobile at 768px and below: sidebar becomes a drawer with scrim, menu
  button appears, composer hint and the `Ctrl K` hint hide, user bubbles
  widen to 92 percent.

## Motion and animation plan

Rule: motion answers an action or a state change. Nothing moves on load
except the one thing that needs to: the streaming caret. No staggered
entrances, no scroll reveals, no hover lifts, no shimmer.

| Moment | Motion | Timing |
|---|---|---|
| New message arrives | Fade and rise 4px, once | 200ms ease-out |
| Reply streams in | Block caret blinks at the text end while tokens arrive | 530ms step blink, caret removed when done |
| Thinking state | Three dots cycle, 1.2s loop, stops the moment text arrives | opacity only |
| Send button press | Scale 0.96 | 100 to 160ms |
| Hover on icon buttons, chips, sidebar items | Background color only | 150ms ease |
| Focus | 2px outline, offset 2px, appears instantly | 0ms |
| Modal open | Fade and rise 4px | 180ms ease-out |
| Toast | Rise 8px and fade | 180ms ease |
| Mobile drawer | Slide from left, scrim fades | 200ms ease |
| Stop button appears | Fade in place, no layout shift | 150ms ease |
| Code copy feedback | Label swaps to Copied, back after 1.5s | text only, plus a 150ms color step |

Keyboard-initiated actions never animate: Ctrl K new chat, Esc close,
Enter send. All animations use `transform` and `opacity` only, never
`transition: all`, never width, height, top or left. Every animation has a
`prefers-reduced-motion: reduce` fallback that kills motion and leaves
content visible. The caret is the one new animation wave 3 adds; the
typing indicator replaces the static "Thinking…" line.

## Detail states

- Empty state: mark, "Ask anything.", one plain sentence, three suggestion
  chips that fill the composer on tap. With no key, the sentence points to
  Settings and says the key is free.
- No key, mid-chat: a bordered box that says an API key is needed, with
  Open Settings and Get a free key. Never a fake reply.
- Loading: typing dots in the message body, send disabled, stop button
  shown. Layout matches the final message layout so nothing jumps.
- Streaming: text renders token by token with the caret at the end.
  Scroll follows only while the user is near the bottom.
- Stopped reply: partial text kept, with a hairline-noted line that says
  the reply stopped and the text above is partial.
- Error: bordered box in danger red, plain words from Google's error, a
  retry path that opens Settings. Failed replies are named, not dropped,
  in shared Markdown.
- History cap: when older turns are left out of a reply, a toast says so
  plainly. Cap is 40 messages.
- Timeout: 60 seconds with no answer ends in a plain message, not a stall.
- Search with no match: "No chats match that search." with the query kept
  in the field.
- Empty history: "No chats yet. Start one below - it saves here
  automatically."
- Delete: two-step confirm on the button itself, 3 second arm window.
- Erase all: same two-step pattern in Settings.
- Key format warning: inline under the key field when a saved key does not
  start with AIza. Saves anyway, warns only.
- Forms: every input has a visible label, placeholder shows an example
  pattern, errors sit under their own field, first invalid field takes
  focus on submit.
- Buttons: one primary style (filled accent), one secondary (bordered),
  one danger (red text and border, used only for erase). One label per
  action everywhere: Send, Stop generating, New chat, Share, Save,
  Erase all chats, Copy, Regenerate.
- Tables: none in the app. Token usage is one mono line under the reply.
- Toasts: one line, bottom center, 2.6 seconds, polite live region.

## Wave 3 changes to make

1. Streaming caret: add a caret element at the end of the live reply body
   while streaming, remove it on completion. CSS blink, disabled under
   reduced motion. Needs a small app.js change plus a regression test
   that the caret element exists during streaming and is gone after.
2. Typing indicator: replace the static "Thinking…" text with three
   cycling dots (opacity keyframes, 1.2s). Same class name, no layout
   change.
3. Stop button: fade in place instead of appearing instantly, and keep it
   out of layout while hidden (the wave 2 fix for the `hidden` override
   stays).
4. Sidebar item hover: already background only. Check the rename input
   keeps the 8px radius and the strong border, and that focus is visible
   while renaming.
5. Composer focus: border color steps from strong to faint on focus-within.
   Already present. Verify the transition lists only `border-color`.
6. Modal: keep the 180ms enter. Check the backdrop click area and the
   focus trap still work after any change.
7. Toast: keep 180ms. Verify it never covers the composer on a 390px
   screen (bottom 92px already accounts for it).
8. Copy feedback on code blocks: already swaps label text. Add a 150ms
   color step so the change is visible, not only textual.
9. Reduced motion: audit every animation against the media query. The
   existing blanket rule sets durations to 0.01ms; verify the caret and
   dots also rest, and that nothing stays hidden.
10. Contrast recheck: remeasure faint on surface in both themes (wave 2
    found 4.3:1, a fail). Faint stays off surfaces; confirm no new faint
    text lands on a surface.

## Logic

Logic stays intact. If a defect turns up while reading or testing, fix it
with a regression test that fails on the base.

Test count check, resolved 1 December 2026: the README said 100 tests
across 18 suites and the tree held 9 test files. `npm test` on the base
reported 100 tests and 18 suites, so the README was right: the 18 suites
are the `describe` blocks inside the 9 files. Wave 3 adds
`tests/wave3.test.js` with 12 tests in 3 suites, so the suite now reports
112 tests and 21 suites, all passing. No correction needed beyond this
paragraph.

Candidate checks from the read-only review, to confirm by running:
- The `.composer-stop[hidden]` override still holds after any CSS edit.
- The `msg-in` keyframe still fires once per message, not on re-render.

## Detectors and checks

- Impeccable: `~/.agents/skills/impeccable/scripts/impeccable detect <path>`
  (platform web). Clear all P0 and P1 findings.
- Unslop: `node ~/.agents/skills/unslop-anything/scripts/detect.js` (33
  rules). Clear its findings.
- Hallmark sloplint if available: `node ~/.agents/skills/hallmark/scripts/sloplint.mjs`.
- Slop count per screen (Uizze): accent hues 1, radii outside scale 0,
  emoji in nav/buttons/headings 0, gradients without a brand reason 0,
  duplicate labels for one action 0, one grey family, one accent.
- `npm test` green, build green (no build step; `npm start` serves).
- Screenshots: every screen at 1440 and 390, before and after where the
  layout changed, under `docs/redesign/wave3/screenshots/`, via
  `scripts/wave3-shots.mjs` (`before` and `after` runs). Local only,
  never pushed. Headless Chrome over file:// with the WebGL policy file.
  The streaming and typing states are staged in the shot script by
  injecting the same DOM the app creates while a reply streams; they are
  labelled staged in the screenshot list below.
- Secret scan before pushing: `~/workspace/push-helper/scan_secrets.py`
  with newline-delimited paths. Push manifest uses NUL-delimited paths
  ending in NUL. Read `~/workspace/push-helper/` drivers first.
- Commit directly to main with a natural human-written message. No pull
  request. Verify the new head live with the GitHub connector CLI
  `list_commits` for `sivasaiboggu/grok-replica`.

## Rules not applied, and why

- scroll-world: paid backends, needs Siva's approval. Not used.
- ThinkUI: needs Siva's account key. Not used.
- Stitch MCP: not configured. Not used.
- Uizze paid reference library: not bought. Only the free slop-count
  rules were used.
- Taste skill photo-led moments and shader effects: this is a tool, not a
  marketing page. No photographs, no WebGL, no hero. The dealt moment is
  the streaming caret, which is the product itself.
- Hallmark floor rule 12 (hero visible at 1280x800) and rule 13 (80 words
  a screen): written for landing pages. This is an Operate-mode app
  surface, so the chat column and its states are the measure instead.
- Anthropic default 2 (near-black with acid-green accent): the brief pins
  true black with white only, so no signal color was introduced.

## Actuals (fill in after the build)

- New main head SHA: 76a802113a95fcbb8b9609f6e0f333c5a6078b9c
- Tests: `npm test` reports 112 tests, 21 suites, 112 pass, 0 fail. Base
  was 100 tests and 18 suites; wave 3 adds 12 tests in 3 suites
  (`tests/wave3.test.js`), including a guard that every border radius in
  `styles.css` sits on the scale 999/16/12/10/8.
- Impeccable: `impeccable detect .` reports 0 findings after two waivers
  recorded in `index.html` with reasons: Inter is pinned by the brief as
  the one typeface, and the typing dots show live generation state with an
  accessible name and stop the moment text arrives. Both were severity
  warning; the only error-severity rules (script error on load, content
  hidden at rest) never fired. The live URL scan could not run on this VM:
  Chrome blocks the loopback target with
  `ERR_BLOCKED_BY_LOCAL_NETWORK_ACCESS_CHECKS`, so the parsed-page rules
  were covered instead by the screenshots (no script error, content
  renders at both widths) and by measuring every contrast pair by hand
  below.
- Unslop: `detect.js . --platform web` reports 0 findings in 12 files.
  Its one minor finding (status-dot on the typing dots) is silenced with
  the skill's own inline ignore comment on the rule, with the reason in
  the comment: the dots show live generation state, not decoration.
- Hallmark sloplint: `sloplint.mjs index.html styles.css --scope app`
  reports 0 FAIL, 0 WARN, 9 WAIVED. The waivers are the wave 2 ones in
  the CSS header (pure black and white as the pinned identity; the
  code-block margin locked by a layout test). One WARN was fixed in wave
  3: three straight apostrophes in the Settings and About copy are now
  curly.
- Contrast recheck, measured by hand from the token values: every live
  text pair passes AA at 4.5:1. Dark text on page 17.94:1, muted 7.46:1,
  faint 4.62:1; light text on page 18.88:1, muted 5.05:1, faint 4.57:1;
  danger 5.37:1 dark and 5.45:1 light. Faint on a surface measures
  4.28:1, a fail, but no faint text sits on a surface anywhere: the
  sidebar background is the page color, the composer foot and message
  usage sit on the page, so the pair has no live instance.
- Slop counts per screen (empty, chat, streaming, at 1440 and 390, dark
  and light): accent hues 1 (white, plus danger red as a status color
  only), radii outside the scale 0, emoji in nav/buttons/headings 0,
  gradients without a brand reason 0 (the composer fade is the one
  documented functional gradient), duplicate labels for one action 0,
  one grey family, one accent. Two radius outliers were fixed in wave 3
  to reach 0: inline code was 5px, now 8px, and the three 50% circles
  (typing dot, send and stop buttons) are now 999px, which renders the
  same on square elements.
- Screenshots: 14 files under `docs/redesign/wave3/screenshots/`,
  local only, never pushed. Before and after at 1440 and 390, dark and
  light, for the empty state and the sample chat, plus staged streaming
  states (after only): `after-1440-streaming-dark.png` and
  `after-390-streaming-dark.png`, which stage the exact DOM the app
  builds while a reply streams (block caret at the end of the live
  reply, three typing dots in a fresh assistant message). Every shot
  reports `overflowX: false`. The first screenshot run was contaminated:
  three shots showed the Atlas app instead of this one, because the shot
  script shared Chrome debug port 9227 with the parallel atlas-agent
  worker and picked the first page target. Fixed by giving this project
  port 9237, picking the page target whose URL contains grok-replica,
  and checking `document.title` after every navigation; all 14 shots
  were retaken after the fix and read back by eye.
