// Grok Replica - Google Gemini API client (streaming, browser fetch).
// No key is bundled. The caller passes the user's own free key.
// Endpoints: v1beta streamGenerateContent with alt=sse.
// The key travels in the x-goog-api-key header, never in the URL.
// Errors are surfaced as plain text from the API, never hidden or faked:
//   400 API_KEY_INVALID -> the key is wrong
//   404                 -> the model name is not available for this key
//   429                 -> quota / rate limit
//   other               -> the message Google returned

import { MODELS, MODEL_ID } from './model.js';

export { MODELS };
export const GEMINI_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';

// History sent with each request is capped at the most recent turns, so
// long chats stay inside the model's context instead of failing with a
// confusing API error. The caller is told when turns were left out.
export const MAX_HISTORY_MESSAGES = 40;

// A hung request fails plainly after this long instead of leaving the
// app in generating state until the user stops it.
export const REQUEST_TIMEOUT_MS = 60000;

export function isValidModel(model) {
  return MODELS.some((m) => m.id === model);
}

export function modelLabel(model) {
  return MODELS.find((m) => m.id === model)?.label ?? model;
}

export function buildRequestBody(history, userText, options = {}) {
  const maxMessages = options.maxMessages ?? MAX_HISTORY_MESSAGES;
  const contents = [];
  for (const m of history || []) {
    if (!m || (m.role !== 'user' && m.role !== 'assistant')) continue;
    if (typeof m.text !== 'string' || m.text === '') continue;
    // A failed or empty assistant turn teaches the model nothing, and
    // an empty model turn can be rejected by the API, so it is left out.
    if (m.role === 'assistant' && (m.error || m.text.trim() === '')) continue;
    contents.push({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.text }],
    });
  }
  // The latest user turn is sent exactly once. Callers pass history that
  // already ends with it, so append it only when it is not already the
  // last turn.
  const last = contents[contents.length - 1];
  if (!(last && last.role === 'user' && last.parts[0].text === userText)) {
    contents.push({ role: 'user', parts: [{ text: userText }] });
  }
  let dropped = 0;
  let kept = contents;
  if (contents.length > maxMessages) {
    dropped = contents.length - maxMessages;
    kept = contents.slice(dropped);
  }
  return {
    contents: kept,
    generationConfig: { temperature: 0.7, maxOutputTokens: 8192 },
    truncated: dropped > 0,
    dropped,
  };
}

export function streamUrl(model) {
  return `${GEMINI_BASE}/${encodeURIComponent(model)}:streamGenerateContent?alt=sse`;
}

export class GeminiError extends Error {
  constructor(message, status = 0, code = '') {
    super(message);
    this.name = 'GeminiError';
    this.status = status;
    this.code = code;
  }
}

// Turn a non-2xx response into a plain-language error.
export async function errorFromResponse(res) {
  let detail = '';
  let statusText = '';
  try {
    const data = await res.json();
    detail = data?.error?.message || data?.error?.status || '';
    statusText = data?.error?.status || '';
  } catch (err) { /* body is not JSON */ }
  const status = res.status;
  if (status === 400 && (/API key not valid/i.test(detail) || /API_KEY_INVALID/i.test(detail) || /API_KEY_INVALID/i.test(statusText))) {
    return new GeminiError('That API key looks wrong. Check it in Settings - get a free key at Google AI Studio.', 400, 'API_KEY_INVALID');
  }
  if (status === 404) {
    return new GeminiError(`Google says this model is not available (${detail || 'not found'}). Check the model is enabled for your key in Google AI Studio, or try a new free key.`, 404, 'MODEL_NOT_FOUND');
  }
  if (status === 429) {
    return new GeminiError(`Google rate-limited the request (${detail || 'quota reached'}). Wait a minute and try again.`, 429, 'RATE_LIMITED');
  }
  return new GeminiError(detail ? `Google returned an error (${status}): ${detail}` : `Google returned an error (HTTP ${status}).`, status, '');
}

// Parse one SSE chunk. Returns { text, usage, done, error }.
// `buffer` is the leftover partial line from the previous chunk.
export function parseSseChunk(chunkText, buffer = '') {
  const combined = buffer + chunkText;
  const lines = combined.split('\n');
  const nextBuffer = lines.pop() ?? '';
  let text = '';
  let usage = null;
  let error = null;
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line.startsWith('data:')) continue;
    const payload = line.slice(5).trim();
    if (!payload || payload === '[DONE]') continue;
    let data;
    try {
      data = JSON.parse(payload);
    } catch (err) {
      continue; // partial JSON - wait for the rest in the next chunk
    }
    if (data.error) {
      error = data.error.message || data.error.status || 'Unknown streaming error';
      // Do not skip the line: text in the same chunk still counts.
    }
    const parts = data?.candidates?.[0]?.content?.parts ?? [];
    for (const part of parts) {
      if (typeof part.text === 'string') text += part.text;
    }
    if (data.usageMetadata) {
      usage = {
        prompt: data.usageMetadata.promptTokenCount ?? null,
        candidates: data.usageMetadata.candidatesTokenCount ?? null,
        total: data.usageMetadata.totalTokenCount ?? null,
      };
    }
  }
  return { text, usage, error, buffer: nextBuffer };
}

export function formatUsage(usage) {
  if (!usage) return '';
  const parts = [];
  if (usage.prompt != null) parts.push(`${usage.prompt} prompt`);
  if (usage.candidates != null) parts.push(`${usage.candidates} reply`);
  if (usage.total != null) parts.push(`${usage.total} total`);
  return parts.length ? `${parts.join(' · ')} tokens` : '';
}

function timeoutError() {
  return new GeminiError('Google took too long to reply. Check your connection and try again.', 0, 'TIMEOUT');
}

// Stream a reply. onToken(textSoFar) is called as text arrives.
// onUsage(usage) is called if Google reports token counts.
// Returns { text, usage, truncated, dropped }. Throws GeminiError on
// failure. An empty completed reply is a failure, not a success, and a
// stream error keeps the text received before it.
// `fetchImpl` is injectable for tests.
export async function streamReply({ model, apiKey, history, userText, signal, fetchImpl = fetch, onToken = () => {}, onUsage = () => {}, timeoutMs = REQUEST_TIMEOUT_MS }) {
  if (!apiKey || !apiKey.trim()) {
    throw new GeminiError('No API key set. Add your free Gemini key in Settings.', 0, 'NO_KEY');
  }
  if (!isValidModel(model)) {
    throw new GeminiError(`Unknown model "${model}". This app only runs ${MODEL_ID}.`, 0, 'BAD_MODEL');
  }
  const body = buildRequestBody(history, userText);
  const timeoutSignal = AbortSignal.timeout(timeoutMs);
  const combinedSignal = signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal;
  // The timeout rejects on its own even if the fetch implementation
  // ignores the signal, so a hung request cannot stall the app.
  const timeoutReached = new Promise((_, reject) => {
    if (timeoutSignal.aborted) reject(timeoutError());
    else timeoutSignal.addEventListener('abort', () => reject(timeoutError()), { once: true });
  });
  const fetchPromise = (async () => {
    try {
      return await fetchImpl(streamUrl(model), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
        body: JSON.stringify({ contents: body.contents, generationConfig: body.generationConfig }),
        signal: combinedSignal,
      });
    } catch (err) {
      if (err && err.name === 'AbortError') throw err;
      if (err && err.name === 'TimeoutError') throw timeoutError();
      if (err instanceof TypeError) {
        throw new GeminiError('Could not reach Google. Check your connection and try again.', 0, 'NETWORK_ERROR');
      }
      throw err;
    }
  })();
  // If the fetch itself hangs and never settles, the race still ends it.
  fetchPromise.catch(() => {});
  let res;
  try {
    res = await Promise.race([fetchPromise, timeoutReached]);
  } catch (err) {
    if (err instanceof GeminiError) throw err;
    if (err && err.name === 'AbortError') throw err;
    throw err;
  }
  if (!res.ok) throw await errorFromResponse(res);
  if (!res.body) {
    throw new GeminiError('Google returned an empty stream. Try again.', 0, 'EMPTY_STREAM');
  }
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let full = '';
  let buffer = '';
  let usage = null;
  try {
    for (;;) {
      const { done, value } = await Promise.race([reader.read(), timeoutReached]);
      if (done) break;
      const parsed = parseSseChunk(decoder.decode(value, { stream: true }), buffer);
      buffer = parsed.buffer;
      // Keep the text that arrived with the error, then surface it.
      if (parsed.text) {
        full += parsed.text;
        onToken(full);
      }
      if (parsed.usage) {
        usage = parsed.usage;
        onUsage(usage);
      }
      if (parsed.error) {
        const err = new GeminiError(parsed.error, 0, 'STREAM_ERROR');
        err.partialText = full;
        throw err;
      }
    }
    // flush any trailing line
    if (buffer.trim()) {
      const parsed = parseSseChunk('\n', buffer);
      if (parsed.text) {
        full += parsed.text;
        onToken(full);
      }
      if (parsed.usage) {
        usage = parsed.usage;
        onUsage(usage);
      }
      if (parsed.error) {
        const err = new GeminiError(parsed.error, 0, 'STREAM_ERROR');
        err.partialText = full;
        throw err;
      }
    }
  } finally {
    // Always release the reader, on success, abort and error alike.
    try { await reader.cancel(); } catch (err) { /* already closed */ }
    try { reader.releaseLock(); } catch (err) { /* already released */ }
  }
  if (full === '') {
    throw new GeminiError('Google returned an empty reply. Try again.', 0, 'EMPTY_REPLY');
  }
  return { text: full, usage, truncated: body.truncated, dropped: body.dropped };
}
