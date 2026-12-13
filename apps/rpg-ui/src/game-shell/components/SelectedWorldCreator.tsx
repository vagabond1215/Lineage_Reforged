import { useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { resolveCharacterCreatorAssetUrl } from '../characterCreatorAssetUrl.js';
import { CHARACTER_ATTRIBUTE_PRESENTATIONS } from '../characterAttributes.js';
import {
  createDefaultStartingBundleChoiceSelections, generateRandomCharacterName, getLineageCardArt, getLineageIdentityCatalog,
  getSexOptionForLineage, lineageOptions, type IdentityPaletteOption
} from '../characterCreationCatalog.js';
import {
  getContinentCardArt, getRegionCardArt, getSettlementCardArt, getWorldContinentOptions,
  getWorldRegionOptions, getWorldSettlementOptions
} from '../worldSelectionCatalog.js';
import { attributeGroups, creatorStages } from '../selectedWorldEntryReview.js';
import { entryScenarios } from '../selectedWorldEntryReviewCatalog.js';
import { createDefaultCharacterCreationDraft, type CharacterCreationDraft } from '../characterCreationForm.js';
import { buildCharacterCreationPreview } from '../newGameSnapshot.js';
import { WORLD_FOUNDER_START } from '../worldFounderContract.js';
import type { GameShellNotice } from '../state.js';
import type { SelectedWorld } from '../worldPresentationState.js';
import { ShellSubBar } from './AppShell.js';
import { NoticeBanner } from './NoticeBanner.js';
import './selected-world-creator.css';

type Props = {
  world: SelectedWorld;
  busy: boolean;
  notice: GameShellNotice | null;
  themeMode: 'dark' | 'light';
  onToggleTheme: () => void;
  onBack: () => void;
  onSignOut: () => void;
  onFinalize: (draft: CharacterCreationDraft) => void;
};

type Palette = { key: 'skinToneId' | 'hairColorId' | 'eyeColorId'; label: string; options: IdentityPaletteOption[] };
type Geography = { continent: string; region: string; settlement: string };
type ReviewChoice = 'a' | 'b';

const emptyGeography = { continent: '', region: '', settlement: '' };
const playableGeography = {
  continent: WORLD_FOUNDER_START.continentId,
  region: WORLD_FOUNDER_START.regionId,
  settlement: WORLD_FOUNDER_START.startingSettlementId
};
const continents = getWorldContinentOptions();
const ordinaryOpening = entryScenarios.find(entry => entry.id === 'core.journeys_end')!;
const founderBackstory = 'backstory.craftsmans_child';
const founderBundle = 'starting_bundle.traveler';

function pick<T>(options: readonly T[]) {
  return options[Math.floor(Math.random() * options.length)]!;
}

function pickDifferent<T extends { id: string }>(options: readonly T[], current?: string): T {
  const alternatives = options.filter(option => option.id !== current);
  return pick(alternatives.length ? alternatives : options);
}

function rollName(lineageId: string, sex: 'male' | 'female') {
  const [firstName = '', ...surname] = generateRandomCharacterName(lineageId, sex).trim().split(/\s+/);
  return { firstName, lastName: surname.join(' ') };
}

function rollIdentity(lineageId: string): Partial<CharacterCreationDraft> {
  const catalog = getLineageIdentityCatalog(lineageId)!;
  return {
    sexId: pick(['male', 'female'] as const), ageBandId: pick(catalog.ageBands).id, heightBandId: pick(catalog.heightBands).id,
    physiqueId: pick(catalog.physiqueOptions).id, natureId: pick(catalog.natureOptions).id,
    focusId: pick(catalog.focusOptions).id, skinToneId: pick(catalog.skinToneOptions).id,
    hairColorId: pick(catalog.hairColorOptions).id, eyeColorId: pick(catalog.eyeColorOptions).id
  };
}

function OptionRow<T extends { id: string; label: string }>({ label, options, value, detail, delta, onPick }:
  { label: string; options: readonly T[]; value: T; detail: string; delta?: (option: T) => string;
    onPick: (option: T) => void }) {
  return <div className="swc-row" role="group" aria-label={label}>
    <span className="swc-row-label" aria-hidden="true">{label}</span>
    <div className="swc-options">
      {options.map(option => <button key={option.id} type="button" aria-label={option.label} aria-pressed={value.id === option.id}
        onClick={() => onPick(option)}>
        {option.label}
      </button>)}
    </div>
    <div className="swc-detail"><p>{detail}</p>{delta && <strong>{delta(value)}</strong>}</div>
  </div>;
}

function Attributes({ stats }: { stats: ReturnType<typeof buildCharacterCreationPreview> }) {
  return <div className="swc-attributes" aria-label="Preview attributes">
    {Object.entries(attributeGroups).map(([group, keys]) => <div key={group}>
      <h3>{group}</h3>
      <dl>{keys.map(key => <div key={key}>
        <dt><abbr title={CHARACTER_ATTRIBUTE_PRESENTATIONS[key].fullName}>{key}</abbr></dt>
        <dd>{stats.attributePreviewRows.find(row => row.id === key)?.totalValue ?? '—'}</dd>
      </div>)}</dl>
    </div>)}
  </div>;
}

function ArtCard({ label, description, meta, art, selected, landscape, showDetail, disabled, onPick, onAdvance, onClear }:
  { label: string; description: string; meta?: string; landscape: boolean; selected: boolean;
    art: { imageUrl: string; backgroundPosition?: string; selectedImageUrl?: string; selectedBackgroundPosition?: string } | null;
    showDetail: boolean; disabled: boolean; onPick: () => void; onAdvance: () => void; onClear?: () => void }) {
  const summary = selected && showDetail ? [meta, description].filter(Boolean).join('. ') : meta;
  return <article className={landscape ? 'swc-card swc-landscape' : 'swc-card swc-lineage'} data-selected={selected}
    onDoubleClick={event => { if (!disabled && !(event.target as HTMLElement).closest('.swc-card-next, .swc-card-clear')) onAdvance(); }}>
    <button type="button" className="swc-card-target" aria-label={label} aria-description={summary}
      aria-pressed={selected} disabled={disabled}
      onClick={event => { if (event.detail < 2) onPick(); }} />
    <div className="swc-card-art">
      <span aria-hidden="true">{label.slice(0, 1)}</span>
      {art && <img src={resolveCharacterCreatorAssetUrl((selected && art.selectedImageUrl) || art.imageUrl)} alt="" loading="lazy"
        style={{ objectPosition: (selected && art.selectedBackgroundPosition) || art.backgroundPosition }} />}
      {selected && (onClear
        ? <button type="button" className="swc-card-check swc-card-clear"
            aria-label={`Clear ${label} selection`} title={`Clear ${label} selection`}
            disabled={disabled} onClick={onClear}>✓</button>
        : <span className="swc-card-check" aria-hidden="true">✓</span>)}
      {selected && showDetail && description && <div className="swc-card-description"
        tabIndex={0} role="region" aria-label={`${label} description`}>
        {description}
      </div>}
    </div>
    <div className="swc-card-copy">
      <div className="swc-card-name"><strong>{label}</strong>{meta && <small>{meta}</small>}</div>
      {selected && <button type="button" className="swc-card-next" aria-label={`Next from ${label}`}
        disabled={disabled} onClick={onAdvance}>Next</button>}
    </div>
  </article>;
}

export function SelectedWorldCreator({ world, busy, notice, themeMode, onToggleTheme, onBack, onSignOut, onFinalize }: Props) {
  const [identity, setIdentity] = useState(createDefaultCharacterCreationDraft);
  const [{ firstName, lastName }, setName] = useState({ firstName: '', lastName: '' });
  const [geography, setGeography] = useState<Geography>(emptyGeography);
  const [stage, setStage] = useState(0);
  const [railExpanded, setRailExpanded] = useState(true);
  const [showDetail, setShowDetail] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const [validation, setValidation] = useState(false);
  const [openingSelected, setOpeningSelected] = useState(false);
  const [summaryReviewed, setSummaryReviewed] = useState(false);
  const [decision, setDecision] = useState<ReviewChoice | null>(null);
  const [portraitPrompt, setPortraitPrompt] = useState(false);
  const stageHeading = useRef<HTMLHeadingElement>(null);
  const firstNameInput = useRef<HTMLInputElement>(null);
  const lastNameInput = useRef<HTMLInputElement>(null);
  const mainPane = useRef<HTMLElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const menuTrigger = useRef<HTMLButtonElement>(null);
  const menuFirstAction = useRef<HTMLButtonElement>(null);
  const validationAlert = useRef<HTMLParagraphElement>(null);
  const decisionStatus = useRef<HTMLDivElement>(null);
  const firstChoice = useRef<HTMLButtonElement>(null);
  const restoreChoiceFocus = useRef(false);

  const missingFirstName = !firstName.trim();
  const missingLastName = !lastName.trim();

  useLayoutEffect(() => {
    if (mainPane.current) mainPane.current.scrollTop = 0;
    stageHeading.current?.focus({ preventScroll: true });
  }, [stage]);
  useLayoutEffect(() => {
    if (!menuOpen) return;
    menuFirstAction.current?.focus();
    const dismissOutside = (event: PointerEvent) => {
      if (menu.current?.contains(event.target as Node)) return;
      if (menu.current?.contains(document.activeElement)) menuTrigger.current?.focus();
      setMenuOpen(false);
    };
    const dismissOnEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      setMenuOpen(false);
      menuTrigger.current?.focus();
    };
    document.addEventListener('pointerdown', dismissOutside);
    document.addEventListener('keydown', dismissOnEscape);
    return () => {
      document.removeEventListener('pointerdown', dismissOutside);
      document.removeEventListener('keydown', dismissOnEscape);
    };
  }, [menuOpen]);
  useLayoutEffect(() => {
    if (decision) decisionStatus.current?.focus();
    else if (restoreChoiceFocus.current) firstChoice.current?.focus();
    restoreChoiceFocus.current = false;
  }, [decision]);

  const playerName = [firstName.trim(), lastName.trim()].filter(Boolean).join(' ');
  const name = playerName || 'Unnamed Wanderer';
  const catalog = useMemo(() => getLineageIdentityCatalog(identity.lineageId)!, [identity.lineageId]);
  const palettes: Palette[] = [
    { key: 'skinToneId', label: 'Skin', options: catalog.skinToneOptions },
    { key: 'hairColorId', label: 'Hair', options: catalog.hairColorOptions },
    { key: 'eyeColorId', label: 'Eyes', options: catalog.eyeColorOptions }
  ];
  const selectedColor = (palette: Palette) =>
    palette.options.find(option => option.id === identity[palette.key]) ?? palette.options[0]!;
  const colorSummary = palettes.map(palette => `${selectedColor(palette).label} ${palette.label.toLowerCase()}`).join(' · ');
  const sexOptions = [getSexOptionForLineage(identity.lineageId, 'male'), getSexOptionForLineage(identity.lineageId, 'female')];
  const sex = sexOptions.find(item => item.id === identity.sexId)!;
  const age = catalog.ageBands.find(item => item.id === identity.ageBandId)!;
  const height = catalog.heightBands.find(item => item.id === identity.heightBandId)!;
  const physique = catalog.physiqueOptions.find(item => item.id === identity.physiqueId)!;
  const nature = catalog.natureOptions.find(item => item.id === identity.natureId)!;
  const focus = catalog.focusOptions.find(item => item.id === identity.focusId)!;
  const draft: CharacterCreationDraft = {
    ...identity, playerName, skinToneId: selectedColor(palettes[0]!).id,
    hairColorId: selectedColor(palettes[1]!).id, eyeColorId: selectedColor(palettes[2]!).id,
    continentId: geography.continent, regionId: geography.region, startingSettlementId: geography.settlement,
    backstoryId: founderBackstory, startingBundleId: founderBundle,
    startingBundleChoiceSelections: createDefaultStartingBundleChoiceSelections(founderBundle)
  };
  const stats = buildCharacterCreationPreview(draft);
  const regions = useMemo(() => getWorldRegionOptions(geography.continent), [geography.continent]);
  const settlements = useMemo(() => getWorldSettlementOptions({
    continentId: geography.continent, regionId: geography.region, backstoryId: founderBackstory
  }), [geography.continent, geography.region]);
  const continent = continents.find(item => item.id === geography.continent);
  const region = regions.find(item => item.id === geography.region);
  const settlement = settlements.find(item => item.id === geography.settlement);

  const blockers = [
    '',
    missingFirstName && missingLastName ? 'Enter a first and last name before continuing.'
      : missingFirstName ? 'Enter a first name before continuing.'
      : missingLastName ? 'Enter a last name before continuing.' : '',
    continent ? '' : 'Choose a continent before continuing.',
    region ? '' : 'Choose a region before continuing.',
    settlement ? '' : 'Choose an authored settlement before continuing.',
    openingSelected ? '' : 'Select the Starfall opening before continuing.',
    summaryReviewed ? '' : 'Review the character summary first.'
  ];
  const canVisit = (target: number) => blockers.slice(0, target).every(message => !message);
  const showValidation = () => {
    setValidation(true);
    if (stage === 1) (missingFirstName ? firstNameInput : lastNameInput).current?.focus();
    else validationAlert.current?.focus();
  };
  useLayoutEffect(() => {
    if (validation && stage !== 1) validationAlert.current?.focus();
  }, [validation, stage]);
  const enterStage = (target: number) => {
    setValidation(false);
    setStage(target);
    if (target === 6) setSummaryReviewed(true);
  };
  const navigate = (target: number) => {
    if (canVisit(target)) enterStage(target);
    else showValidation();
  };
  // A source-backed tile supplies the current stage selection in the same event as navigation.
  const advanceFromCard = (select: () => void) => {
    if (busy || !canVisit(stage)) return;
    select();
    enterStage(stage + 1);
  };
  const invalidateOpening = () => {
    setSummaryReviewed(false);
    setDecision(null);
  };
  const changeIdentity = (patch: Partial<CharacterCreationDraft>) => {
    setIdentity(previous => ({ ...previous, ...patch }));
    setPortraitPrompt(false);
    invalidateOpening();
  };
  const changeName = (first: string, last: string) => {
    setName({ firstName: first, lastName: last });
    setPortraitPrompt(false);
    invalidateOpening();
  };
  const changeLineage = (id: string) => {
    if (identity.lineageId === id) return;
    changeIdentity({ lineageId: id, skinToneId: '', hairColorId: '', eyeColorId: '' });
  };
  const changeGeography = (key: keyof Geography, id: string) => {
    if ((id && id !== playableGeography[key]) || geography[key] === id) return;
    if (key === 'continent') setGeography({ ...emptyGeography, continent: id });
    else if (key === 'region') setGeography({ ...geography, region: id, settlement: '' });
    else setGeography({ ...geography, settlement: id });
    setOpeningSelected(false);
    invalidateOpening();
    setValidation(false);
  };
  const randomizeName = () => {
    const rolled = rollName(identity.lineageId, identity.sexId === 'female' ? 'female' : 'male');
    changeName(rolled.firstName, rolled.lastName);
    setValidation(false);
  };
  const randomizeIdentity = () => changeIdentity(rollIdentity(identity.lineageId));
  const randomizeAll = () => {
    const lineageId = pickDifferent(lineageOptions, identity.lineageId).id;
    const rolled = rollIdentity(lineageId);
    changeIdentity({ lineageId, ...rolled });
    setName(rollName(lineageId, rolled.sexId === 'female' ? 'female' : 'male'));
    setGeography(playableGeography);
    setOpeningSelected(true);
    if (stage === 7) enterStage(6);
  };
  const randomizers = [() => changeLineage(pickDifferent(lineageOptions, identity.lineageId).id), randomizeIdentity];
  const contextualRandomizer = randomizers[stage];

  const portrait = (inline: boolean) => <section className={`swc-panel swc-portrait ${inline ? 'is-inline' : ''}`}
    aria-label="Character portrait preview">
    <div className="swc-portrait-art" role="img" aria-label="Illustrative character silhouette" />
    <div><h2>{name}</h2><p>{catalog.lineageLabel} · {age.label} · {physique.label}</p>
      {inline && <>
        <button type="button" aria-expanded={portraitPrompt} onClick={() => setPortraitPrompt(!portraitPrompt)}>
          {portraitPrompt ? 'Hide portrait prompt' : 'Generate portrait prompt'}
        </button>
        {portraitPrompt && <label className="swc-prompt">Portrait prompt
          <textarea readOnly value={`Grounded medieval fantasy portrait of ${name}, a ${height.label.toLowerCase()}, ${physique.label.toLowerCase()} adult ${catalog.lineageLabel} ${sex.label.toLowerCase()}, ${age.label.toLowerCase()}, ${colorSummary}. Head and shoulders, natural lighting.`} />
        </label>}
      </>}
    </div>
  </section>;

  let body: ReactNode;
  switch (creatorStages[stage]) {
    case 'Lineage':
      body = <div className="swc-lineage-grid" role="group" aria-label="Playable lineages">{lineageOptions.map(option =>
        <ArtCard key={option.id} label={option.label} description={option.description} showDetail={showDetail}
          art={getLineageCardArt(option.id)} landscape={false} selected={identity.lineageId === option.id}
          disabled={busy || !canVisit(stage)} onPick={() => changeLineage(option.id)}
          onAdvance={() => advanceFromCard(() => changeLineage(option.id))} />)}</div>;
      break;
    case 'Identity':
      body = <>
        <section className="swc-panel swc-identity" aria-label="Identity controls">
          <div className="swc-row swc-name-row" role="group" aria-label="Name">
            <span className="swc-row-label" aria-hidden="true">Name</span>
            <div className="swc-name-inputs">
              <input ref={firstNameInput} aria-label="First name" placeholder="First name" maxLength={40} required
                aria-invalid={validation && missingFirstName}
                aria-describedby={validation && missingFirstName ? 'swc-validation' : undefined}
                value={firstName} onChange={event => changeName(event.target.value, lastName)} />
              <input ref={lastNameInput} aria-label="Last name" placeholder="Last name" maxLength={40} required
                aria-invalid={validation && missingLastName}
                aria-describedby={validation && missingLastName ? 'swc-validation' : undefined}
                value={lastName} onChange={event => changeName(firstName, event.target.value)} />
              <button type="button" aria-label="Randomize first and last name only" onClick={randomizeName}>⚄</button>
            </div>
          </div>
          <OptionRow label="Sex" options={sexOptions} value={sex} detail={sex.description}
            delta={item => item.modifierText} onPick={item => changeIdentity({ sexId: item.id })} />
          <OptionRow label="Age" options={catalog.ageBands} value={age} detail={age.description}
            delta={item => item.modifierText} onPick={item => changeIdentity({ ageBandId: item.id })} />
          <OptionRow label="Height" options={catalog.heightBands} value={height} detail={height.description}
            delta={item => item.modifierText} onPick={item => changeIdentity({ heightBandId: item.id })} />
          <OptionRow label="Build" options={catalog.physiqueOptions} value={physique}
            detail={physique.description}
            onPick={item => changeIdentity({ physiqueId: item.id })} />
          <OptionRow label="Nature" options={catalog.natureOptions} value={nature}
            detail={nature.description}
            onPick={item => changeIdentity({ natureId: item.id })} />
          <OptionRow label="Focus" options={catalog.focusOptions} value={focus}
            detail={focus.description} delta={item => item.modifierText}
            onPick={item => changeIdentity({ focusId: item.id })} />
          {palettes.map(palette => <div className="swc-row swc-palette" key={palette.key} role="group"
            aria-label={`${palette.label} color options`}>
            <span className="swc-row-label" aria-hidden="true">{palette.label}</span>
            <div><strong>{selectedColor(palette).label}</strong>
              <div className="swc-swatches">{palette.options.map(option => <button key={option.id} type="button"
                className="swc-swatch" aria-label={`${palette.label} ${option.label}`} title={option.label}
                aria-pressed={selectedColor(palette).id === option.id}
                onClick={() => changeIdentity({ [palette.key]: option.id })}>
                <span style={{ background: option.swatch?.background }} />
              </button>)}</div>
            </div>
          </div>)}
          <details className="swc-inset" data-swc-detail><summary>Attribute guide</summary><dl className="swc-guide">
            {Object.values(attributeGroups).flat().map(key => <div key={key}>
              <dt>{CHARACTER_ATTRIBUTE_PRESENTATIONS[key].fullName} · {stats.attributePreviewRows.find(row => row.id === key)?.totalValue ?? '—'}</dt>
              <dd>{CHARACTER_ATTRIBUTE_PRESENTATIONS[key].compactMeaning}</dd>
            </div>)}</dl>
          </details>
        </section>
        {portrait(true)}
      </>;
      break;
    case 'Continent':
    case 'Region':
    case 'Settlement': {
      const level = creatorStages[stage];
      const cards = level === 'Continent'
        ? continents.map(item => ({ ...item, meta: item.climate.replace(/_/g, ' '), art: getContinentCardArt(item.id) }))
        : level === 'Region'
          ? regions.map(item => ({ ...item, meta: item.terrainAndBiome.replace(/_/g, ' '), art: getRegionCardArt(item.id) }))
          : settlements.map(item => ({ ...item, meta: item.settlementType, art: getSettlementCardArt(item.id) }));
      const key = level.toLowerCase() as keyof Geography;
      body = <>
        {level !== 'Continent' && <p className="swc-parent">{level === 'Region' ? continent?.label : region?.label}</p>}
        {cards.length ? <div className="swc-geo-grid" role="group" aria-label={`${level} selections`}>{cards.map(item =>
          <ArtCard key={item.id} label={item.label} description={item.description} meta={item.id === playableGeography[key] ? item.meta : 'Unavailable starting location'} art={item.art}
            landscape selected={geography[key] === item.id} showDetail={showDetail} disabled={busy || !canVisit(stage) || item.id !== playableGeography[key]}
            onPick={() => changeGeography(key, item.id)} onClear={() => changeGeography(key, '')}
            onAdvance={() => advanceFromCard(() => changeGeography(key, item.id))} />)}</div>
          : <p className="swc-panel">No authored {level.toLowerCase()} choices are available here. Go back to choose another location.</p>}
      </>;
      break;
    }
    case 'World Entry':
      body = <section className="swc-panel" aria-label="World Entry selection">
        <p>Starfall Port is the playable start for this World. Your opening decision is part of the story.</p>
        <button type="button" className="swc-story" aria-pressed={openingSelected} onClick={() => {
          if (!openingSelected) { setOpeningSelected(true); invalidateOpening(); }
        }}>
          <strong>{ordinaryOpening.name}</strong><span>{ordinaryOpening.blurb}</span>
        </button>
      </section>;
      break;
    case 'Summary':
      body = <div className="swc-summary">
        <section className="swc-panel">
          <h2>{name} · {catalog.lineageLabel}</h2>
          <div className="swc-inset">
            <h3>Character</h3>
            <p>{name} is {identity.heightBandId === 'normal' ? 'of average height' : height.label.toLowerCase()},
              {' '}with a {physique.label.toLowerCase()} build and {focus.label.toLowerCase()} focus.</p>
            <dl className="swc-facts">
              <div><dt>Identity</dt><dd>{sex.label} · {age.label} · {catalog.lineageLabel} · {nature.label}</dd></div>
              <div><dt>Appearance</dt><dd>{colorSummary}</dd></div>
              <div><dt>Starting geography</dt><dd>{continent?.label} / {region?.label} / {settlement?.label}</dd></div>
              <div><dt>World Entry</dt><dd>{ordinaryOpening.name}</dd></div>
            </dl>
            <div data-swc-detail><Attributes stats={stats} /></div>
          </div>
          <div className="swc-inset"><h3>Starting state</h3>
            <dl className="swc-facts">
              <div><dt>Backstory</dt><dd>{stats.backstoryLabel}</dd></div>
              <div><dt>Supplies</dt><dd>{stats.startingBundleLabel}</dd></div>
            </dl>
          </div>
        </section>
        <div>{portrait(false)}<section className="swc-panel swc-summary-opening">
          <h2>Your opening</h2><p>{ordinaryOpening.blurb}</p>
          <button type="button" onClick={() => navigate(5)}>Change World Entry</button>
        </section></div>
      </div>;
      break;
    case 'Opening':
      body = openingSelected && <article className="swc-panel swc-opening">
        <p className="swc-kicker">The beginning · Ordinary Core</p>
        <h2>{ordinaryOpening.name}</h2>
        <p className="swc-parent">{name} · {settlement?.label} · Editorial narrative</p>
        <p className="swc-prose">{ordinaryOpening.intro}</p>
        {decision ? <div className="swc-inset" ref={decisionStatus} tabIndex={-1} role="status">
          <h3>Draft decision recorded</h3><p>{ordinaryOpening[decision]}</p>
          <button type="button" onClick={() => { restoreChoiceFocus.current = true; setDecision(null); }}>
            Revisit the first decision
          </button>
        </div> : <section className="swc-inset" aria-label="First World Entry decision">
          <h3>Your first decision</h3>
          <div className="swc-story-grid">
            <button type="button" ref={firstChoice} onClick={() => setDecision('a')}>{ordinaryOpening.a}</button>
            <button type="button" onClick={() => setDecision('b')}>{ordinaryOpening.b}</button>
          </div>
        </section>}
        <p>Your decision is reversible before publication and has no gameplay effects.</p>
        <button type="button" disabled={busy || !decision} onClick={() => onFinalize(draft)}>Create Character</button>
      </article>;
      break;
  }

  const missingPrerequisite = blockers.slice(0, stage).findIndex(Boolean);
  return <div className="swc" aria-busy={busy} data-detail={showDetail}>
    <header className="swc-header">
      <h1 className="sr-only">Character Creator</h1>
      <div className="swc-header-profile">
        <div className="swc-avatar" aria-hidden="true" style={{
          '--swc-avatar': `url("${resolveCharacterCreatorAssetUrl(getLineageCardArt(identity.lineageId)?.imageUrl ?? '')}")`
        } as CSSProperties} />
        <div className="swc-profile-copy"><strong title={name}>{name}</strong><p>{catalog.lineageLabel} · Fresh Start</p></div>
      </div>
      <div className="swc-header-actions">
        <button type="button" disabled={busy} onClick={onBack}>Cancel</button>
        <button type="button" disabled={busy} onClick={randomizeAll}>Randomize All</button>
      </div>
      <div className="swc-menu" ref={menu}>
        <button type="button" className="swc-icon-button swc-menu-trigger" ref={menuTrigger}
          aria-label="Creator options" title="Creator options" aria-expanded={menuOpen}
          aria-controls="swc-menu-panel" disabled={busy} onClick={() => setMenuOpen(!menuOpen)}>
          <span aria-hidden="true">⋮</span>
        </button>
        <div className="swc-menu-panel" id="swc-menu-panel" role="group" aria-label="Creator options" hidden={!menuOpen}>
          <button type="button" ref={menuFirstAction} onClick={onToggleTheme}>
            Switch to {themeMode === 'dark' ? 'light' : 'dark'} mode
          </button>
          <label className="swc-menu-world"><strong>{world.displayName}</strong>
            World instance ID
            <textarea readOnly rows={2} aria-label="World instance ID" value={world.worldInstanceId}
              onFocus={event => event.currentTarget.select()} />
          </label>
          <button type="button" disabled={busy} onClick={() => { setMenuOpen(false); onSignOut(); }}>Sign Out</button>
        </div>
      </div>
    </header>
    <ShellSubBar>
      <nav className="swc-context" aria-label="Creator controls">
        <button type="button" aria-pressed={showDetail} onClick={() => setShowDetail(!showDetail)}>
          Detail {showDetail ? 'Hide' : 'Show'}
        </button>
        <div className="swc-context-randomize">
          {contextualRandomizer && <button type="button" aria-label={`Randomize current ${creatorStages[stage]}`}
            disabled={busy || !canVisit(stage)} onClick={contextualRandomizer}>Randomize</button>}
        </div>
        <div className="swc-step-actions">
          <button type="button" disabled={busy} onClick={stage === 0 ? onBack : () => enterStage(stage - 1)}>Back</button>
          {stage < 7 && <button className="swc-primary" type="button" disabled={busy || missingPrerequisite >= 0}
            onClick={() => navigate(stage + 1)}>{stage === 6 ? 'Read Opening' : 'Next'}</button>}
        </div>
      </nav>
    </ShellSubBar>
    <div className="swc-layout">
      <aside className="swc-rail" tabIndex={0} aria-label="Character summary and stages">
        <button type="button" className="swc-rail-toggle" aria-expanded={railExpanded} aria-controls="swc-rail-details"
          onClick={() => setRailExpanded(!railExpanded)}>Creation steps &amp; attributes</button>
        <div id="swc-rail-details" className={railExpanded ? '' : 'is-collapsed'}>
          <div className="swc-rail-stats">
            <dl className="swc-resources" aria-label="Projected starting resources">
              {stats.resourceMetrics.map(metric => <div key={metric.id}>
                <dt>{metric.label}</dt><dd>{metric.value ?? '—'}</dd>
              </div>)}
            </dl>
            <Attributes stats={stats} />
          </div>
          <nav className="swc-stage-nav" aria-label="Creator stages">
            {creatorStages.map((label, index) => {
              const randomize = randomizers[index];
              return <div className="swc-stage-item" key={label}>
                <button type="button" className="swc-stage-link" aria-current={index === stage ? 'step' : undefined}
                  disabled={!canVisit(index) || busy} onClick={() => navigate(index)}>
                  <span aria-hidden="true">{index + 1}</span>{label}
                </button>
                {index < randomizers.length && <button type="button" className="swc-icon-button swc-stage-dice"
                  aria-label={`Randomize ${label}`} title={`Randomize ${label}`}
                  disabled={!randomize || !canVisit(index) || busy} onClick={randomize ?? undefined}>
                  <span aria-hidden="true">⚄</span>
                </button>}
              </div>;
            })}
          </nav>
        </div>
      </aside>
      <main className="swc-main" ref={mainPane} tabIndex={0} aria-labelledby="swc-stage-title">
        {notice && <NoticeBanner notice={notice} />}
        <h2 className="swc-stage-heading" id="swc-stage-title" tabIndex={-1}
          ref={stageHeading}>{creatorStages[stage]}</h2>
        {validation && blockers[stage] && <p className="swc-hold" id="swc-validation" ref={validationAlert}
          tabIndex={-1} role="alert">{blockers[stage]}</p>}
        {missingPrerequisite >= 0 ? <div className="swc-hold" role="status">
          <p>{blockers[missingPrerequisite]}</p>
          <button type="button" disabled={busy} onClick={() => navigate(missingPrerequisite)}>
            Return to {creatorStages[missingPrerequisite]}
          </button>
        </div> : body}
      </main>
    </div>
  </div>;
}
