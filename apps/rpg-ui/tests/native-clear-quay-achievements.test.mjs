import assert from 'node:assert/strict';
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
const { executeNativeClearQuay } = await engine('native-clear-quay');
const { clearQuayOccurrenceId } = await engine('native-clear-quay-record');
const { createCampaignSessionControl } = await engine('campaign-session');
const { prepareNativeSurveySource } = await engine('native-survey-source');
const { commitNativeSurveyShift } = await engine('native-survey-ledger');
const { executeNativeSoundingsTurnIn } = await engine('native-soundings-turn-in');
const { evaluateAchievementProgress, prepareCharacterAchievementProgress } = await engine('achievements');
const { createDefaultAccountProfileState } = await engine('legacy-account');
const { createNativeNewGameSnapshot } = await shell('nativeNewGameSnapshot');
const { createNativeSelectedSession } = await shell('nativeSelectedSession');
const { applyNativeSelectedQuest, applyNativeSelectedTravel, createNativeSelectedQuestCommand,
  createNativeSelectedTravelCommand } = await shell('nativeSelectedGameplay');
const { buildNativeGearArtifactPublication, readNativeFreshSaveSnapshot } = await shell('saveManager');

const RECORDED_AT = '2026-12-04T12:00:00.000Z';
const ACCOUNT = 'account.w1b2.reward';
const SOUNDINGS = 'quest.ashen_reef_survey';
const SWORN_TASK = 'achievement.character.sworn_task';
const CONTRACT_ROLL = 'achievement.account.contract_roll';
const QUEST_METRIC = 'account.quests.completed_total';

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
  }, ACCOUNT);
}

function source(snapshot, revision) {
  return { accountId: snapshot.accountId, campaignId: snapshot.campaignIdentity.campaignId,
    continuityId: snapshot.campaignIdentity.continuityId, artifactId: `artifact.w1b2.reward.${revision}`,
    publicationId: `publication.w1b2.reward.${revision}`, revision };
}

function doWork(snapshot, kind, revision) {
  const { accountId, campaignId, continuityId, artifactId, publicationId } = source(snapshot, revision);
  const binding = { accountId, accountGeneration: 1, worldInstanceId: 'world.instance.w1b2.reward',
    characterId: snapshot.playerState.playerId, campaignId, continuityId, slotId: 'slot-1',
    slotGenerationId: 'slot.w1b2.reward' };
  const result = executeNativeClearQuay(snapshot, { binding, opening: 'ordinary-starfall-v1', posture: 'ready',
    head: { artifactId, publicationId, worldRevision: revision, campaignRevision: revision, accountRevision: revision + 1 } }, {
    kind, occurrenceId: clearQuayOccurrenceId(binding), termsVersion: 1,
    publicationId: `world.save.12345678-1234-4123-8123-${String(revision).padStart(12, '0')}`,
  });
  assert.equal(result.status, 'accepted', result.code);
  return result.snapshot;
}

function paidClearQuay(snapshot) {
  return doWork(doWork(snapshot, 'accept', 1), 'complete', 2);
}

function evaluated(snapshot, account, recordedAt = RECORDED_AT) {
  const result = evaluateAchievementProgress(snapshot, account, { slotId: 'slot-1', touchHistory: true, recordedAt });
  assert.deepEqual(prepareCharacterAchievementProgress(snapshot, recordedAt).snapshot, result.nextSnapshot,
    'character-only historical projection must equal the live account-aware projection');
  return result;
}

function hasAchievement(achievements, id) {
  return achievements.unlocked.some(entry => entry.achievementId === id);
}

test('paid Clear Quay survives actual Save-time character projection without earning a quest achievement', async () => {
  const initial = founder();
  const paid = paidClearQuay(initial);
  const occurrence = paid.nativeClearQuay.occurrenceId;
  const profile = createDefaultAccountProfileState({ accountId: ACCOUNT, createdAt: RECORDED_AT });
  const before = evaluated(initial, profile);
  const saving = evaluated(paid, before.nextAccountProfile);
  const publication = await buildNativeGearArtifactPublication(paid, 'slot-1', {
    artifactId: 'artifact.w1b2.reward.first', publicationId: 'publication.w1b2.reward.first',
    generationId: 'generation.w1b2.reward.first', savedAt: RECORDED_AT,
  });
  const stored = await readNativeFreshSaveSnapshot(JSON.parse(publication.artifactRaw).snapshot);
  assert.deepEqual(stored.playerState.completedQuestIds, [occurrence]);
  assert.deepEqual(stored.sessionState.questJournal.find(row => row.id === occurrence),
    paid.sessionState.questJournal.find(row => row.id === occurrence));
  assert.deepEqual(stored.nativeClearQuay, paid.nativeClearQuay);
  assert.equal(stored.playerState.currency.copper - initial.playerState.currency.copper, 9);
  assert.equal(hasAchievement(stored.playerState.achievements, SWORN_TASK), false);
  assert.equal(hasAchievement(saving.nextSnapshot.playerState.achievements, SWORN_TASK), false);
  assert.equal(saving.nextAccountProfile.achievements.cumulativeMetrics[QUEST_METRIC], 0);
  assert.deepEqual(saving.nextAccountProfile.legacy, before.nextAccountProfile.legacy);
  const later = evaluated(stored, saving.nextAccountProfile, '2026-12-04T12:01:00.000Z');
  assert.equal(later.nextAccountProfile.achievements.cumulativeMetrics[QUEST_METRIC], 0);
  assert.equal(later.nextAccountProfile.history.runRecords[0].lastSeenAt, '2026-12-04T12:01:00.000Z');
  assert.deepEqual(later.nextAccountProfile.legacy, before.nextAccountProfile.legacy);
});

test('only the validated paid occurrence is exempt at the Contract Roll threshold', () => {
  const initial = founder();
  initial.playerState.completedQuestIds = ['quest.fixture.prior.one', 'quest.fixture.prior.two'];
  const prior = evaluated(initial, createDefaultAccountProfileState({ accountId: ACCOUNT, createdAt: RECORDED_AT }));
  assert.equal(prior.nextAccountProfile.achievements.cumulativeMetrics[QUEST_METRIC], 2);
  assert.equal(hasAchievement(prior.nextSnapshot.playerState.achievements, SWORN_TASK), true);

  const paid = paidClearQuay(prior.nextSnapshot);
  const ignored = evaluated(paid, prior.nextAccountProfile);
  assert.deepEqual({
    completed: ignored.nextAccountProfile.achievements.cumulativeMetrics[QUEST_METRIC],
    contractRoll: hasAchievement(ignored.nextAccountProfile.achievements, CONTRACT_ROLL),
    legacyPoints: ignored.nextAccountProfile.legacy.legacyPoints - prior.nextAccountProfile.legacy.legacyPoints,
  }, { completed: 2, contractRoll: false, legacyPoints: 0 });
  assert.equal(ignored.nextAccountProfile.achievements.characterMetricHighWaterMarks[paid.playerState.playerId][QUEST_METRIC], 2);
  assert.deepEqual(ignored.nextAccountProfile.legacy, prior.nextAccountProfile.legacy);

  const next = structuredClone(ignored.nextSnapshot);
  next.playerState.completedQuestIds.push('quest.fixture.ordinary.third');
  const rewarded = evaluated(next, ignored.nextAccountProfile);
  assert.equal(rewarded.nextAccountProfile.achievements.cumulativeMetrics[QUEST_METRIC], 3);
  assert.equal(hasAchievement(rewarded.nextAccountProfile.achievements, CONTRACT_ROLL), true);
  assert.equal(rewarded.nextAccountProfile.legacy.legacyPoints - prior.nextAccountProfile.legacy.legacyPoints, 4);
  const retry = evaluated(rewarded.nextSnapshot, rewarded.nextAccountProfile);
  assert.deepEqual(retry.nextAccountProfile.legacy, rewarded.nextAccountProfile.legacy);

  // The exempt entry must be positively identified by the native paid evidence and exact journal.
  const malformed = structuredClone(paid);
  malformed.nativeClearQuay.result.walletAfter.copper += 1;
  assert.equal(evaluated(malformed, prior.nextAccountProfile).nextAccountProfile.achievements.cumulativeMetrics[QUEST_METRIC], 3);
});

function selected(snapshot, revision) {
  const retained = source(snapshot, revision);
  const control = createCampaignSessionControl({ ...retained, sourceSnapshot: snapshot,
    artifactRevision: revision, headArtifactId: retained.artifactId, headRevision: revision });
  return createNativeSelectedSession({ snapshot, control, sourceSlotId: 'slot-1', accountRevision: revision + 1 });
}

function finishSoundings(initial) {
  let revision = 8;
  let session = selected(initial, revision);
  const quest = applyNativeSelectedQuest(session, createNativeSelectedQuestCommand(session, SOUNDINGS));
  assert.equal(quest.status, 'accepted', quest.reason);
  const survey = applyNativeSelectedTravel(quest.session, createNativeSelectedTravelCommand(quest.session, 'location.ashen_reef'));
  assert.equal(survey.status, 'accepted', survey.reason);
  let snapshot = survey.session.snapshot;
  for (let stage = 1; stage <= 4; stage++) {
    const identity = source(snapshot, ++revision);
    const prepared = prepareNativeSurveySource(snapshot, identity);
    assert.equal(prepared.accepted, true, prepared.reason);
    snapshot = commitNativeSurveyShift({ snapshot, sourceIdentity: identity, witness: prepared.witness },
      `survey_request.12345678-1234-4123-8123-123456789ab${stage}`).snapshot;
  }
  session = selected(snapshot, ++revision);
  const returned = applyNativeSelectedTravel(session, createNativeSelectedTravelCommand(session, 'settlement.starfall_port'));
  assert.equal(returned.status, 'accepted', returned.reason);
  snapshot = returned.session.snapshot;
  return executeNativeSoundingsTurnIn(snapshot, { ...source(snapshot, ++revision), slotId: 'slot-1' },
    'soundings_turn_in_request.12345678-1234-4123-8123-123456789abc').snapshot;
}

test('ordinary Soundings still earns its achievement and five gold in both payment orders', () => {
  for (const workFirst of [true, false]) {
    const initial = founder();
    const profile = createDefaultAccountProfileState({ accountId: ACCOUNT, createdAt: RECORDED_AT });
    const beforeSoundings = workFirst ? paidClearQuay(initial) : initial;
    const first = evaluated(beforeSoundings, profile);
    const soundings = finishSoundings(first.nextSnapshot);
    const paid = workFirst ? soundings : paidClearQuay(soundings);
    const result = evaluated(paid, first.nextAccountProfile);
    assert.deepEqual(result.nextSnapshot.playerState.currency, { gold: initial.playerState.currency.gold + 5,
      silver: initial.playerState.currency.silver, copper: initial.playerState.currency.copper + 9 });
    assert.deepEqual(result.nextSnapshot.nativeSoundingsTurnIn, soundings.nativeSoundingsTurnIn);
    assert.equal(result.nextAccountProfile.achievements.cumulativeMetrics[QUEST_METRIC], 1);
    assert.equal(hasAchievement(result.nextSnapshot.playerState.achievements, SWORN_TASK), true);
    assert.equal(hasAchievement(result.nextAccountProfile.achievements, CONTRACT_ROLL), false);
  }
});
