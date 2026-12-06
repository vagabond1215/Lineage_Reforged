import type { WorldPreviewAction, WorldSaveOutcome } from './WorldActionPreview.js';
import type { CSSProperties } from 'react';
import { startTransition, useEffect, useState } from 'react';
import type {
  AccountProfileState,
  SaveSnapshot
} from '../../../../packages/shared/types/src/index.js';
import type {
  CampaignSessionControl
} from '../../../../packages/engines/game-engine/src/campaign-session.js';
import { SideNav } from '../components/SideNav';
import { TopStatusBar } from '../components/TopStatusBar';
import { AppLayout } from '../components/layout/AppLayout';
import { ActivityPanel } from '../features/ActivityPanel';
import { CharacterPanel } from '../features/CharacterPanel';
import { ChroniclePanel } from '../features/ChroniclePanel';
import { CodexPanel } from '../features/CodexPanel';
import { QuestsPanel } from '../features/QuestsPanel';
import { WorldPanel } from '../features/WorldPanel';
import { GameSessionProvider, useGameSession } from '../runtime/GameSessionContext';
import type { TabId } from '../types';
import { InGameSaveControls } from './components/InGameSaveControls';
import { NoticeToast } from './components/NoticeToast';
import { isNativeTargetCampaignSnapshot } from '../../../../packages/engines/game-engine/src/native-campaign-rules.js';
import type { NativeFreshCampaignSnapshot } from '../../../../packages/engines/game-engine/src/native-campaign-rules.js';
import { NativeCharacterReviewShell } from './NativeCharacterReviewShell';
import type { NativeCandidateAction, ClearQuayView } from './NativeSelectedCandidatePanel';
import type { GameShellNotice, SaveSlotId, SaveSlotSummary } from './state.js';

type InGameShellProps = {
  accountProfile: AccountProfileState;
  snapshot: SaveSnapshot;
  campaignSessionControl: CampaignSessionControl;
  nativeCandidate?: boolean;
  onNativeAction?: (action: NativeCandidateAction) => void;
  worldEntry?: string;
  clearQuayView?: ClearQuayView;
  worldCommittedSnapshot?: NativeFreshCampaignSnapshot;
  worldSaveOutcome?: WorldSaveOutcome;
  worldPreviewAction?: WorldPreviewAction;
  slots: SaveSlotSummary[];
  activeSlotId: SaveSlotId;
  hasUnsavedChanges: boolean;
  notice: GameShellNotice | null;
  onDismissNotice: () => void;
  onSnapshotChange: (
    snapshot: SaveSnapshot,
    campaignSessionControl: CampaignSessionControl
  ) => void;
  onSave: () => void;
  onQuickSave: () => void;
  onRetireCharacter: () => void;
  onReturnToMainMenu: () => void;
};

type InGameShellContentProps = Omit<
  InGameShellProps,
  'accountProfile' | 'snapshot' | 'campaignSessionControl' | 'onSnapshotChange'
>;

function InGameShellContent({
  slots,
  activeSlotId,
  hasUnsavedChanges,
  notice,
  onDismissNotice,
  onSave,
  onQuickSave,
  onRetireCharacter,
  onReturnToMainMenu
}: InGameShellContentProps) {
  const [activeTab, setActiveTab] = useState<TabId | null>('character');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const {
    snapshot,
    uiViewModel,
    updateSnapshot,
    bodyStatePresentation,
    dismissBodyStateToast
  } = useGameSession();
  const activeSlot = slots.find((slot) => slot.id === activeSlotId) ?? null;
  const quickSaveSlot = slots.find((slot) => slot.kind === 'quick') ?? null;
  const activeNotice = notice ?? bodyStatePresentation.toast;
  const dismissActiveNotice = notice ? onDismissNotice : dismissBodyStateToast;
  const activeNoticeIdentity = notice ?? bodyStatePresentation.toastId;
  const pinnedIds = snapshot.sessionState.pinnedRecordIds;
  const activeNav =
    uiViewModel.navItems.find((item) => item.id === activeTab) ??
    uiViewModel.navItems[0]!;
  const accent = activeNav.accent;

  const sharedPanelProps = {
    accent,
    searchQuery: '',
    pinnedIds,
    onTogglePin: (id: string) => {
      const nextPinnedIds = pinnedIds.includes(id)
        ? pinnedIds.filter((itemId) => itemId !== id)
        : [...pinnedIds, id];

      updateSnapshot(
        {
          ...snapshot,
          sessionState: {
            ...snapshot.sessionState,
            pinnedRecordIds: nextPinnedIds
          }
        },
        {
          ownerKind: 'persisted_preference'
        }
      );
    }
  };

  let activePanel = <div className="h-full" />;

  if (activeTab === 'character') {
    activePanel = <CharacterPanel key="character" {...sharedPanelProps} onOpenInventory={() => setActiveTab('inventory')} />;
  } else if (activeTab === 'inventory') {
    activePanel = <CharacterPanel key="inventory" {...sharedPanelProps} initialSection="inventory" inventoryOnly />;
  } else if (activeTab === 'world') {
    activePanel = <WorldPanel {...sharedPanelProps} />;
  } else if (activeTab === 'activity') {
    activePanel = <ActivityPanel {...sharedPanelProps} />;
  } else if (activeTab === 'codex') {
    activePanel = <CodexPanel {...sharedPanelProps} />;
  } else if (activeTab === 'quests') {
    activePanel = <QuestsPanel {...sharedPanelProps} />;
  } else if (activeTab === 'chronicle') {
    activePanel = <ChroniclePanel {...sharedPanelProps} />;
  }

  useEffect(() => {
    if (notice && bodyStatePresentation.toast) {
      dismissBodyStateToast();
    }
  }, [bodyStatePresentation.toast, dismissBodyStateToast, notice]);

  return (
    <div className="h-screen overflow-hidden" style={{ '--tab-accent': accent } as CSSProperties}>
      <AppLayout
        topBar={
          <TopStatusBar
            {...uiViewModel.topBar}
            readinessCard={uiViewModel.character.readinessCard}
            bodyState={bodyStatePresentation.snapshot}
            meters={uiViewModel.topBarMeters}
            notifications={uiViewModel.notifications}
            settingsOpen={settingsOpen}
            onToggleSettings={() => setSettingsOpen((current) => !current)}
            settingsContent={
              <InGameSaveControls
                activeSlot={activeSlot}
                quickSaveSlot={quickSaveSlot}
                hasUnsavedChanges={hasUnsavedChanges}
                onSave={onSave}
                onQuickSave={onQuickSave}
                onRetireCharacter={onRetireCharacter}
                onReturnToMainMenu={onReturnToMainMenu}
                embedded
              />
            }
          />
        }
        sideNav={
          <SideNav
            items={uiViewModel.navItems}
            activeTab={activeTab}
            onChange={(tab) =>
              startTransition(() => {
                setSettingsOpen(false);
                setActiveTab((current) => (current === tab ? null : tab));
              })
            }
          />
        }
        activePanel={activePanel}
      />
      {activeNotice && <NoticeToast notice={activeNotice} identity={activeNoticeIdentity} onDismiss={dismissActiveNotice} />}
    </div>
  );
}

export function InGameShell({
  accountProfile,
  snapshot,
  campaignSessionControl,
  nativeCandidate = false,
  worldEntry,
  clearQuayView,
  worldCommittedSnapshot,
  worldSaveOutcome = null,
  worldPreviewAction,
  onNativeAction,
  slots,
  activeSlotId,
  hasUnsavedChanges,
  notice,
  onDismissNotice,
  onSnapshotChange,
  onSave,
  onQuickSave,
  onRetireCharacter,
  onReturnToMainMenu
}: InGameShellProps) {
  if (snapshot.snapshotVersion === 'lineage.save_snapshot.v3') {
    if (worldEntry && !worldCommittedSnapshot) {
      return <div role="alert" className="p-4">
        <h1>World progress could not be verified</h1>
        <button type="button" onClick={onReturnToMainMenu}>Back to World Characters</button>
      </div>;
    }
    return isNativeTargetCampaignSnapshot(snapshot)
      ? <NativeCharacterReviewShell snapshot={worldCommittedSnapshot ?? snapshot}
          onReturnToMainMenu={onReturnToMainMenu}
          {...(worldEntry ? { worldEntry, onSave, worldSavePending: hasUnsavedChanges, worldNotice: notice,
            worldSaveOutcome,
            ...(worldPreviewAction ? { worldPreview: { action: worldPreviewAction, snapshot } } : {}),
            ...(clearQuayView ? { clearQuayView } : {}),
            ...(onNativeAction ? { onNativeAction } : {}) } :
            nativeCandidate ? { control: campaignSessionControl as CampaignSessionControl<NativeFreshCampaignSnapshot>,
            onSnapshotChange: onSnapshotChange as (nextSnapshot: NativeFreshCampaignSnapshot,
              control: CampaignSessionControl<NativeFreshCampaignSnapshot>) => void,
            onSave, onQuickSave, ...(onNativeAction ? { onNativeAction } : {}), onRetireCharacter } : {})} />
      : <div role="alert" className="p-4 text-[color:var(--color-text-primary)]">
          <h1>Native campaign cannot be opened</h1>
          <p>The current-format campaign failed admission. Its saved record was not changed.</p>
          <button type="button" onClick={onReturnToMainMenu}>Return to menu</button>
        </div>;
  }
  return (
    <GameSessionProvider
      accountProfile={accountProfile}
      snapshot={snapshot}
      campaignSessionControl={campaignSessionControl}
      onSnapshotChange={onSnapshotChange}
    >
      <InGameShellContent
        slots={slots}
        activeSlotId={activeSlotId}
        hasUnsavedChanges={hasUnsavedChanges}
        notice={notice}
        onDismissNotice={onDismissNotice}
        onSave={onSave}
        onQuickSave={onQuickSave}
        onRetireCharacter={onRetireCharacter}
        onReturnToMainMenu={onReturnToMainMenu}
      />
    </GameSessionProvider>
  );
}
