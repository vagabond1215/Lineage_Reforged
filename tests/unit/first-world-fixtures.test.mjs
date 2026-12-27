import assert from 'node:assert/strict';
import test from 'node:test';
import { resolveWorldContract } from '../helpers/first-world-fixtures.mjs';

const parentURL = new URL('../../apps/rpg-ui/src/game-shell/firstWorldDurableRegistry.ts', import.meta.url).href;
const request = './firstWorldCreationContract.js';
const url = new URL(request, parentURL).href;
const context = { parentURL, importAttributes: {}, conditions: ['node', 'import'] };
const missing = Object.assign(new Error('missing'), { code: 'ERR_MODULE_NOT_FOUND', url });

test('World fixtures prefer normal resolution and retry only the exact contract URL', () => {
  const existing = { url, format: 'module' };
  assert.equal(resolveWorldContract(request, context, () => existing), existing);
  const calls = [];
  const result = resolveWorldContract(request, context, (specifier, options) => {
    assert.equal(options, context);
    calls.push(specifier);
    if (specifier === request) throw missing;
    return { url: specifier };
  });
  assert.deepEqual(calls, [request, new URL('./firstWorldCreationContract.ts', parentURL).href]);
  assert.equal(result.url, calls[1]);
});

test('World fixtures preserve unrelated failures and reject redirected siblings', () => {
  for (const [specifier, options, error] of [
    [request, { parentURL: import.meta.url }, missing],
    [request + '?other', context, missing],
    ['./other.js', context, missing],
    [request, context, { ...missing, url: import.meta.url }],
    [request, context, { ...missing, code: 'ERR_INVALID_MODULE_SPECIFIER' }],
  ]) {
    let calls = 0;
    assert.throws(() => resolveWorldContract(specifier, options, () => {
      calls++;
      throw error;
    }), thrown => thrown === error);
    assert.equal(calls, 1);
  }
  assert.throws(() => resolveWorldContract(request, context, specifier => {
    if (specifier === request) throw missing;
    return { url: import.meta.url };
  }), thrown => thrown === missing);
});
