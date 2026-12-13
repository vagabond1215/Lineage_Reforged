import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { repository, verifyPinnedBytes } from './first-world-source-pack.mjs';
import { verifyHostedSource } from './first-world-hosted-source-v9.mjs';

const manifestPath = 'docs/design/first-world-launch-source-manifest-v10.json';
const format = 'lineage.first-world-launch-source.v10';
const hostedFingerprint = 'sha256:bfac7f16f990b0546222f3a7e672aaab829cec348d60eac98ac76178fc34358b';
const historical = new Map([
  ['apps/rpg-ui/src/main.tsx', 'main.v9.tsx.source'],
  ['apps/rpg-ui/vite.config.ts', 'vite.config.v9.ts.source'],
]);

export const launchSourcePaths = Object.freeze([
  'apps/rpg-ui/build/first-world-launch-source-v10.mjs',
  'apps/rpg-ui/src/game-shell/characterCreatorAssetUrl.ts',
  'apps/rpg-ui/src/game-shell/components/SelectedWorldCreator.tsx',
  'apps/rpg-ui/src/main.tsx',
  'apps/rpg-ui/vite.config.ts',
]);
const readCurrent = path => readFileSync(resolve(repository, path));

/** V9 and its nested readers select their own exact historical source bytes. */
export const historicalHostedSourceReader = (read = readCurrent) => path => {
  const archive = historical.get(path);
  return read(archive ? `docs/design/first-world-source-history/${archive}` : path);
};

export function verifyLaunchSource(read = readCurrent) {
  const parent = verifyHostedSource(historicalHostedSourceReader(read));
  if (parent.sourceFingerprint !== hostedFingerprint)
    throw new Error('First World launch source does not extend the accepted V9 owner.');
  const manifest = JSON.parse(read(manifestPath).toString('utf8'));
  const { parentFingerprint, pins, sourceFingerprint } = manifest;
  if (manifest.format !== format || parentFingerprint !== parent.sourceFingerprint ||
      !Array.isArray(pins) || pins.length !== launchSourcePaths.length ||
      pins.some((pin, index) => pin?.path !== launchSourcePaths[index] ||
        !/^[a-f0-9]{40}$/.test(pin.gitBlobSha1))) {
    throw new Error('Invalid First World launch owner source manifest.');
  }
  for (const pin of pins) verifyPinnedBytes(pin, read(pin.path));
  const lines = pins.map(pin => `${pin.path}\t${pin.gitBlobSha1}\n`).join('');
  const measured = 'sha256:' + createHash('sha256').update(format + '\n' + parentFingerprint + '\n' + lines).digest('hex');
  if (measured !== sourceFingerprint) throw new Error('First World launch source fingerprint mismatch.');
  return { sourceFingerprint, count: pins.length, workerSource: parent.workerSource };
}
