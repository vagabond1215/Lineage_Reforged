import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { pathToFileURL } from 'node:url';

const preload = new URL('../helpers/projection-relative-ts-resolver.mjs', import.meta.url);
const allowed = 'tests/unit/arcane-compendium-codex.test.mjs';
const other = 'tests/unit/unrelated.test.mjs';
const app = 'apps/rpg-ui/src';
const shell = app + '/game-shell';

const entry = `
import { inspect } from '../../apps/rpg-ui/src/runtime/uiViewModel.ts';
import { inspectUnadmitted } from '../../apps/rpg-ui/src/runtime/unadmitted.ts';

const shell = '../game-shell/';
const specifiers = {
  'missing.mjs': shell + 'missing.mjs',
  query: shell + 'query?x=.js',
  fragment: shell + 'fragment#x.js',
  encoded: shell + '%65ncoded.js',
  absolute: new URL('../../apps/rpg-ui/src/game-shell/absolute.js', import.meta.url).href,
  json: shell + 'data.json',
  missingAttribute: shell + 'without-attributes.json',
  builtin: 'node:path',
  package: 'present-package',
  missingPackage: 'absent-package',
  outside: '../../../../outside.js',
  junction: '../../../../packages/engines/game-engine/src/escaped.js',
};

const observed = {};
for (const name of ['fallback', 'both', 'missing', 'condition', 'wrongUrl', 'wrongCode',
  'observerRedirect', ...Object.keys(specifiers)]) {
  const options = name === 'json' ? { with: { type: 'json' } } : undefined;
  observed[name] = await inspect(specifiers[name] ?? shell + name + '.js', options);
}
observed.unadmitted = await inspectUnadmitted(shell + 'fallback.js');
console.log(JSON.stringify(observed));
`;

const inspect = `
export async function inspect(specifier, options) {
  try {
    const loaded = await import(specifier, options);
    return loaded.default?.answer ?? (typeof loaded.join === 'function' ? 'builtin' : loaded.default);
  } catch (error) {
    return {code: error.code, message: error.message, url: error.url};
  }
}
`;

const observer = `
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';

let initial;
registerHooks({ resolve(specifier, context, next) {
  if (specifier.endsWith('/condition.js')) initial = { ...context };
  if (specifier.endsWith('/condition.ts')) {
    assert.deepEqual({ ...context }, initial);
    assert.ok(context.conditions.includes('projection-control'));
  }
  if (specifier.endsWith('/wrongUrl.js')) {
    throw Object.assign(new Error('unrelated missing module'),
      { code: 'ERR_MODULE_NOT_FOUND', url: 'file:///different.js' });
  }
  if (specifier.endsWith('/wrongCode.js')) {
    throw Object.assign(new Error('nonmatching code'),
      { code: 'ERR_INVALID_MODULE_SPECIFIER', url: new URL(specifier, context.parentURL).href });
  }
  if (specifier.endsWith('/observerRedirect.ts')) return next('node:path', context);
  return next(specifier, context);
}});
`;

test('projection preload only resolves canonical relative TypeScript siblings for a selected test process', async t => {
  const scratch = mkdtempSync(join(tmpdir(), 'lineage-projection-resolver-'));
  t.after(() => rmSync(scratch, { recursive: true, force: true }));
  const repository = join(scratch, 'checkout');
  function write(relative, contents) {
    const path = join(repository, relative);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, contents);
    return path;
  }

  write('package.json', '{"type":"module"}');
  write(allowed, entry);
  write(other, entry);
  write(app + '/runtime/uiViewModel.ts', inspect);
  write(app + '/runtime/unadmitted.ts', inspect.replace('function inspect(', 'function inspectUnadmitted('));
  for (const name of ['fallback', 'both', 'missing.mjs', 'query', 'fragment', 'encoded',
    'absolute', 'condition', 'wrongUrl', 'wrongCode', 'observerRedirect']) {
    write(shell + '/' + name + '.ts', 'export default ' + JSON.stringify(name + '-ts'));
  }
  write(shell + '/both.js', "export default 'actual-js'");
  write(shell + '/data.json', '{"answer":42}');
  write(shell + '/without-attributes.json', '{"answer":43}');
  write('outside.ts', "export default 'outside-ts'");
  write('node_modules/present-package/package.json', '{"type":"module","exports":"./index.js"}');
  write('node_modules/present-package/index.js', "export default 'standard-package'");

  const external = join(scratch, 'external');
  mkdirSync(external);
  writeFileSync(join(external, 'escaped.ts'), "export default 'escaped-ts'");
  const engineRoot = join(repository, 'packages/engines/game-engine/src');
  mkdirSync(dirname(engineRoot), { recursive: true });
  symlinkSync(external, engineRoot, process.platform === 'win32' ? 'junction' : 'dir');

  const copiedPreload = write('tests/helpers/projection-relative-ts-resolver.mjs', '');
  copyFileSync(preload, copiedPreload);
  const probe = pathToFileURL(write('observer.mjs', observer)).href;
  function run(file, withPreload) {
    const flags = ['--import', probe, '--conditions=projection-control'];
    if (withPreload) flags.push('--import', pathToFileURL(copiedPreload).href);
    const result = spawnSync(process.execPath, [...flags, file], {
      cwd: repository,
      encoding: 'utf8',
      timeout: 15_000,
    });
    assert.ifError(result.error);
    assert.equal(result.status, 0, result.stderr);
    assert.equal(result.stderr, '');
    return JSON.parse(result.stdout);
  }

  const bare = run(allowed, false);
  const selected = run(allowed, true);
  const unrelated = run(other, true);
  await t.test('fallback preserves context and existing Node resolutions', () => {
    assert.equal(selected.fallback, 'fallback-ts');
    assert.equal(selected.condition, 'condition-ts');
    assert.equal(selected.both, 'actual-js');
    assert.equal(selected.builtin, 'builtin');
    assert.equal(selected.package, 'standard-package');
    assert.equal(selected.json, 42);
    assert.equal(selected.missingAttribute.code, 'ERR_IMPORT_ATTRIBUTE_MISSING');
    assert.deepEqual(selected.missingAttribute, bare.missingAttribute);
  });
  await t.test('missing or ineligible modules preserve the original errors', () => {
    for (const name of ['missing', 'missing.mjs', 'query', 'fragment', 'encoded', 'absolute',
      'missingPackage', 'outside', 'junction', 'observerRedirect', 'unadmitted']) {
      assert.equal(selected[name].code, 'ERR_MODULE_NOT_FOUND', name);
      assert.deepEqual(selected[name], bare[name], name);
    }
    assert.deepEqual(selected.wrongUrl, bare.wrongUrl);
    assert.equal(selected.wrongUrl.message, 'unrelated missing module');
    assert.deepEqual(selected.wrongCode, bare.wrongCode);
    assert.equal(selected.wrongCode.code, 'ERR_INVALID_MODULE_SPECIFIER');
  });
  await t.test('bare and unrelated invocations do not receive the fallback', () => {
    assert.equal(bare.fallback.code, 'ERR_MODULE_NOT_FOUND');
    assert.deepEqual(unrelated, bare);
  });
});
