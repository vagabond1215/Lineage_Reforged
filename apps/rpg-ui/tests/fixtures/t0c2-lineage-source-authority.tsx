import { createDefaultStartingBundleChoiceSelections, getLineageIdentityCatalog } from '../../src/game-shell/characterCreationCatalog';
import { createDefaultCharacterCreationFormState, validateCharacterCreationForm } from '../../src/game-shell/characterCreationForm';
import { openCleanEpochAccountStore } from '../../src/game-shell/cleanEpochAccountStore';
import { CleanEpochFirstCampaignAdapter } from '../../src/game-shell/cleanEpochFirstCampaignAdapter';
import {
  resolveEligibleHeirSources, resolveHeirSourceById, resolveRunHistorySourceId,
} from '../../src/game-shell/runLifecycle';

const database = 'lineage.campaigns.epoch1';
const result = document.querySelector<HTMLPreElement>('#result')!;
type Owner = Awaited<ReturnType<typeof openCleanEpochAccountStore>>;

function check(value: unknown, message: string): asserts value {
  if (!value) throw new Error(message);
}

function form(slot: 'slot-2' | 'slot-3', sourceRunId: string) {
  const identity = getLineageIdentityCatalog('lineage.human')!;
  const startingBundleId = 'starting_bundle.traveler';
  return {
    ...createDefaultCharacterCreationFormState(slot), playerName: 'Tern Heir', sourceRunId,
    hairColorId: identity.hairColorOptions[0]!.id,
    eyeColorId: identity.eyeColorOptions[0]!.id,
    skinToneId: identity.skinToneOptions[0]!.id,
    backstoryId: 'backstory.craftsmans_child', continentId: 'region.myridian_chain',
    regionId: 'region.starfall_isle', startingSettlementId: 'settlement.starfall_port',
    startingBundleId, startingBundleChoiceSelections: createDefaultStartingBundleChoiceSelections(startingBundleId),
  };
}

async function rawGraph() {
  const db = await new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(database);
    request.onupgradeneeded = () => request.transaction!.abort();
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  try {
    const families = [...db.objectStoreNames];
    check(db.version === 9 && families.length === 17, 'Expected initialized v9 and 17 families');
    const tx = db.transaction(families, 'readonly');
    return JSON.stringify(await Promise.all(families.map(family => new Promise((resolve, reject) => {
      const request = tx.objectStore(family).getAll();
      request.onsuccess = () => resolve([family, request.result]);
      request.onerror = () => reject(request.error);
    }))));
  } finally { db.close(); }
}

async function digest(graph: string) {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(graph));
  return Array.from(new Uint8Array(bytes), byte => byte.toString(16).padStart(2, '0')).join('');
}

async function empty(owner: Owner, accountId: string, slot: 'slot-2' | 'slot-3') {
  check((await owner.readSlot(accountId, slot)).status === 'empty', 'Expected empty target');
  check(!await owner.readAttempt(accountId, slot), 'Unexpected retained attempt');
  check(!await owner.readRecovery(accountId, slot), 'Unexpected retained recovery');
}

async function witness() {
  check(location.hostname === '127.0.0.1' && location.protocol === 'http:', 'Strict local witness only');
  check((await indexedDB.databases()).some(entry => entry.name === database && entry.version === 9),
    'Expected a previously initialized disposable owner');
  let owner = await openCleanEpochAccountStore();
  try {
    const [selected, ...other] = await owner.list();
    check(selected && other.length === 0 && selected.profile.displayName === 'T0-C2 Disposable',
      'Expected only the disposable witness account');
    const id = selected.accountId;
    let account = await owner.readSelected(id);
    check(account && Number.isInteger(account.revision), 'Missing current account revision');
    const [archived, ...history] = account.profile.history.runRecords;
    check(archived && history.length === 0 && archived.outcome === 'archived' && archived.archiveReason === 'retired',
      'Expected the ordinary terminal settlement');
    check(resolveEligibleHeirSources(account.profile).length === 0, 'Unexpected ordinary eligible source');
    const source = resolveRunHistorySourceId(archived);
    check(source.trim() === source && source.length > 0, 'Invalid source identity');
    const missing = 't0c2.unavailable-source';
    check(missing !== source, 'Missing-source control collides');
    const absent = async (sourceRunId: string) => {
      const current = await owner.readSelected(id);
      check(current && Number.isInteger(current.revision), 'Missing account revision');
      await empty(owner, id, 'slot-3');
      const input = form('slot-3', '  ' + sourceRunId + '  ');
      check(validateCharacterCreationForm(input, { accountProfile: current.profile }).isValid, 'Invalid creator input');
      check(!resolveHeirSourceById(current.profile, input.sourceRunId), 'Source is still eligible');
      const before = await rawGraph();
      const response = await new CleanEpochFirstCampaignAdapter(owner, 'native_v3').start(id, input);
      check(response.status === 'blocked' && response.code === 'conflict' && response.slotId === 'slot-3' &&
        response.accountId === id &&
        response.message === 'Selected lineage source is no longer available.', 'Expected fresh owner conflict');
      check(await rawGraph() === before, 'Refusal mutated the persisted graph');
      await empty(owner, id, 'slot-3');
      owner.close();
      owner = await openCleanEpochAccountStore();
      check(await rawGraph() === before && (await owner.readSelected(id))?.revision === current.revision,
        'Reopened refusal graph or account revision differs');
      await empty(owner, id, 'slot-3');
      return { revision: current.revision, graph_sha256: await digest(before), response: {
        status: response.status, code: response.code, message: response.message, slot: response.slotId,
      }};
    };
    const missingSource = await absent(missing);

    // Controlled fixture setup only. The archived row is from ordinary retirement. The
    // supported owner update stages one eligibility use without direct IndexedDB writes.
    await owner.updateProfile(id, account.revision, {
      ...account.profile,
      history: { ...account.profile.history, runRecords: [{
        ...archived, outcome: 'retired', inheritanceUsesRemaining: 1,
      }] },
    });
    account = await owner.readSelected(id);
    check(account && resolveEligibleHeirSources(account.profile).length === 1 &&
      resolveHeirSourceById(account.profile, ' ' + source + ' ')?.characterId === archived.characterId,
      'Persisted source never became eligible');
    await empty(owner, id, 'slot-2');
    const heir = form('slot-2', ' ' + source + ' ');
    check(validateCharacterCreationForm(heir, { accountProfile: account.profile }).isValid, 'Invalid heir form');
    const adapter = new CleanEpochFirstCampaignAdapter(owner, 'native_v3');
    const accepted = await adapter.start(id, heir);
    check(accepted.status === 'ready' && accepted.value.loaded.snapshot.snapshotVersion === 'lineage.save_snapshot.v3' &&
      accepted.value.loaded.snapshot.playerState.saveMeta.sourceRunId === source, 'Eligible source did not publish');
    const publicationId = accepted.value.loaded.publication.publicationId;
    const consumed = await owner.readSelected(id);
    const retired = consumed?.profile.history.runRecords.find(row => row.characterId === archived.characterId);
    const receipts = consumed?.profile.campaignPublicationReceipts?.filter(row =>
      row.publicationId === publicationId && row.kind === 'inheritance_consumption' && row.status === 'applied');
    check(consumed && retired?.inheritanceUsesRemaining === 0 && receipts?.length === 1 &&
      !resolveHeirSourceById(consumed.profile, source), 'Inheritance was not consumed exactly once');
    const readyGraph = await rawGraph();
    const retry = await adapter.start(id, heir);
    check(retry.status === 'ready' && retry.value.loaded.publication.publicationId === publicationId &&
      await rawGraph() === readyGraph, 'Retained retry changed the accepted graph');

    const staleSource = await absent(source);
    return { database_version: 9, families: 17, format: 'lineage.save_snapshot.v3',
      fixture_setup: 'supported owner update on actual archived history',
      exact_eligible_source_before_consumption: true, normalized_source_on_publication: true,
      inheritance_uses_before: 1, inheritance_uses_after: 0, inheritance_receipts: 1,
      same_publication_and_graph_after_retry: true, missing_source: missingSource, consumed_source: staleSource };
  } finally { owner.close(); }
}

witness().then(evidence => { result.textContent = JSON.stringify(evidence); }).catch(error => {
  result.textContent = JSON.stringify({ error: error instanceof Error ? error.message : String(error) });
});
