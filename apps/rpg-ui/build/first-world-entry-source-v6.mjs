import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { repository, verifyPinnedBytes } from './first-world-source-pack.mjs';
import { verifyWorldFounderSource } from './first-world-founder-source-v5.mjs';

const manifestPath = 'docs/design/first-world-entry-source-manifest-v6.json';
const historical = new Map([
  ['apps/rpg-ui/src/game-shell/cleanEpochAccountStore.ts', 'cleanEpochAccountStore.v5.ts.source'],
  ['apps/rpg-ui/vite.config.ts', 'vite.config.v5.ts.source'],
]);
const requiredPaths = [
  'apps/rpg-ui/build/first-world-entry-source-v6.mjs',
  'apps/rpg-ui/build/first-world-local-source.mjs',
  'apps/rpg-ui/src/game-shell/cleanEpochAccountStore.ts',
  'apps/rpg-ui/src/game-shell/world-source/client.ts',
  'apps/rpg-ui/vite.config.ts',
];
const readCurrent = path => readFileSync(resolve(repository, path));

export const historicalFounderSourceReader = (read = readCurrent) => path => {
  const archive = historical.get(path);
  return read(archive ? `docs/design/first-world-source-history/${archive}` : path);
};

export function verifyWorldEntrySource(read = readCurrent) {
  const parent = verifyWorldFounderSource(historicalFounderSourceReader(read));
  const { format, parentFingerprint, pins, sourceFingerprint } = JSON.parse(read(manifestPath).toString('utf8'));
  if (format !== 'lineage.first-world-entry-source.v6' || parentFingerprint !== parent.sourceFingerprint ||
      !Array.isArray(pins) || pins.length !== requiredPaths.length ||
      pins.some((pin, index) => pin.path !== requiredPaths[index] || !/^[a-f0-9]{40}$/.test(pin.gitBlobSha1)))
    throw new Error('Invalid World entry owner source manifest.');
  for (const pin of pins) verifyPinnedBytes(pin, read(pin.path));
  const lines = pins.map(pin => `${pin.path}\t${pin.gitBlobSha1}\n`).join('');
  const measured = 'sha256:' + createHash('sha256').update(format + '\n' + parentFingerprint + '\n' + lines).digest('hex');
  if (measured !== sourceFingerprint) throw new Error('World entry source fingerprint mismatch.');
  return { sourceFingerprint, count: pins.length, workerSource: parent.workerSource };
}
