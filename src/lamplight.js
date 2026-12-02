// Lamplight drift: the generative hero background for grok-replica.
// Thin warm lines flow across the page like lamplight spilling over
// paper at midnight, bending gently away from the pointer. Seeded, so
// the same seed always draws the same desk. No library, no network:
// the app works offline, so this is plain canvas, not p5 from a CDN.
// The chosen seed for the empty state is 7.
export const LAMPLIGHT_SEED = 7;
export const LAMPLIGHT_DEFAULTS = { seed: 7, speed: 0.35, lines: 90, tone: 'paper' };

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Cheap smooth field: layered sines hashed from a seed, good enough
// for slow lamplight and stable for a given seed and time.
function fieldAngle(x, y, t, seed) {
  const a = Math.sin(x * 0.0016 + seed * 1.7 + t * 0.21) * 0.55
    + Math.sin(y * 0.0021 - seed * 0.6 + t * 0.13) * 0.45
    + Math.sin((x + y) * 0.0009 + t * 0.07) * 0.3;
  return a;
}

function toneColors(tone, dark) {
  if (tone === 'amber') return { line: '#d97706', faint: '#b45309' };
  if (tone === 'muted') return dark
    ? { line: '#a39a8a', faint: '#8d8375' }
    : { line: '#6e6455', faint: '#6b6151' };
  return dark
    ? { line: '#ede6d6', faint: '#a39a8a' }
    : { line: '#2a251e', faint: '#6e6455' };
}

export function mountLamplight(canvas, opts = {}) {
  if (!canvas || !canvas.getContext) return null;
  const ctx = canvas.getContext('2d');
  const params = { ...LAMPLIGHT_DEFAULTS, ...opts };
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const dark = document.documentElement.getAttribute('data-theme') !== 'light';
  const colors = toneColors(params.tone, dark);
  let raf = 0;
  let running = false;
  let visible = true;
  let time = 0;
  let pointer = null;
  let lines = [];
  let w = 0;
  let h = 0;

  function seedLines() {
    const rand = mulberry32(params.seed * 1000 + 11);
    const count = window.innerWidth < 600
      ? Math.min(params.lines, 36)
      : params.lines;
    lines = [];
    for (let i = 0; i < count; i++) {
      lines.push({
        x: rand() * w,
        // Start low, under the headline: the lines live around the
        // desk scene, never across the words.
        y: h * (0.35 + rand() * 0.65),
        amber: i % 12 === 11,
        alpha: 0.04 + rand() * 0.07,
        steps: 14 + Math.floor(rand() * 10),
      });
    }
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const rect = canvas.getBoundingClientRect();
    w = Math.max(1, rect.width);
    h = Math.max(1, rect.height);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    seedLines();
    draw(0);
  }

  function draw(dt) {
    time += dt * params.speed;
    ctx.clearRect(0, 0, w, h);
    ctx.lineWidth = 1;
    for (const line of lines) {
      let x = line.x;
      let y = line.y;
      ctx.beginPath();
      ctx.moveTo(x, y);
      for (let s = 0; s < line.steps; s++) {
        let angle = fieldAngle(x, y, time, params.seed);
        if (pointer) {
          const dx = x - pointer.x;
          const dy = y - pointer.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < 120 * 120 && d2 > 1) {
            const push = Math.atan2(dy, dx);
            const strength = (1 - Math.sqrt(d2) / 120) * 0.9;
            angle = angle * (1 - strength) + push * strength;
          }
        }
        x += Math.cos(angle) * 6;
        y += Math.sin(angle) * 6;
        ctx.lineTo(x, y);
      }
      ctx.strokeStyle = line.amber
        ? 'rgba(217, 119, 6, ' + line.alpha.toFixed(2) + ')'
        : (line.alpha > 0.16 ? colors.line : colors.faint);
      if (!line.amber) ctx.globalAlpha = line.alpha / 0.2;
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
  }

  function frame(ts) {
    if (!running) return;
    draw(0.016);
    raf = requestAnimationFrame(frame);
  }

  function start() {
    if (running || reduced || !visible || document.hidden) return;
    running = true;
    raf = requestAnimationFrame(frame);
  }

  function stop() {
    running = false;
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  }

  function setParams(next) {
    Object.assign(params, next);
    seedLines();
    draw(0);
  }

  function getParams() { return { ...params }; }

  canvas.addEventListener('pointermove', (ev) => {
    const r = canvas.getBoundingClientRect();
    pointer = { x: ev.clientX - r.left, y: ev.clientY - r.top };
  });
  canvas.addEventListener('pointerleave', () => { pointer = null; });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
    else start();
  });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver((entries) => {
      visible = entries[0].isIntersecting;
      if (visible) start();
      else stop();
    }).observe(canvas);
  }
  window.addEventListener('resize', resize);
  if ('ResizeObserver' in window) {
    new ResizeObserver(() => { resize(); }).observe(canvas);
  }
  resize();
  if (reduced) draw(0);
  else start();
  return { setParams, getParams, start, stop, destroy: stop };
}
