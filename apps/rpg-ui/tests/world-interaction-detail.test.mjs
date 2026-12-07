import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom',
  optimizeDeps: { noDiscovery: true, include: [] } });
test.after(() => vite.close());
const { WorldInteractionDetail } = await vite.ssrLoadModule('/src/game-shell/WorldInteractionDetail.tsx');

const render = (props) => renderToStaticMarkup(createElement(WorldInteractionDetail, props));
const control = (title, disabled = false) => createElement('button', { type: 'button', disabled }, title);

test('office detail keeps objective order and concrete controls, including pending back navigation', () => {
  const objectives = Object.freeze(['Reach Ashen Reef', 'Survey the anchorage', 'Return to Starfall', 'Submit the packet']);
  const props = Object.freeze({
    label: 'Soundings details', title: 'Soundings of Ashen Reef', presentation: 'office',
    summary: 'Survey the reef at the request of the harbor office.', objectives,
    terms: '5 gold on accepted submission', actions: control('Accept quest', true), back: control('Back to topics')
  });
  const html = render(props);
  assert.match(html, /aria-label="Soundings details"/);
  assert.match(html, /<h4[^>]*>Soundings of Ashen Reef<\/h4>/);
  assert.deepEqual([...html.matchAll(/<li>(.*?)<\/li>/g)].map((match) => match[1]), objectives);
  assert.match(html, /5 gold on accepted submission/);
  assert.deepEqual([...html.matchAll(/<button([^>]*)>(.*?)<\/button>/g)].map(([, attrs, label]) =>
    [label, attrs.includes('disabled')]), [['Accept quest', true], ['Back to topics', false]]);
  assert.doesNotMatch(html, /payment received|<button[^>]*>Save</i);
});

test('scene detail displays confirmed shifts and omits inapplicable fields and actions', () => {
  const html = render(Object.freeze({
    label: 'Soundings survey', title: 'Survey Anchorage', presentation: 'scene',
    status: 'Confirmed survey shifts: 4 / 4', objectives: Object.freeze([])
  }));
  assert.match(html, /<section aria-label="Soundings survey"/);
  assert.match(html, /<h3[^>]*>Survey Anchorage<\/h3>/);
  assert.match(html, /<p>Confirmed survey shifts: 4 \/ 4<\/p>/);
  assert.doesNotMatch(html, /<ol|<button|<div|<p><\/p>|undefined|Projected/);
});

test('harbor work states and receipt wording stay distinct as supplied by the confirmed caller', () => {
  const variants = Object.freeze([
    'Assignment not accepted.', 'Accepted assignment.', 'Withdrawn before work.',
    'Assignment suspended while Soundings is active.', 'Assignment unavailable in the current circumstances.',
    'Completed and paid.'
  ]);
  for (const status of variants) {
    const confirmed = status === 'Completed and paid.';
    const html = render(Object.freeze({
      label: 'Harbor work', title: 'A Clear Quay', presentation: confirmed ? 'outcome' : 'office',
      status, terms: confirmed ? undefined : 'One ordinary hour · 9 Copper Pennies · One finite assignment',
      outcome: confirmed && createElement('p', null, 'Payment received: 9 Copper Pennies for 1 hour of work.')
    }));
    assert.ok(html.includes(status));
    assert.equal(html.includes('Payment received: 9 Copper Pennies for 1 hour of work.'), confirmed);
    assert.equal(html.includes('One ordinary hour · 9 Copper Pennies · One finite assignment'), !confirmed);
    assert.doesNotMatch(html, /<button|projected/i);
  }
});
