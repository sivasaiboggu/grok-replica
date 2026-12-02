// Grok Replica - wave 8 guards: the video method round.
// Light-mode moon, opening once per visit, seeded lamplight hero,
// and the About page with the lamp orb scroll story. Source-level
// checks, the same style as tests/wave7.test.js: the app has no DOM
// in node. Run: npm test (node --test tests/*.test.js)
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url)) + '/..';
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const hasDash = (s) => s.includes('\u2014');

describe('wave 8 moon: pale in light mode too', () => {
  const css = read('styles.css');
  const js = read('src/app.js');

  it('adds moon tokens in both themes, pale on pale', () => {
    assert.ok(css.includes('--moon: #ede6d6;'), 'the dark moon token is missing');
    assert.ok(css.includes('--moon-ring: #4a4234;'), 'the dark moon ring is missing');
    assert.ok(css.includes('--moon: #eae2d2;'), 'the light moon token is missing');
    assert.ok(css.includes('--moon-ring: #bfae8e;'), 'the light moon ring is missing');
  });

  it('draws the moon from the moon tokens, never from text', () => {
    assert.ok(js.includes('fill="var(--moon)" stroke="var(--moon-ring)"'), 'the moon does not use the moon tokens');
    const scene = js.slice(js.indexOf('scene.innerHTML ='), js.indexOf('empty.appendChild(scene);'));
    assert.ok(!scene.includes('fill="var(--text)"'), 'the scene still fills the moon with text colour');
  });
});

describe('wave 8 entrance: the opening plays once per visit', () => {
  const css = read('styles.css');
  const js = read('src/app.js');

  it('wires the session flag and the played class, guarded', () => {
    assert.ok(js.includes("sessionStorage.getItem('grok-replica-empty-played')"), 'the session flag is not read');
    assert.ok(js.includes("sessionStorage.setItem('grok-replica-empty-played', '1')"), 'the session flag is not set');
    assert.ok(js.includes("empty.classList.add('played')"), 'the empty state never gets the played class');
    assert.ok(js.includes("classList.add('played')"), 'the composer never gets the played class');
    assert.ok(js.includes('try { played = sessionStorage'), 'the session flag read is not guarded');
  });

  it('turns the entrance off for played empty states, last in the file', () => {
    assert.ok(css.includes('.empty.played > *, .composer-wrap.played { animation: none; }'), 'the played rule is missing');
    const staged = css.indexOf('.empty > :nth-child(5)');
    const played = css.indexOf('.empty.played > *');
    assert.ok(played > staged, 'the played rule does not come after the staged entrance rules');
  });
});

describe('wave 8 lamplight: seeded generative hero', () => {
  const lamp = read('src/lamplight.js');
  const js = read('src/app.js');
  const css = read('styles.css');

  it('keeps the chosen seed 7 and the seed, speed, line count and tone controls', () => {
    assert.ok(lamp.includes('LAMPLIGHT_SEED = 7'), 'the chosen seed is not 7');
    assert.ok(lamp.includes('seed: 7, speed: 0.35, lines: 90'), 'the defaults do not match the chosen settings');
    assert.ok(lamp.includes('setParams'), 'there is no way to change the parameters live');
    assert.ok(lamp.includes('mulberry32'), 'the generator is not seeded');
    assert.ok(lamp.includes('randomSeed') || lamp.includes('seedLines'), 'the same seed does not redraw the same lines');
  });

  it('stays quiet on phones and still when it should', () => {
    assert.ok(lamp.includes('Math.min(params.lines, 36)'), 'phones do not get fewer lines');
    assert.ok(lamp.includes('IntersectionObserver'), 'the canvas does not pause off screen');
    assert.ok(lamp.includes("prefers-reduced-motion: reduce"), 'reduced motion is not respected');
    assert.ok(lamp.includes("document.hidden"), 'the canvas does not pause when the tab is hidden');
    assert.ok(lamp.includes("d97706") || lamp.includes('217, 119, 6'), 'the amber line is not the lamp amber');
  });

  it('mounts the canvas behind the empty state, after the scene', () => {
    assert.ok(js.includes("mountLamplight(lamp, { seed: LAMPLIGHT_SEED })"), 'the empty state does not mount the chosen seed');
    assert.ok(js.includes("lamp.className = 'empty-lamplight'"), 'the canvas is not marked');
    assert.ok(css.includes('.empty-lamplight'), 'the canvas has no styles');
    assert.ok(css.includes('pointer-events: none'), 'the canvas can block taps');
    const sceneAt = js.indexOf('empty.appendChild(scene);');
    const lampAt = js.indexOf("empty.appendChild(lamp);");
    assert.ok(lampAt > sceneAt, 'the canvas is not last, so the staged order moved');
  });
});

describe('wave 8 about: the lamp orb scroll story', () => {
  const html = read('about.html');
  const js = read('src/about.js');
  const css = read('about.css');

  it('ships the about page with the hero, controls and three chapters', () => {
    assert.ok(html.includes('id="hero-lamplight"'), 'the hero canvas is missing');
    assert.ok(html.includes('id="seedInput"'), 'the seed control is missing');
    assert.ok(html.includes('id="speedInput"'), 'the speed control is missing');
    assert.ok(html.includes('id="linesInput"'), 'the line count control is missing');
    assert.ok(html.includes('id="toneInput"'), 'the tone control is missing');
    assert.ok(html.includes('id="orb-canvas"'), 'the orb canvas is missing');
    assert.equal((html.match(/class="story-chapter"/g) || []).length, 3, 'there are not three story chapters');
    assert.ok(html.includes('Back to the desk'), 'there is no way back to the chat');
  });

  it('builds the orb with Three.js and scrolls it with GSAP ScrollTrigger', () => {
    assert.ok(js.includes("from '../vendor/three.module.js'"), 'the orb does not use the vendored Three.js');
    assert.ok(js.includes('IcosahedronGeometry'), 'the orb is not a 3D mesh');
    assert.ok(js.includes('ScrollTrigger'), 'the story does not use ScrollTrigger');
    assert.ok(js.includes('scrub'), 'the scroll does not scrub the story');
    assert.ok(fs.existsSync(path.join(ROOT, 'vendor/three.module.js')), 'three.module.js is not vendored');
    assert.ok(fs.existsSync(path.join(ROOT, 'vendor/gsap.min.js')), 'gsap.min.js is not vendored');
    assert.ok(fs.existsSync(path.join(ROOT, 'vendor/ScrollTrigger.min.js')), 'ScrollTrigger.min.js is not vendored');
  });

  it('keeps the calm steps still and gives reduced motion a still frame', () => {
    assert.ok(js.includes('spin: 0'), 'the calm steps still spin');
    assert.ok(js.includes('spin: 0.15'), 'the first step does not turn');
    assert.ok(js.includes("prefers-reduced-motion: reduce"), 'the story ignores reduced motion');
    assert.ok(css.includes('@media (prefers-reduced-motion: reduce)'), 'the story CSS ignores reduced motion');
    assert.ok(js.includes('story-fallback'), 'there is no still fallback when WebGL fails');
  });

  it('links the about page from the app settings', () => {
    assert.ok(read('index.html').includes('<a href="about.html">Read more about it</a>'), 'settings does not link to the about page');
  });
});

describe('wave 8 words: plain human words, no em-dashes', () => {
  it('has no em-dash anywhere in the new and touched files', () => {
    for (const f of ['src/app.js', 'src/lamplight.js', 'src/about.js', 'index.html', 'about.html', 'about.css', 'styles.css', 'tests/wave8.test.js']) {
      assert.ok(!hasDash(read(f)), `an em-dash is in ${f}`);
    }
  });
});
