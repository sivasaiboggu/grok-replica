// Grok Replica - Gemini key shape check.
// A Gemini API key starts with AIza and is 39 characters in practice.
// The check is a warning only: it never blocks a save, because the
// format could change one day.
export function looksLikeGeminiKey(key) {
  const k = String(key || '').trim();
  if (!k.startsWith('AIza')) return false;
  return k.length >= 30 && k.length <= 60;
}
