import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { WorldQuestJournal, type ClearQuayView } from '../../src/game-shell/WorldCurrentSituation.js';
import { WorldInteractionDetail } from '../../src/game-shell/WorldInteractionDetail.js';
import { WorldActionPreview } from '../../src/game-shell/WorldActionPreview.js';
import { createDefaultCharacterCreationFormState } from '../../src/game-shell/characterCreationForm.js';
import { createDefaultStartingBundleChoiceSelections, getLineageIdentityCatalog } from '../../src/game-shell/characterCreationCatalog.js';
import { createNativeNewGameSnapshot } from '../../src/game-shell/nativeNewGameSnapshot.js';
import { getDefaultWorldSelection } from '../../src/game-shell/worldSelectionCatalog.js';
import { isNativeTargetCampaignSnapshot } from '../../../../packages/engines/game-engine/src/native-campaign-rules.js';
import type { QuestJournalEntryState } from '../../../../packages/shared/types/src/index.js';
import '../../src/index.css';

const lineage = getLineageIdentityCatalog('lineage.human')!;
const world = getDefaultWorldSelection('backstory.local');
const origin = createNativeNewGameSnapshot({
  ...createDefaultCharacterCreationFormState('slot-1'),
  playerName: 'Independent Review Fixture',
  hairColorId: lineage.hairColorOptions[0]!.id, eyeColorId: lineage.eyeColorOptions[0]!.id,
  skinToneId: lineage.skinToneOptions[0]!.id, backstoryId: 'backstory.local',
  continentId: world.continentId, regionId: world.regionId, startingSettlementId: world.settlementId,
  startingBundleId: 'starting_bundle.hunter',
  startingBundleChoiceSelections: createDefaultStartingBundleChoiceSelections('starting_bundle.hunter')
}, 'account.u3c.fixture');
const corrupt = structuredClone(origin);
Reflect.deleteProperty(corrupt.playerState, 'gear');
if (!isNativeTargetCampaignSnapshot(origin) || isNativeTargetCampaignSnapshot(corrupt)) {
  throw new Error('Unexpected genuine native validation result');
}

function freeze<T>(value: T): T {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(freeze);
    Object.freeze(value);
  }
  return value;
}

function record(id: string, category: string, title: string, statusLabel?: string) {
  return { id, category, title, regionLabel: 'Fixture harbor', rewardLabel: 'Recorded terms',
    summary: `Retained summary for ${title}`, statusLabel, objectives: [], rewards: [], relatedLocations: [], tags: [] };
}

const snapshot = structuredClone(origin);
// The following rows deliberately include invalid metadata and are never admitted or saved by the World owner.
snapshot.sessionState.questJournal = [
  record('fixture.known', 'contracts', 'Signal station offer', 'Reader’s watch (1/2)'),
  record('fixture.active', 'active', 'Keep the lamps burning during the long winter tide'),
  record('fixture.complete', 'completed', 'Finished crossing', 'Signed / sealed'),
  record('fixture.failed', 'failed', 'Missed tide', '   '),
  record('fixture.unknown', 'fixture_unknown_category', 'Retained weather report'),
  record('quest.ashen_reef_survey', 'contracts', 'Soundings duplicate A'),
  record('quest.ashen_reef_survey', 'active', 'Soundings duplicate B'),
] as QuestJournalEntryState[];
const empty = structuredClone(origin);
empty.sessionState.questJournal = [];
const projected = structuredClone(origin);
projected.playerState.currency.gold += 5;
const before = JSON.stringify({ origin, snapshot, empty, projected });
freeze(origin);
freeze(snapshot);
freeze(empty);
freeze(projected);

type Variant = 'offered' | 'accepted' | 'suspended' | 'unavailable' | 'withdrawn' | 'paid' | 'noReceipt' | 'pending' | 'pendingNoLink' | 'reaccept' | 'completePending' | 'withdrawPending' | 'empty' | 'workOnly';
const initialWork = { status: 'offered', soundingsActive: false, committedWallet: origin.playerState.currency } as const;
const accepted = { ...initialWork, phase: 'accepted', status: 'accepted' } as const;
const withdrawn = { ...initialWork, phase: 'withdrawn' } as const;
const paid = { ...initialWork, phase: 'paid', status: 'paid' } as const;
const workByVariant: Record<Variant, ClearQuayView | undefined> = freeze({
  offered: initialWork, accepted, suspended: { ...accepted, status: 'unavailable', soundingsActive: true },
  unavailable: { ...accepted, status: 'unavailable', reason: 'wrong_context' }, withdrawn,
  paid: { ...paid, payment: { copper: 9, hours: 1 } }, noReceipt: paid,
  pending: initialWork, pendingNoLink: initialWork, reaccept: withdrawn,
  completePending: accepted, withdrawPending: accepted, empty: undefined, workOnly: accepted,
});
const seen: string[] = [];

function Fixture() {
  const [variant, setVariant] = useState<Variant>('offered');
  const [instance, setInstance] = useState(0);
  const pending = ['pending', 'pendingNoLink', 'reaccept', 'completePending', 'withdrawPending'].includes(variant);
  Object.assign(window, { u3cFixture: { set: setVariant, remount: () => setInstance(n => n + 1),
    calls: () => seen.slice(), intact: () => before === JSON.stringify({ origin, snapshot, empty, projected }) } });
  return <main data-variant={variant}>
    {pending && <WorldActionPreview action="turn_in" confirmed={origin} projected={projected} outcome={null} />}
    <WorldQuestJournal key={instance} snapshot={variant === 'empty' || variant === 'workOnly' ? empty : snapshot}
      work={workByVariant[variant]} workPending={pending}
      onOpenHome={variant === 'pendingNoLink' ? undefined : () => seen.push('Home')}
      onOpenWorld={() => seen.push('World')} />
    <WorldInteractionDetail label="Constructed detail" presentation="office" title="Review the terms"
      summary="Recorded conditions" objectives={['First retained objective', 'Second retained objective']}
      terms="Recorded reward" back={<button type="button" onClick={() => seen.push('Back')}>Back</button>} />
  </main>;
}

document.body.dataset.validator = 'baseline-admitted-corrupt-gear-refused';
createRoot(document.getElementById('root')!).render(<Fixture />);
