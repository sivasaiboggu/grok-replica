// Front page for grok-replica: keep the saved theme, light the hero
// photo with the lamp glow, and wire the preview so a picked question
// opens in the real app, sitting in the composer, ready to send.
import { mountLampGlow, hideImageIfBroken } from './lamp-glow.js';

// Keep the page on the theme the app already uses.
try {
  const saved = JSON.parse(localStorage.getItem('grok-replica:v1') || 'null');
  if (saved?.settings?.theme) document.documentElement.setAttribute('data-theme', saved.settings.theme);
} catch (err) { /* dark stays */ }

const heroPhoto = document.getElementById('heroPhoto');
if (heroPhoto) {
  hideImageIfBroken(heroPhoto.querySelector('img'));
  const host = document.createElement('div');
  heroPhoto.appendChild(host);
  mountLampGlow(host);
}

const input = document.getElementById('miniInput');
const send = document.getElementById('miniSend');
const questions = [...document.querySelectorAll('.mini-questions button')];

function openInApp() {
  const text = (input?.value || '').trim();
  const target = text ? 'index.html#ask=' + encodeURIComponent(text) : 'index.html';
  location.href = target;
}

questions.forEach((btn) => {
  btn.addEventListener('click', () => {
    questions.forEach((other) => other.classList.remove('picked'));
    btn.classList.add('picked');
    if (input) {
      input.value = btn.dataset.q || '';
      input.focus();
    }
  });
});
send?.addEventListener('click', openInApp);
input?.addEventListener('keydown', (ev) => {
  if (ev.key === 'Enter' && !ev.shiftKey) {
    ev.preventDefault();
    openInApp();
  }
});
