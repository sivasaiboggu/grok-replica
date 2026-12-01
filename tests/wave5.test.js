// Grok Replica - wave 5 guards: the unslop polish pass plus the
// Scrolltide scenic ground. One easing curve, weights at 600 or below,
// no negative tracking on small text, one icon size and stroke, radius
// by size with no pills, desk copy in plain words, the newest message
// only entering, and the coded night-desk scene in the empty state.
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
    assert.ok(css.includes('--ease: cubic-bezier(0.22, 1, 0.36, 1);'), 'the one ease token is missing');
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
    assert.ok(/\.msg-enter \{ animation: msg-in 200ms var\(--ease\); \}/.test(css), 'msg-enter does not carry the entrance');
    assert.ok(js.includes("if (i === lastIndex) node.classList.add('msg-enter');"), 'msg-enter is not added to the last message only');
  });
});

describe('wave 5 type: capped weights, no tight tracking, one scale', () => {
  const css = read('styles.css').replace(/\/\*[\s\S]*?\*\//g, '');

  it('keeps every weight at 600 or below', () => {
    const weights = [...css.matchAll(/font-weight:\s*(\d+)/g)].map((m) => Number(m[1]));
    assert.ok(weights.length > 0, 'no font-weight found at all');
    for (const w of weights) assert.ok(w <= 600, `weight ${w} is above the 600 cap`);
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
    assert.ok(/\.msg-mark \{[^}]*border-radius: 8px;/.test(css), 'msg-mark is not the 8px hairline box');
    assert.ok(/\.empty-mark \{[^}]*border-radius: 8px;/.test(css), 'empty-mark is not the 8px hairline box');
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

describe('wave 5 visuals: the desk scene, built in code', () => {
  const js = read('src/app.js');
  const css = read('styles.css');

  it('draws the night desk in the empty state with flat shapes only', () => {
    assert.ok(js.includes("scene.className = 'empty-scene';"), 'the empty scene is missing');
    assert.ok(js.includes('<svg viewBox="0 0 720 160"'), 'the scene svg is missing');
    const scene = js.slice(js.indexOf("scene.innerHTML ="), js.indexOf('empty.appendChild(scene);'));
    assert.ok(!/gradient|blur|filter/.test(scene), 'the scene uses a gradient, blur or filter');
    assert.ok(scene.includes('fill="var(--accent)"'), 'the lamp shade is not lamp amber');
    assert.ok((scene.match(/var\(--accent\)/g) || []).length === 1, 'the scene uses amber more than once');
  });

  it('keeps the chrome accent to the send action and the caret only', () => {
    const uses = [...css.matchAll(/var\(--accent\)/g)].length;
    assert.equal(uses, 2, `accent is used ${uses} times in the CSS, not 2 (caret and send only)`);
  });
});
