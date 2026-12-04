import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { repository, verifyPinnedBytes } from './first-world-source-pack.mjs';
import { verifyWorldProgressSource } from './first-world-progress-source-v7.mjs';

const manifestPath = 'docs/design/first-world-work-source-manifest-v8.json';
const format = 'lineage.first-world-work-source.v8';
const progressFingerprint = 'sha256:c80c28b2e5be72d564f833f386ac12fe55410fece0461add444e9ca5a2b18de9';
const historical = new Map([
  ['apps/rpg-ui/src/game-shell/campaignIndexedDbStore.ts', 'campaignIndexedDbStore.v5.ts.source'],
  ['apps/rpg-ui/src/game-shell/cleanEpochAccountStore.ts', 'cleanEpochAccountStore.v7.ts.source'],
  ['apps/rpg-ui/src/game-shell/worldGameplayProgress.ts', 'worldGameplayProgress.v7.ts.source'],
  ['apps/rpg-ui/vite.config.ts', 'vite.config.v7.ts.source'],
]);

// The owner, its direct replay and projection seams, and their shipped mirrors.
export const worldWorkSourcePaths = Object.freeze([
  'apps/rpg-ui/build/first-world-work-source-v8.mjs',
  'apps/rpg-ui/src/game-shell/campaignIndexedDbStore.ts',
  'apps/rpg-ui/src/game-shell/cleanEpochAccountAdapter.ts',
  'apps/rpg-ui/src/game-shell/cleanEpochAccountStore.ts',
  'apps/rpg-ui/src/game-shell/nativeSelectedGameplay.ts',
  'apps/rpg-ui/src/game-shell/nativeSelectedSession.ts',
  'apps/rpg-ui/src/game-shell/saveManager.ts',
  'apps/rpg-ui/src/game-shell/worldFounderContract.ts',
  'apps/rpg-ui/src/game-shell/worldGameplayProgress.ts',
  'apps/rpg-ui/src/game-shell/worldWorkReplay.ts',
  'apps/rpg-ui/vite.config.ts',
  'packages/content/base/civilization/quest_definitions.json',
  'packages/content/base/player/achievements.json',
  'packages/engines/game-engine/src/achievements.js',
  'packages/engines/game-engine/src/achievements.ts',
  'packages/engines/game-engine/src/campaign-rules.js',
  'packages/engines/game-engine/src/campaign-rules.ts',
  'packages/engines/game-engine/src/campaign-session.js',
  'packages/engines/game-engine/src/campaign-session.ts',
  'packages/engines/game-engine/src/gameplay-snapshot-sync.js',
  'packages/engines/game-engine/src/gameplay-snapshot-sync.ts',
  'packages/engines/game-engine/src/native-campaign-rules.ts',
  'packages/engines/game-engine/src/native-clear-quay-record.js',
  'packages/engines/game-engine/src/native-clear-quay-record.ts',
  'packages/engines/game-engine/src/native-clear-quay.ts',
  'packages/engines/game-engine/src/native-soundings-turn-in-record.ts',
  'packages/engines/game-engine/src/native-soundings-turn-in.ts',
  'packages/engines/game-engine/src/native-survey-ledger.ts',
  'packages/engines/game-engine/src/native-survey-material.ts',
  'packages/engines/game-engine/src/native-survey-shift-candidate.ts',
  'packages/engines/game-engine/src/native-survey-source.ts',
  'packages/engines/game-engine/src/normal-defeat.js',
  'packages/engines/game-engine/src/normal-defeat.ts',
  'packages/engines/game-engine/src/player-quest-acceptance.js',
  'packages/engines/game-engine/src/player-quest-acceptance.ts',
  'packages/engines/game-engine/src/player-travel-rules.js',
  'packages/engines/game-engine/src/player-travel-rules.ts',
  'packages/engines/game-engine/src/player-travel.js',
  'packages/engines/game-engine/src/player-travel.ts',
  'packages/engines/game-engine/src/soundings-fingerprint.js',
  'packages/engines/game-engine/src/soundings-fingerprint.ts',
  'packages/shared/time/src/index.js',
  'packages/shared/time/src/index.ts',
]);
const readCurrent = path => readFileSync(resolve(repository, path));

/** V7 and its nested readers select their own exact historical source bytes. */
export const historicalProgressSourceReader = (read = readCurrent) => path => {
  const archive = historical.get(path);
  return read(archive ? `docs/design/first-world-source-history/${archive}` : path);
};

export function verifyWorldWorkSource(read = readCurrent) {
  const parent = verifyWorldProgressSource(historicalProgressSourceReader(read));
  if (parent.sourceFingerprint !== progressFingerprint)
    throw new Error('First World work source does not extend the accepted V7 owner.');
  const manifest = JSON.parse(read(manifestPath).toString('utf8'));
  const { parentFingerprint, pins, sourceFingerprint } = manifest;
  if (manifest.format !== format || parentFingerprint !== parent.sourceFingerprint ||
      !Array.isArray(pins) || pins.length !== worldWorkSourcePaths.length ||
      pins.some((pin, index) => pin?.path !== worldWorkSourcePaths[index] ||
        !/^[a-f0-9]{40}$/.test(pin.gitBlobSha1))) {
    throw new Error('Invalid First World work owner source manifest.');
  }
  for (const pin of pins) verifyPinnedBytes(pin, read(pin.path));
  const lines = pins.map(pin => `${pin.path}\t${pin.gitBlobSha1}\n`).join('');
  const measured = 'sha256:' + createHash('sha256').update(format + '\n' + parentFingerprint + '\n' + lines).digest('hex');
  if (measured !== sourceFingerprint) throw new Error('First World work source fingerprint mismatch.');
  return { sourceFingerprint, count: pins.length, workerSource: parent.workerSource };
}
