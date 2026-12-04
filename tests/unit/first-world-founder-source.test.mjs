import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import test from 'node:test';
import { repository } from '../../apps/rpg-ui/build/first-world-source-pack.mjs';
import { verifyWorldSourceV4 } from '../../apps/rpg-ui/build/first-world-source-v4.mjs';
import { verifyWorldFounderSource } from '../../apps/rpg-ui/build/first-world-founder-source-v5.mjs';
import { historicalFounderSourceReader, verifyWorldEntrySource } from '../../apps/rpg-ui/build/first-world-entry-source-v6.mjs';
import { historicalEntrySourceReader, verifyWorldProgressSource } from '../../apps/rpg-ui/build/first-world-progress-source-v7.mjs';

test('founder owner has exact successor pins and preserves the historical genesis worker', () => {
  const current = verifyWorldFounderSource(historicalFounderSourceReader(historicalEntrySourceReader()));
  const parent = verifyWorldSourceV4();
  assert.equal(current.count, 9);
  assert.deepEqual(current.workerSource, parent.workerSource);
  for (const suffix of ['worldFounderCandidate.ts', 'cleanEpochAccountStore.v5.ts.source', 'cleanEpochAccountStore.ts.source']) {
    assert.throws(() => verifyWorldFounderSource(historicalFounderSourceReader(historicalEntrySourceReader(path => {
      const bytes = readFileSync(resolve(repository, path));
      return path.endsWith(suffix) ? Buffer.concat([bytes, Buffer.from(' ')]) : bytes;
    }))), /does not match its pin/);
  }
});

test('local World entry retains the verified genesis bytes and pins its transport and owner', () => {
  const entry = verifyWorldEntrySource(historicalEntrySourceReader());
  assert.equal(entry.count, 5);
  assert.deepEqual(entry.workerSource, verifyWorldSourceV4().workerSource);
  for (const suffix of ['world-source/client.ts', 'first-world-local-source.mjs', 'cleanEpochAccountStore.v6.ts.source']) {
    assert.throws(() => verifyWorldEntrySource(historicalEntrySourceReader(path => {
      const bytes = readFileSync(resolve(repository, path));
      return path.endsWith(suffix) ? Buffer.concat([bytes, Buffer.from(' ')]) : bytes;
    })), /does not match its pin/);
  }
});

test('the World progress owner verifies the same genesis source and pins command replay', () => {
  const progress = verifyWorldProgressSource();
  assert.equal(progress.count, 5);
  assert.deepEqual(progress.workerSource, verifyWorldSourceV4().workerSource);
  for (const suffix of ['worldGameplayProgress.ts', 'worldFounderContract.ts', 'cleanEpochAccountStore.ts']) {
    assert.throws(() => verifyWorldProgressSource(path => {
      const bytes = readFileSync(resolve(repository, path));
      return path.endsWith(suffix) ? Buffer.concat([bytes, Buffer.from(' ')]) : bytes;
    }), /does not match its pin/);
  }
});

test('W1-A can verify V7 from original logical bytes when a successor changes pinned paths', () => {
  const paths = [
    'apps/rpg-ui/src/game-shell/campaignIndexedDbStore.ts', // V5 is verified through V7.
    'apps/rpg-ui/src/game-shell/cleanEpochAccountStore.ts',
    'apps/rpg-ui/src/game-shell/worldGameplayProgress.ts',
    'apps/rpg-ui/vite.config.ts',
  ];
  const read = path => readFileSync(resolve(repository, path));
  const originals = new Map(paths.map(path => [path, read(path)]));
  const changed = path => Buffer.concat([read(path), Buffer.from(' ')]);
  for (const path of paths) {
    assert.throws(() => verifyWorldProgressSource(candidate => candidate === path ? changed(path) : read(candidate)),
      /does not match its pin/);
  }
  const hypothetical = path => originals.has(path) ? changed(path) : read(path);
  const historical = verifyWorldProgressSource(path => originals.get(path) ?? hypothetical(path));
  assert.equal(historical.sourceFingerprint, 'sha256:c80c28b2e5be72d564f833f386ac12fe55410fece0461add444e9ca5a2b18de9');
  assert.deepEqual(historical.workerSource, verifyWorldSourceV4().workerSource);
});
