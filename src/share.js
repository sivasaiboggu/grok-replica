// Grok Replica - chat transcript as Markdown, for Share.
// A failed reply is named in the transcript, never shown as an empty
// reply. A stopped reply says so plainly, with the partial text kept.
export function conversationToMarkdown(conv) {
  const lines = [`# ${conv.title || 'Chat'}`];
  for (const m of conv.messages) {
    lines.push('', m.role === 'user' ? '## You' : '## Grok Replica', '');
    if (m.role === 'assistant' && m.stopped) {
      if (m.text) {
        lines.push(m.text, '', '(Reply stopped before it finished. The text above is partial.)');
      } else {
        lines.push('(Reply stopped before it finished. No text was saved.)');
      }
    } else if (m.role === 'assistant' && m.error) {
      if (m.text) {
        lines.push(m.text, '', `(This reply failed: ${m.error})`);
      } else {
        lines.push(`(This reply failed: ${m.error})`);
      }
    } else {
      lines.push(m.text);
    }
  }
  return lines.join('\n');
}
