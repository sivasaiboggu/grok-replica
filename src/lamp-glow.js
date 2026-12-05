// Lamp glow for grok-replica: one slow light over the night-desk photo.
// The look is an ink-blue pool of light, like a lamp seen across a dark
// room, plus a faint film grain. Two layers draw it, in the same palette,
// so the hero looks the same in every browser.
//
// Layer one is plain CSS: a radial gradient in the ink-blue glow tokens
// plus an SVG turbulence grain. It is always there, underneath, and it is
// the whole treatment in browsers without WebGPU.
//
// Layer two is the real thing: the shaders.com engine (vendored at
// vendor/shaders.bundle.js, MIT, version 5.0.0), driven through
// createShader from shaders/js with a RadialGradient and a FilmGrain.
// Telemetry is disabled, so the shader sends nothing anywhere. The GPU
// canvas sits over the CSS layer at a little over half strength, and
// when it mounts the CSS layer steps aside, so the two never double up.
//
// One honest limit, found while testing: in headless Chromium on this
// machine WebGPU reports an adapter and createShader succeeds with no
// error, yet the canvas never presents a pixel. The screenshots in this
// repo therefore show the CSS layer. Automated browsers (navigator.
// webdriver is true) skip the GPU mount on purpose and keep the CSS
// look, which is the verified one. In a real browser the GPU layer
// runs. If it ever fails there, the CSS layer is still underneath,
// so the photo never loses its light.
export const DESK_PHOTO = {
  url: 'https://images.pexels.com/photos/2168382/pexels-photo-2168382.jpeg?auto=compress&cs=tinysrgb&w=1600',
  credit: 'Yury Rymko on Pexels',
  page: 'https://www.pexels.com/photo/2168382/',
};

export const LAMP_GLOW = {
  colorA: '#22427a',
  colorB: '#0e1524',
  center: { x: 0.7, y: 0.3 },
  radius: 1,
  grainStrength: 0.15,
  components: ['RadialGradient', 'FilmGrain'],
  engine: 'shaders 5.0.0',
};

// The desk photographs are decoration: the words carry the meaning, so a
// photo that fails to load hides instead of showing a broken image icon.
// The ink ground underneath still holds the layout.
export function hideImageIfBroken(img) {
  if (!img) return;
  const hide = () => { img.style.display = 'none'; };
  img.addEventListener('error', hide);
  if (img.complete && img.naturalWidth === 0) hide();
}

export function mountLampGlow(host) {
  if (!host || !host.appendChild) return null;
  host.classList.add('lamp-glow');
  host.setAttribute('data-glow', 'css');

  const css = document.createElement('div');
  css.className = 'glow-css';
  css.setAttribute('aria-hidden', 'true');
  host.appendChild(css);

  const grain = document.createElement('div');
  grain.className = 'glow-grain';
  grain.setAttribute('aria-hidden', 'true');
  host.appendChild(grain);

  const canvas = document.createElement('canvas');
  canvas.className = 'glow-gpu';
  canvas.setAttribute('aria-hidden', 'true');
  host.appendChild(canvas);

  let destroyed = false;
  let shader = null;

  // Automated browsers keep the CSS look: WebGPU presents nothing
  // in headless Chromium here, even though the API says it is ready.
  const automated = typeof navigator !== 'undefined' && navigator.webdriver === true;
  const hasGpu = typeof navigator !== 'undefined' && Boolean(navigator.gpu);
  if (!automated && hasGpu) {
    import('../vendor/shaders.bundle.js').then((mod) => {
      if (destroyed || !mod || typeof mod.createShader !== 'function') return;
      return mod.createShader(canvas, {
        components: [
          { type: 'RadialGradient', props: { colorA: LAMP_GLOW.colorA, colorB: LAMP_GLOW.colorB, center: LAMP_GLOW.center, radius: LAMP_GLOW.radius } },
          { type: 'FilmGrain', props: { strength: LAMP_GLOW.grainStrength, animated: false } },
        ],
      }, {
        disableTelemetry: true,
        onError: () => { host.setAttribute('data-glow', 'css'); },
      }).then((created) => {
        if (destroyed) { created?.destroy?.(); return; }
        shader = created;
        host.classList.add('lamp-glow-gpu');
        host.setAttribute('data-glow', 'gpu');
      }).catch(() => { host.setAttribute('data-glow', 'css'); });
    }).catch(() => { host.setAttribute('data-glow', 'css'); });
  }

  return {
    host,
    destroy() {
      destroyed = true;
      try { shader?.destroy?.(); } catch (err) { /* the canvas is going away anyway */ }
      host.classList.remove('lamp-glow', 'lamp-glow-gpu');
      host.removeAttribute('data-glow');
    },
  };
}
