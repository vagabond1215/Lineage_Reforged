# Codex work order: World-bound founder publication

**Date:** 2026-12-02. **Status:** OWNER SCOPE APPROVED / READY FOR LOCAL IMPLEMENTATION. **Scope:** P0–P2 of the [approved World-bound Character proposal](../design/world-bound-character-and-first-playable-publication-proposal-2026-12-02.md). **Repository:** `vagabond1215/Lineage_Reforged` only. **Implementation base:** refreshed canonical `master`, with source-inspection baseline `ba28ff4cb2d63b3e83ab00931facaea1abd5d9d2` and owner-decision commit `57b91711fe6e6372b8645a97b9255b5e32e6636b`. Game `0.1.1-prealpha`, posture `INTEGRATED_LOOP`; current accepted engineering band DEV-0.7.x. Apply repository milestone classification before assigning an implementation label; this documentation handoff itself is unversioned. No automatic Game-version change.

## 1. Accepted decisions and authority

The owner accepted these three explicit choices on December 2:

- **Geography:** one engine-supported Starfall starting locality. Retain broader atlas visibility without pretending other start sites work.
- **Character count:** one active playable founder/POV per Individual World for this slice, with a model extensible to later legitimate heirs and historical/terminal records.
- **World Entry:** one valid ordinary opening; its initial reversible pre-publication editorial choice need not alter gameplay mechanics. No rewards, death, time advancement or irreversible grant from a draft choice.

Proceed with all three; do not reopen them as approval questions. Preserve one-World/account pilot, Chronicle/Individual, Mortal, Normal Stakes, Hardcore Off; unsupported modes remain unavailable. Prior owner clarification permits disposable experimental account/Save data and clean test profiles instead of costly historical migration. This does not authorize silent removal of real browser profiles, source pins, or unrelated data.

This is the next implementation slice, not another proposal or broad repository cleanup. Execute P0, then P1 and P2 consecutively when their concrete invariants and tests permit. Checkpoint after each package. Do not stop merely for routine approval of the agreed scope. If a genuine source conflict or material new product decision prevents implementation, document the exact blocker and finish independent work that remains valid.

## 2. P0: Contract reconciliation and baseline

Begin in the authenticated Lineage checkout at `C:\Codex\EoL`. Verify repository root, remote, clean intended tracked state, upstream, current head, open PR/worktree overlap and exact delta from the inspected source. Preserve all unrelated local changes and historical branches. Use the repository-first protocol and the Connector proposal as focused orientation evidence, not a substitute for fresh local checks.

Read the full `AGENTS.md`, current prompt/handoff/output, applicable planning reconciliation, historical/deferred-route and branch registers, failure-pattern and resource-budget policies, the approved proposal, mainline cutover and selected-World receipt. Do not resurrect superseded PR #104 integration holds or reopen #102/#103 as implementation bases. Use canonical master ancestry.

Inspect exact current callers and owner/test files, including:

- `apps/rpg-ui/src/EpochApp.tsx`, `game-shell/state.ts`, `game-shell/worldPresentationState.ts`, `game-shell/components/SelectedWorldCreator.tsx`, `game-shell/components/WorldCharactersScreen.tsx`, existing validated Character form/catalog and creator.
- `game-shell/world-source/pilot.ts`, `firstWorldCreationContract.ts`, `firstWorldDurableRegistry.ts`, World source client/build/manifest verification.
- `game-shell/cleanEpochAccountStore.ts`, `cleanEpochFirstCampaignAdapter.ts`, `campaignIndexedDbStore.ts`, `newCampaignAttemptCoordinator.ts`, `nativeNewGameSnapshot.ts`, `saveManager.ts`, `nativeSelectedSession.ts`, native campaign rules and selected gameplay. Paths in this list after the first fully qualified path are relative to `apps/rpg-ui/src/` or its `game-shell/` directory as applicable.
- Current archive/reset/delete/lifecycle validators, account credential fencing, Save artifact/control/slot-generation identities and recovery consumers.

Resolve the precise supported Starfall settlement/local-area and actual native creator field mapping. Do not assume a story option, portrait palette or projected stat is a supported gameplay input. If no candidate start passes actual source validation, treat that as a concrete owner/content gap rather than inventing a settlement or selecting another continent without justification.

Record the technical contract in a short dated file before P1: chosen schema/format version, exact store keys/indexes and transaction participants, World genesis vs live head distinction, stable identity and binding representation, initial clock policy, publication/recovery completion semantics, valid native form mapping and supported spawn IDs. Version numbers and illustrative API names in the proposal are not mandatory existing contracts.

Capture current baseline diagnostics, existing applicable focused tests, Node-config typecheck and direct Vite build. The previously documented combined UI build has 118 inherited diagnostics and five inherited engine sweep failures; refresh instead of assuming counts. Do not gate this work on unrelated legacy fixes or report the broad build green if it is not.

**P0 exit:** exact implementation contract, legal native founder inputs, baseline receipt and no unresolved critical ownership assumption.

## 3. P1: Durable playable World authority

Preserve the compact v2 genesis/creation receipt and all historical source manifests. The current genesis validator requires revision zero, CREATED_EMPTY and empty association arrays. Do not weaken it to admit live state. Implement a separately versioned playable World head, Character/campaign association, Save binding and stable publication intent/receipt under the existing clean-epoch account owner. An additive IndexedDB successor is recommended; determine actual version and index layout from the current schema. Do not add a separate competing database.

Enforce these invariants in owner readers and writers:

- One account lifecycle generation and verified immutable World genesis identify the World.
- One active founder/POV per Individual World; one Character association cannot belong to multiple Worlds; campaign and Save slot addresses are not Character IDs.
- The live head and initial publication bind the exact Character, campaign, continuity, artifact, publication, slot generation and revision identities. The genesis remains immutable.
- Initial World clock stays at genesis time until an actual accepted time-advancing action. The contract defines how later World and campaign heads will reconcile, without prematurely implementing P4.
- Owner-backed empty, pending, ready, corrupt, incompatible and stale states are distinct. Missing authority is never treated as an empty library.
- Account reset/deletion and supported archive/export/import include the new records coherently. If a legacy import is not supported, refuse it explicitly rather than discarding new records silently. No broad backwards-compatibility migration track.

Write focused contract and owner tests for empty World, invalid or missing genesis/receipt, wrong account/generation, duplicate associations, occupied slot, stale World/campaign revisions, corrupt graph, and concurrent competing writes. Update the active schema/owner checks and archive/lifecycle graph tests together.

**P1 exit:** versioned, owner-enforced and transactionally checkable World association machinery; empty Worlds still valid; focused owner negatives pass. No claim of UI or game entry.

## 4. P2: Atomic first founder publication

Reuse the validated native campaign builder and existing artifact/publication owner. Implement the server/owner-side or local authoritative equivalent of a stable prepared founder intent and a commit operation. Bind the intended World before native campaign creation, not after it.

- Validate account authorization and generation, source fingerprint, exact World head, one eligible active founder and starting location, actual supported creator fields, ordinary opening and permitted Save destination.
- Normalize input and retain one exact candidate/identity set under a stable entry intent. A retry of the same accepted request must return the same founder and receipt; different payload or changed scope must conflict.
- Recheck all authoritative preconditions in the committing IndexedDB transaction. Publish the first native artifact/control, binding, Character association, World live head and receipt as one coherent ownership change. Use existing consumer completion/recovery machinery if required, with durable pending status and idempotent completion before the Character becomes playable. No independently committed Save followed by a best-effort World attach.
- Confirm exact readback across the World head, Character association, campaign control, native snapshot, Save address and publication receipt before returning ready. Account/profile/Legacy grant consumers must not duplicate. Use actual legal starter grants and starting state. No time advancement from creating a Character.
- Where native-v3 cannot safely carry necessary identity, use an explicit versioned successor or owner-enforced sidecar compatible with actual reader/archive semantics; do not append unchecked fields or strip existing provenance.

Test first creation, readback, duplicate finalization, same-source retry after lost acknowledgement, interruption before/after the core transaction and consumer completion, abort/quota rollback, two tabs with different intents, stale account/world/head, logout/reset/account switch, invalid creator data and unsupported start, duplicate grants and cross-scope reads. Reopen from durable storage in a fresh process/context where the applicable harness permits. Use a disposable persistent browser profile and same origin for actual browser owner checks; explicitly distinguish direct owner/harness proof from selected New UI reachability.

**P2 exit:** one real World-bound founder, one admitted native campaign and first accepted Save head; authoritative readback and recovery proved. The P2 receipt must demonstrate exact accepted identity, not just existence of rows or a passing render test.

## 5. Completion, limits and next route

Do not implement the remainder of P3–P5 in this package. The user-facing Create Character button, real roster/Continue route, ordinary New UI default functional activation, later World-head advancement and full selected-browser gameplay Save/resume remain subsequent packages. Preserve truthful UI restrictions until those owners and callers are verified. Add or reuse the minimal isolated test harness required for P1/P2 without creating another product preview track.

Run relevant existing and newly added tests (discover exact scripts in package manifests), source-pin verification, Node-config typecheck, direct Vite build, broad UI diagnostic delta and git diff checks. Preserve the Classic path and historical source integrity. No unrelated engine fixes, geography/art revisions, stale worktree cleanup, deployment, publication-site changes or Game-version promotion.

Before a quota interruption or package boundary, write a durable checkpoint listing base SHA, contract choices, files changed, actual pass/fail/NOT_RUN checks, remaining blockers and exact next operation. Continue P0–P2 without unnecessary user intervention while within the approved scope.

Complete a dated implementation receipt, update the current prompt/output/handoff and applicable branch/decision records accurately under repository protocol, and commit/push scoped, validated changes. Do not merge over unique work or force-push. Report exact source and pushed SHA, branch disposition, before/after diagnostic counts, transaction and fault-injection proof, actual browser evidence, and what remains held.

Use one of these truthful final dispositions, qualified by actual evidence:
- `WORLD_FOUNDER_P0_P2_ACCEPTED_OWNER_PATH / P3_P5_PENDING` only if P0–P2 completion criteria and independent local checks are satisfied.
- `WORLD_FOUNDER_PARTIAL / <exact remaining package or blocker>` otherwise.

Once the founder owner is verified, the next implementation route is P3: wire the selected-World roster and creator to the verified owner, then P4 gameplay Save/resume and P5 integrated acceptance. Do not describe the full New UI as playable or award a new Game version from P2 alone.
