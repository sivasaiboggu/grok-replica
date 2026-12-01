// Grok Replica - conversation store.
// Pure state + a tiny storage adapter, so the logic is testable without
// a browser. All persistence is localStorage; nothing leaves the machine.
// Shape:
//   { version: 1,
//     settings: { apiKey, model, theme },
//     conversations: [ { id, title, createdAt, updatedAt,
//                        messages: [ { role: 'user'|'assistant', text,
//                                      usage: {prompt, candidates, total} | null,
//                                      error: string | null,
//                                      stopped: boolean, ts } ] } ],
//     activeId: string | null }

import { MODEL_ID } from './model.js';

export const STORAGE_KEY = 'grok-replica:v1';
export const DEFAULT_MODEL = MODEL_ID;
export const MODELS = [MODEL_ID];

export function newId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
  return `c_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 9)}`;
}

export function emptyState() {
  return {
    version: 1,
    settings: { apiKey: '', model: DEFAULT_MODEL, theme: 'dark' },
    conversations: [],
    activeId: null,
  };
}

export function newConversation(firstText = '') {
  const now = Date.now();
  return {
    id: newId(),
    title: titleFromText(firstText),
    createdAt: now,
    updatedAt: now,
    messages: [],
  };
}

// First line of the first user message, capped at 48 chars.
export function titleFromText(text) {
  const line = String(text || '').split('\n')[0].trim();
  if (!line) return 'New chat';
  return line.length > 48 ? `${line.slice(0, 47).trimEnd()}…` : line;
}

export function createConversation(state, firstText = '') {
  const conv = newConversation(firstText);
  state.conversations.unshift(conv);
  state.activeId = conv.id;
  return conv;
}

export function getConversation(state, id) {
  if (!state || !Array.isArray(state.conversations)) return null;
  return state.conversations.find((c) => c && c.id === id) || null;
}

export function getActive(state) {
  return state.activeId ? getConversation(state, state.activeId) : null;
}

export function setActive(state, id) {
  if (getConversation(state, id)) state.activeId = id;
  return getActive(state);
}

export function addMessage(state, convId, role, text, extra = {}) {
  const conv = getConversation(state, convId);
  if (!conv) return null;
  const msg = {
    role,
    text: String(text ?? ''),
    usage: extra.usage ?? null,
    error: extra.error ?? null,
    stopped: extra.stopped ?? false,
    ts: Date.now(),
  };
  conv.messages.push(msg);
  conv.updatedAt = Date.now();
  // Auto-title only while the title is still the default. A manual
  // rename is the user's title and the first message must not undo it.
  if (role === 'user' && conv.messages.filter((m) => m.role === 'user').length === 1
    && conv.title === 'New chat') {
    conv.title = titleFromText(text);
  }
  return msg;
}

export function renameConversation(state, convId, title) {
  const conv = getConversation(state, convId);
  if (!conv) return false;
  const clean = String(title || '').trim().slice(0, 120);
  if (!clean) return false;
  conv.title = clean;
  conv.updatedAt = Date.now();
  return true;
}

export function deleteConversation(state, convId) {
  const idx = state.conversations.findIndex((c) => c && c.id === convId);
  if (idx === -1) return false;
  state.conversations.splice(idx, 1);
  if (state.activeId === convId) {
    // Same order as the list: most recently updated first.
    const next = sortConversations(state)[0];
    state.activeId = next ? next.id : null;
  }
  return true;
}

export function searchConversations(state, query) {
  const q = String(query || '').trim().toLowerCase();
  const list = Array.isArray(state.conversations)
    ? state.conversations.filter((c) => c && typeof c === 'object')
    : [];
  if (!q) return [...list];
  return list.filter((c) =>
    String(c.title || '').toLowerCase().includes(q) ||
    (Array.isArray(c.messages) && c.messages.some((m) => m && String(m.text || '').toLowerCase().includes(q))));
}

export function sortConversations(state) {
  const list = Array.isArray(state.conversations)
    ? state.conversations.filter((c) => c && typeof c === 'object')
    : [];
  return [...list].sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
}

function repairMessage(m) {
  if (!m || typeof m !== 'object') return null;
  if (m.role !== 'user' && m.role !== 'assistant') return null;
  if (typeof m.text !== 'string') return null;
  return {
    role: m.role,
    text: m.text,
    usage: m.usage && typeof m.usage === 'object' ? m.usage : null,
    error: typeof m.error === 'string' ? m.error : null,
    stopped: m.stopped === true,
    ts: typeof m.ts === 'number' ? m.ts : Date.now(),
  };
}

function repairConversation(c) {
  const now = Date.now();
  return {
    id: typeof c.id === 'string' && c.id ? c.id : newId(),
    title: typeof c.title === 'string' && c.title ? c.title : 'New chat',
    createdAt: typeof c.createdAt === 'number' ? c.createdAt : now,
    updatedAt: typeof c.updatedAt === 'number' ? c.updatedAt : now,
    messages: Array.isArray(c.messages)
      ? c.messages.map(repairMessage).filter(Boolean)
      : [],
  };
}

// Storage adapter: any object with getItem/setItem/removeItem.
// Stored state is validated and repaired on load: malformed entries are
// dropped or fixed, a non-string key is cleared, and a dangling active
// id is reset, so bad storage can never crash the app.
export function loadState(storage) {
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return emptyState();
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || parsed.version !== 1) return emptyState();
    const state = emptyState();
    const settings = parsed.settings && typeof parsed.settings === 'object' ? parsed.settings : {};
    state.settings = { ...state.settings, ...settings };
    if (typeof state.settings.apiKey !== 'string') state.settings.apiKey = '';
    if (!MODELS.includes(state.settings.model)) state.settings.model = DEFAULT_MODEL;
    if (!['dark', 'light'].includes(state.settings.theme)) state.settings.theme = 'dark';
    const convs = Array.isArray(parsed.conversations) ? parsed.conversations : [];
    state.conversations = convs
      .filter((c) => c && typeof c === 'object')
      .map(repairConversation);
    state.activeId = typeof parsed.activeId === 'string'
      && state.conversations.some((c) => c.id === parsed.activeId)
      ? parsed.activeId
      : (sortConversations(state)[0]?.id ?? null);
    return state;
  } catch (err) {
    return emptyState();
  }
}

export function saveState(storage, state) {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch (err) {
    return false;
  }
}

export function clearState(storage) {
  try {
    storage.removeItem(STORAGE_KEY);
  } catch (err) { /* storage unavailable - nothing to clear */ }
  return emptyState();
}
