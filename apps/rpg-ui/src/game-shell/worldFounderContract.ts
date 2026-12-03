import type { CleanEpochAttemptRecord } from './cleanEpochAccountStore.js';
import { CampaignStoreError, type CampaignStorePublication } from './campaignIndexedDbStore.js';
import type { CharacterCreationFormState } from './characterCreationForm.js';
import { isStoredNativeGearEnvelope } from './saveManager.js';
import type { PilotPair } from './world-source/pilot.js';
import { FIRST_WORLD_LOCAL_AREA_TEMPLATE_ID } from './firstWorldCreationContract.js';

export const WORLD_FOUNDER_STORE = 'worldPlayableHeadsV9';
export const WORLD_FOUNDER_START = {
  continentId: 'region.myridian_chain',
  regionId: 'region.starfall_isle',
  startingSettlementId: 'settlement.starfall_port',
  localAreaTemplateId: FIRST_WORLD_LOCAL_AREA_TEMPLATE_ID,
} as const;
export const WORLD_FOUNDER_OPENING = 'ordinary-starfall-v1';
export const WORLD_FOUNDER_ATTEMPT_PREFIX = 'world-founder-v1:';

export type WorldFounderScope = {
  worldInstanceId: string;
  expectedAccountGeneration: number;
  expectedWorldRevision: 0;
  sourceFingerprint: string;
  projectionFingerprint: string;
};

export type WorldFounderRequest = WorldFounderScope & {
  entryIntentId: string;
  opening: typeof WORLD_FOUNDER_OPENING;
  form: CharacterCreationFormState;
};

export type WorldFounderIntent = {
  entryIntentId: string;
  opening: typeof WORLD_FOUNDER_OPENING;
  attempt: CleanEpochAttemptRecord;
  publication: CampaignStorePublication;
  slotGenerationId: string;
  characterId: string;
  campaignId: string;
  continuityId: string;
};

type HeadIdentity = {
  accountId: string;
  accountLifecycleGeneration: number;
  worldInstanceId: string;
  creationIntentId: string;
  sourceFingerprint: string;
  projectionFingerprint: string;
};

type InitialWorldHead = HeadIdentity & { version: 1; clock: PilotPair['world']['clock'] } & (
  | { status: 'empty'; revision: 0; intent: null }
  | { status: 'prepared'; revision: 0; intent: WorldFounderIntent }
  | { status: 'published'; revision: 1; intent: WorldFounderIntent }
);
export type AdvancedWorldHead = HeadIdentity & {
  version: 2;
  status: 'published';
  revision: number;
  intent: WorldFounderIntent;
  clock: { elapsedWorldSeconds: number; paused: false; lastAuthoritativeUpdateAt: string };
  progress: { artifactId: string; publicationId: string; inputFingerprint: string };
};

export type WorldPlayableHead = InitialWorldHead | AdvancedWorldHead;

export function emptyWorldPlayableHead(world: PilotPair['world']): WorldPlayableHead {
  return {
    version: 1,
    accountId: world.accountId,
    accountLifecycleGeneration: world.accountLifecycleGeneration,
    worldInstanceId: world.worldInstanceId,
    creationIntentId: world.creationIntentId,
    sourceFingerprint: world.binding.sourceFingerprint,
    projectionFingerprint: world.projectionFingerprint,
    clock: world.clock,
    revision: 0,
    status: 'empty',
    intent: null,
  };
}

function validIdentity(value: unknown): value is string {
  return typeof value === 'string' && !!value && value.trim() === value;
}

export function founderAttempt(value: Pick<CleanEpochAttemptRecord, 'inputFingerprint'>): boolean {
  return value.inputFingerprint.startsWith(WORLD_FOUNDER_ATTEMPT_PREFIX);
}

export function checkedWorldPlayableHead(pair: PilotPair, rows: unknown[]): WorldPlayableHead {
  const head = rows[0] as WorldPlayableHead | undefined;
  const invalid = () => new CampaignStoreError('invalid_record', 'The playable World head or its founder binding is incomplete.');
  if (rows.length !== 1 || !head || typeof head !== 'object') throw invalid();
  if (head.version !== 1 && head.version !== 2)
    throw new CampaignStoreError('unavailable', 'The playable World head format is incompatible.');
  const genesis = emptyWorldPlayableHead(pair.world);
  if (head.accountId !== genesis.accountId || head.accountLifecycleGeneration !== genesis.accountLifecycleGeneration ||
      head.worldInstanceId !== genesis.worldInstanceId || head.creationIntentId !== genesis.creationIntentId ||
      head.sourceFingerprint !== genesis.sourceFingerprint || head.projectionFingerprint !== genesis.projectionFingerprint)
    throw invalid();
  if (head.version === 2) {
    if (head.status !== 'published' || !Number.isSafeInteger(head.revision) || head.revision < 2 ||
        !head.progress || !validIdentity(head.progress.artifactId) || !validIdentity(head.progress.publicationId) ||
        !validIdentity(head.progress.inputFingerprint) || !head.clock ||
        !Number.isSafeInteger(head.clock.elapsedWorldSeconds) || head.clock.elapsedWorldSeconds < 0 ||
        head.clock.paused !== false || !validIdentity(head.clock.lastAuthoritativeUpdateAt)) throw invalid();
  } else if (JSON.stringify(head.clock) !== JSON.stringify(genesis.clock)) throw invalid();
  if (head.status === 'empty') {
    if (head.revision !== 0 || head.intent !== null) throw invalid();
    return head;
  }
  if (head.version === 1 && (head.status === 'prepared' ? head.revision !== 0 :
      head.status !== 'published' || head.revision !== 1)) throw invalid();
  const intent = head.intent;
  const attempt = intent?.attempt;
  const publication = intent?.publication;
  if (!intent || !validIdentity(intent.entryIntentId) || intent.opening !== WORLD_FOUNDER_OPENING ||
      !validIdentity(intent.slotGenerationId) || !attempt || !publication || !publication.control ||
      typeof attempt.inputFingerprint !== 'string' || !founderAttempt(attempt) ||
      attempt.accountId !== head.accountId || publication.accountId !== head.accountId ||
      !validIdentity(intent.characterId) || !validIdentity(intent.continuityId) || !validIdentity(intent.campaignId) ||
      attempt.campaignId !== intent.campaignId || publication.campaignId !== intent.campaignId ||
      attempt.slotId !== publication.slotId || publication.expectedHead !== null ||
      publication.expectedSlotAddress !== null || publication.control.headRevision !== 1) throw invalid();
  let envelope: unknown;
  let input: unknown;
  try {
    envelope = JSON.parse(publication.artifactRaw);
    input = JSON.parse(attempt.inputFingerprint.slice(WORLD_FOUNDER_ATTEMPT_PREFIX.length));
  } catch { throw invalid(); }
  const request = input as WorldFounderRequest | null;
  if (!request || request.worldInstanceId !== head.worldInstanceId ||
      request.expectedAccountGeneration !== head.accountLifecycleGeneration || request.expectedWorldRevision !== 0 ||
      request.sourceFingerprint !== head.sourceFingerprint || request.projectionFingerprint !== head.projectionFingerprint ||
      request.entryIntentId !== intent.entryIntentId || request.opening !== intent.opening ||
      request.form?.saveSlotId !== attempt.slotId || !isStoredNativeGearEnvelope(envelope) ||
      envelope.accountId !== head.accountId || envelope.campaignId !== intent.campaignId ||
      envelope.continuityId !== intent.continuityId || envelope.characterId !== intent.characterId ||
      envelope.slotId !== attempt.slotId || envelope.snapshot !== attempt.snapshotRaw ||
      envelope.terminal || envelope.headRevision !== 1 ||
      publication.control.accountId !== head.accountId || publication.control.campaignId !== intent.campaignId ||
      publication.control.headArtifactId !== envelope.artifactId ||
      publication.control.headPublicationId !== envelope.publicationId) throw invalid();
  return head;
}
