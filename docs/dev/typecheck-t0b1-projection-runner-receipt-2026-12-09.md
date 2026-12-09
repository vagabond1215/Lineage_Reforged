# T0-B1 projection-only Node test runner candidate

2026-12-09 Eastern. **T0B1_RUNNER_CANDIDATE_READY_FOR_CONNECTOR_REVIEW**. Unversioned S test infrastructure under DEV-0.7.9 - Contextual Interactions and Commitment Journal. Game 0.1.1-prealpha / Early Pre-Alpha / First Playable / INTEGRATED_LOOP continues. Development and game-version impacts are `none`. Publication is isolated to `codex/typecheck-t0b1-projection-runner-2026-12-09` for independent GPT Connector review.

| Identity | Exact commit |
| --- | --- |
| Accepted master and retained D2 | `b980d7c0ffe7da157580aa0eee1ed28f997e1c33` |
| Reviewed and retained T0a | `f290def9ec42e96a06003fa644b7ad0c7b33f8eb` |
| Connector preparation | `ef05bb9b5f0c33f14c0fc83d4f5b4515f89ea6c8` |
| Executable control checkpoint | `71e4b7a940f9235fe841b3cf38a6e18b89a02ff8` |

The exact preparation is one commit above the retained T0a receipt and touches six documentation paths. The source checkpoint adds only the [test preload](../../tests/helpers/projection-relative-ts-resolver.mjs) and [focused control](../../tests/unit/projection-relative-ts-resolver.test.mjs). The complete existing executable tree, package scripts and lock, historical source manifests and pins, workflows and GAME_VERSION match master. Reused the existing clean U3 checkout after verifying the local T0a closeout. Reviewed relevant refs and all 79 open PR results with zero matching T0a or T0-B1 overlap. [Work order](typecheck-t0b1-projection-runner-work-order-2026-12-09.md) · [Independent T0a review](evidence/typecheck-t0a-connector-review-2026-12-09.md).

## Runner boundary

Invoke explicitly from the repository root on validated Node v24.14.1.

```powershell
node --import ./tests/helpers/projection-relative-ts-resolver.mjs --test tests/unit/arcane-compendium-codex.test.mjs tests/unit/legacy-ledger-presentation.test.mjs
```

The preload registers a resolve hook only when the process entry is one of these two test files. Standard Node resolution runs first. A fallback requires the original error to be `ERR_MODULE_NOT_FOUND` for the exact relative .js URL. Its importer must be canonical `uiViewModel.ts` or a direct child of the app `game-shell` or engine `src` directories. The .ts sibling must be a canonical regular file directly inside one of those two directories, and the .js sibling must be absent. Resolving the exact TypeScript URL through the ordinary resolver retains the original context. The narrow hook has no load handler, attribute changes, package redirects or global activation.

The verified old loader and the candidate traces matched all 56 fallback observations across both test entry points and all 28 distinct edges. The same-loading comparison allows a directory boundary without storing 28 per-edge rules. Absolute and bare specifiers, builtins, JSON, unadmitted parents and targets, missing siblings, symlink aliases, changed error URLs and nonmatching error codes remain under ordinary semantics. The local compatibility loader remains a comparison witness and its bytes and SHA-256 `bf43b151bf7378e8e7d9e3f6746d4643358a06cdd749b5a36f4d1b784c5393d8` remain in local custody.

The focused control passed 4/4, exit 0, empty stderr at the first source checkpoint. Its temporary fixtures test actual .js precedence, positive sibling fallback, custom resolve conditions and context, an ordinary package export, builtin resolution, explicit and missing JSON attributes, relative syntax rejection, missing targets, unadmitted importers, absolute and outside-root targets, a directory junction escaping the admitted path, preservation of the original errors, and disabled fallback for bare and unrelated invocations. The initial scratch attempt exposed two control setup errors in a context comparison and redirect fixture. The corrected controls compare the actual context fields and use a successful builtin resolution to exercise redirect rejection. Both attempts are preserved.

## Identical selections

| Suite | Bare Node pass/fail (exit) | Verified old preload pass/fail (exit) | Candidate pass/fail (exit) |
| --- | --- | --- | --- |
| Arcane Codex and Legacy Ledger | 0/2 (1) | 15/1 (1) | 15/1 (1) |
| Arcane Codex alone | 0/1 (1) | 3/0 (0) | 3/0 (0) |
| Legacy Ledger alone | 0/1 (1) | 12/1 (1) | 12/1 (1) |
| Original focused seven files | 33/4 (1) | 48/3 (1) | 48/3 (1) |

All invocations used the same source and selection within each row. Top-level stderr was empty. Bare imports in both projection files hit `ERR_MODULE_NOT_FOUND` from `uiViewModel.ts:65` on `../game-shell/nativeSelectedCharacter.js`. The old and candidate preloads yielded the same named outcomes and matching failure reports in all four rows. Under both preloads the Legacy source assertion at `legacy-ledger-presentation.test.mjs:928` still expects `/>\s*Empty\s*</` and fails against the existing conditional. The focused run also retains the activity and quest snapshot digest failures with both exact actual and expected digests. The scoped preload activates only for the two projection files even during the seven-file command. Historical bare 12/2 applies from T0a through exact unchanged test, fixture, runtime and command identity. Historical A4 loader and child-realm behavior were outside candidate validation. [Commands and named results](evidence/typecheck-t0b1-projection-runner-validation-2026-12-09.json).

## Compiler, source and custody

- Windows x64 Node v24.14.1, npm 11.11.0, TypeScript 5.9.3, Vite 8.0.0, physical dependency targets, all 15 direct locked versions and lock blob `62f7641444dc551ab52d4e2d0f8f1b98955a6ed7` matched. The retained TypeScript API SHA-256 is `3ae902c92cc44dace175c0e69e13a4b0899f6983c6121d76b9ab8dd5795e7675`. The initial metadata probe hit a package export restriction. A direct metadata read under the same physical app dependency directory verified installed versions without altering package resolution. NODE_OPTIONS and NODE_PATH were unset.
- Fresh `npm run ui:build` exited 2 with empty stderr and 107 diagnostics, 69 signatures, and 19 paths. The complete ordered records match the accepted inventory, including positions and continuation text. Raw stdout matched T0a and retained D2 at SHA-256 `f5548a4910e0ce7f38059c92bab9fd6be1bcd4a25cc4ec1730ce3866d275ee05`. The historical 118 baseline stays in custody.
- Geography guard reported zero new legacy dependencies. All 22 coordinate tests passed and the locality/ecology audit exited 0. The V8 verifier returned 43 pins at `413d9771fbbfbe92ef2cdb917200bd0e35c923700c1583e4ef96d44e1f7db135` and 50 worker pins at `63ba33dc9873ce49e2a2d98ba9744e9e0c45a2ac88ef244212968bb371752437`.
- Every entry in the eight retained manifests matched, 610 prior entries plus 91 from T0a. All 85 new raw evidence entries are under `.codex-local/typecheck-t0b1-projection-runner-evidence-2026-12-09`. The new `T0B1-SHA256.txt` digest is `48a8f4a66c4d968f2943de619a627d143282e1442521234ed9effa84550af599`. That local ledger retains exact stdout, stderr and exits, the three-runner reports, observer inputs and traces, full fresh diagnostic inventory and initial failed probes. The published index carries their hashes and comparison results.

The retained worktree is `C:/Users/vagab/.codex/worktrees/u2b-character-inventory/EoL`, restored to `codex/u3b1-contextual-interactions-2026-12-07` at `2b4e95019d353959a8b66b0c3e1b3ff4f08d161f`, with no configured upstream and no tracked or untracked changes. Its existing ignored `apps/rpg-ui/dist/` remains in place. Retain that checkout for the accepted U3 technical checkpoint. Only a separately authorized lifecycle and dependency review can change its disposition. Worktree count remains 55. The primary checkout remains tracked-clean with 50 grouped untracked items. Both task-owned dependency junctions were removed, process inspection found zero matching processes, and the run started no listeners. The isolated candidate branch retains its source and receipt for review.

FP-001 used both actual projection tests and independent hook controls. FP-002 preserved all inherited failures and limited claims to the selected Node tests. FP-007 preserved complete coordination file suffixes. FP-008 checked the semantic and Git delta against the exact T0a and master refs. FP-009 separates the preparation, source commit and publication tip. FP-010 leaves the three inherited assertions under T0-B2 and T0-C, historical runner behavior under T0-A and dependency provenance under T0-D. FP-017 limits fixture results to the observed Node test graph. Browser and gameplay acceptance remain outside this slice.

Return the exact isolated receipt, validation index and source/control delta to GPT Connector. Connector can review the published artifacts and compare the exact Git range. Full raw evidence requires access to local custody. Master integration and all subsequent repair, gameplay, deployment and retirement routes require separate authorization.
