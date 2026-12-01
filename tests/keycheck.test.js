// Grok Replica - tests for the Gemini key shape check.
// Run: npm test (node --test tests/*.test.js)
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { looksLikeGeminiKey } from '../src/keycheck.js';

describe('looksLikeGeminiKey', () => {
  it('accepts a key with the Gemini shape', () => {
    assert.equal(looksLikeGeminiKey('AIzaSyD1234567890abcdefghijklmnopqrstu'), true);
    assert.equal(looksLikeGeminiKey('  AIzaSyD1234567890abcdefghijklmnopqrstu  '), true);
  });

  it('rejects keys that do not look like a Gemini key', () => {
    assert.equal(looksLikeGeminiKey(''), false);
    assert.equal(looksLikeGeminiKey('sk-proj-abcdef'), false);
    assert.equal(looksLikeGeminiKey('AIza'), false);
    assert.equal(looksLikeGeminiKey('AIzaSyD'), false);
    assert.equal(looksLikeGeminiKey(null), false);
    assert.equal(looksLikeGeminiKey(42), false);
  });
});
