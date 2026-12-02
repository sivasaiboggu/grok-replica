// Grok Replica - wave 7 guards: the Signature Studio redesign.
// One slow, floaty curve; a staged film-opening entrance; a deeper
// night-desk scene with a clock and steam; plainer words. Source-level
// checks, the same style as tests/wave6.test.js: the app has no DOM
// in node. Run: npm test (node --test tests/*.test.js)
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url)) + '/..';
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

describe('wave 7 motion: one slow, floaty curve', () => {
  const css = read('styles.css').replace(/\/\*[\s\S]*?\*\//g, '');

  it('uses exactly one curve, the slow floaty one, and nothing else', () => {
    assert.ok(css.includes('--ease: cubic-bezier(0.16, 1, 0.3, 1);'), 'the slow floaty ease token is missing');
    assert.equal((css.match(/cubic-bezier\(/g) || []).length, 1, 'more than one cubic-bezier curve is in the CSS');
    assert.ok(!css.includes('cubic-bezier(0.22, 1, 0.36, 1)'), 'the old snappy curve is still in the CSS');
  });

  it('takes its time on the big moments and stays quick on small feedback', () => {
    assert.ok(/\.msg-enter \{ animation: msg-in 320ms var\(--ease\); \}/.test(css), 'the message entrance is not 320ms');
    assert.ok(/\.modal-backdrop\.open \{[^}]*animation: backdrop-in 400ms var\(--ease\);/.test(css), 'the backdrop is not 400ms');
    assert.ok(/\.toast \{[^}]*transition: opacity 280ms var\(--ease\), transform 280ms var\(--ease\);/.test(css), 'the toast is not 280ms');
    assert.ok(/\.composer-send \{[^}]*transition: background-color 150ms var\(--ease\), transform 150ms var\(--ease\);/.test(css), 'small feedback is no longer quick');
  });
});

describe('wave 7 entrance: the empty state arrives like a film opening', () => {
  const css = read('styles.css').replace(/\/\*[\s\S]*?\*\//g, '');

  it('stages the empty state and the composer, once, on the one curve', () => {
    assert.ok(/\.empty > \* \{ animation: empty-in 500ms var\(--ease\) both; \}/.test(css), 'the empty state has no staged entrance');
    assert.ok(/\.empty > :nth-child\(2\) \{ animation-delay: 90ms; \}/.test(css), 'the headline does not follow the mark');
    assert.ok(/\.empty > :nth-child\(5\) \{ animation: empty-in 700ms var\(--ease\) 360ms both; \}/.test(css), 'the scene is not the slow last piece');
    assert.ok(/\.composer-wrap \{[^}]*animation: empty-in 500ms var\(--ease\) 420ms both;/.test(css), 'the composer does not arrive last');
    assert.ok(/@keyframes empty-in \{ from \{ opacity: 0; transform: translateY\(8px\); \} to \{ opacity: 1; transform: none; \} \}/.test(css), 'the entrance does not end at rest');
    assert.ok(!/\.empty > \* \{[^}]*infinite/.test(css), 'the entrance loops');
  });

  it('turns the entrance off when motion is reduced', () => {
    assert.ok(/\.empty > \*, \.composer-wrap \{ animation: none; \}/.test(css), 'the entrance still runs under reduced motion');
  });
});

describe('wave 7 visuals: a deeper night desk, still one amber', () => {
  const js = read('src/app.js');
  const scene = js.slice(js.indexOf("scene.innerHTML ="), js.indexOf('empty.appendChild(scene);'));

  it('draws a wider window, a bigger moon, a clock and steam', () => {
    assert.ok(scene.includes('<rect x="32" y="12" width="184" height="104"'), 'the window is not wider');
    assert.ok(scene.includes('<circle cx="184" cy="36" r="16"'), 'the moon is not bigger');
    assert.ok(scene.includes('<circle cx="640" cy="48" r="16"'), 'the wall clock is missing');
    assert.ok(scene.includes('M400 106q4 -5 0 -10q-4 -5 0 -10'), 'the mug steam is missing');
    assert.ok(scene.includes('<ellipse cx="480" cy="132" rx="64"'), 'the lamplight pool is not wider');
    assert.ok(scene.includes('x="232" y="110"'), 'the open notebook is missing');
  });

  it('keeps six stars in one sky group and the lamp amber the only amber', () => {
    assert.ok(scene.includes('<g class="sky">'), 'the sky group is missing');
    const stars = scene.match(/class="star"/g) || [];
    assert.equal(stars.length, 6, `the sky has ${stars.length} stars, not 6`);
    assert.ok((scene.match(/var\(--accent\)/g) || []).length === 1, 'the scene uses amber more than once');
    assert.ok(!/gradient|blur|filter/.test(scene), 'the scene uses a gradient, blur or filter');
  });
});

describe('wave 7 words: plain human words, no em-dashes', () => {
  const js = read('src/app.js');
  const html = read('index.html');
  const css = read('styles.css');

  it('says the empty-state lines in plain words', () => {
    assert.ok(js.includes('Pick one below, or ask it in your own words'), 'the key-holder line is not the plain version');
    assert.ok(js.includes('It takes a minute and it costs nothing. Then ask away'), 'the no-key line is not the plain version');
    assert.ok(!js.includes('Pick a suggestion or type your own question below'), 'the old support line is still there');
    assert.ok(!js.includes('it is free - then ask away'), 'the old no-key line is still there');
  });

  it('has no em-dash anywhere in the app', () => {
    assert.ok(!js.includes('\u2014'), 'an em-dash is in src/app.js');
    assert.ok(!html.includes('\u2014'), 'an em-dash is in index.html');
    assert.ok(!css.includes('\u2014'), 'an em-dash is in styles.css');
  });
});

describe('wave 7 spacing: the desk sits closer to the words and the composer', () => {
  const css = read('styles.css').replace(/\/\*[\s\S]*?\*\//g, '');

  it('keeps the empty padding and the scene gap on the 4px scale', () => {
    assert.ok(/\.empty \{[^}]*padding: 72px 24px 16px;/.test(css), 'the empty padding is not 72px');
    assert.ok(/\.empty-scene \{ margin-top: 48px; \}/.test(css), 'the scene gap is not 48px');
  });
});

describe('wave 7 look sheet: the direction is written down', () => {
  it('ships a look sheet with the Signature Idea and the one curve', () => {
    const sheet = read('look-sheet.md');
    assert.ok(sheet.includes('study desk at midnight with one lamp on'), 'the Signature Idea is not in the look sheet');
    assert.ok(sheet.includes('cubic-bezier(0.16, 1, 0.3, 1)'), 'the one curve is not in the look sheet');
    assert.ok(sheet.includes('Slow and floaty'), 'the movement personality is not in the look sheet');
    assert.ok(!sheet.includes('\u2014'), 'an em-dash is in the look sheet');
  });
});
