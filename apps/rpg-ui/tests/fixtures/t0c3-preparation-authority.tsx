import { grantLegacy } from '../../../../packages/engines/game-engine/src/legacy-account';
import {
  getLegacyPreparationChoiceOptions, getLegacyUnlockDefinitionById, resolveLegacyPreparationCapacity,
  resolveLegacyPreparationSelection, resolveLegacyUnlockStates, setLegacyPreparationChoice,
} from '../../../../packages/engines/game-engine/src/legacy-unlocks';
import { deserializeSnapshot } from '../../../../packages/shared/persistence/src/index';
import { createDefaultStartingBundleChoiceSelections, getLineageIdentityCatalog } from '../../src/game-shell/characterCreationCatalog';
import { createDefaultCharacterCreationFormState, validateCharacterCreationForm } from '../../src/game-shell/characterCreationForm';
import {
  CLEAN_EPOCH_CAMPAIGN_ATTEMPT_STORE, CLEAN_EPOCH_DATABASE_NAME, CLEAN_EPOCH_SLOT_GENERATION_STORE,
  openCleanEpochAccountStore, type CleanEpochAccountStore, type CleanEpochAttemptRecord,
} from '../../src/game-shell/cleanEpochAccountStore';
import { CleanEpochFirstCampaignAdapter } from '../../src/game-shell/cleanEpochFirstCampaignAdapter';
import { CleanEpochLegacyActionAdapter, type EpochLegacyAction } from '../../src/game-shell/cleanEpochLegacyActionAdapter';
import { buildNewCampaignAttemptInputFingerprint } from '../../src/game-shell/newCampaignAttemptCoordinator';

const preparedLineage = 'legacy.unlock.lineage.prepared_lineage';
const storehouse = 'legacy.unlock.preparation.storehouse_keys';
const martial = 'legacy.unlock.preparation.martial_legacy';
const expectedIds = [storehouse, martial];
const expectedChoices = { [martial]: 'STR' };
const accountName = 'T0-C3A Disposable';
const slotId = 'slot-1';
const hasSelectableBackstories = true;
const nativeFormat = 'lineage.save_snapshot.v3';
const result = document.querySelector<HTMLPreElement>('#result')!;
const progress: string[] = [];
type Graph = [string, unknown[]][];

function check(value: unknown, message: string): asserts value {
  if (!value) throw new Error(message);
}

function exact(actual: unknown, expected: unknown, message: string) {
  check(JSON.stringify(actual) === JSON.stringify(expected), message);
}

function form(playerName = 'Dorian Wren') {
  const identity = getLineageIdentityCatalog('lineage.human')!;
  const startingBundleId = 'starting_bundle.traveler';
  return {
    ...createDefaultCharacterCreationFormState(slotId), playerName, sourceRunId: '',
    hairColorId: identity.hairColorOptions[0]!.id,
    eyeColorId: identity.eyeColorOptions[0]!.id,
    skinToneId: identity.skinToneOptions[0]!.id,
    backstoryId: 'backstory.craftsmans_child', continentId: 'region.myridian_chain',
    regionId: 'region.starfall_isle', startingSettlementId: 'settlement.starfall_port',
    startingBundleId, startingBundleChoiceSelections: createDefaultStartingBundleChoiceSelections(startingBundleId),
  };
}

async function readGraph(): Promise<Graph> {
  const db = await new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(CLEAN_EPOCH_DATABASE_NAME);
    request.onupgradeneeded = () => request.transaction!.abort();
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  try {
    const families = [...db.objectStoreNames];
    check(db.version === 9 && families.length === 17, 'Expected an initialized v9 owner with 17 families');
    const transaction = db.transaction(families, 'readonly');
    return await Promise.all(families.map(family => new Promise<[string, unknown[]]>((resolve, reject) => {
      const request = transaction.objectStore(family).getAll();
      request.onsuccess = () => resolve([family, request.result]);
      request.onerror = () => reject(request.error);
    })));
  } finally {
    db.close();
  }
}

async function digest(text: string) {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return Array.from(new Uint8Array(bytes), byte => byte.toString(16).padStart(2, '0')).join('');
}

async function readAccount(owner: CleanEpochAccountStore, id: string) {
  const account = await owner.readSelected(id);
  check(account?.profile.displayName === accountName && Number.isSafeInteger(account.revision),
    'Expected the revisioned disposable account');
  return account;
}

async function empty(owner: CleanEpochAccountStore, id: string) {
  check((await owner.readSlot(id, slotId)).status === 'empty' &&
    !await owner.readAttempt(id, slotId) && !await owner.readRecovery(id, slotId),
    'Expected an empty target with no retained attempt or recovery');
}

function checkMetadata(snapshot: ReturnType<typeof deserializeSnapshot>) {
  check(snapshot.snapshotVersion === nativeFormat && !snapshot.playerState.saveMeta.sourceRunId,
    'Expected a fresh native-v3 snapshot');
  exact(snapshot.playerState.saveMeta.appliedLegacyPreparationIds, expectedIds, 'Prepared IDs changed in save metadata');
  exact(snapshot.playerState.saveMeta.appliedLegacyPreparationChoices, expectedChoices, 'Grouped choices changed in save metadata');
}

function checkAttempt(attempt: CleanEpochAttemptRecord, id: string, revision: number) {
  check(attempt.status === 'prepared' && attempt.slotId === slotId && attempt.accountId === id &&
    attempt.expectedHead === null && attempt.expectedAccountRevision === revision,
    'Prepared attempt did not bind the empty target and exact account revision');
  const snapshot = deserializeSnapshot(attempt.snapshotRaw);
  checkMetadata(snapshot);
  check(snapshot.campaignIdentity?.campaignId === attempt.campaignId, 'Retained snapshot campaign differs');
  const input = buildNewCampaignAttemptInputFingerprint({
    form: form(), hasSelectableBackstories, preparationSelection: { unlockIds: expectedIds, choices: expectedChoices },
  });
  check(attempt.inputFingerprint === input, 'Retained creator input fingerprint differs');
  const preparationFingerprint = JSON.stringify({
    selectedPreparationUnlockIds: expectedIds, selectedPreparationChoicePayloads: expectedChoices, sourceRunId: null,
  });
  const coreFingerprint = JSON.stringify({
    slotId, capturedAtTick: snapshot.capturedAtTick,
    characterAchievementIds: snapshot.playerState.achievements.unlocked.map(entry => entry.achievementId),
  });
  exact(attempt.consumerPlans, [
    ...['active_history', 'account_achievements', 'legacy_rewards', 'last_played'].map(kind =>
      ({ kind, payloadFingerprint: coreFingerprint })),
    { kind: 'preparation_consumption', payloadFingerprint: preparationFingerprint },
  ], 'Retained consumer plans or fingerprints differ');
  return preparationFingerprint;
}

function checkSelection(account: Awaited<ReturnType<typeof readAccount>>) {
  exact(account.profile.legacy.selectedPreparationUnlockIds, expectedIds, 'Persisted selection IDs differ');
  exact(account.profile.legacy.selectedPreparationChoicePayloads, expectedChoices, 'Persisted grouped selection differs');
  const resolved = resolveLegacyPreparationSelection(account.profile);
  exact(resolved.selectedUnlockIds, expectedIds, 'Resolved selection IDs differ');
  exact(resolved.selectedChoicePayloads, expectedChoices, 'Resolved grouped choices differ');
}

async function prepare(owner: CleanEpochAccountStore, id: string) {
  let account = await readAccount(owner, id);
  await empty(owner, id);
  check(account.profile.legacy.legacyPoints === 0 && !account.profile.history.runRecords.length,
    'Expected an ordinary fresh, unfunded account');
  const capacity = getLegacyUnlockDefinitionById(preparedLineage);
  const storehouseDefinition = getLegacyUnlockDefinitionById(storehouse);
  const martialDefinition = getLegacyUnlockDefinitionById(martial);
  check(capacity?.cost.type === 'per_rank' && capacity.cost.amounts[0] === 4 && capacity.cost.amounts[1] === 10 &&
    storehouseDefinition?.cost.type === 'fixed' && storehouseDefinition.cost.amount === 2 &&
    martialDefinition?.cost.type === 'fixed' && martialDefinition.cost.amount === 4,
    'Preparation catalog costs differ');
  exact(storehouseDefinition.requirements, [{ type: 'legacy_unlock_rank', unlockId: preparedLineage, rank: 1 }],
    'Storehouse Keys prerequisite differs');
  exact(martialDefinition.requirements, [{ type: 'legacy_unlock_rank', unlockId: preparedLineage, rank: 2 }],
    'Martial Legacy prerequisite differs');
  check(getLegacyPreparationChoiceOptions(martial).some(choice => choice.id === 'STR'), 'STR is not a current choice');

  // Synthetic eligibility only, via the production grant calculator and revisioned owner.
  const grant = grantLegacy(account.profile, { amount: 20, summary: 'Synthetic preparation witness eligibility',
    sourceType: 'qa', sourceId: 'qa.t0c3a.preparation' });
  check(grant.ok, 'Synthetic preparation eligibility grant failed');
  const seeded = await owner.updateProfile(id, account.revision, grant.profile);
  account = await readAccount(owner, id);
  exact(account, seeded.readback, 'Synthetic eligibility failed exact owner readback');
  const legacy = new CleanEpochLegacyActionAdapter(owner);
  const request = (action: EpochLegacyAction) =>
    ({ accountId: id, expectedRevision: account.revision, expectedProfile: account.profile, action });
  const apply = async (action: EpochLegacyAction) => {
    const actionRequest = request(action);
    const applied = await legacy.apply(actionRequest);
    check(applied.status === 'ready' && applied.writeStatus === 'committed',
      `${action.kind} ${action.unlockId} did not commit: ${JSON.stringify(applied)}`);
    const current = await readAccount(owner, id);
    check(current.revision === account.revision + 1, 'Legacy action did not advance the exact revision');
    exact(current, applied.account, 'Legacy action readback differs');
    account = current;
  };
  for (const unlockId of [preparedLineage, preparedLineage, storehouse, martial]) {
    await apply({ kind: 'purchase', unlockId, recordedAt: new Date().toISOString() });
  }
  check(resolveLegacyPreparationCapacity(account.profile) === 2, 'Two purchases did not provide two preparation slots');
  const owned = resolveLegacyUnlockStates(account.profile);
  exact([preparedLineage, storehouse, martial].map(unlockId => owned.find(row => row.id === unlockId)?.currentRank),
    [2, 1, 1],
    'Retained unlock ownership differs');
  const spend = account.profile.legacy.legacyTransactions.filter(transaction => transaction.kind === 'spend');
  exact(spend.map(transaction => transaction.amount), [4, 10, 2, 4], 'Purchase ledger has the wrong charges');
  check(account.profile.legacy.legacyPoints === 0, 'Purchase balance differs');
  progress.push('synthetic eligibility and four owner purchases');

  const choice: EpochLegacyAction = { kind: 'choice', unlockId: martial, choiceId: 'STR' };
  const stale = request(choice);
  check(setLegacyPreparationChoice(stale.expectedProfile, martial, 'STR').ok, 'Stale request was invalid at capture');
  await apply({ kind: 'select', unlockId: storehouse });
  await empty(owner, id);
  const beforeRefusal = await readGraph();
  const refused = await legacy.apply(stale);
  check(refused.status === 'blocked' && refused.code === 'stale_head' && refused.message === 'Account revision changed.',
    'Expected a fresh stale-revision refusal for a formerly valid choice');
  exact(await readGraph(), beforeRefusal, 'Fresh stale choice changed the persisted graph');
  await empty(owner, id);
  await apply(choice);
  checkSelection(account);
  progress.push('fresh stale choice refused and refreshed control committed');

  const input = form();
  const alternate = form('Tarin Wren');
  const validation = { accountProfile: account.profile, hasSelectableBackstories };
  check(validateCharacterCreationForm(input, validation).isValid &&
    validateCharacterCreationForm(alternate, validation).isValid, 'Creator or conflict-control input is invalid');
  const adapter = new CleanEpochFirstCampaignAdapter(owner, 'native_v3');
  const beforePrepare = await readGraph();
  const prepared = await adapter.prepare(id, input, hasSelectableBackstories);
  check(prepared.status === 'ready', `Native preparation failed: ${JSON.stringify(prepared)}`);
  const attempt = prepared.value;
  const preparationFingerprint = checkAttempt(attempt, id, account.revision);
  exact(await owner.readAttempt(id, slotId), attempt, 'Prepared result differs from retained attempt');
  exact(await readAccount(owner, id), account, 'Preparation consumed or mutated the account prematurely');
  check((await owner.readSlot(id, slotId)).status === 'prepared' && !await owner.readRecovery(id, slotId),
    'Prepared attempt already accepted a publication');
  const preparedGraph = await readGraph();
  const unchangedFamilies = (graph: Graph) => graph.filter(([family]) =>
    family !== CLEAN_EPOCH_CAMPAIGN_ATTEMPT_STORE && family !== CLEAN_EPOCH_SLOT_GENERATION_STORE);
  exact(unchangedFamilies(preparedGraph), unchangedFamilies(beforePrepare), 'Preparation touched unrelated families');
  const conflict = await adapter.start(id, alternate, hasSelectableBackstories);
  check(conflict.status === 'blocked' && conflict.code === 'conflict' &&
    conflict.message === 'Account slot is reserved by a different creator input.', 'Reserved conflict did not refuse alternate valid input');
  exact(await readGraph(), preparedGraph, 'Reserved conflict changed the persisted graph');
  return {
    eligibility: 'synthetic Legacy grant via production calculator and revisioned account owner',
    catalog: { capacity: 2, purchase_costs: spend.map(transaction => transaction.amount) },
    ids: expectedIds, choices: expectedChoices, revision: account.revision, attempt_id: attempt.attemptId,
    input_fingerprint_sha256: await digest(attempt.inputFingerprint), preparation_fingerprint: preparationFingerprint,
    consumer_plans: attempt.consumerPlans, snapshot_sha256: await digest(attempt.snapshotRaw),
    fresh_stale_choice: refused.code, reserved_alternate_input: conflict.code,
    prepared_graph_sha256: await digest(JSON.stringify(preparedGraph)),
  };
}

async function complete(owner: CleanEpochAccountStore, id: string) {
  const account = await readAccount(owner, id);
  checkSelection(account);
  const attempt = await owner.readAttempt(id, slotId);
  check(attempt && (await owner.readSlot(id, slotId)).status === 'prepared' && !await owner.readRecovery(id, slotId),
    'Cold open lost the prepared attempt or advanced it prematurely');
  const payloadFingerprint = checkAttempt(attempt, id, account.revision);
  const preparedGraph = await readGraph();
  const adapter = new CleanEpochFirstCampaignAdapter(owner, 'native_v3');
  const accepted = await adapter.start(id, form(), hasSelectableBackstories);
  check(accepted.status === 'ready', `Retained publication failed: ${JSON.stringify(accepted)}`);
  checkMetadata(accepted.value.loaded.snapshot);
  const publication = accepted.value.loaded.publication;
  const recovery = await owner.readRecovery(id, slotId);
  check(recovery?.status === 'consumers_completed' && recovery.attemptId === attempt.attemptId &&
    recovery.publicationId === publication.publicationId && recovery.artifactId &&
    publication.campaignId === attempt.campaignId && recovery.completedAccountRevision === account.revision + 1,
    'Loaded artifact does not match the completed durable recovery');
  const envelope = JSON.parse(recovery.envelopeRaw);
  check(envelope.snapshotFormatId === nativeFormat && envelope.snapshot === attempt.snapshotRaw &&
    envelope.artifactId === recovery.artifactId && envelope.publicationId === publication.publicationId,
    'Accepted artifact and retained native snapshot differ');
  checkMetadata(deserializeSnapshot(envelope.snapshot));
  const consumed = await readAccount(owner, id);
  check(consumed.revision === account.revision + 1, 'Consumer transaction did not advance the revision exactly once');
  exact(consumed.profile.legacy.selectedPreparationUnlockIds, [], 'Preparation IDs were not consumed');
  exact(consumed.profile.legacy.selectedPreparationChoicePayloads, {}, 'Grouped choices were not consumed');
  exact(consumed.profile.legacy.legacyUnlocks, account.profile.legacy.legacyUnlocks, 'Purchased unlocks changed');
  exact(consumed.profile.legacy.legacyTransactions.filter(transaction => transaction.kind === 'spend'),
    account.profile.legacy.legacyTransactions.filter(transaction => transaction.kind === 'spend'), 'Consumer charged again');
  const receipts = (consumed.profile.campaignPublicationReceipts ?? []).filter(receipt =>
    receipt.kind === 'preparation_consumption');
  check(receipts.length === 1 && receipts[0]!.status === 'applied' && receipts[0]!.appliedAt &&
    receipts[0]!.publicationId === publication.publicationId && receipts[0]!.payloadFingerprint === payloadFingerprint,
    'Expected exactly one applied preparation-consumption receipt for the exact payload');
  const acceptedGraph = await readGraph();
  const retry = await adapter.start(id, form(), hasSelectableBackstories);
  check(retry.status === 'ready', 'Same-process retry did not return ready');
  exact(retry.value, accepted.value, 'Same-process retry returned a different publication');
  exact(await readGraph(), acceptedGraph, 'Same-process retry changed the full graph');
  return {
    attempt_id: attempt.attemptId, publication_id: publication.publicationId, artifact_id: recovery.artifactId,
    revision_before: account.revision, revision_after: consumed.revision, receipt_count: receipts.length,
    preparation_fingerprint: payloadFingerprint,
    prepared_graph_sha256: await digest(JSON.stringify(preparedGraph)),
    accepted_graph_sha256: await digest(JSON.stringify(acceptedGraph)),
  };
}

async function reopen(owner: CleanEpochAccountStore, id: string) {
  const before = await readGraph();
  const account = await readAccount(owner, id);
  const attempt = await owner.readAttempt(id, slotId);
  check(attempt && account.revision === attempt.expectedAccountRevision + 1, 'Cold accepted revision differs');
  const recovery = await owner.readRecovery(id, slotId);
  check(recovery?.status === 'consumers_completed', 'Cold open lost the completed publication');
  const retry = await new CleanEpochFirstCampaignAdapter(owner, 'native_v3').start(id, form(), hasSelectableBackstories);
  check(retry.status === 'ready' && retry.value.loaded.publication.publicationId === recovery.publicationId,
    'Cold retry returned a different publication');
  checkMetadata(retry.value.loaded.snapshot);
  exact(await readGraph(), before, 'Cold retry changed the full graph');
  return { publication_id: recovery.publicationId, artifact_id: recovery.artifactId, revision: account.revision,
    accepted_graph_sha256: await digest(JSON.stringify(before)) };
}

async function witness() {
  check(location.hostname === '127.0.0.1' && location.protocol === 'http:' && import.meta.env.DEV &&
    import.meta.env.MODE === 'new-ui-development', 'Use the strict-local new-ui-development mode');
  check((await indexedDB.databases()).some(db => db.name === CLEAN_EPOCH_DATABASE_NAME && db.version === 9),
    'Expected the pre-existing disposable v9 owner');
  const owner = await openCleanEpochAccountStore();
  try {
    const [account, ...others] = await owner.list();
    check(account?.profile.displayName === accountName && !others.length, 'Use a single disposable account');
    const phase = new URLSearchParams(location.search).get('phase');
    switch (phase) {
      case 'prepare': return await prepare(owner, account.accountId);
      case 'complete': return await complete(owner, account.accountId);
      case 'reopen': return await reopen(owner, account.accountId);
      default: throw new Error('Missing witness phase');
    }
  } finally {
    owner.close();
  }
}

witness().then(evidence => { result.textContent = JSON.stringify(evidence); }).catch(error => {
  result.textContent = JSON.stringify({ error: error instanceof Error ? error.message : String(error), progress });
});
