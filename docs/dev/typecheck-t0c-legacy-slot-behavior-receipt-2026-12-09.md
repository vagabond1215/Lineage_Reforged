# T0-C Legacy slot behavior and conditional assertion receipt

2026-12-09 Eastern. **T0C_PARTIAL / MASTER_PUBLICATION_HELD**. Unversioned M test-only slice under DEV-0.7.9 - Contextual Interactions and Commitment Journal. Game 0.1.1-prealpha, Early Pre-Alpha / First Playable, and INTEGRATED_LOOP continue. Development and game-version impacts are `none`.

| Boundary | Exact commit |
| --- | --- |
| Accepted master and retained T0-B1 | `a7cb6423e1d83a92404090a8002ae964e1917177` |
| Connector preparation | `9c6a6236805079828c6c39811cb9ce4557cb70aa` |
| Passing browser baseline, published before the existing assertion edit | `51d7886f46b2dbc3b6c3a23acdefc10891b7941a` |
| Exact tested one-line assertion candidate | `e32b2a13b313efcc0df92e63651ed499141e33c8` |
| Isolated branch | `codex/typecheck-t0c-legacy-slot-behavior-2026-12-09` |

The one-commit Connector preparation is documentation only. The isolated branch's entire executable delta is the three allowlisted browser fixture/driver additions and one modified line in `tests/unit/legacy-ledger-presentation.test.mjs`. The original test line matched a standalone literal Empty label. The replacement asserts the exact `descendant_unsupported` condition, unavailable label and Empty fallback. A byte comparison proved every other character of the existing test is preserved. Production components and owners, config, dependencies, npm scripts, workflows, hash expectations, source pins and GAME_VERSION match master. [Baseline witness](typecheck-t0c-legacy-slot-baseline-2026-12-09.md) · [Controlling order](typecheck-t0c-legacy-slot-behavior-work-order-2026-12-09.md).

## Actual component and owner behavior

The fixture mounts the real MainMenuScreen and LoadGameScreen with typed empty, ready, prepared, pending_consumers, closed, incompatible, unsupported and descendant_unsupported summaries. Both fresh runs matched all row-local labels, accessible names and activation/selection callbacks. MainMenu excludes incompatible and unsupported from ordinary tab order and suppresses their callbacks. The descendant_unsupported row remains focusable and activatable. LoadGame permits selecting an unavailable slot and disables Load Selected and Delete for it. The ready row loads, and the applicable ready/incompatible fixture deletion controls invoke their exact slot callbacks.

The separate ordinary witness registered a disposable account, used the real World creator to publish a founder, and signed into Classic on the same strict loopback origin. The current-format v9 store contained 17 families. Owner inventory returned Slot 1 `descendant_unsupported` and Slot 2 `empty`. Pointer, Enter and Space each reached the actual role=alert with `Slot is descendant_unsupported; resolve retained authority before continuing.` They opened neither a creator nor gameplay. The entire persisted account/publication graph compared equal after every block and ordinary Retry. On Load Game the unavailable row was selected while load and delete remained disabled, and the no-loadable-save message was visible. Opening Empty Slot 2 showed the creator without a commit. Deliberately publishing a separate Classic Save made Slot 2 ready; Continue entered it after sign-in and preserved the World slot and head. All graph checks used read-only observation of the disposable profile. The owner witness verifies three persisted slot states; the other states are covered through actual component rendering and callbacks.

Both the baseline and exact candidate passed the same browser driver with existing Playwright 1.65.2 and Chrome 158.0.8127.108. The first probe's assumption of an inline banner failed; it captured the actual blocking screen. The corrected witness asserts that screen and its Retry flow. All attempts remain in raw custody. Six of eight paired screenshots were byte-identical, including the three blocked states and unavailable Load Game. Inspected the differing launcher fixture and the separately generated Classic character views. Run the [driver](../../apps/rpg-ui/tests/t0c-legacy-slot-browser-qa.py) with the task-owned `LINEAGE_TASK_OWNED_ORIGIN`, explicit `CHROMIUM_EXECUTABLE`, and a new evidence directory.

```powershell
python apps/rpg-ui/tests/t0c-legacy-slot-browser-qa.py "$env:LINEAGE_TASK_OWNED_ORIGIN" C:/Codex/EoL/.codex-local/t0c-replay-browser
```

## Fresh validation and remaining assertion

| Check | Observed result |
| --- | --- |
| Integrated explicit runner, Legacy baseline | 12 pass / 1 fail, exit 1, obsolete literal at line 928 |
| Legacy candidate | 12 / 1, exit 1, inherited assertion reached at line 1084 |
| Arcane Codex candidate | 3 / 0, exit 0 |
| Explicit Legacy and Arcane pair | 15 / 1, exit 1 |
| Bare Legacy and Arcane pair | 0 / 2, exit 1, existing missing module imports |
| Explicit focused seven files | 48 / 3, exit 1, line 1084 and both exact characterization digest failures |
| Resolver, coordinate, ecology and geography | 4 / 0 resolver, 22 / 0 coordinates, locality/ecology exit 0, zero new legacy dependencies |

Line 1084 in the same broad test asserts `/Lineage Source Unavailable/` against `apps/rpg-ui/src/App.tsx`. The assertion and App blob `4af30f2d27c153ba1dbf1bbb07e4f53d2bdb6faa` are identical to accepted master. The literal is absent from that input, and fresh execution only reaches the assertion after line 928 succeeds. This is an inherited source-text mismatch outside the Legacy slot contract. Its actual lineage-source behavior and assertions farther down the broad test remain unverified in this slice. Preserve the failure and require a separate decision before addressing it. The complete affected Legacy suite still exits 1, so disposition is **T0C_PARTIAL**.

The strict UI build exited 2, empty stderr, with byte-identical stdout and all **107** ordered diagnostics, **69** signatures and **19** paths. Raw SHA-256 is `f5548a4910e0ce7f38059c92bab9fd6be1bcd4a25cc4ec1730ce3866d275ee05`. World and worker fingerprints matched **43/50** pins. Default Node discovery stayed byte-identical. Windows Node 24.14.1, npm 11.11.0, TypeScript 5.9.3, Vite 8.0.0, lock and all 15 physical dependency versions matched integrated T0-B1.

## Evidence custody and handoff

All 909 indexed entries, the two separately retained T0-B1 post-publication records, and the sealed 36-entry T0-C baseline manifest verified. The complete **94-entry** T0-C manifest is `.codex-local/typecheck-t0c-legacy-slot-evidence-2026-12-09/T0C-SHA256.txt` with SHA-256 `42e5507ad7201267d0553af5698754537c33629ad678917d47fc15ff2cb32dd9`. Raw commands, stdout/stderr/exits, full fresh diagnostic inventory, screenshots and cleanup are indexed. [Validation evidence](evidence/typecheck-t0c-legacy-slot-validation-2026-12-09.json).

Restored `C:/Users/vagab/.codex/worktrees/u2b-character-inventory/EoL` to `codex/u3b1-contextual-interactions-2026-12-07`, exact `2b4e95019d353959a8b66b0c3e1b3ff4f08d161f`, no upstream or tracked/untracked changes, and retained pre-existing ignored `apps/rpg-ui/dist/`. Stopped the task-owned loopback server and verified zero listeners or matching processes. Removed both junctions and disposable profiles/cache. The primary checkout retains 50 grouped untracked items and the worktree inventory remains 55. Reviewed 79 open PRs and relevant refs with zero scoped overlap.

FP-001/002 cover actual caller and inherited failure disposition. FP-007/008 verify complete coordination suffixes and exact delta. FP-009 separates master, preparation, baseline, source and receipt. FP-010 registers line 1084 without expanding repair. FP-017/022 distinguish injected components from ordinary disposable owner behavior and persisted graph equality. GPT Connector review is the named consumer. Master integration, additional repairs, gameplay, hosting and retirement remain held.
