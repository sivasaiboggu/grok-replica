// Grok Replica - static layout checks: the page must not overflow at
// 390px or 1280px, and the shell must be complete. These catch the
// classes of bug that screenshots alone can miss.
// Run: npm test (node --test tests/*.test.js)
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { MODELS } from '../src/gemini.js';

const ROOT = path.dirname(fileURLToPath(import.meta.url)) + '/..';
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

describe('layout guards', () => {
  const html = read('index.html');
  const css = read('styles.css');

  it('has a viewport meta tag for mobile', () => {
    assert.ok(html.includes('name="viewport"'));
    assert.ok(html.includes('width=device-width'));
  });

  it('uses border-box everywhere', () => {
    assert.ok(css.includes('* { box-sizing: border-box; }'));
  });

  it('has no 100vw widths (the classic horizontal-overflow bug)', () => {
    assert.ok(!/width:\s*100vw/.test(css), '100vw found in CSS');
  });

  it('has no fixed pixel width on the chat column or composer', () => {
    assert.ok(!/\.chat\s*{[^}]*width:\s*\d+px/.test(css));
    assert.ok(!/\.composer\s*{[^}]*width:\s*\d+px/.test(css));
  });

  it('constrains the chat column with a max-width', () => {
    assert.ok(css.includes('--column-w: 768px'));
    assert.ok(css.includes('max-width: var(--column-w)'));
  });

  it('applies the chat column to #chatRoot, where messages actually render', () => {
    // Regression: messages render into #chatRoot, not a .chat element,
    // so a .chat-only rule left the column with no max-width, no
    // centering and no gutter - code blocks ran edge to edge on a phone.
    assert.ok(/\.chat,\s*#chatRoot\s*{[^}]*max-width:\s*var\(--column-w\)/.test(css));
    assert.ok(/\.chat,\s*#chatRoot\s*{[^}]*padding:\s*16px 16px 12px/.test(css) || css.includes('.chat, #chatRoot { padding: 16px 16px 12px; }'));
    assert.ok(html.includes('id="chatRoot"'));
  });

  it('keeps code blocks inside the column on a phone', () => {
    // The min-width: 0 chain stops a long unbroken line in a <pre>
    // from forcing its ancestors wider; the pre scrolls inside the
    // block instead. The head label truncates rather than pushing the
    // Copy button out of the block.
    assert.ok(css.includes('.chat-scroll { flex: 1; min-width: 0;'));
    assert.ok(css.includes('.msg-body { font-size: 15px; line-height: 1.65; word-break: break-word; overflow-wrap: anywhere; min-width: 0; }')); // wave 5: body type moved from 15.5px onto the 15px scale step
    assert.ok(css.includes('.code-block { margin: 0 0 14px; border: 1px solid var(--border); border-radius: 12px; overflow: hidden; max-width: 100%; min-width: 0; }'));
    assert.ok(/\.code-block pre \{[^}]*overflow-x: auto;[^}]*max-width: 100%;/.test(css));
    assert.ok(css.includes('.code-block-head > span { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }'));
  });

  it('has a mobile breakpoint that hides the sidebar off-canvas', () => {
    assert.ok(css.includes('@media (max-width: 768px)'));
    assert.ok(css.includes('transform: translateX(-102%)'));
  });

  it('keeps the composer usable on small screens', () => {
    assert.ok(css.includes('.composer-hint { display: none; }'), 'hint not hidden on mobile');
  });

  it('respects prefers-reduced-motion', () => {
    assert.ok(css.includes('@media (prefers-reduced-motion: reduce)'));
  });

  it('wires every id the app JS expects', () => {
    const ids = [
      'sidebar', 'scrim', 'menuBtn', 'closeSidebarBtn', 'wordmark',
      'newChatBtn', 'searchInput', 'chatList', 'settingsBtn', 'themeBtn',
      'themeBtnLabel', 'keyState', 'chatTitle', 'copyChatBtn',
      'chatScroll', 'chatRoot', 'composerInput', 'sendBtn', 'stopBtn',
      'settingsModal', 'apiKeyInput', 'toggleKeyVisibility',
      'saveSettingsBtn', 'clearDataBtn', 'toast',
    ];
    for (const id of ids) {
      assert.ok(html.includes(`id="${id}"`), `missing element #${id}`);
    }
  });

  it('loads the app as a module and links the stylesheet', () => {
    assert.ok(html.includes('<script type="module" src="src/app.js">'));
    assert.ok(html.includes('<link rel="stylesheet" href="styles.css">'));
  });

  it('has no external script dependency besides fonts', () => {
    const scripts = [...html.matchAll(/<script[^>]*src="([^"]+)"/g)].map((m) => m[1]);
    assert.deepEqual(scripts, ['src/app.js']);
  });

  it('shows the open chat title in the topbar, never the model name', () => {
    // Wave 4: the model name lives in Settings only. The topbar names
    // the open chat in plain words, so the screen never shows a model
    // name or any technical label.
    assert.ok(html.includes('id="chatTitle"'), 'chat title missing from the topbar');
    const topbar = html.slice(html.indexOf('<header class="topbar">'), html.indexOf('</header>'));
    assert.ok(!/Gemini|gemini|model/i.test(topbar), 'topbar still names a model');
    assert.ok(!html.includes('id="modelLabel"'), 'old model label still in the page');
    assert.ok(!html.includes('id="modelSelect"'), 'dead model picker still in the page');
    assert.ok(!html.includes('id="settingsModelSelect"'), 'dead settings model picker still in the page');
    // Settings still names the one live model plainly, in plain words.
    assert.ok(html.includes('Gemini 3.8 Flash'), 'Settings no longer names the live model');
    assert.ok(!/gemini-2\.5|gemini-2\.0/.test(html), 'retired model name still in the page');
    assert.equal(MODELS.length, 1, 'more than one model offered');
    assert.equal(MODELS[0].id, 'gemini-3.8-flash');
  });

  it('does not promise the Share button copies a link', () => {
    // Share copies the chat as Markdown (there is no shareable link -
    // chats live in this browser only), so its title must say so.
    const btn = html.match(/<button[^>]*id="copyChatBtn"[^>]*>/)[0];
    const title = btn.match(/title="([^"]*)"/)?.[1] ?? '';
    assert.ok(!/link/i.test(title), 'Share button still promises a link');
    assert.ok(/Markdown/.test(title), 'Share button does not say what it copies');
  });
});
