import { useLayoutEffect, useRef, useState, type RefObject } from 'react';
import type { NativeFreshCampaignSnapshot } from '../../../../packages/engines/game-engine/src/native-campaign-rules.js';
import type { NativeClearQuayCommand } from '../../../../packages/engines/game-engine/src/native-clear-quay.js';
import { resolveNativeSoundingsTurnIn } from '../../../../packages/engines/game-engine/src/native-soundings-turn-in.js';
import { resolvePlayerQuestAcceptancePlan } from '../../../../packages/engines/game-engine/src/player-quest-acceptance.js';
import { getCurrentPlayerTravelLocationId, getCurrentPlayerTravelLocationLabel,
  resolvePlayerTravelPlan } from '../../../../packages/engines/game-engine/src/player-travel-rules.js';
import type { PlayerCurrencyState, QuestJournalEntryState, SaveSnapshot } from '../../../../packages/shared/types/src/index.js';
import { canStageWorldAction, SOUNDINGS_PORT, SOUNDINGS_QUEST, SOUNDINGS_REEF } from './worldGameplayProgress.js';
import type { NativeCandidateAction } from './NativeSelectedCandidatePanel.js';

const button = 'rounded border border-[color:var(--color-border-soft)] px-2 py-1 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-[color:var(--color-border-active)] disabled:opacity-50';
const card = 'space-y-2 rounded border border-[color:var(--color-border-soft)] p-3';

/** Display-only context from the verified World head. */
export type ClearQuayView = {
  status: 'offered' | 'accepted' | 'paid' | 'unavailable';
  reason?: string;
  phase?: 'accepted' | 'withdrawn' | 'paid';
  soundingsActive: boolean;
  committedWallet: PlayerCurrencyState;
  payment?: { copper: number; hours: number };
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

function readSoundings(snapshot: NativeFreshCampaignSnapshot) {
  const source = snapshot as unknown as SaveSnapshot;
  const locationId = getCurrentPlayerTravelLocationId(source);
  const { siteLabel, settlementId } = snapshot.playerState.location;
  // The ordinary founder starts at Starfall Port and the existing return arrives at the office.
  const inOfficeContext = locationId === SOUNDINGS_PORT && settlementId === SOUNDINGS_PORT &&
    (siteLabel === 'Starfall Port' || siteLabel === "Starfall Harbormaster's Office");
  const rows = snapshot.sessionState.questJournal.filter(row => row.id === SOUNDINGS_QUEST);
  const quest = rows.length === 1 ? rows[0] : undefined;
  const shifts = snapshot.nativeSurvey?.results.length ?? 0;
  const offer = inOfficeContext && quest?.category === 'contracts' &&
    canStageWorldAction(source, { kind: 'quest', id: SOUNDINGS_QUEST }) &&
    resolvePlayerQuestAcceptancePlan(source, quest.id).accepted ? quest : undefined;
  const report = inOfficeContext && quest?.category === 'active' &&
    canStageWorldAction(source, { kind: 'turn_in' }) && resolveNativeSoundingsTurnIn(snapshot).accepted
    ? quest : undefined;
  const atSurvey = locationId === SOUNDINGS_REEF && quest?.category === 'active';
  const destination = atSurvey ? SOUNDINGS_PORT : SOUNDINGS_REEF;
  const canTravel = canStageWorldAction(source, { kind: 'travel', id: destination }) &&
    resolvePlayerTravelPlan(source, destination).accepted;
  return { locationId, quest, shifts, offer, report, atSurvey, canTravel,
    canSurvey: atSurvey && canStageWorldAction(source, { kind: 'survey' }) };
}

type Topic = 'offer' | 'report' | 'work';
type OfficeView = Topic | 'topics' | null;

function Harbormaster({ work, offer, report, pending, sceneHeading, onAction }: {
  work: ClearQuayView | undefined;
  offer: QuestJournalEntryState | undefined;
  report: QuestJournalEntryState | undefined;
  pending: boolean;
  sceneHeading: RefObject<HTMLHeadingElement>;
  onAction: (action: NativeCandidateAction) => void;
}) {
  const [view, setView] = useState<OfficeView>(null);
  const contact = useRef<HTMLButtonElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const topicButtons = useRef<Partial<Record<Topic, HTMLButtonElement | null>>>({});
  const nextFocus = useRef<Topic | 'contact' | 'heading' | null>(null);
  const workEligible = work?.status === 'offered' || work?.status === 'accepted';
  const available = !!offer || !!report || workEligible;
  const shown = !available ? null
    : (view === 'offer' && !offer) || (view === 'report' && !report) || (view === 'work' && !workEligible)
      ? 'topics' : view;

  useLayoutEffect(() => {
    if (shown !== view) {
      setView(shown);
      if (shown === 'topics') heading.current?.focus();
      else sceneHeading.current?.focus();
      return;
    }
    const target = nextFocus.current;
    nextFocus.current = null;
    if (target === 'heading') heading.current?.focus();
    else if (target === 'contact') contact.current?.focus();
    else if (target) topicButtons.current[target]?.focus();
  }, [shown, view, sceneHeading]);

  if (!available) return null;

  const changeView = (next: OfficeView, focus: NonNullable<typeof nextFocus.current>) => {
    nextFocus.current = focus;
    setView(next);
  };
  const stage = (action: NativeCandidateAction) => {
    heading.current?.focus();
    onAction(action);
  };
  const stageWork = (verb: NativeClearQuayCommand['kind']) => stage({ kind: 'clear_quay', verb });
  const backToTopics = () => {
    if (shown && shown !== 'topics') changeView('topics', shown);
  };
  const soundings = shown === 'offer' ? offer : shown === 'report' ? report : undefined;

  return <article className={card} aria-label="Harbormaster's Office">
    <h3 className="font-semibold">Harbormaster's Office</h3>
    <button className={button} type="button" ref={contact} aria-expanded={shown !== null}
      onClick={() => shown ? changeView(null, 'contact') : changeView('topics', 'heading')}>
      {shown ? 'End conversation' : 'Speak with Duty Harbormaster'}
    </button>
    {shown === 'topics' && <div className="space-y-2 border-t border-[color:var(--color-border-soft)] pt-2">
      <h4 ref={heading} tabIndex={-1} className="font-semibold">Harbor matters</h4>
      <div className="flex flex-wrap gap-2">
        {offer && <button className={button} type="button" ref={el => { topicButtons.current.offer = el; }}
          onClick={() => changeView('offer', 'heading')}>{offer.title}</button>}
        {report && <button className={button} type="button" ref={el => { topicButtons.current.report = el; }}
          onClick={() => changeView('report', 'heading')}>Report Soundings findings</button>}
        {workEligible && <button className={button} type="button" ref={el => { topicButtons.current.work = el; }}
          onClick={() => changeView('work', 'heading')}>A Clear Quay</button>}
      </div>
    </div>}
    {soundings && <section className="space-y-2 border-t border-[color:var(--color-border-soft)] pt-2" aria-label="Soundings details">
      <h4 ref={heading} tabIndex={-1} className="font-semibold">{shown === 'offer' ? soundings.title : 'Report Soundings findings'}</h4>
      {shown === 'offer' ? <>
        <p>{soundings.summary}</p>
        <ol className="list-decimal space-y-1 pl-5">{soundings.objectives.map(objective => <li key={objective}>{objective}</li>)}</ol>
      </> : <p>All four survey shifts are confirmed. Submit the completed survey packet at the office.</p>}
      <p>{soundings.rewardLabel}</p>
      <div className="flex flex-wrap gap-2">
        {shown === 'offer' ? <button className={button} type="button" disabled={pending}
          onClick={() => stage({ kind: 'quest', id: SOUNDINGS_QUEST })}>Accept quest</button>
          : <button className={button} type="button" disabled={pending}
            onClick={() => stage({ kind: 'turn_in' })}>Submit Soundings — 5 gold</button>}
        <button className={button} type="button" onClick={backToTopics}>{shown === 'offer' && !pending ? 'Decline' : 'Back to topics'}</button>
      </div>
    </section>}
    {shown === 'work' && work && <section className="space-y-2 border-t border-[color:var(--color-border-soft)] pt-2" aria-label="Harbor work">
      <h4 ref={heading} tabIndex={-1} className="font-semibold">A Clear Quay</h4>
      <p>Clear the three assigned debris groups on the safe dry cargo approach. Leave the loose board in place
        and report it. Return the borrowed broom and basket.</p>
      <p>One ordinary hour · 9 Copper Pennies · One finite assignment</p>
      <p>{clearQuayStatus(work)}</p>
      <div className="flex flex-wrap gap-2">
        {work.status === 'offered' ? <button className={button} type="button" disabled={pending}
          onClick={() => stageWork('accept')}>Accept assignment</button> : <>
          <button className={button} type="button" disabled={pending}
            onClick={() => stageWork('complete')}>Complete assigned work and report</button>
          <button className={button} type="button" disabled={pending}
            onClick={() => stageWork('withdraw')}>Withdraw before work</button>
        </>}
        <button className={button} type="button" onClick={backToTopics}>{work.status === 'offered' && !pending ? 'Decline' : 'Back to topics'}</button>
      </div>
    </section>}
  </article>;
}

export function WorldCurrentSituation({ snapshot, work, pending, hasRoutes, onOpenWorld, onAction, headingRef }: {
  snapshot: NativeFreshCampaignSnapshot;
  work: ClearQuayView | undefined;
  pending: boolean;
  hasRoutes: boolean;
  onOpenWorld: (() => void) | undefined;
  onAction: (action: NativeCandidateAction) => void;
  headingRef: ((heading: HTMLHeadingElement | null) => void) | undefined;
}) {
  const { locationId, quest, shifts, offer, report, atSurvey, canSurvey } = readSoundings(snapshot);
  const sceneHeading = useRef<HTMLHeadingElement | null>(null);
  const surveyHeading = useRef<HTMLHeadingElement>(null);
  const previous = useRef({ locationId, canSurvey });

  useLayoutEffect(() => {
    if (previous.current.locationId !== locationId) sceneHeading.current?.focus();
    else if (previous.current.canSurvey && !canSurvey) surveyHeading.current?.focus();
    previous.current = { locationId, canSurvey };
  }, [locationId, canSurvey]);

  return <section className="max-w-3xl space-y-3 p-3" aria-label="Current situation">
    <h2 className="text-xl font-semibold" ref={el => {
      sceneHeading.current = el;
      headingRef?.(el);
    }} tabIndex={-1}>Current situation</h2>
    <p className="text-lg">{getCurrentPlayerTravelLocationLabel(snapshot as unknown as SaveSnapshot)}</p>
    <Harbormaster work={work} offer={offer} report={report} pending={pending} sceneHeading={sceneHeading} onAction={onAction} />
    {work?.phase && work.status !== 'offered' && work.status !== 'accepted' && <article className={card} aria-label="Harbor work">
      <h3 className="font-semibold">A Clear Quay</h3>
      <p>{clearQuayStatus(work)}</p>
      {work.payment && <>
        <p>Payment received: {work.payment.copper} Copper Pennies for {work.payment.hours} hour of work.</p>
        <p>Last confirmed wallet: {work.committedWallet.gold}g {work.committedWallet.silver}s {work.committedWallet.copper}c</p>
      </>}
    </article>}
    {quest?.category === 'active' && !report && <section className={card} aria-label="Soundings survey">
      <h3 ref={surveyHeading} tabIndex={-1} className="font-semibold">
        {atSurvey ? snapshot.playerState.location.siteLabel : quest.title}
      </h3>
      <p>Confirmed survey shifts: {shifts} / 4</p>
      {atSurvey && shifts === 4 && <p>The survey packet is ready. Return to Starfall for submission.</p>}
      {canSurvey && <button className={button} type="button" disabled={pending} onClick={() => {
        surveyHeading.current?.focus();
        onAction({ kind: 'survey' });
      }}>Advance Ashen Reef survey shift</button>}
    </section>}
    {hasRoutes && <button className={button} type="button" onClick={onOpenWorld}>View known routes</button>}
  </section>;
}

export function WorldQuestJournal({ snapshot, work, workPending, onOpenHome, onOpenWorld }: {
  snapshot: NativeFreshCampaignSnapshot;
  work: ClearQuayView | undefined;
  workPending: boolean;
  onOpenHome: (() => void) | undefined;
  onOpenWorld: (() => void) | undefined;
}) {
  const { quest: soundings, shifts, offer, report, atSurvey, canTravel } = readSoundings(snapshot);
  const quests = snapshot.sessionState.questJournal;

  return <section className="space-y-3 p-3" aria-label="Quests">
    <h2 className="text-lg font-semibold">Quests</h2>
    {quests.length === 0 && <p>No quests are recorded.</p>}
    {work && (work.phase || workPending) && <div className="space-y-2">
      <p>A Clear Quay · {clearQuayStatus(work)}</p>
      {work.phase !== 'paid' && <button className={button} type="button" onClick={onOpenHome}>View current surroundings</button>}
    </div>}
    {quests.map(quest => <article key={quest.id} className={card}>
      <h3 className="font-semibold">{quest.title}</h3>
      <p>{quest.summary}</p>
      <p className="text-xs">{quest.category} · {quest.statusLabel}</p>
      {quest === soundings && <>
        {quest.category === 'active' && <p>Confirmed survey shifts: {shifts} / 4</p>}
        {quest.category === 'completed' && snapshot.nativeSoundingsTurnIn && <p>
          Soundings payment received: {snapshot.nativeSoundingsTurnIn.paymentGold} gold.
        </p>}
        {offer && <button className={button} type="button" onClick={onOpenHome}>Visit the Harbormaster's Office</button>}
        {report && <button className={button} type="button" onClick={onOpenHome}>View the submission office</button>}
        {atSurvey && shifts < 4 && <button className={button} type="button" onClick={onOpenHome}>View Survey Anchorage</button>}
        {canTravel && <button className={button} type="button" onClick={onOpenWorld}>View Soundings passage</button>}
      </>}
    </article>)}
  </section>;
}
