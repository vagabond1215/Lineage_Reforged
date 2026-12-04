// Browser-only disposable IndexedDB probes. No gameplay caller imports this module.
import { clearQuayOccurrenceId } from '../../../packages/engines/game-engine/src/native-clear-quay-record.js';
import { CleanEpochAccountAdapter } from '../src/game-shell/cleanEpochAccountAdapter.js';
import { CLEAN_EPOCH_DATABASE_NAME, openCleanEpochAccountStore } from '../src/game-shell/cleanEpochAccountStore.js';
import { CampaignIndexedDbStore, openCampaignIndexedDbDatabase } from '../src/game-shell/campaignIndexedDbStore.js';
import { buildNativeGearArtifactPublication } from '../src/game-shell/saveManager.js';
import { stageWorldWork } from '../src/game-shell/worldWorkReplay.js';

const QUEST = 'quest.ashen_reef_survey';
const PREFLIGHT = 'Epoch archive failed complete integrity or graph preflight.';
const WORLD = 'worldPlayableHeadsV9';
const RECOVERIES = 'descendantPublicationRecoveries';
const ALL_CONSUMERS = ['account_achievements', 'active_history', 'last_played', 'legacy_rewards'];

function check(condition, label) {
  if (!condition) throw new Error(label);
}

function equal(left, right, label) {
  check(JSON.stringify(left) === JSON.stringify(right), label);
}

function id() {
  return `world.save.${crypto.randomUUID()}`;
}

function describe(error) {
  return `${error.code ?? error.name}: ${error.message}${error.cause ? ` (${error.cause.message})` : ''}`;
}

async function observe(action) {
  try { return { value: await action() }; }
  catch (error) { return { error: describe(error), code: error.code }; }
}

async function refuse(action, label, code) {
  const outcome = await observe(action);
  check(outcome.error && (code === undefined || outcome.code === code),
    `${label}: expected refusal${code ? ` ${code}` : ''}, got ${outcome.error ?? 'success'}`);
  return outcome;
}

function binding(receipt) {
  return { accountId: receipt.accountId, accountGeneration: receipt.accountLifecycleGeneration,
    worldInstanceId: receipt.worldInstanceId, characterId: receipt.characterId,
    campaignId: receipt.campaignId, continuityId: receipt.continuityId, slotId: receipt.slotId,
    slotGenerationId: receipt.slotGenerationId };
}

async function authorization(store, accountId, password) {
  const adapter = new CleanEpochAccountAdapter(store);
  const auth = await adapter.signIn({ accountId, password, stayLoggedIn: false });
  check(auth.status === 'ready', `disposable authentication failed: ${auth.code ?? 'unknown'}`);
  return { adapter, session: auth.value.session };
}

async function connect(store, accountId, password) {
  const authority = await authorization(store, accountId, password);
  const { world } = await store.reopenChronicleWorld(authority);
  const scope = { worldInstanceId: world.worldInstanceId, expectedAccountGeneration: world.accountLifecycleGeneration,
    expectedWorldRevision: 0, sourceFingerprint: world.binding.sourceFingerprint,
    projectionFingerprint: world.projectionFingerprint };
  let read = await store.readWorldFounder(authority, scope);
  check(read.status === 'ready', 'disposable founder unavailable');
  return {
    authority,
    scope,
    get read() { return read; },
    request(action, publicationId = id()) {
      return { publicationId, worldRevision: read.worldRevision, characterId: read.receipt.characterId,
        artifactId: read.receipt.artifactId, sourcePublicationId: read.receipt.publicationId,
        accountRevision: read.accountRevision, action };
    },
    work(kind, publicationId = id()) {
      return this.request({ kind: 'clear_quay', command: { kind, occurrenceId: clearQuayOccurrenceId(binding(read.receipt)),
        termsVersion: 1, publicationId } }, publicationId);
    },
    save(request, selectedScope = scope) { return store.saveWorldProgress(authority, selectedScope, request); },
    preview(request) { return store.previewWorldProgress(authority, scope, request); },
    async refresh() { read = await store.readWorldFounder(authority, scope); return read; },
    async choose(request) {
      const old = read;
      read = await store.saveWorldProgress(authority, scope, request);
      check(read.status === 'ready' && read.worldRevision === old.worldRevision + 1 &&
        read.receipt.publicationId === request.publicationId, 'owner did not return the accepted World head');
      equal(binding(read.receipt), binding(old.receipt), 'publication moved founder or slot generation');
      return read;
    },
  };
}

async function graph(store) {
  return JSON.parse(await store.exportArchive());
}

function family(archive, name) {
  const match = archive.families.find(row => row.name === name);
  check(match, `missing archive family ${name}`);
  return match;
}

function rows(archive, name) {
  return family(archive, name).rows;
}

function recovery(archive, publicationId) {
  return rows(archive, RECOVERIES).find(row => row.publicationId === publicationId);
}

function wallet(read) {
  const { gold, silver, copper } = read.loaded.snapshot.playerState.currency;
  return [gold, silver, copper];
}

function achievementFence(read, account) {
  check(!read.loaded.snapshot.playerState.achievements.unlocked.some(row => row.achievementId === 'achievement.character.sworn_task'),
    'first Clear Quay Save incorrectly earned Sworn Task');
  check(!account.profile.achievements?.unlocked?.some(row => row.achievementId === 'achievement.account.contract_roll'),
    'first Clear Quay Save incorrectly earned Contract Roll');
  check((account.profile.achievements?.highWaterMetrics?.['account.quests.completed_total'] ?? 0) === 0,
    'first Clear Quay Save increased account quest count');
}

function patchWrites(intercept) {
  const originals = { add: IDBObjectStore.prototype.add, put: IDBObjectStore.prototype.put };
  for (const [method, original] of Object.entries(originals)) {
    IDBObjectStore.prototype[method] = function (value, ...args) {
      intercept(this, value);
      return original.call(this, value, ...args);
    };
  }
  return () => Object.assign(IDBObjectStore.prototype, originals);
}

async function strictRequestProbes(caller, store) {
  const before = await graph(store);
  const genuine = caller.work('accept');
  const mutations = [
    row => { row.extra = 1; },
    row => { row.extra = undefined; },
    row => { row[Symbol('extra')] = true; },
    row => { Object.defineProperty(row, 'extra', { value: true }); },
    row => { delete row.characterId; },
    row => { row.worldRevision = String(row.worldRevision); },
    row => { row.accountRevision = NaN; },
    row => { row.action.extra = 1; },
    row => { row.action.command.extra = undefined; },
    row => { delete row.action.command.occurrenceId; },
    row => { row.action.command.occurrenceId = 'foreign'; },
    row => { row.action.command.publicationId = id(); },
    row => { row.action.command.termsVersion = '1'; },
    row => { row.action.command.termsVersion = 2; },
    row => { row.action.command.termsVersion = null; },
    row => { row.action.command.kind = 'pay_directly'; },
    row => { Object.defineProperty(row.action.command, 'kind', { value: 'accept', enumerable: false }); },
  ];
  for (const mutate of mutations) {
    const input = structuredClone(genuine);
    mutate(input);
    await refuse(() => caller.preview(input), 'strict preview request');
    await refuse(() => caller.save(input), 'strict Save request');
  }
  let getterReads = 0;
  const getter = structuredClone(genuine);
  Object.defineProperty(getter.action.command, 'kind', { enumerable: true, get() { getterReads++; return 'accept'; } });
  await refuse(() => caller.preview(getter), 'getter in preview');
  await refuse(() => caller.save(getter), 'getter in Save');
  check(getterReads === 0, 'strict command validation invoked a getter before rejecting it');
  await refuse(() => caller.save(genuine, { ...caller.scope, worldInstanceId: 'world.instance.foreign' }), 'foreign World');
  await refuse(() => caller.save(genuine, { ...caller.scope,
    expectedAccountGeneration: caller.scope.expectedAccountGeneration + 1 }), 'foreign lifecycle');
  equal((await graph(store)).families, before.families, 'malformed requests changed archive rows');
}

async function rollbackProbes(caller, store, request) {
  const before = await graph(store);
  const families = ['artifacts', 'controls', 'slots', RECOVERIES, 'accounts', WORLD];
  for (const name of families) {
    let interrupted = false;
    const restore = patchWrites(target => {
      if (!interrupted && target.name === name) {
        interrupted = true;
        target.transaction.abort();
        throw new DOMException('Injected B2 transaction abort', 'AbortError');
      }
    });
    try { await refuse(() => caller.save(request), `rollback at ${name}`); }
    finally { restore(); }
    check(interrupted, `rollback hook never reached ${name}`);
    equal((await graph(store)).families, before.families, `rollback at ${name} changed durable state`);
  }
  for (const name of families) {
    let interrupted = false;
    const originals = [IDBObjectStore.prototype.add, IDBObjectStore.prototype.put];
    for (const [i, method] of ['add', 'put'].entries()) {
      IDBObjectStore.prototype[method] = function (...args) {
        const pending = originals[i].apply(this, args);
        if (this.name === name) pending.addEventListener('success', () => {
          if (interrupted) return;
          interrupted = true;
          this.transaction.abort();
        }, { once: true });
        return pending;
      };
    }
    try { await refuse(() => caller.save(request), `rollback after ${name}`); }
    finally { [IDBObjectStore.prototype.add, IDBObjectStore.prototype.put] = originals; }
    check(interrupted, `post-write rollback hook never reached ${name}`);
    equal((await graph(store)).families, before.families, `rollback after ${name} changed durable state`);
  }
  return families;
}

async function loseAcknowledgement(caller, store, request) {
  let commitReached = false;
  let readbacksLost = 0;
  const restoreWrites = patchWrites((target, value) => {
    if (target.name === WORLD && value?.progress?.publicationId === request.publicationId)
      target.transaction.addEventListener('complete', () => { commitReached = true; }, { once: true });
  });
  const readFounder = store.readWorldFounder;
  store.readWorldFounder = function (...args) {
    if (commitReached) {
      readbacksLost++;
      return Promise.reject(new Error('Injected acknowledgement loss after committed World Save'));
    }
    return readFounder.apply(this, args);
  };
  const readCampaign = CampaignIndexedDbStore.prototype.read;
  CampaignIndexedDbStore.prototype.read = function (...args) {
    if (commitReached) {
      readbacksLost++;
      return Promise.reject(new Error('Injected campaign readback loss after committed World Save'));
    }
    return readCampaign.apply(this, args);
  };
  try { await refuse(() => caller.save(request), 'post-commit acknowledgement loss'); }
  finally {
    CampaignIndexedDbStore.prototype.read = readCampaign;
    store.readWorldFounder = readFounder;
    restoreWrites();
  }
  check(commitReached && readbacksLost > 0, 'payment did not commit before acknowledgement loss');
  const verified = await caller.refresh();
  check(verified.receipt.publicationId === request.publicationId, 'post-commit payment unavailable');
  return verified;
}

async function concurrentAcceptance(caller, store, accountId, password) {
  const other = await openCleanEpochAccountStore();
  try {
    const second = await connect(other, accountId, password);
    const requests = [caller.work('accept'), second.work('accept')];
    const outcomes = await Promise.all([observe(() => caller.save(requests[0])), observe(() => second.save(requests[1]))]);
    check(outcomes.filter(result => result.value).length === 1, 'concurrent acceptance did not produce exactly one commit');
    await caller.refresh();
    check(caller.read.worldRevision === 2, 'concurrent acceptance advanced more than one World revision');
    const winner = requests.find(item => item.publicationId === caller.read.receipt.publicationId);
    check(winner, 'concurrent acceptance lost its winner');
    const result = await second.save(winner);
    check(result.receipt.artifactId === caller.read.receipt.artifactId, 'exact concurrent retry changed the artifact');
    check(rows(await graph(store), RECOVERIES).length === 1, 'concurrent acceptance duplicated the recovery');
    return winner;
  } finally { other.close(); }
}

async function soundings(caller, shouldSuspend) {
  const before = caller.read.loaded.snapshot.nativeClearQuay;
  await caller.choose(caller.request({ kind: 'quest', id: QUEST }));
  if (shouldSuspend) await refuse(() => caller.preview(caller.work('complete')), 'Soundings suspension');
  await caller.choose(caller.request({ kind: 'travel', id: 'location.ashen_reef' }));
  await refuse(() => caller.preview(caller.work('complete')), 'work refused offshore');
  for (let i = 0; i < 4; i++) await caller.choose(caller.request({ kind: 'survey' }));
  await caller.choose(caller.request({ kind: 'travel', id: 'settlement.starfall_port' }));
  await caller.choose(caller.request({ kind: 'turn_in' }));
  equal(caller.read.loaded.snapshot.nativeClearQuay, before, 'Soundings changed Clear Quay occurrence');
  const receipt = caller.read.loaded.snapshot.nativeSoundingsTurnIn;
  check(receipt?.paymentGold === 5, 'retained Soundings five-gold receipt missing');
  return receipt;
}

function openRaw(name) {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(name);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function inspectRawRows(db) {
  const names = [...db.objectStoreNames];
  const tx = db.transaction(names, 'readonly');
  return Object.fromEntries(await Promise.all(names.map(name => new Promise((resolve, reject) => {
    const request = tx.objectStore(name).getAll();
    request.onsuccess = () => resolve([name, request.result]);
    request.onerror = () => reject(request.error);
  }))));
}

function putRawRow(db, name, row) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(name, 'readwrite');
    tx.oncomplete = resolve;
    tx.onabort = () => reject(tx.error);
    tx.objectStore(name).put(row);
  });
}

export async function checkCorruptHistoryRefusal(accountId, password) {
  const store = await openCleanEpochAccountStore();
  const raw = await openRaw(CLEAN_EPOCH_DATABASE_NAME);
  try {
    const caller = await connect(store, accountId, password);
    const accept = caller.work('accept');
    await caller.choose(accept);
    const paid = await caller.choose(caller.work('complete'));
    const baseline = await graph(store);
    const historical = recovery(baseline, accept.publicationId);
    const [account] = rows(baseline, 'accounts');
    const badAccount = structuredClone(account);
    const receipt = badAccount.profile.campaignPublicationReceipts.find(item => item.publicationId === accept.publicationId);
    check(receipt, 'no earlier phase consumer receipt to check');
    receipt.appliedAt = '2001-01-01T00:00:00.000Z';
    const lifecycle = { accountId, expectedRevision: paid.accountRevision,
      expectedGeneration: paid.receipt.accountLifecycleGeneration, currentPassword: password };
    const next = caller.request({ kind: 'quest', id: QUEST });
    const cases = [[RECOVERIES, historical, { ...historical, worldWorkWitness: `${historical.worldWorkWitness} ` }],
      ['accounts', account, badAccount]];
    for (const [name, original, damaged] of cases) {
      await putRawRow(raw, name, damaged);
      try {
        const corrupt = await inspectRawRows(raw);
        await refuse(() => store.exportArchive(), `${name}: export of corrupt work graph`, 'invalid_record');
        await refuse(() => caller.preview(next), `${name}: preview of corrupt work graph`);
        await refuse(() => caller.save(next), `${name}: Save of corrupt work graph`);
        await refuse(() => store.transitionAccount('reset', lifecycle), `${name}: reset of corrupt work graph`);
        await refuse(() => store.transitionAccount('delete', { ...lifecycle, requestId: crypto.randomUUID() }),
          `${name}: deletion of corrupt work graph`);
        equal(await inspectRawRows(raw), corrupt, `${name}: rejected operation wrote partial rows`);
      } finally { await putRawRow(raw, name, original); }
    }
    equal((await graph(store)).families, baseline.families, 'restored original evidence did not reopen exactly');
    return cases.map(([name]) => name);
  } finally { raw.close(); store.close(); }
}

async function checkBypass(store, caller, archive) {
  const accepted = caller.read;
  const { accountId, campaignId, slotId } = accepted.receipt;
  const paid = accepted.loaded.snapshot;
  const address = { artifactId: accepted.receipt.artifactId, publicationId: accepted.receipt.publicationId };
  const candidate = async (snapshot, source) => buildNativeGearArtifactPublication(snapshot, slotId, {
    artifactId: `artifact.${crypto.randomUUID()}`, generationId: `generation.${crypto.randomUUID()}`,
    publicationId: id(), savedAt: '2026-12-04T22:00:00.000Z', expectedHead: source,
    expectedSlotAddress: source ? address : undefined,
  });
  const separate = await openCampaignIndexedDbDatabase({ name: `b2-staging-${crypto.randomUUID()}` });
  const isolated = new CampaignIndexedDbStore(separate);
  try {
    await refuse(async () => isolated.publish(await candidate(paid, null)), 'standalone first-artifact injection');
    check(await isolated.read(accountId, campaignId, slotId) === null, 'standalone failure wrote a campaign');
    const tx = separate.transaction(['artifacts', 'controls', 'slots', 'witnesses'], 'readwrite');
    const done = new Promise((resolve, reject) => { tx.oncomplete = resolve; tx.onabort = () => reject(tx.error); });
    for (const name of ['artifacts', 'controls', 'slots', 'witnesses']) {
      for (const row of rows(archive, name)) tx.objectStore(name).add(row);
    }
    await done;
    await refuse(() => isolated.read(accountId, campaignId, slotId), 'standalone W1 read without owner proof');
  } finally { separate.close(); }

  const raw = await openRaw(CLEAN_EPOCH_DATABASE_NAME);
  try {
    const lower = new CampaignIndexedDbStore(raw);
    const expected = { ...address, revision: accepted.receipt.campaignRevision };
    const altered = structuredClone(paid);
    altered.playerState.currency.copper++;
    const dropped = structuredClone(paid);
    const occurrenceId = dropped.nativeClearQuay.occurrenceId;
    delete dropped.nativeClearQuay;
    dropped.playerState.completedQuestIds = dropped.playerState.completedQuestIds.filter(id => id !== occurrenceId);
    dropped.sessionState.questJournal = dropped.sessionState.questJournal.filter(row => row.id !== occurrenceId);
    const extension = { storeNames: [RECOVERIES, WORLD], verify: async () => {}, write: async () => {} };
    for (const value of [altered, dropped]) {
      const publication = await candidate(value, expected);
      await refuse(() => lower.publish(publication), 'full database standalone mutation');
      await refuse(() => lower.publish(publication, extension), 'crafted extension bypass');
    }
    const sameHead = { accountId, campaignId, slotId, expectedHead: expected,
      expectedSlotAddress: address, artifactRaw: rows(archive, 'slots')[0].raw,
      control: rows(archive, 'controls')[0].value };
    await refuse(() => lower.publish(sameHead), 'standalone same-head publication');
    await refuse(() => lower.publish(sameHead, extension), 'crafted extension same-head publication');
  } finally { raw.close(); }
  equal((await graph(store)).families, archive.families, 'publication bypass changed real World rows');
}

function assertRecoveries(archive, read) {
  const history = rows(archive, RECOVERIES);
  const account = rows(archive, 'accounts')[0];
  check(history.length === read.worldRevision - 1, 'World history omitted a recovery');
  const sorted = [...history].sort((left, right) => left.headRevision - right.headRevision);
  for (const [index, row] of sorted.entries()) {
    check(row.headRevision === index + 2 && row.status === 'consumers_completed', 'incomplete World recovery');
    equal([...row.completedConsumerKinds].sort(), ALL_CONSUMERS, 'required account consumers changed');
    const receipts = account.profile.campaignPublicationReceipts.filter(item => item.publicationId === row.publicationId);
    check(new Set(receipts.map(item => item.consumerId)).size === ALL_CONSUMERS.length, 'missing or duplicate consumer receipts');
  }
  check(rows(archive, WORLD)[0].clock.elapsedWorldSeconds === read.loaded.snapshot.clock.tick * 3600,
    'World clock differs from accepted campaign time');
}

export async function runOwnerLifecycle(accountId, password, workFirst) {
  const store = await openCleanEpochAccountStore();
  try {
    const caller = await connect(store, accountId, password);
    const original = await graph(store);
    check(caller.read.worldRevision === 1, 'B2 requires a fresh retained founder');
    equal(wallet(caller.read), [16, 8, 0], 'initial founder wallet changed');
    let lostRequest = null;
    let paidBeforeSoundings = null;
    let phaseRecoveryIds = [];
    let rollbackFamilies = [];
    let legacyArchive = null;
    if (workFirst) {
      await strictRequestProbes(caller, store);
      const accepted = await concurrentAcceptance(caller, store, accountId, password);
      phaseRecoveryIds.push(accepted.publicationId);
      const withdraw = caller.work('withdraw');
      const withdrawn = await caller.choose(withdraw);
      equal(wallet(withdrawn), [16, 8, 0], 'withdrawal paid a wage');
      check(withdrawn.loaded.snapshot.nativeClearQuay.phase === 'withdrawn', 'withdrawal did not persist');
      phaseRecoveryIds.push(withdraw.publicationId);
      await refuse(() => caller.save(accepted), 'stale previous current-head retry');
      const reaccept = caller.work('accept');
      const reopened = await caller.choose(reaccept);
      check(reopened.loaded.snapshot.nativeClearQuay.occurrenceId === accepted.action.command.occurrenceId,
        'withdrawal re-rolled the occurrence');
      phaseRecoveryIds.push(reaccept.publicationId);
      const payment = caller.work('complete');
      const preview = await caller.preview(payment);
      check(preview.snapshot.nativeClearQuay.phase === 'paid', 'pay preview did not show native result');
      rollbackFamilies = await rollbackProbes(caller, store, payment);
      paidBeforeSoundings = await caller.choose(payment);
      phaseRecoveryIds.push(payment.publicationId);
      check(paidBeforeSoundings.loaded.snapshot.clock.tick === 1, 'work did not advance exactly one tick');
      equal(wallet(paidBeforeSoundings), [16, 8, 9], 'work-only wallet differs');
      const firstPaidArchive = await graph(store);
      achievementFence(paidBeforeSoundings, rows(firstPaidArchive, 'accounts')[0]);
      await refuse(() => caller.save(caller.work('complete')), 'second occurrence payment');
      await checkBypass(store, caller, firstPaidArchive);
    } else {
      // The first legacy action remains seven-field evidence. This archive can be
      // exercised by both the new reader and the actual historical module graph.
      const quest = caller.request({ kind: 'quest', id: QUEST });
      await caller.choose(quest);
      legacyArchive = await graph(store);
    }

    let soundingsReceipt;
    if (workFirst) {
      soundingsReceipt = await soundings(caller, false);
      equal(caller.read.loaded.snapshot.nativeClearQuay, paidBeforeSoundings.loaded.snapshot.nativeClearQuay,
        'later Soundings Saves changed the original paid Clear Quay record');
    } else {
      // The second branch has already accepted Soundings.
      await refuse(() => caller.preview(caller.work('accept')), 'active Soundings suppressed new work');
      await caller.choose(caller.request({ kind: 'travel', id: 'location.ashen_reef' }));
      for (let n = 0; n < 4; n++) await caller.choose(caller.request({ kind: 'survey' }));
      await caller.choose(caller.request({ kind: 'travel', id: 'settlement.starfall_port' }));
      await caller.choose(caller.request({ kind: 'turn_in' }));
      soundingsReceipt = caller.read.loaded.snapshot.nativeSoundingsTurnIn;
      equal(wallet(caller.read), [21, 8, 0], 'legacy Soundings alone did not pay unchanged gold');
      const accept = caller.work('accept');
      await caller.choose(accept);
      phaseRecoveryIds.push(accept.publicationId);
      const tick = caller.read.loaded.snapshot.clock.tick;
      lostRequest = caller.work('complete');
      await loseAcknowledgement(caller, store, lostRequest);
      check(caller.read.loaded.snapshot.clock.tick === tick + 1, 'post-Soundings work changed clock by other than one tick');
      phaseRecoveryIds.push(lostRequest.publicationId);
    }
    equal(wallet(caller.read), [21, 8, 9], 'combined native payments changed denomination amounts');
    equal(caller.read.loaded.snapshot.nativeSoundingsTurnIn, soundingsReceipt, 'work changed native Soundings receipt');
    const retained = caller.read.loaded.snapshot.nativeClearQuay;
    check(retained.phase === 'paid' && retained.result.walletAfter.copper - retained.result.walletBefore.copper === 9,
      'paid work lost historical wallet and clock evidence');
    const archive = await graph(store);
    assertRecoveries(archive, caller.read);
    equal(rows(archive, WORLD)[0].intent, rows(original, WORLD)[0].intent, 'World genesis was changed');
    check(phaseRecoveryIds.every(publicationId => recovery(archive, publicationId)), 'phase recovery was discarded');
    return { archive, initialArchive: original, legacyArchive, lostRequest, phaseRecoveryIds, rollbackFamilies,
      receipt: caller.read.receipt, snapshot: caller.read.loaded.snapshot };
  } finally { store.close(); }
}

export async function retryAfterBrowserRestart(accountId, password, expected) {
  const store = await openCleanEpochAccountStore();
  try {
    const caller = await connect(store, accountId, password);
    const before = await graph(store);
    equal(before.families, expected.archive.families, 'cold browser changed the accepted World graph');
    const result = expected.lostRequest ? await caller.save(expected.lostRequest) : caller.read;
    equal(result.receipt, expected.receipt, 'cold exact retry changed the receipt');
    equal(result.loaded.snapshot, expected.snapshot, 'cold exact retry changed accepted snapshot');
    equal((await graph(store)).families, expected.archive.families, 'exact retry repeated an account or World write');
    if (expected.lostRequest) {
      for (const field of ['worldRevision', 'accountRevision']) {
        const changed = structuredClone(expected.lostRequest);
        changed[field]++;
        await refuse(() => caller.save(changed), `same-ID retry with changed ${field}`);
      }
      for (const field of ['characterId', 'artifactId', 'sourcePublicationId']) {
        const changed = structuredClone(expected.lostRequest);
        changed[field] = 'another.retained.source';
        await refuse(() => caller.save(changed), `same-ID retry with changed ${field}`);
      }
      for (const [field, value] of Object.entries({ kind: 'withdraw', occurrenceId: 'foreign', termsVersion: 2 })) {
        const changed = structuredClone(expected.lostRequest);
        changed.action.command[field] = value;
        await refuse(() => caller.save(changed), `same-ID retry with changed command ${field}`);
      }
      equal((await graph(store)).families, before.families, 'conflicting post-restart retries changed durable rows');
    }
    return result.receipt;
  } finally { store.close(); }
}

async function sha256(text) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
}

async function signedArchive(archive) {
  for (const item of archive.families) {
    item.count = item.rows.length;
    item.sha256 = await sha256(JSON.stringify(item.rows));
  }
  const { sha256: _old, ...payload } = archive;
  return JSON.stringify({ ...payload, sha256: await sha256(JSON.stringify(payload)) });
}

function fixtureWithWallet(initial, wallet) {
  const archive = structuredClone(initial);
  const [artifact] = rows(archive, 'artifacts');
  const old = artifact.raw;
  const envelope = JSON.parse(old);
  const snapshot = JSON.parse(envelope.snapshot);
  if (wallet === undefined) delete snapshot.playerState.currency;
  else snapshot.playerState.currency = wallet;
  envelope.snapshot = JSON.stringify(snapshot);
  const edited = JSON.stringify(envelope);
  const replace = value => {
    if (value === old) return edited;
    if (Array.isArray(value)) return value.map(replace);
    if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, replace(item)]));
    return value;
  };
  return replace(archive);
}

/** Use exact founder bytes for the owner test and exercise custom wallet values in shared replay. */
export async function checkOwnerWalletCases(initial, accountId, password) {
  const store = await openCleanEpochAccountStore({ name: `b2-suspension-${crypto.randomUUID()}` });
  let ownerBinding;
  let initialRequest;
  try {
    await store.restoreArchive(JSON.stringify(initial));
    const caller = await connect(store, accountId, password);
    ownerBinding = binding(caller.read.receipt);
    initialRequest = caller.work('accept');
    await caller.choose(initialRequest);
    await soundings(caller, true);
    const paid = await caller.choose(caller.work('complete'));
    equal(wallet(paid), [21, 8, 9], 'resumed accepted work changed physical denominations');
    check(paid.loaded.snapshot.nativeClearQuay.occurrenceId === initialRequest.action.command.occurrenceId,
      'Soundings suspension rerolled accepted work');
    assertRecoveries(await graph(store), paid);
  } finally { store.close(); }

  const max = Number.MAX_SAFE_INTEGER;
  const ordinary = { gold: 16, silver: 8, copper: 0 };
  const cases = [['missing wallet', undefined], ['null wallet', null]];
  for (const coin of ['gold', 'silver', 'copper']) {
    for (const [name, value] of [['absent', undefined], ['negative', -1], ['fractional', 1.5], ['string', '16'],
      ['null', null], ['boolean', true], ['unsafe', max + 1]]) {
      const bad = { ...ordinary, [coin]: value };
      if (value === undefined) delete bad[coin];
      cases.push([`${coin} ${name}`, bad]);
    }
  }
  cases.push(['overflow boundary', { ...ordinary, copper: max - 8 }], ['overflow maximum', { ...ordinary, copper: max }],
    ['crossing twelve', { ...ordinary, copper: 7 }, 16], ['last safe copper result', { ...ordinary, copper: max - 9 }, max]);
  const outcomes = [];
  for (const [label, walletInput, expected] of cases) {
    const target = await openCleanEpochAccountStore({ name: `b2-wallet-fixture-${crypto.randomUUID()}` });
    try {
      const altered = fixtureWithWallet(initial, walletInput);
      await refuse(async () => target.restoreArchive(await signedArchive(altered)), `${label}: altered founder`, 'invalid_record');
      check((await graph(target)).families.every(item => item.count === 0), `${label}: refused founder wrote rows`);
      const [artifact] = rows(altered, 'artifacts');
      if (expected === undefined) {
        const error = await refuse(() => stageWorldWork(artifact.raw, ownerBinding, initialRequest), label);
        check(error.error.includes(label.startsWith('overflow') ? 'overflow' : 'invalid_wallet'), `${label}: wrong admission gate`);
      } else {
        const accepted = stageWorldWork(artifact.raw, ownerBinding, initialRequest);
        equal(accepted.snapshot.playerState.currency, walletInput, `${label}: accept changed the wallet`);
        const artifactId = `artifact.${crypto.randomUUID()}`;
        const next = await buildNativeGearArtifactPublication(accepted.snapshot, ownerBinding.slotId, {
          artifactId, generationId: `generation.${crypto.randomUUID()}`, publicationId: initialRequest.publicationId,
          savedAt: '2026-12-04T22:00:00.000Z', expectedHead: { artifactId: artifact.artifactId,
            publicationId: artifact.publicationId, revision: artifact.headRevision },
          expectedSlotAddress: { artifactId: artifact.artifactId, publicationId: artifact.publicationId },
        });
        const publicationId = id();
        const request = { ...initialRequest, publicationId, artifactId, worldRevision: initialRequest.worldRevision + 1,
          sourcePublicationId: initialRequest.publicationId, accountRevision: initialRequest.accountRevision + 1,
          action: { kind: 'clear_quay', command: { ...initialRequest.action.command, kind: 'complete', publicationId } } };
        const paid = stageWorldWork(next.artifactRaw, ownerBinding, request);
        equal(paid.snapshot.playerState.currency, { ...walletInput, copper: expected }, `${label}: replay changed physical denominations`);
        check(paid.snapshot.clock.tick === 1, `${label}: expected one accepted hour`);
      }
      outcomes.push(label);
    } finally { target.close(); }
  }
  return outcomes;
}

function nativeSnapshot(raw) {
  return JSON.parse(JSON.parse(raw).snapshot);
}

function mutateSnapshots(archive, fromRevision, transform) {
  const changed = new Map();
  for (const artifact of rows(archive, 'artifacts')) {
    if (artifact.headRevision < fromRevision) continue;
    const envelope = JSON.parse(artifact.raw);
    const snapshot = JSON.parse(envelope.snapshot);
    transform(snapshot, envelope, artifact);
    envelope.snapshot = JSON.stringify(snapshot);
    artifact.raw = JSON.stringify(envelope);
    changed.set(artifact.artifactId, { envelopeRaw: artifact.raw, snapshotRaw: envelope.snapshot });
  }
  for (const slot of rows(archive, 'slots')) {
    if (changed.has(slot.artifactId)) slot.raw = changed.get(slot.artifactId).envelopeRaw;
  }
  for (const item of rows(archive, RECOVERIES)) {
    if (changed.has(item.artifactId)) item.envelopeRaw = changed.get(item.artifactId).envelopeRaw;
    if (changed.has(item.sourceArtifactId)) item.sourceSnapshotRaw = changed.get(item.sourceArtifactId).snapshotRaw;
  }
}

function legacyFingerprintFor(item, receipt) {
  return JSON.stringify([item.headRevision - 1, receipt.characterId, item.sourceArtifactId,
    item.sourcePublicationId, item.expectedAccountRevision, 'turn_in', null]);
}

function testForgeries(source, payment, latest, receipt) {
  return [
    ['self-consistent forged payment and wallet', archive => {
      mutateSnapshots(archive, payment.headRevision, snapshot => {
        snapshot.playerState.currency.copper += 7;
        snapshot.nativeClearQuay.result.walletBefore.copper += 7;
        snapshot.nativeClearQuay.result.walletAfter.copper += 7;
      });
    }],
    ['coherently forged source receipt', archive => {
      mutateSnapshots(archive, payment.headRevision, snapshot => {
        snapshot.nativeClearQuay.result.source.publicationId = 'world.save.same.numeric.source';
      });
    }],
    ['source bytes in recovery disagree with actual artifact', archive => {
      const row = recovery(archive, payment.publicationId);
      const snapshot = JSON.parse(row.sourceSnapshotRaw);
      snapshot.playerState.currency.copper += 1;
      row.sourceSnapshotRaw = JSON.stringify(snapshot);
    }],
    ['retained Save-time stamp changed', archive => {
      mutateSnapshots(archive, latest.headRevision, (snapshot, envelope) => {
        envelope.savedAt = '2026-12-04T23:00:00.000Z';
      });
    }],
    ['earlier native phase omitted', archive => {
      const first = rows(archive, RECOVERIES).find(item => item.headRevision === 2);
      const values = rows(archive, RECOVERIES);
      values.splice(values.findIndex(item => item.publicationId === first.publicationId), 1);
    }],
    ['coherent removal of latest W1 snapshot occurrence', archive => {
      mutateSnapshots(archive, latest.headRevision, snapshot => {
        const occurrence = snapshot.nativeClearQuay.occurrenceId;
        delete snapshot.nativeClearQuay;
        snapshot.sessionState.questJournal = snapshot.sessionState.questJournal.filter(item => item.id !== occurrence);
        snapshot.playerState.completedQuestIds = snapshot.playerState.completedQuestIds.filter(item => item !== occurrence);
      });
    }],
    ['latest W1-bearing command downgraded to legacy', archive => {
      rows(archive, WORLD)[0].progress.inputFingerprint = legacyFingerprintFor(latest, receipt);
    }],
    ['forged occurrence introduced into immutable founder bytes', archive => {
      const paid = nativeSnapshot(payment.envelopeRaw);
      const initialArtifact = rows(archive, 'artifacts').find(item => item.headRevision === 1);
      const initialEnvelope = JSON.parse(initialArtifact.raw);
      const initialSnapshot = JSON.parse(initialEnvelope.snapshot);
      initialSnapshot.nativeClearQuay = paid.nativeClearQuay;
      initialEnvelope.snapshot = JSON.stringify(initialSnapshot);
      initialArtifact.raw = JSON.stringify(initialEnvelope);
    }],
    ['duplicate recovery revision', archive => {
      const row = recovery(archive, latest.publicationId);
      row.headRevision--;
    }],
    ['earlier phase command evidence changed', archive => {
      const first = rows(archive, RECOVERIES).find(item => item.headRevision === 2);
      const original = rows(source, RECOVERIES).find(item => item.publicationId === first.publicationId);
      const tagged = Object.entries(original).find(([, value]) => typeof value === 'string' && value.startsWith('world.work.v1:'));
      check(tagged, 'no tagged durable evidence on the first W1 transition');
      first[tagged[0]] += ' ';
    }],
  ];
}

async function assertRestored(name, archive, accountId, password, expectedReceipt) {
  const target = await openCleanEpochAccountStore({ name });
  try {
    await target.restoreArchive(JSON.stringify(archive));
    equal((await graph(target)).families, archive.families, 'valid restore rewrote archive families');
    const caller = await connect(target, accountId, password);
    if (expectedReceipt) equal(caller.read.receipt, expectedReceipt, 'restored founder changed identity');
    return caller.read.receipt;
  } finally { target.close(); }
}

export async function checkArchives(accountId, password, expected, runForgeries) {
  const restored = await assertRestored(`b2-restored-${crypto.randomUUID()}`, expected.archive, accountId, password, expected.receipt);
  const cases = [];
  if (expected.legacyArchive) {
    const legacy = await assertRestored(`b2-restored-legacy-${crypto.randomUUID()}`, expected.legacyArchive, accountId, password);
    check(legacy.worldRevision === 2, 'P5-format archive did not preserve its legacy World revision');
  }
  if (!runForgeries) return { restored, cases };
  const before = expected.archive;
  const payment = recovery(before, expected.snapshot.nativeClearQuay.result.requestPublicationId);
  const latest = recovery(before, expected.receipt.publicationId);
  for (const [label, tamper] of testForgeries(before, payment, latest, expected.receipt)) {
    const name = `b2-forgery-${crypto.randomUUID()}`;
    const target = await openCleanEpochAccountStore({ name });
    try {
      const clean = await graph(target);
      check(clean.families.every(family => !family.count), `${label}: fixture target did not start empty`);
      const altered = structuredClone(before);
      tamper(altered);
      const encoded = await signedArchive(altered);
      const result = await refuse(() => target.restoreArchive(encoded), label, 'invalid_record');
      check(result.error.includes(PREFLIGHT), `${label}: restore failed outside complete graph preflight`);
      equal((await graph(target)).families, clean.families, `${label}: rejected archive left durable rows`);
      cases.push(label);
    } finally { target.close(); }
  }
  return { restored, cases };
}
