import { getCurrentPlayerTravelLocationLabel } from '../../../../packages/engines/game-engine/src/player-travel-rules.js';
import type { NativeFreshCampaignSnapshot } from '../../../../packages/engines/game-engine/src/native-campaign-rules.js';
import type { NativeClearQuayCommand } from '../../../../packages/engines/game-engine/src/native-clear-quay.js';
import type { SaveSnapshot } from '../../../../packages/shared/types/src/index.js';
import { SOUNDINGS_QUEST, type WorldProgressRequest } from './worldGameplayProgress.js';

export type WorldSaveOutcome = 'retry' | 'reopen' | null;
export type WorldPreviewAction = Exclude<WorldProgressRequest['action']['kind'], 'clear_quay'>
  | NativeClearQuayCommand['kind'];

const actionLabel: Record<WorldPreviewAction, string> = {
  accept: 'Acceptance',
  withdraw: 'Withdrawal',
  complete: 'Work',
  quest: 'Soundings acceptance',
  travel: 'Travel',
  survey: 'Survey shift',
  turn_in: 'Soundings report'
};

export function worldLocation(snapshot: NativeFreshCampaignSnapshot) {
  return getCurrentPlayerTravelLocationLabel(snapshot as unknown as SaveSnapshot);
}

export function worldWallet(snapshot: NativeFreshCampaignSnapshot) {
  const { gold, silver, copper } = snapshot.playerState.currency;
  return `${gold}g ${silver}s ${copper}c`;
}

export function WorldActionPreview({ action, confirmed, projected, outcome }: {
  action: WorldPreviewAction;
  confirmed: NativeFreshCampaignSnapshot;
  projected: NativeFreshCampaignSnapshot;
  outcome: WorldSaveOutcome;
}) {
  const isWork = action === 'complete' || action === 'accept' || action === 'withdraw';
  const showWallet = isWork || action === 'turn_in';
  const journal = action === 'quest' || action === 'turn_in'
    ? projected.sessionState.questJournal.find(entry => entry.id === SOUNDINGS_QUEST)
    : undefined;
  return <section aria-label="Action preview" className="mx-3 mt-2 space-y-1 rounded border border-[color:var(--color-border-soft)] bg-[color:var(--color-surface-muted)] p-2 text-sm">
    <h2 className="font-semibold">{outcome === 'reopen' ? 'World progress changed' :
      outcome === 'retry' ? 'Save outcome not confirmed' : `${actionLabel[action]} prepared, not saved`}</h2>
    {outcome && <p>{actionLabel[action]}</p>}
    <div className="flex flex-wrap gap-x-4 gap-y-1">
      <p>Last confirmed World hour: {confirmed.clock.tick}</p>
      {showWallet && <p>Last confirmed wallet: {worldWallet(confirmed)}</p>}
      {action === 'travel' && <p>Projected destination: {worldLocation(projected)}</p>}
      {action === 'survey' && <p>Projected survey shifts: {projected.nativeSurvey?.results.length ?? 0} / 4</p>}
      {journal && <p>Projected journal: {journal.title} · {journal.statusLabel}</p>}
      {showWallet && <p>Projected wallet: {worldWallet(projected)}</p>}
      {action !== 'quest' && <p>Projected {isWork ? 'elapsed work' : 'elapsed time'}: {projected.clock.tick - confirmed.clock.tick} hour(s).</p>}
    </div>
  </section>;
}
