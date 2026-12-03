import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { repository, verifyPinnedBytes } from './first-world-source-pack.mjs';
import { verifyWorldSourceV4 } from './first-world-source-v4.mjs';

const manifestPath = 'docs/design/first-world-founder-source-manifest-v5.json';
const requiredPaths = [
  'apps/rpg-ui/build/first-world-founder-source-v5.mjs',
  'apps/rpg-ui/build/first-world-source-v4.mjs',
  'apps/rpg-ui/src/game-shell/campaignIndexedDbStore.ts',
  'apps/rpg-ui/src/game-shell/cleanEpochAccountAdapter.ts',
  'apps/rpg-ui/src/game-shell/cleanEpochAccountStore.ts',
  'apps/rpg-ui/src/game-shell/nativeNewGameSnapshot.ts',
  'apps/rpg-ui/src/game-shell/worldFounderCandidate.ts',
  'apps/rpg-ui/src/game-shell/worldFounderContract.ts',
  'apps/rpg-ui/vite.config.ts',
];

/** The new publication owner retains the unchanged historical genesis worker and seed. */
export function verifyWorldFounderSource(read = path => readFileSync(resolve(repository, path))) {
  const parent = verifyWorldSourceV4(read);
  const { format, parentFingerprint, pins, sourceFingerprint } = JSON.parse(read(manifestPath).toString('utf8'));
  if (format !== 'lineage.first-world-founder-source.v5' || parentFingerprint !== parent.sourceFingerprint ||
      !Array.isArray(pins) || pins.length !== requiredPaths.length ||
      pins.some((pin, index) => pin.path !== requiredPaths[index] || !/^[a-f0-9]{40}$/.test(pin.gitBlobSha1)))
    throw new Error('Invalid World founder owner source manifest.');
  for (const pin of pins) verifyPinnedBytes(pin, read(pin.path));
  const lines = pins.map(pin => `${pin.path}\t${pin.gitBlobSha1}\n`).join('');
  const measured = 'sha256:' + createHash('sha256').update(format + '\n' + parentFingerprint + '\n' + lines).digest('hex');
  if (measured !== sourceFingerprint) throw new Error('World founder owner source fingerprint mismatch.');
  return { sourceFingerprint, count: pins.length, workerSource: parent.workerSource };
}
