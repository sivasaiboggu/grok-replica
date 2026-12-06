// Grok Replica - wave 4 guards: the first-light palette, the one face
// (Bricolage Grotesque throughout), deep teal used for Send, the
// streaming caret, the G marks and the first-light line, plain-words
// copy, and the wave 4 motion set. Source-level checks, the same style
// as tests/layout.test.js: the app has no DOM in node.
// Wave 11: the palette is deep teal on morning paper, not ink blue on
// a night desk, and the corners are round 16px with pill buttons.
// Run: npm test (node --test tests/*.test.js)
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url)) + '/..';
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

describe('wave 4 palette', () => {
  const css = read('styles.css');
  const tokens = JSON.parse(read('tokens.json'));

  it('pins the first-light palette from the brief', () => {
    assert.equal(tokens.design.palette.dark.bg, '#101b17');
    assert.equal(tokens.design.palette.dark.surface, '#182622');
    assert.equal(tokens.design.palette.dark.text, '#f0ebdd');
    assert.equal(tokens.design.palette.dark.accent, '#7fc4b6');
    assert.equal(tokens.design.palette.dark.muted, '#a9b3a8');
    assert.equal(tokens.design.palette.dark.border, '#2a3d34');
    assert.equal(tokens.design.palette.light.accent, '#0e5a51');
    assert.equal(tokens.design.palette.light.bg, '#f8f3e6');
    for (const [key, value] of Object.entries({
      '--bg': '#101b17', '--surface': '#182622', '--text': '#f0ebdd',
      '--accent': '#7fc4b6', '--muted': '#a9b3a8', '--border': '#2a3d34',
    })) {
      assert.ok(css.includes(`${key}: ${value};`), `CSS token ${key} is not ${value}`);
    }
  });

  it('keeps every color behind a token, with no literal outside the token block', () => {
    const withoutComments = css.replace(/\/\*[\s\S]*?\*\//g, '');
    const tokenBlock = withoutComments.slice(withoutComments.indexOf(':root {'), withoutComments.indexOf('[data-theme="light"] {') + 2000);
    const rest = withoutComments.replace(tokenBlock, '');
    assert.ok(!/#[0-9a-f]{3,6}/i.test(rest), 'a literal hex color sits outside the token block');
    assert.ok(!/oklch\(/i.test(rest), 'an oklch color sits outside the token block');
  });

  it('has no purple-blue gradient, violet, or indigo anywhere', () => {
    const css = read('styles.css');
    const html = read('index.html');
    assert.ok(!/violet|indigo|purple|#7c3aed|#6366f1|#8b5cf6/i.test(css + html), 'a violet or indigo value is in the page');
    assert.ok(!/linear-gradient\([^)]*(270deg|to right|to bottom)[^)]*#(?:6|7|8)[0-9a-f]{5}/i.test(css), 'a blue-purple gradient is in the CSS');
    const fades = [...css.matchAll(/linear-gradient\(to top, var\(--bg\) 70%, transparent\)/g)];
    // Wave 11: exactly two linear gradients, the functional composer
    // fade and the dawn wash over the photo, both in token colours.
    assert.equal((css.match(/linear-gradient/g) || []).length, 2, 'a gradient other than the composer fade and the dawn wash is in the CSS');
    assert.equal(fades.length, 1, 'the functional composer fade is missing');
    assert.ok(css.includes('linear-gradient(to top, color-mix(in srgb, var(--dawn-a)'), 'the dawn wash is missing');
  });
});

describe('wave 4 type', () => {
  const html = read('index.html');
  const css = read('styles.css');
  const tokens = JSON.parse(read('tokens.json'));

  it('uses Bricolage Grotesque for everything, and no other loaded face', () => {
    // Wave 11: one face for everything. Code uses the system mono stack,
    // which is a fallback, not a second loaded face.
    assert.ok(html.includes('family=Bricolage+Grotesque:opsz,wght@12..96,400..700'), 'Bricolage Grotesque is not loaded');
    assert.ok(!/family=(Inter|JetBrains|IBM+Plex|Libre+Caslon)/.test(html), 'an old typeface is still loaded');
    assert.ok(!/family=(Inter|JetBrains)|"Inter"|"JetBrains Mono"/.test(html + css), 'a third typeface is still loaded');
    assert.equal(tokens.design.type.head, 'Bricolage Grotesque');
    assert.equal(tokens.design.type.text, 'Bricolage Grotesque');
    assert.equal(tokens.design.type.mono, 'system ui-monospace');
    assert.ok(css.includes('--font-head: "Bricolage Grotesque"'), 'headline face is not Bricolage Grotesque');
    assert.ok(css.includes('--font-text: "Bricolage Grotesque"'), 'body face is not Bricolage Grotesque');
    assert.ok(css.includes('--font-mono: ui-monospace'), 'code face is not the system mono stack');
  });
});

describe('wave 4 accent discipline', () => {
  const css = read('styles.css');

  it('uses deep teal only for the send action, the caret, the marks, the line and small states', () => {
    // One accent, used in a fixed set of places: send, caret, the five
    // filled G marks, the dawn line, the active chat bar, the key dot,
    // the focus ring, the selection, and the hover borders.
    assert.ok(/\.stream-caret \{[^}]*background: var\(--accent\);/.test(css), 'caret does not use the accent');
    assert.ok(/\.composer-send \{[^}]*background: var\(--accent\);/.test(css), 'send does not use the accent');
    assert.ok(/\.dawn-light \.dawn-line \{[^}]*background: var\(--accent\);/.test(css), 'dawn line does not use the accent');
    assert.ok(!css.includes('#22427a'), 'the old ink blue is still in the CSS');
    assert.ok(!css.includes('#8aa7d6'), 'the old ink blue is still in the CSS');
    assert.ok(!css.includes('#d97706'), 'the old lamp amber is still in the CSS');
  });

  it('keeps primary buttons filled paper, not teal', () => {
    assert.ok(/\.btn\.primary \{[^}]*background: var\(--text\);/.test(css), 'primary button is teal, not paper');
  });
});

describe('wave 4 plain-words copy', () => {
  const html = read('index.html');
  const js = read('src/app.js');

  it('never says Powered by Gemini, AI-powered, cutting-edge, or leverage on a screen', () => {
    assert.ok(!/powered by gemini|ai-powered|cutting-edge|leverage/i.test(html + js), 'buzzword or provider copy is still on a screen');
  });

  it('keeps the model name inside Settings only', () => {
    const settings = html.slice(html.indexOf('id="settingsModal"'));
    assert.ok(settings.includes('Gemini 3.8 Flash'), 'Settings no longer names the model');
    const before = html.slice(0, html.indexOf('id="settingsModal"'));
    assert.ok(!/Gemini/i.test(before), 'a Gemini mention sits outside Settings');
    assert.ok(!/Gemini/i.test(js.replace(/GeminiError|looksLikeGeminiKey|Gemini key|gemini\.js/g, '')), 'a Gemini mention sits in app copy outside Settings');
  });

  it('keeps the composer hint free of middle-dot meta strings', () => {
    assert.ok(!html.includes('&middot;'), 'middle-dot meta string is still in the page');
    assert.ok(html.includes('Enter sends, Shift+Enter adds a line'), 'composer hint is not the plain-words version');
  });
});

describe('wave 4 motion', () => {
  const css = read('styles.css');
  const js = read('src/app.js');

  it('slides the sidebar on the one ease curve, never a layout property', () => {
    // Wave 5: one easing curve for everything, cubic-bezier(0.22, 1, 0.36, 1).
    // The wave 4 drawer curve is gone with the other curves.
    // Wave 7: the one curve is now the slow, floaty cubic-bezier(0.16, 1, 0.3, 1).
    // Wave 10: the one curve is now the steady, deliberate cubic-bezier(0.3, 0, 0.2, 1).
    // Wave 11: the one curve is now the light, rising cubic-bezier(0.22, 1, 0.36, 1).
    assert.ok(css.includes('--ease: cubic-bezier(0.22, 1, 0.36, 1);'), 'ease token is missing');
    assert.ok(/\.sidebar \{[^}]*transition: transform 400ms var\(--ease\)/.test(css), 'sidebar does not slide on the ease curve');
    assert.ok(!css.includes('transition: all'), 'transition: all is back');
    assert.ok(!/transition:[^;]*(width|height|top|left)/.test(css), 'a layout property is being transitioned');
  });

  it('fades the settings backdrop when it opens', () => {
    // Motion-design Corporate band for a dialog is 200 to 400ms; 400ms
    // sits at the top of it, the slow end, and the panel rises on the same 400ms.
    assert.ok(css.includes('@keyframes backdrop-in'), 'backdrop fade is missing');
    assert.ok(/\.modal-backdrop\.open \{[^}]*animation: backdrop-in 400ms var\(--ease\);/.test(css), 'backdrop does not fade on open');
  });

  it('keeps the caret teal and the dots calm under reduced motion', () => {
    assert.ok(css.includes('.stream-caret { animation: none; opacity: 1; }'), 'caret freezes hidden under reduced motion');
    assert.ok(css.includes('.typing-dot { animation: none; opacity: 1; }'), 'dots freeze hidden under reduced motion');
    assert.ok(!/animation:[^;]*infinite[^;]*pulse/i.test(css), 'a looping pulse is in the CSS');
  });

  it('shows the open chat title in the topbar from state', () => {
    assert.ok(js.includes("els.chatTitle.textContent = (conv && conv.title) || 'New chat';"), 'topbar title is not driven by the open chat');
    assert.ok(js.includes('updateChatTitle();'), 'topbar title is never updated');
  });

  it('keeps every corner radius on the stated scale', () => {
    // Wave 11 scale: panels 16px, controls 12px, buttons pill 999px,
    // marks and dots 50%. Nothing is sharp.
    const allowed = new Set(['16px', '12px', '999px', '50%', 'var(--composer-radius)']);
    const found = [...css.matchAll(/border-radius:\s*([^;]+);/g)].map((m) => m[1].trim());
    assert.ok(found.length > 0, 'no border-radius found at all');
    for (const value of found) {
      assert.ok(allowed.has(value), `radius ${value} is outside the scale 16/12/999/50%`);
    }
    assert.ok(css.includes('--radius: 16px;'), 'the radius token is not 16px');
  });
});

describe('wave 4 mobile composer', () => {
  const css = read('styles.css');

  it('keeps the composer inside the layout margins at 390px', () => {
    assert.ok(css.includes('.composer-wrap { padding: 0 12px calc(8px + env(safe-area-inset-bottom, 0px)); }'), 'mobile composer padding is not 12px with the home-indicator inset');
  });
});

describe('wave 4 phone feel (mobile-native, new skills)', () => {
  const css = read('styles.css');
  const html = read('index.html');

  it('gates every hover style behind hover capability, so taps never stick', () => {
    const plain = css.replace(/\/\*[\s\S]*?\*\//g, '');
    const gateAt = plain.indexOf('@media (hover: hover) and (pointer: fine) {');
    const mobileAt = plain.indexOf('@media (max-width: 768px) {');
    assert.ok(gateAt > -1 && mobileAt > gateAt, 'hover capability gate is missing');
    const hoverUses = [...plain.matchAll(/:hover/g)].map((m) => m.index);
    assert.ok(hoverUses.length > 0, 'no hover rules found at all');
    for (const i of hoverUses) {
      assert.ok(i > gateAt && i < mobileAt, 'a :hover rule sits outside the capability gate');
    }
  });

  it('kills the tap flash and answers taps at once', () => {
    assert.ok(css.includes('-webkit-tap-highlight-color: transparent;'), 'tap highlight is not killed');
    assert.ok(css.includes('touch-action: manipulation;'), 'tap delay is not removed');
    assert.ok(/\.new-chat-btn:active, \.chip:active, \.btn:active \{ transform: scale\(0\.97\); \}/.test(css), 'press feedback is missing');
  });

  it('sizes inputs to 16px on coarse pointers so iOS never zooms the page', () => {
    assert.ok(css.includes('@media (pointer: coarse) {'), 'coarse-pointer input rule is missing');
    assert.ok(/@media \(pointer: coarse\) \{\s*input, textarea, select \{ font-size: 16px; \}/.test(css), 'inputs are not 16px on touch screens');
    assert.ok(html.includes('interactive-widget=resizes-content'), 'viewport does not resize for the software keyboard');
  });

  it('keeps content out of the notch and home-indicator zones', () => {
    assert.ok(html.includes('viewport-fit=cover'), 'viewport does not cover the notch');
    assert.ok(css.includes('env(safe-area-inset-top, 0px)'), 'top safe-area inset is missing');
    assert.ok(css.includes('env(safe-area-inset-bottom, 0px)'), 'bottom safe-area inset is missing');
  });

  it('stops inner scroll from chaining to the page', () => {
    assert.ok(css.includes('overscroll-behavior: none;'), 'root overscroll is not stopped');
    assert.ok(css.includes('.chat-scroll { flex: 1; min-width: 0; overflow-y: auto; overscroll-behavior: contain;'), 'chat scroll chains to the page');
  });
});
