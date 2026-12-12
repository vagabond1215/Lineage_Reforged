# T0-C3B responsive top status bar behavioral blocker

2026-12-10 Eastern. **`T0C3B_BEHAVIORAL_BLOCKED / T0C3A_PREPARATION_OWNER_CONTRACT_ACCEPTED / MASTER_PUBLICATION_HELD`**. Unversioned maintenance under DEV-0.7.9 — Contextual Interactions and Commitment Journal. Game `0.1.1-prealpha`, Early Pre-Alpha / First Playable, and `INTEGRATED_LOOP`. Development and game-version impacts are `none`.

The tested starting tree and accepted Stage A receipt are `1cf367c5d3f04919612fd0fa1fa6038606e43271` on `codex/typecheck-t0c-legacy-slot-behavior-2026-12-09`. Accepted master is `a7cb6423e1d83a92404090a8002ae964e1917177`, Connector preparation is `4c825ebd26656133676e7d27eeac545f916b53e1`, and the protected U3 ref is `2b4e95019d353959a8b66b0c3e1b3ff4f08d161f`. Authenticated Git readback and isolated-branch push dry run passed. Stage A's Legacy test blob remains `be6e1bfca004ede99ebf3a519c16c4bb3f3cf115`. Stage B reached the pre-edit browser gate, which failed. There is no passing Stage B baseline, assertion repair, or tested candidate. [Controlling work order](typecheck-t0c3-remaining-assertions-work-order-2026-12-09.md) · [Stage A receipt](typecheck-t0c3a-preparation-receipt-2026-12-10.md)

## Measured failure

The mounted status bar opened its notification panel at negative viewport coordinates. Pointer and keyboard operations still reached the visible controls. Document scroll width equaled viewport width, so the closed-header grid and a document scrollbar check alone did not reveal the clipping.

| Viewport | Notification panel left | Right | Left-side clipping |
| --- | ---: | ---: | ---: |
| 320 px | −28 px | 260 px | 28 px |
| 375 px | −5 px | 315 px | 5 px |
| 640 px | 260 px | 580 px | 0 px |
| 1100 px | 720 px | 1040 px | 0 px |
| 1440 px | 1060 px | 1380 px | 0 px |

The [notification component](../../apps/rpg-ui/src/components/NotificationBell.tsx) anchors its popup to the bell's right edge. At the two narrow widths the panel's allowed width exceeds the space to the left of that anchor. The 320 px screenshot shows the clipped notification heading. The exact rectangles, control hit testing, screenshot paths, and failure text are indexed. [Validation index](evidence/typecheck-t0c3b-top-status-blocker-validation-2026-12-10.json)

The fresh native-v3 route mounted `NativeCharacterReviewShell` with a different header. The browser driver then created a separate disposable campaign on the existing v2 development route to exercise `InGameShell` and its actual `TopStatusBar`. Owner-backed HP, MP, Stamina, Energy, and Water matched the persisted campaign. The illustrative macro and energy balance presentation and unavailable weather labeling were verified. The ordinary fresh campaign had no warning/critical controls. A separately labeled typed fixture mounted the same component and CSS with injected warning and critical conditions. Both mounted layouts passed the closed-header row and overflow checks at 320, 375, 639, 640, 641, 1099, 1100, 1101, and 1440 px.

Calendar and settings opened using the expected pointer and keyboard controls. Calendar and condition disclosures returned focus on Escape, and the condition Close button returned focus to its initiating trigger. The notification trigger, keyboard Tab to Close, and pointer Close worked at the tested interaction widths. Settings Tab reached Save without activation. The final witness produced 18 width observations and exactly two failures, both notification clipping. The native-route locator failure and an intermediate notification-locator failure were retained alongside the corrected run.

## Validation and preservation

The dedicated app-directory command `node --test tests/top-status-bar-render.test.mjs` passed 1/1, exit 0. The three retained browser witnesses passed. Legacy reproduced 12 passed and 1 failed at line 1130, column 10, on the inherited `/overflow-x-auto pb-1/` assertion. The accepted toolchain and default discovery matched exactly. The post-repair comparison matrix and fresh compiler check were held by the failed browser gate. Stage A's compiler record remains 107 diagnostics, 69 signatures and 19 paths.

The Stage B work adds only blocker documentation to the isolated branch. Three exact browser witness source copies are held in local evidence for inspection. The final production, Legacy test, prior witnesses, runner, configuration, dependencies, pins and version inputs have the tested Stage A tree identity. The historical UI #16 draft retains head `c6d52a7a14f5f70cddcb7299e63e2a0f3ddb13f6`. Its historic overlap was reviewed, and no new overlapping open PR appeared in the reviewed delta. Independent Connector review is the next consumer of the isolated branch and preparation provenance. The U3 checkout remains protected for its named consumer.

Rehashed 1,291 indexed earlier records plus five separately sealed, non-overlapping Stage A publication records, for 1,296 prior records. The 36-, 50-, and 63-entry subsets add no records. The new **166-entry** local manifest `.codex-local/typecheck-t0c3b-top-status-evidence-2026-12-10/T0C3B-SHA256.txt` has SHA-256 `4403dc352c0592b9c5509344fd1007d84ad6127625fab9cfbef5254738596cfc`. It includes 93 screenshots, exact witness source, and failed probes. Receipt publication readbacks follow that seal.

Stopped the registered loopback server and verified zero owned processes and listeners. Removed two owned dependency junctions and the disposable runtime. Restored U3 at `2b4e95019d353959a8b66b0c3e1b3ff4f08d161f` with its actual upstream and ignored dist, and preserved 55 registered worktrees and all 54 grouped primary untracked paths.

FP-001 ties the result to the real mounted caller. FP-002 distinguishes the green render test from the failed browser contract. FP-007 preserves all four complete coordination suffixes. FP-008/009 preserve and distinguish the accepted tree, witness evidence and documentation publication. FP-010 records the held line 1130 and exact blocking precondition. FP-017 scopes the injected fixture to warning and critical presentation. FP-022's relevant owner boundary is retained across the disclosure actions, with the full graph comparing equal before and after.

Suggested receipt commit `docs: record T0-C3B notification clipping blocker`. The next consumer is independent GPT Connector review of the observed responsive defect. Any production change requires separate authorization. `KNOWN_SELECTED_RETIREMENT_BOUNDARY_RECONFIRMED / SUCCESSION_RUNTIME_HELD` carries forward.
