// Grok Replica - wave 10 guards: the night desk as a broadsheet, with
// the shaders.com lamp glow as the one signature layer. Ink blue,
// Libre Caslon Text headlines, sharp 2px corners, a real night-desk
// photograph, the chat as a paper sheet, steady movement, a landing
// page in the repo, and a vanilla scroll film on the About page.
// Source-level checks, the same style as tests/wave7.test.js: the app
// has no DOM in node. Run: npm test (node --test tests/*.test.js)
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url)) + '/..';
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const hasDash = (s) => s.includes('\u2014');
const PHOTO_URL = 'https://images.pexels.com/photos/2168382/pexels-photo-2168382.jpeg?auto=compress&cs=tinysrgb&w=1600';

describe('wave 10 broadsheet: ink blue, Caslon headlines, sharp corners', () => {
  const css = read('styles.css');
  const tokens = JSON.parse(read('tokens.json'));

  it('pins the ink blue accent in both themes', () => {
    assert.equal(tokens.design.palette.light.accent, '#22427a');
    assert.equal(tokens.design.palette.dark.accent, '#8aa7d6');
    assert.ok(css.includes('--accent: #22427a;'), 'the light accent is missing');
    assert.ok(css.includes('--accent: #8aa7d6;'), 'the dark accent is missing');
    assert.ok(!css.includes('#d97706'), 'the old lamp amber is still in the CSS');
  });

  it('keeps every corner at sharp 2px', () => {
    assert.equal(tokens.design.radius.panel, 2);
    assert.equal(tokens.design.radius.control, 2);
    assert.equal(tokens.design.radius.surface, 2);
    assert.equal(tokens.design.radius.code, 2);
    assert.ok(css.includes('--radius: 2px;'), 'the radius token is not 2px');
    const found = [...css.matchAll(/border-radius:\s*([^;]+);/g)].map((m) => m[1].trim());
    for (const value of found) {
      assert.ok(value === '2px' || value === '50%' || value === 'var(--composer-radius)', `radius ${value} is not the sharp 2px step`);
    }
  });

  it('moves steadily on the one deliberate ease curve', () => {
    assert.ok(css.includes('--ease: cubic-bezier(0.3, 0, 0.2, 1);'), 'the steady ease token is missing');
    assert.ok(!css.includes('cubic-bezier(0.16, 1, 0.3, 1)'), 'the old floaty curve is still there');
  });

  it('differs from the wave 8 look on accent, font, corners, movement and hero', () => {
    assert.ok(!css.includes('--moon:'), 'the moon tokens are still there');
    assert.ok(!read('src/app.js').includes('empty-scene'), 'the coded desk scene is still in the app');
    assert.ok(!fs.existsSync(path.join(ROOT, 'src/lamplight.js')), 'the seeded lamplight module is still there');
  });
});

describe('wave 10 photograph: one real night desk, credited, with a fallback', () => {
  const css = read('styles.css');
  const js = read('src/app.js');
  const glow = read('src/lamp-glow.js');
  const tokens = JSON.parse(read('tokens.json'));

  it('uses the verified Pexels photo in the app, the landing page and the About page', () => {
    assert.equal(tokens.design.photo.url, PHOTO_URL);
    assert.equal(tokens.design.photo.credit, 'Yury Rymko on Pexels');
    assert.equal(tokens.design.photo.page, 'https://www.pexels.com/photo/2168382/');
    assert.ok(css.includes(PHOTO_URL), 'the main backdrop does not use the photo');
    assert.ok(read('landing.html').includes(PHOTO_URL), 'the landing hero does not use the photo');
    assert.ok(read('about.html').includes(PHOTO_URL), 'the About hero does not use the photo');
    assert.ok(glow.includes(PHOTO_URL), 'the glow module does not carry the photo');
  });

  it('credits the photographer in the footers, never as a caption under the photo', () => {
    assert.ok(read('landing.html').includes('Night desk photograph by Yury Rymko on Pexels.'), 'the landing footer does not credit the photo');
    assert.ok(read('about.html').includes('Night desk photograph by Yury Rymko on Pexels.'), 'the About footer does not credit the photo');
    assert.ok(!read('landing.html').includes('<figcaption'), 'a caption sits under the photo');
  });

  it('keeps the landing topbar readable over the night hero in both themes', () => {
    const css = read('landing.css');
    assert.ok(css.includes('.hero-top .wordmark { color: #ede8da; }'), 'the hero wordmark uses theme text and goes dark on the night photo in light mode');
    assert.ok(css.includes('.hero-top .wordmark-tag { color: #a9b0be; }'), 'the hero tag is unreadable in light mode');
    assert.ok(css.includes('.hero-nav a { font-size: 13px; color: #a9b0be;'), 'the hero nav links are unreadable in light mode');
    assert.ok(css.includes('.hero-credit { position: absolute; z-index: 2; left: 32px; bottom: 24px; margin: 0; font-size: 12px; color: #a9b0be; }'), 'the hero credit is unreadable in light mode');
  });

  it('hides a photo that fails to load instead of showing a broken icon', () => {
    const glow = read('src/lamp-glow.js');
    assert.ok(glow.includes('export function hideImageIfBroken(img)'), 'the shared helper is missing');
    assert.ok(glow.includes("img.addEventListener('error', hide)"), 'the helper does not listen for load errors');
    assert.ok(read('src/app.js').includes('hideImageIfBroken(img)'), 'the empty-state photo does not use the helper');
    assert.ok(read('src/landing.js').includes('hideImageIfBroken(heroPhoto.querySelector'), 'the landing hero photo does not use the helper');
    assert.ok(read('src/about.js').includes('hideImageIfBroken(filmImg)'), 'the film photo does not use the helper');
    assert.ok(!read('about.html').includes('alt="A desk lamp'), 'the film photo still carries alt text that shows when it fails');
  });

  it('holds the page if the photo fails to load', () => {
    assert.ok(css.includes('background-color: var(--glow-b);'), 'the main has no ink ground behind the photo');
    assert.ok(css.includes('.empty-photo {'), 'the photo plate is missing');
    assert.ok(css.includes('background: var(--glow-b);'), 'the photo plate has no ink ground');
    assert.ok(css.includes('aspect-ratio: 16 / 9;'), 'the photo plate collapses when the photo fails');
    assert.ok(read('about.css').includes('.film-photo { position: relative; width: min(960px, 94vw); aspect-ratio: 16 / 9;'), 'the film plate collapses when the photo fails');
  });

  it('shows the desk as a photo plate in the empty state, with the glow over it', () => {
    assert.ok(js.includes("photo.className = 'empty-photo';"), 'the empty state has no photo plate');
    assert.ok(js.includes('DESK_PHOTO.url'), 'the plate does not use the shared photo');
    assert.ok(js.includes('mountLampGlow(glowHost)'), 'the plate does not mount the lamp glow');
    assert.ok(css.includes('.empty-photo { position: relative; margin-top: 48px;'), 'the plate gap is not 48px');
  });
});

describe('wave 10 lamp glow: shaders.com on top, plain CSS underneath', () => {
  const glow = read('src/lamp-glow.js');
  const css = read('styles.css');

  it('vendors the real shaders engine and mounts it through createShader', () => {
    assert.ok(fs.existsSync(path.join(ROOT, 'vendor/shaders.bundle.js')), 'the shaders bundle is not vendored');
    assert.ok(fs.statSync(path.join(ROOT, 'vendor/shaders.bundle.js')).size > 1000000, 'the vendored bundle looks empty');
    assert.ok(fs.existsSync(path.join(ROOT, 'vendor/shaders-LICENSE.txt')), 'the shaders MIT license is not vendored');
    assert.ok(glow.includes("import('../vendor/shaders.bundle.js')"), 'the glow does not load the vendored bundle');
    assert.ok(glow.includes('createShader'), 'the glow does not use createShader');
    assert.ok(glow.includes("type: 'RadialGradient'"), 'the glow does not use a RadialGradient');
    assert.ok(glow.includes("type: 'FilmGrain'"), 'the glow does not use a FilmGrain');
    assert.ok(glow.includes('disableTelemetry: true'), 'the shader telemetry is not disabled');
  });

  it('keeps the glow in the ink-blue palette with the lamp at 70 by 30', () => {
    assert.ok(glow.includes("colorA: '#22427a'"), 'the glow centre is not ink blue');
    assert.ok(glow.includes("colorB: '#0e1524'"), 'the glow edge is not deep ink');
    assert.ok(glow.includes('center: { x: 0.7, y: 0.3 }'), 'the glow centre is not over the lamp');
    assert.ok(glow.includes('grainStrength: 0.15'), 'the grain strength is not 0.15');
    assert.ok(glow.includes('animated: false'), 'the grain animates');
  });

  it('keeps the CSS fallback in the same palette, always underneath', () => {
    assert.ok(css.includes('.lamp-glow .glow-css'), 'the CSS glow layer is missing');
    assert.ok(css.includes('radial-gradient(60% 55% at 70% 30%'), 'the CSS glow is not the same radial wash');
    assert.ok(css.includes('color-mix(in srgb, var(--glow-a)'), 'the CSS glow does not use the glow tokens');
    assert.ok(css.includes('.lamp-glow .glow-grain'), 'the CSS grain layer is missing');
    assert.ok(css.includes('feTurbulence'), 'the grain is not an SVG turbulence');
    assert.ok(css.includes('.lamp-glow-gpu .glow-css, .lamp-glow-gpu .glow-grain { display: none; }'), 'the CSS layer does not step aside when the GPU mounts');
  });

  it('stays on CSS in automated browsers, where WebGPU presents nothing', () => {
    assert.ok(glow.includes('navigator.webdriver === true'), 'the automated-browser guard is missing');
    assert.ok(glow.includes("host.setAttribute('data-glow', 'css')"), 'the CSS fallback state is never set');
  });

  it('has no runtime CDN dependency for the glow', () => {
    assert.ok(!glow.includes('https://cdn'), 'the glow loads from a CDN');
    assert.ok(!glow.includes('unpkg'), 'the glow loads from unpkg');
    assert.ok(!read('index.html').includes('shaders'), 'the app shell loads the shader bundle directly');
  });
});

describe('wave 10 landing: plain words, preview, features, honest questions', () => {
  const html = read('landing.html');
  const css = read('landing.css');
  const js = read('src/landing.js');

  it('ships the landing page with a hero, preview, three features, questions and a closing call', () => {
    assert.ok(html.includes('<header class="hero"'), 'the hero is missing');
    assert.ok(html.includes('id="preview"'), 'the preview section is missing');
    assert.ok(html.includes('class="feature-list"'), 'the feature list is missing');
    assert.equal((html.match(/class="feature"/g) || []).length, 3, 'there are not three features');
    assert.ok(html.includes('id="questions"'), 'the questions section is missing');
    assert.equal((html.match(/<details>/g) || []).length, 4, 'there are not four questions');
    assert.ok(html.includes('One lamp, one question at a time'), 'the closing call is missing');
    assert.ok(html.includes('Open the desk'), 'there is no way into the app');
  });

  it('says plainly what it is and what it is not', () => {
    assert.ok(html.includes('A study clone, not the real Grok'), 'the hero does not say what it is');
    assert.ok(html.includes('not affiliated with xAI'), 'the disclaimer is missing');
    assert.ok(html.includes('It is not Grok, not xAI'), 'the questions do not deny Grok');
    assert.ok(html.includes('Nothing here answers for you'), 'the preview does not say it cannot answer');
  });

  it('makes the preview genuinely interactive, opening the question in the real app', () => {
    assert.ok(js.includes("location.href = target"), 'the preview never opens the app');
    assert.ok(js.includes("index.html#ask=' + encodeURIComponent(text)"), 'the question is not carried over');
    assert.ok(js.includes("btn.dataset.q"), 'the sample questions do not fill the composer');
    assert.ok(read('src/app.js').includes("hash.get('ask')"), 'the app does not read the carried question');
    assert.ok(read('src/app.js').includes('history.replaceState'), 'the carried question is not cleared after use');
  });

  it('keeps the landing on the same tokens and type as the app', () => {
    assert.ok(html.includes('href="styles.css"'), 'the landing does not share the app tokens');
    assert.ok(html.includes('family=Libre+Caslon+Text'), 'the landing does not load the headline face');
    assert.ok(css.includes('.hero-sheet {'), 'the hero sheet is missing');
    assert.ok(css.includes('background: var(--surface);'), 'the hero sheet is not paper');
  });
});

describe('wave 10 about: vanilla film, glow switch, no GSAP, no Three.js', () => {
  const html = read('about.html');
  const js = read('src/about.js');
  const css = read('about.css');

  it('ships the about page with the photo hero, film, glow section and three chapters', () => {
    assert.ok(html.includes('id="heroPhoto"'), 'the hero photo is missing');
    assert.ok(html.includes('id="film"'), 'the film section is missing');
    assert.ok(html.includes('id="glowToggle"'), 'the glow switch is missing');
    assert.equal((html.match(/class="story-chapter"/g) || []).length, 3, 'there are not three story chapters');
    assert.ok(html.includes('Back to the desk'), 'there is no way back to the chat');
    assert.ok(html.includes('What it costs'), 'the costs section is missing');
  });

  it('drives the film from scroll progress in plain JavaScript', () => {
    assert.ok(js.includes("requestAnimationFrame(update)"), 'the film does not run on animation frames');
    assert.ok(js.includes('getTotalLength'), 'the route is not measured before it draws');
    assert.ok(js.includes('strokeDashoffset'), 'the route does not draw from its length');
    assert.ok(js.includes('filmWash'), 'the night does not deepen');
    assert.ok(js.includes("scale(' + scale.toFixed(3) + ')'") || js.includes('scale('), 'the camera does not move in');
    assert.ok(js.includes("prefers-reduced-motion: reduce"), 'the film ignores reduced motion');
    assert.ok(css.includes('.film-still'), 'there is no still film for reduced motion');
  });

  it('has no GSAP, Three.js or seeded lines anywhere in the build', () => {
    for (const f of ['src/about.js', 'about.html', 'src/app.js', 'index.html', 'landing.html']) {
      assert.ok(!read(f).includes('three.module'), `Three.js is still in ${f}`);
      assert.ok(!read(f).includes('gsap'), `GSAP is still in ${f}`);
      assert.ok(!read(f).includes('ScrollTrigger'), `ScrollTrigger is still in ${f}`);
      assert.ok(!read(f).includes('lamplight'), `lamplight is still in ${f}`);
    }
    assert.ok(!fs.existsSync(path.join(ROOT, 'vendor/three.module.js')), 'three.module.js is still vendored');
    assert.ok(!fs.existsSync(path.join(ROOT, 'vendor/gsap.min.js')), 'gsap.min.js is still vendored');
    assert.ok(!fs.existsSync(path.join(ROOT, 'vendor/ScrollTrigger.min.js')), 'ScrollTrigger.min.js is still vendored');
  });

  it('lets the reader switch the lamp glow off and on', () => {
    assert.ok(js.includes("classList.toggle('lamp-glow-off')"), 'the switch does not toggle the glow');
    assert.ok(js.includes("aria-pressed"), 'the switch has no pressed state');
    assert.ok(read('styles.css').includes('.lamp-glow-off .glow-css'), 'the off state does not hide the glow');
  });
});

describe('wave 10 words: plain human words, no em-dashes', () => {
  it('has no em-dash anywhere in the new and touched files', () => {
    for (const f of ['src/app.js', 'src/lamp-glow.js', 'src/about.js', 'src/landing.js', 'index.html', 'about.html', 'landing.html', 'about.css', 'landing.css', 'styles.css', 'tokens.json', 'tests/wave10.test.js']) {
      assert.ok(!hasDash(read(f)), `an em-dash is in ${f}`);
    }
  });

  it('keeps banned marketing words off the landing page too', () => {
    const html = read('landing.html');
    for (const word of ['seamless', 'supercharge', 'elevate', 'unlock', 'AI-powered', 'cutting-edge', 'game-changer', 'next-gen']) {
      assert.ok(!html.toLowerCase().includes(word), `banned word present: ${word}`);
    }
  });
});
