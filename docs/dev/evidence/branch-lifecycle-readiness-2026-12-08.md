# Branch lifecycle and consolidated Connector handoff — bounded hosted review

2026-12-08 Eastern. **HOSTED_BRANCH_INVENTORY_RECONCILED / U3_D_SOLE_NEXT_EXECUTABLE_REVIEW / RETIREMENT_AND_PUBLICATION_HELD**. Unversioned Connector evidence. Master DEV-0.7.8, Game 0.1.1-prealpha, INTEGRATED_LOOP unchanged. Repository exclusively vagabond1215/Lineage_Reforged. Governing [branch policy](../branch-lifecycle-and-integration-policy.md), [segmentation policy](../codex-connector-segmentation-and-independent-review-policy.md), [U3-D work order](../u3-master-integration-review-work-order-2026-12-08.md). No merge, PR creation/closure/retarget, deletion, force update, local cleanup, code/test change, release or priority activation. This is the last of eight bounded Connector preparation workstreams, not an independent acceptance receipt.

## 1. Hosted inventory and limits

At start: 163 hosted branch names (paged 100 + 63 + empty terminal page, including master), 79 open PRs, all draft (#6–#73, #76–#80, #82–#87), consistent with historical open PR count. Targeted head searches for active Codex U3 and U3-D prep returned no open PR. Local prior receipt counts 55 worktrees / 246 refs are historical, not refreshed here, and cannot be compared directly with hosted branch count. No local dirty state, tracking refs, stash, branch protections, active processes or evidence custody observed here. Inventory all names/PR titles/state; detailed ancestry/changed-path checks scoped to 36 near-term refs (some compare calls against U3-D rather than master). Full individual classification of 163 refs/79 PRs not attempted; existing registered holds and protections remain in effect. Do not infer absence of dependent work from empty PR searches.

## 2. Exact U3 lineage and integration contract

Master 0dbf9e6644dd9f2c70703a6a5801a301cc776657. R1 isolated tip b833fc2cf1aad5ba71a90459396afc86541c987f, 37 ahead/0 behind master, **30 changed paths = 2 production + 10 tests + 18 docs**. Earlier U3-D work order/handoff reported 29 / 17 docs; live compare confirms the corrected scope (see sibling V8 audit erratum). No executable scope change. U3-D preparation 51b801802ab7d588e238e51da62ed51138c8975a, five additional docs only, 42 ahead/0 behind master. All historical refs below are exact ancestors of U3-D, no unique commit relative to it.

| Ref | Exact head | U3-D commits after ref | Review disposition |
| --- | --- | ---: | --- |
| gpt/u3b1-contextual-interaction-readiness-2026-12-07 | 166338f38492a880cecd3cbbf63c312318fc7378 | 37 | HOLD_NAMED_CONSUMER: provenance through U3 publication and cleanup |
| gpt/u3-parallel-connector-preflight-2026-12-07 | d49066c6e792be69ed62357a93fdbe83cd75750d | 32 | HOLD_NAMED_CONSUMER: same, downstream evidence preserved |
| gpt/u3b2-journal-readiness-2026-12-07 | 133007be51607167c76cb7610f803860b6c3c978 | 23 | HOLD_NAMED_CONSUMER: same |
| gpt/u3c-independent-acceptance-readiness-2026-12-07 | 612abaa83107c54b75ebef016e1f39471c60c017 | 15 | HOLD_NAMED_CONSUMER: same, independent red receipt preserved |
| gpt/u3c-r1-journal-occurrence-repair-2026-12-07 | c73bdadf0a77dac34263f3364594add3c0c51406 | 8 | HOLD_NAMED_CONSUMER: same, R1 provenance |
| codex/u3b1-contextual-interactions-2026-12-07 | b833fc2cf1aad5ba71a90459396afc86541c987f | 5 | HOLD_NAMED_CONSUMER: actual local U3-D review; sole isolated lineage |
| gpt/u3d-integration-readiness-2026-12-08 | 51b801802ab7d588e238e51da62ed51138c8975a | 0 | CANDIDATE_INTEGRATION: docs-only normal ff onto isolated Codex branch, owner execution required |

Five exact U3-D-only paths: docs/dev/branch-disposition-register.md, current-codex-output.md, current-codex-prompt.md, current-gpt-handoff.md, u3-master-integration-review-work-order-2026-12-08.md. Do not reconcile earlier refs again. Do not merge sibling audits into active U3 just to make them reachable. At local U3-D orientation, reconcile 30-path count in current controlling docs with exact compare; preserve earlier raw evidence. Execute exact work order (141 focused tests, independent original/component/R1 browser tests, nine serial regression cases, pin/worker/geography/no-new-hex, full build same inherited 118 diagnostics, local process/evidence custody and hygiene). Stop at U3_D_INTEGRATION_REVIEW_PASS / MASTER_PUBLICATION_HELD or precise blocker. U3-E requires separate owner authorization, exact post-D review; milestone and Game-version decision separate. Never treat preflight docs as local proof.

## 3. Independent held downstream packets — consumption map

All five sibling tips are exactly 2 ahead/0 behind U3-D and contain one unique evidence doc and additive branch register only. Their master-relative ancestry includes unaccepted U3 runtime: do NOT cherry-pick or merge entire sibling ranges into master, or ff Codex into a sibling. Use explicit read-only references until consumer authorized; at actual consumer reconcile/re-author only relevant unique evidence file from reviewed exact commit and append semantic current register entry. Preserve all historical bytes and source pointers. No stale sibling coordination overwrites.

| Branch gpt/…-2026-12-08 | Exact head | Evidence path under docs/dev/evidence/ | Named consumer / retirement gate |
| --- | --- | --- | --- |
| typecheck-debt-decomposition | 768e78763747675c91e0c49d052f6536874c9226 | typecheck-debt-decomposition-2026-12-08.md | Post-U3 D0 exact diagnostic locations, D2 optional-prop proposal, further bounded priority. Preserve until actual local debt consumers and equivalent evidence accepted. |
| starfall-w2-w3-readiness | b3694daeb0d3f8dd8565f6b67edea0b7f383c578 | starfall-w2-w3-admission-readiness-2026-12-08.md | Explicit W2 exact context/terms/owner admission; W3 separate endpoint/custody admission. Preserve until both decisions consume relevant evidence. |
| encounter-progression-readiness | d1bc0b228bcb86c00b58543d0ad1bfe357005562 | encounter-progression-readiness-2026-12-08.md | Explicit disclosure reactivation/ordinary encounter context and replay/recovery admission, coordinate-first. No forced new combat. |
| v8-worker-succession-readiness | b4ec49c9f9553db68c2ec73a33783133ae9d2f8f | v8-worker-source-succession-readiness-2026-12-08.md | Actual first authorized source successor or changed pinned/transitive owner; V1–V8 fingerprints, 43+50+20 checks, U3-D count erratum available immediately. |
| achievement-semantic-readiness | e7e18f15f72eaded05b91b377af665cb0a4b881f | achievement-semantic-readiness-2026-12-08.md | D1c local projection proof/repair decision; actual Classic consumer, W1 exclusion; separate reward-label review. |

All HOLD_NAMED_CONSUMER; not priority assignments or executable work orders. No automatically required reading of all five by U3-D. Actual owner activation should consume only relevant exact-head delta; keep resource budget and no-ping-pong rules. This audit is another held sibling with named future consumer retirement review; it is not required in active executable ancestry.

## 4. Already reachable U1/U2/design refs

Exact hosted compare each ref -> current master: all 13 zero unique commits and base is merge base. Keep current registered class: U1 group conditional MERGED_RETIRE pending separately authorized local retirement; U2 and wider design HOLD_NAMED_CONSUMER until actual provenance and outstanding consumers resolved. No retirement operation or approval in this pass.

| Ref | Exact head | Master commits ahead |
| --- | --- | ---: |
| codex/u1b-current-situation-2026-12-05 | 356e6833ed9f97a63d9db52d7536939482d6fd07 | 29 |
| gpt/u1-master-integration-review-2026-12-05 | b9587377759e99fcdddcf0e930ffa14f9a2737c6 | 30 |
| gpt/u1-scene-first-readiness-2026-12-05 | d21f8f01e151efbc2c5ca65f2a0c37e4b9b6cb02 | 38 |
| gpt/u1c-contextual-soundings-readiness-2026-12-05 | d8701bad747945722c2e8a4c70c9a59ed1270070 | 35 |
| gpt/u1d-independent-acceptance-2026-12-05 | 6a39492ab7f5802f787c74f8bb05da6f3b85736d | 32 |
| codex/u2b-character-inventory-2026-12-06 | abb96d709c911ac0ae1e56ba493cf08cbe7ff1a9 | 7 |
| gpt/u2-character-inventory-readiness-2026-12-06 | d493175242909ba0075ed4727ddbfba3e043c67c | 28 |
| gpt/u2-master-integration-readiness-2026-12-06 | a3b1a8a54364e07f306f9dae782cd4291582c34a | 15 |
| gpt/u2-master-publication-2026-12-07 | a46a6e6149904ac7e3cf0ff55aa8e91738a04aa8 | 9 |
| gpt/u2-milestone-u3-readiness-2026-12-07 | 91d498492738804acf5bc993f4297fb3b96c5622 | 1 |
| gpt/u2c-independent-acceptance-2026-12-06 | 57c3930626e21ea7ae91471499ccd902f6a61b33 | 25 |
| gpt/u2c-label-repair-readiness-2026-12-06 | 3c14875228e7f447b2a5d3cab1269139b43ed9cc | 22 |
| gpt/gameplay-ui-evolution-plan-2026-12-04 | df76478e34fd5a3319dba7918af89070ecf971bd | 55 |

Wider design may still be consumed after U3 and is not automatically retired. U2 accepted runtime and publication receipts preserved; no duplicate merge. L1 historical codex/l1-branded-welcome-account-entry-2026-11-11 tip 14aa6380a3a6bb4aae35e0712169c302758d97d5 is master ancestor, 431 behind/0 unique; retain prior register triggers, do not restore obsolete prompt.

## 5. Starfall W1 exact provenance and equivalent integration exception

| Ref | Exact head | Master ahead | Unique |
| --- | --- | ---: | ---: |
| codex/starfall-w1-b1-native-contract-2026-12-04 | bed1b204bd46f868f7d5647e2fb3514e12ad8ca0 | 39 | 0 |
| gpt/starfall-economic-capacity-audit-2026-12-03 | 21b9b617612430276250a8b41bb1c8ee9d561c23 | 122 | 0 |
| gpt/starfall-post-audit-work-readiness-2026-12-03 | b793c1e80efc1e18e3b911354a88ec937035824f | 120 | 1 |
| gpt/starfall-w1-admission-preflight-2026-12-04 | a2621b3c80a985af24f1854b42cb6b77041cb06c | 113 | 0 |
| gpt/starfall-w1-master-integration-review-2026-12-05 | d859823fb04f9a91f80ba0d58019baac370f005a | 42 | 0 |
| gpt/starfall-w1b2-owner-replay-preparation-2026-12-04 | 57f9ec1728508f463488904ed299af25f15006e0 | 99 | 0 |
| gpt/starfall-w1b4-independent-acceptance-preparation-2026-12-05 | b4c705c0ef085fc6aa8c6b9b1fa8c51b41499427 | 48 | 0 |
| gpt/starfall-w1b-execution-hardening-2026-12-04 | 5d62a76bc12527f1670a120d9668204bc0fe2686 | 106 | 0 |

Exception merge base ae171a2f15247391f1f0dafb3cccafb65f6a8bfe; sole unique path docs/dev/evidence/starfall-post-audit-work-readiness-2026-12-03.md. Independently fetched branch/master exact same blob 3a2b4d8ee289a72db8c3bbefb03a741737f6494f and full text equality. Register records integration via 56333bb75a7328fe1d75719ac90a3acfff448363. This is equivalent-preservation evidence, not lost work or instruction to merge stale branch. Retain registered HOLD_NAMED_CONSUMER pending W1/W2 evidence consumption and separate approved retirement checks. W1 owner, no-extra-reward invariant and receipt source history remain preserved. Seven other W1 refs ancestry confirmed; do not infer all consumers completed.

## 6. Historical PR stack and protected holds

Fresh #49/#50 metadata and changed-file lists: both open draft, mergeable against their OWN bases, no returned inline review threads. Not permission to merge with master. #49 codex/native-v3-selected-render a625cea2ac0ff5bfbba111cea724e6ae31aee56f, base codex/native-v3-selected-caller-gate 108224908073662eff97a782454d1315ec8d8377, 2 commits/8 paths; #50 codex/native-v3-character-panel 5fc741aa958528fe93c4b2032ce4d47e6a65d5b6, base #49 head, 4 commits/13 paths. Shared master merge base a596112acf3945f2bf7c625e943f2511d12aa710; master 571 ahead, #49 51 unique, #50 55 unique including stack. #49 includes nativeSelectedCharacter.ts, uiViewModel.ts, native-selected-character-reader.test.mjs, design and coordination. #50 includes EpochApp, NativeCharacterPanel, InGameShell, NativeCharacterReviewShell, QA entrypoints/tests, design/coordination. Both overlap later native/UI owners, so neither ancestry nor mergeable flag proves equivalent preservation. Keep HOLD_NAMED_CONSUMER for explicit historical stack reconciliation: compare each unique semantic change with accepted current owner, preserve any unique tests/evidence, inspect all dependent PR heads and bases, review comments and current selected evidence; no wholesale merge, retarget or closure. Current U2 acceptance does not itself resolve historical PRs.

Broader queue by existing named lane, not new dispositions: #6–#16 legacy nutrition/Character/header/shell; #17–#26 gear/Echo/Dev/Area design; #27–#44 native gear/survey/lifecycle; #45–#46 design; #47–#73 native selected/admission/food/passenger/terminal; #76–#80 and #82–#87 map/geography. These 79 drafts were enumerated, not all diffs or review discussions inspected. Preserve existing review triggers; no generic “obsolete” label from age. No work on protected refs prep/integrated-gameplay-0-7-readiness-audit or parallel/prompt-packaging-integrity-audit; prior PROTECTED_REFERENCE remains. Admin/creator/planning and other refs keep their recorded consumers. Inspect actual protected state locally before any retirement.

## 7. Proposed later retirement sequencing (held; no operations here)

1. After U3-D, verify exact remote isolated receipt and unchanged master, separate publication decision. Do not combine cleanup with acceptance or source fixes. U3-E publication and milestone only on separate authorization.
2. First hygiene lane: U1 ancestry group already conditional MERGED_RETIRE. Recheck remote exact heads, accepted destination, linked PRs/base dependencies and named consumers; local worktree list porcelain, status including ignored/untracked evidence, stash, actual protected refs and active processes. Preserve required exact evidence/receipts in master or approved durable destination. No wildcard deletions or force removal. Report safe candidates versus blockers before owner approval.
3. Second lane: U2 and W1 provenance, L1 historical reference only if its review trigger resolves. W1 unique-commit equivalent evidence above must be retained in disposition and verified again. U2 wider design and downstream W1 consumers may still need named refs; don't classify as abandoned solely because ancestral.
4. Third lane: U3 earlier preparations, active runtime and D prep only after verified accepted master ancestry/equivalence and completed D/E/milestone decisions. Preserve failed C and R1 raw evidence under local manifest and exact commit IDs; local worktree checks. If any sibling still uses base or references, confirm no actual branch consumer before retirement; Git object ancestry alone not permission to delete.
5. Downstream siblings individually after each named consumer accepts evidence, re-author exact unique doc and semantic register into selected destination. Do not delete shared evidence while W3, source succession, D1c or encounter holds remain. This lifecycle packet likewise retain through later authorized hygiene review.
6. Historical native PR stack and remaining large draft families: separate bounded review by actual dependency graph, no broad merge/delete sweep. Require per-ref exact disposition, unique path/commit and semantic equivalence, PR relationships/reviews, local custody, explicit approval. Then narrowly close/update associated PR if approved, remove only verified exact branch/worktree, fetch/prune and read back. Stop on dirty or missing evidence, protected ref, unreviewed dependent PR or moved head.

## 8. Consolidated completion and next executable gate

Eight Connector preparation workstreams complete at scoped evidence level: U3 R1 source review, U3-D readiness, debt decomposition, W2/W3, encounter, V8/worker, D1c, this branch audit. No production changes in the later five held evidence packets or this audit. Do not spend a further Codex pass repeating broad Connector discovery. Fresh authenticated local context required for actual tests, browser, exact process/worktree state and independent integration verdict. Existing U3-D work order remains sole next executable route, not a user grant of execution in this evidence branch. Recommend high-reasoning repository-capable Codex execution, exact available mode/model to be confirmed at execution time, one coherent slice, existing safe U3 worktree, no local access assumed here. No prompt installed or changed by this packet. All post-U3 priority decisions remain held. Current U3-D count erratum noted above; do not correct active docs on sibling and do not merge this entire branch as solution.

Branch gpt/branch-lifecycle-readiness-2026-12-08 from 51b801802ab7d588e238e51da62ed51138c8975a: HOLD_NAMED_CONSUMER for separate authorized post-U3 lifecycle/retirement review and consolidated evidence indexing. Retain until accepted destination/equivalent preservation and all relevant consumer/worktree checks. All unrelated refs untouched. No local tests, build or browser run; hosted read-only evidence and bounded docs only.
