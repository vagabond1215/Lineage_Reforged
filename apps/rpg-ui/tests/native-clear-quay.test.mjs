import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { createServer } from 'vite';
import { createDefaultCharacterCreationFormState } from '../src/game-shell/characterCreationForm.ts';
import { createDefaultStartingBundleChoiceSelections, getLineageIdentityCatalog } from
  '../src/game-shell/characterCreationCatalog.ts';

const vite = await createServer({ configFile: false, appType: 'custom',
  server: { middlewareMode: true, ws: false, watch: null }, optimizeDeps: { noDiscovery: true, include: [] } });
test.after(() => vite.close());
const engine = name => vite.ssrLoadModule(`/../../packages/engines/game-engine/src/${name}.ts`);
const shell = name => vite.ssrLoadModule(`/src/game-shell/${name}.ts`);
const { executeNativeClearQuay, resolveNativeClearQuay } = await engine('native-clear-quay');
const { clearQuayOccurrenceId, isClearQuayWallet } = await engine('native-clear-quay-record');
const { isNativeTargetCampaignSnapshot } = await engine('native-campaign-rules');
const { createNativeNewGameSnapshot } = await shell('nativeNewGameSnapshot');
const { createNativeSelectedSession } = await shell('nativeSelectedSession');
const { createCampaignSessionControl } = await engine('campaign-session');
const { applyNativeSelectedQuest, applyNativeSelectedTravel, createNativeSelectedQuestCommand,
  createNativeSelectedTravelCommand } = await shell('nativeSelectedGameplay');
const { prepareNativeSurveySource } = await engine('native-survey-source');
const { commitNativeSurveyShift } = await engine('native-survey-ledger');
const { executeNativeSoundingsTurnIn } = await engine('native-soundings-turn-in');
const { buildNativeGearArtifactPublication, readNativeFreshSaveSnapshot } = await shell('saveManager');
const { validateNativeSoundingsRetainedSource } = await shell('campaignIndexedDbStore');

const QUEST = 'quest.ashen_reef_survey';
const MAX = Number.MAX_SAFE_INTEGER;

function founder() {
  const identity = getLineageIdentityCatalog('lineage.human');
  const bundle = 'starting_bundle.traveler';
  return createNativeNewGameSnapshot({
    ...createDefaultCharacterCreationFormState('slot-1'), playerName: 'Mara Quayward',
    hairColorId: identity.hairColorOptions[0].id, eyeColorId: identity.eyeColorOptions[0].id,
    skinToneId: identity.skinToneOptions[0].id, backstoryId: 'backstory.craftsmans_child',
    continentId: 'region.myridian_chain', regionId: 'region.starfall_isle',
    startingSettlementId: 'settlement.starfall_port', startingBundleId: bundle,
    startingBundleChoiceSelections: createDefaultStartingBundleChoiceSelections(bundle),
  }, 'account.w1b1.fixture');
}

function owner(snapshot, revision = 1) {
  return { binding: {
    accountId: snapshot.accountId, accountGeneration: 1, worldInstanceId: 'world.instance.w1b1.fixture',
    characterId: snapshot.playerState.playerId, campaignId: snapshot.campaignIdentity.campaignId,
    continuityId: snapshot.campaignIdentity.continuityId, slotId: 'slot-1', slotGenerationId: 'slot.w1b1.fixture',
  }, head: { artifactId: `artifact.w1b1.${revision}`, publicationId: `publication.w1b1.${revision}`,
    worldRevision: revision, campaignRevision: revision, accountRevision: revision + 1 },
  opening: 'ordinary-starfall-v1', posture: 'ready' };
}

function command(kind, scope, offset = 1) {
  return { kind, occurrenceId: clearQuayOccurrenceId(scope.binding), termsVersion: 1,
    publicationId: `world.save.12345678-1234-4123-8123-${String(offset).padStart(12, '0')}` };
}

function perform(snapshot, scope, kind, offset = 1) {
  const result = executeNativeClearQuay(snapshot, scope, command(kind, scope, offset));
  assert.equal(result.status, 'accepted', result.code);
  return result.snapshot;
}

function unchangedRefusal(snapshot, scope, input, code) {
  const before = structuredClone(snapshot);
  assert.deepEqual(executeNativeClearQuay(snapshot, scope, input), { status: 'refused', code });
  assert.deepEqual(snapshot, before);
}

test('canonical definition offers one safe hour and delegates physical payment to the native owner', () => {
  const { records } = JSON.parse(readFileSync(new URL('../../../packages/content/base/civilization/quest_definitions.json', import.meta.url)));
  const matches = records.filter(row => row.id === 'quest_definition.starfall_clear_quay' || row.slug === 'starfall_clear_quay');
  assert.equal(matches.length, 1);
  const [row] = matches;
  assert.deepEqual(row.giver, { type: 'government', entityId: null, displayName: "Starfall Harbormaster's Office",
    contactName: 'Duty Harbormaster', settlementId: 'settlement.starfall_port' });
  assert.equal(row.scheduling.expectedDurationHours, 1);
  assert.equal(row.scheduling.repeatable, false);
  assert.deepEqual(row.rewards, { coinBase: null, coinBonusOnPerfect: null, standingBase: null,
    itemRewards: [], unlocks: [], reputationAwards: [] });
  assert.deepEqual(row.actionTree.nodes[0].branches.success.effects, []);
});

test('offers are read-only, withdrawal is free, and a reaccepted occurrence can complete only once', () => {
  const initial = founder();
  const scope = owner(initial);
  const before = structuredClone(initial);
  const offer = resolveNativeClearQuay(initial, scope);
  assert.deepEqual(offer, { status: 'offered', occurrenceId: clearQuayOccurrenceId(scope.binding) });
  assert.deepEqual(resolveNativeClearQuay(JSON.parse(JSON.stringify(initial)), scope), offer);
  assert.deepEqual(initial, before);
  unchangedRefusal(initial, scope, command('complete', scope), 'wrong_phase');
  unchangedRefusal(initial, scope, command('withdraw', scope), 'wrong_phase');
  const accepted = perform(initial, scope, 'accept');
  assert.equal(accepted.nativeClearQuay.phase, 'accepted');
  assert.deepEqual(accepted.playerState.currency, before.playerState.currency);
  assert.deepEqual(accepted.clock, initial.clock);
  unchangedRefusal(accepted, scope, command('accept', scope, 2), 'wrong_phase');
  const withdrawn = perform(accepted, scope, 'withdraw', 3);
  assert.equal(withdrawn.nativeClearQuay.phase, 'withdrawn');
  assert.deepEqual(withdrawn.playerState.currency, before.playerState.currency);
  assert.deepEqual(withdrawn.clock, initial.clock);
  assert.deepEqual(withdrawn.sessionState.questJournal, initial.sessionState.questJournal);
  assert.deepEqual(resolveNativeClearQuay(withdrawn, scope), offer);
  unchangedRefusal(withdrawn, scope, command('withdraw', scope, 4), 'wrong_phase');
  const again = perform(withdrawn, scope, 'accept', 5);
  assert.equal(again.nativeClearQuay.occurrenceId, offer.occurrenceId);
  const paid = perform(again, scope, 'complete', 6);
  assert.deepEqual(paid.playerState.currency, { gold: 16, silver: 8, copper: 9 });
  assert.equal(paid.clock.tick, 1);
  assert.equal(paid.capturedAtTick, 1);
  assert.equal(paid.playerState.saveMeta.totalPlayTicks, initial.playerState.saveMeta.totalPlayTicks + 1);
  const { result } = paid.nativeClearQuay;
  assert.equal((result.tickAfter - result.tickBefore) * 3600, 3600);
  assert.equal(result.debrisGroupsCleared, 3);
  assert.equal(result.looseBoardLeftAndReported, true);
  assert.equal(result.toolsReturned, true);
  for (const field of ['gear', 'inventory', 'skills', 'progression', 'reputation', 'achievements']) {
    assert.deepEqual(paid.playerState[field], initial.playerState[field], field);
  }
  unchangedRefusal(paid, scope, command('complete', scope, 6), 'wrong_phase');
  unchangedRefusal(paid, scope, command('complete', scope, 7), 'wrong_phase');
  assert.equal(resolveNativeClearQuay(paid, scope).status, 'paid');
});

test('checked copper preserves denominations and refuses overflow and unsafe World seconds', () => {
  for (const copper of [0, 7, 9, 12, 16, 20, MAX - 9]) {
    const initial = founder();
    initial.playerState.currency.copper = copper;
    const scope = owner(initial);
    const accepted = perform(initial, scope, 'accept');
    const paid = perform(accepted, scope, 'complete', 2);
    assert.deepEqual(paid.playerState.currency, { gold: 16, silver: 8, copper: copper + 9 });
    assert.equal(isNativeTargetCampaignSnapshot(JSON.parse(JSON.stringify(paid))), true);
  }
  for (const copper of [MAX - 8, MAX]) {
    const initial = founder();
    const scope = owner(initial);
    const accepted = perform(initial, scope, 'accept');
    initial.playerState.currency.copper = copper;
    accepted.playerState.currency.copper = copper;
    unchangedRefusal(initial, scope, command('accept', scope), 'overflow');
    unchangedRefusal(accepted, scope, command('complete', scope, 2), 'overflow');
    assert.equal(perform(accepted, scope, 'withdraw', 3).clock.tick, 0);
  }
  const initial = founder();
  const scope = owner(initial);
  const accepted = perform(initial, scope, 'accept');
  accepted.capturedAtTick = accepted.clock.tick = Math.floor(MAX / 3600);
  unchangedRefusal(accepted, scope, command('complete', scope, 2), 'invalid_clock');
});

test('malformed and inherited wallets are refused before any W1 effect, with absent-W1 reads preserved', () => {
  const initial = founder();
  const scope = owner(initial);
  const accepted = perform(initial, scope, 'accept');
  const wallets = [undefined, null, [16, 8, 0], { gold: 16, silver: 8, copper: 0, platinum: 0 },
    Object.create({ gold: 16, silver: 8, copper: 0 }),
    { gold: 16, silver: 8, get copper() { assert.fail('currency accessor executed'); } }];
  for (const denom of ['gold', 'silver', 'copper']) {
    for (const value of [undefined, -1, 1.5, '16', null, true, NaN, Infinity, -Infinity, MAX + 1]) {
      const wallet = { ...initial.playerState.currency, [denom]: value };
      if (value === undefined) delete wallet[denom];
      wallets.push(wallet);
    }
  }
  for (const wallet of wallets) {
    const old = { ...initial, playerState: { ...initial.playerState, currency: wallet } };
    const w1 = { ...accepted, playerState: { ...accepted.playerState, currency: wallet } };
    assert.equal(isClearQuayWallet(wallet), false);
    assert.equal(isNativeTargetCampaignSnapshot(old), true);
    assert.equal(isNativeTargetCampaignSnapshot(w1), false);
    assert.deepEqual(executeNativeClearQuay(old, scope, command('accept', scope)), { status: 'refused', code: 'invalid_wallet' });
    assert.deepEqual(executeNativeClearQuay(w1, scope, command('complete', scope, 2)), { status: 'refused', code: 'invalid_source' });
  }
});

test('scope, command, reserved journal and paid-result tampering fail closed', () => {
  const first = founder();
  const scope = owner(first);
  const accepted = perform(first, scope, 'accept');
  const paid = perform(accepted, scope, 'complete', 2);
  for (const field of ['accountId', 'worldInstanceId', 'characterId', 'campaignId', 'continuityId', 'slotGenerationId']) {
    const foreign = structuredClone(scope);
    foreign.binding[field] = 'other.' + field;
    unchangedRefusal(accepted, foreign, command('complete', foreign, 2), 'wrong_scope');
  }
  for (const patch of [{ occurrenceId: 'foreign' }, { termsVersion: 2 }, { amount: 500 }, { publicationId: 'invalid' }]) {
    unchangedRefusal(accepted, scope, { ...command('complete', scope, 2), ...patch }, 'invalid_command');
  }
  for (const siteLabel of ['Survey Anchorage', 'Ashen Reef', 'Active cargo lane']) {
    const elsewhere = structuredClone(accepted);
    elsewhere.playerState.location.siteLabel = siteLabel;
    unchangedRefusal(elsewhere, scope, command('complete', scope, 2), 'wrong_context');
  }
  unchangedRefusal(accepted, { ...scope, posture: 'blocked' }, command('complete', scope, 2), 'wrong_context');
  const wrongSlot = { ...scope, binding: { ...scope.binding, slotId: 'quick-save' } };
  unchangedRefusal(first, wrongSlot, command('accept', wrongSlot), 'wrong_scope');
  const mutate = [
    candidate => { delete candidate.nativeClearQuay; },
    candidate => { candidate.nativeClearQuay.result.walletAfter.gold++; },
    candidate => { candidate.nativeClearQuay.result.walletAfter.copper++; },
    candidate => { candidate.nativeClearQuay.result.tickBefore++; },
    candidate => { candidate.nativeClearQuay.result.toolsReturned = false; },
    candidate => { candidate.nativeClearQuay.binding.characterId = 'foreign'; },
    candidate => { candidate.sessionState.questJournal.pop(); },
    candidate => { candidate.playerState.completedQuestIds.push(paid.nativeClearQuay.occurrenceId); },
    candidate => { candidate.sessionState.trackedQuestId = paid.nativeClearQuay.occurrenceId; },
  ];
  for (const change of mutate) {
    const forged = structuredClone(paid);
    change(forged);
    assert.equal(isNativeTargetCampaignSnapshot(forged), false, change.toString());
  }
  const orphanOffer = structuredClone(first);
  orphanOffer.sessionState.questJournal.push({ ...accepted.sessionState.questJournal.at(-1), category: 'contracts' });
  assert.equal(isNativeTargetCampaignSnapshot(orphanOffer), false);
});

function selected(snapshot, scope) {
  const { accountId, campaignId, continuityId, slotId } = scope.binding;
  const { artifactId, publicationId, campaignRevision, accountRevision } = scope.head;
  const control = createCampaignSessionControl({ accountId, campaignId, continuityId, sourceSnapshot: snapshot,
    artifactId, publicationId, artifactRevision: campaignRevision, headArtifactId: artifactId, headRevision: campaignRevision });
  return createNativeSelectedSession({ snapshot, control, sourceSlotId: slotId, accountRevision });
}

function runSoundingsToHarbor(source) {
  let revision = 8;
  let session = selected(source, owner(source, revision));
  const quest = applyNativeSelectedQuest(session, createNativeSelectedQuestCommand(session, QUEST));
  assert.equal(quest.status, 'accepted', quest.reason);
  const survey = applyNativeSelectedTravel(quest.session, createNativeSelectedTravelCommand(quest.session, 'location.ashen_reef'));
  assert.equal(survey.status, 'accepted', survey.reason);
  let snapshot = survey.session.snapshot;
  for (let stage = 1; stage <= 4; stage++) {
    const scope = owner(snapshot, ++revision);
    const identity = { accountId: scope.binding.accountId, campaignId: scope.binding.campaignId,
      continuityId: scope.binding.continuityId, artifactId: scope.head.artifactId,
      publicationId: scope.head.publicationId, revision };
    const prepared = prepareNativeSurveySource(snapshot, identity);
    assert.equal(prepared.accepted, true, prepared.reason);
    snapshot = commitNativeSurveyShift({ snapshot, sourceIdentity: identity, witness: prepared.witness },
      `survey_request.12345678-1234-4123-8123-123456789ab${stage}`).snapshot;
  }
  session = selected(snapshot, owner(snapshot, ++revision));
  const returned = applyNativeSelectedTravel(session, createNativeSelectedTravelCommand(session, 'settlement.starfall_port'));
  assert.equal(returned.status, 'accepted', returned.reason);
  return returned.session.snapshot;
}

test('real native Soundings coexists with Clear Quay in both orders and suspends accepted work', async () => {
  for (const order of ['work-first', 'soundings-first', 'suspended']) {
    const initial = founder();
    const scope = owner(initial);
    const accepted = perform(initial, scope, 'accept');
    const questSession = selected(accepted, owner(accepted, 2));
    const active = applyNativeSelectedQuest(questSession, createNativeSelectedQuestCommand(questSession, QUEST));
    assert.equal(active.status, 'accepted', active.reason);
    assert.deepEqual(resolveNativeClearQuay(active.session.snapshot, owner(active.session.snapshot, 3)),
      { status: 'unavailable', code: 'soundings_active' });
    assert.deepEqual(active.session.snapshot.nativeClearQuay, accepted.nativeClearQuay);
    const beforeJourney = order === 'work-first' ? perform(accepted, owner(accepted, 2), 'complete', 2)
      : order === 'suspended' ? accepted : initial;
    const returned = runSoundingsToHarbor(beforeJourney);
    const retained = owner(returned, 14);
    const sourceArtifact = await buildNativeGearArtifactPublication(returned, 'slot-1', {
      ...retained.head, generationId: 'generation.before-soundings', savedAt: '2026-12-04T12:00:00Z',
      expectedHead: { artifactId: 'artifact.prior', publicationId: 'publication.prior', revision: 13 },
    });
    const source = await readNativeFreshSaveSnapshot(JSON.parse(sourceArtifact.artifactRaw).snapshot);
    const turnedIn = executeNativeSoundingsTurnIn(source, { accountId: retained.binding.accountId,
      campaignId: retained.binding.campaignId, continuityId: retained.binding.continuityId,
      artifactId: retained.head.artifactId, publicationId: retained.head.publicationId, revision: 14, slotId: 'slot-1',
    }, 'soundings_turn_in_request.12345678-1234-4123-8123-123456789abc').snapshot;
    const payment = await buildNativeGearArtifactPublication(turnedIn, 'slot-1', {
      artifactId: 'artifact.soundings', publicationId: 'publication.soundings', generationId: 'generation.soundings',
      savedAt: '2026-12-04T12:00:01Z', expectedHead: { artifactId: retained.head.artifactId,
        publicationId: retained.head.publicationId, revision: 14 },
    });
    const envelope = JSON.parse(payment.artifactRaw);
    validateNativeSoundingsRetainedSource(envelope, JSON.parse(envelope.snapshot), sourceArtifact.artifactRaw);
    assert.deepEqual(turnedIn.nativeClearQuay, beforeJourney.nativeClearQuay);
    const afterSoundings = order === 'soundings-first' ? perform(turnedIn, owner(turnedIn, 15), 'accept', 3) : turnedIn;
    const paid = order === 'work-first' ? turnedIn : perform(afterSoundings, owner(afterSoundings, 16), 'complete', 4);
    assert.deepEqual(paid.playerState.currency, { gold: 21, silver: 8, copper: 9 });
    assert.deepEqual(paid.nativeSoundingsTurnIn, turnedIn.nativeSoundingsTurnIn);
    assert.equal(paid.nativeClearQuay.occurrenceId, accepted.nativeClearQuay.occurrenceId);
    assert.equal(isNativeTargetCampaignSnapshot(paid), true);
  }
});
