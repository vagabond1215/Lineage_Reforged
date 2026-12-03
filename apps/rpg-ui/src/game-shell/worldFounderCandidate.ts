import { createAuthorityId } from '../../../../packages/engines/game-engine/src/campaign-rules.js';
import { resolveLegacyPreparationSelection } from '../../../../packages/engines/game-engine/src/legacy-unlocks.js';
import { createInitialClock } from '../../../../packages/shared/time/src/index.js';
import { CampaignStoreError } from './campaignIndexedDbStore.js';
import { createDefaultCharacterCreationFormState } from './characterCreationForm.js';
import type { CleanEpochAccountRecord, CleanEpochAttemptRecord } from './cleanEpochAccountStore.js';
import { buildNewCampaignAttemptInputFingerprint } from './newCampaignAttemptCoordinator.js';
import { createNativeNewGameSnapshot } from './nativeNewGameSnapshot.js';
import { buildNativeGearArtifactPublication, isStoredNativeGearEnvelope } from './saveManager.js';
import { isManualSaveSlotId } from './state.js';
import {
  WORLD_FOUNDER_ATTEMPT_PREFIX, WORLD_FOUNDER_OPENING, WORLD_FOUNDER_START,
  type WorldFounderIntent, type WorldFounderRequest,
} from './worldFounderContract.js';

const formKeys = Object.keys(createDefaultCharacterCreationFormState('slot-1'));

export function normalizeWorldFounderRequest(input: WorldFounderRequest) {
  if (!input || typeof input.entryIntentId !== 'string' || !/^world\.founder\.[a-zA-Z0-9._-]{1,100}$/.test(input.entryIntentId) ||
      input.opening !== WORLD_FOUNDER_OPENING)
    throw new CampaignStoreError('invalid_record', 'The founder intent or ordinary opening is invalid.');
  const { form } = input;
  if (!form || Object.keys(form).length !== formKeys.length ||
      formKeys.some(key => !Object.prototype.hasOwnProperty.call(form, key) ||
        (key !== 'startingBundleChoiceSelections' && typeof form[key as keyof typeof form] !== 'string')) ||
      !form.startingBundleChoiceSelections || Object.getPrototypeOf(form.startingBundleChoiceSelections) !== Object.prototype ||
      Object.values(form.startingBundleChoiceSelections).some(value => typeof value !== 'string'))
    throw new CampaignStoreError('invalid_record', 'The native founder form is incomplete or malformed.');
  if (form.continentId !== WORLD_FOUNDER_START.continentId || form.regionId !== WORLD_FOUNDER_START.regionId ||
      form.startingSettlementId !== WORLD_FOUNDER_START.startingSettlementId ||
      form.sourceRunId.trim() || !isManualSaveSlotId(form.saveSlotId))
    throw new CampaignStoreError('conflict', 'This founder requires the ordinary Starfall Port opening and a manual Save destination.');
  const request: WorldFounderRequest = {
    worldInstanceId: input.worldInstanceId, expectedAccountGeneration: input.expectedAccountGeneration,
    expectedWorldRevision: input.expectedWorldRevision, sourceFingerprint: input.sourceFingerprint,
    projectionFingerprint: input.projectionFingerprint, entryIntentId: input.entryIntentId, opening: input.opening,
    form: { ...form, playerName: form.playerName.trim(), sourceRunId: '',
      startingBundleChoiceSelections: { ...form.startingBundleChoiceSelections } },
  };
  return { request, inputFingerprint: WORLD_FOUNDER_ATTEMPT_PREFIX + buildNewCampaignAttemptInputFingerprint(request) };
}

export async function buildWorldFounderIntent(
  normalized: ReturnType<typeof normalizeWorldFounderRequest>, account: CleanEpochAccountRecord,
): Promise<WorldFounderIntent> {
  const { request, inputFingerprint } = normalized;
  const { form } = request;
  const selection = resolveLegacyPreparationSelection(account.profile);
  const createdAt = new Date().toISOString();
  const snapshot = createNativeNewGameSnapshot(form, account.accountId, {
    accountProfile: account.profile, appliedLegacyPreparationIds: selection.selectedUnlockIds,
    appliedLegacyPreparationChoices: selection.selectedChoicePayloads,
  });
  if (snapshot.playerState.location?.settlementId !== WORLD_FOUNDER_START.startingSettlementId ||
      snapshot.playerState.regionId !== WORLD_FOUNDER_START.regionId ||
      snapshot.capturedAtTick !== 0 || JSON.stringify(snapshot.clock) !== JSON.stringify(createInitialClock()))
    throw new CampaignStoreError('invalid_record', 'The native founder did not start at the supported location and clock.');
  const publication = await buildNativeGearArtifactPublication(snapshot, form.saveSlotId, {
    artifactId: createAuthorityId('artifact'), generationId: createAuthorityId('generation'),
    publicationId: createAuthorityId('publication'), savedAt: createdAt, expectedHead: null, expectedSlotAddress: null,
  });
  const envelope: unknown = JSON.parse(publication.artifactRaw);
  if (!isStoredNativeGearEnvelope(envelope))
    throw new CampaignStoreError('invalid_record', 'The native founder artifact failed admission.');
  const projected = JSON.parse(envelope.snapshot) as typeof snapshot;
  const coreFingerprint = JSON.stringify({ slotId: form.saveSlotId, capturedAtTick: projected.capturedAtTick,
    characterAchievementIds: projected.playerState.achievements.unlocked.map(entry => entry.achievementId) });
  const preparationFingerprint = JSON.stringify({ selectedPreparationUnlockIds: selection.selectedUnlockIds,
    selectedPreparationChoicePayloads: selection.selectedChoicePayloads, sourceRunId: null });
  const attempt: CleanEpochAttemptRecord = {
    version: 1, status: 'prepared', accountId: account.accountId, slotId: form.saveSlotId,
    campaignId: envelope.campaignId, attemptId: createAuthorityId('new_campaign_attempt'),
    expectedAccountRevision: account.revision, expectedHead: null, inputFingerprint, snapshotRaw: envelope.snapshot,
    consumerPlans: [
      ...(['active_history', 'account_achievements', 'legacy_rewards', 'last_played'] as const)
        .map(kind => ({ kind, payloadFingerprint: coreFingerprint })),
      { kind: 'preparation_consumption', payloadFingerprint: preparationFingerprint },
    ],
    createdAt,
  };
  return {
    entryIntentId: request.entryIntentId, opening: request.opening, attempt, publication,
    slotGenerationId: createAuthorityId('slot'), characterId: envelope.characterId,
    campaignId: envelope.campaignId, continuityId: envelope.continuityId,
  };
}
