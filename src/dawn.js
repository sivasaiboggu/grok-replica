// First light for grok-replica: one thin teal line climbing a real
// sunrise photograph, with a soft wash of first light over the lower
// half and a faint grain. It is plain CSS only, drawn by the browser,
// so there is no GPU layer and nothing to fall back from: the look
// is the same in every browser, including this headless one. The
// line climbs once, from the bottom edge to the horizon, in 900ms
// on the one rising curve, then rests. Reduced motion keeps it
// resting at the horizon with no climb.
export const DAWN_PHOTO = {
  url: 'https://images.pexels.com/photos/8454560/pexels-photo-8454560.jpeg?auto=compress&cs=tinysrgb&w=1600',
  credit: 'Helder Sato on Pexels',
  page: 'https://www.pexels.com/photo/early-sunrise-above-roofs-through-the-window-8454560/',
};

export const DAWN_LIGHT = {
  washA: '#0e5a51',
  washB: '#12312c',
  lineAt: 0.38,
  grainStrength: 0.12,
  components: ['wash', 'line', 'grain'],
  engine: 'plain CSS, no GPU layer',
};

// The dawn photographs are decoration: the words carry the meaning, so a
// photo that fails to load hides instead of showing a broken image icon.
// The deep teal ground underneath still holds the layout.
export function hideImageIfBroken(img) {
  if (!img) return;
  const hide = () => { img.style.display = 'none'; };
  img.addEventListener('error', hide);
  if (img.complete && img.naturalWidth === 0) hide();
}

export function mountDawnLight(host) {
  if (!host || !host.appendChild) return null;
  host.classList.add('dawn-light');
  host.setAttribute('data-light', 'css');

  const wash = document.createElement('div');
  wash.className = 'dawn-wash';
  wash.setAttribute('aria-hidden', 'true');
  host.appendChild(wash);

  const grain = document.createElement('div');
  grain.className = 'dawn-grain';
  grain.setAttribute('aria-hidden', 'true');
  host.appendChild(grain);

  const line = document.createElement('div');
  line.className = 'dawn-line';
  line.setAttribute('aria-hidden', 'true');
  host.appendChild(line);

  return {
    host,
    destroy() {
      host.classList.remove('dawn-light');
      host.removeAttribute('data-light');
    },
  };
}
