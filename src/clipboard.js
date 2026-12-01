// Grok Replica - copy to the clipboard, with an honest result.
// Returns true only when the text really landed on the clipboard, so
// the UI toasts success only on real success and says plainly when
// copying did not work. `deps` is injectable for tests.
export async function copyText(text, deps = {}) {
  const clipboard = deps.clipboard
    ?? (typeof navigator !== 'undefined' ? navigator.clipboard : undefined);
  const doc = deps.document
    ?? (typeof document !== 'undefined' ? document : undefined);
  try {
    if (clipboard && typeof clipboard.writeText === 'function') {
      await clipboard.writeText(text);
      return true;
    }
  } catch (err) { /* fall through to the legacy path */ }
  try {
    if (!doc || typeof doc.execCommand !== 'function') return false;
    const ta = doc.createElement('textarea');
    ta.value = text;
    doc.body.appendChild(ta);
    ta.select();
    const ok = doc.execCommand('copy');
    ta.remove();
    return ok === true;
  } catch (err) {
    return false;
  }
}
