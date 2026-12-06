# U1 exact-head master integration

2026-12-06 Eastern. **`U1_MASTER_INTEGRATED_LOCAL_ACCEPTED` — DEV-0.7.7 - Scene-first Gameplay and Contextual Interactions.** Primary development milestone with impact `advances_current_band`. Game-version impact `none`. Game `0.1.1-prealpha`, playability `INTEGRATED_LOOP`.

## Source and publication

| Checkpoint | Verified Git identity |
| --- | --- |
| Starting local and remote master | `bed1b204bd46f868f7d5647e2fb3514e12ad8ca0` |
| Accepted isolated U1-D | `3c33eafe52f4d0c84b1aad0dbabdd3be6266a6d5` |
| U1-B runtime | `634549cc185f401e2bee3f3f526c38116407de43` |
| Combined accepted U1-C runtime | `e7030e04aa986f6e2efe394f3cdc4700ce21ee74` |
| Independent U1-D browser driver blob | `a4433a6940d89cf81dbf146dfc6bea21cd54c7d5` |
| Reviewed preparation and first master publication | `b9587377759e99fcdddcf0e930ffa14f9a2737c6` |
| Formal milestone record | The documentation-only fast-forward containing this receipt. |

- The [publication work order](evidence/u1-master-integration-review-2026-12-05.md) added five documentation paths in one descendant of the accepted U1-D head. Reconciled it by normal fast-forward on `codex/u1b-current-situation-2026-12-05`. The isolated worktree started clean. The original checkout's unrelated untracked files, 54 worktrees and the other refs were preserved.
- Compared master and U1-D at eight ahead and zero behind. Git enumerated 26 paths, comprising seven UI/style files, seven browser paths and twelve documentation paths. The independent driver has 670 lines. This reconciles the work order's descriptive counts. The accepted source and entire test tree, historical evidence, owners, source manifests, dependencies, workflows, deployment files and release value were preserved exactly. U1-C presenter blobs are `782c278e4476e396ab20fb4a235980d7d475fcfe` and `44effb81f5989263a7a8ba2545fe4043ec58f926`.
- Verified the two W1 historical unified diff blobs `7f7ae2162a9885c98bd277b0a6f823b7a6b354da` and `e905ff52cb638c9306ac97f8ccc257661fe911b6` and their existing two path-specific whitespace attributes. The plain full master-range `git diff --check` and staged diff check passed with the existing Git settings.
- Checked 224 local/remote refs, 144 distinct ref/tag tip objects, milestone and held-route texts, matching commit subjects, live matching branches and tags, and the repository issue/PR checks and GitHub's issue milestone list. The only DEV-0.7.7 references were U1's proposal and prior explicit hold. The query returned 79 open PRs and no relevant PR or conflicting milestone issue. Master had zero applicable branch rules and Pages was disabled. The master triggers inspected are validation workflows.
- After the complete local gate, verified unchanged starting refs and fast-forwarded remote master and the isolated branch to `b9587377759e99fcdddcf0e930ffa14f9a2737c6`. Verified both live remote refs and local master. GitHub completed the [Coordinate-first geography guard](https://github.com/vagabond1215/Lineage_Reforged/actions/runs/47615075374) with success for that exact head. The formal milestone record follows that readback as a documentation-only fast-forward on the same two branches.

## Fresh publication validation

| Command | Observed result |
| --- | --- |
| App-relative `node --test tests/native-clear-quay.test.mjs tests/native-clear-quay-achievements.test.mjs tests/native-reef-return.test.mjs tests/native-character-panel.test.mjs tests/native-selected-gameplay-host.test.mjs tests/native-selected-session-host.test.mjs` | 26 passed across the 10 native and 16 adjacent tests. |
| Root `node --test tests/unit/first-world-founder-source.test.mjs tests/unit/first-world-a2b-source.test.mjs tests/unit/campaign-persistence-foundation.test.mjs tests/unit/achievements.test.mjs tests/unit/player-soundings-turn-in.test.mjs tests/unit/player-soundings-turn-in-persistence.test.mjs` | 66 passed, including historical V1–V8. |
| `npm run test:coordinate-foundation`, `node scripts/kaelvar-five-region-candidate-audit.mjs --check`, `npm run tool:no-new-hex-dependencies` | 22 passed, canonical geography held, zero new legacy-hex dependencies across 891 scanned files. |
| `npm run ui:build` | Exit 2 with 118 inherited TypeScript diagnostics, empty stderr. Complete stdout SHA-256 `3841584838ce595d98d4d45dff0a0563de54a4ad15dbe9eed5c197ffddc7eb53` exactly matched the U1-D baseline. |
| `npm run typecheck:ui:node` and app-relative `node node_modules/vite/bin/vite.js build --outDir ../../.codex-local/u1i-dist --emptyOutDir` | Passed. Original ignored Wrangler pointer SHA-256 `568e64df708db1aab4d2f625c38f8d590251e28ea783e073d6d1d03f5d0f00cb` verified. The isolated pointer returned to its original absence. |
| Python syntax and full/staged diff checks | 11 World browser sources parsed; whitespace checks passed. |

Direct V8 measured `sha256:413d9771fbbfbe92ef2cdb917200bd0e35c923700c1583e4ef96d44e1f7db135` with 43 entries. The genesis worker measured `sha256:63ba33dc9873ce49e2a2d98ba9744e9e0c45a2ac88ef244212968bb371752437` with 50 byte entries.

### Fresh ordinary Chromium

Registered Vite served strict loopback `http://127.0.0.1:41875` in `new-ui-development` with a fresh optimizer after the build and Node tests. The Chromium readiness check verified the actual account form and HTTP 200 for `/src/main.tsx` and the optimized React client before staggered browser launches. Drivers ran from the checkout root with `LINEAGE_TASK_OWNED_ORIGIN`, installed Chrome and Playwright 1.65.3 in disposable profiles.

| Fresh driver | Observed result |
| --- | --- |
| `world-u1d-independent-browser-qa.py --order work` | Direct controls and keyboard with an unchanged graph at five native viewport sizes plus the 640×425 CSS equivalent, in both themes. All eight action paths exercised confirmed versus projected state and mutation suppression, original-slot Save, and injected fault/recovery. Covered W1 accept, withdraw and completion, Soundings offer acceptance, outward travel, survey shifts, return and report. Checked cold reopen and authenticated archive continuation with full raw graph equality. Revision 13, 21g/8s/9c, slot `slot-1`, generation `slot.de41559b-4919-4a52-9103-034112c1b8b5`, artifact `artifact.9059793a-6c85-4f72-bafd-623d34a3c16c`. |
| `world-u1d-independent-browser-qa.py --order soundings` | Soundings-first without prior W1. Recovered the uncertain report outcome through exit and ordinary reopen; W1 then paid once. Revision 11, 21g/8s/9c, `slot-1`, generation `slot.8f652830-9f96-4890-a1d4-4bc24bfa9188`, artifact `artifact.5913756d-8498-447d-b8e4-9a33d8112d4c`. |
| `world-u1d-independent-browser-qa.py --order suspension` | The same accepted W1 assignment suspended during active Soundings and resumed after turn-in. Revision 11, 21g/8s/9c, `slot-1`, generation `slot.43a6141d-2cf8-40dd-ab16-d56f480ac43a`, artifact `artifact.3f9cf542-69ef-441e-a7b7-31771b6b9005`. |
| `world-clear-quay-browser-qa.py` | Both payment orders reached 21g/8s/9c at revisions 13 and 11. Contextual discovery, focus, read-only decline and discard passed. A separate Classic profile created an ordinary account-slot campaign with no World association. |
| `world-gameplay-save-browser-qa.py` (P5) | Separate Classic, actual New UI exact/conflicting retry, foreign World denial, abort rollback, stale tab refusal and keyboard controls. Full Soundings at revision 9 and tick 16 with one five-gold payment. Fresh-process sign-in, archive restore and exact Continue, second-account isolation and missing-receipt admission refusal. |
| `world-clear-quay-b4-browser-qa.py` | First W1 eligibility after Soundings, discard, late abort, lost acknowledgement and ordinary reopen, one payment, stale pre-stage refusal and cold restored readback. Revision 11 and 21g/8s/9c on `slot-1`, generation `slot.47742a4e-342d-4238-8886-5e408163a146`, payment `world.save.f5528c60-e198-44d6-a643-a093b4ec7b45`. |

All six driver exits were 0 and all six stderr streams were empty. Inspected light Home at 640×425, the confirmed office report at 844×390, and the pending report at 320×700. The pending view showed the previously confirmed 16g/8s/0c balance alongside the prepared 21g/8s/0c outcome and explicit Save.

### Retained acceptance evidence

The Current Situation, founder, and owner-only browser runs in the [U1-D receipt](u1d-independent-acceptance-checkpoint-2026-12-05.md) are retained on byte-identical production and test trees. Their exact graph-only corruption refusal, V7 reader compatibility, and separate native review and non-World candidate checks still apply. This publication pass reran P5 and B4 for actual caller-level account isolation and corrupt receipt refusal, cold restore, late abort, lost acknowledgement and stale owner recovery. Local Chromium evidence includes a 640×425 CSS viewport equivalent to halving 1280×850 for layout checks. Native browser zoom was outside the tested mechanism.

## Milestone, guardrails and branch disposition

- The runtime now closes the accepted scene-first entry and contextual Soundings interaction loop within the existing DEV-0.7.x band. It includes Home, one contextual office role, at-site survey/report and read-only journal navigation, and confirmed-versus-projected presentation over the original-slot atomic Save contract. The milestone class is primary because this integrates the verified player-facing caller capability.
- FP-001/016/017/021 used authenticated ordinary entry, contextual controls at the actual sites, viewport/focus checks and both payment orders. FP-003/004/005/006 checked exact request and original-slot scope, abort/unknown acknowledgement and stale recovery. FP-011/012/013/014/015/018/019/022 checked byte provenance, raw equality, retained receipts, identified original generations, archive and owner revalidation. FP-007/008/009 checked reviewed ancestry, immutable evidence, plain diff checks and remote SHA readback. FP-002 keeps Game, deployment and further capability decisions separate.
- The isolated U1 lineage and U1-A, U1-C, U1-D and integration preparation refs are reachable from master and held for separate ref/worktree/consumer retirement review. W1 refs and the wider UI design retain their prior triggers. No PR transition or ref retirement was performed.
- Process-control verified eight registered roots gone. Seven browser and startup runners had already exited. The identified Vite server stopped after escalation, and the 41875 listener was absent. Removed the scoped scratch, generated tsbuildinfo and disposable dependency junction, and verified the original dependency target and Wrangler pointer.
- Suggested record commit `docs: record DEV-0.7.7 scene-first gameplay integration`. This run stops at the accepted master checkpoint. Next gameplay or presentation priority requires a separate owner decision.
