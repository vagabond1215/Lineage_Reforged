import { useRef, useState, type Ref } from 'react';
import type { NativeClearQuayCommand } from '../../../../packages/engines/game-engine/src/native-clear-quay.js';
import type { PlayerCurrencyState } from '../../../../packages/shared/types/src/index.js';
import { listLegalPlayerCombatCommands } from '../../../../packages/engines/game-engine/src/combat/index.js';
import { resolveNearbyExplorationPlan } from '../../../../packages/engines/game-engine/src/player-nearby-exploration.js';
import { resolvePlayerQuestAcceptancePlan } from '../../../../packages/engines/game-engine/src/player-quest-acceptance.js';
import { getCurrentPlayerTravelLocationId, getCurrentPlayerTravelLocationLabel, getPlayerPassengerTravelDestinationFacts,
  resolvePlayerTravelPlan } from '../../../../packages/engines/game-engine/src/player-travel-rules.js';
import type { SaveSnapshot } from '../../../../packages/shared/types/src/index.js';
import type { NativeFreshCampaignSnapshot } from '../../../../packages/engines/game-engine/src/native-campaign-rules.js';
import { resolveNativeSoundingsTurnIn } from '../../../../packages/engines/game-engine/src/native-soundings-turn-in.js';
import { canStageWorldAction, SOUNDINGS_QUEST } from './worldGameplayProgress.js';

export type NativeCandidateAction =
  | { kind: 'quest'; id: string }
  | { kind: 'travel'; id: string }
  | { kind: 'survey' }
  | { kind: 'turn_in' }
  | { kind: 'clear_quay'; verb: NativeClearQuayCommand['kind'] }
  | { kind: 'explore' }
  | { kind: 'admit' }
  | { kind: 'combat'; actionType: string; targetId: string | null };

const buttonClass = 'rounded border border-[color:var(--color-border-soft)] px-2 py-1 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-200 disabled:opacity-50';

/** Display-only context. No binding, command identity or publication authority in this prop. */
export type ClearQuayView = {
  status: 'offered' | 'accepted' | 'paid' | 'unavailable';
  reason?: string;
  phase?: 'accepted' | 'withdrawn' | 'paid';
  soundingsActive: boolean;
  committedWallet: PlayerCurrencyState;
  committedTick: number;
  payment?: { copper: number; hours: number };
  pending?: { verb: NativeClearQuayCommand['kind']; wallet: PlayerCurrencyState; tick: number;
    saveOutcome: 'retry' | 'reopen' | null };
};

function clearQuayStatus(work: ClearQuayView) {
  if (work.phase === 'paid') return 'Completed and paid.';
  if (work.phase === 'accepted' && work.soundingsActive) return 'Assignment suspended while Soundings is active.';
  if (work.phase === 'accepted' && work.status === 'unavailable')
    return work.reason === 'wrong_context' ? 'Return to the eligible Starfall harbor context to continue.' : 'Assignment unavailable in the current circumstances.';
  if (work.phase === 'accepted') return 'Accepted assignment.';
  if (work.phase === 'withdrawn') return 'Withdrawn before work.';
  return 'Assignment not accepted.';
}

function ClearQuayInteraction({ work, pending, onAction }: {
  work: ClearQuayView; pending: boolean;
  onAction: (action: NativeCandidateAction) => void;
}) {
  const [open, setOpen] = useState(false);
  const contact = useRef<HTMLButtonElement>(null);
  const stage = (verb: NativeClearQuayCommand['kind']) => {
    contact.current?.focus();
    onAction({ kind: 'clear_quay', verb });
  };
  // A different unpublished action can project a new location. Do not present the old contact in that scene.
  const eligible = (work.status === 'offered' || work.status === 'accepted') && (!pending || !!work.pending);
  const wallet = work.committedWallet;
  if (!eligible && !work.phase && !work.pending) return null;
  return <article className="space-y-2 rounded border border-[color:var(--color-border-soft)] p-3"
    aria-label="Harbor work">
    {eligible ? <>
      <h3 className="font-semibold">Harbormaster's Office</h3>
      <p className="text-sm">Speak with the Duty Harbormaster about harbor matters.</p>
      <button className={buttonClass} type="button" ref={contact} aria-expanded={open}
        onClick={() => setOpen(value => !value)}>{open ? 'End conversation' : 'Speak with Duty Harbormaster'}</button>
      {open && <div className="space-y-2 border-t border-[color:var(--color-border-soft)] pt-2">
        <h4 className="font-semibold">A Clear Quay</h4>
        <p>Clear the three assigned debris groups on the safe dry cargo approach. Leave the loose board in place
          and report it. Return the borrowed broom and basket.</p>
        <p>One ordinary hour · 9 Copper Pennies · One finite assignment</p>
        <p>{clearQuayStatus(work)}</p>
        {work.status === 'offered' ? <div className="flex flex-wrap gap-2">
          <button className={buttonClass} type="button" disabled={pending}
            onClick={() => stage('accept')}>Accept assignment</button>
          {!pending && <button className={buttonClass} type="button" onClick={() => {
            setOpen(false);
            contact.current?.focus();
          }}>Decline</button>}
        </div> : <div className="flex flex-wrap gap-2">
          <button className={buttonClass} type="button" disabled={pending}
            onClick={() => stage('complete')}>Complete assigned work and report</button>
          <button className={buttonClass} type="button" disabled={pending}
            onClick={() => stage('withdraw')}>Withdraw before work</button>
        </div>}
      </div>}
    </> : <><h3 className="font-semibold">A Clear Quay</h3><p>{clearQuayStatus(work)}</p></>}
    {work.payment && <>
      <p>Payment received: {work.payment.copper} Copper Pennies for {work.payment.hours} hour of work.</p>
      <p>Last confirmed wallet: {wallet.gold}g {wallet.silver}s {wallet.copper}c</p>
    </>}
    {work.pending && <div role="status" className="space-y-1 border-t border-[color:var(--color-border-soft)] pt-2">
      <p className="font-semibold">{work.pending.saveOutcome === 'reopen' ? 'World progress changed' :
        work.pending.saveOutcome === 'retry' ? 'Save outcome not confirmed' :
        work.pending.verb === 'accept' ? 'Acceptance prepared, not saved' :
        work.pending.verb === 'withdraw' ? 'Withdrawal prepared, not saved' : 'Work prepared, not saved'}</p>
      <p>Last confirmed wallet: {wallet.gold}g {wallet.silver}s {wallet.copper}c</p>
      <p>Last confirmed World hour: {work.committedTick}</p>
      <p>Projected wallet: {work.pending.wallet.gold}g {work.pending.wallet.silver}s {work.pending.wallet.copper}c</p>
      <p>Projected elapsed work: {work.pending.tick - work.committedTick} hour(s).</p>
      <p>{work.pending.saveOutcome === 'reopen' ? 'Reopen the Character to verify retained progress.' :
        work.pending.saveOutcome === 'retry' ? 'Retry the same Save or reopen the Character to verify.' :
          'Save to commit this action. Leaving before Save discards the preview.'}</p>
    </div>}
  </article>;
}

/** Local candidate controls. Every mutation is delegated to the established native selected host. */
export function NativeSelectedCandidatePanel({ snapshot, mode, onAction, hasUnpublishedState, worldEntry = false,
  clearQuayView, onOpenWorld, worldHeadingRef }: {
  snapshot: NativeFreshCampaignSnapshot;
  mode: 'world' | 'quests' | 'activity';
  onAction: (action: NativeCandidateAction) => void;
  hasUnpublishedState: boolean;
  worldEntry?: boolean;
  clearQuayView?: ClearQuayView;
  onOpenWorld?: () => void;
  worldHeadingRef?: Ref<HTMLHeadingElement>;
}) {
  const source = snapshot as unknown as SaveSnapshot;
  if (mode === 'quests') {
    const quests = snapshot.sessionState.questJournal;
    return <section className="space-y-3 p-3" aria-label="Quests">
      <h2 className="text-lg font-semibold">Quests</h2>
      {quests.length === 0 && <p>No quests are recorded.</p>}
      {worldEntry && clearQuayView && (clearQuayView.phase || clearQuayView.pending) && <div className="space-y-2">
        <p>A Clear Quay · {clearQuayStatus(clearQuayView)} {clearQuayView.pending ? 'A work action is prepared; Save is not confirmed.' : ''}</p>
        {onOpenWorld && clearQuayView.phase !== 'paid' && <button className={buttonClass} type="button"
          onClick={onOpenWorld}>View current surroundings</button>}
      </div>}
      {quests.map(quest => {
        const plan = quest.category === 'contracts'
          ? resolvePlayerQuestAcceptancePlan(source, quest.id) : null;
        return <article key={quest.id} className="rounded border border-[color:var(--color-border-soft)] p-2">
          <h3 className="font-semibold">{quest.title}</h3>
          <p>{quest.summary}</p>
          <p className="text-xs">{quest.category} · {quest.statusLabel}</p>
          {plan?.accepted && (!worldEntry || quest.id === SOUNDINGS_QUEST) && <button className={buttonClass} type="button"
            disabled={worldEntry && hasUnpublishedState}
            onClick={() => onAction({ kind: 'quest', id: quest.id })}>Accept quest</button>}
        </article>;
      })}
      {snapshot.playerState.activeQuestIds.includes(SOUNDINGS_QUEST) &&
        (snapshot.nativeSurvey?.results.length ?? 0) < 4 &&
        <button className={buttonClass} type="button"
          disabled={hasUnpublishedState || getCurrentPlayerTravelLocationId(source) !== 'location.ashen_reef'}
          title={hasUnpublishedState ? 'Save the current campaign stage first.' :
            getCurrentPlayerTravelLocationId(source) !== 'location.ashen_reef' ? 'Travel to Ashen Reef first.' : undefined}
          onClick={() => onAction({ kind: 'survey' })}>
          Advance Ashen Reef survey shift
        </button>}
      {snapshot.nativeSurvey?.results.length === 4 && !snapshot.nativeSoundingsTurnIn &&
        <button className={buttonClass} type="button"
          disabled={hasUnpublishedState || !resolveNativeSoundingsTurnIn(snapshot).accepted}
          title={hasUnpublishedState ? 'Save the current campaign stage first.' :
            resolveNativeSoundingsTurnIn(snapshot).reason}
          onClick={() => onAction({ kind: 'turn_in' })}>
          Submit Soundings — 5 gold
        </button>}
    </section>;
  }
  if (mode === 'world') {
    const currentLocationId = getCurrentPlayerTravelLocationId(source);
    const passenger = getPlayerPassengerTravelDestinationFacts(source);
    const knownDestinations = snapshot.sessionState.knownLocations.filter(location =>
      location.known && location.id !== currentLocationId);
    const destinations = passenger && !knownDestinations.some(location => location.id === passenger.id)
      ? [...knownDestinations, { id: passenger.id, name: passenger.name }]
      : knownDestinations;
    return <section className="space-y-3 p-3" aria-label="World">
      <h2 className="text-lg font-semibold" ref={worldHeadingRef} tabIndex={worldEntry ? -1 : undefined}>
        {worldEntry ? 'Current situation' : 'World'}
      </h2>
      <p>Current location: {worldEntry ? getCurrentPlayerTravelLocationLabel(source) :
        snapshot.playerState.location.siteLabel ?? snapshot.playerState.location.settlementId ?? 'Unknown'}</p>
      {worldEntry && clearQuayView && <ClearQuayInteraction key={currentLocationId} work={clearQuayView}
        pending={hasUnpublishedState} onAction={onAction} />}
      {worldEntry && <h3 className="font-semibold">Known routes</h3>}
      <div className="flex flex-wrap gap-2">
        {destinations.map(location => {
          if (worldEntry && !canStageWorldAction(source, { kind: 'travel', id: location.id })) return null;
          const plan = resolvePlayerTravelPlan(source, location.id);
          return <button className={buttonClass} type="button" key={location.id}
            disabled={!plan.accepted || (worldEntry && hasUnpublishedState)} title={plan.accepted ? undefined : plan.reason}
            onClick={() => onAction({ kind: 'travel', id: location.id })}>
            {passenger?.id === location.id ? `Board passenger passage to ${location.name}` :
              `Travel to ${location.name}`}
          </button>;
        })}
      </div>
    </section>;
  }
  const encounter = snapshot.gameState.activeEncounter;
  const legal = encounter ? listLegalPlayerCombatCommands(encounter) : [];
  const exploration = resolveNearbyExplorationPlan(source);
  return <section className="space-y-3 p-3" aria-label="Activity">
    <h2 className="text-lg font-semibold">Activity</h2>
    <p>Tick {snapshot.clock.tick}</p>
    {!encounter && <div className="flex flex-wrap gap-2">
      <button className={buttonClass} type="button" disabled={!exploration.available}
        title={exploration.available ? undefined : exploration.reason}
        onClick={() => onAction({ kind: 'explore' })}>Explore nearby</button>
      {snapshot.worldState.nearbyExplorationCandidate &&
        <button className={buttonClass} type="button" onClick={() => onAction({ kind: 'admit' })}>
          Enter nearby encounter
        </button>}
    </div>}
    {encounter && <div>
      <p>Encounter: {encounter.encounterId} · {encounter.state}</p>
      <div className="flex flex-wrap gap-2">
        {encounter.state === 'active' && <button className={buttonClass} type="button"
          onClick={() => onAction({ kind: 'combat', actionType: 'combat.advance', targetId: null })}>
          Advance combat
        </button>}
        {legal.map(action => <button className={buttonClass} type="button"
          key={`${action.actionType}:${action.targetId}`}
          onClick={() => onAction({ kind: 'combat', actionType: action.actionType, targetId: action.targetId })}>
          {action.actionType} · {action.targetId}
        </button>)}
      </div>
    </div>}
  </section>;
}
