// Wave 10 verification shots: landing, app empty and chat, About page
// and film checkpoints, at 1440, 768 and 390, dark and light.
// Runs over http (module imports need it) with the Playwright Chromium
// this VM already has. Writes to .scratch/shots/ (local only, never
// committed). Run: node scripts/wave10-shots.mjs
import { chromium } from '/home/hatch/.wave3-audit-tools/node_modules/playwright-core/index.mjs';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url)) + '/..';
const OUT = path.join(ROOT, '.scratch', 'shots');
fs.mkdirSync(OUT, { recursive: true });

const SAMPLE_STATE = {
  version: 1,
  settings: { apiKey: '', model: 'gemini-3.8-flash', theme: 'dark' },
  conversations: [
    {
      id: 'sample-chat',
      title: 'Sample chat',
      createdAt: 1763856000000,
      updatedAt: 1763856000000,
      messages: [
        { role: 'user', text: 'Why does my recursion never stop', usage: null, error: null, ts: 1763856000000 },
        { role: 'assistant', text: 'Recursion is when a function calls itself to solve a smaller piece of the same problem.\n\n## The shape of it\n\nEvery recursive function has two parts:\n\n- **Base case**: the smallest input, answered directly.\n- **Recursive case**: the input made smaller, then the function runs again.\n\n```python\ndef factorial(n):\n    if n <= 1:\n        return 1\n    return n * factorial(n - 1)\n```\n\n`factorial(5)` calls `factorial(4)`, which calls `factorial(3)`, until it reaches `factorial(1)` and unwinds.', usage: { prompt: 18, candidates: 142, total: 160 }, error: null, ts: 1763856001000 },
      ],
    },
  ],
  activeId: 'sample-chat',
};

const server = spawn('python3', ['-m', 'http.server', '8124'], { cwd: ROOT, stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 1200));

const browser = await chromium.launch({ args: ['--enable-unsafe-webgpu', '--no-sandbox'] });
const report = [];

async function shot(name, page, url, setup) {
  const errors = [];
  const failed = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  page.on('requestfailed', (r) => failed.push(r.url() + ' ' + (r.failure()?.errorText || '')));
  await page.goto(url, { waitUntil: 'load' });
  if (setup) await setup(page);
  await page.waitForTimeout(1500);
  const overflow = await page.evaluate(() => ({
    scrollW: document.documentElement.scrollWidth,
    clientW: document.documentElement.clientWidth,
    overflowX: document.documentElement.scrollWidth > document.documentElement.clientWidth,
  }));
  const file = path.join(OUT, name + '.png');
  await page.screenshot({ path: file, fullPage: false });
  report.push({ name, overflowX: overflow.overflowX, scrollW: overflow.scrollW, clientW: overflow.clientW, consoleErrors: errors, failedRequests: failed });
  console.log(name, '| overflowX:', overflow.overflowX, '| console errors:', errors.length, '| failed requests:', failed.length);
  if (errors.length) console.log('  errors:', JSON.stringify(errors.slice(0, 5)));
}

const viewports = [
  ['1440', { width: 1440, height: 900 }],
  ['768', { width: 768, height: 1024 }],
  ['390', { width: 390, height: 844 }],
];

for (const [label, viewport] of viewports) {
  for (const theme of ['dark', 'light']) {
    const page = await browser.newPage({ viewport });
    await page.addInitScript((t) => {
      try {
        localStorage.setItem('grok-replica:v1', JSON.stringify({
          version: 1,
          settings: { apiKey: '', model: 'gemini-3.8-flash', theme: t },
          conversations: [],
          activeId: null,
        }));
      } catch (err) { /* fresh profile */ }
    }, theme);
    await shot(`landing-${label}-${theme}`, page, 'http://127.0.0.1:8124/landing.html');
    await shot(`app-empty-${label}-${theme}`, page, 'http://127.0.0.1:8124/index.html');
    await page.addInitScript((s) => {
      try { localStorage.setItem('grok-replica:v1', JSON.stringify(s)); } catch (err) { /* ignore */ }
    }, { ...SAMPLE_STATE, settings: { ...SAMPLE_STATE.settings, theme } });
    await shot(`app-chat-${label}-${theme}`, page, 'http://127.0.0.1:8124/index.html');
    await page.close();
  }
}

// About page + film checkpoints, desktop and phone, dark.
for (const [label, viewport] of [['1440', { width: 1440, height: 900 }], ['390', { width: 390, height: 844 }]]) {
  const page = await browser.newPage({ viewport });
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  await page.goto('http://127.0.0.1:8124/about.html', { waitUntil: 'load' });
  await page.waitForTimeout(1200);
  await page.screenshot({ path: path.join(OUT, `about-${label}.png`) });
  const film = await page.$('#film');
  const box = await film.boundingBox();
  const filmTop = box.y + await page.evaluate(() => window.scrollY);
  const total = await page.evaluate(() => document.getElementById('film').offsetHeight - window.innerHeight);
  for (const [i, frac] of [[1, 0.15], [2, 0.5], [3, 0.85]]) {
    await page.evaluate((y) => window.scrollTo(0, y), filmTop + total * frac);
    await page.waitForTimeout(900);
    await page.screenshot({ path: path.join(OUT, `about-film-${label}-${i}.png`) });
    const state = await page.evaluate(() => {
      const beats = [...document.querySelectorAll('.film-beat')].map((b) => b.style.opacity);
      return { wash: document.getElementById('filmWash').style.opacity, route: document.getElementById('film-route').style.strokeDashoffset, dot: document.getElementById('film-dot').style.opacity, beats };
    });
    console.log(`about-film-${label}-${i}`, JSON.stringify(state));
  }
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
  console.log(`about-${label} | overflowX:`, overflow, '| console errors:', errors.length);
  if (errors.length) console.log('  errors:', JSON.stringify(errors.slice(0, 5)));
  await page.close();
}

await browser.close();
server.kill();
fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(report, null, 2));
console.log('done, shots in .scratch/shots/');
