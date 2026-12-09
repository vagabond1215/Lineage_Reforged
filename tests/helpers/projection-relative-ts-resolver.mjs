import { lstatSync, realpathSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const repository = fileURLToPath(new URL('../../', import.meta.url));
const projectionTests = new Set([
  resolve(repository, 'tests/unit/arcane-compendium-codex.test.mjs'),
  resolve(repository, 'tests/unit/legacy-ledger-presentation.test.mjs'),
]);
const projection = resolve(repository, 'apps/rpg-ui/src/runtime/uiViewModel.ts');
const fallbackDirectories = new Set([
  resolve(repository, 'apps/rpg-ui/src/game-shell'),
  resolve(repository, 'packages/engines/game-engine/src'),
]);

function isCanonicalFile(path, missingSibling) {
  try {
    return lstatSync(path, { throwIfNoEntry: false })?.isFile() &&
      realpathSync.native(path) === path &&
      (!missingSibling || !lstatSync(missingSibling, { throwIfNoEntry: false }));
  } catch {
    return false;
  }
}

function resolveProjectionImport(specifier, context, nextResolve) {
  try {
    return nextResolve(specifier, context);
  } catch (error) {
    if (error?.code !== 'ERR_MODULE_NOT_FOUND' ||
        !context.parentURL?.startsWith('file:') ||
        !/^\.\.?\//.test(specifier) ||
        !specifier.endsWith('.js') ||
        /[?#\\%]/.test(specifier)) {
      throw error;
    }

    const parent = fileURLToPath(context.parentURL);
    const missing = new URL(specifier, context.parentURL);
    if (error.url !== missing.href ||
        (parent !== projection && !fallbackDirectories.has(dirname(parent))) ||
        !isCanonicalFile(parent)) {
      throw error;
    }

    const sibling = new URL(missing.href.slice(0, -3) + '.ts');
    const siblingPath = fileURLToPath(sibling);
    if (!fallbackDirectories.has(dirname(siblingPath)) || !isCanonicalFile(siblingPath, fileURLToPath(missing))) {
      throw error;
    }

    const resolution = nextResolve(sibling.href, context);
    if (resolution.url !== sibling.href) throw error;
    return resolution;
  }
}

// Node's test runner supplies the test file as argv[1] in each file process.
if (process.argv[1] && projectionTests.has(resolve(process.argv[1]))) {
  registerHooks({ resolve: resolveProjectionImport });
}
