# T0-B1 exact-head pre-publication gate

2026-12-09 Eastern. **T0B1_PUBLICATION_GATE_PASS / MASTER_PUBLICATION_PENDING**. Unversioned test infrastructure under DEV-0.7.9 - Contextual Interactions and Commitment Journal. Game 0.1.1-prealpha, Early Pre-Alpha / First Playable and INTEGRATED_LOOP continue. Development and game-version impacts are `none`.

| Boundary | Exact commit |
| --- | --- |
| Accepted starting master and retained D2 | `b980d7c0ffe7da157580aa0eee1ed28f997e1c33` |
| Accepted two-file executable addition | `71e4b7a940f9235fe841b3cf38a6e18b89a02ff8` |
| Independently reviewed readiness and starting isolated tip | `9ae1e87cec3d77ba6c1a4166881557b664cccbeb` |
| Fast-forwarded and tested publication preparation | `e9d359572d140a6de00dd5e8ebee77e124ab419b` |
| Isolated publication lane | `codex/typecheck-t0b1-projection-runner-2026-12-09` |

One seven-path documentation commit reconciled onto the existing isolated branch by ordinary fast-forward. Its full non-documentation tree matches the accepted executable. The only executable additions against master are resolver `d2ac4c5b17dd6af6210b369de7d85daa53c39031` and control `017827c9c371979be3e4a95a419423123eb5fd77`. All existing production/test/configuration/lock/workflow/pin bytes and GAME_VERSION match master. The worktree, full master range and docs-only staged diff were checked. Local master is at exact starting master and is unused by other checkouts. The branch and worktree inventory includes 55 worktrees and 79 open PRs, with zero overlapping T0-B1 PRs. [Work order](typecheck-t0b1-master-publication-work-order-2026-12-09.md) · [Completed independent review](evidence/typecheck-t0b1-readiness-connector-review-2026-12-09.md).

## Fresh publication checks and exact retained applicability

- Windows x64 Node 24.14.1, npm 11.11.0, TypeScript 5.9.3, Vite 8.0.0, the physical dependency targets, 15 direct versions and lock `62f7641444dc551ab52d4e2d0f8f1b98955a6ed7` matched readiness. The compiler API SHA-256 is `3ae902c92cc44dace175c0e69e13a4b0899f6983c6121d76b9ab8dd5795e7675`. Both global Node flag variables were unset. The old preload bytes rehashed to `bf43b151bf7378e8e7d9e3f6746d4643358a06cdd749b5a36f4d1b784c5393d8`.
- Fresh control passed **4/4**. The exact projection pair reproduced **0/2** bare and **15/1** under each preload, exit 1 for each pair command. Both preloads match retained names, statuses and error details. Bare failures remain missing `nativeSelectedCharacter.js` from `uiViewModel.ts`; the inherited Legacy `/>\s*Empty\s*</` assertion remains the single preloaded pair failure.
- The focused seven retains **33/4** bare and **48/3** under either preload, with both original activity/quest digest pairs and the exact Legacy assertion. Those retained raw files, commands, source, loader and environment were reconciled to this run. The historic bare **12/2** is retained separately. Fresh default Node enumeration was byte-identical to readiness, with 202 tracked entries, inclusion of the new control and exclusion of the helper. The readiness shard and activation witnesses apply under the identical discovered files and runner environment. Validation is bounded to these selections.
- Fresh `npm run ui:build` exited **2**, empty stderr, with **107 ordered diagnostics, 69 signatures and 19 paths** identical by position, code, message, continuation and multiplicity. Raw SHA-256 is `f5548a4910e0ce7f38059c92bab9fd6be1bcd4a25cc4ec1730ce3866d275ee05`, byte-identical to readiness and the accepted baseline. Geography found zero new legacy dependencies, **22/22** coordinate tests passed, locality/ecology exited 0, and V8/worker retained their **43/50** pins and accepted fingerprints.
- All **863 entries** across ten retained manifests rehashed. This fresh **46-entry** manifest is `.codex-local/typecheck-t0b1-master-publication-evidence-2026-12-09/PUBLICATION-SHA256.txt`, SHA-256 `d5a7bedc43ad5ab94621ddd0667695a7d3d8825e144acfe49febf3909ef0dee1`. The data index records exact commands and hashes. Local raw evidence includes stdout, stderr, exit files, the compiler inventory and validated closeout. [Structured evidence](evidence/typecheck-t0b1-master-publication-validation-2026-12-09.json).

The scoped tests exited, both task-owned dependency junctions were removed and process inspection returned zero matches. The reused checkout was restored to accepted U3 at `2b4e95019d353959a8b66b0c3e1b3ff4f08d161f` with its existing ignored `apps/rpg-ui/dist/` and no tracked or untracked changes. The primary checkout remains tracked-clean with 50 grouped untracked items.

## Read-only publication and hosting preflight

The Git credential owner `vagabond1215` has effective admin/push permission. Master is unprotected, with zero applicable rules or rulesets. GitHub reports Pages disabled and zero deployments, environments and repository webhooks. The authenticated ordinary master dry-run exited 0. Eleven workflow records are registered and nine definitions are present. Applying their branch/path filters to this range yields only `Coordinate-first geography guard`. The starting SHA has one check suite from GitHub Actions.

| Site | Saved version | Saved source | Publish record |
| --- | ---: | --- | --- |
| Lineage: Reforged | 16 | `5ce989ff0a7f4e49be7d95b017854e65513686d9` | `appgdep_6adf4bca03948191a73097051ad9bf9b`, succeeded |
| Lineage: Reforged Native V3 Staging | 6 | `7c883179c744b61ab5d411cd71059e133e127eae` | `appgdep_6af007b5d8188191bd42323d10c16b1e`, succeeded |

Both owner-visible active Sites returned zero automations, matching saved-version and live publication identities. Their saved source commits are separate from the Lineage GitHub repository. The documented main companion checkout points to the managed `git.chatgpt-team.site` repository for the exact Site project and is at the same saved source SHA. The related GitHub wrapper's live `main` remains `8a7252d9c513256b29575e7cf01d76f8395ad835`. The ordinary GitHub ref update targets neither source. The provider metadata does not expose source binding, the managed remote requires provider credentials for a Git read, and the GitHub account-wide installation list requires separate access. Those limits do not establish independent Cloudflare account settings. The named live Sites, their own automation state, exact saved sources, separate companion and wrapper, and Lineage repository triggers are the verified publication boundary. Recheck both provider records and the wrapper after each authorized master push.

FP-001/002 preserve the actual test caller and inherited nonzero results. FP-007/008 verify exact complete documentation and executable ranges. FP-009 distinguishes tested, isolated and master SHA roles. FP-010 preserves all held findings. FP-017 and FP-022 limit the evidence to scoped test infrastructure. The isolated receipt is the publication gate. Final acceptance depends on GitHub master and applicable workflow readback and unchanged hosting.
