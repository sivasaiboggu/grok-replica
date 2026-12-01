// Grok Replica - wave 6 guards: the polish on top of the wave 5 desk.
// A deeper night sky with a pointer-driven shimmer that settles still,
// a fuller desk, desk copy in the composer, a lit composer on focus,
// and named transitions. Source-level checks, the same style as
// tests/wave5.test.js: the app has no DOM in node.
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

describe('wave 6 visuals: a deeper night, one amber still', () => {
  const js = read('src/app.js');
  const scene = js.slice(js.indexOf("scene.innerHTML ="), js.indexOf('empty.appendChild(scene);'));

  it('draws six stars in one sky group, above a fuller desk', () => {
    assert.ok(scene.includes('<g class="sky">'), 'the sky group is missing');
    const stars = scene.match(/class="star"/g) || [];
    assert.equal(stars.length, 6, `the sky has ${stars.length} stars, not 6`);
    assert.ok(scene.includes('animation-delay: 250ms'), 'the star stagger does not reach 250ms');
    assert.ok(scene.includes('<ellipse cx="480" cy="132"'), 'the lamplight pool under the lamp is missing');
    assert.ok(scene.includes('x="232" y="110"'), 'the open notebook is missing');
  });

  it('keeps the lamp amber the only amber in the scene', () => {
    assert.ok((scene.match(/var\(--accent\)/g) || []).length === 1, 'the scene uses amber more than once');
    assert.ok(!/gradient|blur|filter/.test(scene), 'the scene uses a gradient, blur or filter');
  });
});

describe('wave 6 motion: a shimmer that settles, never a loop', () => {
  const css = read('styles.css').replace(/\/\*[\s\S]*?\*\//g, '');
  const js = read('src/app.js');

  it('drifts the sky on the pointer and eases it back, with no timer', () => {
    assert.ok(/\.empty-scene \.sky \{ transition: transform 300ms var\(--ease\); \}/.test(css), 'the sky does not settle on the one ease curve');
    assert.ok(js.includes("scene.addEventListener('pointermove'"), 'the sky does not answer the pointer');
    assert.ok(js.includes("scene.addEventListener('pointerleave'"), 'the sky does not ease back when the pointer leaves');
    assert.ok(js.includes("'(hover: hover) and (pointer: fine)'"), 'the shimmer is not gated to fine pointers');
    assert.ok(js.includes("'(prefers-reduced-motion: reduce)'"), 'the shimmer is not gated on reduced motion');
    assert.ok(!/setInterval|setTimeout/.test(js.slice(js.indexOf('emptyStateNode'), js.indexOf('function keyNeededNode'))), 'a timer runs behind the scene');
  });

  it('fades the stars in once, staggered, on the one ease curve', () => {
    assert.ok(/\.empty-scene \.star \{[^}]*animation: star-in 600ms var\(--ease\) forwards;/.test(css), 'the stars do not fade in once on the one ease curve');
    assert.ok(!/\.empty-scene \.star \{[^}]*infinite/.test(css), 'the stars loop');
    assert.ok(/@keyframes star-in \{ from \{ opacity: 0; \} to \{ opacity: 1; \} \}/.test(css), 'the star fade does not end at rest');
  });

  it('keeps the stars lit when motion is reduced', () => {
    assert.ok(/\.empty-scene \.star \{ animation: none; opacity: 1; \}/.test(css), 'the stars stay hidden under reduced motion');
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

describe('wave 6 spacing: the desk sits closer to the composer', () => {
  const css = read('styles.css').replace(/\/\*[\s\S]*?\*\//g, '');

  it('keeps the scene gap on the 4px scale', () => {
    assert.ok(/\.empty-scene \{ margin-top: 64px; \}/.test(css), 'the scene gap is not 64px');
  });
});
