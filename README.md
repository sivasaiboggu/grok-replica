# Grok Replica

A study clone of a Grok-style chat app. Warm dark, minimal, fast - a
late-night study desk: warm brown-black canvas, warm paper text, one
lamp amber accent, IBM Plex Mono throughout, one centered column. It
is **not Grok and not xAI**, and it says so on every screen.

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
- **No AI-slop tells**: no sparkle emoji, no gradient orbs, no
  "seamless / supercharge / elevate" copy. Plain human words throughout.

## Files

| Path | What it is |
| --- | --- |
| `index.html` | Shell: sidebar, chat, composer, Settings modal |
| `styles.css` | Tokens (OKLCH + hex fallbacks), layout, dark + light |
| `tokens.json` | Design tokens + palette + references |
| `src/markdown.js` | Safe Markdown renderer (escape-first) |
| `src/store.js` | Conversation store (localStorage, testable) |
| `src/gemini.js` | Gemini streaming client + plain-language errors |
| `src/model.js` | Single source of truth for the model (`gemini-3.8-flash`) |
| `src/keycheck.js` | Gemini key shape check (warning only, never blocks) |
| `src/clipboard.js` | Copy that reports real success or failure |
| `src/share.js` | Chat to Markdown (failed and stopped replies named) |
| `src/app.js` | UI wiring |
| `tests/*.test.js` | `node --test` suites |
| `scripts/shots.mjs` | Headless-Chrome screenshots (CDP, file://) |
| `screenshots/*.png` | Desktop 1280px + mobile 390px, dark + light |
| `docs/redesign/console/` | Redesign report + before/after screenshots |

## Tests

```bash
npm test
```

**100 tests, 100 pass, 0 fail** - markdown (escaping, code blocks, lists,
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
live model, Share button says what it copies).

The console redesign and the 20 logic fixes from 1 December 2026 are
written up defect by defect in `docs/redesign/console/README.md`,
with detector outputs, before/after screenshots and browser-probe
results.

Three real bugs were found and fixed during verification:

1. The stop button showed while idle - the `.composer-stop` CSS
   `display: inline-flex` overrode the `hidden` attribute.
2. The sidebar close button showed on desktop - it is now mobile-only.
3. The faint grey (`--faint`) was below WCAG AA for text in both themes;
   it was lightened to pass (see contrast table).

## Screenshots

All rendered in headless Chrome over `file://`, zero horizontal overflow
at 1280px and 390px (measured in the shot script, `overflowX: false`):

- `screenshots/desktop-empty.png` - empty state, dark
- `screenshots/desktop-chat.png` - sample chat with Markdown + code, dark
- `screenshots/desktop-light-chat.png` - same chat, light
- `screenshots/mobile-empty.png` - empty state, 390px
- `screenshots/mobile-chat.png` - sample chat, 390px
- `screenshots/mobile-light-chat.png` - sample chat, light, 390px

The chat screenshots use a sample conversation seeded by the shot script
only (titled "Sample chat"); the app itself contains no sample data.

Before/after pairs for the 1 December 2026 console redesign, at 1440,
768, 390 and 320px, dark and light, are kept with the full report in
`docs/redesign/console/` (the PNG files stay in the working copy;
snapshot pushes carry text only).

## Contrast table (WCAG AA, normal text needs 4.5:1)

| Pair | Dark | Light | Pass |
| --- | --- | --- | --- |
| Text on background | #ededed / #000000 ≈ 17.9:1 | #111111 / #ffffff ≈ 18.9:1 | Yes |
| Muted on background | #9a9a9a / #000000 ≈ 7.5:1 | #6f6f6b / #ffffff ≈ 5.0:1 | Yes |
| Muted on surface | #9a9a9a / #0d0d0d ≈ 6.9:1 | #6f6f6b / #f7f7f5 ≈ 4.7:1 | Yes |
| Faint on background | #767676 / #000000 ≈ 4.6:1 | #767670 / #ffffff ≈ 4.6:1 | Yes |
| Faint on surface | #767676 / #0d0d0d ≈ 4.3:1 | #767670 / #f7f7f5 ≈ 4.3:1 | No |
| Accent button | #000000 on #ffffff ≈ 21:1 | #ffffff on #111111 ≈ 18.9:1 | Yes |

Faint fails on the surface colour, so placeholders, hints and field
hints use muted instead. Faint itself is unchanged: it passes on the
page background, where it is still used.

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
- **Fonts come from Google Fonts** (Inter + JetBrains Mono). Offline they
  fall back to system fonts; everything still works.
- **Pushed to GitHub** (`sivasaiboggu/grok-replica`, `main`). Pages is not
  enabled yet - Siva must enable it in Settings → Pages.

## Launch checklist

- [x] Tests 100/100 green
- [x] Desktop 1280px + mobile 390px, zero overflow, eyeballed
- [x] Dark + light, same quality
- [x] Copy guard clean (no emoji, no clichés, disclaimer present)
- [x] No dead buttons, no placeholder features
- [ ] Siva adds his free Gemini key in Settings and sends one real message
- [ ] Siva enables Pages on the `grok-replica` repo
- [ ] Siva tries it on his phone (390px) for real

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
