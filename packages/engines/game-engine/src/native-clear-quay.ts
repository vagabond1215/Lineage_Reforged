import { advanceClock } from '../../../shared/time/src/index.js';
import type { SimulationClock } from '../../../shared/types/src/index.js';
import { advancePlayerBodyState } from '../../player-engine/src/index.js';
import { isNativeTargetCampaignSnapshot, type NativeFreshCampaignSnapshot } from './native-campaign-rules.js';
import {
  CLEAR_QUAY_COPPER, CLEAR_QUAY_DEFINITION_ID, CLEAR_QUAY_TERMS_VERSION,
  clearQuayBindingMatchesSnapshot, clearQuayJournalEntry, clearQuayOccurrenceId, hasExactClearQuayFields,
  isClearQuayBinding, isClearQuayJournalId, isClearQuayRequestPublication, isClearQuaySource,
  isClearQuayTick, isClearQuayWallet, sameClearQuayBinding,
  type NativeClearQuayBinding, type NativeClearQuayRecord, type NativeClearQuaySource,
} from './native-clear-quay-record.js';
import { hasPendingNormalDefeat } from './normal-defeat.js';
import { getCurrentPlayerTravelLocationId } from './player-travel-rules.js';

const STARFALL = 'settlement.starfall_port';
const SOUNDINGS = 'quest.ashen_reef_survey';

/** B2 must construct this scope from the retained authenticated World and current address. */
export type NativeClearQuayOwnerSource = {
  binding: NativeClearQuayBinding;
  head: NativeClearQuaySource;
  opening: 'ordinary-starfall-v1';
  posture: 'ready' | 'blocked';
};

export type NativeClearQuayCommand = {
  kind: 'accept' | 'withdraw' | 'complete';
  occurrenceId: string;
  termsVersion: typeof CLEAR_QUAY_TERMS_VERSION;
  publicationId: string;
};

type Refusal = 'invalid_source' | 'wrong_scope' | 'wrong_context' | 'soundings_active' |
  'invalid_wallet' | 'overflow' | 'invalid_clock' | 'invalid_command' | 'wrong_phase';
type Availability = { status: 'offered' | 'accepted' | 'paid'; occurrenceId: string } |
  { status: 'unavailable'; code: Refusal };

function isUsableClock(clock: SimulationClock): boolean {
  return isClearQuayTick(clock.tick) && Number.isSafeInteger(clock.year) && clock.year > 0 &&
    Number.isInteger(clock.month) && clock.month >= 1 && clock.month <= 13 &&
    Number.isInteger(clock.day) && clock.day >= 1 && clock.day <= 8 &&
    Number.isInteger(clock.subday) && clock.subday >= 1 && clock.subday <= 4;
}

function canAdvanceWorkHour(snapshot: NativeFreshCampaignSnapshot): boolean {
  const playTicks = snapshot.playerState.saveMeta.totalPlayTicks;
  return isUsableClock(snapshot.clock) && snapshot.capturedAtTick === snapshot.clock.tick &&
    Number.isSafeInteger(playTicks) && playTicks >= 0 && Number.isSafeInteger(playTicks + 1) &&
    isUsableClock(advanceClock(snapshot.clock, 1));
}

function canCreditWork(snapshot: NativeFreshCampaignSnapshot): boolean {
  return snapshot.playerState.currency.copper <= Number.MAX_SAFE_INTEGER - CLEAR_QUAY_COPPER;
}

export function resolveNativeClearQuay(snapshot: NativeFreshCampaignSnapshot, owner: NativeClearQuayOwnerSource): Availability {
  if (!isNativeTargetCampaignSnapshot(snapshot) || !Array.isArray(snapshot.playerState.activeQuestIds) ||
      !Array.isArray(snapshot.playerState.completedQuestIds)) return { status: 'unavailable', code: 'invalid_source' };
  if (!hasExactClearQuayFields(owner, ['binding', 'head', 'opening', 'posture']) ||
      !isClearQuayBinding(owner.binding) || !isClearQuaySource(owner.head) ||
      !clearQuayBindingMatchesSnapshot(owner.binding, snapshot) ||
      (snapshot.nativeClearQuay && !sameClearQuayBinding(snapshot.nativeClearQuay.binding, owner.binding)))
    return { status: 'unavailable', code: 'wrong_scope' };

  const occurrenceId = clearQuayOccurrenceId(owner.binding);
  if (snapshot.nativeClearQuay?.phase === 'paid') return { status: 'paid', occurrenceId };
  const { location } = snapshot.playerState;
  if (owner.opening !== 'ordinary-starfall-v1' || owner.posture !== 'ready' ||
      snapshot.gameState.activeEncounter || hasPendingNormalDefeat(snapshot) ||
      getCurrentPlayerTravelLocationId(snapshot) !== STARFALL || location.settlementId !== STARFALL ||
      (location.siteLabel !== 'Starfall Port' && location.siteLabel !== "Starfall Harbormaster's Office"))
    return { status: 'unavailable', code: 'wrong_context' };
  if (snapshot.playerState.activeQuestIds.includes(SOUNDINGS) ||
      snapshot.sessionState.questJournal.some(entry => entry.id === SOUNDINGS && entry.category === 'active'))
    return { status: 'unavailable', code: 'soundings_active' };
  if (!isClearQuayWallet(snapshot.playerState.currency)) return { status: 'unavailable', code: 'invalid_wallet' };
  if (!isUsableClock(snapshot.clock) || snapshot.capturedAtTick !== snapshot.clock.tick)
    return { status: 'unavailable', code: 'invalid_clock' };
  if (snapshot.nativeClearQuay?.phase === 'accepted') return { status: 'accepted', occurrenceId };
  if (!canCreditWork(snapshot)) return { status: 'unavailable', code: 'overflow' };
  if (!canAdvanceWorkHour(snapshot)) return { status: 'unavailable', code: 'invalid_clock' };
  return { status: 'offered', occurrenceId };
}

function projectClearQuayJournal(snapshot: NativeFreshCampaignSnapshot, record: NativeClearQuayRecord) {
  const entry = clearQuayJournalEntry(record);
  const journal = snapshot.sessionState.questJournal;
  const index = journal.findIndex(row => row.id === record.occurrenceId);
  if (entry && index < 0) journal.push(entry);
  else if (entry) journal[index] = entry;
  else if (index >= 0) journal.splice(index, 1);
  const player = snapshot.playerState;
  player.activeQuestIds = player.activeQuestIds.filter(id => !isClearQuayJournalId(id));
  player.completedQuestIds = player.completedQuestIds.filter(id => !isClearQuayJournalId(id));
  if (record.phase === 'accepted') player.activeQuestIds.push(record.occurrenceId);
  if (record.phase === 'paid') player.completedQuestIds.push(record.occurrenceId);
}

/** Pure candidate transition. World publication and retained-source replay belong to B2. */
export function executeNativeClearQuay(snapshot: NativeFreshCampaignSnapshot, owner: NativeClearQuayOwnerSource, command: unknown):
  { status: 'accepted'; snapshot: NativeFreshCampaignSnapshot } | { status: 'refused'; code: Refusal } {
  const availability = resolveNativeClearQuay(snapshot, owner);
  if (availability.status === 'unavailable') return { status: 'refused', code: availability.code };
  if (!hasExactClearQuayFields(command, ['kind', 'occurrenceId', 'termsVersion', 'publicationId']) ||
      !isClearQuayRequestPublication(command.publicationId) || command.publicationId === owner.head.publicationId ||
      command.termsVersion !== CLEAR_QUAY_TERMS_VERSION || command.occurrenceId !== availability.occurrenceId ||
      (command.kind !== 'accept' && command.kind !== 'withdraw' && command.kind !== 'complete'))
    return { status: 'refused', code: 'invalid_command' };
  if ((command.kind === 'accept' ? 'offered' : 'accepted') !== availability.status)
    return { status: 'refused', code: 'wrong_phase' };
  if (command.kind === 'complete' && !canCreditWork(snapshot)) return { status: 'refused', code: 'overflow' };
  if (command.kind === 'complete' && !canAdvanceWorkHour(snapshot)) return { status: 'refused', code: 'invalid_clock' };

  const next = structuredClone(snapshot);
  const occurrence = {
    definitionId: CLEAR_QUAY_DEFINITION_ID, termsVersion: CLEAR_QUAY_TERMS_VERSION,
    occurrenceId: availability.occurrenceId, binding: structuredClone(owner.binding),
    acceptedTick: command.kind === 'accept' ? snapshot.clock.tick : snapshot.nativeClearQuay!.acceptedTick,
    phaseTick: snapshot.clock.tick,
  } as const;
  if (command.kind === 'complete') {
    const walletBefore = { ...next.playerState.currency };
    const walletAfter = { ...walletBefore, copper: walletBefore.copper + CLEAR_QUAY_COPPER };
    const clock = advanceClock(next.clock, 1);
    next.clock = clock;
    next.capturedAtTick = clock.tick;
    next.playerState.saveMeta.totalPlayTicks += 1;
    const runDifficulty = next.gameState.runDifficulty;
    next.playerState.bodyState = advancePlayerBodyState(next.playerState.bodyState, 1, {
      tick: clock.tick, day: clock.day, lineageId: next.playerState.coreData.lineageId,
      ...(runDifficulty === undefined ? {} : { runDifficulty }),
    });
    next.playerState.currency = walletAfter;
    next.nativeClearQuay = { ...occurrence, phase: 'paid', phaseTick: clock.tick, result: {
      source: structuredClone(owner.head), requestPublicationId: command.publicationId,
      tickBefore: snapshot.clock.tick, tickAfter: clock.tick, walletBefore, walletAfter: { ...walletAfter },
      debrisGroupsCleared: 3, looseBoardLeftAndReported: true, toolsReturned: true,
    } };
  } else {
    next.nativeClearQuay = { ...occurrence, phase: command.kind === 'accept' ? 'accepted' : 'withdrawn' };
  }

  projectClearQuayJournal(next, next.nativeClearQuay);
  if (!isNativeTargetCampaignSnapshot(next)) return { status: 'refused', code: 'invalid_source' };
  return { status: 'accepted', snapshot: next };
}
