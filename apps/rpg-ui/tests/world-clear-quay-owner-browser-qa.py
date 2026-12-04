"""Exercise the B2 owner and archives in disposable Chrome profiles on a registered loopback origin."""
import argparse
import json
import os
import runpy
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright


UI = Path(__file__).resolve().parents[1]
entry = runpy.run_path(str(Path(__file__).with_name("world-founder-entry-browser-qa.py")))
HARNESS = "/tests/world-clear-quay-owner-browser-qa.mjs"


def historical_modules():
    """Compile the exact B1 reader and its changed peers in memory for the historical refusal probe."""
    script = r"""
      import ts from 'typescript';
      import path from 'node:path';
      import { execFileSync } from 'node:child_process';
      import { existsSync } from 'node:fs';
      const base = '5c3021d9b1fcbad202375b6d77266aac736aae04';
      const ui = 'apps/rpg-ui/';
      const owning = 'src/game-shell/';
      const engine = 'packages/engines/game-engine/src/';
      const oldPaths = [owning + 'cleanEpochAccountStore.ts', owning + 'campaignIndexedDbStore.ts',
        owning + 'worldGameplayProgress.ts', owning + 'nativeSelectedGameplay.ts', '../../' + engine + 'achievements.ts'];
      const modules = {};
      const root = execFileSync('git', ['rev-parse', '--show-toplevel'], {encoding:'utf8'}).trim();
      for (const local of oldPaths) {
        const repoPath = path.posix.normalize(ui + local);
        const bytes = execFileSync('git', ['show', `${base}:${repoPath}`]);
        const compiled = ts.transpileModule(bytes.toString('utf8'), { fileName: local,
          compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext } }).outputText;
        const leaf = path.posix.basename(local);
        modules[leaf] = compiled.replace(/(\bfrom\s+|\bimport\s*\(\s*)(["'])(\.{1,2}\/[^"']+)\2/g,
          (_, start, quote, spec) => {
            const candidate = path.posix.normalize(path.posix.dirname(repoPath) + '/' + spec);
            const withTs = candidate.replace(/\.js$/, '.ts');
            if (oldPaths.some(old => path.posix.normalize(ui + old) === withTs))
              return `${start}${quote}/__b2_v7__/${path.posix.basename(withTs)}${quote}`;
            const real = existsSync(`${root}/${candidate}`) ? candidate : withTs;
            const url = real.startsWith(ui) ? '/' + real.slice(ui.length) : '/@fs/' + root + '/' + real;
            return `${start}${quote}${url}${quote}`;
          });
      }
      console.log(JSON.stringify(modules));
    """
    return json.loads(subprocess.check_output(["node", "--input-type=module", "-e", script], cwd=UI))


def check_old_reader(page, legacy, progressed):
    sources = historical_modules()
    page.route("**/__b2_v7__/*", lambda route: route.fulfill(
        content_type="application/javascript", body=sources[urlsplit(route.request.url).path.rsplit("/", 1)[-1]]))
    result = page.evaluate("""async ([legacy, progressed]) => {
      const { openCleanEpochAccountStore } = await import('/__b2_v7__/cleanEpochAccountStore.ts');
      const older = await openCleanEpochAccountStore({ name: 'old-v7-legacy-' + crypto.randomUUID() });
      try { await older.restoreArchive(JSON.stringify(legacy)); } finally { older.close(); }
      const target = await openCleanEpochAccountStore({ name: 'old-v7-w1-' + crypto.randomUUID() });
      try {
        try { await target.restoreArchive(JSON.stringify(progressed)); return 'unexpected success'; }
        catch (error) {
          const archive = JSON.parse(await target.exportArchive());
          if (archive.families.some(family => family.count)) throw new Error('Old reader left archive rows after refusal');
          return String(error.code) + ':' + error.message;
        }
      } finally { target.close(); }
    }""", [legacy, progressed])
    assert result.startswith("invalid_record:Epoch archive failed complete integrity or graph preflight"), result
    print("PASS exact historical V7 owner reads a P5-shaped archive and refuses the tagged W1 graph", flush=True)


def run(chromium, origin, order):
    def launch(profile):
        return chromium.launch_persistent_context(profile, executable_path=os.environ["CHROMIUM_EXECUTABLE"],
                                                  viewport={"width": 1280, "height": 800})

    with TemporaryDirectory(prefix="lineage-b2-owner-") as profile:
        browser = launch(profile)
        try:
            page = browser.pages[0]
            genesis = entry["new_world"](page, origin, "B2 Owner Probe", "B2 Starfall " + order)
            entry["finalization"](page, "Mara", "Quayward")
            graph, _ = entry["check_founder"](page, genesis, "Mara Quayward")
            [account] = graph["accounts"]
            if order == "graph-only":
                cases = page.evaluate("""async ([url, account, password]) =>
                  (await import(url)).checkCorruptHistoryRefusal(account, password)""",
                                      [HARNESS, account["accountId"], entry["PASSWORD"]])
                print(f"PASS corrupt retained history refused by export, preview, Save, reset and delete: {cases}", flush=True)
                return
            result = page.evaluate("""async ([url, account, password, first]) =>
              (await import(url)).runOwnerLifecycle(account, password, first)""",
                                   [HARNESS, account["accountId"], entry["PASSWORD"], order == "work-first"])
            print(f"PASS B2 {order}: World revision {result['receipt']['worldRevision']}, "
                  f"original slot {result['receipt']['slotId']}, rollback rows {result['rollbackFamilies']}", flush=True)
        finally:
            browser.close()
        browser = launch(profile)
        try:
            page = browser.pages[0]
            page.goto(origin, wait_until="domcontentloaded")
            args = [HARNESS, account["accountId"], entry["PASSWORD"], result]
            page.evaluate("""async ([url, account, password, expected]) =>
              (await import(url)).retryAfterBrowserRestart(account, password, expected)""", args)
            restored = page.evaluate("""async ([url, account, password, expected, adversarial]) =>
              (await import(url)).checkArchives(account, password, expected, adversarial)""",
                                     [*args, order == "work-first"])
            print(f"PASS {order} cold receipt and archive restore; rejected forgeries {restored['cases']}", flush=True)
            if order == "work-first":
                cases = page.evaluate("""async ([url, archive, account, password]) =>
                  (await import(url)).checkOwnerWalletCases(archive, account, password)""",
                                      [HARNESS, result["initialArchive"], account["accountId"], entry["PASSWORD"]])
                print(f"PASS authenticated Soundings suspension/resume, immutable founder refusal, and replay wallet edges: {cases}", flush=True)
            if result["legacyArchive"]:
                check_old_reader(page, result["legacyArchive"], result["archive"])
        finally:
            browser.close()


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("origin")
    parser.add_argument("--order", choices=["work-first", "soundings-first", "graph-only", "all"], default="all")
    args = parser.parse_args()
    endpoint = urlsplit(args.origin)
    assert args.origin == os.environ.get("LINEAGE_TASK_OWNED_ORIGIN")
    assert endpoint.scheme == "http" and endpoint.hostname == "127.0.0.1" and endpoint.port
    assert not (endpoint.path or endpoint.query or endpoint.fragment or endpoint.username or endpoint.password)
    with sync_playwright() as playwright:
        orders = ["work-first", "soundings-first", "graph-only"] if args.order == "all" else [args.order]
        for order in orders:
            run(playwright.chromium, args.origin, order)


if __name__ == "__main__":
    main()
