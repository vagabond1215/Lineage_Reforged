import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import test from 'node:test';
import { repository } from '../../apps/rpg-ui/build/first-world-source-pack.mjs';
import { verifyWorldSourceV4 } from '../../apps/rpg-ui/build/first-world-source-v4.mjs';
import { verifyWorldFounderSource } from '../../apps/rpg-ui/build/first-world-founder-source-v5.mjs';
import { historicalFounderSourceReader, verifyWorldEntrySource } from '../../apps/rpg-ui/build/first-world-entry-source-v6.mjs';

test('founder owner has exact successor pins and preserves the historical genesis worker', () => {
  const current = verifyWorldFounderSource(historicalFounderSourceReader());
  const parent = verifyWorldSourceV4();
  assert.equal(current.count, 9);
  assert.deepEqual(current.workerSource, parent.workerSource);
  for (const suffix of ['worldFounderCandidate.ts', 'cleanEpochAccountStore.v5.ts.source', 'cleanEpochAccountStore.ts.source']) {
    assert.throws(() => verifyWorldFounderSource(historicalFounderSourceReader(path => {
      const bytes = readFileSync(resolve(repository, path));
      return path.endsWith(suffix) ? Buffer.concat([bytes, Buffer.from(' ')]) : bytes;
    })), /does not match its pin/);
  }
});

test('local World entry retains the verified genesis bytes and pins its transport and owner', () => {
  const entry = verifyWorldEntrySource();
  assert.equal(entry.count, 5);
  assert.deepEqual(entry.workerSource, verifyWorldSourceV4().workerSource);
  for (const suffix of ['world-source/client.ts', 'first-world-local-source.mjs', 'cleanEpochAccountStore.ts']) {
    assert.throws(() => verifyWorldEntrySource(path => {
      const bytes = readFileSync(resolve(repository, path));
      return path.endsWith(suffix) ? Buffer.concat([bytes, Buffer.from(' ')]) : bytes;
    }), /does not match its pin/);
  }
});
