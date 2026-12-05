# Grok Replica

A study clone of a Grok-style chat app. A night desk as a broadsheet:
ink blue, Libre Caslon Text headlines, IBM Plex Mono throughout, sharp
2px corners, a real night-desk photograph with one lamp on, and the
chat as a paper sheet laid over the desk. It is **not Grok and not
xAI**, and it says so on every screen.

Replies come from **Google Gemini**, using your own free API key. The app
ships with no key and never fakes a reply: without a key it tells you
plainly that a key is needed and where to get one.

## Run it

No build step. Open `index.html` in a browser, or serve the folder:

```bash
npm start        # python3 -m http.server 8000, then open http://localhost:8000
```

GitHub Pages-ready: the repo root is the site. The code is pushed to
`sivasaiboggu/grok-replica` on `main`; enable Pages (Settings → Pages →
Deploy from a branch → `main`, `/(root)`) to put it live.

## First use (what Siva must supply)

1. Open **Settings** (bottom-left).
2. Paste a **free Gemini API key** from
   [Google AI Studio](https://aistudio.google.com/apikey) (free tier, no card).
3. Save. The key is stored only in this browser's local storage.

That is the only thing needed. No account, no server, no payment.

## What works

- **Streaming chat** with Gemini (`streamGenerateContent`, SSE). Text
  appears as it arrives; token counts show under each reply when Google
  reports them (real numbers, not estimates). A reply stopped mid-way
  keeps its partial text and says so plainly. History sent to the model
  is capped at the 40 most recent messages; when older turns are left
  out, the app says so. A request that hangs for 60 seconds times out
  with a plain message instead of stalling.
- **Markdown replies**: headings, bold/italic, links, lists, blockquotes,
  fenced code blocks with a language label and a working Copy button.
  All model output is HTML-escaped before rendering.
- **Stop generating** (AbortController), **regenerate** the last reply,
  **copy** any reply, **share** copies the chat as Markdown. A failed
  reply is named in the shared text instead of dropped.
- **Sidebar history**: new chat, rename (inline), delete (two-step
  confirm), search across titles and message text. Everything persists
  in localStorage. A manual rename survives the first user message, and
  deleting a chat opens the most recently updated one next.
- **Model**: Gemini 3.8 Flash - Google's current Flash model, and the
  only one offered. The model lives in one place (`src/model.js`); there
  is no picker. If the model is unavailable for your key, or the key
  is wrong, or quota is hit, the app shows Google's real error in plain
  words - it never invents an answer. The key is sent in the
  `x-goog-api-key` header, never in the URL.
- **Settings** warns when a saved key does not look like a Gemini key
  (they start with `AIza`) without blocking the save, and the Settings
  dialog keeps keyboard focus inside it until it closes.
- **Keyboard**: `Ctrl/⌘ K` new chat, `Enter` send, `Shift+Enter` newline,
  `Esc` closes Settings / stops a reply / closes the mobile sidebar.
- **Dark first, light mode too**, same quality both ways. Mobile drawer
  sidebar at 390px.
- **Landing page** (`landing.html`): plain words, a working preview
  (pick a question, send it, and it lands in the real app's composer),
  three features, an honest FAQ, and a closing call to open the desk.
- **About page** (`about.html`): the same desk photo, a scroll film in
  plain JavaScript (the camera moves into the lamp, the night deepens,
  a line draws itself from the lamp to the book), a switch that turns
  the lamp glow off and on, and three plain chapters about what the
  app is.
- **Lamp glow** (`src/lamp-glow.js`): the desk photo is lit by one lamp
  through a slow, subtle WebGPU shader layer (shaders.com, vendored in
  `vendor/shaders.bundle.js`, telemetry off): a radial gradient in ink
  blue plus film grain. Where WebGPU cannot present - headless Chromium
  on this machine, for one - a CSS radial glow plus SVG grain underneath
  looks the same, so the photo never loses its light.
- **No AI-slop tells**: no sparkle emoji, no gradient orbs, no
  "seamless / supercharge / elevate" copy. Plain human words throughout.
  The one gradient in the app is the lamp glow; the one fade is the
  composer's, from the page background to clear.

## Files

| Path | What it is |
| --- | --- |
| `index.html` | Shell: sidebar, chat, composer, Settings modal |
| `landing.html` | Front page: hero, preview, features, FAQ, closing call |
| `about.html` | About page: photo hero, scroll film, glow switch, chapters |
| `styles.css` | Tokens, layout, dark + light |
| `landing.css` | Landing page styles |
| `about.css` | About page styles |
| `tokens.json` | Design tokens + palette + references |
| `src/markdown.js` | Safe Markdown renderer (escape-first) |
| `src/store.js` | Conversation store (localStorage, testable) |
| `src/gemini.js` | Gemini streaming client + plain-language errors |
| `src/model.js` | Single source of truth for the model (`gemini-3.8-flash`) |
| `src/keycheck.js` | Gemini key shape check (warning only, never blocks) |
| `src/clipboard.js` | Copy that reports real success or failure |
| `src/share.js` | Chat to Markdown (failed and stopped replies named) |
| `src/lamp-glow.js` | Desk photo + lamp glow (shaders.com layer over CSS fallback) |
| `src/landing.js` | Landing preview wiring |
| `src/about.js` | About scroll film + glow switch |
| `src/app.js` | UI wiring |
| `vendor/shaders.bundle.js` | Vendored shaders.com 5.0.0 (MIT), WebGPU glow + grain |
| `tests/*.test.js` | `node --test` suites |
| `scripts/shots.mjs` | Headless-Chrome screenshots (CDP, file://) |
| `scripts/wave10-shots.mjs` | Wave 10 verification shots (Playwright, http://) |
| `screenshots/*.png` | Desktop 1280px + mobile 390px, dark + light |
| `docs/redesign/console/` | Redesign report + before/after screenshots |
| `docs/redesign/wave10/` | Wave 10 redesign report |

## Tests

```bash
npm test
```

**173 tests, 173 pass, 0 fail** - markdown (escaping, code blocks, lists,
links, headings, fence languages), store (CRUD, search, persistence
round-trip, corrupt storage, manual rename kept, delete target, stopped
flag), Gemini client (SSE parsing incl. split chunks, error mapping
for wrong key / missing model / rate limit, abort, no-key refusal, model
list, request body without a duplicated final turn, empty reply, text
kept with an error, 60s timeout, network error mapping, header-only key,
40-message history cap), clipboard (real success and failure), key shape
warning, model single source, share (failed and stopped replies), copy
guard (no emoji, no banned marketing words, affiliation disclaimer
present), layout guards (viewport, no 100vw, mobile breakpoint,
all wired ids, chat column applied to #chatRoot, code blocks capped to the
column with an internally scrolling pre, the model label names the one
live model, Share button says what it copies), and the Wave 10 guards:
broadsheet tokens, 2px corners, the real desk photograph with its credit
and ink-ground fallbacks, the lamp glow (vendored shaders layer, CSS
fallback, glow switch), the landing page and its preview carry-over, the
About scroll film and its reduced-motion still, and no em-dashes anywhere
in the writing.

The console redesign and the 20 logic fixes from 1 December 2026 are
written up defect by defect in `docs/redesign/console/README.md`,
with detector outputs, before/after screenshots and browser-probe
results.

Three real bugs were found and fixed during verification:

1. The stop button showed while idle - the `.composer-stop` CSS
   `display: inline-flex` overrode the `hidden` attribute.
2. The sidebar close button showed on desktop - it is now mobile-only.
3. The faint grey (`--faint`) was below WCAG AA for text in both themes;
   it was lightened to pass (see contrast table). In Wave 10 the light
   faint was darkened again, to #5a6575, after a fresh check put it at
   3.91:1; it now measures 5.34:1 on the paper background.

Wave 10 verification found and fixed three more:

4. The empty-state photo plate collapsed to zero height when the photo
   failed to load, leaving only a hairline. The plate and the film plate
   now hold a 16:9 shape on their ink ground, and a photo that fails to
   load hides itself instead of showing a broken-image icon.
5. The About scroll film drew its route as dashes: the SVG was stretched
   with `preserveAspectRatio="none"` and a non-scaling stroke. The
   viewBox now matches the 16:9 plate, so the route draws as one line.
6. The landing topbar sat over the night hero in both themes, but its
   words used theme text, so in light mode they went dark on dark. The
   hero topbar now always uses night colours.

## Screenshots

Wave 10 shots are rendered by `scripts/wave10-shots.mjs` (Playwright
over `http://`, so module scripts load), zero horizontal overflow at
1440px, 768px and 390px (measured in the script, `overflowX: false`),
dark and light, landing + empty state + sample chat + About film
checkpoints. The shots live in `.scratch/shots/` and are not committed.

The chat screenshots use a sample conversation seeded by the shot script
only (titled "Sample chat"); the app itself contains no sample data.

Note: headless Chrome on this machine cannot reach external HTTPS, so
the Google Fonts and the Pexels photo do not load in these renders; the
shots show the fallback fonts and the ink ground with the lamp glow.
The photo itself was verified by curl (HTTP 200, image/jpeg, 1600x900)
and the glow composition was verified against a local copy of the photo.

Before/after pairs for the 1 December 2026 console redesign, at 1440,
768, 390 and 320px, dark and light, are kept with the full report in
`docs/redesign/console/` (the PNG files stay in the working copy;
snapshot pushes carry text only).

## Contrast table (WCAG AA, normal text needs 4.5:1, measured 4 Dec 2026)

| Pair | Light | Dark | Pass |
| --- | --- | --- | --- |
| Text on sheet | #1b2436 / #fffdf6, 15.26:1 | #ede8da / #1a2130, 13.15:1 | Yes |
| Muted on paper | #4c5870 / #f7f3ea, 6.46:1 | #a9b0be / #1a2130, 7.39:1 | Yes |
| Faint on paper | #5a6575 / #f7f3ea, 5.34:1 | #8a93a6 / #1a2130, 5.22:1 | Yes |
| Accent on paper | #22427a / #f7f3ea, 8.91:1 | #8aa7d6 / #12161f, 7.39:1 | Yes |

## Honest limits

- **No key is bundled.** Without your free Gemini key, the app cannot
  chat - by design. It never shows a canned "demo" answer as if it were
  real.
- **The model is `gemini-3.8-flash`, Google's current Flash model.**
  The older Flash and Pro names (`gemini-2.5-flash`, `gemini-2.0-flash`,
  `gemini-2.5-pro`) are retired and no longer offered, and a saved
  setting naming one of them falls back to the current model. Live
  availability still depends on your key and quota. A 404 surfaces as
  a plain message telling you to check the key. No live call was made
  from this machine (no key exists here).
- **The key lives in the browser.** It is sent to Google's API with each
  request (that is how client-side Gemini apps work). Do not paste a key
  you use for anything else; a free AI Studio key is the right one.
- **Chats live in one browser only.** No sync, no account, no server.
  Clearing browser data erases them; "Erase all chats" in Settings does
  the same on purpose.
- **Fonts come from Google Fonts** (Libre Caslon Text + IBM Plex Mono).
  Offline they fall back to Georgia and system mono; everything still
  works.
- **The desk photograph comes from Pexels** (Yury Rymko, photo 2168382,
  `images.pexels.com`). If it fails to load, the ink ground and the lamp
  glow hold the layout and the photo hides itself.
- **The lamp glow's WebGPU layer does not present in headless Chromium
  on this machine** (the API succeeds and reports no error, but the
  canvas stays transparent). The CSS glow plus SVG grain underneath is
  the visible treatment there; in a real browser the vendored shaders.com
  layer mounts over it. The full finding is in `docs/redesign/wave10/`.
- **Pushed to GitHub** (`sivasaiboggu/grok-replica`, `main`). Pages is not
  enabled yet - Siva must enable it in Settings → Pages.

## Launch checklist

- [x] Tests 173/173 green
- [x] Desktop 1440px, tablet 768px + mobile 390px, zero overflow, eyeballed
- [x] Dark + light, same quality
- [x] Copy guard clean (no emoji, no clichés, disclaimer present)
- [x] No dead buttons, no placeholder features
- [ ] Siva adds his free Gemini key in Settings and sends one real message
- [ ] Siva enables Pages on the `grok-replica` repo
- [ ] Siva tries it on his phone (390px) for real
- [ ] Siva looks at the chosen desk photo (warm gold lamp, cooled by the
      ink-blue glow) and says it is the right one

## Risks

- Google may rename or retire a model. The app then shows the real
  404 and the fix is a one-line model-list change.
- Free-tier quota (429) is per key; heavy use needs a paid key or waits.

## Top 10 v2 ideas

1. Code syntax highlighting (Shiki, lazy-loaded) instead of plain mono.
2. LaTeX math rendering (KaTeX) for study questions.
3. Image input (Gemini vision) - paste or upload a photo to ask about it.
4. Voice input via the Web Speech API, with a plain transcript shown.
5. Export a chat as a file (.md download).
6. System prompt per chat ("Explain like I'm 12", "Be terse").
7. Token-cost estimate per chat from real usage data.
8. Search that jumps to the matching message inside the chat.
9. Pinned chats.
10. A tiny local proxy option so the key never leaves Siva's own machine.
