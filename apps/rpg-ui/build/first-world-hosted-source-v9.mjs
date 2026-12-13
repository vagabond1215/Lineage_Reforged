import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { repository, verifyPinnedBytes } from './first-world-source-pack.mjs';
import { verifyWorldWorkSource } from './first-world-work-source-v8.mjs';

const manifestPath = 'docs/design/first-world-hosted-source-manifest-v9.json';
const format = 'lineage.first-world-hosted-source.v9';
const workFingerprint = 'sha256:413d9771fbbfbe92ef2cdb917200bd0e35c923700c1583e4ef96d44e1f7db135';
const historical = new Map([
  ['apps/rpg-ui/src/game-shell/cleanEpochAccountStore.ts', 'cleanEpochAccountStore.v8.ts.source'],
  ['apps/rpg-ui/vite.config.ts', 'vite.config.v8.ts.source'],
]);

// Unchanged dependencies remain verified by the parent. Pin the live admission chain separately.
export const hostedSourcePaths = Object.freeze([
  'apps/rpg-ui/build/first-world-hosted-source-v9.mjs',
  'apps/rpg-ui/src/App.tsx',
  'apps/rpg-ui/src/EpochApp.tsx',
  'apps/rpg-ui/src/game-shell/accountPresentationGate.ts',
  'apps/rpg-ui/src/game-shell/cleanEpochAccountStore.ts',
  'apps/rpg-ui/src/main.tsx',
  'apps/rpg-ui/vite.config.ts',
]);
const readCurrent = path => readFileSync(resolve(repository, path));

/** V8 and its nested readers select their own exact historical source bytes. */
export const historicalWorkSourceReader = (read = readCurrent) => path => {
  const archive = historical.get(path);
  return read(archive ? `docs/design/first-world-source-history/${archive}` : path);
};

export function verifyHostedSource(read = readCurrent) {
  const parent = verifyWorldWorkSource(historicalWorkSourceReader(read));
  if (parent.sourceFingerprint !== workFingerprint)
    throw new Error('First World hosted source does not extend the accepted V8 owner.');
  const manifest = JSON.parse(read(manifestPath).toString('utf8'));
  const { parentFingerprint, pins, sourceFingerprint } = manifest;
  if (manifest.format !== format || parentFingerprint !== parent.sourceFingerprint ||
      !Array.isArray(pins) || pins.length !== hostedSourcePaths.length ||
      pins.some((pin, index) => pin?.path !== hostedSourcePaths[index] ||
        !/^[a-f0-9]{40}$/.test(pin.gitBlobSha1))) {
    throw new Error('Invalid First World hosted owner source manifest.');
  }
  for (const pin of pins) verifyPinnedBytes(pin, read(pin.path));
  const lines = pins.map(pin => `${pin.path}\t${pin.gitBlobSha1}\n`).join('');
  const measured = 'sha256:' + createHash('sha256').update(format + '\n' + parentFingerprint + '\n' + lines).digest('hex');
  if (measured !== sourceFingerprint) throw new Error('First World hosted source fingerprint mismatch.');
  return { sourceFingerprint, count: pins.length, workerSource: parent.workerSource };
}
