# W1 master integration blocked on retained patch evidence

2026-12-05 Eastern. **`W1_INTEGRATION_BLOCKED`.** Unversioned integration review. Development and Game-version impacts `none`. Proposed `DEV-0.7.6 - Clear Quay Work and Payment` is held at the master gate. The accepted milestones remain `DEV-0.7.5` and `DEV-0.7.5.1`, game `0.1.1-prealpha`, posture `INTEGRATED_LOOP`. The exact B4 capability retains its independent local acceptance.

## Exact repository state

- Local and live master started at `4029cb2c5cf1f11e6d6a883ececc80a060fef915`. Local and live isolated W1 started at B4 `8fa461206ba5d592d175fa4a7f548593ac79ac4c`, with a clean tracked checkout and preexisting untracked files. The accepted runtime is `db6411fcbc4e7d43531e9db069daf98163e76a61`. Master was the merge base of both B4 and the reviewed candidate.
- The live review branch matched `d859823fb04f9a91f80ba0d58019baac370f005a`. Its five commits add the [work order](evidence/starfall-w1-master-integration-review-2026-12-05.md) (blob `5db38a31e74e00be94eaf6a49c3d20e16347fc81`) and prepend the prompt, handoff, output and branch register. The full preparation-only diff and its whitespace check passed. The isolated local branch fast-forwarded to that exact head with zero changes outside those five documentation paths.
- Master to B4 was 65 ahead and 0 behind with 52 changed paths. The preparation packet recorded 51. The pinned review is 70 ahead and 0 behind with 53 paths. The measured counts come from `git diff --name-only <master>..<head>`. The B4 receipt blob `c45a7b3cfda55287657c0ed2da697709f2f0ffe9` and supplemental driver blob `fd42680066ba993b958c30c3c3bb09017ad9854b` match the packet. B4 to reviewed candidate has no production, test, protected source-history, manifest or build delta. The master delta contains no schema, dependencies, Game-version or deployment changes. Prior UI designs and patches are evidence artifacts.

## Failed master gate

From the repository root:

```text
git diff --check 4029cb2c5cf1f11e6d6a883ececc80a060fef915..d859823fb04f9a91f80ba0d58019baac370f005a
```

Exit **2**. Git reports `trailing whitespace` on eight lines added to the master tree. Each original patch line consists of one byte, `0x20`, the unified-diff context marker for an empty line. The outer master-range diff adds the leading plus sign shown in the failure. `git apply --stat` parsed both original patches successfully.

| Retained B3 artifact | Exact blob at both B4 and the review head | Lines |
| --- | --- | --- |
| [Contextual UI candidate](evidence/starfall-w1b3-contextual-ui-candidate-2026-12-04.patch) | `7f7ae2162a9885c98bd277b0a6f823b7a6b354da` | 11, 54, 118, 120 |
| [Host candidate](evidence/starfall-w1b3-host-candidate-2026-12-04.patch) | `e905ff52cb638c9306ac97f8ccc257661fe911b6` | 123, 131, 158, 162 |

The full check also exits 2 against B4 itself. A diagnostic path exclusion of exactly these two files exits 0 and isolates the reports. The full check is the master gate. The [B3 source candidate receipt](evidence/starfall-w1b3-source-candidate-receipt-2026-12-04.md) pins both exact blobs, so changing whitespace in place would replace documented evidence. The original blobs and both paths were preserved, and the review stopped publication at this gate.

The safe next gate is a separately reviewed evidence-custody change that preserves those original blobs and resolves the full master-range whitespace result, followed by a fresh exact-head integration decision. Keep the independently accepted runtime/test bytes, scope and Game-version ownership intact.

## Independent checks

- The 10-case native/achievement/Reef group and the 66-case historical source, campaign persistence, achievement and Soundings group passed. An initial native attempt passed nine cases and hit sandbox `EPERM` on Vite's untracked config module. The same command passed all ten with permission to write and remove that temporary module.
- The source verifier returned V8 `sha256:413d9771fbbfbe92ef2cdb917200bd0e35c923700c1583e4ef96d44e1f7db135` (43 pins), preserved V1–V7, and verified all 50 genesis worker byte entries under `sha256:63ba33dc9873ce49e2a2d98ba9744e9e0c45a2ac88ef244212968bb371752437`. The added quest is the only catalog delta, six to seven with exact equality for the prior records and metadata. The no-new-hex check reported zero over 889 code files. Node UI-config typecheck passed.
- `npm run ui:build` from the root exited 2. Repeating it in the same checkout with the four exact B2 caller blobs overlaid only in TypeScript's file reader also exited 2. All four overlay reads were verified and both stdout and stderr were byte-identical. Each has 118 TypeScript diagnostics and raw stdout SHA-256 `ce4fe5f44938ab5ce412a17bc4a659447245a2fa2ff02d5f2cafe7ae6c70b6c1`. The CRLF-normalized hash `3841584838ce595d98d4d45dff0a0563de54a4ad15dbe9eed5c197ffddc7eb53` matches the B4 record.
- `node ./node_modules/vite/bin/vite.js build --outDir <disposable output>` from `apps/rpg-ui` exited 0 and emitted the genesis worker content under the accepted fingerprint. The disposable output used its own Wrangler logs and Miniflare registry. The 74-byte ignored deployment pointer was restored from the entry snapshot and verified as SHA-256 `568e64df708db1aab4d2f625c38f8d590251e28ea783e073d6d1d03f5d0f00cb`.
- With local Vite `new-ui-development` on registered strict loopback `http://127.0.0.1:41866` (HTTP 200), fresh Chrome profiles ran Playwright 1.65.3. The unchanged `world-clear-quay-b4-browser-qa.py` exited 0. First discovery after Soundings, both preview discards, late abort, committed-but-unacknowledged Save, stale preview, reward neutrality, all four account consumers and cold archive restoration passed. Revision 11 retained `slot-1` generation `slot.6780c93e-edef-4ce8-ab01-f34794cf1fd9`, payment `world.save.0b556a52-5695-46fd-98ba-faee983eb1ef` and artifact `artifact.ad4de52c-c777-4289-a5b5-44d1502c1243` at `21g/8s/9c`.
- The separate Classic smoke and `world-clear-quay-browser-qa.py --order work-first` ran fresh and exited 0. Classic saved to its ordinary account slot. The New UI drive verified keyboard and focus across five viewport sizes, decline and discard, recovery and a single payment, finishing at revision 13 with `21g/8s/9c` and original-slot artifact `artifact.2aaa03dd-d6d2-424b-ae42-68e24345fe8c`.
- `world-clear-quay-owner-browser-qa.py --order soundings-first` exited 0. Revision 11 stayed on `slot-1`. Cold exact retry and archive restore agreed with the retained receipt. The exact V7 reader accepted the P5-shaped archive and refused the W1-tagged graph. The B4 work-first owner forgeries, destructive graph checks and the separate ordinary Soundings-first browser were retained from the independently accepted byte-identical B4 matrix. The fresh supplemental path also paid Soundings first.

## Closeout and failure patterns

- FP-007/008/009/011/014 applied to exact Git ancestry, full cumulative diff and the pinned B3 evidence. FP-002 keeps the master gate distinct from passing behavioral checks. FP-001/003–006/012/013/015–019/021/022 applied to actual caller entry, owner scope and replay, acknowledgement recovery, duplicate/stale refusal, contextual gating and original-slot and archive readback. The previously accepted destructive and forged-archive matrix remains tied to the same B4 bytes.
- The 79 open repository PRs contained no W1 candidate. The isolated lineage and preparation are held for evidence custody and exact-head master re-review. The earlier B4 preparation and U1 design refs retain their distinct triggers. No PR transition, branch deletion, remote write, hosted deployment or broader activation was performed.
- `StopSession w1-master-review-20261205` verified five task-owned process roots absent, with Vite stopped and the four runners already exited. Loopback was released and task scratch removed. The exact ignored pointer bytes were verified again and the registered worktree count stayed at 53.
- Local closeout adds this receipt and updates the current prompt, handoff, output and branch register. Suggested commit `docs: record blocked exact-head W1 integration`. Verify remote master and the isolated upstream directly. Publication protection was never exercised because the full diff gate had already closed the publication path.
