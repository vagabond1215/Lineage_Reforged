import { sites } from '@openai/sites-vite-plugin';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { firstWorldSourceWorker } from './build/first-world-source-worker.mjs';
import { verifyLaunchSource } from './build/first-world-launch-source-v10.mjs';
import { firstWorldLocalSource } from './build/first-world-local-source.mjs';

export default defineConfig(async ({ command, mode }) => {
  const plugins = [react(), sites()];
  const worldLocalDev = command === 'serve' && mode === 'new-ui-development';
  if (worldLocalDev) plugins.push(firstWorldLocalSource(() => verifyLaunchSource().workerSource));

  if (command === 'build') {
    verifyLaunchSource();
    process.env.WRANGLER_WRITE_LOGS ??= 'false';
    process.env.WRANGLER_LOG_PATH ??= '.wrangler/logs';
    process.env.MINIFLARE_REGISTRY_PATH ??= '.wrangler/registry';

    const { cloudflare } = await import('@cloudflare/vite-plugin');
    plugins.push(cloudflare({ viteEnvironment: { name: 'server' } }));
  }

  return {
    plugins,
    define: {
      __LINEAGE_PRIMARY_HOSTED_BUILD__: JSON.stringify(command === 'build' && mode === 'primary-hosted-world' &&
        process.env.NODE_ENV === 'production'),
      __LINEAGE_VERIFIED_WORLD_SOURCE_BUILD__: JSON.stringify(command === 'build' || worldLocalDev),
      __LINEAGE_WORLD_OWNER_REVIEW_BUILD__: JSON.stringify(command === 'build' && mode === 'world-owner-review'),
      __LINEAGE_WORLD_OWNER_LOCAL_DEV__: JSON.stringify(worldLocalDev),
    },
    worker: { format: 'es' as const, plugins: () => [firstWorldSourceWorker(() => verifyLaunchSource().workerSource)] },
  };
});
