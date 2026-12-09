# T0-B1 exact-candidate integration-readiness receipt

2026-12-09 Eastern. **T0B1_INTEGRATION_READINESS_PASS / MASTER_PUBLICATION_HELD**. Unversioned S verification under DEV-0.7.9 - Contextual Interactions and Commitment Journal. Game 0.1.1-prealpha, Early Pre-Alpha / First Playable and INTEGRATED_LOOP continue. Development and game-version impacts are `none`.

| Identity | Exact commit |
| --- | --- |
| Accepted master and retained D2 | `b980d7c0ffe7da157580aa0eee1ed28f997e1c33` |
| Accepted and retested executable | `71e4b7a940f9235fe841b3cf38a6e18b89a02ff8` |
| Independently reviewed Codex receipt and starting isolated tip | `2094e220a8511f9e439572cbf991da778d2ca15f` |
| Reviewed Connector fast-forward and test checkout HEAD | `22fe24a74830816426f0b6cb501236f1e729bd2f` |
| Readiness publication branch | `codex/typecheck-t0b1-projection-runner-2026-12-09` |

The maintained isolated branch fast-forwarded by one commit with seven documentation-only paths. The readiness receipt is a documentation-only descendant of that preparation. Against master, the only executable additions are the existing preload blob `d2ac4c5b17dd6af6210b369de7d85daa53c39031` and control blob `017827c9c371979be3e4a95a419423123eb5fd77`. The tested checkout bytes matched both accepted blobs after Git checkout newline normalization. Existing production, tests, expected hashes, package scripts, lock, workflows, compiler settings, source manifests and GAME_VERSION match master. Reviewed the relevant refs and 79 open PRs, with no overlapping PR found. [Work order](typecheck-t0b1-integration-readiness-work-order-2026-12-09.md) · [Independent Connector review](evidence/typecheck-t0b1-connector-review-2026-12-09.md).

## Actual default Node discovery

The Node v24.14.1 runner's own default pattern and file glob, with its `node_modules` exclusion, found **202 tracked files** at the exact candidate root. The new `tests/unit/projection-relative-ts-resolver.test.mjs` is in the default set. `tests/helpers/projection-relative-ts-resolver.mjs` is absent from it. The root package still invokes `node --test`.

A bare `node --test --test-shard=173/202` used the actual default discovery path without file arguments and ran the new control **4/4**, exit 0. The bare Arcane shard `51/202` still fails its inherited import with `ERR_MODULE_NOT_FOUND`. A scratch registration observer counted zero registrations when executing the helper directly and zero when preloading it for the unrelated App Shell shard. The observer counted exactly one registration when the preload was explicitly supplied to the Arcane shard, which then passed 3/3. This bounded discovery evidence covers activation and the new control. The full root suite was outside the run.

## Fresh comparison

| Selection | Bare Node pass/fail (exit) | Verified old preload pass/fail (exit) | Candidate preload pass/fail (exit) |
| --- | --- | --- | --- |
| Arcane Codex and Legacy Ledger | 0/2 (1) | 15/1 (1) | 15/1 (1) |
| Original focused seven files | 33/4 (1) | 48/3 (1) | 48/3 (1) |

The direct fresh controls passed **4/4**, exit 0. All six fresh matrix rows match the reviewed names, statuses, failure details and exits, with empty top-level stderr. Bare projection files still fail at `uiViewModel.ts:65` on `../game-shell/nativeSelectedCharacter.js`. Fresh traces from both preloads agree exactly with each other and the retained rows, covering 56 observations, 28 distinct edges and the two projection entries. Under both preloads the `legacy-ledger-presentation.test.mjs:928` `/>\s*Empty\s*</` assertion still fails. The two focused characterization rows retain their exact activity and quest expected/actual digest pairs at the first assertions. The retained individual Arcane and Legacy results and historical bare 12/2 remain applicable through the verified source, matching runner environment and verified raw logs. The historical A4 runner and T0-C source map remain separate held routes.

Fresh `npm run ui:build` exited **2**, with empty stderr and **107 diagnostics, 69 signatures and 19 paths**. The full ordered inventory matches by position, code, message, continuation and multiplicity. Raw stdout matches the retained bytes at SHA-256 `f5548a4910e0ce7f38059c92bab9fd6be1bcd4a25cc4ec1730ce3866d275ee05`. The geography guard found zero new legacy dependencies, **22/22** coordinate tests passed, the locality/ecology audit exited 0, and World V8 and its worker verified **43 and 50** pins at the accepted fingerprints. This verifies the isolated runner through the selected Node tests. [Structured evidence](evidence/typecheck-t0b1-integration-readiness-validation-2026-12-09.json).

## Evidence custody and checkout

Exact Windows x64 Node 24.14.1, npm 11.11.0, TypeScript 5.9.3, Vite 8.0.0, locked app dependencies, physical dependency targets and lock blob `62f7641444dc551ab52d4e2d0f8f1b98955a6ed7` matched the reviewed environment. The TypeScript API digest is `3ae902c92cc44dace175c0e69e13a4b0899f6983c6121d76b9ab8dd5795e7675`. NODE_OPTIONS and NODE_PATH were unset. The exact retained old loader rehashed to `bf43b151bf7378e8e7d9e3f6746d4643358a06cdd749b5a36f4d1b784c5393d8`.

All **786 entries** across nine retained manifests matched. The fresh **77-entry** manifest, including raw stdout, stderr, exit records, commands, discovery and tracing outputs, complete fresh compiler diagnostics and checkout custody, is `.codex-local/typecheck-t0b1-readiness-evidence-2026-12-09/READINESS-SHA256.txt`, SHA-256 `9e11e24409ee99727648b5dab3aec320494f252c0d476c579bb04d407d3e426c`. The published index maps every fresh path to its digest. Local raw evidence remains under local custody.

The retained worktree at `C:/Users/vagab/.codex/worktrees/u2b-character-inventory/EoL` was restored to `codex/u3b1-contextual-interactions-2026-12-07` at `2b4e95019d353959a8b66b0c3e1b3ff4f08d161f`, with no configured upstream, no tracked or untracked changes and the same pre-existing ignored `apps/rpg-ui/dist/`. Its review trigger remains a separately authorized U3 lifecycle pass. Worktree count stays 55 and the primary checkout remains tracked-clean with 50 grouped untracked items. Both verified task-owned dependency junctions were removed, process inspection found zero matching processes and the run started no listeners.

## Read-only publication preflight and disposition

Authenticated GitHub reads showed the exact master tip, admin/push capability, an unprotected branch and zero applicable branch rules or rulesets. The Pages flag was false and the deployment, environment and webhook lists were empty. Nine tracked workflows all target master pushes or master-bound pull requests. The provider listed eleven registered workflow records. The accepted master geography workflow succeeded on the exact master SHA. Sites readback confirmed the live Lineage and Native V3 Staging projects at previously retained saved versions 16 and 6 and matching successful publish records. The preflight covers the GitHub repository and those two Sites. Independent Cloudflare account configuration was outside this read-only check. [Master geography workflow](https://github.com/vagabond1215/Lineage_Reforged/actions/runs/48358956375).

FP-001 used the actual default runner shards and projection caller files. FP-002 preserved nonzero failures and limited fixture conclusions. FP-007 retained complete coordination suffixes. FP-008 verified exact tested source and documentation delta. FP-009 distinguished master, tested preparation, previous receipt and published tip. FP-010 preserves inherited findings and held route dispositions. FP-017 keeps the scope at the observed Node test graphs.

The isolated readiness receipt returns to GPT Connector for independent review. Master publication remains held for separate owner authorization and an exact-head publication decision. T0-A, T0-B2, T0-C, T0-D, L0-1, other debt, gameplay, deployment and branch retirement remain held.
