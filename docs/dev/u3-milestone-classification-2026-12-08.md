# Post-U3 milestone classification

2026-12-08 Eastern. **DEV-0.7.9 - Contextual Interactions and Commitment Journal** is a primary within the `DEV-0.7.x` integrated-gameplay band. Development impact `advances_current_band`. Game-version impact `none`. **`U3_MILESTONE_CLASSIFIED / DEV-0.7.9_ACCEPTED`** takes effect upon exact master publication and readback of this receipt. Game `0.1.1-prealpha`, Early Pre-Alpha / First Playable, and `INTEGRATED_LOOP` continue. Further development priority awaits a separate owner decision.

## Accepted capability

U3 gives the existing authenticated World loop a shared way to inspect contextual interactions and a journal for inspecting quest and commitment records. Harbormaster, Clear Quay and Soundings use the shared interaction details. The read-only journal retains separate categories, exact navigation, and All, Known, Active, Completed, Failed and Withdrawn filters. It reconciles a confirmed Clear Quay work occurrence with its unique canonical projection before filtering, so browsing shows one card and keeps the confirmed state distinct from unsaved intent. Original-slot Save and the established W1 and Soundings owner and reward paths carry through the same journey.

U1 established the scene-first interaction and journal baseline. U3's B1 and B2 together materially extend the way that accepted World players inspect existing interactions and retained work, which meets the durable runtime consumer criterion in §§4 and 6. U2's Character and Inventory inspection remains its own accepted primary. Treating U3 as support alone would leave the integrated B1/B2 capability unclassified. C, R1, D and E supply acceptance, repair and publication evidence for that capability under the same primary. [Milestone policy](../design/internal-versioning-and-release-milestone-policy.md) · [B1](u3b1-contextual-interaction-checkpoint-2026-12-07.md) · [B2](u3b2-quest-and-commitment-journal-checkpoint-2026-12-07.md).

## Source and evidence custody

| Boundary | Exact Git identity |
| --- | --- |
| Pre-U3 master | `0dbf9e6644dd9f2c70703a6a5801a301cc776657` |
| Original failed C receipt | `c4c786ae45d756600faceaa12ea058ce56a7485c` |
| Original independent tests | `4702da84f1f02d26812244779bc57626d7df45f5` |
| Accepted repaired runtime | `fa8ce9061e2b227f8e3b8b236e912c99edd4d625` |
| R1 supplemental tests | `dab8068d6d0172796ef11318110d0589744dd498` |
| R1 isolated receipt | `b833fc2cf1aad5ba71a90459396afc86541c987f` |
| D tested candidate / accepted receipt | `51b801802ab7d588e238e51da62ed51138c8975a` / `435e5794e6017e29b9a62f1a3d2d20233e4d72df` |
| E tested preparation / first master publication | `eada037084b1fd69634424bcfe6ecf1fb2e8558f` / `f766489b35b7ff79643209c0a3b4c3c6260bf870` |
| Starting master / retained isolated U3 | `2b4e95019d353959a8b66b0c3e1b3ff4f08d161f` |
| Classification preparation | `4864b3545d85a8133300f5741fadbddca171af9e` |

Pre-U3 master to the technical checkpoint is 50 commits ahead and zero behind, across two production files, ten test files and 24 documentation paths. D receipt to technical publication is seven commits and ten docs. E preparation to technical publication is two commits and ten docs. The classification preparation adds five commits across five documentation paths. The exact repaired runtime, independent tests, R1 tests and the full non-doc tree match their applicable accepted checkpoints. The failed C receipt (blob `eb49a19aca3f1a4d003a1ef954046940445ecb78`), B1 diagnostic inventory, V1–V8 source history and manifests, root `GAME_VERSION`, workflow definitions, and both W1 patch blobs (`7f7ae2162a9885c98bd277b0a6f823b7a6b354da` and `e905ff52cb638c9306ac97f8ccc257661fe911b6`) retain their bytes and existing attributes. The source verifier recomputed the 43-entry V8 fingerprint `sha256:413d9771fbbfbe92ef2cdb917200bd0e35c923700c1583e4ef96d44e1f7db135` and the 50-entry worker fingerprint `sha256:63ba33dc9873ce49e2a2d98ba9744e9e0c45a2ac88ef244212968bb371752437`.

Verified every file in the local evidence manifests under `C:/Codex/EoL/.codex-local`.

| Evidence directory | Files | SHA-256 of SHA256.txt |
| --- | ---: | --- |
| `u3c-diagnostics-2026-12-07/browser` | 62 | `ab0187a839f56a00558a6edb08e6540c5cfeb6d2f6055b6d1aa95f5122ed5807` |
| `u3c-r1-evidence-2026-12-07` | 81 | `ea5f6b41a7e28e93a105d8b4ba116ae5e7a4a8b1fdfbe0868e29b4bc188f84f2` |
| `u3d-evidence-2026-12-08` | 111 | `54840fbce701927b22d7363bd125e61ca77dcc89a13df8b61ca4960fc34ddef3` |
| `u3e-evidence-2026-12-08` | 61 | `233defcf020ded5064540c1dc95dc43d80db669767884f3cfffdd66e3af2200f` |

The original occurrence probe exited 1. The R1 reproduction also exited 1 and the original probe exited 0 at R1, D and E after the repair. E recorded 141 fresh focused passes, seven fresh serial browser cases including W1/P5/B4 to close the D log omissions, six retained D cases, and passing Node configuration typecheck and direct Vite build. The retained E full UI builds for master and candidate both exited 2 with 118 inherited diagnostics, 80 signatures across 25 paths, and identical raw stdout SHA-256 `ce4fe5f44938ab5ce412a17bc4a659447245a2fa2ff02d5f2cafe7ae6c70b6c1`. The classification used exact evidence readback and the source verifier. An additional bare-Node spot check reported two legacy runtime fixtures with unresolved TypeScript `.js` imports. The executable acceptance matrix was retained from U3. [Original C](u3c-independent-acceptance-checkpoint-2026-12-07.md) · [R1](u3c-r1-journal-occurrence-repair-checkpoint-2026-12-07.md) · [D](u3-master-integration-review-checkpoint-2026-12-08.md) · [E gate](u3e-master-publication-gate-2026-12-08.md) · [E integration](u3-master-integration-2026-12-08.md).

GitHub Actions confirmed the validation-only Coordinate-first geography guard succeeded at both exact U3 publication commits. [First publication run 48215246898](https://github.com/vagabond1215/Lineage_Reforged/actions/runs/48215246898) · [Technical receipt run 48215415907](https://github.com/vagabond1215/Lineage_Reforged/actions/runs/48215415907).

## Label, publication and holds

Checked 55 worktrees, 255 local refs, 166 live branch heads, 182 advertised pull refs and all 103 authored pull heads. Searched milestone text at 171 distinct local and tracking tip trees and five additional pull-head trees, plus reachable commit subjects. There were zero remote tags and no matching local ref or tag names. The only text matches were the exact classification proposal in its five preparation documents. The all-state issue and PR listing found zero label matches across one issue and 103 PRs. GitHub returned no issue milestones, 79 open PRs and no U3 integration PR.

The repository owner had push access. Master had no active protection, branch rules or rulesets. Pages was absent and GitHub returned no hooks, environments or deployment history. The changed docs match only the contents-read Coordinate-first geography guard, whose jobs validate geography. The four custody and publication guards applied here are FP-002 for the separate technical, classification and Game-version decisions, FP-007 for preserving complete historical files through bounded edits, FP-008 for exact tree and full-range/staged diff review, and FP-009 for distinct source and target identities with remote readback and an exact-head workflow check. [Controlling work order](u3-milestone-classification-work-order-2026-12-08.md).

The isolated U3 branch retains its technical publication checkpoint for exact source custody. The preparation remains a provenance ref for a separate lifecycle review. Subsequent gameplay, W2/W3, encounter progression, TypeScript debt, achievement repairs, V8 succession and branch retirement stay on their existing holds. Their named consumers and exact triggers are in the [branch register](branch-disposition-register.md) and the [held lifecycle audit](https://github.com/vagabond1215/Lineage_Reforged/blob/754187d16ac7f7bd87c5c165bc90a28f854e3d27/docs/dev/evidence/branch-lifecycle-readiness-2026-12-08.md).
