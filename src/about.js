// About page for grok-replica: the photo hero with the lamp glow, the
// night scroll film in plain JavaScript, the glow switch, and three
// plain chapters. No GSAP, no Three.js, no seeded lines. Reduced
// motion gets the still film with all three beats in plain flow and
// the route already drawn.
import { mountLampGlow, hideImageIfBroken } from './lamp-glow.js';

// Keep the page on the theme the app already uses.
try {
  const saved = JSON.parse(localStorage.getItem('grok-replica:v1') || 'null');
  if (saved?.settings?.theme) document.documentElement.setAttribute('data-theme', saved.settings.theme);
} catch (err) { /* dark stays */ }

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- hero lamp glow ----------
const heroGlow = document.getElementById('heroGlow');
if (heroGlow) mountLampGlow(heroGlow);
hideImageIfBroken(document.querySelector('.about-hero-photo img'));

const glowToggle = document.getElementById('glowToggle');
if (glowToggle && heroGlow) {
  glowToggle.addEventListener('click', () => {
    const off = heroGlow.classList.toggle('lamp-glow-off');
    glowToggle.setAttribute('aria-pressed', String(!off));
    glowToggle.textContent = off ? 'Turn the lamp glow on' : 'Turn the lamp glow off';
  });
}

// ---------- the night, up close: the scroll film ----------
// One pinned stage, three beats, all driven by scroll progress in
// plain JavaScript: the camera moves into the lamp, the night
// deepens, and a route draws itself from the lamp to the book.
// Reduced motion, or no route to draw, gets the still scene.
const film = document.getElementById('film');
const filmPhoto = document.getElementById('filmPhoto');
const filmImg = filmPhoto?.querySelector('img');
hideImageIfBroken(filmImg);
const filmWash = document.getElementById('filmWash');
const route = document.getElementById('film-route');
const dot = document.getElementById('film-dot');
const beats = [...document.querySelectorAll('.film-beat')];

function clamp01(v) { return Math.min(1, Math.max(0, v)); }

if (film && filmImg && route && dot && beats.length === 3) {
  if (reduced) {
    film.classList.add('film-still');
  } else {
    film.classList.add('film-live');
    const len = route.getTotalLength();
    route.style.strokeDasharray = String(len);
    route.style.strokeDashoffset = String(len);
    dot.style.opacity = '0';
    let ticking = false;
    function update() {
      ticking = false;
      const rect = film.getBoundingClientRect();
      const total = Math.max(1, film.offsetHeight - window.innerHeight);
      const p = clamp01(-rect.top / total);
      // Beat one: the camera moves in, closer to the lamp.
      const scale = 1 + 0.18 * clamp01(p / 0.33);
      filmImg.style.transform = 'scale(' + scale.toFixed(3) + ')';
      // Beat two: the night deepens around the desk.
      filmWash.style.opacity = (0.45 * clamp01((p - 0.33) / 0.33)).toFixed(2);
      // Beat three: a line draws itself from the lamp to the book.
      const drawn = clamp01((p - 0.66) / 0.34);
      route.style.strokeDashoffset = String(len * (1 - drawn));
      dot.style.opacity = drawn > 0.9 ? '1' : '0';
      beats.forEach((beat, i) => {
        const on = (i === 0 && p < 1 / 3) || (i === 1 && p >= 1 / 3 && p < 2 / 3) || (i === 2 && p >= 2 / 3);
        beat.style.opacity = on ? '1' : '0';
      });
    }
    function requestUpdate() {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    }
    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate);
    update();
  }
} else if (film) {
  film.classList.add('film-still');
}
