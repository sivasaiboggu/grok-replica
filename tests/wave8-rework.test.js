// Grok Replica - wave 8 rework guards: the complete UI rebuild.
// The drawer sidebar, the paper-sheet replies, the user note, the
// numbered tonight list, the fuller desk scene, and the About page
// scroll film (camera in, window parts, route draws itself).
// Source-level checks, the same style as tests/wave8.test.js.
// Run: npm test (node --test tests/*.test.js)
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url)) + '/..';
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const hasDash = (s) => s.includes('\u2014');

describe('wave 8 rework sidebar: the desk drawer', () => {
  const html = read('index.html');
  const css = read('styles.css');

  it('stacks the wordmark under a lamp mark and fills the new-chat button with paper', () => {
    assert.ok(html.includes('class="wordmark-mark"'), 'the wordmark has no mark');
    assert.ok(html.includes('class="wordmark-words"'), 'the wordmark words are not stacked');
    assert.ok(html.includes('Study clone'), 'the study-clone label is gone');
    assert.ok(/\.sidebar \{[^}]*background: var\(--surface\);/.test(css), 'the drawer is not on the surface tone');
    assert.ok(/\.new-chat-btn \{[^}]*background: var\(--text\);/.test(css), 'new chat is not the filled-paper action');
    assert.ok(/\.sidebar-section \{[^}]*text-transform: uppercase;/.test(css), 'the section label is not set out');
  });

  it('marks the open chat with an inset bar and the key state with a dot', () => {
    assert.ok(/\.sidebar-item\.active \{[^}]*box-shadow: inset 2px 0 0 var\(--text\);/.test(css), 'the active chat has no inset bar');
    assert.ok(css.includes('.key-state::before'), 'the key state has no dot');
    assert.ok(css.includes('.key-state.ok::before'), 'the saved-key dot never fills');
  });
});

describe('wave 8 rework topbar: a mark, a title, a share button', () => {
  const html = read('index.html');
  const css = read('styles.css');

  it('shows the lamp mark beside a plain title and an icon share button', () => {
    assert.ok(html.includes('class="topbar-mark"'), 'the topbar has no mark');
    assert.ok(/\.chat-title \{[^}]*color: var\(--text\);/.test(css), 'the chat title is still muted');
    assert.ok(html.includes('id="copyChatBtn"'), 'the share button is gone');
    const btn = html.match(/<button[^>]*id="copyChatBtn"[^>]*>[\s\S]*?<\/button>/)[0];
    assert.ok(btn.includes('<svg'), 'the share button has no icon');
    assert.ok(btn.includes('Share'), 'the share button lost its word');
  });
});

describe('wave 8 rework chat: paper sheets and user notes', () => {
  const js = read('src/app.js');
  const css = read('styles.css');

  it('labels the user note and sheets the assistant reply', () => {
    assert.ok(js.includes("label.className = 'msg-user-label';"), 'the user note has no label');
    assert.ok(js.includes("label.textContent = 'You';"), 'the user label does not say You');
    assert.ok(/\.msg-assistant \{[^}]*background: var\(--surface\);/.test(css), 'the reply is not a paper sheet');
    assert.ok(/\.msg-assistant \{[^}]*border: 1px solid var\(--border\);/.test(css), 'the sheet has no border');
    assert.ok(/\.msg-user-bubble \{[^}]*border: 1px solid var\(--border-strong\);/.test(css), 'the user note has no border');
    assert.ok(/\.msg-actions \{[^}]*border-top: 1px solid var\(--border\);/.test(css), 'the sheet actions have no hairline');
  });
});

describe('wave 8 rework empty state: the numbered tonight list', () => {
  const js = read('src/app.js');
  const css = read('styles.css');

  it('lists tonight questions with numbers, one line each', () => {
    assert.ok(js.includes("chips.className = 'tonight-list';"), 'the list is not the tonight list');
    assert.ok(js.includes("no.className = 'tonight-no';"), 'the rows have no numbers');
    assert.ok(js.includes("text.className = 'tonight-text';"), 'the rows have no text span');
    assert.ok(!js.includes("chips.className = 'chips';"), 'the old chip row is still there');
    assert.ok(/\.tonight-list \{[^}]*display: flex;[^}]*flex-direction: column;/.test(css), 'the list is not a column');
    assert.ok(/\.tonight-list \.chip \{[^}]*border-top: 1px solid var\(--border\);/.test(css), 'the rows have no hairlines');
  });

  it('keeps the headline, the support lines and the three questions', () => {
    assert.ok(js.includes("'<h1>What are you studying tonight</h1>'"), 'the headline moved');
    assert.ok(js.includes("'Why does my recursion never stop'"), 'the recursion question is gone');
    assert.ok(js.includes("'Find the bug in my Python loop'"), 'the Python question is gone');
    assert.ok(js.includes("'TCP vs UDP, in plain words'"), 'the TCP question is gone');
  });
});

describe('wave 8 rework scene: books and a coffee ring join the desk', () => {
  const js = read('src/app.js');
  const scene = js.slice(js.indexOf('scene.innerHTML ='), js.indexOf('empty.appendChild(scene);'));

  it('adds a stack of books and a coffee ring, flat and amber-free', () => {
    assert.ok(scene.includes('<rect x="48" y="118" width="72" height="14"'), 'the book stack is missing');
    assert.ok(scene.includes('<rect x="56" y="104" width="60" height="14"'), 'the top book is missing');
    assert.ok(scene.includes('<circle cx="688" cy="124" r="7"'), 'the coffee ring is missing');
    assert.ok((scene.match(/var\(--accent\)/g) || []).length === 1, 'the scene uses amber more than once');
    assert.ok(!/gradient|blur|filter/.test(scene), 'the scene uses a gradient, blur or filter');
  });
});

describe('wave 8 rework film: the night, up close', () => {
  const html = read('about.html');
  const js = read('src/about.js');
  const css = read('about.css');

  it('ships the pinned film with a camera group, a route and three beats', () => {
    assert.ok(html.includes('id="film"'), 'the film section is missing');
    assert.ok(html.includes('id="film-camera"'), 'the camera group is missing');
    assert.ok(html.includes('id="film-route"'), 'the route is missing');
    assert.ok(html.includes('id="film-dot"'), 'the route dot is missing');
    assert.ok(html.includes('id="film-window-left"'), 'the left window half is missing');
    assert.ok(html.includes('id="film-window-right"'), 'the right window half is missing');
    assert.ok(html.includes('id="film-stars"'), 'the film stars are missing');
    assert.equal((html.match(/class="film-beat"/g) || []).length, 3, 'there are not three film beats');
  });

  it('scrubs the film with ScrollTrigger: camera in, window parts, route draws', () => {
    assert.ok(js.includes("trigger: '#film'"), 'the film has no ScrollTrigger');
    assert.ok(js.includes('scrub: 0.6') || js.includes('scrub'), 'the film does not scrub');
    assert.ok(js.includes("svgOrigin: '480 200'"), 'the camera does not move into the lamp');
    assert.ok(js.includes("x: -56"), 'the left window half never parts');
    assert.ok(js.includes("x: 56"), 'the right window half never parts');
    assert.ok(js.includes('getTotalLength'), 'the route is not measured before it draws');
    assert.ok(js.includes('strokeDashoffset: 0'), 'the route never draws itself');
    assert.ok(js.includes("film.classList.add('film-still')"), 'there is no still film for reduced motion');
  });

  it('pins the stage, keeps the beats readable without JavaScript, and stays still when asked', () => {
    assert.ok(/\.film-stage \{[^}]*position: sticky;/.test(css), 'the film stage does not pin');
    assert.ok(css.includes('.film-still'), 'the still film has no styles');
    assert.ok(css.includes('.film-live .film-beat'), 'the beats are not stacked only once the film goes live');
    assert.ok(css.includes('@media (prefers-reduced-motion: reduce)'), 'the film CSS ignores reduced motion');
  });
});

describe('wave 8 rework: the lamplight seed stays 7', () => {
  const lamp = read('src/lamplight.js');

  it('keeps the chosen seed and the same defaults', () => {
    assert.ok(lamp.includes('LAMPLIGHT_SEED = 7'), 'the chosen seed is not 7');
    assert.ok(lamp.includes('seed: 7, speed: 0.35, lines: 90'), 'the defaults moved');
  });
});

describe('wave 8 rework words: plain human words, no em-dashes', () => {
  it('has no em-dash anywhere in the new and touched files', () => {
    for (const f of ['src/app.js', 'src/lamplight.js', 'src/about.js', 'index.html', 'about.html', 'about.css', 'styles.css', 'tests/wave8-rework.test.js']) {
      assert.ok(!hasDash(read(f)), `an em-dash is in ${f}`);
    }
  });
});
