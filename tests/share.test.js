// Grok Replica - tests for the shared Markdown transcript.
// Run: npm test (node --test tests/*.test.js)
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { conversationToMarkdown } from '../src/share.js';

describe('conversationToMarkdown', () => {
  it('writes a normal chat as Markdown', () => {
    const out = conversationToMarkdown({
      title: 'Sample chat',
      messages: [
        { role: 'user', text: 'What is TCP?' },
        { role: 'assistant', text: 'TCP is a protocol.' },
      ],
    });
    assert.ok(out.startsWith('# Sample chat'));
    assert.ok(out.includes('## You'));
    assert.ok(out.includes('What is TCP?'));
    assert.ok(out.includes('## Grok Replica'));
    assert.ok(out.includes('TCP is a protocol.'));
  });

  it('names a failed reply instead of showing it as an empty reply', () => {
    const out = conversationToMarkdown({
      title: 'Chat',
      messages: [
        { role: 'user', text: 'Hi' },
        { role: 'assistant', text: '', error: 'Google returned an error (HTTP 500).' },
      ],
    });
    assert.ok(out.includes('(This reply failed: Google returned an error (HTTP 500).)'));
  });

  it('keeps partial text and names the failure on a failed reply', () => {
    const out = conversationToMarkdown({
      title: 'Chat',
      messages: [
        { role: 'user', text: 'Hi' },
        { role: 'assistant', text: 'Partial text', error: 'Quota exceeded' },
      ],
    });
    assert.ok(out.includes('Partial text'));
    assert.ok(out.includes('(This reply failed: Quota exceeded)'));
  });

  it('says plainly when a reply was stopped', () => {
    const out = conversationToMarkdown({
      title: 'Chat',
      messages: [
        { role: 'user', text: 'Hi' },
        { role: 'assistant', text: 'Partial text', stopped: true },
      ],
    });
    assert.ok(out.includes('Partial text'));
    assert.ok(out.includes('(Reply stopped before it finished. The text above is partial.)'));
  });
});
