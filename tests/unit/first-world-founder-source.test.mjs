import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import test from 'node:test';
import { repository } from '../../apps/rpg-ui/build/first-world-source-pack.mjs';
import { verifyWorldSourceV4 } from '../../apps/rpg-ui/build/first-world-source-v4.mjs';
import { verifyWorldFounderSource } from '../../apps/rpg-ui/build/first-world-founder-source-v5.mjs';
import { historicalFounderSourceReader, verifyWorldEntrySource } from '../../apps/rpg-ui/build/first-world-entry-source-v6.mjs';
import { historicalEntrySourceReader, verifyWorldProgressSource } from '../../apps/rpg-ui/build/first-world-progress-source-v7.mjs';
import { historicalProgressSourceReader, verifyWorldWorkSource as verifyV8, worldWorkSourcePaths } from '../../apps/rpg-ui/build/first-world-work-source-v8.mjs';

import { historicalWorkSourceReader, hostedSourcePaths, verifyHostedSource as verifyV9 } from '../../apps/rpg-ui/build/first-world-hosted-source-v9.mjs';

import { historicalHostedSourceReader, launchSourcePaths, verifyLaunchSource } from '../../apps/rpg-ui/build/first-world-launch-source-v10.mjs';

const verifyHostedSource = reader => verifyV9(historicalHostedSourceReader(reader));
const verifyWorldWorkSource = reader => verifyV8(historicalWorkSourceReader(reader));
const read = path => readFileSync(resolve(repository, path));
const readV7 = historicalProgressSourceReader;
const readV6 = reader => historicalEntrySourceReader(readV7(reader));
const readV5 = reader => historicalFounderSourceReader(readV6(reader));
const changed = bytes => Buffer.concat([bytes, Buffer.from(' ')]);
const replace = (path, transform) => candidate => candidate === path ? transform(read(candidate)) : read(candidate);

test('founder owner has exact successor pins and preserves the historical genesis worker', () => {
  const current = verifyWorldFounderSource(readV5());
  const parent = verifyWorldSourceV4(readV5());
  assert.equal(current.count, 9);
  assert.deepEqual(current.workerSource, parent.workerSource);
  for (const suffix of ['worldFounderCandidate.ts', 'cleanEpochAccountStore.v5.ts.source', 'cleanEpochAccountStore.ts.source']) {
    assert.throws(() => verifyWorldFounderSource(readV5(path =>
      path.endsWith(suffix) ? changed(read(path)) : read(path))), /does not match its pin/);
  }
});

test('local World entry retains the verified genesis bytes and pins its transport and owner', () => {
  const entry = verifyWorldEntrySource(readV6());
  assert.equal(entry.count, 5);
  assert.deepEqual(entry.workerSource, verifyWorldSourceV4(readV5()).workerSource);
  for (const suffix of ['world-source/client.ts', 'first-world-local-source.mjs', 'cleanEpochAccountStore.v6.ts.source']) {
    assert.throws(() => verifyWorldEntrySource(readV6(path =>
      path.endsWith(suffix) ? changed(read(path)) : read(path))), /does not match its pin/);
  }
});

test('the World progress owner verifies the same genesis source and pins command replay', () => {
  const predecessor = readV7();
  const progress = verifyWorldProgressSource(predecessor);
  assert.equal(progress.count, 5);
  assert.deepEqual(progress.workerSource, verifyWorldSourceV4(readV5()).workerSource);
  for (const suffix of ['worldGameplayProgress.ts', 'worldFounderContract.ts', 'cleanEpochAccountStore.ts']) {
    assert.throws(() => verifyWorldProgressSource(path =>
      path.endsWith(suffix) ? changed(predecessor(path)) : predecessor(path)), /does not match its pin/);
  }
});

test('V8 preserves the known V1 through V7 fingerprints and every genesis worker byte', () => {
  const v4 = verifyWorldSourceV4(readV5());
  const v5 = verifyWorldFounderSource(readV5());
  const v6 = verifyWorldEntrySource(readV6());
  const v7 = verifyWorldProgressSource(readV7());
  const work = verifyWorldWorkSource();
  assert.deepEqual([
    v4.workerSource.historicalFingerprint, v4.workerSource.runtimeFingerprint, v4.owner.runtimeFingerprint,
    v4.sourceFingerprint, v5.sourceFingerprint, v6.sourceFingerprint, v7.sourceFingerprint,
  ], [
    'sha256:9482870a7784f877bb8c789f65f29dea8fd62a18392381dc1ffd7a3f7e2659eb',
    'sha256:63ba33dc9873ce49e2a2d98ba9744e9e0c45a2ac88ef244212968bb371752437',
    'sha256:90d19ed5fa6f9c06bc093d6f775b65a5b69ad12b66a40362bd42a3bf948cfe33',
    'sha256:bc1620c7b63ca410aa38f3962ca958b3130289922ee52f9208221abd1b1e0370',
    'sha256:ad47a4ecdbe2bf4acaac5dafef45d16105b310f68b0fa1e004a1f6b15223a777',
    'sha256:edfcb51a8b30a30d9116e6664006f1a1c4d41a1012e285b7bde2d2897ff16cb1',
    'sha256:c80c28b2e5be72d564f833f386ac12fe55410fece0461add444e9ca5a2b18de9',
  ]);
  assert.equal(work.count, worldWorkSourcePaths.length);
  assert.notEqual(work.sourceFingerprint, v7.sourceFingerprint);
  assert.deepEqual(work.workerSource, v7.workerSource);
  assert.deepEqual(work.workerSource, v4.workerSource);
});

test('V8 rejects each changed source pin and each changed or misrouted predecessor archive', () => {
  const archives = [
    'campaignIndexedDbStore.v5.ts.source',
    'cleanEpochAccountStore.v7.ts.source',
    'worldGameplayProgress.v7.ts.source',
    'vite.config.v7.ts.source',
  ].map(path => `docs/design/first-world-source-history/${path}`);
  const retained = worldWorkSourcePaths.map(path => {
    if (path.endsWith('/cleanEpochAccountStore.ts')) return 'docs/design/first-world-source-history/cleanEpochAccountStore.v8.ts.source';
    if (path.endsWith('/vite.config.ts')) return 'docs/design/first-world-source-history/vite.config.v8.ts.source';
    return path;
  });
  for (const path of [...retained, ...archives]) {
    assert.throws(() => verifyWorldWorkSource(replace(path, changed)), /does not match its pin/, path);
  }
  assert.throws(() => verifyWorldWorkSource(replace(archives[1], () =>
    read('docs/design/first-world-source-history/cleanEpochAccountStore.v6.ts.source'))), /does not match its pin/);
  assert.throws(() => verifyWorldWorkSource(replace(archives[2], () => {
    throw new Error('missing retained World progress file');
  })), /missing retained World progress file/);
});

test('V8 rejects ambiguous pin order, coverage, parent and source fingerprint', () => {
  const manifestPath = 'docs/design/first-world-work-source-manifest-v8.json';
  const tamper = mutate => replace(manifestPath, bytes => {
    const manifest = JSON.parse(bytes.toString('utf8'));
    mutate(manifest);
    return Buffer.from(JSON.stringify(manifest));
  });
  const mutations = [
    manifest => { manifest.parentFingerprint = 'sha256:' + '0'.repeat(64); },
    manifest => { manifest.pins.reverse(); },
    manifest => { manifest.pins.pop(); },
    manifest => { manifest.pins.push(manifest.pins[0]); },
  ];
  for (const mutate of mutations) {
    assert.throws(() => verifyWorldWorkSource(tamper(mutate)), /Invalid First World work owner source manifest/);
  }
  assert.throws(() => verifyWorldWorkSource(tamper(manifest => {
    manifest.sourceFingerprint = 'sha256:' + '0'.repeat(64);
  })), /First World work source fingerprint mismatch/);
});

test('V8 refuses a self-consistent replacement for the accepted V7 predecessor', () => {
  const manifestPath = 'docs/design/first-world-progress-source-manifest-v7.json';
  const archivePath = 'docs/design/first-world-source-history/worldGameplayProgress.v7.ts.source';
  const archive = changed(read(archivePath));
  const manifest = JSON.parse(read(manifestPath).toString('utf8'));
  manifest.pins.find(pin => pin.path.endsWith('/worldGameplayProgress.ts')).gitBlobSha1 =
    createHash('sha1').update(`blob ${archive.length}\0`).update(archive).digest('hex');
  const lines = manifest.pins.map(pin => `${pin.path}\t${pin.gitBlobSha1}\n`).join('');
  manifest.sourceFingerprint = 'sha256:' + createHash('sha256')
    .update(manifest.format + '\n' + manifest.parentFingerprint + '\n' + lines).digest('hex');
  const modified = path => path === manifestPath ? Buffer.from(JSON.stringify(manifest))
    : path === archivePath ? archive : read(path);
  assert.equal(verifyWorldProgressSource(readV7(modified)).sourceFingerprint, manifest.sourceFingerprint);
  assert.throws(() => verifyWorldWorkSource(modified), /does not extend the accepted V7 owner/);
});

test('hosted successor preserves V8 and rejects drift in every V9 admission pin', () => {
  const parent = verifyWorldWorkSource();
  assert.equal(parent.sourceFingerprint, 'sha256:413d9771fbbfbe92ef2cdb917200bd0e35c923700c1583e4ef96d44e1f7db135');
  const current = verifyHostedSource();
  assert.equal(current.count, 7);
  assert.deepEqual(current.workerSource, parent.workerSource);
  for (const path of hostedSourcePaths) {
    const target = historicalHostedSourceReader(p => p)(path);
    assert.throws(() => verifyHostedSource(replace(target, changed)), /does not match its pin/, path);
  }
  const file = 'docs/design/first-world-hosted-source-manifest-v9.json';
  for (const mutate of [m => m.pins.reverse(), m => m.pins.pop(), m => m.pins.push(m.pins[0]),
    m => { m.parentFingerprint = ''; }, m => { m.sourceFingerprint = ''; }]) {
    const manifest = JSON.parse(read(file));
    mutate(manifest);
    assert.throws(() => verifyHostedSource(replace(file, () => Buffer.from(JSON.stringify(manifest)))),
      /Invalid First World hosted|fingerprint mismatch/);
  }
});

test('launch successor preserves V9 and rejects live artwork and entry drift', () => {
  const parent = verifyHostedSource();
  assert.equal(parent.sourceFingerprint, 'sha256:bfac7f16f990b0546222f3a7e672aaab829cec348d60eac98ac76178fc34358b');
  const current = verifyLaunchSource();
  assert.equal(current.count, 5);
  assert.deepEqual(current.workerSource, parent.workerSource);
  for (const path of launchSourcePaths) {
    assert.throws(() => verifyLaunchSource(replace(path, changed)), /does not match its pin/, path);
  }
  const file = 'docs/design/first-world-launch-source-manifest-v10.json';
  for (const mutate of [m => m.pins.reverse(), m => m.pins.pop(), m => m.pins.push(m.pins[0]),
    m => { m.parentFingerprint = ''; }, m => { m.sourceFingerprint = ''; }]) {
    const manifest = JSON.parse(read(file));
    mutate(manifest);
    assert.throws(() => verifyLaunchSource(replace(file, () => Buffer.from(JSON.stringify(manifest)))),
      /Invalid First World launch|fingerprint mismatch/);
  }
});
