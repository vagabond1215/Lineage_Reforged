import assert from 'node:assert/strict';
import test from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import { createDefaultCharacterCreationFormState } from '../src/game-shell/characterCreationForm.ts';
import { createDefaultStartingBundleChoiceSelections, getLineageIdentityCatalog } from '../src/game-shell/characterCreationCatalog.ts';

const vite = await createServer({ configFile: false, appType: 'custom',
  server: { middlewareMode: true, ws: false, watch: null }, optimizeDeps: { noDiscovery: true, include: [] } });
test.after(() => vite.close());
const engine = name => vite.ssrLoadModule(`/../../packages/engines/game-engine/src/${name}.ts`);
const { executeNativeClearQuay } = await engine('native-clear-quay');
const { clearQuayJournalEntry, clearQuayOccurrenceId, validateNativeClearQuaySnapshot } = await engine('native-clear-quay-record');
const { isNativeTargetCampaignSnapshot } = await engine('native-campaign-rules');
const { createNativeNewGameSnapshot } = await vite.ssrLoadModule('/src/game-shell/nativeNewGameSnapshot.ts');
const { WorldQuestJournal } = await vite.ssrLoadModule('/src/game-shell/WorldCurrentSituation.tsx');

function ownerFixtures() {
  const lineage = getLineageIdentityCatalog('lineage.human');
  const bundle = 'starting_bundle.traveler';
  const initial = createNativeNewGameSnapshot({
    ...createDefaultCharacterCreationFormState('slot-1'), playerName: 'Mara Quayward',
    hairColorId: lineage.hairColorOptions[0].id, eyeColorId: lineage.eyeColorOptions[0].id,
    skinToneId: lineage.skinToneOptions[0].id, backstoryId: 'backstory.craftsmans_child',
    continentId: 'region.myridian_chain', regionId: 'region.starfall_isle',
    startingSettlementId: 'settlement.starfall_port', startingBundleId: bundle,
    startingBundleChoiceSelections: createDefaultStartingBundleChoiceSelections(bundle),
  }, 'account.u3cr1.fixture');
  const binding = {
    accountId: initial.accountId, accountGeneration: 1, worldInstanceId: 'world.instance.u3cr1.fixture',
    characterId: initial.playerState.playerId, campaignId: initial.campaignIdentity.campaignId,
    continuityId: initial.campaignIdentity.continuityId, slotId: 'slot-1', slotGenerationId: 'slot.u3cr1.fixture',
  };
  const occurrenceId = clearQuayOccurrenceId(binding);
  function step(snapshot, kind, revision) {
    const head = { artifactId: `artifact.u3cr1.${revision}`, publicationId: `publication.u3cr1.${revision}`,
      worldRevision: revision, campaignRevision: revision, accountRevision: revision + 1 };
    const result = executeNativeClearQuay(snapshot, { binding, head, opening: 'ordinary-starfall-v1', posture: 'ready' }, {
      kind, occurrenceId, termsVersion: 1,
      publicationId: `world.save.12345678-1234-4123-8123-${String(revision).padStart(12, '0')}`,
    });
    assert.equal(result.status, 'accepted', result.code);
    assert.equal(isNativeTargetCampaignSnapshot(result.snapshot), true);
    assert.equal(validateNativeClearQuaySnapshot(result.snapshot), true);
    assert.equal(result.snapshot.nativeClearQuay.occurrenceId, occurrenceId);
    const matching = result.snapshot.sessionState.questJournal.filter(row => row.id === occurrenceId);
    const projection = clearQuayJournalEntry(result.snapshot.nativeClearQuay);
    assert.deepEqual(matching, projection ? [projection] : []);
    return result.snapshot;
  }

  const accepted = step(initial, 'accept', 1);
  const withdrawn = step(accepted, 'withdraw', 2);
  const reaccepted = step(withdrawn, 'accept', 3);
  return { initial, accepted, withdrawn, reaccepted, paid: step(reaccepted, 'complete', 4), occurrenceId };
}

function freeze(value) {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(freeze);
    Object.freeze(value);
  }
  return value;
}

function workView(snapshot, extra = {}) {
  const phase = snapshot.nativeClearQuay?.phase;
  return { phase, status: phase === 'withdrawn' || !phase ? 'offered' : phase, soundingsActive: false,
    committedWallet: snapshot.playerState.currency, ...extra };
}

function render(snapshot, work = workView(snapshot), workPending = false) {
  const before = structuredClone(snapshot);
  const html = renderToStaticMarkup(createElement(WorldQuestJournal, {
    snapshot: freeze(snapshot), work: freeze(work), workPending,
    onOpenHome: () => assert.fail('Render must not navigate'),
    onOpenWorld: () => assert.fail('Render must not navigate'),
  }));
  assert.deepEqual(snapshot, before);
  return html;
}

const commitment = html => html.match(/<article[^>]*aria-label="A Clear Quay commitment"[^>]*>(.*?)<\/article>/)?.[1];
const genericWork = html => [...html.matchAll(/<h3[^>]*>A Clear Quay<\/h3>/g)].length;
const receipt = 'Payment received: 9 Copper Pennies for 1 hour of work.';

test('owner-produced accepted and reaccepted occurrences retain their canonical facts in one work card', () => {
  const { accepted, reaccepted } = ownerFixtures();
  for (const snapshot of [accepted, reaccepted]) {
    const projection = clearQuayJournalEntry(snapshot.nativeClearQuay);
    for (const [fields, status] of [
      [{}, 'Accepted assignment.'],
      [{ status: 'unavailable', soundingsActive: true }, 'Assignment suspended while Soundings is active.'],
      [{ status: 'unavailable', reason: 'wrong_context' }, 'Return to the eligible Starfall harbor context to continue.'],
    ]) {
      const html = render(snapshot, workView(snapshot, fields), true);
      const card = commitment(html);
      assert.equal(genericWork(html), 1);
      assert.ok(card.includes(projection.summary));
      assert.ok(card.includes('Active · Accepted'));
      assert.ok(card.includes(status));
      assert.ok(card.includes('View current surroundings'));
      assert.ok(!html.includes(receipt));
      assert.ok(!html.includes(snapshot.nativeClearQuay.occurrenceId));
      assert.ok(html.indexOf('A Clear Quay commitment') < html.indexOf('Soundings of Ashen Reef'));
    }
  }
});

test('owner-produced paid occurrence shows one card and draws payment only from the receipt view', () => {
  const { paid } = ownerFixtures();
  const { result } = paid.nativeClearQuay;
  const payment = { copper: result.walletAfter.copper - result.walletBefore.copper,
    hours: result.tickAfter - result.tickBefore };
  for (const view of [workView(paid, { payment }), workView(paid)]) {
    const html = render(paid, view);
    assert.equal(genericWork(html), 1);
    assert.ok(commitment(html).includes(clearQuayJournalEntry(paid.nativeClearQuay).summary));
    assert.ok(commitment(html).includes('Completed · Paid'));
    assert.ok(commitment(html).includes('Completed and paid.'));
    assert.equal(html.split(receipt).length - 1, view.payment ? 1 : 0);
    assert.doesNotMatch(html, /View current surroundings|Complete assigned work|Accept assignment/);
  }
});

test('withdrawn and pending first acceptance have no fabricated canonical projection', () => {
  const { withdrawn, initial } = ownerFixtures();
  const html = render(withdrawn, workView(withdrawn), true);
  assert.ok(commitment(html).includes('Withdrawn before work.'));
  assert.equal(genericWork(html), 0);
  assert.doesNotMatch(html, /Active · Accepted|Acceptance prepared|Payment received/);
  const pending = render(initial, workView(initial), true);
  assert.equal(commitment(pending), undefined);
  assert.match(pending, /Acceptance prepared, not saved/);
});

test('an unrelated same-title quest remains a separate record beside a valid native occurrence', () => {
  const { accepted } = ownerFixtures();
  const matching = clearQuayJournalEntry(accepted.nativeClearQuay);
  accepted.sessionState.questJournal.push({ ...matching, id: 'fixture.harbor-other',
    category: 'failed', summary: 'Unrelated harbor commitment' });
  assert.equal(validateNativeClearQuaySnapshot(accepted), true);
  const html = render(accepted);
  assert.equal(genericWork(html), 2);
  assert.ok(commitment(html).includes(matching.summary));
  assert.match(html, /Unrelated harbor commitment/);
  assert.ok(!commitment(html).includes('Unrelated harbor commitment'));
});

test('invalid reserved rows remain renderer-only and are refused by native admission', () => {
  const { accepted, occurrenceId } = ownerFixtures();
  const matching = clearQuayJournalEntry(accepted.nativeClearQuay);
  for (const [label, rows, record] of [
    ['duplicate', [matching, { ...matching, summary: 'Second matching row' }], accepted.nativeClearQuay],
    ['missing', [{ ...matching, id: occurrenceId + '.different', summary: 'Different similarly prefixed row' }], accepted.nativeClearQuay],
    ['orphan', [matching, { ...matching, id: occurrenceId + '.orphan', summary: 'Orphan projection' }], accepted.nativeClearQuay],
    ['category', [{ ...matching, category: 'failed' }], accepted.nativeClearQuay],
    ['metadata', [{ ...matching, summary: 'Noncanonical retained summary' }], accepted.nativeClearQuay],
    ['malformed native record', [matching], { ...accepted.nativeClearQuay, termsVersion: 0 }],
    ['no native record', [matching], undefined],
  ]) {
    const snapshot = structuredClone(accepted);
    snapshot.sessionState.questJournal = rows.map(row => structuredClone(row));
    if (record) snapshot.nativeClearQuay = record;
    else delete snapshot.nativeClearQuay;
    assert.equal(validateNativeClearQuaySnapshot(snapshot), false, label);
    assert.equal(isNativeTargetCampaignSnapshot(snapshot), false, label);
    const html = render(snapshot, workView(accepted));
    assert.ok(!commitment(html).includes(matching.summary), label);
    assert.equal(genericWork(html), rows.length, label);
    for (const row of rows) assert.ok(html.includes(row.summary), label);
  }
  const phaseMismatch = render(accepted, workView(accepted, { phase: 'paid', status: 'paid' }));
  assert.ok(!commitment(phaseMismatch).includes(matching.summary));
  assert.equal(genericWork(phaseMismatch), 1);
  const noWorkView = render(accepted, null);
  assert.equal(commitment(noWorkView), undefined);
  assert.equal(genericWork(noWorkView), 1);
  assert.ok(noWorkView.includes(matching.summary));
});
