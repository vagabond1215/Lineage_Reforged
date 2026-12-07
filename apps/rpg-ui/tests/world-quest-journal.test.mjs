import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import { createDefaultCharacterCreationFormState } from '../src/game-shell/characterCreationForm.ts';
import { createDefaultStartingBundleChoiceSelections, getLineageIdentityCatalog } from '../src/game-shell/characterCreationCatalog.ts';
import { getDefaultWorldSelection } from '../src/game-shell/worldSelectionCatalog.ts';

const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom',
  optimizeDeps: { noDiscovery: true, include: [] } });
test.after(() => vite.close());
const { createNativeNewGameSnapshot } = await vite.ssrLoadModule('/src/game-shell/nativeNewGameSnapshot.ts');
const { WorldQuestJournal } = await vite.ssrLoadModule('/src/game-shell/WorldCurrentSituation.tsx');

function founder() {
  const identity = getLineageIdentityCatalog('lineage.human');
  const world = getDefaultWorldSelection('backstory.local');
  return createNativeNewGameSnapshot({
    ...createDefaultCharacterCreationFormState('slot-1'), playerName: 'Ariadne of Starfall',
    hairColorId: identity.hairColorOptions[0].id, eyeColorId: identity.eyeColorOptions[0].id,
    skinToneId: identity.skinToneOptions[0].id, backstoryId: 'backstory.local',
    continentId: world.continentId, regionId: world.regionId, startingSettlementId: world.settlementId,
    startingBundleId: 'starting_bundle.hunter',
    startingBundleChoiceSelections: createDefaultStartingBundleChoiceSelections('starting_bundle.hunter')
  }, 'account.world.journal');
}

function freeze(value) {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(freeze);
    Object.freeze(value);
  }
  return value;
}

const work = Object.freeze({ status: 'offered', soundingsActive: false,
  committedWallet: Object.freeze({ gold: 16, silver: 8, copper: 9 }) });
// Read-only, deliberately constructed records for renderer coverage. They never enter a World owner.
const questFixture = freeze({
  id: 'quest.ashen_reef_survey', category: 'contracts', title: 'Soundings of Ashen Reef',
  regionLabel: 'Starfall', rewardLabel: '5 gold on accepted submission', summary: 'Survey the reef',
  objectives: [], rewards: [], relatedLocations: [], tags: []
});
const onOpenHome = () => assert.fail('Render must never navigate');
const onOpenWorld = () => assert.fail('Render must never navigate');

function render(snapshot, context = {}) {
  return renderToStaticMarkup(createElement(WorldQuestJournal,
    { snapshot: freeze(snapshot), workPending: false, onOpenHome, onOpenWorld, ...context }));
}

function buttons(markup) {
  return [...markup.matchAll(/<button([^>]*)>(.*?)<\/button>/g)].map(([, attributes, name]) => [name, attributes]);
}

test('default All has six distinct local controls and preserves every retained quest in order', () => {
  const snapshot = founder();
  const variants = [
    ['contracts', 'First known', 'Posted'], ['active', 'Second active', 'In progress'],
    ['completed', 'Third complete', 'Turned in'], ['failed', 'Fourth failed', 'Closed'],
    ['legacy_internal_state', 'Fifth unknown', undefined],
  ];
  snapshot.sessionState.questJournal = variants.map(([category, title, statusLabel], index) =>
    ({ ...questFixture, id: 'fixture.only.' + index, category, title, statusLabel }));
  const before = JSON.stringify(snapshot);
  const html = render(snapshot, { work });
  assert.match(html, /aria-label="Filter journal records"/);
  const all = buttons(html);
  assert.deepEqual(all.map(([name]) => name),
    ['All records', 'Known offers', 'Active', 'Completed', 'Failed', 'Withdrawn']);
  assert.deepEqual(all.map(([, attrs]) => attrs.includes('aria-pressed="true"')), [true, false, false, false, false, false]);
  assert.deepEqual([...html.matchAll(/<h3[^>]*>(.*?)<\/h3>/g)].map(([, title]) => title),
    variants.map(([, title]) => title));
  for (const label of ['Known offer · Posted', 'Active · In progress', 'Completed · Turned in', 'Failed · Closed', 'Quest record']) {
    assert.ok(html.includes(label), label);
  }
  assert.doesNotMatch(html, /undefined|legacy_internal_state|fixture\.only|A Clear Quay|No confirmed|View current surroundings/);
  assert.equal(JSON.stringify(snapshot), before);
});

test('no records, offered-only work and unconfirmed first acceptance remain distinct', () => {
  const snapshot = founder();
  snapshot.sessionState.questJournal = [];
  const empty = render(snapshot, { work });
  assert.match(empty, /No confirmed quests or commitments are recorded\./);
  assert.doesNotMatch(empty, /A Clear Quay|View current surroundings/);
  const pending = render(snapshot, { work, workPending: true });
  assert.match(pending, /A Clear Quay · Acceptance prepared, not saved\./);
  assert.doesNotMatch(pending, /aria-label="A Clear Quay commitment"|Assignment accepted|Payment received/);
  assert.equal(buttons(pending).filter(([name]) => name === 'View current surroundings').length, 1);
  assert.doesNotMatch(render(snapshot, { work, workPending: true, onOpenHome: undefined }), /View current surroundings/);
});

test('confirmed work survives pending activity with distinct real states and receipt', () => {
  const snapshot = founder();
  snapshot.sessionState.questJournal = [];
  const cases = [
    [{ status: 'accepted', phase: 'accepted' }, 'Accepted assignment.'],
    [{ status: 'unavailable', phase: 'accepted', soundingsActive: true }, 'Assignment suspended while Soundings is active.'],
    [{ status: 'unavailable', phase: 'accepted', reason: 'wrong_context' }, 'Return to the eligible Starfall harbor context to continue.'],
    [{ status: 'offered', phase: 'withdrawn' }, 'Withdrawn before work.'],
    [{ status: 'paid', phase: 'paid', payment: Object.freeze({ copper: 9, hours: 1 }) }, 'Completed and paid.'],
  ];
  for (const [fields, status] of cases) {
    const html = render(snapshot, { work: Object.freeze({ ...work, ...fields }), workPending: fields.phase !== 'paid' });
    assert.ok(html.includes('A Clear Quay · ' + status));
    assert.doesNotMatch(html, /Acceptance prepared, not saved|No confirmed|Accept assignment|Complete assigned work|<button[^>]*>Save</);
    const paid = fields.phase === 'paid';
    assert.equal(html.includes('Payment received: 9 Copper Pennies for 1 hour of work.'), paid);
    assert.equal(html.includes('View current surroundings'), !paid);
  }
  assert.doesNotMatch(render(snapshot, { work: { ...work, phase: 'paid', status: 'paid' } }), /Payment received/);
});

test('duplicate Soundings and optional status remain display-only and do not gain links', () => {
  const snapshot = founder();
  snapshot.sessionState.questJournal = [
    { ...questFixture, summary: 'Retained first record', statusLabel: '  ' },
    { ...questFixture, summary: 'Retained second record', statusLabel: undefined },
  ];
  const html = render(snapshot);
  assert.match(html, /Retained first record/);
  assert.match(html, /Retained second record/);
  assert.doesNotMatch(html, /Known offer ·|Visit the Harbormaster|View Soundings passage|Accept quest|undefined/);
});
