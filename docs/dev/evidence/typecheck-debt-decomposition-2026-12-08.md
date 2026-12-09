# TypeScript debt — full diagnostic decomposition and held repair sequence

2026-12-08 Eastern. **TYPECHECK_DEBT_FULL_INVENTORY_PARTITIONED / REPAIR_ACTIVATION_HELD**. Unversioned Connector evidence, development/Game-version impact none. DEV-0.7.8 / Game 0.1.1-prealpha / INTEGRATED_LOOP. Current executable route remains U3-D; no debt implementation, master publication or deployment authority.

## Exact baseline and limits

Accepted master 0dbf9e6644dd9f2c70703a6a5801a301cc776657, isolated U3 R1 b833fc2cf1aad5ba71a90459396afc86541c987f, U3-D docs preparation 51b801802ab7d588e238e51da62ed51138c8975a (this parallel packet's parent). Diagnostic JSON [inventory](u3b1-typecheck-diagnostics-2026-12-07.json) blob cfed558c1edf4a6f51a4154306f59c8b247c1097: 118 occurrences, 80 distinct signatures, 25 paths, exit 2, raw stdout ce4fe5f44938ab5ce412a17bc4a659447245a2fa2ff02d5f2cafe7ae6c70b6c1, CRLF-normalized 3841584838ce595d98d4d45dff0a0563de54a4ad15dbe9eed5c197ffddc7eb53, empty stderr. Counts independently aggregated from retained JSON. R1 reports exact diagnostic parity; no local raw logs, compiler execution, browser tests, screenshot or worktree inspection by Connector. Sanitized inventory lacks source positions; candidate attribution requires exact fresh positions. All counts below partition existing occurrences, not promised removals. Build errors may cascade; do not count a shifted or hidden error as fixed.

## 1. Complete non-overlapping inventory allocation

| Candidate package | Count | Scope |
| --- | ---: | --- |
| D1a — finite list keys and indexed numeric inputs | 54 | uiViewModel TS18048 42, TS2532 5, TS2345 7 |
| D1b — optional projection and counts | 7 | uiViewModel TS2375 5, TS2322 2 |
| D1c — achievement metric semantics | 7 | uiViewModel TS2783 7; owner decision gate |
| D2 — optional panel props | 11 | Five feature panels 2 each, MainMenuScreen 1 |
| D3 — Classic screen-state exhaustiveness | 4 | App.tsx TS2339 |
| D4 — ES2020 API compatibility / associated inference | 16 | Eight TS2550, eight TS7006; split UI 13 / engine 3 |
| D5 — runtime environment / Node boundary | 9 | TS2591 8, TS2307 1; split UI env 6 / player engine 2 / pinned loader 1 |
| D6 — owner/type correctness and remaining indexed state | 10 | Narrow owner-specific investigations below |
| Total | 118 | 25 affected files; groups can share files but not baseline diagnostic occurrences |

D1 preserves [prior cluster audit](u3b1-typecheck-debt-cluster-audit-2026-12-07.md) and [achievement semantic prework](u3-post-b2-downstream-prework-2026-12-07.md). uiViewModel.ts d97408ac0a10307a8872b869f35bff65781ca0f3 builds explicit character lists then broad Record keys, dynamic World/Activity reduce over section definitions (2175/2200), counts at 2220+. Use local fresh positions; split D1a into finite Character keys and World/Activity completeness, then numeric input investigation if useful. Do not assert total Record from partial reduce, manufacture zeros or change content/count ordering. D1b exact absence vs false/zero/empty with consumers; D1c separately demonstrate account cumulative overlay on seven character metrics and W1 paid exclusion before any decision. No reverse spread, sum, max or owner API change solely to make compiler green.

## 2. Remaining 50 diagnostics by actual file

Paths below relative to apps/rpg-ui unless packages/ prefix. Source observations are not tested fixes.

| Path | Count | Allocation and source evidence |
| --- | ---: | --- |
| src/App.tsx | 4 | D3; 2671–2711 handles SELECTED_WORLD then catch-all InGameShell accesses four fields missing on Welcome/Gate states. Default App renders EpochApp (2720–2723); retained Classic caller is reference until G10, not permission to delete or enable it. |
| src/features/ActivityPanel.tsx | 2 | D2; selectedId 357, primary/sectionDetail 375–376. |
| src/features/ChroniclePanel.tsx | 2 | D2; 78, 90–91. |
| src/features/CodexPanel.tsx | 2 | D2; 145, 162–163. |
| src/features/QuestsPanel.tsx | 2 | D2; 167, 179–180. |
| src/features/WorldPanel.tsx | 2 | D2; 309, 326–327. |
| src/game-shell/components/MainMenuScreen.tsx | 1 | D2; contentInnerClassName ternary at 341. |
| src/game-shell/achievementChroniclesPresentation.ts | 2 | D4; split().at(-1) at 42 + one implicit any. |
| src/game-shell/calendarClimatePresentation.ts | 3 | D4; split().at(-1) 146 + two implicit any. |
| src/game-shell/components/CharacterCreationNarrativeScreen.tsx | 2 | D4; split().at(-1) 196 + one implicit any. |
| src/game-shell/economyClarityPresentation.ts | 4 | D4 3 (split().at(-1) 153 + two implicit any); D6 1 (reduce seed components[0] at 655, inspect empty input). |
| src/game-shell/legacyLedgerPresentation.ts | 2 | D4; split().at(-1) 42 + one implicit any. |
| src/game-shell/worldSelectionCatalog.ts | 1 | D4; replaceAll('_','-') at 775. |
| src/game-shell/characterCreationIdentityOptions.ts | 4 | D5 3 process references 690–691; D6 1 possible undefined, fresh location required (age-range indexing at 647–648 candidate only). |
| src/game-shell/characterCreationMath.ts | 3 | D5; process references 82–83. |
| packages/engines/civilization-engine/src/content.ts | 3 | D5 1 node:fs at 1; D6 2 membership diagnostics at 1284/1298. V1 directly pinned; special succession gate. |
| packages/engines/game-engine/src/account-estate.ts | 3 | D4 2 split().at(-1) 344 and implicit any; D6 1 optional continentId at 222 (double resolver). |
| packages/engines/player-engine/src/body-state.ts | 1 | D6 optional runDifficulty; source forwards options.runDifficulty, fresh exact call needed. |
| packages/engines/player-engine/src/difficulty.ts | 2 | D5; process/env 40. |
| packages/engines/player-engine/src/index.ts | 1 | D6; reputationDelta payload 239–242 typed PlayerReputationState vs Record<string,unknown>. |
| packages/engines/player-engine/src/progression.ts | 1 | D4; SKILL_PROGRESSION_BANDS.at(-1) 544. |
| packages/engines/player-engine/src/reputation.ts | 1 | D6; unresolved SettlementContentRecord 481; inspect canonical import/shape, not blind rename. |
| packages/engines/player-engine/src/stat-growth.ts | 1 | D6; optional runDifficulty forwarded at 492. |
| packages/shared/types/src/settlement-institutions.ts | 1 | D6; narrowed military/chartered authority call 1103–1111 candidate; fresh exact location. |
| Total | 50 | No additional unallocated occurrences. |

## 3. Compiler and source custody boundary

Root tsconfig.json 0646ca072488665c93a0752616838c934b40fcbc targets ES2022/NodeNext. Actual failing npm run ui:build runs npm --prefix ./apps/rpg-ui run build, app package d4df72d5209169c91ca069043271d70b078a847c executes tsc -p tsconfig.json && vite build. App tsconfig 6096114dfe2fa73245ed5636fc546f37417005eb targets ES2020, lib ES2020/DOM/DOM.Iterable, types vite/client, includes src and worker, strict/noUncheckedIndexedAccess/exactOptionalPropertyTypes true. Node config ab5b4eabbeff98d72f0b1abab9795160d8ca6a38 targets ES2022 and types node but only config files. @types/node already declared in app; do not blindly add dependency, enable global Node types or raise ES target. Separate Node config pass or direct Vite pass is not full UI build proof. A lib change can acknowledge APIs without providing runtime polyfills; preserve supported browser floor unless separately approved with executable compatibility evidence.

Direct exact path intersection of 25 diagnostic files against JSON manifests V1–V8: civilization-engine/src/content.ts occurs in V1 (8dd06caec702c439ed36b59ac24c146b266adffb); no other exact diagnostic path matches found. V2 573ff2566dff73b6f64785180624ee2e379f8311, V3 25477117764ad35a91ffab1526f1ae810344c98d, V4 3295662e10a1d9221f76c0e0663688bb3509713f, V5 ee166fca725bdcd60c77aae5fa03e067cfd280b2, V6 6899cc0ea9ea6712cfaf7bc110870af38249984a, V7 83431cf1cfdba283d24f18855f3824c13efef9e3, V8 8a0c917ee460c2e6b8afee863a12ddf5e5d9890f. This is a literal path scan, NOT proof of unpinned dependency closure. V1 also pins JS entrypoints; worker adapter and current V4–V8 historical reader chain remain relevant. Browser loader adapter 61dba4d9b991fedff27d406d1eff14382c6ba384 explicitly rewrites canonical node:fs import/readFileSync to readCanonicalText/freezeCanonical; worker source consumes verified bytes. D5 loader and D6 civilization membership require separate source succession/worker closure determination before edits, not changing historical hashes or weakening validator membership. Check TS/JS mirrors, generated outputs and all transitive dependencies for every package; stop if successor authority required. Preserve V1–V8, 43 V8 pins and 50 worker entries/fingerprints from R1.

## 4. Candidate repair order and acceptance witnesses (held)

1. D0 local fresh inventory/source-lock checkpoint after U3 disposition: run exact repository-root build and capture raw positions, codes, continuations, versions, hashes, stdout/stderr; compare to existing 118 or reconcile changed baseline. Trace actual consumers, imports, mirrors, worker closure and local branches. No edits yet. Reconfirm current owners and version classification.
2. D2 first low-risk candidate: conditional omission of truly absent optional selectedId, primary, sectionDetail and contentInnerClassName at six callers, only after checking component defaults/property-presence behavior. Test empty and populated selection, pins, detail stack, menu section layout, keyboard/focus, real applicable Classic/current callers. No prop contract widening; no forced default or new UI behavior. D4 UI compatibility candidate next: local equivalent string/array operations preserving empty/trailing segment, Unicode, underscores, array emptiness and fallback. Verify associated inference after root cause, not preemptive annotations. D4 engine 3 separately with estate/progression owner tests.
3. D1a/D1b as independent narrow packages. High diagnostic leverage but active Classic view projection. Preserve actual section completeness, key order, counts, no new zero/undefined sentinel, exact parity for known valid inputs and meaningful unknown/empty cases. Use arcane-compendium-codex, reputation-ui-projection, renown-runtime-hooks, combat-delta-presentation, legacy-ledger-presentation and source-selected relevant tests. D3 separate route-state decision: prove actual reachability and retained caller policy, explicitly guard InGameState and choose authorized non-World fallback; no redirect, runtime activation or fake Save/slot fields.
4. D5 split environment guards from loader: prove Node test/SSR, browser dev/prod and worker behavior; preserve current fallback semantics, no import.meta.env substitution that breaks Node paths, no broad ambient global or polyfill. Pinned loader held separately pending succession. D6 split per owner: estate optional absence and stable resolver; body/stat-growth recovery/difficulty explicit null vs undefined; reputation payload contract and missing type; settlement eligibility; identity range and economy empty collection. For civilization membership preserve existing per-scope branch/category allowlists (including existing rejection of unsupported category), no widening to union by changing canon. Validate actual owner/persistence data, exact absent vs null values, no arbitrary fallback. D1c achievement semantics remains separate owner decision, never opportunistically included.
5. Each slice: independently review exact patch and owner evidence, focused tests with meaningful red/green or baseline parity, fresh full diagnostic comparison by path/code/message/continuation/multiplicity/position mapping, direct Vite/Node config and applicable browser/owner regressions, source pins and mirrors. No unexplained new diagnostics; report actual reduction, not promised count. No global tsconfig relaxation, ts-ignore/expect-error, any/assertion solely to suppress, removing retained legacy files, broad dependency bump or changes to Save/deployment. Local validation, isolated branch receipt and separate integration authority required. Full green only after exact full command exit 0 plus Vite success; neither isolated repair nor test count advances Game version automatically.

Suggested first executable debt package after separate priority approval: D0 plus D2 if exact source and closure support it, otherwise D0 only. D1a may be prioritized instead for impact after positions/section contract proven. No new DEV primary allocated; classify actual later work under milestone policy. U3-D remains current; this packet may be reconciled docs-only after its named consumer is opened, not merged into active U3 by default.

## 5. Parallel branch disposition

gpt/typecheck-debt-decomposition-2026-12-08 is HOLD_NAMED_CONSUMER for separate post-U3 debt priority/activation and exact-source reconciliation; base U3-D prep 51b801802ab7d588e238e51da62ed51138c8975a. No change to active prompt/output/handoff or executable files; update branch register only. Retain until accepted destination/equivalent preservation and local worktree/consumer review. Connector evidence only; no local worktree creation or executable claim.
