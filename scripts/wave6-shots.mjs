// Wave 6 screenshots: every screen at 1440px, 768px and 390px.
// Run: node scripts/wave6-shots.mjs before   (writes before-*.png)
//      node scripts/wave6-shots.mjs after    (writes after-*.png)
// Writes to docs/redesign/wave6/screenshots/ (local only, never pushed).
// Same headless-Chrome CDP approach as scripts/wave4-shots.mjs: file://
// pages, seeded localStorage sample chat, zero external network.
import { spawn } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url)) + '/..';
const OUT = path.join(ROOT, 'docs/redesign/wave6/screenshots');
const CHROME = process.env.CHROME_BIN
  || ['/opt/meta-chromium/chrome', '/usr/bin/chromium-browser', 'google-chrome']
    .find((c) => c.startsWith('/') ? fs.existsSync(c) : true);

function chromeArgs(debugPort, firstUrl) {
  const policy = 'hatch-webgl-allowed-domains-v1\nexample.com\n';
  const file = path.join(os.tmpdir(), 'grok-replica-webgl-policy.txt');
  fs.writeFileSync(file, policy);
  const sha = createHash('sha256').update(policy).digest('hex');
  return [
    '--headless=new', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage',
    '--allow-file-access-from-files',
    `--user-data-dir=${fs.mkdtempSync(path.join(os.tmpdir(), 'grok-replica-chrome-'))}`,
    `--hatch-webgl-allowed-domains-file=${file}`,
    `--hatch-webgl-allowed-domains-sha256=${sha}`,
    `--remote-debugging-port=${debugPort}`,
    '--window-size=1440,900',
    firstUrl,
  ];
}

const pageUrl = (page) => `file://${ROOT}/${page}`;
const DEBUG_PORT = 9258; // grok-replica wave 6 only; wave 5 used 9257

const SAMPLE_STATE = {
  version: 1,
  settings: { apiKey: '', model: 'gemini-3.8-flash', theme: 'dark' },
  conversations: [
    {
      id: 'sample-chat',
      title: 'Sample chat: recursion',
      createdAt: 1763856000000,
      updatedAt: 1763856000000,
      messages: [
        { role: 'user', text: 'Explain recursion with a short example', usage: null, error: null, ts: 1763856000000 },
        {
          role: 'assistant',
          text: 'Recursion is when a function calls itself to solve a smaller piece of the same problem.\n\n## The shape of it\n\nEvery recursive function has two parts:\n\n- **Base case**: the smallest input, answered directly.\n- **Recursive case**: the input made smaller, then the function runs again.\n\n```python\ndef factorial(n):\n    if n <= 1:      # base case\n        return 1\n    return n * factorial(n - 1)  # recursive case\n\nprint(factorial(5))  # 120\n```\n\n`factorial(5)` calls `factorial(4)`, which calls `factorial(3)`, until it reaches `factorial(1)` and unwinds. The call stack holds each unfinished call, so deep recursion can run out of stack space, that is the main thing to watch.',
          usage: { prompt: 18, candidates: 142, total: 160 },
          error: null,
          ts: 1763856001000,
        },
        { role: 'user', text: 'Show me a long line of code', usage: null, error: null, ts: 1763856002000 },
        {
          role: 'assistant',
          text: 'Here is one long line:\n\n```js\nconst url = "https://api.example.com/v1/users/1234567890/profile?include=posts,comments,followers&token=abcdef0123456789";\n```\n\nThe line above is longer than the phone screen, so it scrolls inside the block.',
          usage: { prompt: 9, candidates: 61, total: 70 },
          error: null,
          ts: 1763856003000,
        },
      ],
    },
  ],
  activeId: 'sample-chat',
};

// Staged streaming state: injects exactly the DOM the app builds while a
// reply streams (a caret at the end of the live reply, a typing indicator
// in a fresh assistant message). The app needs a real Gemini key to reach
// this state live, so the shot stages it. Labelled staged in the report.
const STAGE_STREAMING = `(() => {
  const bodies = document.querySelectorAll('.msg-assistant .msg-body');
  const last = bodies[bodies.length - 1];
  if (last) {
    const caret = document.createElement('span');
    caret.className = 'stream-caret';
    caret.setAttribute('aria-hidden', 'true');
    last.appendChild(caret);
  }
  const root = document.getElementById('chatRoot');
  const typing = document.createElement('div');
  typing.className = 'msg msg-assistant';
  typing.innerHTML = '<div class="msg-head"><span class="msg-mark" aria-hidden="true">G</span><span class="msg-name">Grok Replica</span></div>' +
    '<div class="msg-body"><div class="typing" aria-label="Thinking"><span class="typing-dot"></span><span class="typing-dot"></span><span class="typing-dot"></span></div></div>';
  root.appendChild(typing);
  document.getElementById('chatScroll').scrollTop = document.getElementById('chatScroll').scrollHeight;
  return true;
})()`;

class Cdp {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.nextId = 1;
    this.pending = new Map();
    this.events = [];
    this.ready = new Promise((resolve, reject) => {
      this.ws.onopen = resolve;
      this.ws.onerror = reject;
    });
    this.ws.onmessage = (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(JSON.stringify(msg.error)));
        else resolve(msg.result);
      } else if (msg.method) {
        this.events.push(msg);
      }
    };
  }

  async call(method, params = {}) {
    await this.ready;
    const id = this.nextId++;
    const done = new Promise((resolve, reject) => this.pending.set(id, { resolve, reject }));
    this.ws.send(JSON.stringify({ id, method, params }));
    return done;
  }

  async waitForEvent(method, timeoutMs = 30000) {
    const start = Date.now();
    for (;;) {
      const i = this.events.findIndex((e) => e.method === method);
      if (i >= 0) return this.events.splice(i, 1)[0];
      if (Date.now() - start > timeoutMs) throw new Error(`timed out waiting for ${method}`);
      await delay(100);
    }
  }

  async evaluate(expression) {
    const res = await this.call('Runtime.evaluate', { expression, returnByValue: true });
    if (res.exceptionDetails) throw new Error(JSON.stringify(res.exceptionDetails));
    return res.result?.value;
  }

  close() { try { this.ws.close(); } catch (err) { /* already closed */ } }
}

const SHOTS = [
  { name: '1440-empty-dark.png', width: 1440, seed: false, theme: 'dark', stage: null },
  { name: '1440-empty-light.png', width: 1440, seed: false, theme: 'light', stage: null },
  { name: '1440-chat-dark.png', width: 1440, seed: true, theme: 'dark', stage: null },
  { name: '1440-chat-light.png', width: 1440, seed: true, theme: 'light', stage: null },
  { name: '768-empty-dark.png', width: 768, seed: false, theme: 'dark', stage: null },
  { name: '768-chat-dark.png', width: 768, seed: true, theme: 'dark', stage: null },
  { name: '390-empty-dark.png', width: 390, seed: false, theme: 'dark', stage: null },
  { name: '390-chat-dark.png', width: 390, seed: true, theme: 'dark', stage: null },
  { name: '390-chat-light.png', width: 390, seed: true, theme: 'light', stage: null },
  { name: '1440-streaming-dark.png', width: 1440, seed: true, theme: 'dark', stage: 'streaming' },
  { name: '390-streaming-dark.png', width: 390, seed: true, theme: 'dark', stage: 'streaming' },
  { name: '1440-settings-dark.png', width: 1440, seed: true, theme: 'dark', stage: 'settings' },
  { name: '390-settings-dark.png', width: 390, seed: true, theme: 'dark', stage: 'settings' },
  { name: '1440-typing-dark.png', width: 1440, seed: true, theme: 'dark', stage: 'typing' },
  { name: '390-typing-dark.png', width: 390, seed: true, theme: 'dark', stage: 'typing' },
];

async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  const chrome = spawn(CHROME, chromeArgs(DEBUG_PORT, pageUrl('index.html')));
  try {
    let wsUrl = null;
    for (let i = 0; i < 50; i++) {
      try {
        const res = await fetch(`http://127.0.0.1:${DEBUG_PORT}/json/list`);
        const targets = await res.json();
        const page = targets.find((t) => t.type === 'page' && t.url.includes('grok-replica'))
          || targets.find((t) => t.type === 'page');
        if (page) { wsUrl = page.webSocketDebuggerUrl; break; }
      } catch (err) { /* not up yet */ }
      await delay(200);
    }
    if (!wsUrl) throw new Error('Chrome DevTools did not come up');
    const cdp = new Cdp(wsUrl);
    await cdp.call('Page.enable');
    await cdp.call('Runtime.enable');
    for (const shot of SHOTS) {
      await cdp.call('Emulation.setDeviceMetricsOverride', {
        width: shot.width, height: 844, deviceScaleFactor: 1, mobile: shot.width < 600,
      });
      await cdp.call('Page.navigate', { url: pageUrl('index.html') });
      await cdp.waitForEvent('Page.loadEventFired');
      await delay(600);
      const seedState = shot.seed
        ? { ...SAMPLE_STATE, settings: { ...SAMPLE_STATE.settings, theme: shot.theme } }
        : { version: 1, settings: { apiKey: '', model: 'gemini-3.8-flash', theme: shot.theme }, conversations: [], activeId: null };
      await cdp.evaluate(`localStorage.setItem('grok-replica:v1', ${JSON.stringify(JSON.stringify(seedState))})`);
      const stored = await cdp.evaluate(`localStorage.getItem('grok-replica:v1') !== null`);
      if (!stored) throw new Error('localStorage seeding failed on file://, so this shot cannot render');
      await cdp.call('Page.navigate', { url: pageUrl('index.html') });
      await cdp.waitForEvent('Page.loadEventFired');
      await delay(2500);
      const title = await cdp.evaluate(`document.title`);
      if (title !== 'Grok Replica') throw new Error(`wrong page under test: title is ${title}`);
      if (shot.stage === 'streaming') await cdp.evaluate(STAGE_STREAMING);
      if (shot.stage === 'settings') await cdp.evaluate(`document.getElementById('settingsBtn').click(); true`);
      if (shot.stage === 'typing') await cdp.evaluate(`(() => { const ta = document.getElementById('composerInput'); ta.value = 'Explain recursion with a short example'; ta.dispatchEvent(new Event('input', { bubbles: true })); return true; })()`);
      await delay(400);
      const overflow = await cdp.evaluate(
        `JSON.stringify({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, overflowX: document.documentElement.scrollWidth > document.documentElement.clientWidth })`,
      );
      const { data } = await cdp.call('Page.captureScreenshot', {
        format: 'png', captureBeyondViewport: true,
      });
      const outName = `${process.argv[2] === 'before' ? 'before' : 'after'}-${shot.name}`;
      fs.writeFileSync(path.join(OUT, outName), Buffer.from(data, 'base64'));
      console.log('wrote', outName, overflow);
    }
    // Break-ui worst case (break-ui skill): a 200-character chat title, a
    // 500-character unbroken user message, and a long token count line, at
    // 390px. Reports overflow and whether the topbar title truncates.
    await cdp.call('Emulation.setDeviceMetricsOverride', {
      width: 390, height: 844, deviceScaleFactor: 1, mobile: true,
    });
    await cdp.call('Page.navigate', { url: pageUrl('index.html') });
    await cdp.waitForEvent('Page.loadEventFired');
    await delay(600);
    const worst = {
      ...SAMPLE_STATE,
      settings: { ...SAMPLE_STATE.settings, theme: 'dark' },
      conversations: [{
        ...SAMPLE_STATE.conversations[0],
        title: 'A very long chat title that keeps going and going and going and going and going and going and going and going and going and going and going and going and going and going and going and going and going on',
        messages: [
          { role: 'user', text: 'x'.repeat(500), usage: null, error: null, ts: 1763856000000 },
          ...SAMPLE_STATE.conversations[0].messages,
        ],
      }],
    };
    await cdp.evaluate(`localStorage.setItem('grok-replica:v1', ${JSON.stringify(JSON.stringify(worst))})`);
    await cdp.call('Page.navigate', { url: pageUrl('index.html') });
    await cdp.waitForEvent('Page.loadEventFired');
    await delay(2500);
    const worstCase = await cdp.evaluate(`JSON.stringify({
      overflowX: document.documentElement.scrollWidth > document.documentElement.clientWidth,
      titleClipped: (() => { const t = document.getElementById('chatTitle'); return t.scrollWidth > t.clientWidth + 1; })(),
      titleText: document.getElementById('chatTitle').textContent.slice(0, 40),
    })`);
    console.log('worst-case 390px:', worstCase);
    cdp.close();
  } finally {
    chrome.kill('SIGTERM');
  }
}

main().catch((err) => { console.error(err); process.exit(1); });
