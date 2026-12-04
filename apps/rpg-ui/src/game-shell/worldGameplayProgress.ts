import type { SaveSnapshot } from '../../../../packages/shared/types/src/index.js';
import { CampaignStoreError } from './campaignIndexedDbStore.js';
import type { NativeSelectedSession } from './nativeSelectedSession.js';
import type { NativeClearQuayCommand } from '../../../../packages/engines/game-engine/src/native-clear-quay.js';
import {
  advanceNativeSelectedSoundingsTurnIn, advanceNativeSelectedSurvey, applyNativeSelectedQuest, applyNativeSelectedTravel,
  createNativeSelectedQuestCommand, createNativeSelectedTravelCommand,
} from './nativeSelectedGameplay.js';

import { canStageSoundingsWorldAction as canStageWorldAction } from './worldWorkReplay.js';
export { canStageWorldAction };
export { SOUNDINGS_QUEST, SOUNDINGS_REEF, SOUNDINGS_PORT } from './worldWorkReplay.js';
const WORLD_SECONDS_PER_TICK = 3600; // The native clock has 24 simulation ticks per day.

export type SoundingsWorldAction =
  | { kind: 'quest' | 'travel'; id: string }
  | { kind: 'survey' | 'turn_in' };
export type WorldProgressAction = SoundingsWorldAction | { kind: 'clear_quay'; command: NativeClearQuayCommand };

export type WorldProgressRequest = {
  publicationId: string;
  worldRevision: number;
  characterId: string;
  artifactId: string;
  sourcePublicationId: string;
  accountRevision: number;
  action: WorldProgressAction;
};

export function worldElapsedSeconds(tick: number): number {
  return tick * WORLD_SECONDS_PER_TICK;
}

export function worldProgressFingerprint(request: WorldProgressRequest) {
  return JSON.stringify([request.worldRevision, request.characterId, request.artifactId, request.sourcePublicationId,
    request.accountRevision, request.action.kind, 'id' in request.action ? request.action.id : null]);
}

export async function stageWorldProgress(owner: Parameters<typeof advanceNativeSelectedSurvey>[0],
  session: NativeSelectedSession, action: SoundingsWorldAction, requestId: string): Promise<NativeSelectedSession> {
  if (session.control.hasUnpublishedGameplayState ||
      !canStageWorldAction(session.snapshot as unknown as SaveSnapshot, action))
    throw new CampaignStoreError('conflict', 'This Soundings action is unavailable from the accepted World head.');
  const requestSuffix = requestId.slice('world.save.'.length);
  let outcome;
  switch (action.kind) {
    case 'quest': outcome = applyNativeSelectedQuest(session, createNativeSelectedQuestCommand(session, action.id)); break;
    case 'travel': outcome = applyNativeSelectedTravel(session, createNativeSelectedTravelCommand(session, action.id)); break;
    case 'survey': outcome = await advanceNativeSelectedSurvey(owner, session, `survey_request.${requestSuffix}`); break;
    case 'turn_in': outcome = await advanceNativeSelectedSoundingsTurnIn(owner, session, `soundings_turn_in_request.${requestSuffix}`); break;
  }
  if (outcome.status !== 'accepted')
    throw new CampaignStoreError(outcome.status === 'stale' ? 'stale_head' : 'conflict',
      outcome.reason ?? 'The native gameplay owner rejected this action.');
  return outcome.session;
}
