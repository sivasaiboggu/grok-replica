// Grok Replica - UI wiring. Plain DOM, no framework.
// Chats run on the user's own Gemini key (Settings). Without a key the
// app says so plainly and never invents a reply.
import { renderMarkdown, escapeHtml, getCodeBlockById, extractCodeBlocks } from './markdown.js';
import {
  createConversation, getConversation,
  getActive, setActive, addMessage, renameConversation,
  deleteConversation, searchConversations, sortConversations,
  loadState, saveState, clearState,
} from './store.js';
import { streamReply, formatUsage, GeminiError } from './gemini.js';
import { copyText } from './clipboard.js';
import { mountLamplight, LAMPLIGHT_SEED } from './lamplight.js';
import { conversationToMarkdown } from './share.js';
import { looksLikeGeminiKey } from './keycheck.js';

const $ = (sel) => document.querySelector(sel);

const els = {
  sidebar: $('#sidebar'),
  scrim: $('#scrim'),
  menuBtn: $('#menuBtn'),
  closeSidebarBtn: $('#closeSidebarBtn'),
  wordmark: $('#wordmark'),
  newChatBtn: $('#newChatBtn'),
  searchInput: $('#searchInput'),
  chatList: $('#chatList'),
  settingsBtn: $('#settingsBtn'),
  themeBtn: $('#themeBtn'),
  themeBtnLabel: $('#themeBtnLabel'),
  keyState: $('#keyState'),
  chatTitle: $('#chatTitle'),
  copyChatBtn: $('#copyChatBtn'),
  chatScroll: $('#chatScroll'),
  chatRoot: $('#chatRoot'),
  composerInput: $('#composerInput'),
  sendBtn: $('#sendBtn'),
  stopBtn: $('#stopBtn'),
  settingsModal: $('#settingsModal'),
  apiKeyInput: $('#apiKeyInput'),
  keyFormatWarning: $('#keyFormatWarning'),
  toggleKeyVisibility: $('#toggleKeyVisibility'),
  saveSettingsBtn: $('#saveSettingsBtn'),
  clearDataBtn: $('#clearDataBtn'),
  toast: $('#toast'),
};

// In-memory fallback if localStorage is unavailable (private mode, etc.)
const memoryStorage = (() => {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => { map.set(k, v); },
    removeItem: (k) => { map.delete(k); },
  };
})();

let storage = memoryStorage;
try {
  localStorage.setItem('__grok_replica_probe__', '1');
  localStorage.removeItem('__grok_replica_probe__');
  storage = localStorage;
} catch (err) { /* stay on the in-memory fallback */ }

let state = loadState(storage);
let generating = false;
let abortController = null;
let toastTimer = null;
// Every generation gets a sequence number. Once a newer generation
// starts, or the conversation is no longer active, the old stream's
// callbacks stop touching the screen, so a new chat is never
// overwritten by a reply that belongs to the old one.
let generationSeq = 0;
let settingsReturnFocus = null;

const SUGGESTIONS = [
  'Why does my recursion never stop',
  'Find the bug in my Python loop',
  'TCP vs UDP, in plain words',
];

function persist() {
  const ok = saveState(storage, state);
  if (!ok) showToast('Chats did not save. Check storage space and try again.');
  return ok;
}

function showToast(text) {
  els.toast.textContent = text;
  els.toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => els.toast.classList.remove('show'), 2600);
}

function applyTheme() {
  const theme = state.settings.theme || 'dark';
  document.documentElement.setAttribute('data-theme', theme);
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#171512' : '#f3ede2');
  els.themeBtnLabel.textContent = theme === 'dark' ? 'Light mode' : 'Dark mode';
}

function renderKeyState() {
  const key = (state.settings.apiKey || '').trim();
  if (key) {
    els.keyState.textContent = 'Key saved';
    els.keyState.classList.add('ok');
  } else {
    els.keyState.textContent = 'No API key set';
    els.keyState.classList.remove('ok');
  }
}

// The topbar names the open chat in plain words. The model name lives in
// Settings only, so this never shows it.
function updateChatTitle() {
  const conv = getActive(state);
  els.chatTitle.textContent = (conv && conv.title) || 'New chat';
  els.chatTitle.title = (conv && conv.title) || 'New chat';
}

// ---------- sidebar ----------

function renderSidebar() {
  updateChatTitle();
  const query = els.searchInput.value || '';
  const list = sortConversations(state);
  const filtered = searchConversations(state, query);
  const filteredIds = new Set(filtered.map((c) => c.id));
  els.chatList.innerHTML = '';

  if (list.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'sidebar-empty';
    empty.textContent = 'No chats yet. New ones save here.';
    els.chatList.appendChild(empty);
    return;
  }

  const section = document.createElement('div');
  section.className = 'sidebar-section';
  section.textContent = query ? `Results (${filtered.length})` : 'Recent';
  els.chatList.appendChild(section);

  for (const conv of list) {
    if (query && !filteredIds.has(conv.id)) continue;
    const item = document.createElement('div');
    item.className = 'sidebar-item' + (conv.id === state.activeId ? ' active' : '');
    item.setAttribute('role', 'button');
    item.tabIndex = 0;
    item.dataset.convId = conv.id;

    const title = document.createElement('span');
    title.className = 'sidebar-item-title';
    title.textContent = conv.title || 'New chat';
    title.title = conv.title || 'New chat';
    item.appendChild(title);

    const actions = document.createElement('span');
    actions.className = 'sidebar-item-actions';

    const renameBtn = document.createElement('button');
    renameBtn.type = 'button';
    renameBtn.title = 'Rename';
    renameBtn.setAttribute('aria-label', `Rename ${conv.title}`);
    renameBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>';
    renameBtn.addEventListener('click', (ev) => { ev.stopPropagation(); startRename(item, conv); });
    actions.appendChild(renameBtn);

    const deleteBtn = document.createElement('button');
    deleteBtn.type = 'button';
    deleteBtn.title = 'Delete';
    deleteBtn.setAttribute('aria-label', `Delete ${conv.title}`);
    deleteBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m3 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/></svg>';
    deleteBtn.addEventListener('click', (ev) => {
      ev.stopPropagation();
      if (deleteBtn.dataset.armed) {
        deleteConversation(state, conv.id);
        persist();
        renderSidebar();
        renderChat();
      } else {
        deleteBtn.dataset.armed = '1';
        deleteBtn.textContent = 'Delete?';
        deleteBtn.classList.add('confirm-delete');
        setTimeout(() => {
          deleteBtn.dataset.armed = '';
          deleteBtn.classList.remove('confirm-delete');
          deleteBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m3 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/></svg>';
        }, 3000);
      }
    });
    actions.appendChild(deleteBtn);

    item.appendChild(actions);

    const open = () => {
      setActive(state, conv.id);
      persist();
      renderSidebar();
      renderChat();
      closeMobileSidebar();
      els.composerInput.focus();
    };
    item.addEventListener('click', open);
    item.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); open(); }
    });
    els.chatList.appendChild(item);
  }

  if (query && filtered.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'sidebar-empty';
    empty.textContent = 'No chats match that search.';
    els.chatList.appendChild(empty);
  }
}

function startRename(item, conv) {
  const titleEl = item.querySelector('.sidebar-item-title');
  const input = document.createElement('input');
  input.type = 'text';
  input.value = conv.title;
  input.maxLength = 120;
  input.setAttribute('aria-label', 'Chat name');
  titleEl.replaceWith(input);
  input.focus();
  input.select();
  // Escape cancels the rename, and removing the input can fire blur
  // right after. The first commit wins, so a cancelled rename can
  // never be saved by the blur that follows it.
  let done = false;
  const commit = (save) => {
    if (done) return;
    done = true;
    if (save) {
      if (renameConversation(state, conv.id, input.value)) persist();
    }
    renderSidebar();
  };
  input.addEventListener('keydown', (ev) => {
    if (ev.key === 'Enter') commit(true);
    if (ev.key === 'Escape') commit(false);
    ev.stopPropagation();
  });
  input.addEventListener('blur', () => commit(true));
  input.addEventListener('click', (ev) => ev.stopPropagation());
}

// ---------- chat rendering ----------

function messageNode(conv, msg, index, isLast) {
  const wrap = document.createElement('div');
  if (msg.role === 'user') {
    wrap.className = 'msg msg-user';
    const label = document.createElement('div');
    label.className = 'msg-user-label';
    label.textContent = 'You';
    wrap.appendChild(label);
    const bubble = document.createElement('div');
    bubble.className = 'msg-user-bubble';
    bubble.textContent = msg.text;
    wrap.appendChild(bubble);
    return wrap;
  }

  wrap.className = 'msg msg-assistant';
  wrap.dataset.msgIndex = String(index);

  const head = document.createElement('div');
  head.className = 'msg-head';
  head.innerHTML = '<span class="msg-mark" aria-hidden="true">G</span><span class="msg-name">Grok Replica</span>';
  wrap.appendChild(head);

  const body = document.createElement('div');
  body.className = 'msg-body';
  if (msg.text) body.innerHTML = renderMarkdown(msg.text);
  wrap.appendChild(body);

  if (msg.stopped) {
    const stopped = document.createElement('div');
    stopped.className = 'msg-stopped';
    stopped.textContent = 'Reply stopped. The text above is partial.';
    wrap.appendChild(stopped);
  }

  if (msg.error) {
    const err = document.createElement('div');
    err.className = 'msg-error';
    const strong = document.createElement('strong');
    strong.textContent = 'This reply did not go through.';
    err.appendChild(strong);
    const span = document.createElement('span');
    span.textContent = msg.error;
    err.appendChild(span);
    const retry = document.createElement('button');
    retry.type = 'button';
    retry.textContent = 'Open Settings';
    retry.addEventListener('click', () => openSettings());
    err.appendChild(retry);
    wrap.appendChild(err);
  }

  const actions = document.createElement('div');
  actions.className = 'msg-actions';

  const copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>Copy';
  copyBtn.addEventListener('click', async () => {
    const ok = await copyText(msg.text);
    showToast(ok ? 'Reply copied' : 'Copy did not work. Select the text and copy it yourself.');
  });
  actions.appendChild(copyBtn);

  if (isLast) {
    const regenBtn = document.createElement('button');
    regenBtn.type = 'button';
    regenBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>Regenerate';
    regenBtn.addEventListener('click', () => regenerate(conv));
    actions.appendChild(regenBtn);
  }

  if (msg.usage && !msg.stopped) {
    const usage = document.createElement('span');
    usage.className = 'msg-usage';
    usage.textContent = formatUsage(msg.usage);
    actions.appendChild(usage);
  }

  wrap.appendChild(actions);
  return wrap;
}

function emptyStateNode() {
  const empty = document.createElement('div');
  empty.className = 'empty';
  // The opening plays once per visit. Later empty states in the same
  // session open straight onto the desk, with no replayed entrance.
  let played = false;
  try { played = sessionStorage.getItem('grok-replica-empty-played') === '1'; } catch (err) { /* stay on the staged entrance */ }
  if (played) {
    empty.classList.add('played');
    document.querySelector('.composer-wrap')?.classList.add('played');
  } else {
    try { sessionStorage.setItem('grok-replica-empty-played', '1'); } catch (err) { /* the entrance simply plays again */ }
  }
  const hasKey = Boolean((state.settings.apiKey || '').trim());
  empty.innerHTML =
    '<div class="empty-mark" aria-hidden="true">G</div>' +
    '<h1>What are you studying tonight</h1>' +
    (hasKey
      ? '<p>Pick one below, or ask it in your own words</p>'
      : '<p>Add your key in <a href="#" id="emptySettingsLink">Settings</a>. It takes a minute and it costs nothing. Then ask away</p>');
  const chips = document.createElement('div');
  chips.className = 'tonight-list';
  SUGGESTIONS.forEach((s, i) => {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'chip';
    const no = document.createElement('span');
    no.className = 'tonight-no';
    no.textContent = '0' + (i + 1);
    chip.appendChild(no);
    const text = document.createElement('span');
    text.className = 'tonight-text';
    text.textContent = s;
    chip.appendChild(text);
    chip.addEventListener('click', () => {
      els.composerInput.value = s;
      autoGrow();
      els.composerInput.focus();
    });
    chips.appendChild(chip);
  });
  empty.appendChild(chips);
  // The desk itself, drawn in code: a wide night window with a big
  // moon, a wall clock showing one in the morning, the desk line, the
  // lamp, papers, a pencil, a steaming mug and an open notebook.
  // Flat shapes in the warm ramp, no gradients, no glow. The lamp shade
  // is lamp amber, the same warm light as the send button and the
  // streaming caret, because the lamp is what the amber means here. The
  // scene is aria-hidden: the words above it carry the meaning. The six
  // stars sit in one sky group that drifts a few pixels toward a fine
  // pointer and eases back when it leaves, and each star fades in once
  // on load, staggered, then stops. No loop, no timer.
  const scene = document.createElement('div');
  scene.className = 'empty-scene';
  scene.setAttribute('aria-hidden', 'true');
  scene.innerHTML =
    '<svg viewBox="0 0 720 160" role="presentation">' +
    '<rect x="32" y="12" width="184" height="104" fill="none" stroke="var(--border-strong)" />' +
    '<line x1="124" y1="12" x2="124" y2="116" stroke="var(--border)" />' +
    '<line x1="32" y1="64" x2="216" y2="64" stroke="var(--border)" />' +
    '<circle cx="184" cy="36" r="16" fill="var(--moon)" stroke="var(--moon-ring)" />' +
    '<g class="sky">' +
    '<circle class="star" style="animation-delay: 0ms" cx="248" cy="28" r="2" fill="var(--muted)" />' +
    '<circle class="star" style="animation-delay: 80ms" cx="312" cy="60" r="1.5" fill="var(--muted)" />' +
    '<circle class="star" style="animation-delay: 160ms" cx="384" cy="22" r="2.5" fill="var(--muted)" />' +
    '<circle class="star" style="animation-delay: 240ms" cx="472" cy="52" r="2" fill="var(--faint)" />' +
    '<circle class="star" style="animation-delay: 320ms" cx="560" cy="20" r="1.5" fill="var(--muted)" />' +
    '<circle class="star" style="animation-delay: 400ms" cx="596" cy="24" r="2.5" fill="var(--muted)" />' +
    '</g>' +
    '<circle cx="640" cy="48" r="16" fill="none" stroke="var(--border-strong)" />' +
    '<line x1="640" y1="48" x2="640" y2="36" stroke="var(--muted)" stroke-width="2" stroke-linecap="round" />' +
    '<line x1="640" y1="48" x2="648" y2="40" stroke="var(--muted)" stroke-width="2" stroke-linecap="round" />' +
    '<circle cx="640" cy="48" r="1.5" fill="var(--muted)" />' +
    '<line x1="0" y1="132" x2="720" y2="132" stroke="var(--border-strong)" />' +
    '<ellipse cx="480" cy="132" rx="64" ry="5" fill="var(--surface-2)" />' +
    '<rect x="232" y="110" width="64" height="22" rx="2" fill="var(--surface-2)" stroke="var(--border)" />' +
    '<rect x="300" y="110" width="64" height="22" rx="2" fill="var(--surface)" stroke="var(--border)" />' +
    '<line x1="298" y1="110" x2="298" y2="132" stroke="var(--border)" />' +
    '<line x1="242" y1="118" x2="286" y2="118" stroke="var(--border)" />' +
    '<line x1="242" y1="124" x2="276" y2="124" stroke="var(--border)" />' +
    '<line x1="310" y1="118" x2="354" y2="118" stroke="var(--border)" />' +
    '<line x1="310" y1="124" x2="344" y2="124" stroke="var(--border)" />' +
    '<rect x="392" y="110" width="26" height="22" rx="2" fill="var(--surface-2)" stroke="var(--border)" />' +
    '<path d="M418 116h5a6 6 0 0 1 0 12h-5" fill="none" stroke="var(--border)" />' +
    '<path d="M400 106q4 -5 0 -10q-4 -5 0 -10" fill="none" stroke="var(--faint)" />' +
    '<path d="M410 106q-4 -5 0 -10q4 -5 0 -10" fill="none" stroke="var(--faint)" />' +
    '<line x1="480" y1="132" x2="480" y2="84" stroke="var(--border-strong)" stroke-width="2" />' +
    '<polygon points="462,84 498,84 490,60 470,60" fill="var(--accent)" />' +
    '<rect x="470" y="128" width="20" height="4" fill="var(--border-strong)" />' +
    '<rect x="540" y="118" width="76" height="14" fill="var(--surface-2)" stroke="var(--border)" />' +
    '<rect x="548" y="106" width="76" height="14" fill="var(--surface)" stroke="var(--border)" />' +
    '<line x1="636" y1="132" x2="660" y2="108" stroke="var(--muted)" stroke-width="3" stroke-linecap="round" />' +
    '<rect x="48" y="118" width="72" height="14" fill="var(--surface-2)" stroke="var(--border)" />' +
    '<rect x="56" y="104" width="60" height="14" fill="var(--surface)" stroke="var(--border)" />' +
    '<circle cx="688" cy="124" r="7" fill="none" stroke="var(--border)" />' +
    '</svg>';
  empty.appendChild(scene);
  // Lamplight drift behind the empty state: the chosen seed, drawn
  // once, quiet enough that the headline stays readable. The canvas
  // is last so the staged entrance order of the words stays put.
  const lamp = document.createElement('canvas');
  lamp.className = 'empty-lamplight';
  lamp.setAttribute('aria-hidden', 'true');
  empty.appendChild(lamp);
  mountLamplight(lamp, { seed: LAMPLIGHT_SEED });
  // Pointer-driven shimmer for the sky: the stars drift a few pixels
  // toward the pointer and ease back to rest when it leaves. Fine
  // pointers only, never on touch, never on reduced motion, and no
  // timer or loop runs behind it.
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const sky = scene.querySelector('.sky');
    scene.addEventListener('pointermove', (ev) => {
      const r = scene.getBoundingClientRect();
      const dx = ((ev.clientX - r.left) / r.width - 0.5) * 8;
      const dy = ((ev.clientY - r.top) / r.height - 0.5) * 6;
      sky.style.transform = 'translate(' + dx.toFixed(1) + 'px, ' + dy.toFixed(1) + 'px)';
    });
    scene.addEventListener('pointerleave', () => { sky.style.transform = ''; });
  }
  const link = empty.querySelector('#emptySettingsLink');
  if (link) link.addEventListener('click', (ev) => { ev.preventDefault(); openSettings(); });
  return empty;
}

function keyNeededNode() {
  const box = document.createElement('div');
  box.className = 'key-needed';
  box.innerHTML =
    '<strong>An API key is needed to chat.</strong>' +
    '<p>This app has no key of its own and never fakes a reply. Paste your free key in Settings - it stays in this browser.</p>';
  const openBtn = document.createElement('button');
  openBtn.type = 'button';
  openBtn.className = 'btn primary';
  openBtn.textContent = 'Open Settings';
  openBtn.addEventListener('click', openSettings);
  box.appendChild(openBtn);
  const link = document.createElement('a');
  link.href = 'https://aistudio.google.com/apikey';
  link.target = '_blank';
  link.rel = 'noopener';
  link.textContent = 'Get a free key';
  link.className = 'btn';
  box.appendChild(link);
  return box;
}

function renderChat() {
  updateChatTitle();
  const conv = getActive(state);
  els.chatRoot.innerHTML = '';
  if (!conv || conv.messages.length === 0) {
    els.chatRoot.appendChild(emptyStateNode());
    updateSendState();
    return;
  }
  const lastIndex = conv.messages.length - 1;
  conv.messages.forEach((msg, i) => {
    const node = messageNode(conv, msg, i, i === lastIndex && msg.role === 'assistant');
    // Only the newest message enters. Opening a chat used to replay the
    // fade and rise on the whole history at once.
    if (i === lastIndex) node.classList.add('msg-enter');
    els.chatRoot.appendChild(node);
  });
  updateSendState();
}

function scrollToBottom(force = false) {
  const el = els.chatScroll;
  const nearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 160;
  if (force || nearBottom) el.scrollTop = el.scrollHeight;
}

// The streaming caret: one lamp amber block at the end of the live reply body.
// It is re-appended after every token render (rendering replaces the
// body content) and disappears when the reply is done, because the final
// render rebuilds the message without it.
function appendCaret(bodyEl) {
  if (!bodyEl) return;
  const caret = document.createElement('span');
  caret.className = 'stream-caret';
  caret.setAttribute('aria-hidden', 'true');
  bodyEl.appendChild(caret);
}

// ---------- sending ----------

function updateSendState() {
  const hasText = els.composerInput.value.trim().length > 0;
  els.sendBtn.disabled = generating || !hasText;
  els.stopBtn.hidden = !generating;
}

function autoGrow() {
  const ta = els.composerInput;
  ta.style.height = 'auto';
  ta.style.height = `${Math.min(ta.scrollHeight, 200)}px`;
  updateSendState();
}

async function sendCurrent() {
  const text = els.composerInput.value.trim();
  if (!text || generating) return;
  await sendMessage(text);
}

async function sendMessage(text) {
  const key = (state.settings.apiKey || '').trim();
  let conv = getActive(state);
  if (!conv) {
    conv = createConversation(state, text);
    renderSidebar();
  }
  addMessage(state, conv.id, 'user', text);
  persist();
  els.composerInput.value = '';
  autoGrow();
  renderChat();
  scrollToBottom(true);

  if (!key) {
    els.chatRoot.appendChild(keyNeededNode());
    scrollToBottom(true);
    return;
  }

  const assistantMsg = addMessage(state, conv.id, 'assistant', '');
  persist();
  renderChat();
  const bodyEl = els.chatRoot.querySelector(`[data-msg-index="${conv.messages.length - 1}"] .msg-body`);
  const typing = document.createElement('div');
  typing.className = 'typing';
  typing.setAttribute('aria-label', 'Thinking');
  typing.innerHTML = '<span class="typing-dot" aria-hidden="true"></span><span class="typing-dot" aria-hidden="true"></span><span class="typing-dot" aria-hidden="true"></span>';
  if (bodyEl) bodyEl.appendChild(typing);

  generating = true;
  abortController = new AbortController();
  updateSendState();

  const mySeq = ++generationSeq;
  const myConvId = conv.id;
  const isCurrent = () => mySeq === generationSeq && state.activeId === myConvId;
  const history = conv.messages.slice(0, -1);
  let lastUsage = null;
  let rendered = false;
  try {
    const { text: full, usage, truncated } = await streamReply({
      model: state.settings.model,
      apiKey: key,
      history,
      userText: text,
      signal: abortController.signal,
      onToken: (soFar) => {
        rendered = true;
        assistantMsg.text = soFar;
        if (isCurrent() && bodyEl) {
          bodyEl.innerHTML = renderMarkdown(soFar);
          appendCaret(bodyEl);
          scrollToBottom();
        }
      },
      onUsage: (u) => { lastUsage = u; },
    });
    assistantMsg.text = full;
    assistantMsg.usage = usage ?? lastUsage;
    assistantMsg.error = null;
    assistantMsg.stopped = false;
    if (truncated) {
      showToast('Older turns were left out of this reply.');
    }
  } catch (err) {
    if (err && err.name === 'AbortError') {
      // A stopped reply keeps its partial text and says so plainly.
      assistantMsg.stopped = true;
      assistantMsg.error = null;
      assistantMsg.usage = null;
      if (!rendered && isCurrent() && bodyEl) bodyEl.innerHTML = '';
    } else {
      const message = err instanceof GeminiError
        ? err.message
        : (err?.message || 'Google did not answer. Check your connection and try again.');
      assistantMsg.error = message;
      if (isCurrent() && bodyEl && !assistantMsg.text) bodyEl.innerHTML = '';
    }
  } finally {
    generating = false;
    abortController = null;
    persist();
    renderSidebar();
    updateSendState();
    if (isCurrent()) {
      renderChat();
      scrollToBottom(true);
      els.composerInput.focus();
    }
  }
}

async function regenerate(conv) {
  if (generating || !conv) return;
  // Check for a key before touching anything: without one, the last
  // reply would be deleted and only the key-needed box shown.
  const key = (state.settings.apiKey || '').trim();
  if (!key) {
    els.chatRoot.appendChild(keyNeededNode());
    scrollToBottom(true);
    return;
  }
  const lastUserIdx = [...conv.messages].map((m, i) => ({ m, i }))
    .filter(({ m }) => m.role === 'user').pop()?.i;
  if (lastUserIdx == null) return;
  // drop the last assistant reply (and anything after the last user msg)
  conv.messages.splice(lastUserIdx + 1);
  const text = conv.messages[lastUserIdx].text;
  persist();
  renderChat();
  scrollToBottom(true);

  const assistantMsg = addMessage(state, conv.id, 'assistant', '');
  persist();
  renderChat();
  const bodyEl = els.chatRoot.querySelector(`[data-msg-index="${conv.messages.length - 1}"] .msg-body`);
  const typing = document.createElement('div');
  typing.className = 'typing';
  typing.setAttribute('aria-label', 'Thinking');
  typing.innerHTML = '<span class="typing-dot" aria-hidden="true"></span><span class="typing-dot" aria-hidden="true"></span><span class="typing-dot" aria-hidden="true"></span>';
  if (bodyEl) bodyEl.appendChild(typing);
  generating = true;
  abortController = new AbortController();
  updateSendState();
  const mySeq = ++generationSeq;
  const myConvId = conv.id;
  const isCurrent = () => mySeq === generationSeq && state.activeId === myConvId;
  const history = conv.messages.slice(0, -1);
  try {
    const { text: full, usage, truncated } = await streamReply({
      model: state.settings.model,
      apiKey: key,
      history,
      userText: text,
      signal: abortController.signal,
      onToken: (soFar) => {
        assistantMsg.text = soFar;
        if (isCurrent() && bodyEl) { bodyEl.innerHTML = renderMarkdown(soFar); appendCaret(bodyEl); scrollToBottom(); }
      },
    });
    assistantMsg.text = full;
    assistantMsg.usage = usage ?? null;
    assistantMsg.error = null;
    assistantMsg.stopped = false;
    if (truncated) {
      showToast('Older turns were left out of this reply.');
    }
  } catch (err) {
    if (err && err.name === 'AbortError') {
      assistantMsg.stopped = true;
      assistantMsg.error = null;
      assistantMsg.usage = null;
    } else {
      assistantMsg.error = err instanceof GeminiError ? err.message : (err?.message || 'Google did not answer. Check your connection and try again.');
    }
  } finally {
    generating = false;
    abortController = null;
    persist();
    renderSidebar();
    updateSendState();
    if (isCurrent()) {
      renderChat();
      scrollToBottom(true);
    }
  }
}

function stopGenerating() {
  if (abortController) abortController.abort();
}

function newChat() {
  if (generating) stopGenerating();
  const conv = createConversation(state, '');
  persist();
  renderSidebar();
  renderChat();
  closeMobileSidebar();
  els.composerInput.focus();
}

// ---------- sidebar on mobile ----------

function openMobileSidebar() {
  els.sidebar.classList.add('open');
  els.scrim.classList.add('show');
}
function closeMobileSidebar() {
  els.sidebar.classList.remove('open');
  els.scrim.classList.remove('show');
}

// ---------- settings ----------

function openSettings() {
  els.apiKeyInput.value = state.settings.apiKey || '';
  els.apiKeyInput.type = 'password';
  els.toggleKeyVisibility.textContent = 'Show';
  const savedKey = (state.settings.apiKey || '').trim();
  els.keyFormatWarning.hidden = !savedKey || looksLikeGeminiKey(savedKey);
  settingsReturnFocus = document.activeElement;
  els.settingsModal.classList.add('open');
  setTimeout(() => els.apiKeyInput.focus(), 50);
}
function closeSettings() {
  els.settingsModal.classList.remove('open');
  if (settingsReturnFocus && typeof settingsReturnFocus.focus === 'function') settingsReturnFocus.focus();
  settingsReturnFocus = null;
}

// Keep Tab inside the settings dialog while it is open.
els.settingsModal.addEventListener('keydown', (ev) => {
  if (ev.key !== 'Tab') return;
  const focusable = [...els.settingsModal.querySelectorAll('button, input, select, a[href]')]
    .filter((el) => !el.disabled && el.offsetParent !== null);
  if (focusable.length === 0) return;
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (ev.shiftKey && document.activeElement === first) { ev.preventDefault(); last.focus(); }
  else if (!ev.shiftKey && document.activeElement === last) { ev.preventDefault(); first.focus(); }
});

function saveSettings() {
  const key = els.apiKeyInput.value.trim();
  state.settings.apiKey = key;
  // A key that does not look like a Gemini key still saves, because
  // the format could change, but the user is told plainly.
  els.keyFormatWarning.hidden = !key || looksLikeGeminiKey(key);
  persist();
  renderKeyState();
  closeSettings();
  showToast(key ? 'Key saved in this browser' : 'Key removed');
  renderChat();
}

// ---------- wiring ----------

els.newChatBtn.addEventListener('click', newChat);
els.wordmark.addEventListener('click', (ev) => { ev.preventDefault(); newChat(); });
els.menuBtn.addEventListener('click', openMobileSidebar);
els.closeSidebarBtn.addEventListener('click', closeMobileSidebar);
els.scrim.addEventListener('click', closeMobileSidebar);
els.searchInput.addEventListener('input', renderSidebar);
els.sendBtn.addEventListener('click', sendCurrent);
els.stopBtn.addEventListener('click', stopGenerating);
els.settingsBtn.addEventListener('click', openSettings);
els.saveSettingsBtn.addEventListener('click', saveSettings);
els.toggleKeyVisibility.addEventListener('click', () => {
  const show = els.apiKeyInput.type === 'password';
  els.apiKeyInput.type = show ? 'text' : 'password';
  els.toggleKeyVisibility.textContent = show ? 'Hide' : 'Show';
});
els.clearDataBtn.addEventListener('click', () => {
  if (els.clearDataBtn.dataset.armed) {
    state = clearState(storage);
    els.clearDataBtn.dataset.armed = '';
    els.clearDataBtn.textContent = 'Erase all chats';
    persist();
    applyTheme();
    renderKeyState();
    renderSidebar();
    renderChat();
    closeSettings();
    showToast('All chats erased');
  } else {
    els.clearDataBtn.dataset.armed = '1';
    els.clearDataBtn.textContent = 'Tap again to erase';
    setTimeout(() => {
      els.clearDataBtn.dataset.armed = '';
      els.clearDataBtn.textContent = 'Erase all chats';
    }, 3000);
  }
});
els.settingsModal.addEventListener('click', (ev) => {
  if (ev.target === els.settingsModal) closeSettings();
});
els.themeBtn.addEventListener('click', () => {
  state.settings.theme = state.settings.theme === 'dark' ? 'light' : 'dark';
  persist();
  applyTheme();
});
els.copyChatBtn.addEventListener('click', async () => {
  const conv = getActive(state);
  if (!conv || conv.messages.length === 0) {
    showToast('Nothing to copy yet');
    return;
  }
  const ok = await copyText(conversationToMarkdown(conv));
  showToast(ok ? 'Chat copied as Markdown' : 'Copy did not work. Select the text and copy it yourself.');
});
els.composerInput.addEventListener('input', autoGrow);
els.composerInput.addEventListener('keydown', (ev) => {
  if (ev.key === 'Enter' && !ev.shiftKey) {
    ev.preventDefault();
    sendCurrent();
  }
});

// copy buttons inside code blocks (event delegation - code is re-rendered)
els.chatRoot.addEventListener('click', async (ev) => {
  const btn = ev.target.closest('[data-copy-code]');
  if (!btn) return;
  const conv = getActive(state);
  if (!conv) return;
  const bodyEl = btn.closest('.msg-body');
  if (!bodyEl) return;
  // find which code block: re-extract from the message text
  const msgIndex = Number(btn.closest('.msg-assistant')?.dataset.msgIndex ?? -1);
  const msg = conv.messages[msgIndex];
  if (!msg) return;
  const { blocks } = extractCodeBlocks(msg.text);
  const block = getCodeBlockById(blocks, btn.dataset.copyCode);
  if (!block) return;
  const ok = await copyText(block.code);
  const original = btn.innerHTML;
  btn.textContent = ok ? 'Copied' : 'Copy failed';
  btn.classList.add('copied');
  setTimeout(() => { btn.innerHTML = original; btn.classList.remove('copied'); }, 1500);
});

document.addEventListener('keydown', (ev) => {
  const mod = ev.metaKey || ev.ctrlKey;
  if (mod && ev.key.toLowerCase() === 'k') {
    ev.preventDefault();
    newChat();
  }
  if (ev.key === 'Escape') {
    if (els.settingsModal.classList.contains('open')) closeSettings();
    else if (generating) stopGenerating();
    else closeMobileSidebar();
  }
});

// ---------- init ----------

function init() {
  // open a chat from ?chat=<id> when it exists (local link)
  const params = new URLSearchParams(location.search);
  const chatId = params.get('chat');
  if (chatId && getConversation(state, chatId)) setActive(state, chatId);
  else if (!getActive(state) && state.conversations.length > 0) {
    state.activeId = sortConversations(state)[0].id;
  }
  // The topbar shows the open chat title, set by updateChatTitle.
  applyTheme();
  renderKeyState();
  renderSidebar();
  renderChat();
  autoGrow();
}

init();
