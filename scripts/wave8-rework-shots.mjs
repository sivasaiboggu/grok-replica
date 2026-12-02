// Wave 8 rework film checks: load about.html, scroll the scroll film
// to each beat, and screenshot the pinned stage state at desktop and
// phone widths. Also checks the reduced-motion still film, the orb
// story midpoint, overflow, and console errors.
// Run: TMPDIR=$PWD/.scratch/tmp node scripts/wave8-rework-shots.mjs
// Writes docs/redesign/wave8/screenshots/rework-film-*.png
import { spawn } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url)) + '/..';
const CHROME = '/opt/meta-chromium/chrome';
const DEBUG_PORT = Number(process.env.DEBUG_PORT || 9243);
const OUT = path.join(ROOT, 'docs/redesign/wave8/screenshots');

function chromeArgs() {
  const policy = 'hatch-webgl-allowed-domains-v1\nexample.com\n';
  const file = path.join(os.tmpdir(), 'grok-replica-webgl-policy.txt');
  fs.writeFileSync(file, policy);
  const sha = createHash('sha256').update(policy).digest('hex');
  return [
    '--headless=new', '--no-sandbox', '--disable-dev-shm-usage', '--use-angle=swiftshader-webgl', '--enable-unsafe-swiftshader',
    '--allow-file-access-from-files',
    `--user-data-dir=${fs.mkdtempSync(path.join(os.tmpdir(), 'grok-replica-rework-'))}`,
    `--hatch-webgl-allowed-domains-file=${file}`,
    `--hatch-webgl-allowed-domains-sha256=${sha}`,
    `--remote-debugging-port=${DEBUG_PORT}`,
    '--window-size=1440,900',
    `file://${ROOT}/about.html`,
  ];
}

class Cdp {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.nextId = 1;
    this.pending = new Map();
    this.events = [];
    this.errors = [];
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
        if (msg.method === 'Runtime.exceptionThrown') this.errors.push(JSON.stringify(msg.params.exceptionDetails).slice(0, 300));
        if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') this.errors.push(JSON.stringify(msg.params.args).slice(0, 300));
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

const STOPS = [0, 0.33, 0.66, 1];

async function filmState(cdp) {
  return cdp.evaluate(`JSON.stringify({
    scrollY: window.scrollY,
    filmTop: document.getElementById('film').getBoundingClientRect().top,
    stProgress: (window.ScrollTrigger ? window.ScrollTrigger.getAll().map((s) => Number(s.progress.toFixed(3))) : null),
    top: document.getElementById('film').getBoundingClientRect().top + window.scrollY,
    height: document.getElementById('film').offsetHeight,
    vh: window.innerHeight,
    camera: document.getElementById('film-camera').getAttribute('transform') || document.getElementById('film-camera').style.transform || '',
    winL: document.getElementById('film-window-left').getAttribute('transform') || '',
    winR: document.getElementById('film-window-right').getAttribute('transform') || '',
    stars: document.getElementById('film-stars').getAttribute('transform') || getComputedStyle(document.getElementById('film-stars')).opacity,
    routeOffset: document.getElementById('film-route').style.strokeDashoffset,
    routeLen: document.getElementById('film-route').style.strokeDasharray,
    dot: getComputedStyle(document.getElementById('film-dot')).opacity,
    beats: [...document.querySelectorAll('.film-beat')].map((b) => getComputedStyle(b).opacity),
    overflowX: document.documentElement.scrollWidth > document.documentElement.clientWidth,
    sw: document.documentElement.scrollWidth,
    cw: document.documentElement.clientWidth,
  })`);
}

async function shot(cdp, name) {
  // Viewport capture: what the visitor actually sees. A full-page
  // capture misplaces sticky stages and hides the real composition.
  const { data } = await cdp.call('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(path.join(OUT, name), Buffer.from(data, 'base64'));
  console.log('wrote', name);
}

async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  const chrome = spawn(CHROME, chromeArgs());
  try {
    let wsUrl = null;
    for (let i = 0; i < 50; i++) {
      try {
        const res = await fetch(`http://127.0.0.1:${DEBUG_PORT}/json/list`);
        const targets = await res.json();
        const page = targets.find((t) => t.type === 'page');
        if (page) { wsUrl = page.webSocketDebuggerUrl; break; }
      } catch (err) { /* not up yet */ }
      await delay(200);
    }
    if (!wsUrl) throw new Error('Chrome DevTools did not come up');
    const cdp = new Cdp(wsUrl);
    await cdp.call('Page.enable');
    await cdp.call('Runtime.enable');

    for (const width of [1440, 390]) {
      await cdp.call('Emulation.setDeviceMetricsOverride', {
        width, height: 844, deviceScaleFactor: 1, mobile: width < 600,
      });
      await cdp.call('Page.navigate', { url: `file://${ROOT}/about.html` });
      await cdp.waitForEvent('Page.loadEventFired');
      await delay(1200);
      const base = JSON.parse(await filmState(cdp));
      console.log(width, 'film', JSON.stringify({ top: base.top, height: base.height, vh: base.vh }));
      for (const p of STOPS) {
        const y = Math.round(base.top + p * (base.height - base.vh));
        await cdp.evaluate(`window.scrollTo({ top: ${y}, behavior: 'instant' })`);
        await delay(900);
        const state = JSON.parse(await filmState(cdp));
        console.log(width, `stop ${p}`, JSON.stringify(state));
        await shot(cdp, `rework-film-${width}-${String(Math.round(p * 100)).padStart(3, '0')}.png`);
      }
      // Orb story midpoint: scroll the story to its middle chapter.
      const story = await cdp.evaluate(`JSON.stringify({ top: document.getElementById('story').getBoundingClientRect().top + window.scrollY, height: document.getElementById('story').offsetHeight })`);
      const s = JSON.parse(story);
      await cdp.evaluate(`window.scrollTo({ top: ${s.top} + Math.round(0.5 * (${s.height} - window.innerHeight)), behavior: 'instant' })`);
      await delay(900);
      await shot(cdp, `rework-orb-${width}-mid.png`);
    }

    // Reduced motion: the film must be still, with all beats readable.
    await cdp.call('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
    await cdp.call('Emulation.setDeviceMetricsOverride', { width: 1440, height: 844, deviceScaleFactor: 1, mobile: false });
    await cdp.call('Page.navigate', { url: `file://${ROOT}/about.html` });
    await cdp.waitForEvent('Page.loadEventFired');
    await delay(1200);
    const still = await cdp.evaluate(`JSON.stringify({
      still: document.getElementById('film').classList.contains('film-still'),
      beats: [...document.querySelectorAll('.film-beat')].map((b) => getComputedStyle(b).opacity + '/' + getComputedStyle(b).position),
      routeOffset: document.getElementById('film-route').style.strokeDashoffset,
      overflowX: document.documentElement.scrollWidth > document.documentElement.clientWidth,
    })`);
    console.log('reduced-motion', still);
    await shot(cdp, 'rework-film-1440-reduced.png');

    console.log('console errors:', JSON.stringify(cdp.errors));
    cdp.close();
  } finally {
    chrome.kill('SIGTERM');
  }
}

main().catch((err) => { console.error(err); process.exit(1); });
