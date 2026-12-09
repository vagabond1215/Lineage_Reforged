# T0 — Connector source and test execution map

2026-12-09 Eastern. **T0_CONNECTOR_SOURCE_MAP_COMPLETE / REPRODUCTION_HELD**. Exact master b980d7c0ffe7da157580aa0eee1ed28f997e1c33. Read-only evidence under DEV-0.7.9 / Game 0.1.1-prealpha / INTEGRATED_LOOP; no local test execution or acceptance by Connector.

## Source facts

- Root package.json: npm test = node --test (pretest no-new-hex guard); UI build delegates to app build = tsc -p tsconfig.json && vite build. Bare Node and Vite are different execution surfaces. UI tsconfig uses ES2020, module ESNext, moduleResolution Node, noEmit true, allowImportingTsExtensions false, exactOptionalPropertyTypes true. Do not change source imports or compiler settings to cure a runner without owner/closure evidence.
- Arcane Codex test line 8 and Legacy Ledger test line 17 import apps/rpg-ui/src/runtime/uiViewModel.ts. Line 65 imports ../game-shell/nativeSelectedCharacter.js; tracked nativeSelectedCharacter.ts blob ce3ef2f6bf2263f46a4207bbe6f6e92d250c1c95; exact .js path returns 404. The .ts imports JSON with attributes, engine .js paths, nativeFungibleActions.js and nativeSessionItemActions.js: resolution must be observed, not globally redirected. Publication raw-error mapping records ERR_MODULE_NOT_FOUND in both tests.
- firstWorldDurableRegistry.ts blob cf58c82d4703b6fbc209e7701233881cdad415f3 line 23 imports ./firstWorldCreationContract.js; tracked .ts blob 249f1c9b21d5166a1c9679383f335a38552ef3b9, exact .js path absent. A2a source test blob 464eb2d719da43accb3725e142b7eefdb6cd503d uses historicalWorldSourceReader and prepareWorldSourceCandidate. A4 test blob ea33a788d0eb6194d806c9165c4b04dabc411f3f spawns process.execPath with [...process.execArgv, '--input-type=module', '-e', witness, mode]; historical registerHooks load substitutes pinned .ts bytes at original module URL. Preserve exact archived output, explicit undefined serialization, raw/portable/rebuilt genesis digests and realm isolation. Resolver behavior and load substitution are distinct.
- Activity characterization test line 25 compares hash(selected.snapshot), expected 7dfaac848258b810a7ffe4cb5d6df26aea4a84440aef3e92105fb2ca269db55e, actual 69041851185180d8a7e65d4287bc2fb768d94a7e43dbb4741ac9989e89f13374. Quest characterization test line 29 first loop contract quest compares hash(result.snapshot), expected 0a60952d4b9c001bc9147ba32dfb48f84f00543ed0d1854fd0c7f03bd8118687, actual 5d018718b149dba5723a9e8d0a8a052f586327704b3337ebcfa600320c7c914e. Both hash JSON.stringify of full result; original fixtures clone demoSnapshot and assert unchanged input. Later assertions may be unreachable after first failure; don't claim notice/missing/untrack success. Field-level historical witness absent.
- Legacy Ledger line 928 expects regex />\\s*Empty\\s*</. D2 gate records unchanged conditional label state with inherited source assertion failure. Actual rendered state semantics and no incorrect continuation/account mutation require separate witness. Supplemental Legacy clock/account-menu observations are L0-1, not this route.
- [Publication evidence](typecheck-d2-master-publication-validation-2026-12-09.json) includes exact importer errors, assertion mapping, exact commands and raw capture hashes. [Historical debt register](typecheck-inherited-test-debt-2026-12-09.md) remains historical; its missing-detail statements are superseded only by additive publication records.

## Reproduction matrix (root, distinct suites)

Historical bare Node (reported 12 pass / 2 fail):

    node --test tests/unit/first-world-founder-source.test.mjs tests/unit/first-world-a1-source-pack.test.mjs tests/unit/first-world-a2a-source.test.mjs tests/unit/first-world-a2b-source.test.mjs tests/unit/first-world-a4-typescript-source.test.mjs

Focused bare Node (33 pass / 4 fail):

    node --test tests/unit/app-shell-content-classes.test.mjs tests/unit/launcher-auth.test.mjs tests/unit/legacy-ledger-presentation.test.mjs tests/unit/arcane-compendium-codex.test.mjs tests/unit/chronicle-run-end-summary-presentation.test.mjs tests/unit/player-activity-selection-characterization.test.mjs tests/unit/player-quest-tracking-characterization.test.mjs

Compatibility selection (73 pass / 1 fail; verify existing local loader before use):

    node --import file:///C:/Codex/EoL/.codex-local/selected-entry-20261123/node-compat.mjs --test tests/unit/app-shell-content-classes.test.mjs tests/unit/launcher-auth.test.mjs tests/unit/legacy-ledger-presentation.test.mjs tests/unit/arcane-compendium-codex.test.mjs tests/unit/chronicle-run-end-summary-presentation.test.mjs tests/unit/player-activity-selection-command.test.mjs tests/unit/player-quest-acceptance-command.test.mjs tests/unit/player-quest-tracking-command.test.mjs

These are not identical suites; counts cannot be added or attributed solely to a loader. Candidate recorded focused and compatibility stdout hashes 15ed209a3d9eabb80073a22c0cc8cde1f13f5e95686cd05bdb1c36b4d55db2b3 and 5b1ae561978696cd3d1ac10c287814f72b31e5af87123d8231b14893cf6461e5; durations/path changes may alter raw bytes, preserve originals and compare structured failures rather than require identical fresh log hashes.

## Exact-head and lifecycle

Master and D2 branch compared identical; last final master geography workflow 48358956375 success. Root GAME_VERSION 0.1.1-prealpha. D0 vs accepted D2 structured inventories independently compared: all 107 retained records exact in order, 11 removals; no new/shifted record. No T0-named branch returned before preparation; broad T0 PR query returned unrelated historical tool-census PR #40, not this test route. Local branch/PR/worktree inventory must be refreshed by Codex; no global lifecycle action. Nine tracked workflow triggers inspected: all master push or PR-to-master only, no isolated branch push match. No hosting operation; previous D2 local Sites/preflight evidence is historical, not a live external guarantee. Preparation docs-only, named consumer T0a local baseline, separate owner execution; no master/PR/retirement. See [work order](../typecheck-t0a-baseline-investigation-work-order-2026-12-09.md).
