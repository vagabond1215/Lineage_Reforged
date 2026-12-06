import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import { createDefaultCharacterCreationFormState } from '../src/game-shell/characterCreationForm.ts';
import { createDefaultStartingBundleChoiceSelections, getLineageIdentityCatalog } from '../src/game-shell/characterCreationCatalog.ts';
import { getDefaultWorldSelection } from '../src/game-shell/worldSelectionCatalog.ts';

const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom',
  optimizeDeps: { noDiscovery: true, include: [] } });
test.after(() => vite.close());
const { createNativeNewGameSnapshot } = await vite.ssrLoadModule('/src/game-shell/nativeNewGameSnapshot.ts');
const { WorldCharacterPanel, WORLD_CHARACTER_SECTIONS } = await vite.ssrLoadModule('/src/features/WorldCharacterPanel.tsx');
const { readWorldCharacter } = await vite.ssrLoadModule('/src/game-shell/worldCharacterPresentation.ts');
const { GEAR_SLOT_IDS } = await vite.ssrLoadModule('/../../packages/engines/game-engine/src/gear-instance-owner.ts');
const { isNativeTargetCampaignSnapshot } = await vite.ssrLoadModule('/../../packages/engines/game-engine/src/native-campaign-rules.ts');

function founder() {
  const identity = getLineageIdentityCatalog('lineage.human');
  const world = getDefaultWorldSelection('backstory.local');
  return createNativeNewGameSnapshot({
    ...createDefaultCharacterCreationFormState('slot-1'), playerName: 'Ariadne Northwind of Starfall',
    hairColorId: identity.hairColorOptions[0].id, eyeColorId: identity.eyeColorOptions[0].id,
    skinToneId: identity.skinToneOptions[0].id, backstoryId: 'backstory.local',
    continentId: world.continentId, regionId: world.regionId, startingSettlementId: world.settlementId,
    startingBundleId: 'starting_bundle.hunter',
    startingBundleChoiceSelections: createDefaultStartingBundleChoiceSelections('starting_bundle.hunter')
  }, 'account.world.character');
}

function stack(quantity) {
  return { itemId: 'item.bread_loaf', itemKey: 'bread_loaf', quantity };
}

function freeze(value) {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    for (const child of Object.values(value)) freeze(child);
    Object.freeze(value);
  }
  return value;
}

function render(snapshot, section) {
  return renderToStaticMarkup(React.createElement(WorldCharacterPanel, { snapshot, section, onSection() {} }));
}

test('World reads each physical position and container, exactly one row per item or stack', () => {
  const snapshot = founder();
  const state = snapshot.playerState;
  const sword = (id, location, durability) => ({
    itemInstanceId: `gear.u2.${id}`, itemId: 'item.arming_sword', itemKey: 'arming_sword', durability, location
  });
  state.inventory.bags = [
    { id: 'bag.world.one', label: 'Trail Pack', slotCapacity: 50, stacks: [stack(2), stack(4)] },
    { id: 'bag.world.two', label: 'Satchel', slotCapacity: 50, stacks: [stack(9)] }
  ];
  state.inventory.overflow = [stack(1)];
  state.gear.instances = [
    sword('left', { kind: 'worn', slotId: 'slot.equipment.weapon.left' }, 0.553),
    sword('right', { kind: 'worn', slotId: 'slot.equipment.weapon.right' }, 1),
    sword('carried', { kind: 'bag', bagId: 'bag.world.two' }, 0.1001),
    sword('overflow', { kind: 'overflow' }, 0.654)
  ];
  state.currency = { gold: 0, silver: 23, copper: 109 };
  assert.equal(isNativeTargetCampaignSnapshot(snapshot), true);
  const before = JSON.stringify(snapshot);
  const view = readWorldCharacter(freeze(snapshot));
  assert.deepEqual(view.slots.map(slot => slot.key), GEAR_SLOT_IDS);
  for (const name of ['Equipment · Back', 'Clothing · Back', 'Equipment · Chest armor', 'Clothing · Chest']) {
    assert.equal(view.slots.find(slot => slot.label === name)?.item, null);
  }
  assert.deepEqual(view.slots.slice(-10).map(slot => slot.label),
    ['Left', 'Right'].flatMap(side => [1, 2, 3, 4, 5].map(finger => `Accessory · ${side} ring · Finger ${finger}`)));
  assert.deepEqual(view.slots.filter(slot => slot.item).map(slot => [slot.item.name, slot.item.durability]),
    [['Arming Sword', 0.553], ['Arming Sword', 1]]);
  assert.deepEqual(view.gear.map(item => [item.name, item.location, item.durability]),
    [['Arming Sword', 'Satchel', 0.1001], ['Arming Sword', 'Overflow', 0.654]]);
  assert.deepEqual(view.stacks.map(item => [item.name, item.location, item.quantity]),
    [['Bread Loaf', 'Trail Pack', 2], ['Bread Loaf', 'Trail Pack', 4], ['Bread Loaf', 'Satchel', 9], ['Bread Loaf', 'Overflow', 1]]);
  assert.equal(new Set(view.stacks.map(stack => stack.key)).size, 4);
  assert.deepEqual(view.wallet.map(coin => [coin.label, coin.quantity]),
    [['Gold Crown', 0], ['Silver Shard', 23], ['Copper Penny', 109]]);
  const equipment = render(snapshot, 'Equipment');
  const inventory = render(snapshot, 'Inventory');
  assert.equal([...equipment.matchAll(/>Unoccupied</g)].length, 36);
  assert.match(equipment, /55% durability/);
  assert.match(inventory, /65% durability/);
  assert.match(inventory, /Inspect Bread Loaf · Trail Pack, item 2/);
  assert.match(inventory, /Overflow/);
  const overview = render(snapshot, 'Overview');
  assert.equal([...overview.matchAll(/aria-label="Inspect Arming Sword/g)].length, 2);
  assert.doesNotMatch(overview, /Unoccupied|Finger 1/);
  assert.equal(JSON.stringify(snapshot), before);
});

test('World reads catalog names, canonical attributes, stable recorded skill ranks, and retained condition', () => {
  const snapshot = founder();
  const state = snapshot.playerState;
  state.skills = [
    { id: 'skill.resource.spotting', rank: 25, source: 'trained', progression: {
      progressionTrackId: 'progression_track.resource', currentBandId: 'familiar',
      unlockedBandIds: ['clumsy'], breakthroughProgress: 4, lastBreakthroughRank: 25
    }},
    { id: 'skill.internal.unknown_one', rank: 25, source: 'innate' },
    { id: 'skill.knowledge.civic_lore', rank: 55, source: 'trained' },
    { id: 'skill.internal.unknown_two', rank: 1, source: 'innate' }
  ];
  state.traits = [{ id: 'trait.lineage.human.adaptable', source: 'lineage' },
    { id: 'trait.internal.unknown', source: 'innate' }];
  state.activeEffects = ['stagger', 'effect.internal.hidden'];
  state.resourceRuntime.modifiers = [{
    id: 'modifier.fixture.rest', label: 'Travel fatigue', sourceType: 'system', sourceId: null,
    maxFlat: {}, maxPercent: {}, tickDeltaFlat: {}, expiresAtTick: 12, notes: []
  }];
  assert.equal(isNativeTargetCampaignSnapshot(snapshot), true);
  const view = readWorldCharacter(freeze(snapshot));
  const attributes = ['STR', 'DEX', 'AGI', 'CON', 'VIT', 'INT', 'WIS', 'SPT', 'CHA'];
  const names = ['Strength', 'Dexterity', 'Agility', 'Constitution', 'Vitality', 'Intelligence', 'Wisdom', 'Spirit', 'Charisma'];
  assert.deepEqual(view.attributes.map(({ key, label, value }) => [key, label, value]),
    attributes.map((key, index) => [key, names[index], state.attributes[key]]));
  assert.equal(view.backstory, 'Local');
  assert.equal(view.lineage, state.originProfile.lineageLabel);
  assert.deepEqual(view.leadingSkills.map(skill => skill.key), [
    'skill.knowledge.civic_lore', 'skill.resource.spotting', 'skill.internal.unknown_one'
  ]);
  assert.deepEqual(view.skills.map(skill => skill.key), state.skills.map(skill => skill.id));
  assert.match(render(snapshot, 'Skills'), /Spotting<\/strong> · Rank 25 · Trained/);
  assert.match(render(snapshot, 'Skills'), /Current band · Familiar/);
  assert.match(render(snapshot, 'Skills'), /Breakthrough progress · 4/);
  assert.match(render(snapshot, 'Skills'), /Last breakthrough rank · 25/);
  assert.match(render(snapshot, 'Condition'), /Adaptable · Lineage/);
  assert.match(render(snapshot, 'Condition'), /Unknown trait/);
  assert.match(render(snapshot, 'Condition'), /Stagger/);
  assert.match(render(snapshot, 'Condition'), /Unknown effect/);
  assert.match(render(snapshot, 'Condition'), /Travel fatigue · Expires at tick 12/);
  const views = WORLD_CHARACTER_SECTIONS.map(section => render(snapshot, section)).join('');
  assert.doesNotMatch(views, /(?:skill|trait|item|slot|modifier|effect)\.[\w.]+|\b(?:Equip|Unequip|Use|Sell|Drop|Repair)\b/);
});

test('World distinguishes absent identity and condition data from unidentified metadata and invalid gear', () => {
  const snapshot = founder();
  const state = snapshot.playerState;
  state.coreData.backstoryId = null;
  state.coreData.identityProfile = null;
  state.skills = [];
  state.traits = [];
  state.activeEffects = [];
  state.resourceRuntime.modifiers = [];
  state.inventory = { bags: [], overflow: [] };
  state.gear.instances = [];
  const view = readWorldCharacter(snapshot);
  assert.equal(view.backstory, null);
  assert.match(render(snapshot, 'Overview'), /No traits, effects or resource modifiers recorded/);
  assert.match(render(snapshot, 'Condition'), /No recorded effects/);
  assert.match(render(snapshot, 'Inventory'), /No carried gear/);
  assert.match(render(snapshot, 'Inventory'), /No item stacks/);
  state.coreData.backstoryId = 'backstory.unknown';
  assert.equal(readWorldCharacter(snapshot).backstory, 'Unknown backstory');
  state.gear.instances.push({ itemInstanceId: 'bad', itemId: 'item.unknown', itemKey: 'unknown',
    durability: 1, location: { kind: 'overflow' } });
  assert.throws(() => readWorldCharacter(snapshot), /not admitted/);
});
