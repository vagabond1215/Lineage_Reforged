import { lstatSync, realpathSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { fileURLToPath } from 'node:url';

const registry = new URL('../../apps/rpg-ui/src/game-shell/firstWorldDurableRegistry.ts', import.meta.url);
const request = './firstWorldCreationContract.js';
const missing = new URL(request, registry);
const contract = new URL('./firstWorldCreationContract.ts', registry);

// Keep the original module URL so the historical A4 load hook can supply pinned bytes.
export function resolveWorldContract(specifier, context, nextResolve) {
  try {
    return nextResolve(specifier, context);
  } catch (error) {
    if (context.parentURL !== registry.href || specifier !== request ||
        error?.code !== 'ERR_MODULE_NOT_FOUND' || error.url !== missing.href) throw error;

    const path = fileURLToPath(contract);
    if (lstatSync(missing, { throwIfNoEntry: false }) ||
        !lstatSync(contract, { throwIfNoEntry: false })?.isFile() ||
        realpathSync.native(path) !== path) throw error;

    const result = nextResolve(contract.href, context);
    if (result.url !== contract.href) throw error;
    return result;
  }
}

export async function loadFirstWorldFixtures() {
  const hook = registerHooks({ resolve: resolveWorldContract });
  try {
    const { prepareDurableChronicleWorld } = await import(registry.href);
    const { prepareWorldSourceCandidate } = await import('../../apps/rpg-ui/src/game-shell/world-source/candidate.mjs');
    return { prepareDurableChronicleWorld, prepareWorldSourceCandidate };
  } finally {
    hook.deregister();
  }
}
