# Local UI retirement and verification · 11 December 2026

The [current game and design](../design/current-planning-anchor-reconciliation.md) are based on master `a7cb6423e1d83a92404090a8002ae964e1917177`. This maintenance pass preserves DEV-0.7.9, Game 0.1.1-prealpha and INTEGRATED_LOOP. No production or account data was needed.

## What the UI depends on

The Windows launcher invokes the root development script. The application, Vite plugins, World source, workspaces, public art and dependency lock are in the primary checkout. No import or build input in those paths points at the retired directories. The November [cutover](development-mainline-cutover-and-cleanup-2026-11-28.md), [v8 acceptance](new-ui-mainline-final-acceptance-2026-11-23.md) and the subsequent World gameplay receipts supersede the intermediate review builds. Classic remains reachable. The current and historical standalone previews still have separate reference value.

The [native-v3 import](native-v3-master-integration-checkpoint-a-2026-11-09.md) selected the implementation from the #73 chain. Relative to `a596112a`, all 111 non-document paths at `72df5d6f` are present on master, 96 with identical blobs. The 15 differences include later entry, storage, contract and gameplay changes plus Git attributes. This comparison establishes file coverage only. The old chain retains original review documents, test history and unmerged commits. No older implementation was overlaid onto master.

## Disposition

- Inspected 85 local branches, 181 remote-tracking entries including the symbolic default, 55 registered checkouts and 79 open draft PRs (#6–73, #76–80, #82–87). PRs #102 and #103 closed without merging and keep their source evidence. PR #104 merged. No PR changed. No integration or deployment.
- Removed the seven [merged review heads](branch-disposition-register.md) locally and remotely after checking master ancestry, linked PRs, consumers and exact remote identities. Atomic remote deletion was conditional on the seven recorded SHAs. Fetch/prune and registry readback left 78 local branches and 174 remote-tracking entries. The seven commits remain on master.
- Removed their seven physical checkouts and the earlier local-only `.new-ui-mainline-20261123` checkout. Keep its branch at `427deb184a6bd1abb4665e5780f0f6238076c039` until its unique rollback and acceptance record is archived. The app source under `apps/rpg-ui/src` matched final `ae74fea0`.
- Also removed the 24 physical copies listed below. Their local and origin refs still match. Review these refs only with their individual draft dependencies, unique documentation, linked PRs and protected decisions. The commits and review branches can recreate the source checkouts.

### Local copies removed with branch history retained

Each former directory was the branch suffix with a leading dot under the primary checkout. These refs remain available for draft review.

| Branch | Verified commit |
| --- | --- |
| `codex/native-v3-account-descendant` | `a3f24c9177034adf4f4068f356d4b0c39337b207` |
| `codex/native-v3-food-combat-legality` | `cc7ad40f6669b7063521e1170214fe5aa0f0e95c` |
| `codex/native-v3-food-selected-acceptance` | `72df5d6fb01c12447a0a131dfae6975b20dd2a53` |
| `codex/native-v3-lifecycle-gate` | `4b68c864f8f8a58dffef6dededcdc75de429a43d` |
| `codex/native-v3-normal-defeat` | `8a03c461ad8f06e7ea70389a7c3d6304b2368473` |
| `codex/native-v3-pending-defeat` | `022fe22def299cf9fc357058a0214e83875af24b` |
| `codex/native-v3-reef-return-repair` | `2b8214476bf0b11433c624fecf4207618b49fe9d` |
| `codex/native-v3-selected-activation` | `3201c1c715aae7c96357426691504fb5d394dba3` |
| `codex/native-v3-selected-atomic-gate` | `49bdc371ab7878eeb939c8726742cba88de188e8` |
| `codex/native-v3-selected-caller-gate` | `108224908073662eff97a782454d1315ec8d8377` |
| `codex/native-v3-selected-combat-host` | `c421db115b4e5ba5afcd69ce4e1fda9969be3a56` |
| `codex/native-v3-selected-epochapp` | `636ffa5cef6f971ea8b6f02be5b4dd2a2305a848` |
| `codex/native-v3-selected-fault-recovery` | `2558c57da07a37fa2e0aebed77ffbfba37351e08` |
| `codex/native-v3-selected-gameplay-host` | `5b8a36e76e0f4cf55fe420e520dc6a0f9cc0f318` |
| `codex/native-v3-selected-lifecycle-gate` | `760e78d9f649a6c74e5aca677e50c8b2ae9abd0b` |
| `codex/native-v3-selected-pending-host` | `9e7ae00f308851e18477e871648aae2e951bf487` |
| `codex/native-v3-selected-ration-ack-gate` | `9a878fe0a501d36510735f52e4852b460726bb1f` |
| `codex/native-v3-selected-route-candidate` | `519389a8e1683f62f2fba007bc6075091222b9c1` |
| `codex/native-v3-selected-session` | `586b0c67d0edf0bd1a67f20efaacd11bc7fdf3bb` |
| `codex/native-v3-selected-terminal-host` | `a1780cac75b15535842ee24c666cb97e9b88ee05` |
| `codex/native-v3-selected-use-defeat-failure` | `9f713750a35fec35a0d0e797d16ed3c3869e061a` |
| `codex/native-v3-selected-use-fault-gate` | `adc6fed796339b87fde47edeb105024c255772ad` |
| `codex/native-v3-soundings-turn-in` | `fad907301d85786feaeed9cf8fecf64bc9d37949` |
| `codex/native-v3-survey-four-stage` | `ed351578f57a6f44a257c79715b55b46c3c9617b` |

### What remains

23 checkouts remain including master. Review the following groups at the specified events.

| Group | What to preserve and when to revisit |
| --- | --- |
| Eight detached UI compositions | Uncommitted header, navigation, inventory, character and shell variants, fixtures, screenshots and local acceptance notes differ from master. Preserve through the Classic header and inventory PR comparisons. The combined rehearsal used demo data and cannot certify current gameplay. |
| Eight native-v3 copies | Keep the #49/#50 render and Character comparison including 161 local deletions. The hosted evidence, staging candidate, packaging, publication, passage and passenger checkouts retain deployment context or dependency junctions. Revisit after hosted evidence and dependency custody review. |
| A3b, two map reviews and the sibling UI review | Preserve A3b's separate Chromium matrix, disputed map review outputs and historical UI source until the respective QA, geography and Classic reviews close. |
| U1 and U3 | Keep the named review checkouts and ignored builds through their acceptance and protection decisions. |

No change to source art, tracked archive copies, temporary browser profiles, rollback bundles, Sites, or the persistent preview. Of 70 files in `unused assets`, 34 share tracked blobs with other paths and 36 have no such match. Retain through art provenance and URL review.

## Local custody and storage

Inspection included tracked, staged, untracked and ignored files, registered paths, junction targets, incoming links and process command lines. Only confirmed links to the main dependency tree were detached. Git removed each checkout without force. The main install remains available. Private local files under `.codex-local/retirement-20261211/` stay outside Git.

- `checkouts.json` and `preserved.zip` retain the eight November inventories and 273 files, including deployment metadata, staging builds and dependency differences. Files identical to the main installation with the same lockfile were omitted. SHA-256 of the ZIP is `88daaaa988c3db60dd17cf903c05f14ab5bea41a6e148a0aa925a9adb642ab61`.
- `native.json` and `native-outputs.zip` preserve the other 24 inventories and 370 files. ZIP SHA-256 is `790757a76c35e382685ac61e782efbcf642ded24e8eb44af692d3c2bc647ebc7`. Both archives matched source bytes before retirement and passed integrity checks afterward.
- `qa.csv` maps 2,660 removed PNG build copies in 19 retired clients to unchanged tracked originals and SHA-256 values. Total 9,064,019,977 bytes. Manifest SHA-256 is `7397935aa65f30b4db4b2e687451c6b9c03eafe27050bc861e390e8873adcf77`. These clients need restoration before replay. Recreate each listed Path from Source at the stated master commit and verify its hash. Screenshots, scripts, reports and unique bundles remain.
- The 32 physical checkouts accounted for 25,325,687,480 logical bytes. C: free space rose from 107,761,680,384 to 141,158,776,832 bytes over the audit, approximately 31.1 GiB net. This volume-wide measurement includes unrelated disk activity. Approximate post-cleanup sizes excluding junction targets were 8,562 MiB for primary directories including Git and 24,007 MiB for other checkouts. Primary UI dist and dependencies were about 477 and 280 MiB. Git held 1.07 GiB in packs plus 89.3 MiB loose before documentation publication. No object pruning.

## Validation limits

- From `apps/rpg-ui`, `node --test tests/world-*.test.mjs tests/native-ordinary-development-entry.test.mjs tests/top-status-bar-render.test.mjs` passed 23/23 after retirement. `node docs/prototypes/verify-current-preview.mjs --hash-assets` verified 114 asset entries and the inline script.
- Bare `node --test tests/unit/first-world-a3b-ui.test.mjs tests/unit/world-presentation-state.test.mjs` passed three tests and failed to load A3b on a missing JSON attribute. Diagnostic retries exposed relative JS to TS resolution and TypeScript parameter property requirements. A process-only Node diagnostic using type transformation, JSON attributes and relative missing JS fallback to TS passed all six. No runner or source changes.
- `npm run typecheck:ui` exited 2 with 107 diagnostics. Count matches the existing baseline. No claim of full signature equivalence, browser rerun, green build or independent acceptance. [T0-C3B](current-gpt-handoff.md) remains isolated.
- FP-001/002 cover route and validation limits. FP-007 requires exact archival blobs for the previous coordination files. FP-008/009 govern the per-head comparisons and readback. FP-012 covers retained evidence. One stalled inventory shell was identified by command, executable, PID and start time, stopped and verified exited. No service was launched.
