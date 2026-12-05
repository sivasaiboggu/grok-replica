// Grok Replica - wave 6 guards: the polish on top of the wave 5 desk.
// Desk copy in the composer, a lit composer on focus, and named
// transitions. Wave 10: the coded night sky, the pointer shimmer and
// the fuller desk are gone, replaced by the real night-desk
// photograph; their guards live in tests/wave10.test.js.
// Run: npm test (node --test tests/*.test.js)
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url)) + '/..';
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

describe('wave 6 copy: the composer asks like a desk, not a chatbot', () => {
  const html = read('index.html');

  it('names the placeholder for tonight, with no generic ask', () => {
    assert.ok(html.includes('placeholder="What are you stuck on"'), 'the composer placeholder is not the desk version');
    assert.ok(!html.includes('placeholder="Ask anything"'), 'the generic placeholder is still in the app');
  });
});

describe('wave 6 details: the input row answers, quietly', () => {
  const css = read('styles.css').replace(/\/\*[\s\S]*?\*\//g, '');

  it('names the send transition instead of the background shorthand', () => {
    assert.ok(/\.composer-send \{[^}]*transition: background-color 150ms var\(--ease\), transform 150ms var\(--ease\);/.test(css), 'send still transitions the background shorthand');
  });

  it('lights the composer surface while you type in it', () => {
    // Tried and reverted: a surface-2 focus background drops light muted
    // text to 3.99:1, below the 4.5:1 bar, so focus stays a border step.
    assert.ok(!/\.composer-box:focus-within \{[^}]*background:/.test(css), 'focus changes the composer background and breaks light contrast');
    assert.ok(/\.composer-box:focus-within \{ border-color: var\(--faint\); \}/.test(css), 'the composer does not answer focus with a border step');
  });
});
