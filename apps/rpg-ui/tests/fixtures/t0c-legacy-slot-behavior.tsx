import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { createDefaultAccountProfileState } from '../../../../packages/engines/game-engine/src/legacy-account.js';
import { LoadGameScreen } from '../../src/game-shell/components/LoadGameScreen';
import { MainMenuScreen } from '../../src/game-shell/components/MainMenuScreen';
import { createEmptySaveSlotSummaries, type SaveSlotId, type SaveSlotSummary } from '../../src/game-shell/state';
import '../../src/index.css';

const statuses: SaveSlotSummary['status'][] = [
  'empty', 'ready', 'prepared', 'pending_consumers', 'closed', 'incompatible', 'unsupported', 'descendant_unsupported',
];
const slots = createEmptySaveSlotSummaries().slice(0, statuses.length).map((slot, index): SaveSlotSummary => {
  const status = statuses[index]!;
  if (status !== 'ready') return { ...slot, status };

  const metadata = {
    slotId: slot.id, characterName: 'Fixture Hero', level: 1, lineageLabel: 'Human', sexLabel: 'Female',
    classLabel: null, backstoryLabel: 'Traveler', startingBundleLabel: 'Traveler Bundle', regionLabel: 'Starfall Isle',
    settlementLabel: 'Starfall Port', startingSettlementLabel: 'Starfall Port', currentLocationLabel: 'Starfall Port',
    gold: 0, fundsLabel: '0 gold', inGameDate: '1 Spring, Year 1', totalPlayTicks: 0, capturedAtTick: 0,
    lastSavedAt: '2026-12-09T12:00:00.000Z', snapshotVersion: 'lineage.save_snapshot.v3',
  } satisfies NonNullable<SaveSlotSummary['metadata']>;
  return {
    ...slot, ...metadata, status, hasSave: true, metadata, playerName: metadata.characterName,
    lastSavedLabel: 'Fixture timestamp', playtimeLabel: '0 ticks played',
  };
});

const accountProfile = createDefaultAccountProfileState();
const noop = () => {};

function Witness() {
  const [load, setLoad] = useState(false);
  const [selection, select] = useState<SaveSlotId | null>(null);
  const [events, setEvents] = useState<string[][]>([]);
  const record = (action: string, slot: SaveSlotId | null) => {
    if (slot) setEvents(previous => [...previous, [action, slot]]);
  };

  return (
    <>
      <output data-testid="slot-callbacks" hidden>{JSON.stringify(events)}</output>
      {load ? (
        <LoadGameScreen slots={slots} notice={null} selectedSlotId={selection} epochMode
          onDismissNotice={noop} onBack={() => setLoad(false)}
          onSelectSlot={id => { select(id); record('select', id); }}
          onLoadSelected={() => record('load', selection)} onDeleteSlot={id => record('delete', id)} />
      ) : (
        <MainMenuScreen accountProfile={accountProfile} slots={slots} notice={null}
          activeSection="characters" addressOnlyDeletion onActiveSectionChange={noop}
          onDismissNotice={noop} onActivateSlot={id => record('activate', id)}
          onDeleteSlot={id => record('delete', id)} onContinue={() => record('continue', 'slot-2')}
          onOpenSettings={noop} onOpenLoadGame={() => setLoad(true)}
          onPurchaseLegacyUnlock={noop} onSelectLegacyPreparation={noop} onSetLegacyPreparationChoice={noop}
          onRemoveLegacyPreparation={noop} onLogout={noop} onExit={noop}
          clockLabel="12:00" clockTitle="Fixture time" />
      )}
    </>
  );
}

createRoot(document.getElementById('root')!).render(<Witness />);
