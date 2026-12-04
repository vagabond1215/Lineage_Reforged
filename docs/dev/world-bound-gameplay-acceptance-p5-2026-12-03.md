# DEV-0.7.5.1 — Integrated World-bound gameplay acceptance

2026-12-03 · `WORLD_FOUNDER_P5_ACCEPTED_LOCAL_INTEGRATED_LOOP` · Support run for `DEV-0.7.5 - World-linked gameplay Save and resume` · Development impact `supports_current_band` · Game `0.1.1-prealpha`, posture `INTEGRATED_LOOP`, game-version impact `none`.

## Source and publication

| Checkpoint | Git identity |
| --- | --- |
| Inspected local and live remote `master` | `ae171a2f15247391f1f0dafb3cccafb65f6a8bfe` |
| First World-linked Save runtime | `e52a04b88ebe0595c074e0bf690b7ec82b9f5329` |
| Accepted P5 browser harness | `16e2690ac6a26720bbd2d6641c096d50788f65c1` |
| Reviewed Connector source | `b793c1e80efc1e18e3b911354a88ec937035824f` |
| Exact Connector document integration | `56333bb75a7328fe1d75719ac90a3acfff448363` |
| P5 publication | The `master` commit adding this receipt and the coordination entries. Find its exact SHA with `git log --diff-filter=A --format=%H -- docs/dev/world-bound-gameplay-acceptance-p5-2026-12-03.md`. |

The full recorded P4-to-base delta is documentation and audit evidence. P5 edits the browser harness and coordination only. The runtime, tests outside that harness, production dependencies, version, deployment and source pins retain their inspected bytes. The tracked checkout began clean. Existing untracked directories and all 53 linked and primary worktrees were retained. The [branch register](branch-disposition-register.md) records the open PR inventory, candidate integration and retained consumer triggers.

## Ordinary Chrome evidence

The final [browser harness](../../apps/rpg-ui/tests/world-gameplay-save-browser-qa.py) ran on `http://127.0.0.1:53844` in the same Vite `new-ui-development` mode as `npm run ui:dev`. It created and authenticated a fresh disposable local account, used Chronicle to create and open its World, finalized Mara Soundinghand through the ordinary Starfall opening, and entered gameplay from the owner-backed roster. There was one founder, one campaign and one initial playable Save. The World and native clocks started at zero. The four survey shifts, travel out and back, quest acceptance and turn-in each reached the original manual slot through Save. A fresh Chrome process reused the origin and disposable profile, reauthenticated, selected the same World and founder, and continued into the exact accepted campaign.

| Readback | Value |
| --- | --- |
| World | `world.instance.a0d62bc0-afa9-44c1-9d41-38d17ab7aaf3` |
| Character | `character.3f6f396f-5dfe-420f-9fe9-eee0c9741d24` |
| Campaign | `campaign.2b49cb3f-98ff-4cb9-bf57-5809043316de` |
| Original address and generation | `slot-1` / `slot.62e7a262-f2ee-4174-839e-5bf85754e6f5` |
| Initial artifact | `artifact.d758b4f6-3354-43d8-82db-6cd36c269a01` |
| Resumed artifact and publication | `artifact.dea32feb-0638-4d17-a2c5-d2817f89b5c4` / `world.save.42d3a960-0e13-47cd-93d1-cc600dca292d` |
| Accepted head and clock | World and campaign revision 9, tick 16, 57,600 elapsed World seconds, unpaused |
| Location and journal | Starfall Harbormaster’s Office, Soundings `Turned in` |
| Physical wallet | 16 gold / 8 silver / 0 copper before turn-in, 21 / 8 / 0 after turn-in and cold resume |
| Durable relationships | Eight completed descendant recoveries and 37 unique account-consumer receipts. Slot envelope, campaign control, artifact, publication and World head matched. Compact genesis and first publication intent remained exact. |
| Genesis source | `sha256:90d19ed5fa6f9c06bc093d6f775b65a5b69ad12b66a40362bd42a3bf948cfe33` |
| Rebuilt projection | `sha256:9d53637185c5e6e69649177619269bc7fedac55c91fd83b2428563fd44aba062` |
| Nested v7 World progress source | `sha256:c80c28b2e5be72d564f833f386ac12fe55410fece0461add444e9ca5a2b18de9` |

- Verified creator keyboard stage progression and focus using the normal 320 px creator pass. In gameplay, keyboard activation, focus and visible quest and Save controls passed at 320, 768 and 1280 px. The separate P3 browser regression exercised draft discard, restart after an account revision change, exact recovery and Continue.
- Late IndexedDB aborts on quest and reward Save left the full graph equal to its prior snapshot. The exact request recovered the same artifact. The altered request, foreign World and competing stale tab were refused. The cold reload preserved the complete accepted IndexedDB graph and the one five-gold payment. Historical grant, valuation and receipt code remained at the P4 runtime.
- The real archive owner exported the progressed graph. A separate empty same-origin profile restored it and authenticated through the ordinary UI, then continued with identical durable records. A second account in that profile saw an empty World library and left the founder account and campaign records equal on readback. Removing the latest descendant receipt from the restored copy produced `World inventory blocked`, disabled new World creation and exposed no Open World action. Readback left the corrupt graph untouched. The first version of the test expected a roster error too late in the flow. The corrected test verified the actual library admission fence and passed.
- A separate Classic profile switched through `?classicUi=1`, created an account and ordinary campaign, entered gameplay with one artifact/control/slot and left the World, genesis receipt and playable-head stores empty.
- Reused the [P0–P2 owner evidence](world-bound-founder-implementation-2026-12-02.md) for initial publication concurrency, duplicate association uniqueness, immutable starter quantities, unsupported and occupied input rejection, account-generation reset and initial archive safeguards. Rechecked the version-1 founder path with the P3 regression and the progressed P4 owner path with the final integrated browser run. The archive check used the real owner API. The earlier broad screenshot, fault and loader sweeps were outside this pass.

## Commands and build posture

| Command | Result |
| --- | --- |
| `node --test tests/unit/first-world-founder-source.test.mjs tests/unit/first-world-a2b-source.test.mjs tests/unit/campaign-persistence-foundation.test.mjs` | Exit 0, 37 passed. Includes exact First World source and owner/replay pins. |
| `python apps/rpg-ui/tests/world-gameplay-save-browser-qa.py http://127.0.0.1:53844` | Exit 0, ordinary New UI, cold Save resume, layout, archive, isolation, corruption and Classic. |
| `python apps/rpg-ui/tests/world-founder-entry-browser-qa.py http://127.0.0.1:53842` | Exit 0, recovery, discard, 320 px roster and fresh-process founder entry. |
| `npm run typecheck:ui:node` | Exit 0. |
| `node node_modules/vite/bin/vite.js build --outDir ../../.codex-local/p5-acceptance-01a23f1b/vite-dist` from `apps/rpg-ui` | Exit 0. Vite reported existing chunk size and dynamic-import warnings and plugin timings. |
| `npm run ui:build` | Exit **2**, 118 TypeScript diagnostics. The complete log is byte-identical to the retained local baseline `.codex-local/new-ui-mainline-final-20261123/typescript-repair/publication-ui-build.log`. SHA-256 for both logs `3841584838ce595d98d4d45dff0a0563de54a4ad15dbe9eed5c197ffddc7eb53`. Zero added, removed or changed diagnostics. The npm build stops at TypeScript before running Vite. |
| `git diff --check` and `git diff --cached --check` | Exit 0. |

To reproduce, use the locked UI dependencies, Python Playwright and a local Chrome executable. Launch `node node_modules/vite/bin/vite.js --mode new-ui-development --host 127.0.0.1 --port 53844 --strictPort` from `apps/rpg-ui` through the task process manager. Set `CHROMIUM_EXECUTABLE` to the local executable and `LINEAGE_TASK_OWNED_ORIGIN` to the exact loopback URL. The harness owns and closes its temporary profiles. The sandboxed startup failed HTTP admission. The registered outside-sandbox runs returned HTTP 200 and completed. All task Vite PIDs were stopped and the loopback listeners cleared. Playwright closed its disposable contexts and process sessions.

## Guardrails and next route

- `FP-001`, `FP-017`, `FP-021`: ordinary account, World, founder, acquisition, survey, payment, Save and Continue. `FP-002`: P5 follows the actual browser proof and records the failing npm build separately. `FP-003`, `FP-004`, `FP-005`, `FP-006`, `FP-012`: real founder recovery, whole-graph rollback, exact retry, later-head preservation and unique durable consumers.
- `FP-007`, `FP-008`, `FP-009`: preserve earlier coordination text, compare the unique Connector path and its economic precedence against the live base, and distinguish the tested runtime, verification, integration and publication identities.
- `FP-011`, `FP-013`, `FP-014`, `FP-015`: pin exact source, preserve the genesis and first intent across World revisions, check the native owner relationship and compare clock, location and receipts with the accepted snapshot. `FP-018`, `FP-019`: fresh authentication, stale and wrong-scope denial, account isolation and corrupt graph refusal. Reset/delete coverage remains the accepted initial-founder evidence. Progressed-World erasure was outside P5.

P5 accepts the bounded, normal local New UI loop on `master`. The [conditional W1 work order](evidence/starfall-post-audit-work-readiness-2026-12-03.md#5-conditional-w1-work-order-not-active-only-after-verified-p5-and-explicit-bounded-context-admission) is retained as preparation. The next route is the exact work-context and wallet admission review for **A Clear Quay**. It preserves physical coin counts, established starter grants and Soundings, and the provisional 9/12 Copper Penny hourly wages. W1 implementation, W2 and W3, production, facilities, markets, hosted activation and vertical-slice acceptance remain outside P5.
