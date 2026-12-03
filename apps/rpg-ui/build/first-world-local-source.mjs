import { resolve } from 'node:path';
import { build } from 'vite';
import { repository } from './first-world-source-pack.mjs';
import { firstWorldSourceWorker } from './first-world-source-worker.mjs';

const assetRoot = '/__lineage-world-source/';
const workerPath = 'apps/rpg-ui/src/game-shell/world-source/worker.mjs';
const workerClient = 'apps/rpg-ui/src/game-shell/world-source/client.ts';
const workerUrl = "new URL('./worker.mjs', import.meta.url)";

/** Serve the same isolated, verified bundle and pin bytes during the normal local Vite entry. */
export function firstWorldLocalSource(verifySource) {
  let compiled;
  return {
    name: 'lineage-local-world-source',
    enforce: 'pre',
    transform(code, id) {
      if (!id.replaceAll('\\', '/').endsWith(`/${workerClient}`)) return;
      if (!code.includes(workerUrl)) this.error('The verified World worker client no longer matches the development transport.');
      return code.replace(workerUrl, JSON.stringify(`${assetRoot}worker.js`));
    },
    configureServer(server) {
      server.middlewares.use(assetRoot, async (request, response) => {
        const host = new URL(`http://${request.headers.host ?? 'invalid'}`).hostname;
        if (host !== 'localhost' && host !== '127.0.0.1') {
          response.writeHead(404).end();
          return;
        }
        try {
          compiled ??= build({
            configFile: false, base: './', publicDir: false, logLevel: 'error',
            plugins: [firstWorldSourceWorker(verifySource)],
            build: {
              write: false, minify: false, copyPublicDir: false, modulePreload: false,
              rollupOptions: {
                input: resolve(repository, workerPath),
                output: { entryFileNames: 'worker.js', inlineDynamicImports: true },
              },
            },
          }).then(result => new Map(result.output.map(entry => [entry.fileName, entry])));
          const filename = new URL(request.url ?? '/', 'http://localhost').pathname.slice(1);
          const entry = (await compiled).get(filename);
          if (!entry) { response.writeHead(404).end(); return; }
          response.setHeader('Content-Type', entry.type === 'chunk' ? 'application/javascript' : 'application/json');
          response.setHeader('Cache-Control', 'no-store');
          response.end(entry.type === 'chunk' ? entry.code : entry.source);
        } catch (error) {
          compiled = undefined;
          server.config.logger.error(`World source bundle failed: ${error instanceof Error ? error.message : String(error)}`);
          response.writeHead(503).end('Verified World source unavailable.');
        }
      });
    },
  };
}
