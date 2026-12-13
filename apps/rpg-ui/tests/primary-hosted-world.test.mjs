import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { createServer, transformWithEsbuild } from 'vite';

const origin = 'https://lineage-reforged-preview.vagabond1215.chatgpt.site';
const mode = 'primary-hosted-world';

// Exercise the compiled switches in middleware-only SSR. Never open a browser database.
async function entry(t, selected, hosted, review = false, local = false) {
  const vite = await createServer({ mode: selected, configFile: local ? 'vite.config.ts' : false, appType: 'custom',
    server: { middlewareMode: true, watch: null, hmr: false, ws: false },
    optimizeDeps: { noDiscovery: true, include: [] },
    define: local ? {} : {
      __LINEAGE_PRIMARY_HOSTED_BUILD__: JSON.stringify(hosted),
      __LINEAGE_WORLD_OWNER_REVIEW_BUILD__: JSON.stringify(review),
      __LINEAGE_WORLD_OWNER_LOCAL_DEV__: JSON.stringify(local),
    } });
  t.after(async () => { delete globalThis.location; await vite.close(); });
  const load = name => vite.ssrLoadModule('/src/game-shell/' + name + '.ts');
  const { CleanEpochAccountStore } = await load('cleanEpochAccountStore');
  const { CleanEpochAccountAdapter } = await load('cleanEpochAccountAdapter');
  const { primaryHostedEntry } = await load('accountPresentationGate');
  const { createDefaultCharacterCreationFormState } = await load('characterCreationForm');
  const { WORLD_FOUNDER_OPENING, WORLD_FOUNDER_START } = await load('worldFounderContract');
  const { default: App } = await vite.ssrLoadModule('/src/App.tsx');
  const { EpochApp } = await vite.ssrLoadModule('/src/EpochApp.tsx');
  const reads = [];
  const owner = new CleanEpochAccountStore({ transaction(_, access) {
    reads.push(access);
    throw new Error('World read boundary');
  } });
  const storage = new Map();
  const adapter = new CleanEpochAccountAdapter(owner, {
    getItem: key => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, value),
    removeItem: key => storage.delete(key),
  });
  let account;
  owner.read = async () => account;
  owner.readSelected = async () => { reads.push('account'); return account; };
  owner.register = async (profile, credential) => {
    account = { profile, credential, accountId: profile.accountId, revision: 1, lifecycleGeneration: 1 };
    return { readback: account };
  };
  const password = crypto.randomUUID();
  const user = { accountId: 'account.local.hosted', displayName: 'Fixture', password,
    confirmPassword: password, stayLoggedIn: false };
  const registration = await adapter.register(user);
  assert.equal(registration.status, 'ready');
  const session = registration.value.session;
  const founder = { entryIntentId: 'world.founder.test', opening: WORLD_FOUNDER_OPENING,
    form: { ...createDefaultCharacterCreationFormState('slot-1'), continentId: WORLD_FOUNDER_START.continentId,
      regionId: WORLD_FOUNDER_START.regionId, startingSettlementId: WORLD_FOUNDER_START.startingSettlementId } };
  const save = { publicationId: 'world.save.' + crypto.randomUUID(), worldRevision: 1, characterId: 'character',
    artifactId: 'artifact', sourcePublicationId: 'source', accountRevision: 1, action: { kind: 'survey' } };
  const operations = [
    auth => owner.createChronicleWorld({}, auth), auth => owner.reopenChronicleWorld(auth),
    auth => owner.prepareWorldFounder(auth, founder), auth => owner.commitWorldFounder(auth, founder),
    auth => owner.saveWorldProgress(auth, {}, save),
  ];
  return { App, EpochApp, primaryHostedEntry, reads, operations, adapter, session, account, user };
}

test('exact hosted root and index reach the real credential and readonly World fences', async t => {
  const { App, EpochApp, primaryHostedEntry, operations, reads, adapter, session } = await entry(t, mode, true);
  for (const path of ['/', '/index.html']) {
    globalThis.location = new URL(origin + path);
    assert.equal(primaryHostedEntry(), 'hosted');
    assert.equal(App().type, EpochApp);
    assert.equal(App().props.developmentNativeV3, true);
    for (const operation of operations) {
      reads.length = 0;
      await assert.rejects(operation({ adapter, session }), /World read boundary|Clean-epoch account transaction failed/);
      assert.deepEqual(reads, ['account', 'readonly']);
    }
  }
});

test('wrong hosted addresses cannot mount EpochApp or read protected records', async t => {
  const { App, EpochApp, operations, reads, adapter, session } = await entry(t, mode, true);
  for (const url of [origin.replace('https:', 'http:'), origin + ':444/', origin + '.example.org/',
    origin.replace('preview', 'native-v3-stage'), origin.replace('preview', 'previewx'),
    'https://localhost/', 'http://127.0.0.1/', origin + '/native-selected-session-qa.html',
    origin + '/nested/index.html', origin + '/index.html/', origin + '/?utm_source=chatgpt.com', origin + '/?classicUi=1', origin + '/#qa',
    origin + '/?welcomeL1=1&accountPresentation=1&worldPresentation=1', origin + '/?welcomeL1=1&welcomeL1=1']) {
    globalThis.location = new URL(url);
    assert.notEqual(App().type, EpochApp, url);
    for (const operation of operations)
      await assert.rejects(operation({ adapter, session }), { code: 'unavailable' });
  }
  assert.deepEqual(reads, []);
});

test('session identity, lifecycle, credential replacement and revocation remain binding', async t => {
  const { operations, reads, adapter, session, account, user } = await entry(t, mode, true);
  globalThis.location = new URL(origin);
  async function denied(candidate, code) {
    for (const operation of operations)
      await assert.rejects(operation({ adapter, session: candidate }), { code });
  }
  for (const operation of operations) await assert.rejects(operation(undefined), { code: 'invalid_record' });
  await denied(undefined, 'invalid_record');
  await denied({ ...session }, 'invalid_record');
  account.lifecycleGeneration++;
  await denied(session, 'stale_head');
  account.lifecycleGeneration--;
  const original = account.credential;
  account.credential = { ...original, saltBase64: 'changed' };
  await denied(session, 'stale_head');
  account.credential = original;
  const signed = await adapter.signIn(user);
  assert.equal(signed.status, 'ready');
  await denied(session, 'invalid_record');
  adapter.revokeWorldSession(user.accountId);
  await denied(signed.value.session, 'invalid_record');
  assert.ok(reads.every(read => read === 'account'));
});

for (const [selected, hosted, review, local] of [
  [mode, false], ['production', true], ['production', false], ['world-owner-review', false, true],
  ['new-ui-development', false, false, true],
]) test('build separation ' + selected + ' hosted=' + hosted, async t => {
  const { primaryHostedEntry, operations, reads, adapter, session } = await entry(t, selected, hosted, review, local);
  globalThis.location = new URL(origin);
  assert.notEqual(primaryHostedEntry(), 'hosted');
  for (const operation of operations)
    await assert.rejects(operation({ adapter, session }), { code: 'unavailable' });
  assert.deepEqual(reads, []);
  if (review || local) {
    globalThis.location = new URL('http://localhost/');
    await assert.rejects(operations[1]({ adapter, session }), /Clean-epoch account transaction failed/);
    assert.deepEqual(reads, ['account', 'readonly']);
  }
});

// Exercise the real bootstrap, substituting only the imported modules and browser surface.
test('only the exact primary production launch tag is removed before mounting', async () => {
  const source = readFileSync(new URL('../src/main.tsx', import.meta.url), 'utf8');
  const tag = '?utm_source=chatgpt.com';
  for (const [selected, production, hosted] of [
    [mode, true, true], [mode, false, true], [mode, true, false], ['production', true, true],
    ['native-v3-staging', true, false],
  ]) {
    const { code } = await transformWithEsbuild(source, 'main.tsx', {
      format: 'cjs', define: {
        'import.meta.env.PROD': JSON.stringify(production),
        'import.meta.env.MODE': JSON.stringify(selected),
        __LINEAGE_PRIMARY_HOSTED_BUILD__: JSON.stringify(hosted),
      },
    });
    const allowed = selected === mode && production && hosted;
    for (const path of ['/', '/index.html']) {
      const clean = origin + path;
      for (const href of [clean, clean + tag, clean + tag + '#', clean + tag + '&utm_source=chatgpt.com',
        clean + tag + '&qa=1', clean + '?utm_source=chatgpt%2Ecom', origin + ':444/' + tag,
        origin.replace('preview', 'native-v3-stage') + path + tag, origin + '/nested/' + tag]) {
        const calls = [];
        const state = {};
        runInNewContext(code, {
          location: new URL(href), document: { getElementById() {} },
          history: { state, replaceState(value, _, target) { assert.equal(value, state); calls.push(target); } },
          require: () => ({ createElement() {}, createRoot() { calls.push('mount'); return { render() {} }; } }),
        });
        assert.deepEqual(calls, allowed && href === clean + tag ? [path, 'mount'] : ['mount'], href);
      }
    }
  }
});
