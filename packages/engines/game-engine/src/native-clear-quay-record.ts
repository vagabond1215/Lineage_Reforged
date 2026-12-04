import definitions from '../../../content/base/civilization/quest_definitions.json' with { type: 'json' };
import type { PlayerCurrencyState, QuestJournalEntryState } from '../../../shared/types/src/index.js';
import type { NativeFreshCampaignSnapshot } from './native-campaign-rules.js';
import { soundingsSha256 } from './soundings-fingerprint.js';

export const CLEAR_QUAY_DEFINITION_ID = 'quest_definition.starfall_clear_quay';
export const CLEAR_QUAY_TERMS_VERSION = 1;
export const CLEAR_QUAY_COPPER = 9;
export const CLEAR_QUAY_WORLD_SECONDS = 3600;

const journalPrefix = 'quest.starfall_clear_quay.';
const definition = definitions.records.find(row => row.id === CLEAR_QUAY_DEFINITION_ID)!;
const workObjectives = [
  'Clear the three assigned debris groups.',
  'Leave the loose board in place and report it.',
  'Return the borrowed broom and basket.',
];

export type NativeClearQuayBinding = {
  accountId: string;
  accountGeneration: number;
  worldInstanceId: string;
  characterId: string;
  campaignId: string;
  continuityId: string;
  slotId: string;
  slotGenerationId: string;
};

export type NativeClearQuaySource = {
  artifactId: string;
  publicationId: string;
  worldRevision: number;
  campaignRevision: number;
  accountRevision: number;
};

export type NativeClearQuayResult = {
  source: NativeClearQuaySource;
  requestPublicationId: string;
  tickBefore: number;
  tickAfter: number;
  walletBefore: PlayerCurrencyState;
  walletAfter: PlayerCurrencyState;
  debrisGroupsCleared: 3;
  looseBoardLeftAndReported: true;
  toolsReturned: true;
};

type Occurrence = {
  definitionId: typeof CLEAR_QUAY_DEFINITION_ID;
  termsVersion: typeof CLEAR_QUAY_TERMS_VERSION;
  occurrenceId: string;
  binding: NativeClearQuayBinding;
  acceptedTick: number;
  phaseTick: number;
};

export type NativeClearQuayRecord = Occurrence & (
  | { phase: 'accepted' | 'withdrawn' }
  | { phase: 'paid'; result: NativeClearQuayResult }
);

// Persisted records and commands are plain JSON-shaped data with exact own fields.
export function hasExactClearQuayFields(value: unknown, fields: readonly string[]): value is Record<string, unknown> {
  if (value === null || typeof value !== 'object') return false;
  const prototype: unknown = Object.getPrototypeOf(value);
  if (prototype !== Object.prototype && prototype !== null) return false;
  return Reflect.ownKeys(value).length === fields.length && fields.every(key => {
    const descriptor = Object.getOwnPropertyDescriptor(value, key);
    return descriptor?.enumerable === true && 'value' in descriptor;
  });
}

function safeCount(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
}

function positiveCount(value: unknown): value is number {
  return safeCount(value) && value > 0;
}

function identity(value: unknown): value is string {
  return typeof value === 'string' && /^[a-zA-Z0-9_.:-]{1,160}$/.test(value);
}

export function isClearQuayRequestPublication(value: unknown): value is string {
  return typeof value === 'string' && /^world\.save\.[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/.test(value);
}

export function isClearQuayWallet(value: unknown): value is PlayerCurrencyState {
  return hasExactClearQuayFields(value, ['gold', 'silver', 'copper']) &&
    safeCount(value.gold) && safeCount(value.silver) && safeCount(value.copper);
}

export function isClearQuayTick(value: unknown): value is number {
  return safeCount(value) && Number.isSafeInteger(value * CLEAR_QUAY_WORLD_SECONDS);
}

const bindingFields = [
  'accountId', 'accountGeneration', 'worldInstanceId', 'characterId', 'campaignId', 'continuityId',
  'slotId', 'slotGenerationId',
] as const satisfies readonly (keyof NativeClearQuayBinding)[];

export function isClearQuayBinding(value: unknown): value is NativeClearQuayBinding {
  return hasExactClearQuayFields(value, bindingFields) && positiveCount(value.accountGeneration) &&
    typeof value.slotId === 'string' && /^slot-[1-9][0-9]*$/.test(value.slotId) &&
    bindingFields.every(key => key === 'accountGeneration' || identity(value[key]));
}

export function sameClearQuayBinding(a: NativeClearQuayBinding, b: NativeClearQuayBinding): boolean {
  return bindingFields.every(key => a[key] === b[key]);
}

export function isClearQuaySource(value: unknown): value is NativeClearQuaySource {
  return hasExactClearQuayFields(value, ['artifactId', 'publicationId', 'worldRevision', 'campaignRevision', 'accountRevision']) &&
    identity(value.artifactId) && identity(value.publicationId) &&
    positiveCount(value.worldRevision) && value.worldRevision === value.campaignRevision &&
    positiveCount(value.accountRevision);
}

export function clearQuayOccurrenceId(binding: NativeClearQuayBinding): string {
  const stable = [CLEAR_QUAY_DEFINITION_ID, CLEAR_QUAY_TERMS_VERSION,
    binding.worldInstanceId, binding.characterId, binding.campaignId];
  return `${journalPrefix}${soundingsSha256(JSON.stringify(stable))}`;
}

export function clearQuayBindingMatchesSnapshot(binding: NativeClearQuayBinding, snapshot: NativeFreshCampaignSnapshot): boolean {
  return binding.accountId === snapshot.accountId && binding.characterId === snapshot.playerState.playerId &&
    binding.campaignId === snapshot.campaignIdentity?.campaignId &&
    binding.continuityId === snapshot.campaignIdentity.continuityId;
}

function isClearQuayResult(value: unknown): value is NativeClearQuayResult {
  if (!hasExactClearQuayFields(value, ['source', 'requestPublicationId', 'tickBefore', 'tickAfter', 'walletBefore',
    'walletAfter', 'debrisGroupsCleared', 'looseBoardLeftAndReported', 'toolsReturned'])) return false;
  const { source, requestPublicationId, tickBefore, tickAfter, walletBefore, walletAfter } = value;
  return isClearQuaySource(source) && isClearQuayRequestPublication(requestPublicationId) &&
    requestPublicationId !== source.publicationId && isClearQuayTick(tickBefore) && isClearQuayTick(tickAfter) &&
    tickAfter === tickBefore + 1 && isClearQuayWallet(walletBefore) && isClearQuayWallet(walletAfter) &&
    walletAfter.gold === walletBefore.gold && walletAfter.silver === walletBefore.silver &&
    walletAfter.copper === walletBefore.copper + CLEAR_QUAY_COPPER &&
    value.debrisGroupsCleared === 3 && value.looseBoardLeftAndReported === true && value.toolsReturned === true;
}

function isClearQuayRecord(value: unknown): value is NativeClearQuayRecord {
  const fields = ['definitionId', 'termsVersion', 'occurrenceId', 'binding', 'acceptedTick', 'phaseTick', 'phase'];
  if (!hasExactClearQuayFields(value, fields) && !hasExactClearQuayFields(value, [...fields, 'result'])) return false;
  if (value.definitionId !== CLEAR_QUAY_DEFINITION_ID || value.termsVersion !== CLEAR_QUAY_TERMS_VERSION ||
      !isClearQuayBinding(value.binding) || value.occurrenceId !== clearQuayOccurrenceId(value.binding) ||
      !isClearQuayTick(value.acceptedTick) || !isClearQuayTick(value.phaseTick) || value.phaseTick < value.acceptedTick) return false;
  const result = Object.getOwnPropertyDescriptor(value, 'result');
  if (value.phase === 'paid') return result !== undefined && isClearQuayResult(value.result) &&
    value.result.tickBefore >= value.acceptedTick && value.result.tickAfter === value.phaseTick;
  return result === undefined && (value.phase === 'withdrawn' ||
    (value.phase === 'accepted' && value.acceptedTick === value.phaseTick));
}

export function isClearQuayJournalId(id: string): boolean {
  return id === CLEAR_QUAY_DEFINITION_ID || id === 'quest.starfall_clear_quay' || id.startsWith(journalPrefix);
}

export function clearQuayJournalEntry(row: NativeClearQuayRecord): QuestJournalEntryState | null {
  if (row.phase === 'withdrawn') return null;
  const paid = row.phase === 'paid';
  return {
    id: row.occurrenceId, category: paid ? 'completed' : 'active',
    title: definition.name, regionLabel: 'Starfall Port', rewardLabel: '9 Copper Pennies',
    summary: definition.summary, statusLabel: paid ? 'Paid' : 'Accepted', tracked: false,
    objectives: paid ? ['Cleared three debris groups, reported the loose board, and returned the tools.'] : [...workObjectives],
    rewards: ['9 Copper Pennies for one accepted hour'], relatedLocations: [definition.giver.displayName],
    tags: ['Local work'],
  };
}

export function validateNativeClearQuaySnapshot(snapshot: NativeFreshCampaignSnapshot): boolean {
  const { sessionState, playerState } = snapshot;
  const journal = sessionState.questJournal.filter(entry => isClearQuayJournalId(entry.id));
  const active = Array.isArray(playerState.activeQuestIds) ? playerState.activeQuestIds.filter(isClearQuayJournalId) : [];
  const completed = Array.isArray(playerState.completedQuestIds) ? playerState.completedQuestIds.filter(isClearQuayJournalId) : [];
  if (sessionState.trackedQuestId && isClearQuayJournalId(sessionState.trackedQuestId)) return false;
  if (!('nativeClearQuay' in snapshot)) return journal.length + active.length + completed.length === 0;
  const slot = Object.getOwnPropertyDescriptor(snapshot, 'nativeClearQuay');
  if (!slot?.enumerable || !('value' in slot)) return false;
  const row: unknown = slot.value;
  if (!isClearQuayRecord(row) || !clearQuayBindingMatchesSnapshot(row.binding, snapshot) ||
      !Array.isArray(playerState.activeQuestIds) || !Array.isArray(playerState.completedQuestIds) ||
      !isClearQuayWallet(playerState.currency) || !isClearQuayTick(snapshot.clock.tick) ||
      row.phaseTick > snapshot.clock.tick) return false;
  const expected = clearQuayJournalEntry(row);
  if (!expected) return journal.length + active.length + completed.length === 0;
  const actual = journal[0];
  if (journal.length !== 1 || !hasExactClearQuayFields(actual, Object.keys(expected))) return false;
  return Object.entries(expected).every(([key, value]) => {
    const observed = actual[key];
    return Array.isArray(value) ? Array.isArray(observed) && observed.length === value.length &&
      value.every((item, index) => item === observed[index]) : observed === value;
  }) && (row.phase === 'accepted'
    ? active.length === 1 && active[0] === row.occurrenceId && completed.length === 0
    : completed.length === 1 && completed[0] === row.occurrenceId && active.length === 0);
}
