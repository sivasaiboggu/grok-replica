// Grok Replica - wave 11 guards: first light over the roofs. Deep
// teal, Bricolage Grotesque throughout, round 16px corners with pill
// buttons, a real sunrise photograph by Helder Sato on Pexels, a thin
// teal first-light line that climbs the photo once, and the chat on
// morning paper. Plain CSS light only, no GPU layer, no shaders, no
// Three.js, no GSAP, no seeded lines. This file replaces
// tests/wave10.test.js, tests/wave8.test.js, tests/wave8-rework.test.js
// and tests/wave7.test.js, which pinned the superseded night-desk
// looks and were failing at the wave 10 head; the guards that still
// describe live behaviour are carried forward here.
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
const PHOTO_URL = 'https://images.pexels.com/photos/8454560/pexels-photo-8454560.jpeg?auto=compress&cs=tinysrgb&w=1600';

describe('wave 11 first light: deep teal, Bricolage, round corners', () => {
  const css = read('styles.css');
  const tokens = JSON.parse(read('tokens.json'));

  it('pins the deep teal accent in both themes', () => {
    assert.equal(tokens.design.palette.light.accent, '#0e5a51');
    assert.equal(tokens.design.palette.dark.accent, '#7fc4b6');
    assert.ok(css.includes('--accent: #0e5a51;'), 'the light accent is missing');
    assert.ok(css.includes('--accent: #7fc4b6;'), 'the dark accent is missing');
    assert.ok(!css.includes('#22427a'), 'the old ink blue is still in the CSS');
    assert.ok(!css.includes('#8aa7d6'), 'the old ink blue is still in the CSS');
    assert.ok(!css.includes('#d97706'), 'the old lamp amber is still in the CSS');
  });

  it('pins the morning paper palette in both themes', () => {
    assert.equal(tokens.design.palette.light.bg, '#f8f3e6');
    assert.equal(tokens.design.palette.light.surface, '#fffdf6');
    assert.equal(tokens.design.palette.light.text, '#20302a');
    assert.equal(tokens.design.palette.dark.bg, '#101b17');
    assert.equal(tokens.design.palette.dark.surface, '#182622');
    assert.equal(tokens.design.palette.dark.text, '#f0ebdd');
    assert.equal(tokens.design.palette.dark.faint, '#8a968d');
    assert.equal(tokens.design.palette.dark.danger, '#f4706a');
    assert.equal(tokens.design.type.head, 'Bricolage Grotesque');
    assert.equal(tokens.design.type.text, 'Bricolage Grotesque');
  });

  it('keeps every corner round: panels 16, controls 12, buttons pill, marks round', () => {
    assert.equal(tokens.design.radius.panel, 16);
    assert.equal(tokens.design.radius.control, 12);
    assert.equal(tokens.design.radius.pill, 999);
    assert.equal(tokens.design.radius.surface, 16);
    assert.equal(tokens.design.radius.code, 12);
    assert.ok(css.includes('--radius: 16px;'), 'the radius token is not 16px');
    const found = [...css.matchAll(/border-radius:\s*([^;]+);/g)].map((m) => m[1].trim());
    for (const value of found) {
      assert.ok(value === '16px' || value === '12px' || value === '999px' || value === '50%' || value === 'var(--composer-radius)', `radius ${value} is not on the round scale`);
    }
    assert.ok(!/border-radius:\s*2px/.test(css), 'a sharp 2px corner is still in the CSS');
  });

  it('rises lightly on the one rising ease curve', () => {
    assert.ok(css.includes('--ease: cubic-bezier(0.22, 1, 0.36, 1);'), 'the rising ease token is missing');
    assert.ok(!css.includes('cubic-bezier(0.3, 0, 0.2, 1)'), 'the old steady curve is still there');
    assert.ok(!css.includes('cubic-bezier(0.16, 1, 0.3, 1)'), 'the old floaty curve is still there');
  });

  it('differs from the wave 10 look on accent, font, corners, movement and hero', () => {
    assert.ok(!css.includes('--glow-a:'), 'the glow tokens are still there');
    assert.ok(!css.includes('--glow-b:'), 'the glow tokens are still there');
    assert.ok(!read('src/app.js').includes('mountLampGlow'), 'the lamp glow mount is still in the app');
    assert.ok(!fs.existsSync(path.join(ROOT, 'src/lamp-glow.js')), 'the lamp glow module is still there');
    assert.ok(!fs.existsSync(path.join(ROOT, 'src/lamplight.js')), 'the seeded lamplight module is still there');
    assert.ok(!fs.existsSync(path.join(ROOT, 'vendor/shaders.bundle.js')), 'the shaders bundle is still vendored');
    assert.ok(!read('index.html').includes('Libre+Caslon'), 'Caslon is still loaded');
    assert.ok(!read('index.html').includes('IBM+Plex'), 'Plex Mono is still loaded');
  });
});

describe('wave 11 photograph: one real sunrise, credited, with a fallback', () => {
  const css = read('styles.css');
  const js = read('src/app.js');
  const dawn = read('src/dawn.js');
  const tokens = JSON.parse(read('tokens.json'));

  it('uses the verified Pexels photo in the app, the landing page and the About page', () => {
    assert.equal(tokens.design.photo.url, PHOTO_URL);
    assert.equal(tokens.design.photo.credit, 'Helder Sato on Pexels');
    assert.equal(tokens.design.photo.page, 'https://www.pexels.com/photo/early-sunrise-above-roofs-through-the-window-8454560/');
    assert.ok(dawn.includes(PHOTO_URL), 'the dawn module does not carry the photo');
    assert.ok(js.includes('DAWN_PHOTO.url'), 'the plate does not use the shared photo');
    assert.ok(read('landing.html').includes(PHOTO_URL), 'the landing hero does not use the photo');
    assert.ok(read('about.html').includes(PHOTO_URL), 'the About hero does not use the photo');
  });

  it('credits the photographer in the footers, never as a caption under the photo', () => {
    assert.ok(read('landing.html').includes('Sunrise photograph by Helder Sato on Pexels.'), 'the landing footer does not credit the photo');
    assert.ok(read('about.html').includes('Sunrise photograph by Helder Sato on Pexels.'), 'the About footer does not credit the photo');
    assert.ok(!read('landing.html').includes('<figcaption'), 'a caption sits under the photo');
  });

  it('hides a photo that fails to load instead of showing a broken icon', () => {
    assert.ok(dawn.includes('export function hideImageIfBroken(img)'), 'the shared helper is missing');
    assert.ok(dawn.includes("img.addEventListener('error', hide)"), 'the helper does not listen for load errors');
    assert.ok(js.includes('hideImageIfBroken(img)'), 'the empty-state photo does not use the helper');
    assert.ok(read('src/landing.js').includes('hideImageIfBroken(heroPhoto.querySelector'), 'the landing hero photo does not use the helper');
    assert.ok(read('src/about.js').includes('hideImageIfBroken(filmImg)'), 'the film photo does not use the helper');
    assert.ok(!read('about.html').includes('alt="A desk lamp'), 'the film photo still carries alt text that shows when it fails');
  });

  it('holds the page if the photo fails to load', () => {
    assert.ok(css.includes('background: var(--bg);'), 'the main has no paper ground');
    assert.ok(!css.includes('background-color: var(--glow-b);'), 'the old ink ground is still behind the main');
    assert.ok(css.includes('.empty-photo {'), 'the photo plate is missing');
    assert.ok(css.includes('background: var(--dawn-b);'), 'the photo plate has no teal ground');
    assert.ok(css.includes('aspect-ratio: 16 / 9;'), 'the photo plate collapses when the photo fails');
    assert.ok(read('about.css').includes('.film-photo { position: relative; width: min(960px, 94vw); aspect-ratio: 16 / 9;'), 'the film plate collapses when the photo fails');
  });

  it('shows the sunrise as a photo plate in the empty state, with the first light over it', () => {
    assert.ok(js.includes("photo.className = 'empty-photo';"), 'the empty state has no photo plate');
    assert.ok(js.includes('mountDawnLight(lightHost)'), 'the plate does not mount the first light');
    assert.ok(css.includes('.empty-photo { position: relative; margin-top: 48px;'), 'the plate gap is not 48px');
  });
});

describe('wave 11 first light: plain CSS, no GPU layer', () => {
  const dawn = read('src/dawn.js');
  const css = read('styles.css');

  it('draws the light with plain CSS only: wash, line, grain', () => {
    assert.ok(dawn.includes("engine: 'plain CSS, no GPU layer'"), 'the light does not say it is plain CSS');
    assert.ok(dawn.includes("export function mountDawnLight(host)"), 'the mount function is missing');
    assert.ok(!dawn.includes('createShader'), 'the light still uses createShader');
    assert.ok(!dawn.includes('navigator.gpu'), 'the light still reaches for WebGPU');
    assert.ok(!dawn.includes('https://cdn'), 'the light loads from a CDN');
    assert.ok(!dawn.includes('unpkg'), 'the light loads from unpkg');
    assert.ok(!read('index.html').includes('shaders'), 'the app shell loads the shader bundle directly');
  });

  it('keeps the light in the deep teal palette with the line climbing to the horizon', () => {
    assert.ok(dawn.includes("washA: '#0e5a51'"), 'the wash is not deep teal');
    assert.ok(dawn.includes("washB: '#12312c'"), 'the wash ground is not deep teal');
    assert.ok(dawn.includes('lineAt: 0.38'), 'the line does not rest at the horizon');
    assert.ok(dawn.includes('grainStrength: 0.12'), 'the grain strength is not 0.12');
    assert.ok(css.includes('.dawn-light .dawn-wash'), 'the CSS wash layer is missing');
    assert.ok(css.includes('linear-gradient(to top, color-mix(in srgb, var(--dawn-a)'), 'the CSS wash is not the teal rise');
    assert.ok(css.includes('.dawn-light .dawn-grain'), 'the CSS grain layer is missing');
    assert.ok(css.includes('feTurbulence'), 'the grain is not an SVG turbulence');
    assert.ok(css.includes('@keyframes dawn-rise'), 'the line climb is missing');
    assert.ok(css.includes('animation: dawn-rise 900ms var(--ease) both;'), 'the line does not climb once in 900ms');
  });

  it('lets the line rest at the horizon when motion is reduced or the entrance already played', () => {
    assert.ok(css.includes('.dawn-light .dawn-line { animation: none; top: 38%; }'), 'reduced motion does not rest the line');
    assert.ok(css.includes('.empty.played .dawn-line { animation: none; top: 38%; }'), 'a played empty state replays the climb');
  });
});

describe('wave 11 carried forward: drawer, sheets, numbered list, session flag', () => {
  const html = read('index.html');
  const css = read('styles.css');
  const js = read('src/app.js');

  it('keeps the drawer sidebar with its mark, filled new-chat action and key dot', () => {
    assert.ok(html.includes('class="wordmark-mark"'), 'the wordmark has no mark');
    assert.ok(html.includes('class="wordmark-words"'), 'the wordmark words are not stacked');
    assert.ok(html.includes('Study clone'), 'the study-clone label is gone');
    assert.ok(/\.sidebar \{[^}]*background: var\(--surface\);/.test(css), 'the drawer is not on the surface tone');
    assert.ok(/\.new-chat-btn \{[^}]*background: var\(--text\);/.test(css), 'new chat is not the filled-paper action');
    assert.ok(/\.sidebar-section \{[^}]*text-transform: uppercase;/.test(css), 'the section label is not set out');
    assert.ok(/\.sidebar-item\.active \{[^}]*background: var\(--surface-2\);/.test(css), 'the active chat has no surface tint');
    assert.ok(!css.includes('inset 2px 0 0 var(--accent)'), 'the active chat still carries a side stripe');
    assert.ok(css.includes('.key-state::before'), 'the key state has no dot');
    assert.ok(css.includes('.key-state.ok::before'), 'the saved-key dot never fills');
  });

  it('shows the mark beside a plain title and an icon share button', () => {
    assert.ok(html.includes('class="topbar-mark"'), 'the topbar has no mark');
    assert.ok(/\.chat-title \{[^}]*color: var\(--text\);/.test(css), 'the chat title is still muted');
    assert.ok(html.includes('id="copyChatBtn"'), 'the share button is gone');
    const btn = html.match(/<button[^>]*id="copyChatBtn"[^>]*>[\s\S]*?<\/button>/)[0];
    assert.ok(btn.includes('<svg'), 'the share button has no icon');
    assert.ok(btn.includes('Share'), 'the share button lost its word');
  });

  it('labels the user note and sheets the assistant reply', () => {
    assert.ok(js.includes("label.className = 'msg-user-label';"), 'the user note has no label');
    assert.ok(js.includes("label.textContent = 'You';"), 'the user label does not say You');
    assert.ok(/\.msg-assistant \{[^}]*background: var\(--surface\);/.test(css), 'the reply is not a paper sheet');
    assert.ok(/\.msg-assistant \{[^}]*border: 1px solid var\(--border\);/.test(css), 'the sheet has no border');
    assert.ok(/\.msg-user-bubble \{[^}]*border: 1px solid var\(--border-strong\);/.test(css), 'the user note has no border');
    assert.ok(/\.msg-actions \{[^}]*border-top: 1px solid var\(--border\);/.test(css), 'the sheet actions have no hairline');
  });

  it('lists the questions with numbers, one card each', () => {
    assert.ok(js.includes("chips.className = 'tonight-list';"), 'the list is not the tonight list');
    assert.ok(js.includes("no.className = 'tonight-no';"), 'the rows have no numbers');
    assert.ok(js.includes("text.className = 'tonight-text';"), 'the rows have no text span');
    assert.ok(!js.includes("chips.className = 'chips';"), 'the old chip row is still there');
    assert.ok(/\.tonight-list \{[^}]*display: flex;[^}]*flex-direction: column;/.test(css), 'the list is not a column');
    assert.ok(/\.tonight-list \.chip \{[^}]*border: 1px solid var\(--border\);/.test(css), 'the rows have no card border');
  });

  it('keeps the headline, the support lines and the three questions', () => {
    assert.ok(js.includes("'<h1>Ask the question that kept you up</h1>'"), 'the headline moved');
    assert.ok(js.includes("'Why does my recursion never stop'"), 'the recursion question is gone');
    assert.ok(js.includes("'Find the bug in my Python loop'"), 'the Python question is gone');
    assert.ok(js.includes("'TCP vs UDP, in plain words'"), 'the TCP question is gone');
  });

  it('plays the entrance once per session and links About from Settings', () => {
    assert.ok(js.includes("sessionStorage.getItem('grok-replica-empty-played')"), 'the session flag is not read');
    assert.ok(js.includes("empty.classList.add('played')"), 'a played empty state is not marked');
    assert.ok(css.includes('.empty.played > *, .composer-wrap.played { animation: none; }'), 'a played empty state still animates');
    assert.ok(html.includes('href="about.html"'), 'Settings does not link to About');
  });
});

describe('wave 11 landing: plain words, preview, features, honest questions', () => {
  const html = read('landing.html');
  const css = read('landing.css');
  const js = read('src/landing.js');

  it('ships the landing page with a two-column hero, preview, three features, questions and a closing call', () => {
    assert.ok(html.includes('<header class="hero"'), 'the hero is missing');
    assert.ok(html.includes('class="hero-main"'), 'the hero is not two columns');
    assert.ok(html.includes('class="hero-copy"'), 'the hero copy column is missing');
    assert.ok(html.includes('id="heroPhoto"'), 'the hero photo plate is missing');
    assert.ok(html.includes('id="preview"'), 'the preview section is missing');
    assert.ok(html.includes('class="feature-list"'), 'the feature list is missing');
    assert.equal((html.match(/class="feature"/g) || []).length, 3, 'there are not three features');
    assert.ok(html.includes('id="questions"'), 'the questions section is missing');
    assert.equal((html.match(/<details>/g) || []).length, 4, 'there are not four questions');
    assert.ok(html.includes('First light, one question at a time'), 'the closing call is missing');
    assert.ok(html.includes('Start asking'), 'there is no way into the app');
    assert.ok(!html.includes('Open the desk'), 'the old desk call is still there');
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
    assert.ok(html.includes('family=Bricolage+Grotesque'), 'the landing does not load the one face');
    assert.ok(css.includes('.hero-photo {'), 'the hero photo plate is missing');
    assert.ok(css.includes('background: var(--dawn-b);'), 'the hero plate has no teal ground');
  });

  it('keeps the preview New chat link readable: dark text on the filled pill', () => {
    // The link is an anchor, so its rule must beat `.landing a`, which
    // sets links to inherit, or the text vanishes into the pill.
    assert.ok(css.includes('.mini-side .mini-new {'), 'the preview New chat rule is not specific enough');
    assert.ok(/\.mini-side \.mini-new \{[^}]*color: var\(--bg\);/.test(css), 'the preview New chat text is not dark on the pill');
  });
});

describe('wave 11 about: vanilla film, light switch, no GSAP, no Three.js', () => {
  const html = read('about.html');
  const js = read('src/about.js');
  const css = read('about.css');

  it('ships the about page with the photo hero, film, light section and three chapters', () => {
    assert.ok(html.includes('id="heroPhoto"'), 'the hero photo is missing');
    assert.ok(html.includes('id="film"'), 'the film section is missing');
    assert.ok(html.includes('id="lightToggle"'), 'the light switch is missing');
    assert.equal((html.match(/class="story-chapter"/g) || []).length, 3, 'there are not three story chapters');
    assert.ok(html.includes('Back to the app'), 'there is no way back to the chat');
    assert.ok(html.includes('What it costs'), 'the costs section is missing');
    assert.ok(html.includes('The first light'), 'the first-light section is missing');
  });

  it('drives the film from scroll progress in plain JavaScript', () => {
    assert.ok(js.includes("requestAnimationFrame(update)"), 'the film does not run on animation frames');
    assert.ok(js.includes('getTotalLength'), 'the route is not measured before it draws');
    assert.ok(js.includes('strokeDashoffset'), 'the route does not draw from its length');
    assert.ok(js.includes('filmWash'), 'the haze does not lift');
    assert.ok(js.includes("scale(' + scale.toFixed(3) + ')'") || js.includes('scale('), 'the camera does not move in');
    assert.ok(js.includes("prefers-reduced-motion: reduce"), 'the film ignores reduced motion');
    assert.ok(css.includes('.film-still'), 'there is no still film for reduced motion');
    assert.ok(js.includes('(0.4 * (1 - clamp01((p - 0.33) / 0.33)))'), 'the haze does not lift as the light rises');
  });

  it('has no GSAP, Three.js or seeded lines anywhere in the build', () => {
    for (const f of ['src/about.js', 'about.html', 'src/app.js', 'index.html', 'landing.html']) {
      assert.ok(!read(f).includes('three.module'), `Three.js is still in ${f}`);
      assert.ok(!read(f).includes('gsap'), `GSAP is still in ${f}`);
      assert.ok(!read(f).includes('ScrollTrigger'), `ScrollTrigger is still in ${f}`);
      assert.ok(!read(f).includes('lamplight'), `lamplight is still in ${f}`);
      assert.ok(!read(f).includes('lamp-glow'), `lamp glow is still in ${f}`);
    }
    assert.ok(!fs.existsSync(path.join(ROOT, 'vendor/three.module.js')), 'three.module.js is still vendored');
    assert.ok(!fs.existsSync(path.join(ROOT, 'vendor/gsap.min.js')), 'gsap.min.js is still vendored');
    assert.ok(!fs.existsSync(path.join(ROOT, 'vendor/ScrollTrigger.min.js')), 'ScrollTrigger.min.js is still vendored');
    assert.ok(!fs.existsSync(path.join(ROOT, 'vendor/shaders.bundle.js')), 'shaders.bundle.js is still vendored');
  });

  it('lets the reader switch the first light off and on', () => {
    assert.ok(js.includes("classList.toggle('dawn-light-off')"), 'the switch does not toggle the light');
    assert.ok(js.includes("aria-pressed"), 'the switch has no pressed state');
    assert.ok(read('styles.css').includes('.dawn-light-off .dawn-wash'), 'the off state does not hide the light');
  });
});

describe('wave 11 words: plain human words, no em-dashes', () => {
  it('has no em-dash anywhere in the new and touched files', () => {
    for (const f of ['src/app.js', 'src/dawn.js', 'src/about.js', 'src/landing.js', 'index.html', 'about.html', 'landing.html', 'about.css', 'landing.css', 'styles.css', 'tokens.json', 'package.json', 'tests/wave11.test.js', 'tests/wave4.test.js', 'tests/wave5.test.js', 'tests/layout.test.js', 'tests/wave3.test.js']) {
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
