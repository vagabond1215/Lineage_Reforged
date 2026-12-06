import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { WorldCharacterPanel, type WorldCharacterSection } from '../../src/features/WorldCharacterPanel.js';
import { createDefaultCharacterCreationFormState } from '../../src/game-shell/characterCreationForm.js';
import { createDefaultStartingBundleChoiceSelections, getLineageIdentityCatalog } from '../../src/game-shell/characterCreationCatalog.js';
import { createNativeNewGameSnapshot } from '../../src/game-shell/nativeNewGameSnapshot.js';
import { getDefaultWorldSelection } from '../../src/game-shell/worldSelectionCatalog.js';
import { isNativeTargetCampaignSnapshot } from '../../../../packages/engines/game-engine/src/native-campaign-rules.js';
import '../../src/index.css';

const lineage = getLineageIdentityCatalog('lineage.human')!;
const place = getDefaultWorldSelection('backstory.local');
const snapshot = createNativeNewGameSnapshot({
  ...createDefaultCharacterCreationFormState('slot-1'),
  playerName: 'Independent Component Fixture',
  hairColorId: lineage.hairColorOptions[0]!.id, eyeColorId: lineage.eyeColorOptions[0]!.id,
  skinToneId: lineage.skinToneOptions[0]!.id, backstoryId: 'backstory.local',
  continentId: place.continentId, regionId: place.regionId, startingSettlementId: place.settlementId,
  startingBundleId: 'starting_bundle.hunter',
  startingBundleChoiceSelections: createDefaultStartingBundleChoiceSelections('starting_bundle.hunter')
}, 'account.u2c.component');
const player = snapshot.playerState;
const makeStack = (quantity: number) => ({ itemId: 'item.bread_loaf', itemKey: 'bread_loaf', quantity });
const makeSword = (suffix: string, location: typeof player.gear.instances[number]['location'], durability: number) => ({
  itemInstanceId: `gear.u2c.${suffix}`, itemId: 'item.arming_sword', itemKey: 'arming_sword', durability, location
});
const modifier = (id: string, label: string, expiresAtTick?: number) => ({
  id, label, sourceType: 'system' as const, sourceId: null, maxFlat: {}, maxPercent: {},
  tickDeltaFlat: {}, notes: [], ...(expiresAtTick === undefined ? {} : { expiresAtTick })
});

player.inventory = {
  bags: [
    { id: 'bag.u2c.one', label: 'Trail Pack', slotCapacity: 20, stacks: [makeStack(2), makeStack(11)] },
    { id: 'bag.u2c.two', label: 'Trail Pack', slotCapacity: 20, stacks: [makeStack(3)] },
    { id: 'bag.u2c.three', label: 'Field Satchel (1/2)', slotCapacity: 20, stacks: [makeStack(13)] }
  ],
  overflow: [makeStack(5)]
};
player.gear.instances = [
  makeSword('worn_left', { kind: 'worn', slotId: 'slot.equipment.weapon.left' }, 0.31),
  makeSword('worn_right', { kind: 'worn', slotId: 'slot.equipment.weapon.right' }, 0.83),
  makeSword('first', { kind: 'bag', bagId: 'bag.u2c.one' }, 0.195),
  makeSword('second', { kind: 'bag', bagId: 'bag.u2c.one' }, 0.743),
  makeSword('third', { kind: 'bag', bagId: 'bag.u2c.two' }, 0.64),
  makeSword('fourth', { kind: 'bag', bagId: 'bag.u2c.three' }, 0.53),
  makeSword('overflow', { kind: 'overflow' }, 0.45)
];
player.currency = { gold: 0, silver: 231, copper: 123456 };
player.skills = [
  { id: 'skill.resource.spotting', rank: 25, source: 'trained', progression: {
    progressionTrackId: 'progression_track.resource', currentBandId: 'familiar',
    unlockedBandIds: ['clumsy', 'familiar'], breakthroughProgress: 0, lastBreakthroughRank: 0
  } },
  { id: 'skill.u2c.unresolved', rank: 25, source: 'innate' },
  { id: 'skill.knowledge.civic_lore', rank: 55, source: 'trained' },
  { id: 'skill.knowledge.general_lore', rank: 1, source: 'innate' }
];
player.traits = [{ id: 'trait.lineage.human.adaptable', source: 'lineage' },
  { id: 'trait.u2c.unresolved', source: 'supernatural' }];
player.activeEffects = ['skill_effect.combat.weapon.hand_to_hand', 'bind', 'Stagger',
  'modifier.u2c.punctuated', 'effect.u2c.unresolved'];
player.resourceRuntime.modifiers = [
  modifier('modifier.u2c.punctuated', 'Survey Watch (1/2)', 12),
  modifier('modifier.u2c.apostrophe', "Sailor's Rest"),
  modifier('modifier.u2c.unknown', 'modifier.u2c.internal', 0)
];

const empty = new URLSearchParams(location.search).has('empty');
if (empty) {
  player.coreData.backstoryId = null;
  player.coreData.identityProfile = null;
  player.skills = [];
  player.traits = [];
  player.activeEffects = [];
  player.resourceRuntime.modifiers = [];
  player.gear.instances = [];
  player.inventory = { bags: [], overflow: [] };
}
if (!isNativeTargetCampaignSnapshot(snapshot)) throw new Error('Constructed fixture is not a valid native snapshot.');

const invalid = structuredClone(snapshot);
invalid.playerState.gear.instances.push(makeSword('invalid', { kind: 'bag', bagId: 'bag.u2c.missing' }, 0.5));
if (isNativeTargetCampaignSnapshot(invalid)) throw new Error('Corrupt physical gear was admitted.');

function freeze(value: unknown) {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    for (const child of Object.values(value)) freeze(child);
    Object.freeze(value);
  }
}
freeze(snapshot);

Object.assign(window, {
  u2cFixtureSnapshot: () => JSON.stringify(snapshot)
});
document.body.dataset.validated = 'true';

function Fixture() {
  const [section, setSection] = useState<WorldCharacterSection>('Overview');
  return <WorldCharacterPanel snapshot={snapshot} section={section} onSection={setSection} />;
}

createRoot(document.getElementById('root')!).render(<Fixture />);
