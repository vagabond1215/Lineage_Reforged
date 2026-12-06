import { useRef, useState } from 'react';
import type { NativeFreshCampaignSnapshot } from '../../../../packages/engines/game-engine/src/native-campaign-rules.js';
import type { CampaignSessionControl } from '../../../../packages/engines/game-engine/src/campaign-session.js';
import { AppLayout } from '../components/layout/AppLayout.js';
import { SideNav } from '../components/SideNav.js';
import { TopResourceMeter } from '../components/ui/TopResourceMeter.js';
import { NativeCharacterPanel } from '../features/NativeCharacterPanel.js';
import { WorldCharacterPanel, type WorldCharacterSection } from '../features/WorldCharacterPanel.js';
import { NativeSelectedCandidatePanel, type NativeCandidateAction, type ClearQuayView } from './NativeSelectedCandidatePanel.js';
import type { NavItem, TabId } from '../types.js';
import type { GameShellNotice } from './state.js';
import { WorldActionPreview, worldLocation, worldWallet, type WorldPreviewAction, type WorldSaveOutcome } from './WorldActionPreview.js';

const shellButton = 'rounded border border-[color:var(--color-border-soft)] px-2 py-1 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-[color:var(--color-border-active)] disabled:opacity-50';

const reviewDestinations: NavItem[] = [
  { id: 'character', label: 'Character', icon: 'character', accent: 'var(--color-character)', hint: 'Inspect native character' },
  { id: 'inventory', label: 'Inventory', icon: 'inventory', accent: 'var(--color-character)', hint: 'Inspect native inventory' }
];
const candidateDestinations: NavItem[] = [
  ...reviewDestinations,
  { id: 'world', label: 'World', icon: 'world', accent: 'var(--color-character)', hint: 'Travel' },
  { id: 'quests', label: 'Quests', icon: 'quests', accent: 'var(--color-character)', hint: 'Quest journal' },
  { id: 'activity', label: 'Activity', icon: 'activity', accent: 'var(--color-character)', hint: 'Nearby activity' }
];

/** Default selected review remains read-only; isolated QA/staging entries bind the candidate owner route. */
export function NativeCharacterReviewShell({ snapshot, onReturnToMainMenu,
  control, onSnapshotChange, onSave, onQuickSave, onNativeAction, onRetireCharacter, worldEntry,
  worldSavePending, worldSaveOutcome = null, worldNotice, clearQuayView, worldPreview }: {
  snapshot: NativeFreshCampaignSnapshot;
  onReturnToMainMenu: () => void;
  control?: CampaignSessionControl<NativeFreshCampaignSnapshot>;
  onSnapshotChange?: (snapshot: NativeFreshCampaignSnapshot,
    control: CampaignSessionControl<NativeFreshCampaignSnapshot>) => void;
  onSave?: () => void;
  onQuickSave?: () => void;
  onNativeAction?: (action: NativeCandidateAction) => void;
  onRetireCharacter?: () => void;
  worldEntry?: string;
  worldSavePending?: boolean;
  worldSaveOutcome?: WorldSaveOutcome;
  worldNotice?: GameShellNotice | null;
  clearQuayView?: ClearQuayView;
  worldPreview?: { action: WorldPreviewAction; snapshot: NativeFreshCampaignSnapshot };
}) {
  const [activeTab, setActiveTab] = useState<'home' | 'character' | 'inventory' | 'world' | 'quests' | 'activity'>(
    worldEntry ? 'home' : 'character');
  const [characterSection, setCharacterSection] = useState<WorldCharacterSection>('Overview');
  const focusHeading = useRef(false);
  const openCharacter = (section: WorldCharacterSection) => {
    if (activeTab === 'character' && characterSection === section) return;
    focusHeading.current = true;
    setCharacterSection(section);
    setActiveTab('character');
  };
  const openScenePane = (tab: 'home' | 'world') => {
    if (activeTab === tab) return;
    focusHeading.current = true;
    setActiveTab(tab);
  };
  const attachHeading = (heading: HTMLHeadingElement | null) => {
    if (heading && focusHeading.current) {
      focusHeading.current = false;
      heading.focus({ preventScroll: true });
    }
  };
  const resources = snapshot.playerState.resources;
  const meters = [
    { label: 'HP', current: resources.hp.current, max: resources.hp.max, color: 'var(--color-hp-fill)' },
    { label: 'MP', current: resources.mp.current, max: resources.mp.max, color: 'var(--color-mp-fill)' },
    { label: 'ST', current: resources.stamina.current, max: resources.stamina.max, color: 'var(--color-stamina-fill)' }
  ];
  const candidate = !!control && !!onSnapshotChange && !!onSave && !!onNativeAction;
  const destinations = worldEntry ? candidateDestinations.filter(item => item.id === 'character' || item.id === 'world' || item.id === 'quests')
    : candidate ? candidateDestinations : reviewDestinations;
  const activePanel = worldEntry && activeTab === 'character'
    ? <WorldCharacterPanel snapshot={snapshot} section={characterSection} onSection={openCharacter}
        headingRef={heading => {
          if (heading && focusHeading.current) {
            focusHeading.current = false;
            heading.focus();
          }
        }} />
    : activeTab === 'character' || activeTab === 'inventory'
    ? <NativeCharacterPanel key={activeTab} snapshot={snapshot} mode={activeTab}
        {...(candidate ? { control, onSnapshotChange } : {})} />
    : (candidate || worldEntry) && onNativeAction
      ? <NativeSelectedCandidatePanel snapshot={snapshot} mode={activeTab} onAction={onNativeAction}
          worldEntry={!!worldEntry}
          {...(worldEntry ? {
            ...(clearQuayView ? { clearQuayView } : {}),
            onOpenHome: () => openScenePane('home'),
            onOpenWorld: () => openScenePane('world'),
            headingRef: attachHeading,
            workPending: worldPreview?.action === 'accept' || worldPreview?.action === 'withdraw' ||
              worldPreview?.action === 'complete'
          } : {})}
          hasUnpublishedState={worldEntry ? !!worldSavePending : control?.hasUnpublishedGameplayState ?? false} />
      : null;
  if (worldEntry) return <div className="world-gameplay h-[100dvh] overflow-hidden" data-native-review="true"
    data-native-candidate="false" data-world-gameplay="true">
    <AppLayout
      topBar={<header className="border-b border-[color:var(--color-border-soft)] px-3 py-1.5">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
          <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
            <button type="button" className={`${shellButton} aria-[current=page]:border-[color:var(--color-border-active)]`}
              aria-current={activeTab === 'home' ? 'page' : undefined} onClick={() => openScenePane('home')}>Home</button>
            <strong className="min-w-0 [overflow-wrap:anywhere]">{snapshot.playerState.coreData.playerName}</strong>
            <button type="button" aria-label="Open Inventory" className={shellButton}
              onClick={() => openCharacter('Inventory')}>Inventory</button>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" className={shellButton} onClick={onSave}
              disabled={!worldSavePending || worldSaveOutcome === 'reopen'}>Save</button>
            <button type="button" className={shellButton} onClick={onReturnToMainMenu}>Back to World Characters</button>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[color:var(--color-text-secondary)]">
          <p>{worldSavePending ? 'Confirmed · ' : ''}{worldLocation(snapshot)} · Day {snapshot.clock.day} · {snapshot.clock.season} · World hour {snapshot.clock.tick}</p>
          <p>Wallet {worldWallet(snapshot)}</p>
          <ul className="flex flex-wrap gap-x-2" aria-label="Character resources">
            {meters.map(meter => <li key={meter.label} className="tabular-nums">
              <span style={{ color: meter.color }} aria-hidden="true">● </span>
              {meter.label} {meter.current}/{meter.max}
            </li>)}
          </ul>
        </div>
        {(worldNotice || worldSavePending) && <p role={worldNotice?.tone === 'warning' ? 'alert' : 'status'}
          className="mt-1 break-words text-xs text-[color:var(--color-text-secondary)]">
          {worldNotice?.detail ?? 'Save to commit the prepared action, or return to the roster to discard it.'}
        </p>}
      </header>}
      sideNav={<SideNav items={destinations} activeTab={activeTab === 'home' ? null : activeTab}
        onChange={(tab: TabId) => {
          if (tab === 'character') openCharacter('Overview');
          if (tab === 'world' || tab === 'quests') setActiveTab(tab);
        }} />}
      activePanel={<div key={activeTab} className="world-gameplay-panel panel-scroll h-full min-h-0 overflow-y-auto">
        {worldPreview && <WorldActionPreview action={worldPreview.action} confirmed={snapshot}
          projected={worldPreview.snapshot} outcome={worldSaveOutcome} />}
        {activePanel}
      </div>}
    />
  </div>;

  return <div className="h-screen overflow-hidden" data-native-review="true"
    data-native-candidate={candidate ? 'true' : 'false'}>
    <AppLayout
      topBar={<header className="border-b border-[color:var(--color-border-soft)] bg-[color:var(--color-shell-bar-bg)] px-3 py-2">
        <div className="flex flex-wrap items-center gap-3">
          <div className="min-w-0 flex-1">
            <strong>{snapshot.playerState.coreData.playerName}</strong>
            <span className="ml-2 text-xs text-[color:var(--color-text-secondary)]">Day {snapshot.clock.day} · {snapshot.clock.season}</span>
          </div>
          <div className="min-w-[12rem] flex-[2]" role="group" aria-label="Character resources">
            {meters.map(meter => <TopResourceMeter key={meter.label} meter={meter} />)}
          </div>
          <button type="button" onClick={onReturnToMainMenu}
            className="rounded border border-[color:var(--color-border-soft)] px-2 py-1 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-200">
            Return to menu
          </button>
          {candidate && <>
            <button type="button" onClick={onSave}
              className="rounded border border-[color:var(--color-border-soft)] px-2 py-1 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-200">Save</button>
            <button type="button" onClick={onQuickSave}
              className="rounded border border-[color:var(--color-border-soft)] px-2 py-1 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-200">Quick Save</button>
            {onRetireCharacter && <button type="button" onClick={onRetireCharacter}
              className="rounded border border-[color:var(--color-border-soft)] px-2 py-1 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-200">Retire Character</button>}
          </>}
        </div>
        <p role="status" className="mt-1 break-words text-xs text-[color:var(--color-text-secondary)]">
          {candidate ? 'Native v3 candidate under review. Default gameplay activation remains held.' :
            'Native campaign review only. Gameplay actions and Save are held until the full v3 selected route is ready.'}
        </p>
      </header>}
      sideNav={<SideNav items={destinations} activeTab={activeTab === 'home' ? null : activeTab}
        onChange={(tab: TabId) => {
          if (tab === 'character' || tab === 'inventory' ||
              (candidate && (tab === 'world' || tab === 'quests')) ||
              (candidate && tab === 'activity')) setActiveTab(tab);
        }} />}
      activePanel={activePanel}
    />
  </div>;
}
