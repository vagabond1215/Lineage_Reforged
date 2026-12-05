# W1-B3 contextual Clear Quay caller

2026-12-05 Eastern. Unversioned implementation checkpoint. Game `0.1.1-prealpha`, playability `INTEGRATED_LOOP`. Development and Game-version impacts `none`. Accepted `DEV-0.7.5` and `DEV-0.7.5.1` remain the milestone baseline.

## Source reconciliation

- Live `master` and the B2 merge base were both `4029cb2c5cf1f11e6d6a883ececc80a060fef915`. The inspected local and remote isolated B2 head was `74d0ed78fa11d14b489c208f6e66e3c008d841db`. Its tracked worktree was clean and unrelated untracked work was present.
- The reviewed `gpt/gameplay-ui-evolution-plan-2026-12-04` head was `df76478e34fd5a3319dba7918af89070ecf971bd`. The 40-commit delta was additive across 15 documentation and evidence paths. The existing isolated Codex branch fast-forwarded to that exact head. Earlier route notes remain historical. Only the bounded Harbormaster interaction and Save guidance informed the runtime change.
- Both [candidate patches and all four preimage blobs](evidence/starfall-w1b3-source-candidate-receipt-2026-12-04.md) matched the recorded Git identities. Both patches passed a joint `git apply --check` and applied together. Git reported CRLF whitespace on three added lines in the checked-out evidence diff. The resulting source passed `git diff --check`. A separate read-only agent compared both patches with the authenticated entry and owner call chain before implementation was finalized.
- V8 re-verified its 43 pins as `sha256:413d9771fbbfbe92ef2cdb917200bd0e35c923700c1583e4ef96d44e1f7db135`. V1–V7 tests checked the known fingerprints and equality of the retained genesis worker. None of the four caller paths appears among the manifests or the worker's 50 verified byte paths. The direct Vite production build executed the transitive worker byte fence and emitted the genesis worker and content assets under the retained runtime fingerprint `sha256:63ba33dc9873ce49e2a2d98ba9744e9e0c45a2ac88ef244212968bb371752437`.

## Caller implementation

- `EpochApp.tsx` stores the authenticated read needed to resolve work eligibility and creates a single exact owner request per staged verb. It retains the request through verified same-slot Save and account/roster readback. A recoverable Save error offers exact retry. A stale or conflicting head requires reopening the Character. Exiting before Save discards only the preview. Exiting after uncertain acknowledgement directs the player to read the retained result.
- `InGameShell.tsx` and `NativeCharacterReviewShell.tsx` preserve the confirmed World presentation during W1 preview and keep the original Save entry reachable. `NativeSelectedCandidatePanel.tsx` opens the offer through the role interaction on demand. Accept, withdraw and complete remain owner commands. The panel distinguishes last confirmed and projected wallet/time, restores keyboard focus after Decline and journal navigation, scrolls constrained World and Quests panes and renders the exact retained payment after cold reopen. The assignment and all Soundings actions use the existing scope, clock and wallet authority.
- `apps/rpg-ui/tests/world-clear-quay-browser-qa.py` drives the ordinary account, World and Character entry through the real UI. The test reads IndexedDB and temporarily observes or interrupts the production call path inside disposable test profiles to verify rollback and exact retry.

Implementation commit `db6411fcbc4e7d43531e9db069daf98163e76a61` on `codex/starfall-w1-b1-native-contract-2026-12-04`.

## Executable validation

### Build and source pins

- Node-config typecheck and direct Vite production build passed. The root `npm run ui:build` stopped at TypeScript with exit 2. Its 118 diagnostics exactly reproduced the pre-edit B2 output (SHA-256 `3841584838ce595d98d4d45dff0a0563de54a4ad15dbe9eed5c197ffddc7eb53`). Both comparisons used the same command in the same checkout.
- The protected source and content owners, verifier, historical bytes, engine mirrors, `GAME_VERSION` and deployment configuration match B2. No-new-hex found zero new dependencies over 889 code files. Runtime `git diff --check` passed.

### Focused regressions

- **10/10** native Clear Quay, reward admission and Reef return cases passed from `apps/rpg-ui`. An initial repository-root invocation could not resolve the three suites' app-relative Vite inputs and was rerun from the app directory.
- **66/66** source succession, A2B source, campaign persistence, achievements and both Soundings turn-in suites passed from the repository root. The historical source suite is included in this total.

### Ordinary authenticated New UI and Classic

- The `work-first` and `soundings-first` orders ran on a registered New UI loopback Vite server using Playwright and installed Chrome. Classic was checked in its own profile and published an ordinary account-slot campaign without a World association. New UI checks used normal registration, World creation, founder creation and authenticated Continue. No candidate flag or injected eligibility was used.
- Work-first verified no automatic offer, Quests without an acceptance shortcut, exact terms, Tab/Enter/Space, visible focus, Decline with no graph changes, prepared acceptance with no writes, roster discard, zero-cost Save of withdrawal and reacceptance of the same occurrence. Five viewport checks covered 1280×850, 768×980, 375×667, 320×700 and 844×390. Completion preview showed the last confirmed wallet/hours and a separate projected nine copper and hour. A late transaction abort left all store rows unchanged. The next Save committed while post-commit reads failed. The third Save reused the identical scoped request and left the accepted graph byte-for-byte unchanged in readback. The earlier staged second tab received a stale refusal, could not Save again and read the paid result when reopened. Work-first ended at World revision 13 in `slot-1` with `21g/8s/9c` and retained its W1 receipt through the Soundings journey.
- Soundings-first accepted W1, suspended it on Soundings acceptance, reloaded and authenticated again at the Reef, and verified the same accepted occurrence and absent work controls at the Reef and onshore before Soundings turn-in. It paid Soundings first (`21g/8s/0c`), then resumed and completed the same W1 occurrence (`21g/8s/9c`) with the exact Soundings receipt preserved. It ended at revision 11 in the original `slot-1`.
- Both orders verified persisted payment source, original slot generation, unique journal record, unchanged W1 character achievements, exactly one tick / 3,600 World seconds and nine physical copper at completion. Fresh browser processes reopened the exact same final graph and rendered the retained payment. Readback artifact IDs were `artifact.71487915-4bf4-4146-a0ef-8032680b939f` (work-first) and `artifact.6935fa4a-27c7-4885-aed9-dbeb80e882bc` (Soundings-first).

### B2 owner browser regression

All three driver runs passed. Work-first rechecked rollback across artifacts, controls, slots, descendant recoveries, accounts and World head, plus cold restore and ten forged archive refusals. Soundings-first checked restart and restore after a lost acknowledgement, and the exact historical V7 reader accepted the P5-shaped archive and refused the tagged W1 graph. The owner also verified authenticated suspension and wallet edge cases. The graph corruption run verified export, preview, Save, reset and deletion refuse damaged retained commands or account consumer receipts.

## Failure patterns and branch disposition

- FP-001/016/017/021 used actual ordinary acquisition, contextual presentation and keyboard navigation. FP-003/004/005/006/012/013 verified same-slot request identity, rollback, uncertain acknowledgement, retained nested evidence and cold readback. FP-011/014/015/018/019/022 verified source provenance, current-head admission, legal work state and safe graph refusal through the existing owner. FP-007/008/009 applied to complete patch review, semantic scope and exact Git readback. FP-002 limits the disposition to implementation evidence for an independent B4 pass.
- Fetched and pruned. Reviewed 78 local branch refs, 138 remote-tracking refs and 53 worktrees. The GitHub open PR inventory returned 79 entries (#6–#73, #76–#80, #82–#87) and no W1 PR. The existing isolated Codex lineage is retained for B4. The design branch is retained for provenance and separate review of the broader UI packages after B4. Earlier W1 evidence and unrelated branch/PR dispositions remain governed by the branch register. No PR transition, branch deletion or master integration was due.
- This was the bounded B3 package in local Codex with an authenticated Git checkout, GitHub connector PR inspection, Node/Vite and disposable Playwright/Chrome profiles. The known build limitation is the inherited TypeScript gate. The browser evidence is local Chromium. B4 independent acceptance is the next decision gate and requires a separate pass. Game version, deployment and broader UI activation stay held.
- Cleanup closed disposable Chrome contexts and removed task-owned build scratch. `StopSession` stopped the registered Vite PID after escalation and verified the PID and listener were absent. Vite had refreshed the existing ignored Wrangler deployment pointer while building the temporary bundle. After removing that bundle, the pointer was set to the extant local `apps/rpg-ui/dist/server/wrangler.json` and verified. The exact previous pointer bytes were unavailable. No upload or deployment was performed.
