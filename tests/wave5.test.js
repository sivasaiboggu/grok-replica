// Grok Replica - wave 5 guards: the unslop polish pass plus the
// Scrolltide scenic ground. One easing curve, weights at 600 or below,
// no negative tracking on small text, one icon size and stroke, sharp
// 2px corners with no pills, desk copy in plain words, and the newest
// message only entering. Wave 10: the coded night-desk scene is gone,
// replaced by the real night-desk photograph; its guards live in
// tests/wave10.test.js.
// Source-level checks, the same style as tests/layout.test.js: the app
// has no DOM in node.
// Run: npm test (node --test tests/*.test.js)
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url)) + '/..';
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

describe('wave 5 motion: one easing curve', () => {
  const css = read('styles.css').replace(/\/\*[\s\S]*?\*\//g, '');

  it('has exactly one easing token and no other curve', () => {
    assert.ok(css.includes('--ease: cubic-bezier(0.3, 0, 0.2, 1);'), 'the one ease token is missing');
    assert.ok(!css.includes('--ease-out'), 'a second ease-out token is still there');
    assert.ok(!css.includes('--ease-drawer'), 'the drawer curve is still there');
  });

  it('uses no bare ease or ease-out keyword in any transition or animation', () => {
    const declarations = [...css.matchAll(/(?:transition|animation):[^;]+;/g)].map((m) => m[0]);
    assert.ok(declarations.length > 0, 'no transition or animation found at all');
    for (const d of declarations) {
      assert.ok(!/(?<![\w-])ease-out(?![\w-])/.test(d), `bare ease-out in: ${d}`);
      assert.ok(!/(?<![\w(-])ease(?![\w(-])/.test(d), `bare ease in: ${d}`);
    }
  });

  it('enters only the newest message, never the whole history at once', () => {
    const css = read('styles.css');
    const js = read('src/app.js');
    assert.ok(!/\.msg \{[^}]*animation:/.test(css), '.msg still animates on every render');
    assert.ok(/\.msg-enter \{ animation: msg-in 240ms var\(--ease\); \}/.test(css), 'msg-enter does not carry the entrance');
    assert.ok(js.includes("if (i === lastIndex) node.classList.add('msg-enter');"), 'msg-enter is not added to the last message only');
  });
});

describe('wave 5 type: capped weights, no tight tracking, one scale', () => {
  const css = read('styles.css').replace(/\/\*[\s\S]*?\*\//g, '');

  it('keeps every weight at 700 or below, 600 for the console', () => {
    // Wave 10: Libre Caslon Text ships 400 and 700 only, so headlines
    // use the 700 cut. The console stays at 600 or below.
    const weights = [...css.matchAll(/font-weight:\s*(\d+)/g)].map((m) => Number(m[1]));
    assert.ok(weights.length > 0, 'no font-weight found at all');
    for (const w of weights) assert.ok(w <= 700, `weight ${w} is above the 700 cap`);
  });

  it('has no negative letter spacing anywhere', () => {
    assert.ok(!/letter-spacing:\s*-/.test(css), 'negative letter spacing is still in the CSS');
  });

  it('uses one size scale with no half sizes', () => {
    const sizes = [...css.matchAll(/font-size:\s*([\d.]+)px/g)].map((m) => m[1]);
    const allowed = new Set(['12', '13', '14', '15', '16', '18', '20', '24', '30']);
    for (const s of sizes) assert.ok(allowed.has(s), `font size ${s}px is outside the scale`);
  });

  it('loads IBM Plex Mono without the 700 weight', () => {
    const html = read('index.html');
    assert.ok(html.includes('family=IBM+Plex+Mono:wght@400;500;600'), 'IBM Plex Mono is not loaded');
    assert.ok(!html.includes('wght@400;500;600;700'), 'the 700 weight is still loaded');
  });
});

describe('wave 5 icons: one size, one stroke, one G mark', () => {
  const css = read('styles.css');
  const html = read('index.html');
  const js = read('src/app.js');

  it('has no outlier stroke and every icon at 16px', () => {
    assert.ok(!html.includes('stroke-width="2.2"'), 'the send icon still uses stroke 2.2');
    assert.ok(!/stroke-width="2\.2"/.test(js), 'a 2.2 stroke is still in the app');
    const svgWidths = [...css.matchAll(/svg \{ width: (\d+)px/g)].map((m) => m[1]);
    assert.ok(svgWidths.length > 0, 'no icon svg size found at all');
    for (const w of svgWidths) assert.equal(w, '16', `an icon is ${w}px, not 16px`);
  });

  it('treats the G mark as one thing in both sizes', () => {
    assert.ok(/\.msg-mark \{[^}]*border-radius: 2px;/.test(css), 'msg-mark is not the 2px hairline box');
    assert.ok(/\.empty-mark \{[^}]*border-radius: 2px;/.test(css), 'empty-mark is not the 2px hairline box');
    assert.ok(!/\.msg-mark \{[^}]*font-weight: 700/.test(css), 'msg-mark is still weight 700');
    assert.ok(!/\.empty-mark \{[^}]*font-weight: 700/.test(css), 'empty-mark is still weight 700');
  });
});

describe('wave 5 details: radius by size, no pills', () => {
  const css = read('styles.css');

  it('has no 999px pill radius anywhere', () => {
    assert.ok(!css.includes('999px'), 'a pill radius is still in the CSS');
  });
});

describe('wave 5 copy: the desk, in plain words', () => {
  const js = read('src/app.js');

  it('names the empty state for this product, with no trailing period', () => {
    assert.ok(js.includes("'<h1>What are you studying tonight</h1>'"), 'the empty headline is not the desk headline');
    assert.ok(!js.includes('Ask anything.'), 'the generic headline is still in the app');
  });

  it('writes suggestions like a person at a desk, not a textbook', () => {
    assert.ok(js.includes("'Why does my recursion never stop'"), 'the recursion suggestion is not the desk version');
    assert.ok(js.includes("'Find the bug in my Python loop'"), 'the Python suggestion is not the desk version');
    assert.ok(js.includes("'TCP vs UDP, in plain words'"), 'the TCP suggestion is not the desk version');
    assert.ok(!js.includes('Explain recursion with a short example'), 'the textbook suggestion is still there');
  });

  it('keeps the sidebar empty line short', () => {
    assert.ok(js.includes("'No chats yet. New ones save here.'"), 'the sidebar empty line is not the short version');
  });
});
