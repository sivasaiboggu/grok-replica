// Wave 8 story checks: load about.html, scroll the orb story to each
// chapter, and screenshot the pinned canvas state. Also records any
// console error. Run: node scripts/wave8-story-shots.mjs
import { spawn } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url)) + '/..';
const CHROME = '/opt/meta-chromium/chrome';
const DEBUG_PORT = Number(process.env.DEBUG_PORT || 9238);
const OUT = path.join(ROOT, 'docs/redesign/wave8/screenshots');

function chromeArgs() {
  const policy = 'hatch-webgl-allowed-domains-v1\nexample.com\n';
  const file = path.join(os.tmpdir(), 'grok-replica-webgl-policy.txt');
  fs.writeFileSync(file, policy);
  const sha = createHash('sha256').update(policy).digest('hex');
  return [
    '--headless=new', '--no-sandbox', '--disable-dev-shm-usage', '--use-angle=swiftshader-webgl', '--enable-unsafe-swiftshader',
    '--allow-file-access-from-files',
    `--user-data-dir=${fs.mkdtempSync(path.join(os.tmpdir(), 'grok-replica-story-'))}`,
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
    this.ready = new Promise((resolve, reject) => { this.ws.onopen = resolve; this.ws.onerror = reject; });
    this.ws.onmessage = (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(JSON.stringify(msg.error)));
        else resolve(msg.result);
      } else if (msg.method) this.events.push(msg);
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
    const res = await this.call('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (res.exceptionDetails) throw new Error(JSON.stringify(res.exceptionDetails));
    return res.result?.value;
  }
  close() { try { this.ws.close(); } catch (err) { /* already closed */ } }
}

async function main() {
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
    await cdp.call('Log.enable');
    await cdp.waitForEvent('Page.loadEventFired');
    await delay(2500);
    const errors = () => cdp.events.filter((e) =>
      (e.method === 'Log.entryAdded' && e.params?.entry?.level === 'error') ||
      (e.method === 'Runtime.exceptionThrown')).map((e) => JSON.stringify(e.params).slice(0, 300));
    console.log('webgl2:', await cdp.evaluate(`!!document.createElement('canvas').getContext('webgl2')`));
    console.log('webgl1:', await cdp.evaluate(`!!document.createElement('canvas').getContext('webgl')`));
    console.log('orb size:', await cdp.evaluate(`JSON.stringify(document.getElementById('orb-canvas').getBoundingClientRect())`));
    console.log('gsap:', await cdp.evaluate(`typeof window.gsap`), 'scrolltrigger:', await cdp.evaluate(`typeof window.ScrollTrigger`));
    const states = [
      { name: 'after-1440-story-step1.png', y: 'document.getElementById("story").offsetTop + 100' },
      { name: 'after-1440-story-step2.png', y: 'document.getElementById("story").offsetTop + window.innerHeight * 1.6' },
      { name: 'after-1440-story-step3.png', y: 'document.getElementById("story").offsetTop + window.innerHeight * 2.8' },
    ];
    for (const st of states) {
      await cdp.call('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
      await cdp.evaluate(`window.scrollTo(0, ${st.y}); 'ok'`);
      await delay(1800);
      const { data } = await cdp.call('Page.captureScreenshot', { format: 'png' });
      fs.writeFileSync(path.join(OUT, st.name), Buffer.from(data, 'base64'));
      console.log('wrote', st.name, 'scrollY:', await cdp.evaluate('window.scrollY'));
    }
    // Mobile story step 2
    await cdp.call('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
    await cdp.evaluate(`window.scrollTo(0, document.getElementById("story").offsetTop + window.innerHeight * 1.6); 'ok'`);
    await delay(1800);
    const { data } = await cdp.call('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(OUT, 'after-390-story-step2.png'), Buffer.from(data, 'base64'));
    console.log('wrote after-390-story-step2.png');
    console.log('console errors:', JSON.stringify(errors(), null, 2));
    cdp.close();
  } finally {
    chrome.kill('SIGTERM');
  }
}
main().catch((err) => { console.error(err); process.exit(1); });
