# U3-C — Independent contextual interaction and journal review

2026-12-07 Eastern. **U3_C_REPAIR_REQUIRED**. Unversioned under DEV-0.7.8 - World Character and Inventory Inspection. Development and Game-version impact `none`. Game `0.1.1-prealpha`, playability `INTEGRATED_LOOP`.

| Boundary | Exact identity |
| --- | --- |
| Accepted master | `0dbf9e6644dd9f2c70703a6a5801a301cc776657` |
| Combined tested implementation | `489b9fbce9980e32bef46ecc20895d4da074c531` |
| Published B2 checkpoint | `43c4fe3d23fbb8d8bfbc8b980b7a8faac4eb5fc1` |
| Reviewed U3-C preparation | `612abaa83107c54b75ebef016e1f39471c60c017` |
| Independent test-only checkpoint | `4702da84f1f02d26812244779bc57626d7df45f5` |

Reused the existing clean isolated U3 worktree. Local Git and Connector agreed that six preparation commits and six paths were documentation-only, with zero behind. Reconciled by ordinary fast-forward and verified the full non-doc preparation delta was byte-identical to the accepted combined B1/B2 implementation. Confirmed exact B1/B2 scene, journal, preview, hosts, owner replay, Character presentation and existing test custody. Reviewed 55 worktrees, 245 refs and 79 open PRs, with no U3 integration PR. Existing U3 preparations remain provenance references for the next separate review. U1/U2 retention, native #49/#50 and wider design retain their earlier triggers. [Work order](u3c-independent-acceptance-work-order-2026-12-07.md) · [Held downstream packet](evidence/u3-post-b2-downstream-prework-2026-12-07.md).

## Independent proof and scope

The test-only component entry and two new browser probes are separate from prior implementer coverage. The ordinary probe imports only pre-U1 account/World creation and raw IndexedDB reads. New locators derive outcomes from the approved W1 terms, retained journal and survey data, exact actual controls, and original owner requests. The interactive fixture has no account or Save owner. It labels constructed journal records as presentation cases and separately challenges the real native validator with a valid native baseline and its physically malformed clone.

### Repair required — one Clear Quay occurrence appears twice

On the exact combined runtime in a fresh authenticated profile, create an ordinary Starfall founder. Open Duty Harbormaster → A Clear Quay → Accept assignment → Save. Open Quests and select All records, then Active. Return Home, stage Withdraw before work without saving, and repeat both filters. All four observations show two cards for the same occurrence. The commitment card says “A Clear Quay · Accepted assignment.” and offers “View current surroundings”. The second says “A Clear Quay” and “Active · Accepted” and repeats the assignment summary. The independent assertion expects one rendered commitment in each observation, with the confirmed accepted state retained until Save.

The underlying slot-1 World revision was 2, publication `world.save.c63c8d5d-8344-4121-a372-2a90506e3223`. The native accepted record and the one retained journal projection share occurrence `quest.starfall_clear_quay.49d2ffbf87291080dda73a9cf36ab1d25cc03083ccef080ca6e7e34e7f327f63`. Every filter observation re-read the exact unchanged persistence graph. The staged withdrawal preserves that one accepted native occurrence and shows “Withdrawal prepared, not saved” above both cards. The registered test `--check-work-identity` exited 1 at the exact cardinality assertion. The browser screenshots and raw evidence are retained locally in the SHA-256 manifest. This is duplicate presentation of one assignment, with no duplicate retained assignment or additional payout observed.

The World journal renders its separate commitment card and maps the native work projection again as a generic quest. Source comparison confirms that master already used both rows in its unfiltered view. U3-B2 exposes both under the new Active filter and during a pending withdrawal. The work order requires no duplicate confirmed entry. A separate repair should represent the occurrence once in the World journal while preserving retained facts, raw owner records, links, and confirmed/pending behavior. Runtime and established tests remain byte-identical.

### Other independent results

The independent renderer passed in a separate Chromium run. All six filters, exact order and navigation inventory, blank and punctuated labels, long title, Failed, neutral Unknown, duplicate Soundings without links, genuine native rejection of corrupt gear, all constructed Clear Quay states, mounted filter selection and default on remount passed. Confirmed state remained separate from the global preview. The frozen fixtures stayed unchanged and no account or owner writes occurred.

The ordinary authenticated run passed on a fresh profile with no injected gameplay. Direct keyboard and visual checks at 1280×850, 768×980, 375×667, 320×700, 844×390 and 640×425 in dark and light checked the journal and Current Situation. Reviewed screenshots included the known offer with the long founder name, the work detail, report with four confirmed shifts, and an empty Failed filter with the visible unresolved global preview and original-slot Save. After genuine work acceptance, withdrawal, reacceptance and payment, the player accepted Soundings, travelled out, completed four surveys, returned, and submitted. All eight pending paths preserved the confirmed journal classification, clock, wallet, skill ranks, Character views, exact pending request and persistence graph while browsing. The ordinary run verified abort rollback and exact retry, stale second-tab refusal, known discard, lost report acknowledgement and exact retry, authenticated cold continuation and archive restore. One payment per owner led to 21g/8s/9c on `slot-1`, revision 13, generation `slot.583c2596-0c4d-4914-8b31-b2cb179a7298`, artifact `artifact.6006bf0b-f028-4e93-8637-8c18523fb537`, publication `world.save.628ff5e1-d46b-48fe-9185-c77619996af4`.

The first renderer run matched two accessible group names until scoped exactly. Initial ordinary attempts exposed test-only mount and data-shape assumptions, the unsynchronized “Accepted” label in the new oracle, and a misspelled keyword in the two final journal calls. The final browser probe waits for the mounted controls, compares equivalent types, asserts the established synchronized “Tracked” status and uses the correct keyword. Fresh final renderer and ordinary runs exited 0 with empty stderr. Failed attempt logs are retained. The separate exact journal-cardinality expectation remains failing and unchanged.

Run the probes serially on the same strict loopback New UI Vite origin with the dependency and disposal procedures in the work order. Set `LINEAGE_TASK_OWNED_ORIGIN` and `CHROMIUM_EXECUTABLE`. Pass the exact origin as the first positional argument. Use the ordinary driver without a second argument for the full flow and with `--check-work-identity` for the minimal Clear Quay occurrence check. To serve the renderer-only probe, temporarily place the following fixture route in the Vite app root as `.u3c-journal-component.html` and remove it after the run.

```html
<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="icon" href="data:,"><title>U3-C renderer-only review</title></head>
<body><div id="root"></div>
<script type="module" src="/tests/fixtures/world-u3c-journal-component.tsx"></script>
</body>
</html>
```

## Established fresh regression and source gate

All 136 established focused tests passed (48 serial app, 66 root including V1–V8, 22 coordinate). The 43-entry V8 source pack fingerprint was `sha256:413d9771fbbfbe92ef2cdb917200bd0e35c923700c1583e4ef96d44e1f7db135` and the 50-entry worker fingerprint was `sha256:63ba33dc9873ce49e2a2d98ba9744e9e0c45a2ac88ef244212968bb371752437`. Held geography and no-new-hex gates passed. Both W1 patch blobs `7f7ae2162a9885c98bd277b0a6f823b7a6b354da` and `e905ff52cb638c9306ac97f8ccc257661fe911b6` and the existing path-specific whitespace attributes remained exact.

Fresh Node config typecheck, direct Vite production build and Python syntax passed. Both full UI builds exited 2 with 118 inherited diagnostics and empty stderr. The exact full stdout SHA-256 was `ce4fe5f44938ab5ce412a17bc4a659447245a2fa2ff02d5f2cafe7ae6c70b6c1`, CRLF-normalized `3841584838ce595d98d4d45dff0a0563de54a4ad15dbe9eed5c197ffddc7eb53`; path, code, message, continuation and multiplicities matched. Exact stdout/stderr and diagnostic inventory preserved at `C:/Codex/EoL/.codex-local/u3c-diagnostics-2026-12-07`. The previously published inventory remains unchanged. [B1 diagnostic inventory](evidence/u3b1-typecheck-diagnostics-2026-12-07.json).

All nine prescribed serial browser regression invocations exited 0 with empty stderr. U1-D ran work first, Soundings first, and work suspension as separate invocations. Current Situation covered the scene entry, two themes and six sizes, pending suppression, and cold and archive restoration. The U2 independent authenticated ordinary and the focused U2 browser retained all Character views and the original slot. The W1 driver completed both payment orders and a separate Classic profile. P5 established the ordinary caller, exact and conflicting retry, rollback, stale refusal, cold continuation and archive checks. B4 independently covered work gating, discard, stale-before-stage refusal and exact recovery. Both payment orders finished at 21g/8s/9c on `slot-1`. These are fresh established regressions, separate from the new independent probes.

Native-only and U2-independent component evidence is retained for the unchanged actual selected non-World gear movement, read-only native, and separate Unequip/Equip/Use fixture scopes. Historical founder and owner-only graph/corruption/old-reader proof remains applicable to unchanged scopes. No browser overlap. Used registered strict `http://127.0.0.1:41879` New UI, forced optimizer, disposable profiles, and verified account form and HTTP 200 entry/optimized React. Node 24.14.1, npm 11.11.0, Vite 8.0.0, Python 3.14.3, Playwright 1.65.3, Chromium 158.0.8127.108. Responsive evidence covers CSS viewports. Other browsers, native zoom, hosted operation and complete accessibility certification are outside it.

## Guardrails and handoff

FP-001/016/017/021 apply to actual authorized callers, keyboard/focus, and separate renderer/ordinary proof. FP-003/004/005/006/012/018 apply to pending intent and original slot, exact retry and readback, stale refusal and archive custody. FP-011/013/014/015/019/022 apply to native refusal, existing owner validation and evidence preservation. FP-007/008/009 cover additive preparation, protected scope, staged/full diff and exact remote readback. FP-002 separates independent local acceptance, master integration, milestone and Game-version decisions.

Cleanup verified 25 registered roots, of which 24 had already exited. The registered Vite server required scoped escalation after graceful termination. No task-owned roots or loopback listener remained. Removed the temporary renderer entry, two verified junctions, isolated generated state and scratch. The original dependency target and ignored Wrangler pointer SHA-256 `568e64df708db1aab4d2f625c38f8d590251e28ea783e073d6d1d03f5d0f00cb` remained exact. Preserved 62 browser evidence files and their SHA-256 manifest in the local ignored evidence directory under `browser/`.

Publish on `codex/u3b1-contextual-interactions-2026-12-07` only. Stop for GPT review of the independent result. Master integration, milestone classification, W2/W3, debt repair, deployment and wider gameplay remain held.
