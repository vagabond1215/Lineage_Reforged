# W1-B3 source candidate — Connector-prepared implementation evidence

2026-12-04 Eastern. **B3_SOURCE_CANDIDATE_PREPARED / LOCAL_IMPLEMENTATION_AND_VALIDATION_PENDING**. User requested continuation and implementation again following [the prior authorized handoff](../starfall-w1b3-scene-first-implementation-handoff-2026-12-04.md). Unversioned W1-B3; no development milestone or Game-version change. Game 0.1.1-prealpha, INTEGRATED_LOOP, DEV-0.7.5 / DEV-0.7.5.1. Live master 4029cb2c5cf1f11e6d6a883ececc80a060fef915, isolated Codex B2 74d0ed78fa11d14b489c208f6e66e3c008d841db, design base ea0a0fccea98402c2c200a74ec7aac05124b883d. No new B3 ref/output found; no authenticated synchronized checkout or local game runtime in this session. Repository AGENTS requires production source changes and executable proof through authenticated checkout, so source replacements are prepared as evidence only, not installed.

## Actual code candidate

Two jointly required unified diffs:
- [Host patch](starfall-w1b3-host-candidate-2026-12-04.patch), final patch commit d1d1274576fc3b48eaa1ca3c94ca7c42b92aee6f, blob e905ff52cb638c9306ac97f8ccc257661fe911b6.
- [Contextual shell/panel patch](starfall-w1b3-contextual-ui-candidate-2026-12-04.patch), final patch commit d9662027ec6160a1da1a26751e41a3222a33d57c, blob 7f7ae2162a9885c98bd277b0a6f823b7a6b354da.

| Target path (relative to apps/rpg-ui/src) | Exact B2 source blob | Hunks | + / - |
| --- | --- | ---: | ---: |
| EpochApp.tsx | 3065a7127caa6b8f4357e0d34b3807211c1914a1 | 10 | 106 / 13 |
| game-shell/InGameShell.tsx | 6ac589a219ebb1340c6b8d2c8ba5aa4d1b87862b | 4 | 8 / 2 |
| game-shell/NativeCharacterReviewShell.tsx | f8d8bb92c455ffa4050850f0c18b872bfe69aba1 | 6 | 8 / 4 |
| game-shell/NativeSelectedCandidatePanel.tsx | 3358c1c4b71ab589885d31767eeae801b3ffbac1 | 4 | 86 / 2 |

Host retains committed native snapshot plus eight receipt binding fields and five head fields from authenticated ready read. Presentation resolves existing native availability with actual source; view contains phase/status, committed wallet/tick, optional projected wallet/tick and pending verb, not binding or occurrence identity. Host accepts intent only, constructs one publication ID and canonical exact request using occurrence from existing resolver, then existing World preview/Save. Existing guard and owner fence remain. W1 pending display uses separate committed snapshot only in World review shell; actual InGameShell snapshot/control pair remains coherent. No new mutations outside World; ordinary candidate branch rejects W1 intent. Safe exit before Save differs from uncertain acknowledgement; retain exact request until account readback and roster projection succeed, then refresh source. Reopen verifies accepted current head rather than claiming rollback. Use existing original slot, no new persistence or owner changes.

Panel displays actual contextual role entry only when resolved offered/accepted; selecting opens terms, no automatic offer popup; close/decline nonmutating. Accept, Complete assigned work and report, Withdraw send only verbs. Pending disables mutation; decline hidden during pending; known paid/suspended/withdrawn/blocked status remains informational. Different unpublished Soundings action does not expose old contact in a projected new scene. Pending and committed wallet separate; terminal paid shows actual committed wallet. Journal status links to surroundings, not direct work command. Existing Soundings controls/travel/candidate/Classic stay; no broad scene redesign. Known route heading and notice text are intentionally changed; inspect any selector impact.

## Checks actually performed

Exact live GitHub read of four full B2 source files and actual owner contract; initial nonunique anchor in EpochApp generation stopped without writing; narrowed to unique action handler. Constructed two source replacements with exact single-match anchors; generated unified diffs and independently reconstructed final source lines from hosted previous patch hunks, then regenerated revised diffs and replayed all final 24 hunks against B2 originals in memory (old ranges/content and line counts checked; final reconstruction exact to intended replacement line sequences). Read back both final hosted patch texts exactly. Search for NativeCandidateAction through default-branch index returned only these four paths (not exhaustive isolated worktree callsite proof). Prior eight manifests direct membership inspected, transitive closure/genesis worker still local gate. No actual git apply against repository, TS compile, browser, owner, persistence or local test run; no test pass counts claimed. Source text line-ending/final-newline compatibility must be checked locally. Candidate does not implement safe in-place discard, new owner, combat, crafting or generic scene projection. It is a starting patch requiring independent review: verify scope/opening/ready read, exact phase and stale-head/refusal handling, retained request across lost ack and failed post-Save readback, React ref/render coherence and all projected/committed UI surfaces, focus/navigation and existing test selectors. If needed revise before apply. Do not treat compile compatibility or runtime correctness as established.

## Local execution (next bounded gate)

After reconciling candidate docs with exact isolated B2 lineage, review both patch files in full, verify live four base blobs and inspect all required source/worker pins. From synchronized repository root, only if applicable:
```sh
git apply --check docs/dev/evidence/starfall-w1b3-host-candidate-2026-12-04.patch docs/dev/evidence/starfall-w1b3-contextual-ui-candidate-2026-12-04.patch
git apply docs/dev/evidence/starfall-w1b3-host-candidate-2026-12-04.patch docs/dev/evidence/starfall-w1b3-contextual-ui-candidate-2026-12-04.patch
git diff --check
```
Do not blindly apply if different head or conflicting changes. No force, no whitespace-ignore or three-way bypass just to make candidate apply. Independently implement corrections as needed; candidate is evidence, not authorized source merely by existence. Add real focused regression and ordinary authenticated New UI matrix from handoff; actual owner receipt, Save retry/refusal, reload, both Soundings orders, exact wallet/time, scope and original slot, keyboard and viewport; verify V8/source pins and baseline 118 inherited diagnostics. Record applicable FP and cleanup. Publish exact source and executable receipt on isolated Codex branch, then stop at B3 checkpoint for B4 independent acceptance. No master/production change, V9, W2/W3, deployment or game-version advancement.

The current prompt now points to this source candidate. No other prototype pass produced: V5 remains the existing review reference, not production code.
