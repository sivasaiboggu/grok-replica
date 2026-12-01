// Grok Replica - wave 3 guards: the streaming caret, the typing dots,
// the stop-button fade and the code-copy color step. Source-level checks,
// the same style as tests/layout.test.js: the app has no DOM in node.
// Run: npm test (node --test tests/*.test.js)
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url)) + '/..';
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

describe('wave 3 streaming caret', () => {
  const css = read('styles.css');
  const js = read('src/app.js');

  it('styles a block caret at the end of a live reply', () => {
    assert.ok(css.includes('.stream-caret {'));
    // Wave 4: the caret is lamp amber, one of the accent's two uses.
    assert.ok(/\.stream-caret \{[^}]*background: var\(--accent\);/.test(css), 'caret is not the lamp amber accent');
    assert.ok(/\.stream-caret \{[^}]*animation: caret-blink 1060ms/.test(css), 'caret blink is not a 1060ms cycle');
  });

  it('blinks the caret 530ms on, 530ms off', () => {
    assert.ok(css.includes('@keyframes caret-blink'));
    assert.ok(/@keyframes caret-blink \{ 0%, 49% \{ opacity: 1; \} 50%, 100% \{ opacity: 0; \} \}/.test(css));
  });

  it('appends the caret on every token, in both send and regenerate', () => {
    assert.ok(js.includes("caret.className = 'stream-caret';"), 'caret element is never created');
    const calls = js.match(/appendCaret\(bodyEl\);/g) || [];
    assert.equal(calls.length, 2, 'caret is not appended in both streaming paths');
  });

  it('removes the caret when the reply is done', () => {
    // The only caret creation lives in appendCaret, which runs only
    // inside onToken. The final render rebuilds the message from state,
    // so a finished reply has no caret element.
    const creations = js.match(/className = 'stream-caret'/g) || [];
    assert.equal(creations.length, 1, 'caret is created somewhere other than appendCaret');
    assert.ok(js.includes('renderChat();\n      scrollToBottom(true);'), 'final render does not rebuild the message');
  });
});

describe('wave 3 typing indicator', () => {
  const css = read('styles.css');
  const js = read('src/app.js');

  it('replaces the static Thinking text with three cycling dots', () => {
    assert.ok(!js.includes("typing.textContent = 'Thinking"), 'static Thinking text is still there');
    assert.ok(js.includes("typing.setAttribute('aria-label', 'Thinking');"), 'dots have no accessible name');
    assert.ok(css.includes('.typing-dot {'));
    assert.ok(/\.typing-dot \{[^}]*animation: typing-dot 1\.2s/.test(css), 'dots do not cycle on a 1.2s loop');
    assert.ok(css.includes('@keyframes typing-dot'));
  });

  it('shows the dots while sending and while regenerating', () => {
    const dots = js.match(/class="typing-dot"/g) || [];
    assert.equal(dots.length, 6, 'typing dots are not built in both paths');
  });
});

describe('wave 3 state-change motion', () => {
  const css = read('styles.css');
  const js = read('src/app.js');

  it('fades the stop button in place and keeps it out of layout while hidden', () => {
    assert.ok(css.includes('@keyframes stop-in'));
    assert.ok(/\.composer-stop \{[^}]*animation: stop-in 150ms var\(--ease\);/.test(css));
    assert.ok(css.includes('.composer-stop[hidden] { display: none; }'), 'hidden override for the stop button is gone');
  });

  it('steps the code-copy button color when it says Copied', () => {
    assert.ok(/\.code-block-head button \{[^}]*transition: color 150ms var\(--ease\), background-color 150ms var\(--ease\);/.test(css));
    assert.ok(css.includes('.code-block-head button.copied { color: var(--text); }'));
    assert.ok(js.includes("btn.classList.add('copied');"), 'Copied state never adds the class');
    assert.ok(js.includes("btn.classList.remove('copied');"), 'Copied state never removes the class');
  });

  it('never animates a layout property and never uses transition: all', () => {
    assert.ok(!css.includes('transition: all'), 'transition: all is back');
    assert.ok(!/transition:[^;]*(width|height|top|left)/.test(css), 'a layout property is being transitioned');
  });

  it('keeps the composer focus change to border-color only', () => {
    assert.ok(/\.composer-box \{[^}]*transition: border-color 150ms var\(--ease\);/.test(css));
  });

  it('keeps the caret and the dots visible under reduced motion', () => {
    assert.ok(css.includes('@media (prefers-reduced-motion: reduce)'));
    assert.ok(css.includes('.stream-caret { animation: none; opacity: 1; }'), 'caret freezes hidden under reduced motion');
    assert.ok(css.includes('.typing-dot { animation: none; opacity: 1; }'), 'dots freeze hidden under reduced motion');
  });

  it('keeps every corner radius on the stated scale', () => {
    // Wave 5 scale: tag 6, control 8, code 10, surface 12, panel 16,
    // typing dots 50%. The pill step is gone; nothing is a full pill.
    // The composer radius token is 16px, the panel step.
    const allowed = new Set(['6px', '8px', '10px', '12px', '16px', '50%', 'var(--composer-radius)']);
    const found = [...css.matchAll(/border-radius:\s*([^;]+);/g)].map((m) => m[1].trim());
    assert.ok(found.length > 0, 'no border-radius found at all');
    for (const value of found) {
      assert.ok(allowed.has(value), `radius ${value} is outside the scale 6/8/10/12/16/50%`);
    }
  });
});
