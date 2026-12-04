import { prepareCharacterAchievementProgress } from '../../../../packages/engines/game-engine/src/achievements.js';
import { createCampaignSessionControl } from '../../../../packages/engines/game-engine/src/campaign-session.js';
import { isNativeTargetCampaignSnapshot, type NativeFreshCampaignSnapshot } from '../../../../packages/engines/game-engine/src/native-campaign-rules.js';
import { executeNativeClearQuay, type NativeClearQuayOwnerSource } from '../../../../packages/engines/game-engine/src/native-clear-quay.js';
import { hasExactClearQuayFields, isClearQuayBinding, isClearQuayRequestPublication, isClearQuaySource,
  sameClearQuayBinding, type NativeClearQuayBinding } from '../../../../packages/engines/game-engine/src/native-clear-quay-record.js';
import { executeNativeSoundingsTurnIn } from '../../../../packages/engines/game-engine/src/native-soundings-turn-in.js';
import { commitNativeSurveyShift } from '../../../../packages/engines/game-engine/src/native-survey-ledger.js';
import { prepareNativeSurveySource } from '../../../../packages/engines/game-engine/src/native-survey-source.js';
import { getCurrentPlayerTravelLocationId } from '../../../../packages/engines/game-engine/src/player-travel-rules.js';
import { soundingsSha256 } from '../../../../packages/engines/game-engine/src/soundings-fingerprint.js';
import type { SaveSnapshot } from '../../../../packages/shared/types/src/index.js';
import { admitNativeSelectedMutation, applyNativeSelectedQuest, applyNativeSelectedTravel,
  createNativeSelectedQuestCommand, createNativeSelectedTravelCommand } from './nativeSelectedGameplay.js';
import type { NativeSelectedSession } from './nativeSelectedSession.js';
import { buildSaveMetadata, isStoredNativeGearEnvelope, type StoredNativeGearEnvelope } from './saveManager.js';
import type { SaveSlotId } from './state.js';
import type { SoundingsWorldAction, WorldProgressAction, WorldProgressRequest } from './worldGameplayProgress.js';

export const WORLD_WORK_PREFIX = 'world.work.v1:';
export const SOUNDINGS_QUEST = 'quest.ashen_reef_survey';
export const SOUNDINGS_REEF = 'location.ashen_reef';
export const SOUNDINGS_PORT = 'settlement.starfall_port';

export function canStageSoundingsWorldAction(snapshot: SaveSnapshot, action: WorldProgressAction): boolean {
  const location = getCurrentPlayerTravelLocationId(snapshot);
  const questActive = snapshot.playerState.activeQuestIds.includes(SOUNDINGS_QUEST);
  const shifts = 'nativeSurvey' in snapshot ? (snapshot.nativeSurvey as { results: unknown[] } | undefined)?.results.length ?? 0 : 0;
  if (action.kind === 'quest') return action.id === SOUNDINGS_QUEST && location === SOUNDINGS_PORT;
  if (action.kind === 'travel') return questActive &&
    ((location === SOUNDINGS_PORT && action.id === SOUNDINGS_REEF && shifts < 4) ||
      (location === SOUNDINGS_REEF && action.id === SOUNDINGS_PORT && shifts === 4));
  if (action.kind === 'survey') return questActive && location === SOUNDINGS_REEF && shifts < 4;
  return action.kind === 'turn_in' && questActive && location === SOUNDINGS_PORT && shifts === 4;
}

function data(value: unknown, key: string): unknown {
  if (typeof value !== 'object' || value === null) return undefined;
  const descriptor = Object.getOwnPropertyDescriptor(value, key);
  return descriptor?.enumerable && 'value' in descriptor ? descriptor.value : undefined;
}

function identity(value: unknown): value is string {
  return typeof value === 'string' && /^[a-zA-Z0-9_.:-]{1,160}$/.test(value);
}

function positive(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value > 0;
}

function captureAction(input: unknown, publicationId: string): { value: WorldProgressAction; strict: boolean } | null {
  const kind = data(input, 'kind');
  if (kind === 'quest' || kind === 'travel') {
    const id = data(input, 'id');
    return identity(id) ? { value: { kind, id }, strict: hasExactClearQuayFields(input, ['kind', 'id']) } : null;
  }
  if (kind === 'survey' || kind === 'turn_in')
    return { value: { kind }, strict: hasExactClearQuayFields(input, ['kind']) };
  if (kind !== 'clear_quay' || !hasExactClearQuayFields(input, ['kind', 'command'])) return null;
  const command = input.command;
  if (!hasExactClearQuayFields(command, ['kind', 'occurrenceId', 'termsVersion', 'publicationId']) ||
      (command.kind !== 'accept' && command.kind !== 'withdraw' && command.kind !== 'complete') ||
      typeof command.occurrenceId !== 'string' || !/^quest\.starfall_clear_quay\.[a-f0-9]{64}$/.test(command.occurrenceId) ||
      command.termsVersion !== 1 || command.publicationId !== publicationId) return null;
  return { value: { kind, command: { kind: command.kind, occurrenceId: command.occurrenceId,
    termsVersion: 1, publicationId } }, strict: true };
}

/** Select data properties before any clone, serialization or asynchronous authority read. */
export function captureWorldWorkRequest(input: unknown): { request: WorldProgressRequest; strict: boolean } | null {
  const fields = ['publicationId', 'worldRevision', 'characterId', 'artifactId', 'sourcePublicationId',
    'accountRevision', 'action'];
  const publicationId = data(input, 'publicationId');
  const worldRevision = data(input, 'worldRevision');
  const characterId = data(input, 'characterId');
  const artifactId = data(input, 'artifactId');
  const sourcePublicationId = data(input, 'sourcePublicationId');
  const accountRevision = data(input, 'accountRevision');
  if (!isClearQuayRequestPublication(publicationId) || !positive(worldRevision) || !identity(characterId) ||
      !identity(artifactId) || !identity(sourcePublicationId) || !positive(accountRevision)) return null;
  const action = captureAction(data(input, 'action'), publicationId);
  if (!action) return null;
  const strict = action.strict && hasExactClearQuayFields(input, fields);
  if (action.value.kind === 'clear_quay' && !strict) return null;
  return { request: { publicationId, worldRevision, characterId, artifactId, sourcePublicationId,
    accountRevision, action: action.value }, strict };
}

export type WorldWorkWitness = {
  binding: NativeClearQuayBinding;
  request: WorldProgressRequest;
  sourceDigest: string;
};

function bindingValues(binding: NativeClearQuayBinding) {
  return [binding.accountId, binding.accountGeneration, binding.worldInstanceId, binding.characterId,
    binding.campaignId, binding.continuityId, binding.slotId, binding.slotGenerationId];
}

export function encodeWorldWorkWitness(binding: NativeClearQuayBinding, request: WorldProgressRequest, sourceDigest: string): string {
  const { action } = request;
  const fields = action.kind === 'clear_quay' ? [action.kind, action.command.kind, action.command.occurrenceId,
    action.command.termsVersion, action.command.publicationId] : 'id' in action ? [action.kind, action.id] : [action.kind];
  return WORLD_WORK_PREFIX + JSON.stringify([bindingValues(binding), request.publicationId,
    request.worldRevision, request.characterId, request.artifactId, request.sourcePublicationId,
    request.accountRevision, fields, sourceDigest]);
}

export function decodeWorldWorkWitness(raw: unknown): WorldWorkWitness | null {
  if (typeof raw !== 'string' || !raw.startsWith(WORLD_WORK_PREFIX) || raw.length > 4096) return null;
  try {
    const parts: unknown = JSON.parse(raw.slice(WORLD_WORK_PREFIX.length));
    if (!Array.isArray(parts) || parts.length !== 9) return null;
    const [scope, publicationId, worldRevision, characterId, artifactId, sourcePublicationId,
      accountRevision, fields, sourceDigest] = parts;
    if (!Array.isArray(scope) || scope.length !== 8 || !Array.isArray(fields) ||
        typeof sourceDigest !== 'string' || !/^[a-f0-9]{64}$/.test(sourceDigest)) return null;
    const [accountId, accountGeneration, worldInstanceId, boundCharacter, campaignId, continuityId, slotId, slotGenerationId] = scope;
    const binding = { accountId, accountGeneration, worldInstanceId, characterId: boundCharacter,
      campaignId, continuityId, slotId, slotGenerationId };
    const [kind, p1, p2, p3, p4] = fields;
    const action = kind === 'clear_quay' ? { kind, command: { kind: p1, occurrenceId: p2, termsVersion: p3, publicationId: p4 } }
      : kind === 'quest' || kind === 'travel' ? { kind, id: p1 } : { kind };
    const captured = captureWorldWorkRequest({ publicationId, worldRevision, characterId, artifactId,
      sourcePublicationId, accountRevision, action });
    if (!isClearQuayBinding(binding) || captured?.strict !== true || characterId !== boundCharacter ||
        encodeWorldWorkWitness(binding, captured.request, sourceDigest) !== raw) return null;
    return { binding, request: captured.request, sourceDigest };
  } catch { return null; }
}

function invalid(message: string): never { throw new Error(message); }

function stageSoundings(session: NativeSelectedSession, action: SoundingsWorldAction, publicationId: string) {
  if (!canStageSoundingsWorldAction(session.snapshot as unknown as SaveSnapshot, action))
    return invalid('Soundings action is unavailable from the retained World source.');
  if (action.kind === 'quest') return applyNativeSelectedQuest(session, createNativeSelectedQuestCommand(session, action.id));
  if (action.kind === 'travel') return applyNativeSelectedTravel(session, createNativeSelectedTravelCommand(session, action.id));
  const control = session.control;
  const identity = { accountId: control.accountId, campaignId: control.campaignId, continuityId: control.loadedContinuityId,
    artifactId: control.loadedArtifactId, publicationId: control.loadedPublicationId, revision: control.loadedHeadRevision };
  const id = publicationId.slice('world.save.'.length);
  if (action.kind === 'turn_in') {
    const requestId = `soundings_turn_in_request.${id}`;
    const result = executeNativeSoundingsTurnIn(session.snapshot, { ...identity, slotId: session.sourceSlotId }, requestId);
    return admitNativeSelectedMutation(session, `mutation.native.soundings.${requestId}`, result.snapshot);
  }
  const requestId = `survey_request.${id}`;
  const prepared = prepareNativeSurveySource(session.snapshot, identity);
  if (!prepared.accepted) return invalid(prepared.code);
  const result = commitNativeSurveyShift({ snapshot: session.snapshot, sourceIdentity: identity, witness: prepared.witness }, requestId);
  return admitNativeSelectedMutation(session, `mutation.native.survey.${requestId}`, result.snapshot);
}

/** The exact retained artifact supplies every gameplay input. No live profile or storage reads. */
export function stageWorldWork(sourceRaw: string, binding: NativeClearQuayBinding, request: WorldProgressRequest): NativeSelectedSession {
  const envelope = readWorkEnvelope(sourceRaw);
  const snapshot = readWorkSnapshot(envelope);
  if (!matchesBinding(envelope, binding) || envelope.artifactId !== request.artifactId ||
      envelope.publicationId !== request.sourcePublicationId || envelope.headRevision !== request.worldRevision ||
      request.characterId !== binding.characterId || request.publicationId === request.sourcePublicationId)
    return invalid('World work request disagrees with its retained source.');
  const control = createCampaignSessionControl({ accountId: binding.accountId, campaignId: binding.campaignId,
    artifactId: envelope.artifactId, publicationId: envelope.publicationId, artifactRevision: envelope.headRevision,
    continuityId: binding.continuityId, headArtifactId: envelope.artifactId, headRevision: envelope.headRevision,
    sourceSnapshot: snapshot }) as NativeSelectedSession['control'];
  const session: NativeSelectedSession = { snapshot, control, sourceSlotId: binding.slotId as SaveSlotId,
    accountRevision: request.accountRevision, sourceAddress: { artifactId: envelope.artifactId, publicationId: envelope.publicationId } };
  const { action } = request;
  if (action.kind !== 'clear_quay' && !snapshot.nativeClearQuay) return invalid('Tagged Soundings requires retained work.');
  if (action.kind === 'clear_quay') {
    const owner: NativeClearQuayOwnerSource = { binding, opening: 'ordinary-starfall-v1', posture: 'ready',
      head: { artifactId: envelope.artifactId, publicationId: envelope.publicationId, worldRevision: request.worldRevision,
        campaignRevision: envelope.headRevision, accountRevision: request.accountRevision } };
    if (!isClearQuaySource(owner.head)) return invalid('World work source identity is invalid.');
    const result = executeNativeClearQuay(snapshot, owner, action.command);
    if (result.status !== 'accepted') return invalid(result.code);
    const admitted = admitNativeSelectedMutation(session, `mutation.native.clear_quay.${request.publicationId}`, result.snapshot);
    if (admitted.status !== 'accepted') return invalid(admitted.reason ?? 'Clear Quay mutation was refused.');
    return admitted.session;
  }
  const admitted = stageSoundings(session, action, request.publicationId);
  if (admitted.status !== 'accepted') return invalid(admitted.reason ?? 'Soundings mutation was refused.');
  return admitted.session;
}

export function projectWorldWork(snapshot: NativeFreshCampaignSnapshot, savedAt: string): SaveSnapshot {
  return prepareCharacterAchievementProgress(snapshot as unknown as SaveSnapshot, savedAt).snapshot;
}

function readWorkEnvelope(raw: string): StoredNativeGearEnvelope {
  const envelope: unknown = JSON.parse(raw);
  if (!isStoredNativeGearEnvelope(envelope) || envelope.terminal) return invalid('World work requires an open native artifact.');
  return envelope;
}

function readWorkSnapshot(envelope: StoredNativeGearEnvelope): NativeFreshCampaignSnapshot {
  const snapshot: unknown = JSON.parse(envelope.snapshot);
  if (!isNativeTargetCampaignSnapshot(snapshot)) return invalid('World work artifact has an invalid native snapshot.');
  return snapshot;
}

function matchesBinding(envelope: StoredNativeGearEnvelope, binding: NativeClearQuayBinding): boolean {
  return envelope.accountId === binding.accountId && envelope.slotId === binding.slotId &&
    envelope.campaignId === binding.campaignId && envelope.characterId === binding.characterId &&
    envelope.continuityId === binding.continuityId;
}

export function worldWorkEvidence(binding: NativeClearQuayBinding, request: WorldProgressRequest, sourceRaw: string): string {
  return encodeWorldWorkWitness(binding, request, soundingsSha256(sourceRaw));
}

export function verifyWorldWorkTransition(raw: string, binding: NativeClearQuayBinding, sourceRaw: string,
  targetRaw: string): WorldWorkWitness {
  const witness = decodeWorldWorkWitness(raw);
  if (!witness || !sameClearQuayBinding(witness.binding, binding) || witness.sourceDigest !== soundingsSha256(sourceRaw))
    return invalid('World work witness differs from its retained source.');
  const target = readWorkEnvelope(targetRaw);
  const { request } = witness;
  if (!matchesBinding(target, binding) || target.headRevision !== request.worldRevision + 1 ||
      target.publicationId !== request.publicationId || !Number.isFinite(Date.parse(target.savedAt)))
    return invalid('World work target does not match the witnessed publication.');
  const staged = stageWorldWork(sourceRaw, binding, request);
  const projected = projectWorldWork(staged.snapshot, target.savedAt);
  const metadata = { ...buildSaveMetadata(target.slotId as SaveSlotId, projected),
    lastSavedAt: target.savedAt, snapshotVersion: 'lineage.save_snapshot.v3' };
  if (!staged.snapshot.nativeClearQuay || JSON.stringify(projected) !== target.snapshot ||
      JSON.stringify(metadata) !== JSON.stringify(target.metadata))
    return invalid('World work target differs from deterministic retained-source replay.');
  return witness;
}

/** Used to notice even a stripped current head when earlier artifacts still carry work. */
export function artifactHasWorldWork(raw: string): boolean {
  const envelope = JSON.parse(raw);
  return envelope.version === 8 && Object.prototype.hasOwnProperty.call(JSON.parse(envelope.snapshot), 'nativeClearQuay');
}

type Row = Record<string, unknown>;
function record(value: unknown): Row {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return invalid('World work graph row is missing.');
  return value as Row;
}

function currentArtifact(raw: unknown, binding: NativeClearQuayBinding) {
  const row = record(raw);
  if (typeof row.raw !== 'string') return invalid('World work artifact bytes are missing.');
  const envelope = readWorkEnvelope(row.raw);
  if (!matchesBinding(envelope, binding) || row.version !== 1 || row.accountId !== envelope.accountId ||
      row.campaignId !== envelope.campaignId || row.slotId !== envelope.slotId || row.artifactId !== envelope.artifactId ||
      row.generationId !== envelope.generationId || row.publicationId !== envelope.publicationId || row.headRevision !== envelope.headRevision)
    return invalid('World work artifact row differs from its envelope.');
  return { raw: row.raw, envelope };
}

function tagged(value: unknown): boolean {
  return typeof value === 'string' && value.startsWith(WORLD_WORK_PREFIX);
}

/** Checks real stored rows. Legacy campaigns without any work marker retain their existing validators. */
export function verifyWorldWorkHistory(rawHead: unknown, rawPointer: unknown, rawAccount: unknown,
  artifacts: unknown[], recoveries: unknown[], rawControl: unknown): void {
  const progress = data(rawHead, 'progress');
  const workEvidence = tagged(data(progress, 'inputFingerprint')) ||
    recoveries.some(raw => Object.prototype.hasOwnProperty.call(raw, 'worldWorkWitness')) ||
    artifacts.some(row => { const raw = data(row, 'raw'); return typeof raw === 'string' && artifactHasWorldWork(raw); });
  if (!workEvidence) return;
  const head = record(rawHead);
  const intent = record(head.intent);
  const pointer = record(rawPointer);
  const account = record(rawAccount);
  const control = record(rawControl);
  const clock = record(head.clock);
  const attempt = record(intent.attempt);
  const binding = { accountId: head.accountId, accountGeneration: head.accountLifecycleGeneration,
    worldInstanceId: head.worldInstanceId, characterId: intent.characterId, campaignId: intent.campaignId,
    continuityId: intent.continuityId, slotId: attempt.slotId, slotGenerationId: pointer.slotGenerationId };
  if (!isClearQuayBinding(binding) || head.status !== 'published' || head.version !== 2 || intent.opening !== 'ordinary-starfall-v1' ||
      intent.slotGenerationId !== binding.slotGenerationId || attempt.campaignId !== binding.campaignId ||
      pointer.status !== 'published' || pointer.accountId !== binding.accountId || pointer.campaignId !== binding.campaignId ||
      pointer.slotId !== binding.slotId || pointer.attemptId !== attempt.attemptId ||
      account.accountId !== binding.accountId || (account.lifecycleGeneration ?? 1) !== binding.accountGeneration ||
      control.accountId !== binding.accountId || control.campaignId !== binding.campaignId || control.closed !== false ||
      !positive(head.revision) || head.revision !== control.headRevision ||
      artifacts.length !== head.revision || recoveries.length !== head.revision - 1 || !tagged(data(progress, 'inputFingerprint')))
    return invalid('Retained work has no matching World, account, slot and campaign chain.');
  const timeline = new Map<number, ReturnType<typeof currentArtifact>>();
  for (const row of artifacts) {
    const artifact = currentArtifact(row, binding);
    const revision = artifact.envelope.headRevision;
    if (!positive(revision) || revision > head.revision || timeline.has(revision))
      return invalid('World work artifact revisions are incomplete or duplicated.');
    timeline.set(revision, artifact);
  }
  const transitions = new Map<number, Row>();
  for (const raw of recoveries) {
    const row = record(raw);
    if (!positive(row.headRevision) || row.headRevision < 2 || row.headRevision > head.revision || transitions.has(row.headRevision))
      return invalid('World work recovery revisions are incomplete or duplicated.');
    transitions.set(row.headRevision, row);
  }
  const first = timeline.get(1)!;
  if (first.raw !== data(intent.publication, 'artifactRaw') || artifactHasWorldWork(first.raw))
    return invalid('The original World founder cannot contain work evidence.');
  const profile = record(account.profile);
  const receipts = profile.campaignPublicationReceipts;
  if (!Array.isArray(receipts) || !positive(account.revision)) return invalid('World work consumers are missing.');
  let sawWork = false;
  let previousAccountRevision = 0;
  for (let revision = 2; revision <= head.revision; revision++) {
    const prior = timeline.get(revision - 1)!;
    const target = timeline.get(revision)!;
    const recovery = transitions.get(revision)!;
    const expected = record(recovery.expectedHead);
    const address = record(recovery.expectedSlotAddress);
    if (!positive(recovery.expectedAccountRevision) || recovery.expectedAccountRevision < previousAccountRevision ||
        recovery.completedAccountRevision !== recovery.expectedAccountRevision + 1 || recovery.completedAccountRevision > account.revision ||
        recovery.status !== 'consumers_completed' || recovery.accountId !== binding.accountId || recovery.campaignId !== binding.campaignId ||
        recovery.slotId !== binding.slotId || recovery.sourceSlotId !== binding.slotId ||
        recovery.sourceArtifactId !== prior.envelope.artifactId || recovery.sourcePublicationId !== prior.envelope.publicationId ||
        expected.artifactId !== prior.envelope.artifactId || expected.publicationId !== prior.envelope.publicationId || expected.revision !== revision - 1 ||
        address.artifactId !== prior.envelope.artifactId || address.publicationId !== prior.envelope.publicationId ||
        recovery.sourceSnapshotRaw !== prior.envelope.snapshot || recovery.envelopeRaw !== target.raw ||
        recovery.artifactId !== target.envelope.artifactId || recovery.publicationId !== target.envelope.publicationId ||
        recovery.generationId !== target.envelope.generationId || recovery.createdAt !== target.envelope.savedAt)
      return invalid('Retained World work source, recovery or slot edge disagrees.');
    previousAccountRevision = recovery.completedAccountRevision as number;
    const targetHasWork = artifactHasWorldWork(target.raw);
    if (sawWork && !targetHasWork) return invalid('World work history was removed from a later publication.');
    const evidence = recovery.worldWorkWitness;
    if (!targetHasWork) {
      if (Object.prototype.hasOwnProperty.call(recovery, 'worldWorkWitness')) return invalid('Work witness lacks a work result.');
      continue;
    }
    sawWork = true;
    if (typeof evidence !== 'string') return invalid('World work has no retained command.');
    const witness = verifyWorldWorkTransition(evidence, binding, prior.raw, target.raw);
    if (witness.request.accountRevision !== recovery.expectedAccountRevision)
      return invalid('World work command has a different account source.');
    const snapshot = readWorkSnapshot(target.envelope);
    const plans = ['active_history', 'account_achievements', 'legacy_rewards', 'last_played'];
    const fingerprint = JSON.stringify({ slotId: binding.slotId, capturedAtTick: snapshot.capturedAtTick,
      characterAchievementIds: snapshot.playerState.achievements.unlocked.map(entry => entry.achievementId) });
    const matches = receipts.filter(row => data(row, 'publicationId') === target.envelope.publicationId);
    if (!Array.isArray(recovery.consumerPlans) || recovery.consumerPlans.length !== plans.length || matches.length !== plans.length ||
        JSON.stringify(recovery.completedConsumerKinds) !== JSON.stringify(plans) ||
        plans.some((kind, index) => {
          const plan = recovery.consumerPlans as unknown[];
          return data(plan[index], 'kind') !== kind || data(plan[index], 'payloadFingerprint') !== fingerprint ||
            matches.filter(raw => { const row = record(raw); return row.kind === kind && row.status === 'applied' &&
              row.consumerId === `${target.envelope.publicationId}.consumer.${kind}` && row.campaignId === binding.campaignId &&
              row.continuityId === binding.continuityId && row.characterId === binding.characterId &&
              row.payloadFingerprint === fingerprint && row.appliedAt === target.envelope.savedAt; }).length !== 1;
        })) return invalid('World work lacks exact completed consumer evidence.');
  }
  const latest = timeline.get(head.revision)!;
  const predecessor = timeline.get(head.revision - 1);
  const latestRecovery = transitions.get(head.revision);
  const tick = readWorkSnapshot(latest.envelope).clock.tick;
  if (!sawWork || data(progress, 'artifactId') !== latest.envelope.artifactId ||
      data(progress, 'publicationId') !== latest.envelope.publicationId ||
      data(progress, 'inputFingerprint') !== latestRecovery?.worldWorkWitness ||
      control.headArtifactId !== latest.envelope.artifactId || control.headPublicationId !== latest.envelope.publicationId ||
      control.previousHeadArtifactId !== predecessor?.envelope.artifactId ||
      control.previousHeadPublicationId !== predecessor?.envelope.publicationId || control.updatedAt !== latest.envelope.savedAt ||
      clock.elapsedWorldSeconds !== tick * 3600 || clock.lastAuthoritativeUpdateAt !== latest.envelope.savedAt || clock.paused !== false)
    return invalid('World work head is inconsistent with its last retained replay.');
}
