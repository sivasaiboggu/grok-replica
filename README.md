# Grok Replica

A study clone of a Grok-style chat app. First light over the roofs:
deep teal, Bricolage Grotesque throughout, round 16px corners, a real
sunrise photograph, and the chat on morning paper. It is **not Grok
and not xAI**, and it says so on every screen.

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
- **Landing page** (`landing.html`): plain words, a two-column hero
  (words on the left, the real sunrise photograph on the right), a
  working preview (pick a question, send it, and it lands in the real
  app's composer), three features, an honest FAQ, and a closing call
  to start asking.
- **About page** (`about.html`): the same sunrise photo, a scroll film
  in plain JavaScript (the camera moves into the window, the light
  rises, a line draws itself from the window to the desk), a switch
  that turns the first light off and on, and three plain chapters
  about what the app is.
- **First light** (`src/dawn.js`): the sunrise photo carries one thin
  teal line that climbs to the horizon once, over a soft teal wash and
  a faint grain. Plain CSS only, no GPU layer, so the light looks the
  same in every browser, including headless Chromium on this machine.
- **No AI-slop tells**: no sparkle emoji, no gradient orbs, no
  "seamless / supercharge / elevate" copy. Plain human words throughout.
  The two gradients in the app are the dawn wash and the composer's
  fade, from the page background to clear.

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
| `src/dawn.js` | Sunrise photo + first light (plain CSS wash, line, grain) |
| `src/landing.js` | Landing preview wiring |
| `src/about.js` | About scroll film + light switch |
| `src/app.js` | UI wiring |
| `tests/*.test.js` | `node --test` suites |
| `scripts/shots.mjs` | Headless-Chrome screenshots (CDP, file://) |
| `scripts/wave11-shots.mjs` | Wave 11 verification shots (CDP, file://, 1440/768/390) |
| `screenshots/*.png` | Desktop 1280px + mobile 390px, dark + light |
| `shots/wave11-before/` | Wave 11 before shots (1440/768/390, not committed) |
| `shots/wave11-after/` | Wave 11 after shots (1440/768/390, not committed) |
| `docs/redesign/console/` | Redesign report + before/after screenshots |
| `docs/redesign/wave10/` | Wave 10 redesign report |
| `docs/redesign/wave11/` | Wave 11 redesign report |

## Tests

```bash
npm test
```

**178 tests, 178 pass, 0 fail** - markdown (escaping, code blocks, lists,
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
live model, Share button says what it copies), and the Wave 11 guards:
first-light tokens, 16px corners with pill buttons, the real sunrise
photograph with its credit and teal-ground fallbacks, the first light
(plain CSS wash, climbing line, grain, light switch), the landing page
and its preview carry-over, the About scroll film and its reduced-motion
still, and no em-dashes anywhere in the writing.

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

Wave 11 verification found and fixed two more:

7. The preview "New chat" link on the landing page was invisible: its
   dark text lost to `.landing a`, which sets links to inherit, so the
   words vanished into the filled-paper pill. The rule is now
   `.mini-side .mini-new`, which beats the inherited colour, and a test
   pins it.
8. The dark faint grey and the dark danger red sat just under WCAG AA
   on the surface tone (4.36:1 and 4.49:1), and the "Ctrl K" hint at
   0.6 opacity read 4.37:1 on the filled-paper button. Faint is now
   #8A968D, danger is #F4706A, and the hint sits at 0.75 opacity.

## Screenshots

Wave 11 shots are rendered by `scripts/wave11-shots.mjs` (CDP over
`file://`), zero horizontal overflow at 1440px, 768px and 390px
(measured in the script, `overflowX: false`), dark and light, landing +
empty state + sample chat + About film checkpoints. The shots live in
`shots/wave11-before/` and `shots/wave11-after/` and are not committed.

The chat screenshots use a sample conversation seeded by the shot script
only (titled "Sample chat"); the app itself contains no sample data.

Note: headless Chrome on this machine cannot reach external HTTPS, so
the Google Fonts and the Pexels photo do not load in these renders; the
shots show the fallback fonts and the teal ground with the first light.
The photo itself was verified by curl (HTTP 200, image/jpeg) and the
light was verified live in the browser: the line finishes at 38% of the
plate, the film wash lifts from 0.4 to 0, the route draws fully, and the
light switch works.

Before/after pairs for the 1 December 2026 console redesign, at 1440,
768, 390 and 320px, dark and light, are kept with the full report in
`docs/redesign/console/` (the PNG files stay in the working copy;
snapshot pushes carry text only).

## Contrast table (WCAG AA, normal text needs 4.5:1, measured 5 Dec 2026)

| Pair | Light | Dark | Pass |
| --- | --- | --- | --- |
| Text on sheet | #20302a / #fffdf6, 13.60:1 | #f0ebdd / #182622, 13.17:1 | Yes |
| Muted on paper | #5a665e / #f8f3e6, 5.42:1 | #a9b3a8 / #101b17, 8.14:1 | Yes |
| Faint on paper | #5f6a62 / #f8f3e6, 5.09:1 | #8a968d / #101b17, 5.73:1 | Yes |
| Accent on paper | #0e5a51 / #f8f3e6, 7.29:1 | #7fc4b6 / #101b17, 8.79:1 | Yes |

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
- **Fonts come from Google Fonts** (Bricolage Grotesque).
  Offline it falls back to Avenir Next, Segoe UI and system sans;
  everything still works.
- **The sunrise photograph comes from Pexels** (Helder Sato, photo
  8454560, `images.pexels.com`). If it fails to load, the deep teal
  ground and the first light hold the layout and the photo hides itself.
- **The first light is plain CSS, not WebGPU.** There is no GPU layer
  to fail: the wash, the climbing line and the grain are drawn by the
  browser in every environment, including headless Chromium here.
- **Not pushed to GitHub yet.** Wave 11 is committed locally on `main`
  only, for Siva to look at first. Pages is not enabled yet - Siva must
  enable it in Settings → Pages.

## Launch checklist

- [x] Tests 178/178 green
- [x] Desktop 1440px, tablet 768px + mobile 390px, zero overflow, eyeballed
- [x] Dark + light, same quality
- [x] Copy guard clean (no emoji, no clichés, disclaimer present)
- [x] No dead buttons, no placeholder features
- [x] Impeccable detect clean (0 findings after 12 fixed or waived)
- [ ] Siva adds his free Gemini key in Settings and sends one real message
- [ ] Siva enables Pages on the `grok-replica` repo
- [ ] Siva tries it on his phone (390px) for real
- [ ] Siva looks at the chosen sunrise photo (first light over the roofs)
      and says it is the right one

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
