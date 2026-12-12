import { createRoot } from 'react-dom/client';
import { createDefaultAccountProfileState } from '../../../../packages/engines/game-engine/src/legacy-account';
import { TopStatusBar } from '../../src/components/TopStatusBar';
import { createBodyStatePresentationSnapshot } from '../../src/runtime/bodyStatePresentation';
import { demoSnapshot } from '../../src/runtime/demoSnapshot';
import { GameSessionProvider } from '../../src/runtime/GameSessionContext';
import { useUiViewModel } from '../../src/runtime/UiViewModelContext';
import type { ConditionStripViewModel } from '../../src/types';
import '../../src/index.css';
import '../../src/styles/main-menu-refinement.css';

const injected: ConditionStripViewModel = {
  primary: [{ id: 'hydration', label: 'Thirsty', severity: 'warning', tooltip: 'Water needed', trend: 'declining' }],
  secondary: [{ id: 'fatigue', label: 'Exhausted', severity: 'critical', tooltip: 'Rest needed', trend: 'declining' }],
  collapsedLabel: 'Condition: Stable',
  expandedByDefault: false,
};

function Fixture() {
  const viewModel = useUiViewModel();
  return (
    <TopStatusBar
      {...viewModel.topBar}
      conditionStrip={injected}
      meters={viewModel.topBarMeters}
      bodyState={createBodyStatePresentationSnapshot(demoSnapshot)}
      notifications={[]}
      settingsOpen={false}
      onToggleSettings={() => {}}
      settingsContent={null}
    />
  );
}

createRoot(document.getElementById('root')!).render(
  <GameSessionProvider
    accountProfile={createDefaultAccountProfileState()}
    snapshot={demoSnapshot}
    campaignSessionControl={{}}
    onSnapshotChange={() => {}}
  >
    <Fixture />
  </GameSessionProvider>,
);
