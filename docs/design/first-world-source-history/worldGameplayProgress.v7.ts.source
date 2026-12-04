import type { SaveSnapshot } from '../../../../packages/shared/types/src/index.js';
import { getCurrentPlayerTravelLocationId } from '../../../../packages/engines/game-engine/src/player-travel-rules.js';
import { CampaignStoreError } from './campaignIndexedDbStore.js';
import type { NativeSelectedSession } from './nativeSelectedSession.js';
import {
  advanceNativeSelectedSoundingsTurnIn, advanceNativeSelectedSurvey, applyNativeSelectedQuest, applyNativeSelectedTravel,
  createNativeSelectedQuestCommand, createNativeSelectedTravelCommand,
} from './nativeSelectedGameplay.js';

export const SOUNDINGS_QUEST = 'quest.ashen_reef_survey';
export const SOUNDINGS_REEF = 'location.ashen_reef';
export const SOUNDINGS_PORT = 'settlement.starfall_port';
const WORLD_SECONDS_PER_TICK = 3600; // The native clock has 24 simulation ticks per day.

export type WorldProgressAction =
  | { kind: 'quest' | 'travel'; id: string }
  | { kind: 'survey' | 'turn_in' };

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

/** Only expose the accepted Soundings journey, with one engine result per Save. */
export function canStageWorldAction(snapshot: SaveSnapshot, action: WorldProgressAction) {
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

export async function stageWorldProgress(owner: Parameters<typeof advanceNativeSelectedSurvey>[0],
  session: NativeSelectedSession, action: WorldProgressAction, requestId: string): Promise<NativeSelectedSession> {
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
