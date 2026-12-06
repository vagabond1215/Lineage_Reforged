import { useId, useMemo, useState, type ReactNode, type Ref } from 'react';
import type { NativeFreshCampaignSnapshot } from '../../../../packages/engines/game-engine/src/native-campaign-rules.js';
import { readWorldCharacter } from '../game-shell/worldCharacterPresentation.js';

export const WORLD_CHARACTER_SECTIONS = ['Overview', 'Attributes', 'Skills', 'Equipment', 'Inventory', 'Condition'] as const;
export type WorldCharacterSection = (typeof WORLD_CHARACTER_SECTIONS)[number];

type CharacterView = ReturnType<typeof readWorldCharacter>;
type Gear = CharacterView['gear'][number];
type Stack = CharacterView['stacks'][number];

const surface = 'min-w-0 rounded border border-[color:var(--color-border-soft)] p-3';
const secondary = 'text-[color:var(--color-text-secondary)]';
const control = 'rounded border border-[color:var(--color-border-soft)] px-2 py-1 text-left hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-[color:var(--color-border-active)]';
const durability = (value: number) => `${Math.round(value * 100)}% durability`;

function AttributeList({ attributes }: { attributes: CharacterView['attributes'] }) {
  return <dl aria-label="Recorded attributes" className="grid gap-1 sm:grid-cols-2 lg:grid-cols-3">
    {attributes.map(({ key, label, value }) => <div key={key} className="flex justify-between gap-2 rounded bg-[color:var(--color-surface-muted)] px-2 py-1">
      <dt>{label}</dt><dd className="tabular-nums">{value}</dd>
    </div>)}
  </dl>;
}

function Inspection({ item, instance, open, onToggle }: {
  item: Gear | Stack;
  instance?: number;
  open: boolean;
  onToggle: () => void;
}) {
  const detailsId = useId();
  const amount = 'durability' in item ? durability(item.durability) : `Quantity ${item.quantity}`;
  const copyLabel = instance ? `, item ${instance}` : '';
  return <>
    <div className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-1">
      <button type="button" className={`${control} max-w-full [overflow-wrap:anywhere]`}
        aria-label={`Inspect ${item.name} · ${item.location}${copyLabel}`}
        aria-expanded={open} aria-controls={open ? detailsId : undefined} onClick={onToggle}>{item.name}</button>
      <span className={`text-xs ${secondary}`}>{amount}</span>
    </div>
    {open && <div id={detailsId} role="region" aria-label="Item details"
      className={`mt-2 border-l-2 border-[color:var(--color-border-active)] pl-2 text-sm ${secondary}`}>
      <p className="font-semibold">{item.name}</p><p>{item.location}</p><p>{amount}</p>
    </div>}
  </>;
}

function ItemList({ items, empty, selection, onInspect }: {
  items: readonly (Gear | Stack)[];
  empty: string;
  selection: string | null;
  onInspect: (key: string) => void;
}) {
  if (!items.length) return <p className={secondary}>{empty}</p>;
  return <ul className="space-y-2">{items.map(item => {
    const copies = items.filter(copy => copy.name === item.name && copy.location === item.location);
    const instance = copies.length > 1 ? copies.indexOf(item) + 1 : undefined;
    const inspectionKey = `${'durability' in item ? 'gear' : 'stack'}:${item.key}`;
    return <li className="min-w-0 border-b border-[color:var(--color-border-soft)] pb-2 last:border-0 last:pb-0"
      key={item.key} aria-label={instance ? `Item ${instance}` : undefined}>
      <p className={`mb-1 text-xs ${secondary}`}>{item.location}{instance ? ` · Item ${instance}` : ''}</p>
      <Inspection item={item} {...(instance ? { instance } : {})} open={selection === inspectionKey} onToggle={() => onInspect(inspectionKey)} />
    </li>;
  })}</ul>;
}

function Section({ title, children, onOpen }: {
  title: string; children: ReactNode; onOpen?: () => void;
}) {
  return <section className={surface} aria-label={title}>
    <h3 className="mb-2 font-semibold">{title}</h3>
    {children}
    {onOpen && <button type="button" className={`${control} mt-3`} onClick={onOpen}>View {title.toLowerCase()}</button>}
  </section>;
}

function CharacterSection({ section, view, onSection }: {
  section: WorldCharacterSection; view: CharacterView; onSection: (section: WorldCharacterSection) => void;
}) {
  const [selection, setSelection] = useState<string | null>(null);
  const inspect = (key: string) => setSelection(current => current === key ? null : key);
  const occupied = view.slots.flatMap(({ item }) => item ? [item] : []);
  const skillList = (records: CharacterView['skills'], detailed = false) => records.length
    ? <ul className="space-y-2">{records.map(({ key, name, rank, source, progression }) => <li key={key}>
        <p><strong>{name}</strong> · Rank {rank}{detailed && ` · ${source}`}</p>
        {detailed && progression && <div className={`text-sm ${secondary}`}>
          {progression.track && <p>{progression.track}</p>}
          {progression.band && <p>Current band · {progression.band}</p>}
          {progression.unlocked.length > 0 && <p>Unlocked bands · {progression.unlocked.join(', ')}</p>}
          <p>Breakthrough progress · {progression.breakthrough}</p>
          {progression.lastBreakthroughRank != null && <p>Last breakthrough rank · {progression.lastBreakthroughRank}</p>}
        </div>}
      </li>)}</ul> : <p className={secondary}>No recorded skills.</p>;
  const inspectList = (items: readonly (Gear | Stack)[], empty: string) =>
    <ItemList items={items} empty={empty} selection={selection} onInspect={inspect} />;

  switch (section) {
    case 'Overview':
      return <div className="space-y-3">
        <section aria-label="Character identity" className={surface}>
          <h3 className="text-lg font-semibold">{view.name}</h3>
          <p className={secondary}>{view.lineage}{view.backstory ? ` · ${view.backstory}` : ''}</p>
        </section>
        <Section title="Attributes" onOpen={() => onSection('Attributes')}><AttributeList attributes={view.attributes} /></Section>
        <div className="grid gap-3 md:grid-cols-2">
          <Section title="Skills" onOpen={() => onSection('Skills')}>{skillList(view.leadingSkills)}</Section>
          <Section title="Equipment" onOpen={() => onSection('Equipment')}>{inspectList(occupied, 'No worn equipment.')}</Section>
        </div>
        <Section title="Condition" onOpen={() => onSection('Condition')}>
          <p>{view.traits.length || view.effects.length || view.modifiers.length
            ? `${view.traits.length} traits · ${view.effects.length} recorded effects · ${view.modifiers.length} resource modifiers`
            : 'No traits, effects or resource modifiers recorded.'}</p>
        </Section>
      </div>;
    case 'Attributes':
      return <Section title="Attribute values"><AttributeList attributes={view.attributes} /></Section>;
    case 'Skills':
      return <Section title="Recorded skills">{skillList(view.skills, true)}</Section>;
    case 'Equipment':
      return <Section title="Equipment positions">
        <ul className="grid gap-2 md:grid-cols-2 xl:grid-cols-3">{view.slots.map(({ key, label, item }) =>
          <li key={key} className="min-w-0 rounded bg-[color:var(--color-surface-muted)] px-2 py-1.5">
            <p className={`mb-1 text-xs ${secondary}`}>{label}</p>
            {item ? <Inspection item={item} open={selection === item.key} onToggle={() => inspect(item.key)} />
              : <p className={secondary}>Unoccupied</p>}
          </li>)}</ul>
      </Section>;
    case 'Inventory':
      return <div className="space-y-3">
        <p className={secondary}>Items are available for inspection.</p>
        <Section title="Wallet">
          <dl className="flex flex-wrap gap-x-6 gap-y-2 tabular-nums">
            {view.wallet.map(({ label, quantity }) => <div key={label} className="flex gap-2"><dt>{label}</dt><dd>{quantity}</dd></div>)}
          </dl>
        </Section>
        <div className="grid gap-3 md:grid-cols-2">
          <Section title="Carried gear">{inspectList(view.gear, 'No carried gear.')}</Section>
          <Section title="Item stacks">{inspectList(view.stacks, 'No item stacks.')}</Section>
        </div>
      </div>;
    case 'Condition':
      return <div className="grid gap-3 md:grid-cols-2">
        <Section title="Traits">
          {view.traits.length ? <ul>{view.traits.map(({ key, label, source }) =>
            <li key={key}>{label} · {source}</li>)}</ul> : <p className={secondary}>No recorded traits.</p>}
        </Section>
        <Section title="Effects">
          {view.effects.length ? <ul>{view.effects.map((effect, index) => <li key={index}>{effect}</li>)}</ul>
            : <p className={secondary}>No recorded effects.</p>}
        </Section>
        <Section title="Resource modifiers">
          {view.modifiers.length ? <ul>{view.modifiers.map(({ key, label, expiresAtTick }) => <li key={key}>
            {label}{expiresAtTick != null && ` · Expires at tick ${expiresAtTick}`}
          </li>)}</ul> : <p className={secondary}>No recorded resource modifiers.</p>}
        </Section>
      </div>;
  }
}

export function WorldCharacterPanel({ snapshot, section, onSection, headingRef }: {
  snapshot: NativeFreshCampaignSnapshot;
  section: WorldCharacterSection;
  onSection: (section: WorldCharacterSection) => void;
  headingRef?: Ref<HTMLHeadingElement>;
}) {
  const view = useMemo(() => readWorldCharacter(snapshot), [snapshot]);
  return <main aria-label="World Character" className="space-y-3 p-3 text-sm [overflow-wrap:anywhere] sm:p-5">
    <h2 ref={headingRef} tabIndex={-1} className="text-xl font-bold">
      {section === 'Overview' ? 'Character' : section}
    </h2>
    <nav aria-label="Character sections" className="flex flex-wrap gap-1.5">
      {WORLD_CHARACTER_SECTIONS.map(label => <button key={label} type="button"
        className={`${control} aria-[current=page]:border-[color:var(--color-border-active)] aria-[current=page]:font-semibold`}
        aria-current={label === section ? 'page' : undefined} onClick={() => onSection(label)}>{label}</button>)}
    </nav>
    <CharacterSection key={section} section={section} view={view} onSection={onSection} />
  </main>;
}
