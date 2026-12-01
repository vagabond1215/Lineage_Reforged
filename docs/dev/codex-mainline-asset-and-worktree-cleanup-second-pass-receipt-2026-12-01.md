# Mainline asset and worktree cleanup second-pass receipt

**Date:** 2026-12-01. **Run:** unversioned repository hygiene. **Game:** `0.1.1-prealpha`, development-only New UI mainline. **Development milestone impact:** `none`. **Game-version impact:** `none`.

Executed the [November 28 work order](codex-mainline-asset-and-worktree-cleanup-second-pass-2026-11-28.md) in `C:\Codex\EoL` on `master`, starting from fetched `origin/master` `2a1dcf2e08dd697756762bf6f9bc760b899f0407`. Tracked files and the index started clean. Full porcelain reported 397 pre-existing untracked entries. The [connector preflight](connector-post-mainline-cleanup-preflight-2026-11-28.md) and [exact evidence](connector-asset-duplication-evidence-2026-11-28.json) were revalidated against the fetched tree. Since the evidence baseline, only prototype documentation changed within the audited paths. All 52 archive matches, 36 unmatched archive files and nine selected pairs still matched.

## Archived distribution copies removed

Removed 18 tracked PNGs from `unused assets/continents/2026-03-30-active-dist/` using exact Git paths. History records the distribution archive at `f5c6d139ea0bd0507aea85b2a6a34eecc505f7b8`. The same filenames survive in `unused assets/continents/2026-03-30-active-public/`, the retained archive, and in `apps/rpg-ui/public/character-creator/continents/`, the runtime tree. Each row covers exactly two relative filenames, the listed stem with `.png` and with `-selected.png`. Both retained directories were verified file by file against the listed Git blob SHA-1 and size before and after deletion.

| Filename stem | Blob SHA-1 of each copy | Logical bytes per filename |
| --- | --- | ---: |
| `continent-dawnreach-isles` | `9c4febae17e4979250ce1e5880a697e5c024bd89` | 3,447,850 |
| `continent-draemor` | `ba53bfb1ee60f9e689b441bdf12194e63b82fdd0` | 4,020,839 |
| `continent-kaelvar` | `c5ae16e855c75c5c8d2c1aa815249539373eff8b` | 3,702,529 |
| `continent-lantern-isles` | `b93d5e889ef409c3c4f4b2b9f63d07a841780214` | 3,134,923 |
| `continent-myridian-chain` | `f26c635152faa26f5cc8941b9e24f956447443b0` | 4,134,968 |
| `continent-serathyl` | `55bb267a740a9ed32e5ea589ee635309d0a45d39` | 3,886,699 |
| `continent-serpents-wake` | `41463961513046fe9a96be1ae69325b69ff41eed` | 3,649,255 |
| `continent-talmyra` | `6d601856872c736b7cd400d9dfc12801844a9abb` | 3,764,727 |
| `continent-valtherion` | `192a2f317713a69f7598d9b60e456b1f7fb48a12` | 3,630,571 |

The tracked-text search for the removed directory returned no consumers beyond the immutable evidence JSON. No runtime, build, packaging, standalone preview, or geography source manifest change was needed. All 70 remaining archive files passed size and blob verification, including the 36 unmatched files. Of the 52 original duplicate archive entries, 34 remain. The retained public export supplies the original archive context. Further archive deletions require a named source-art and provenance review for the remaining sets.

## Detached baseline worktree removed

Retired `C:\Codex\EoL\.new-ui-master-baseline-20261123` at detached head `20abe83c2aa97ba4699711a9815d9b95e0d3df44`, which is reachable from `origin/master`. The checkout had no tracked changes, untracked files, locks, or reparse points. The host check found no process referring to that path and no listeners on ports 5244, 5310, 5311, or 5173.

Only these two ignored files required reconciliation:

| Path relative to removed worktree | Git-format blob SHA-1 | Bytes | Evidence retained |
| --- | --- | ---: | --- |
| `apps/rpg-ui/.wrangler/deploy/config.json` | `82d8d4879b4b0b0c8939b30aab459587bb649d5c` | 137 | Generated Wrangler pointer with no auxiliary workers. Its relative config resolves to the still-present `.codex-local/new-ui-mainline-final-20261123/v7-master/server/wrangler.json`, backed by the retained v7 build record. |
| `apps/rpg-ui/dist/.openai/hosting.json` | `4bc91d476c84e2e4bd8b76d1c5eca5052665b583` | 66 | Byte-identical file remains under `.new-ui-mainline-final-20261123/apps/rpg-ui/dist/.openai/hosting.json`. |

The pointers were removed as literal files. The checked-in guard's first default dry run found zero eligible worktrees. After pointer reconciliation, the guard's dry run selected only the detached baseline and `-Apply` removed exactly that checkout without force. Independent disk and Git-registry checks confirmed absence, reducing the worktree count from 54 to 53. The historical build config was read back as present.

## Storage measurements

| Action | Logical bytes in removed files | Estimated file allocation before removal | Observed increase in free C: space |
| --- | ---: | ---: | ---: |
| Archive PNGs (18 files) | 66,744,722 | 66,772,992 | 64,262,144 |
| Detached baseline (2,143 files including generated pointers) | 880,056,171 | 884,006,912 | 873,168,896 |

File allocation estimates use Windows compressed file size rounded to the volume's 4,096-byte clusters, with single-link files checked and worktree files of 512 bytes or less excluded from the allocation estimate. The volume snapshots were 63,062,446,080, 63,126,708,224, and 63,999,877,120 free bytes. The observed increase of 937,431,040 bytes includes concurrent filesystem activity. Git object-store reclamation was neither measured nor attempted.

## Holds and next owner

- **Nine selected continent variants, zero removed.** Both React callers, `SelectedWorldCreator` and `CharacterCreationNarrativeScreen`, use the catalog's selected URL. The standalone verifier requires these exact local paths and the historical manifests also name them. Selection crops, styling, focus and keyboard entry remain on their existing routes. Runtime deduplication would need a separately reviewed retained-path or manifest strategy, followed by browser asset, responsive, keyboard and focus checks.
- **Branches, zero removed.** The seven merged historical heads and four unique heads from the connector comparison retain their live ancestry classifications. The local earlier mainline acceptance head `427deb184a6bd1abb4665e5780f0f6238076c039` also retains one unique commit. The six attached merged review trees remain held on ignored material: the final mainline, selected entry and selected UX trees have staging output, dependencies and deployment metadata. Functional World and selected World Creator have generated publication metadata and dependencies. Selective UI has a full local dependency install and a recorded QA consumer. The QA and publication owners must resolve retention or reproduction and confirm named consumers before worktree or ref retirement. The detached removal required no branch change. A3a, A3b and connector audit refs with unique commits remain held for their existing owners. Local and remote-tracking ref counts remained 77 and 131.
- **PRs and Sites, zero removed.** GitHub confirmed PR #104 merged at `183dea35f5b9d932693cbac24b84640ef3b7735b`; its exact reviewed source head remains on master. PRs #102 and #103 retain their closed, unmerged provenance disposition from the connector evidence. The fresh open PR inventory covered numbers 6–73, 76–80 and 82–87. Their current owners retain their existing dispositions. The hosted preview, companion publication source and sibling repositories were outside mutation scope in this pass.

## Checks

- `git fetch --prune origin`, exact source SHA and Git ancestry checks, connector blob reconciliation, both guarded dry runs and the guarded apply passed. The removed archive directory consumer search exited 1 with no matches beyond the excluded evidence file.
- Node focused tests exited 0, **16/16 passed** across the asset URL, creator form, First World source pack and World creation contract suites. The standalone preview verifier exited 0 with **114 pinned asset hashes**. Standalone DOM-stub source smoke exited 0.
- `git diff --check`, tracked source and manifest comparison, and the root and app launcher assertions passed. `ui:dev` selects `vite --mode new-ui-development`; `ui:dev:classic` runs bare `vite`.
- Runtime UI and preview manifests were unchanged. This pass did not repeat Chromium or package a build. The inherited combined UI build exit 2 and five inherited engine sweep failures remain recorded in the [cutover register](development-mainline-cutover-and-cleanup-2026-11-28.md).
- FP-008 applied to retirement and consumer checks. FP-009 applied to evidence baseline, fetched master, and publication identities. No persistent task-owned process was launched or stopped.

**Commit scope:** the 18 archived copies, this receipt, and the cutover pointer. **Suggested commit:** `chore: remove redundant archived continent exports`. Continue from canonical mainline toward World → Character → playable session → Save → resume.
