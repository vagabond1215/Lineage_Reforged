import backstoryCatalog from '../../../../packages/content/base/player/backstories.json' with { type: 'json' };
import skillCatalog from '../../../../packages/content/base/player/skills.json' with { type: 'json' };
import traitCatalog from '../../../../packages/content/base/player/traits.json' with { type: 'json' };
import effectCatalog from '../../../../packages/content/base/player/skill_effects.json' with { type: 'json' };
import statusCatalog from '../../../../packages/content/base/game/combat_health_vocabulary.json' with { type: 'json' };
import progressionCatalog from '../../../../packages/content/base/player/progression_tracks.json' with { type: 'json' };
import currencyCatalog from '../../../../packages/content/base/civilization/currency_system.json' with { type: 'json' };
import type { GearSlotId } from '../../../../packages/engines/game-engine/src/gear-instance-owner.js';
import type { NativeFreshCampaignSnapshot } from '../../../../packages/engines/game-engine/src/native-campaign-rules.js';
import { CHARACTER_ATTRIBUTE_ORDER, getCharacterAttributeLabel } from './characterAttributes.js';
import { readNativeSelectedCharacter, type NativeGearPresentation } from './nativeSelectedCharacter.js';

const catalogNames = (records: readonly { id: string; name: string }[]) =>
  new Map(records.map(({ id, name }) => [id, name]));
const backstories = catalogNames(backstoryCatalog.records);
const skills = catalogNames(skillCatalog.records);
const traits = catalogNames(traitCatalog.records);
const effects = catalogNames([...effectCatalog.records, ...statusCatalog.records]);
for (const record of statusCatalog.records) effects.set(record.slug, record.name);
for (const name of [...effects.values()]) effects.set(name, name);
const tracks = new Map(progressionCatalog.records.map(track => [track.id, track]));
const denominations = currencyCatalog.records.find(system => system.id === 'currency.crown_standard')!.denominations;

const coinLabels = ([
  ['gold', 'gold_crown'], ['silver', 'silver_shard'], ['copper', 'copper_penny']
] as const).map(([key, unit]) => ({ key,
  label: denominations.find(denomination => denomination.unit === unit)!.label
}));

const positions = {
  'slot.equipment.weapon.left': 'Equipment · Left-hand weapon',
  'slot.equipment.weapon.right': 'Equipment · Right-hand weapon',
  'slot.equipment.armor.head': 'Equipment · Head armor',
  'slot.equipment.armor.shoulder': 'Equipment · Shoulder armor',
  'slot.equipment.armor.chest': 'Equipment · Chest armor',
  'slot.equipment.armor.arm': 'Equipment · Arm armor',
  'slot.equipment.armor.hand': 'Equipment · Hand armor',
  'slot.equipment.armor.waist': 'Equipment · Waist armor',
  'slot.equipment.armor.leg': 'Equipment · Leg armor',
  'slot.equipment.armor.foot': 'Equipment · Foot armor',
  'slot.equipment.back': 'Equipment · Back',
  'slot.clothing.head': 'Clothing · Head',
  'slot.clothing.shoulder': 'Clothing · Shoulder',
  'slot.clothing.chest': 'Clothing · Chest',
  'slot.clothing.arm': 'Clothing · Arm',
  'slot.clothing.hand': 'Clothing · Hand',
  'slot.clothing.waist': 'Clothing · Waist',
  'slot.clothing.leg': 'Clothing · Leg',
  'slot.clothing.foot': 'Clothing · Foot',
  'slot.clothing.back': 'Clothing · Back',
  'slot.accessory.ear.left': 'Accessory · Left ear',
  'slot.accessory.ear.right': 'Accessory · Right ear',
  'slot.accessory.eye.left': 'Accessory · Left eye',
  'slot.accessory.eye.right': 'Accessory · Right eye',
  'slot.accessory.neck': 'Accessory · Neck',
  'slot.accessory.arms': 'Accessory · Arms',
  'slot.accessory.waist': 'Accessory · Waist',
  'slot.accessory.ankle': 'Accessory · Ankle'
} satisfies Record<Exclude<GearSlotId, `slot.accessory.ring.${string}`>, string>;

function positionLabel(slot: GearSlotId) {
  if (slot in positions) return positions[slot as keyof typeof positions];
  const [, , , side, number] = slot.split('.');
  return `Accessory · ${side === 'left' ? 'Left' : 'Right'} ring · Finger ${number}`;
}

// Match complete identifier tokens from Character records so punctuation inside a label is preserved.
const characterIdentifierToken = /^(?:backstory|bag|combat_status|effect|gear|item|legacy\.account|lineage|modifier|progression_track|skill|skill_effect|slot|status|trait)\.[a-z0-9_-]+(?:\.[a-z0-9_-]+)*$/u;

function recordedLabel(value: unknown, fallback: string, retainedIdentifiers: ReadonlySet<string>) {
  if (typeof value !== 'string' || !/\p{L}/u.test(value) || /\p{C}/u.test(value)) return fallback;
  const token = value.trim();
  return retainedIdentifiers.has(token) || characterIdentifierToken.test(token) ? fallback : value;
}

function gearAt(item: NativeGearPresentation, location: string) {
  return { key: item.itemInstanceId, name: item.name, durability: item.durability, location };
}

/** Read the confirmed native snapshot through its existing validator and physical item reader. */
export function readWorldCharacter(snapshot: NativeFreshCampaignSnapshot) {
  const native = readNativeSelectedCharacter(snapshot);
  const { coreData, originProfile, currency, inventory, resourceRuntime } = snapshot.playerState;
  const retainedIdentifiers = new Set([
    coreData.lineageId, originProfile.lineageId,
    ...inventory.bags.map(bag => bag.id),
    ...resourceRuntime.modifiers.flatMap(({ id, sourceId }) => sourceId ? [id, sourceId] : [id])
  ]);
  const bags = new Map(inventory.bags.map(bag =>
    [bag.id, recordedLabel(bag.label, 'Unnamed bag', retainedIdentifiers)]));
  const container = (location: { kind: 'bag'; bagId: string } | { kind: 'overflow' }) =>
    location.kind === 'overflow' ? 'Overflow' : bags.get(location.bagId) ?? 'Unknown container';
  const recordedSkills = snapshot.playerState.skills.map(skill => {
    const progress = skill.progression;
    const track = progress?.progressionTrackId ? tracks.get(progress.progressionTrackId) : undefined;
    const bandLabel = (id: string) => track?.bands.find(band => band.id === id)?.label ?? 'Unknown band';
    return {
      key: skill.id, name: skills.get(skill.id) ?? 'Unknown skill', rank: skill.rank,
      source: skill.source === 'innate' ? 'Innate' : 'Trained',
      progression: progress && {
        track: track?.name ?? (progress.progressionTrackId ? 'Unknown progression track' : null),
        band: progress.currentBandId ? bandLabel(progress.currentBandId) : null,
        unlocked: progress.unlockedBandIds.map(bandLabel),
        breakthrough: progress.breakthroughProgress,
        lastBreakthroughRank: progress.lastBreakthroughRank
      }
    };
  });
  const modifierLabels = new Map<string, string>();
  const modifiers = resourceRuntime.modifiers.map(modifier => {
    const label = recordedLabel(modifier.label, 'Unknown resource modifier', retainedIdentifiers);
    modifierLabels.set(modifier.id, label);
    modifierLabels.set(modifier.label, label);
    return { key: modifier.id, label, expiresAtTick: modifier.expiresAtTick };
  });
  return {
    name: native.playerName,
    lineage: recordedLabel(originProfile.lineageLabel, 'Lineage not recorded', retainedIdentifiers),
    backstory: coreData.backstoryId ? backstories.get(coreData.backstoryId) ?? 'Unknown backstory' : null,
    attributes: CHARACTER_ATTRIBUTE_ORDER.map(key => ({
      key, label: getCharacterAttributeLabel(key, 'full'), value: native.attributes[key]
    })),
    skills: recordedSkills,
    leadingSkills: [...recordedSkills].sort((left, right) => right.rank - left.rank).slice(0, 3),
    slots: native.slots.map(({ slotId, item }) => {
      const label = positionLabel(slotId);
      return { key: slotId, label, item: item && gearAt(item, label) };
    }),
    gear: native.carriedGear.flatMap(item => item.location.kind === 'worn' ? [] : [gearAt(item, container(item.location))]),
    stacks: native.fungibleStacks.map(({ name, quantity, location }) => ({
      key: JSON.stringify(location), name, quantity, location: container(location)
    })),
    wallet: coinLabels.map(({ key, label }) => ({ label, quantity: currency[key] })),
    traits: snapshot.playerState.traits.map(({ id, source }) => ({
      key: id, label: traits.get(id) ?? 'Unknown trait',
      source: { innate: 'Innate', lineage: 'Lineage', supernatural: 'Supernatural' }[source]
    })),
    effects: snapshot.playerState.activeEffects.map(effect => effects.get(effect) ??
      modifierLabels.get(effect) ?? 'Unknown effect'),
    modifiers
  };
}
