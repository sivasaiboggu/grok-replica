// Grok Replica - tests for the clipboard helper.
// Run: npm test (node --test tests/*.test.js)
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { copyText } from '../src/clipboard.js';

function fakeDocument(execResult) {
  const calls = [];
  return {
    calls,
    createElement: () => ({
      value: '',
      select: () => { calls.push('select'); },
      remove: () => { calls.push('remove'); },
    }),
    body: { appendChild: () => { calls.push('append'); } },
    execCommand: () => execResult,
  };
}

describe('copyText', () => {
  it('reports success when the clipboard API works', async () => {
    const clipboard = { writeText: async () => {} };
    assert.equal(await copyText('hello', { clipboard }), true);
  });

  it('falls back to the legacy path and reports its real result', async () => {
    const clipboard = { writeText: async () => { throw new Error('denied'); } };
    assert.equal(await copyText('hello', { clipboard, document: fakeDocument(true) }), true);
    assert.equal(await copyText('hello', { clipboard, document: fakeDocument(false) }), false);
  });

  it('reports failure when every copy path fails', async () => {
    const clipboard = { writeText: async () => { throw new Error('denied'); } };
    const document = fakeDocument(false);
    document.execCommand = () => { throw new Error('no execCommand'); };
    assert.equal(await copyText('hello', { clipboard, document }), false);
    assert.equal(await copyText('hello', { clipboard: { writeText: async () => { throw new Error('x'); } } }), false);
  });
});
