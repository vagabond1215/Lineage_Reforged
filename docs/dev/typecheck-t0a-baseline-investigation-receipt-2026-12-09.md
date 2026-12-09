# T0a exact-master test baseline and resolver investigation

2026-12-09 Eastern. **T0A_BASELINE_INVESTIGATED**. Unversioned investigation under DEV-0.7.9 - Contextual Interactions and Commitment Journal. Game 0.1.1-prealpha, Early Pre-Alpha / First Playable, and INTEGRATED_LOOP continue. Development and game-version impacts are `none`. Independent GPT Connector review is the next consumer.

## Source and environment

| Identity | Exact value |
| --- | --- |
| Accepted master and retained D2 branch | `b980d7c0ffe7da157580aa0eee1ed28f997e1c33` |
| D2 source and regression commit | `c69141a64a5480ab356f74481fbb9ed4490fb50f` |
| Reviewed Connector preparation | `6fac3557e65507aa0079811c6fc91f91e7116d9c` |
| Isolated receipt branch | `codex/typecheck-t0a-baseline-2026-12-09` |
| Retained U3 technical checkpoint | `2b4e95019d353959a8b66b0c3e1b3ff4f08d161f` |
| Accepted app lock blob | `62f7641444dc551ab52d4e2d0f8f1b98955a6ed7` |

The Connector preparation is one commit above accepted master and touches six documentation paths. The isolated checkout executed the exact master executable tree. The primary checkout was tracked-clean with 50 grouped untracked items before and after. The branch and worktree inventory included 55 existing worktrees and 79 hosted open PRs, with no T0a or D2 overlap found. The existing clean U3 checkout served temporarily as the isolated worktree. See the [controlling work order](typecheck-t0a-baseline-investigation-work-order-2026-12-09.md) and [Connector source map](evidence/typecheck-t0-connector-source-map-2026-12-09.md).

Windows x64 Node `C:\Program Files\nodejs\node.exe` v24.14.1, npm 11.11.0, TypeScript 5.9.3, Vite 8.0.0, and Python 3.14.3 matched the retained environment. Disposable junctions resolved to the primary root and UI `node_modules` directories. The app's 15 direct dependency versions matched the D2 evidence. The recorded TypeScript digest `3ae902c92cc44dace175c0e69e13a4b0899f6983c6121d76b9ab8dd5795e7675` identifies `typescript/lib/typescript.js`. The CLI launcher `typescript/bin/tsc` and `typescript/lib/_tsc.js` have separate hashes in the [validation evidence](evidence/typecheck-t0a-baseline-validation-2026-12-09.json). NODE_OPTIONS and NODE_PATH were unset. The local preload was verified before invocation against SHA-256 `bf43b151bf7378e8e7d9e3f6746d4643358a06cdd749b5a36f4d1b784c5393d8`.

## Fresh commands and inherited failures

The source map specifies the three original file selections in exact order. The structured evidence records complete arguments for those commands, the two same-selection controls and the npm inventory. All five root test invocations produced empty top-level stderr. Node's test reporter records worker and child errors in stdout.

| Root invocation | Pass / fail | Exit | Result |
| --- | --- | --- | --- |
| `node --test` historical five-file selection | 12 / 2 | 1 | A2a fixture import and A4 historical child both first fail on the same registry import |
| `node --test` focused seven-file selection | 33 / 4 | 1 | Arcane Codex and Legacy Ledger import failures plus both snapshot digest assertions |
| `node --import <verified preload> --test` original eight-file selection | 73 / 1 | 1 | Legacy launcher literal source assertion |
| Same historical five files with the verified preload | 15 / 0 | 0 | A2a and A4 reach their assertions |
| Same focused seven files with the verified preload | 48 / 3 | 1 | Both projection files execute. The Legacy literal assertion and both snapshot digests still fail |
| `npm run ui:build` | 107 diagnostics, 69 signatures, 19 paths | 2 | Empty stderr. All positions, codes, messages, continuations, order and multiplicity match the accepted inventory |
| `npm --prefix ./apps/rpg-ui ls --all --json` | 125 extraneous and 1,287 missing reports | 1 | Exact retained problem strings in order and dependency version tree |

The fresh build stdout SHA-256 is `f5548a4910e0ce7f38059c92bab9fd6be1bcd4a25cc4ec1730ce3866d275ee05`, byte-identical to D2 publication. The historical 118-record baseline remains intact. The npm report counts describe diagnostic occurrences in the junctioned environment. A clean install remains outside this evidence. The original focused and compatibility selections differ, so their counts describe separate baselines. The additional same-selection commands isolate the observed preload effects.

| First failing assertion | Fixture and exact digest pair |
| --- | --- |
| Activity characterization at `player-activity-selection-characterization.test.mjs:25:10`, `hash(selected.snapshot)` | `job.harbor_surveyor` against a clone of `demoSnapshot`. Expected `7dfaac848258b810a7ffe4cb5d6df26aea4a84440aef3e92105fb2ca269db55e`. Actual `69041851185180d8a7e65d4287bc2fb768d94a7e43dbb4741ac9989e89f13374`. |
| Quest characterization at `player-quest-tracking-characterization.test.mjs:29:12`, first `hash(result.snapshot)` | `quest.rivet_shortfall_relief` against a clone of `demoSnapshot`. Expected `0a60952d4b9c001bc9147ba32dfb48f84f00543ed0d1854fd0c7f03bd8118687`. Actual `5d018718b149dba5723a9e8d0a8a052f586327704b3337ebcfa600320c7c914e`. |
| Legacy launcher at `legacy-ledger-presentation.test.mjs:928:10` | `assert.match` expects `/>\s*Empty\s*</` in source. `MainMenuScreen.tsx:426` renders `slot.status === 'descendant_unsupported' ? 'Campaign unavailable' : 'Empty'` in the conditional. |

The preceding fixture immutability assertions passed. Each digest covers `JSON.stringify` of a complete snapshot. Later notice, missing-activity and untrack assertions were unreached. The shared `demoSnapshot.ts` blob is `f3fabf47608465ee9ca752396dab185a92e56a91`, and the `gameplayLoop.ts` blob is `7248f6e9e88ed997ae82c599470b4b5f1198ffef`. The field-level historical difference and actual empty versus unavailable slot behavior remain open. The assertion and fixture blobs and fresh test hashes are in the [validation evidence](evidence/typecheck-t0a-baseline-validation-2026-12-09.json).

## Resolution and historical child witness

| Failing edge | Bare Node | Verified preload |
| --- | --- | --- |
| `uiViewModel.ts:65` imports `../game-shell/nativeSelectedCharacter.js` | `ERR_MODULE_NOT_FOUND` on the absent `apps/rpg-ui/src/game-shell/nativeSelectedCharacter.js`, in both projection files | Resolves and loads tracked `apps/rpg-ui/src/game-shell/nativeSelectedCharacter.ts` as TypeScript. The projection module imports successfully. |
| `firstWorldDurableRegistry.ts:23` imports `./firstWorldCreationContract.js` | `ERR_MODULE_NOT_FOUND` on the absent `apps/rpg-ui/src/game-shell/firstWorldCreationContract.js`. A2a fails during fixture evaluation. The A4 historical child exits 1 before successor comparison. | Resolves tracked `apps/rpg-ui/src/game-shell/firstWorldCreationContract.ts` in both A4 child modes. |

Scratch controls confirmed that both runners prefer an existing .js file. The verified preload fell back to .ts only for the tested missing relative .js when a sibling .ts exists. Missing siblings, an absent .mjs with a .ts sibling, and an unrelated missing package remained failures. `node:path` worked in both. A scratch JSON import with no attributes failed under bare Node and succeeded with the loader's attributes. All 27 JSON resolutions observed in the actual projection already passed `type: 'json'`. The projection trace had zero `fake-indexeddb` resolutions. The loader's separate package redirect was observed in the control, where it resolved `fake-indexeddb` 6.2.8 through the local `selected-entry-20261123/deps` package tree.

The unmodified A4 test spawned distinct historical and successor Node processes. The child observation captured the compatibility preload flags forwarded by `process.execArgv` in both. The historical-only `registerHooks` load hook serves verified V2 .ts bytes at their original resolved URLs. It short-circuited before the delegated load observer on the pinned contract and economy paths. The successor delegated its loads to current files. Both modes still use the underlying resolver, which explains why the historical load hook alone cannot rescue the missing .js specifier. Separate bare invocations of the extracted witness failed at that edge in both modes.

The five archived engine .ts files were validated against their canonical pinned bytes. Historical and successor canonical hashes differ in all five. The initial raw checkout comparison reported five differences against canonical bytes because of CRLF. Reversing checkout CRLF exactly as the pin verifier does established all five archive matches and preserved the BOM. The candidate V4 worker map's successor hashes match the canonical current files. The V4 and V2 fingerprints were verified, and the separate fresh V8 check still returned 43 pins, fingerprint `413d9771fbbfbe92ef2cdb917200bd0e35c923700c1583e4ef96d44e1f7db135`, and 50 worker pins, fingerprint `63ba33dc9873ce49e2a2d98ba9744e9e0c45a2ac88ef244212968bb371752437`.

Independent scratch invocations of the unmodified A4 witness text with the verified preload returned exactly equal 20,361,747-byte outputs for historical and successor modes. The embedded projection SHA-256 `2cc8f74dc8f13ca435013dacfff0db18d92902859e0fcdde5f06ead0e1397984` matched the complete serialized payload, including raw, portable and rebuilt results for both generations and five explicit undefined markers. Both output files are retained with raw SHA-256 `1cbf049831a725209c07cd0adde582ce05f97c8e7adb291065438f6d5e355b1d`. This is scoped to the pinned fixture and observed runner.

## Custody, disposition and review

All 610 retained entries matched their seven manifests, including 515 entries inherited by D2 publication and 95 publication captures. The new 91-entry local manifest is `.codex-local/typecheck-t0a-baseline-evidence-2026-12-09/T0A-SHA256.txt`, SHA-256 `c7f075c453bdffcf5d25f0c9d6e346f026a977fff6add23e6c9f67c231e1619b`. Local custody retains the original stdout, stderr and exit records, the supplemental attempts, resolver traces, complete fresh diagnostic inventory and both witness outputs. The [published validation index](evidence/typecheck-t0a-baseline-validation-2026-12-09.json) records their names and hashes for independent review. The bounded commands exited, the scoped process check found zero matching processes, and both task-owned junctions were removed. No browser or listener was started. The staged range is documentation only.

FP-001 used the actual test importers and A4 child path. FP-002 preserved the nonzero original checks and limited passing fixture conclusions to the verified runner. FP-007 preserved complete coordination files by prefix-only edits. FP-008 compared the preparation range and exact executable tree. FP-009 separated the accepted master, preparation and published receipt. FP-010 maps each finding to a separate review or repair consumer below. FP-017 limits the cloned demo and pinned historical fixtures to baseline evidence for those callers.

| Finding | Smallest subsequent step after review and owner authorization |
| --- | --- |
| T0-B1 projection resolution | Prove the smallest invocation-scoped test runner for the two projection files. Cover the reachable relative .js-to-.ts edges, real .js preference, explicit JSON attributes, builtin and package passthrough, and absent target failure. Start with the observed projection graph. The local preload's JSON injection and local package redirect lack a demonstrated requirement in that graph. Keep the Legacy literal failure visible. |
| T0-A historical source witnesses | Separate runner decision after T0-B1. Preserve fresh historical and successor realms, forwarded preload flags, exact archive-byte substitution and output equivalence. |
| T0-B2 snapshot digests | Recover the historical expected fixture output and compare fields before a semantic or golden decision. |
| T0-C Legacy source assertion | Establish rendered empty and unavailable/unsupported states, accessibility and continuation/account integrity before proposing a test change. |
| T0-D dependency reports | Separate dependency provenance or isolated-install investigation. |

Return this isolated receipt and the published index to GPT Connector for exact-head review. Connector can independently compare the Git range, evidence mapping and checkout/version boundaries. Raw local logs require local access or an explicit artifact handoff. The held L0-1 launcher overlap and all other debt, gameplay, milestone, deployment and retirement decisions remain outside T0a.
