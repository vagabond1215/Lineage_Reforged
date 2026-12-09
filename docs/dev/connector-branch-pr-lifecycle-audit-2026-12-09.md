# Connector branch and PR lifecycle audit — bounded first retirement batch

2026-12-09 Eastern. **REMOTE_INVENTORY_COMPLETE / FIRST_BATCH_LOCAL_CUSTODY_REVIEW_HELD**. Unversioned maintenance, DEV-0.7.9 / Game 0.1.1-prealpha / INTEGRATED_LOOP unchanged. Owner authorized Connector-safe continuation, not deletion, merger, PR closure or local cleanup. Accepted master b980d7c0ffe7da157580aa0eee1ed28f997e1c33. [Branch policy](branch-lifecycle-and-integration-policy.md), [November preflight](connector-post-mainline-cleanup-preflight-2026-11-28.md), [December 1 local receipt](codex-mainline-asset-and-worktree-cleanup-second-pass-receipt-2026-12-01.md), [consolidation preflight](hosted-world-consolidation-preflight-2026-12-09.md).

## Remote inventory

[Exact pre-publication inventory](evidence/connector-remote-ref-pr-inventory-2026-12-09.json): 173 unique hosted branches including master, pages 100/73/0; 79 unique open PRs, second page empty. All 79 drafts, 20 directly target master, 59 target 58 distinct non-master bases. 57 Codex, 21 Connector, 1 parallel head namespace. Every PR head matches exact listed branch SHA. PR #69 bases on codex/native-v3-pr68-hosted-evidence and #64 on codex/native-v3-integration-audit; those bases are not heads of an open PR, not evidence of abandonment. Inventory shows no branch protected flag true; repository policy protection is independent of provider flag. Preserve all existing geography/engine/Save stacked holds, no blanket closure/retarget. This is complete remote enumeration at snapshot, not a complete semantic audit of all 172 non-master branches. Compare individually before action.

## First 11 historical refs, exact master as base

| Ref | Exact head | Ahead | Behind | Branch-only changed paths | Disposition |
| --- | --- | ---: | ---: | ---: | --- |
| `codex/new-ui-mainline-final-2026-11-23` | `ae74fea0a17b1ec809ec5c12fc1a22fdeb090656` | 0 | 247 | 0 | HOLD_NAMED_CONSUMER: local custody/retirement review |
| `codex/selected-world-creator-ux-2026-11-23` | `3789c12b99af439ab401f282f8d0302f79f7f210` | 0 | 250 | 0 | HOLD_NAMED_CONSUMER: local custody/retirement review |
| `codex/selected-world-entry-creator-2026-11-23` | `acd4d61d6c8c14252d1d44330aa76a23a723e726` | 0 | 251 | 0 | HOLD_NAMED_CONSUMER: local custody/retirement review |
| `codex/selected-world-character-creator-2026-11-22` | `f415c5c4ab627b524b067189f289c70ee1fdb717` | 0 | 253 | 0 | HOLD_NAMED_CONSUMER: local custody/retirement review |
| `codex/functional-world-integration-preview-2026-11-22` | `bae33e656b8c1e472a3d9f7abb050d47829d48e6` | 0 | 255 | 0 | HOLD_NAMED_CONSUMER: local custody/retirement review |
| `codex/selective-ui-consolidation-2026-11-22` | `7d96447ecce76fce6b67a7928f0b9070941d4aee` | 0 | 257 | 0 | HOLD_NAMED_CONSUMER: local custody/retirement review |
| `codex/l1-branded-welcome-account-entry-2026-11-11` | `14aa6380a3a6bb4aae35e0712169c302758d97d5` | 0 | 511 | 0 | HOLD_NAMED_CONSUMER: local custody/retirement review |
| `codex/ui-shell-account-first-slice-2026-11-21` | `7624adc2f54b72204717ad18a2e4294454d9bfb1` | 20 | 259 | 30 | HOLD_NAMED_CONSUMER: unique-history equivalence review |
| `codex/a3b-world-creator-integration-2026-11-22` | `4c38da5905f253cc704176f3f91dd7e7f44a61e6` | 30 | 368 | 61 | HOLD_NAMED_CONSUMER: unique-history equivalence review |
| `codex/a3b-chromium-matrix-2026-11-22` | `f705857c491b8841e97101a7e3f1fbb225d343c0` | 32 | 368 | 62 | HOLD_NAMED_CONSUMER: unique-history equivalence review |
| `connector/a3b-independent-connector-source-audit-2026-11-22` | `77afc6b51e1057b1dc3b389fbf19f10417a7c925` | 32 | 368 | 62 | HOLD_NAMED_CONSUMER: unique-history equivalence review |

All eleven refs have no open PR head/base consumers; no remote head drift from November candidate SHAs. Seven merge bases equal their branch head, zero ahead/zero changed paths: ancestry proven, possible MERGED_RETIRE after custody closure and authorization. Four have unique range (not additive commit totals). A3a merge base 20abe83c2aa97ba4699711a9815d9b95e0d3df44; other three aae4d65cdc65482032d62acef74316ed59c1eacf. Do not wholesale merge or discard. Need exact unique-path/source/test/evidence and semantic-equivalence mapping separately; no claim complete.

PR #104 closed merged, reviewed head ae74fea0a17b1ec809ec5c12fc1a22fdeb090656, merge 183dea35f5b9d932693cbac24b84640ef3b7735b. PR #102 closed unmerged, head e74f9e1414d02cde60ba03aa088afc166f2634b1, 21 ahead/368 behind/47 paths. PR #103 closed unmerged, head d6fb21d3452f56ecf962f2c7d11eae95394927ca, 19 ahead/297 behind/1 path. Preserve unique v8 owner QA and visual evidence under prior dispositions; do not infer merged from closed or PR test-merge SHA.

## Active/recent lane exclusion

| Ref | Exact head | Ahead/behind | Disposition |
| --- | --- | --- | --- |
| `codex/typecheck-d0-d2-2026-12-08` | `b980d7c0ffe7da157580aa0eee1ed28f997e1c33` | 0/0 | HOLD_NAMED_CONSUMER: D2/T0 comparison and lifecycle review |
| `gpt/typecheck-d2-master-publication-2026-12-09` | `aa1b0e9c5423609a817d4344a4c0f6ce168e44f7` | 0/2 | HOLD_NAMED_CONSUMER: D2/T0 comparison and lifecycle review |
| `gpt/typecheck-d2-integration-readiness-2026-12-09` | `1c2755f0027d7e810c21f73df51f8eca8a6126ab` | 0/9 | HOLD_NAMED_CONSUMER: D2/T0 comparison and lifecycle review |
| `gpt/typecheck-t0a-preparation-2026-12-09` | `6fac3557e65507aa0079811c6fc91f91e7116d9c` | 1/0 | HOLD_NAMED_CONSUMER: T0a independent review and provenance |
| `codex/typecheck-t0a-baseline-2026-12-09` | `f290def9ec42e96a06003fa644b7ad0c7b33f8eb` | 2/0 | HOLD_NAMED_CONSUMER: T0a independent review and provenance |
| `gpt/hosted-consolidation-preflight-2026-12-09` | `5d655ee7dc2f9cf2bef1128ce1fc0c94ad0ed75e` | 2/0 | CANDIDATE_INTEGRATION: H0/H1/H2 and this cleanup evidence |

T0a new receipt published at f290def9ec42e96a06003fa644b7ad0c7b33f8eb, one docs-only commit above exact GPT preparation, two commits above master, eight docs paths; reports T0A_BASELINE_INVESTIGATED. Its next consumer is independent Connector review, not retirement. Local report: 55 worktrees, reused existing clean U3 checkout, 50 grouped primary untracked items retained. Do not treat this remote audit as independent executable acceptance. D2 and U3 technical evidence retain named consumers. Do not merge this parallel prep branch into T0a as part of cleanup.

## First controlled local review (proposed, S; no deletion authorized here)

Use authenticated local Codex execution surface at C:/Codex/EoL after current T0a review/ownership reconciliation; no new persistent worktree. Fetch/prune, verify master and seven exact remote refs, refresh open PR head/base graph and policy-protection/consumer register. For each candidate inspect all local refs, attached worktrees, tracked/untracked/ignored bytes, junctions, locks, dependency/build/hosting metadata, processes/listeners, actual evidence roots and reproducibility. December 1 receipt held six attached merged review trees on ignored QA/build/dependency material; previous detached baseline removal was separate. L1 local state unknown. Preserve unique logs/screens/archives and exact manifest custody, assess generated files and consumers before any proposal to remove. No primary cleanup, global git clean, force, reset, prune objects, wildcard deletion, or shared dependency deletion. Return per-ref candidate decision with actual bytes/counts, preserved evidence path/hash and owner, current local status, named remaining consumer/retire condition. Only if all conditions satisfied classify MERGED_RETIRE and propose separately authorized exact local/remote removal; otherwise retain. No action to four unique refs, PR102/103, open stacked PRs, D2/T0/U3 or Sites. No deletion/reclamation claim until actual operation and post-action readback. Next broader lifecycle slice should address one complete stacked PR family after semantic owner review, not all 79 drafts.

## Custody and limits

Additive docs-only on existing gpt/hosted-consolidation-preflight-2026-12-09 (pre-audit head 5d655ee7dc2f9cf2bef1128ce1fc0c94ad0ed75e), retain for H0/H1/H2 and first local lifecycle review. Shared branch register/current prompt/output/handoff not edited while T0a independent review pending; reconcile this focused receipt into register at next coordination-owned checkpoint. Master unchanged at inspected baseline. No GitHub branch deletion, PR mutation, source edit, Site operation, local inspection or execution. Full remote inventory preserved separately, exact ref data refreshed before write; snapshot not permanent. No milestone/version change.
