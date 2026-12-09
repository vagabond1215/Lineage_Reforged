import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { createDefaultAccountProfileState } from '../../../../packages/engines/game-engine/src/legacy-account.js';
import { ActivityPanel } from '../../src/features/ActivityPanel';
import { ChroniclePanel } from '../../src/features/ChroniclePanel';
import { CodexPanel } from '../../src/features/CodexPanel';
import { QuestsPanel } from '../../src/features/QuestsPanel';
import { WorldPanel } from '../../src/features/WorldPanel';
import { GameSessionProvider } from '../../src/runtime/GameSessionContext';
import { UiViewModelProvider, useUiViewModel } from '../../src/runtime/UiViewModelContext';
import { demoSnapshot } from '../../src/runtime/demoSnapshot';
import type { ListItem } from '../../src/types';
import '../../src/index.css';

const panels = {
  activity: ActivityPanel,
  chronicle: ChroniclePanel,
  codex: CodexPanel,
  quests: QuestsPanel,
  world: WorldPanel,
};
const sections = {
  activity: 'employment',
  chronicle: 'all',
  codex: 'flora',
  quests: 'active',
  world: 'world-map',
};
const accountProfile = createDefaultAccountProfileState();
const sectionNote = { title: 'Fixture section note', summary: 'Section summary', groups: [] };

function Witness({ panel }: { panel: keyof typeof panels }) {
  const source = useUiViewModel();
  const [searchQuery, setSearchQuery] = useState('');
  const [showSection, setShowSection] = useState(false);
  const [pinnedIds, setPinnedIds] = useState<string[]>(['fixture.amber']);
  const [lastPin, setLastPin] = useState('');
  const Panel = panels[panel];
  const section = sections[panel];
  const items: ListItem[] = [
    { id: 'fixture.amber', title: 'Amber record', detailTitle: 'Amber details', category: section, detailSummary: '' },
    { id: 'fixture.zephyr', title: 'Zephyr record', detailTitle: 'Zephyr details', category: section,
      detailSummary: 'Zephyr summary', detailGroups: [] },
  ];
  const windowDetails = showSection ? { [section]: sectionNote } : {};
  const viewModel = {
    ...source,
    activity: { ...source.activity, lists: { [section]: items }, windowDetails },
    chronicle: { ...source.chronicle, entries: items, windowDetails },
    codex: { ...source.codex, entries: items, windowDetails },
    quests: { ...source.quests, entries: items, windowDetails },
    world: { ...source.world, locations: [], lists: { [section]: items }, windowDetails },
  };

  return (
    <UiViewModelProvider value={viewModel}>
      <label>Filter fixture records <input value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} /></label>
      <label><input type="checkbox" checked={showSection} onChange={(event) => setShowSection(event.target.checked)} /> Show section note</label>
      <output aria-label="Last pin callback">{lastPin}</output>
      <div data-testid="panel-witness" style={{ height: 900 }}>
        <Panel accent="#9fbca4" searchQuery={searchQuery} pinnedIds={pinnedIds}
          onTogglePin={(id) => {
            setLastPin(id);
            setPinnedIds((current) => current.includes(id) ? current.filter((pin) => pin !== id) : [...current, id]);
          }}
        />
      </div>
    </UiViewModelProvider>
  );
}

const panel = new URLSearchParams(location.search).get('panel');
if (panel !== 'activity' && panel !== 'chronicle' && panel !== 'codex' && panel !== 'quests' && panel !== 'world') {
  throw new Error('Choose one of the five feature panels');
}
const root = document.getElementById('root');
if (!root) throw new Error('Missing fixture root');

createRoot(root).render(
  <GameSessionProvider accountProfile={accountProfile} snapshot={demoSnapshot} campaignSessionControl={{}}
    onSnapshotChange={() => { throw new Error('Read-only fixture interaction attempted a gameplay write'); }}>
    <Witness panel={panel} />
  </GameSessionProvider>,
);
