// Grok Replica - tests for the single source of truth for the model.
// Run: npm test (node --test tests/*.test.js)
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { MODEL_ID, MODEL_LABEL, MODELS } from '../src/model.js';
import { MODELS as geminiModels, modelLabel, isValidModel } from '../src/gemini.js';
import { DEFAULT_MODEL, MODELS as storeModels } from '../src/store.js';

describe('model source of truth', () => {
  it('names one live model everywhere from the same value', () => {
    assert.equal(MODEL_ID, 'gemini-3.8-flash');
    assert.equal(MODEL_LABEL, 'Gemini 3.8 Flash');
    assert.equal(DEFAULT_MODEL, MODEL_ID);
    assert.deepEqual(storeModels, [MODEL_ID]);
    assert.deepEqual(geminiModels, MODELS);
    assert.equal(modelLabel(MODEL_ID), MODEL_LABEL);
    assert.equal(isValidModel(MODEL_ID), true);
  });
});
