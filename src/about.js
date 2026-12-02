// About page for grok-replica: the lamplight hero with live controls,
// the night scroll film, and the lamp orb scroll story in Three.js
// with GSAP ScrollTrigger. The orb breathes slowly, turns only in
// step one, and holds still in the two calm steps. Reduced motion
// gets one still frame and the chapters in plain flow, no pin and no
// scrub, and the film as a still scene with all three beats readable.
import * as THREE from '../vendor/three.module.js';
import { mountLamplight, LAMPLIGHT_SEED, LAMPLIGHT_DEFAULTS } from './lamplight.js';

// Keep the page on the theme the app already uses.
try {
  const saved = JSON.parse(localStorage.getItem('grok-replica:v1') || 'null');
  if (saved?.settings?.theme) document.documentElement.setAttribute('data-theme', saved.settings.theme);
} catch (err) { /* dark stays */ }

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- hero lamplight with live controls ----------
const hero = mountLamplight(document.getElementById('hero-lamplight'), { seed: LAMPLIGHT_SEED });
const seedInput = document.getElementById('seedInput');
const speedInput = document.getElementById('speedInput');
const speedValue = document.getElementById('speedValue');
const linesInput = document.getElementById('linesInput');
const linesValue = document.getElementById('linesValue');
const toneInput = document.getElementById('toneInput');

function applyControls() {
  const seed = Math.max(1, Math.min(9999, Number(seedInput.value) || LAMPLIGHT_SEED));
  seedInput.value = String(seed);
  const speed = Number(speedInput.value);
  const lines = Number(linesInput.value);
  speedValue.textContent = speed.toFixed(2);
  linesValue.textContent = String(lines);
  hero?.setParams({ seed, speed, lines, tone: toneInput.value });
}
seedInput.addEventListener('change', applyControls);
speedInput.addEventListener('input', applyControls);
linesInput.addEventListener('input', applyControls);
toneInput.addEventListener('change', applyControls);
document.getElementById('seedPrev').addEventListener('click', () => {
  seedInput.value = String(Math.max(1, (Number(seedInput.value) || 7) - 1));
  applyControls();
});
document.getElementById('seedNext').addEventListener('click', () => {
  seedInput.value = String(Math.min(9999, (Number(seedInput.value) || 7) + 1));
  applyControls();
});
document.getElementById('seedRandom').addEventListener('click', () => {
  seedInput.value = String(1 + Math.floor(Math.random() * 9999));
  applyControls();
});
document.getElementById('resetControls').addEventListener('click', () => {
  seedInput.value = String(LAMPLIGHT_DEFAULTS.seed);
  speedInput.value = String(LAMPLIGHT_DEFAULTS.speed);
  linesInput.value = String(LAMPLIGHT_DEFAULTS.lines);
  toneInput.value = LAMPLIGHT_DEFAULTS.tone;
  applyControls();
});

// ---------- the night, up close: the scroll film ----------
// One pinned stage, three beats, all scrubbed: the camera moves into
// the lamp, the window parts, and a route draws itself from the lamp
// to the notebook. Reduced motion, or no GSAP, gets the still scene
// with all three beats in plain flow and the route already drawn.
const film = document.getElementById('film');
const route = document.getElementById('film-route');
const dot = document.getElementById('film-dot');
const beats = [...document.querySelectorAll('.film-beat')];
if (film && route && dot && beats.length === 3) {
  if (reduced) {
    film.classList.add('film-still');
  } else if (window.gsap && window.ScrollTrigger) {
    window.gsap.registerPlugin(window.ScrollTrigger);
    film.classList.add('film-live');
    const len = route.getTotalLength();
    route.style.strokeDasharray = String(len);
    route.style.strokeDashoffset = String(len);
    window.gsap.set(dot, { autoAlpha: 0 });
    window.gsap.set(beats[1], { autoAlpha: 0 });
    window.gsap.set(beats[2], { autoAlpha: 0 });
    const tl = window.gsap.timeline({
      scrollTrigger: { trigger: '#film', start: 'top top', end: 'bottom bottom', scrub: 0.6 },
    });
    tl.to('#film-camera', { scale: 1.2, svgOrigin: '480 200', duration: 1 }, 0);
    tl.to(beats[0], { autoAlpha: 0, duration: 0.2 }, 0.9);
    tl.to('#film-window-left', { x: -56, duration: 1 }, 1);
    tl.to('#film-window-right', { x: 56, duration: 1 }, 1);
    tl.to('#film-stars', { y: -24, opacity: 0.3, duration: 1 }, 1);
    tl.fromTo(beats[1], { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2 }, 1);
    tl.to(beats[1], { autoAlpha: 0, duration: 0.2 }, 1.9);
    tl.to(route, { strokeDashoffset: 0, duration: 1 }, 2);
    tl.to(dot, { autoAlpha: 1, duration: 0.2 }, 2.8);
    tl.fromTo(beats[2], { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2 }, 2);
    window.addEventListener('load', () => window.ScrollTrigger.refresh());
  } else {
    film.classList.add('film-still');
  }
}

// ---------- lamp orb scroll story ----------
const canvas = document.getElementById('orb-canvas');
const chapters = [...document.querySelectorAll('.story-chapter')];
let orb = null;

try {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  camera.position.set(0, 0, 5.2);
  scene.add(new THREE.AmbientLight(0xede6d6, 0.55));
  const key = new THREE.PointLight(0xd97706, 60, 30);
  key.position.set(2.5, 2, 3);
  scene.add(key);
  const fill = new THREE.DirectionalLight(0xede6d6, 0.5);
  fill.position.set(-3, 1, 2);
  scene.add(fill);

  const geo = new THREE.IcosahedronGeometry(1.4, 5);
  const mat = new THREE.MeshStandardMaterial({
    color: 0xd97706, emissive: 0x7a3f02, emissiveIntensity: 0.55,
    roughness: 0.35, metalness: 0.05,
  });
  orb = new THREE.Mesh(geo, mat);
  scene.add(orb);
  const base = geo.attributes.position.array.slice();

  // Three shapes, one orb: round lamp, flat page, open ring.
  // The ring is a scale trick on the same mesh, not a new object.
  const SHAPES = [
    { amp: 0.05, freq: 1.6, scaleY: 1.0, scaleX: 1.0, spin: 0.15, light: 60 },
    { amp: 0.02, freq: 2.4, scaleY: 0.45, scaleX: 1.15, spin: 0, light: 40 },
    { amp: 0.10, freq: 1.1, scaleY: 1.0, scaleX: 1.0, spin: 0, light: 50 },
  ];
  let progress = 0;
  let time = 0;

  function lerp(a, b, t) { return a + (b - a) * t; }
  function shapeAt(p) {
    const seg = Math.min(1.999, p * 2);
    const i = Math.floor(seg);
    const t = seg - i;
    const a = SHAPES[i];
    const b = SHAPES[i + 1];
    return {
      amp: lerp(a.amp, b.amp, t), freq: lerp(a.freq, b.freq, t),
      scaleY: lerp(a.scaleY, b.scaleY, t), scaleX: lerp(a.scaleX, b.scaleX, t),
      spin: lerp(a.spin, b.spin, t), light: lerp(a.light, b.light, t),
    };
  }

  function renderFrame() {
    const s = shapeAt(progress);
    time += 0.016;
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const bx = base[i * 3];
      const by = base[i * 3 + 1];
      const bz = base[i * 3 + 2];
      const wob = 1 + s.amp * Math.sin(bx * s.freq + time) * Math.sin(by * s.freq * 1.3 + time * 0.8);
      // The ring step hollows the middle: pull the waist inward.
      const ring = progress > 0.5
        ? 1 - 0.35 * Math.max(0, 1 - Math.abs(by) / 1.4) * Math.min(1, (progress - 0.5) * 2)
        : 1;
      pos.setXYZ(i, bx * wob * s.scaleX * ring, by * wob * s.scaleY, bz * wob * ring);
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
    const breathe = 1 + 0.03 * Math.sin(time * 0.5);
    orb.scale.setScalar(breathe);
    orb.rotation.y += s.spin * 0.016;
    key.intensity = s.light;
    renderer.render(scene, camera);
  }

  function size() {
    const r = canvas.getBoundingClientRect();
    renderer.setSize(r.width, r.height, false);
    camera.aspect = r.width / Math.max(1, r.height);
    camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', () => { size(); renderFrame(); });
  size();

  if (reduced) {
    progress = 0.5;
    renderFrame();
  } else if (window.gsap && window.ScrollTrigger) {
    window.gsap.registerPlugin(window.ScrollTrigger);
    const tl = window.gsap.timeline({
      scrollTrigger: {
        trigger: '#story', start: 'top top', end: 'bottom bottom', scrub: 0.6,
        onUpdate: (self) => { progress = self.progress; },
      },
    });
    chapters.forEach((ch, i) => {
      tl.fromTo(ch, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 1 }, i);
      if (i < chapters.length - 1) tl.to(ch, { autoAlpha: 0, y: -24, duration: 1 }, i + 0.9);
    });
    const loop = () => { renderFrame(); requestAnimationFrame(loop); };
    loop();
    window.addEventListener('load', () => window.ScrollTrigger.refresh());
  } else {
    renderFrame();
  }
} catch (err) {
  canvas.style.display = 'none';
  document.querySelector('.story-fallback').style.display = 'block';
}
