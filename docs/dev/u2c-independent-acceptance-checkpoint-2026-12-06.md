# U2-C independent Character and Inventory acceptance

2026-12-06 Eastern. **`U2_C_REPAIR_REQUIRED`**. Unversioned independent acceptance run. Development impact `none`, Game-version impact `none`. DEV-0.7.7 remains master authority. Game `0.1.1-prealpha`, playability `INTEGRATED_LOOP`.

## Exact source and boundaries

- Verified local and remote master `356e6833ed9f97a63d9db52d7536939482d6fd07`; isolated U2-B `5887e241fe55e92fbd509ce3d05339e884d53f3c`; implementation `b528bdfef1b260395c2104c60f365c3cd5e3b9c1`; preparation `57c3930626e21ea7ae91471499ccd902f6a61b33`. Fast-forwarded the single five-file documentation preparation onto the clean existing `codex/u2b-character-inventory-2026-12-06` checkout. U2-B was three commits ahead and zero behind master, with 18 paths in its reviewed range.
- The panel and presenter remained blobs `e5a9bba3938a2a155d2deea618f8f1a25968bc42` and `4a200151afedfafa69465eb43e57ba6a25c6c93b`. The prior focused, shared inspection and ordinary U2 driver blobs remained `eafca4e0537c1ff493b06e74e439040cac951d0f`, `48c2f63e16bb6d74ac48e5d15c2870ad0c9e4771` and `cd16ade95d0012d4532ee0af83b3aebc490c6b9d`. Preserved existing production, test drivers, canonical content, physical owners, source history, schemas, dependency manifests and deployment configuration. [U2-C work order](u2c-independent-acceptance-work-order-2026-12-06.md).
- Inspected 55 worktrees, 235 enumerated refs and 79 open PRs. PRs #49/`a625cea2ac0ff5bfbba111cea724e6ae31aee56f` and #50/`5fc741aa958528fe93c4b2032ce4d47e6a65d5b6` remain a separate native review stack. The prep and implementation branches, the wider UI design and the U1 retention decisions remain traceable. The isolated checkpoint is the commit containing this receipt.

## Focused local gate

| Command or scope | Observed result |
| --- | --- |
| App-relative `node --test --test-concurrency=1 tests/native-character-panel.test.mjs tests/native-clear-quay.test.mjs tests/native-clear-quay-achievements.test.mjs tests/native-reef-return.test.mjs tests/native-selected-gameplay-host.test.mjs tests/native-selected-session-host.test.mjs tests/world-character-panel.test.mjs tests/native-session-item-actions.test.mjs tests/native-gear-action-caller.test.mjs` | 39 passed. |
| Root `node --test tests/unit/first-world-founder-source.test.mjs tests/unit/first-world-a2b-source.test.mjs tests/unit/campaign-persistence-foundation.test.mjs tests/unit/achievements.test.mjs tests/unit/player-soundings-turn-in.test.mjs tests/unit/player-soundings-turn-in-persistence.test.mjs` | 66 passed, including historical V1–V8. |
| `npm run test:coordinate-foundation`, `node scripts/kaelvar-five-region-candidate-audit.mjs --check`, `npm run tool:no-new-hex-dependencies` | 22 passed. Geography remains held. Zero new legacy-hex dependencies across 894 scanned code files at preparation and 895 with the added fixture. |
| Direct V8 and worker verification | V8 43 entries at `sha256:413d9771fbbfbe92ef2cdb917200bd0e35c923700c1583e4ef96d44e1f7db135`, genesis worker 50 byte entries at `sha256:63ba33dc9873ce49e2a2d98ba9744e9e0c45a2ac88ef244212968bb371752437`. W1 historical patch blobs remained `7f7ae2162a9885c98bd277b0a6f823b7a6b354da` and `e905ff52cb638c9306ac97f8ccc257661fe911b6`, with their two path-specific whitespace attributes. |
| `npm run ui:build` | Exit 2, 118 inherited diagnostics, empty stderr. Measured stdout SHA-256 `ce4fe5f44938ab5ce412a17bc4a659447245a2fa2ff02d5f2cafe7ae6c70b6c1` matched the fresh U2-B master baseline. CRLF-normalized `3841584838ce595d98d4d45dff0a0563de54a4ad15dbe9eed5c197ffddc7eb53`. |
| `npm run typecheck:ui:node`, app-relative `node node_modules/vite/bin/vite.js build --outDir ../../.codex-local/u2c-dist --emptyOutDir` | Passed. |
| Python syntax and Git diff | 15 tracked World Python files and the temporary readiness probe parsed. Plain master-range and staged whitespace checks passed. |

## Ordinary authenticated proof

Registered strict loopback `127.0.0.1:41877` in New UI development mode, with a forced Vite optimizer refresh. The readiness runner observed the actual account form and HTTP 200 for the main and optimized React modules. Drivers used installed Chromium with Playwright 1.65.3 and separate disposable profiles.

The nine existing regressions and the independent ordinary driver exited 0 with empty stderr.

The new `world-u2c-independent-browser-qa.py` imported only the pre-U1 `first-world-a3b-ui-browser-qa.py` for account sign-in, World creation and raw IndexedDB reads. Its Character assertions, accessible locators, gameplay interactions and exact request/fault tracing are separate from the shared U2 inspection helper and the U2 regression driver. Read all six views from the retained native snapshot, first with a long name and both themes at 1280×850, 768×980, 375×667, 320×700, 844×390 and 640×425 CSS px. Checked actual labels and values, all occupied and unoccupied slots, detailed skills where retained, trait/effect/modifier rows or absence, keyboard focus, Inventory access from the shell and Character, all visible controls, and no uncaught or duplicate-key errors. Ordinary data came from real founder, work and Soundings owners.

During each of the eight admitted action paths, independent navigation and item inspections kept the raw graph and exact pending request and Save trace equal. Work paid +9 copper and 3600 seconds once after abort and exact retry, and the stale caller was refused. Soundings paid +5 gold once despite a lost acknowledgement and browsing before exact retry. The reopened and freshly restored Character displayed the exact retained data at revision 13 and 21g/8s/9c, original `slot-1` generation `slot.35d232bd-dc0b-401f-b300-7a699611b738`, artifact `artifact.e876a688-daa1-49c7-83cc-d716e14b323e`, publication `world.save.2956c26e-857c-408a-a595-26f8fc4c7480`.

| Fresh regression driver | Result |
| --- | --- |
| U1-D independent work, Soundings-first and suspension | All passed. Work revision 13, artifact `artifact.0746486e-e3ce-4bae-871c-03937123daf9`, original generation `slot.6b9e4f3b-9bf2-4816-96ee-2ae3a59017e3`. Soundings-first and suspension both reached revision 11, original generations `slot.0b077eb1-d865-491a-b857-10a50a12544b` and `slot.d70a525a-7fa4-4769-9399-0e80b8f3a21f`. All ended at 21g/8s/9c. |
| Current Situation | Passed Home, both themes, pane mutation suppression, guarded retries for all five action kinds, cold and authenticated archive readback, and distinct native Save policies. Final revision 11, artifact `artifact.6f2d959e-3ea9-46ab-a315-60362d106506`, publication `world.save.81a2a569-7771-4011-a517-e6ff46ae3403`. |
| Focused U2 ordinary and native-only | Both passed. Ordinary finished revision 11 at 21g/8s/9c, original generation `slot.b64baa5d-bfab-47b4-b473-0d83bc2b5d69`. Non-World selected candidate moved the Short Bow. The existing isolated native item-owner fixture exercised Unequip, Equip and Use, while native review remained read-only. |
| W1 ordinary, P5 and B4 | All passed. W1 both payment orders and separate Classic. P5 original readback, conflicts, lost/abort recovery, authenticated archives and account isolation. B4 late abort, lost acknowledgement, stale refusal and cold archive recovery with original generation `slot.f3e283d8-91fd-4307-add2-2c3f55d5b75e` and payment `world.save.d0eacb06-2d84-4d55-8e4b-a12c58c435c6`. |

Ordinary results retained the distinct, untouched U1-D founder and owner-only proofs for corruption and route controls. Actual images inspected included 320px light and dark Inventory with the long founder name, 844×390 Inventory, the 844×390 pending report with a 16g/8s/9c confirmed balance and 21g/8s/9c projected balance, and both failing constructed views. The 640×425 check used CSS viewport equivalence. Native browser zoom and cross-browser coverage were outside the measured evidence.

## Constructed component proof

The independent constructed case reproduced **U2_C_REPAIR_REQUIRED** on the exact native snapshot and production presenter. The existing validator admitted the fixture, and the real panel rendered it in Chromium. The snapshot was frozen and remained byte-identical. The fixture had no authenticated account, IndexedDB state, or owner writes.

| Retained record | Required ordinary display | Observed |
| --- | --- | --- |
| Bag display label `Field Satchel (1/2)` | Exact bag label in the row, accessible Inspect name, and selected item details | Replaced with `Unnamed bag` for both Arming Sword and Bread Loaf. Durability stayed 53% and stack quantity stayed 13. |
| Resource modifier `Survey Watch (1/2)`, expiry 12 | Exact retained label and expiry, and the same label for the retained effect that references the modifier ID | Replaced with `Unknown resource modifier` in both Effects and Resource modifiers. Expiry 12 stayed visible. |

The source is `recordedLabel` in `apps/rpg-ui/src/game-shell/worldCharacterPresentation.ts`, lines 68–70 on the reviewed blob. Its identifier heuristic rejects any slash followed by a letter or digit, including the ordinary `/2` punctuation in both display labels. The bag join and modifier join both use this function. Authored effect ID/slug/name matches and the valid apostrophe label `Sailor's Rest` rendered correctly. A deliberately identifier-only modifier still produced its neutral unknown label. This is a display defect on admitted data. It requires a bounded presentation repair with exact label retention and a repeat of independent acceptance.

The fixture also verified two separate worn swords, carried same-name items with three ordinal buttons across two bags sharing a label, exact separate stacks including overflow, keyboard selection of first and second records, all 38 positions and 36 unoccupied states, exact zero and large coin quantities, rank ties and full recorded progression including zero values, known/unknown traits, and empty condition data. The native validator rejected a distinct missing-bag corruption before render. The first fixture run hit a missing favicon from the temporary HTML. Adding an inline empty favicon isolated the failing label assertions on repeat.

To reproduce, use the existing local New UI Vite configuration on a registered strict loopback port. Create the temporary `apps/rpg-ui/.u2c-character-component.html` file with the content below, then run `python apps/rpg-ui/tests/world-u2c-component-browser-qa.py http://127.0.0.1:41877` with Playwright, `CHROMIUM_EXECUTABLE` and matching `LINEAGE_TASK_OWNED_ORIGIN`. The current checkpoint exits 1 on the listed label assertions. Remove the temporary page when done.

```html
<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="icon" href="data:,"><title>U2-C component-only fixture</title></head><body><div id="root"></div><script type="module" src="/tests/fixtures/world-u2c-character-component.tsx"></script></body></html>
```

## Guardrails, handoff and cleanup

FP-001/016/017/021 used actual caller routes and separately identified component-only validation. FP-003/004/005/006/012/018 exercised exact retained scopes, abort, lost acknowledgement, stale refusal and restored original generations. FP-011/013/014/015/019/022 preserved native validation, owner/source pins, retained capabilities and authority boundaries. FP-007/008/009 verified source custody, historical evidence and exact branch publication. FP-002 kept milestone and integration authority separate.

The independent fixtures and drivers were committed as `53776c6b47e826ec5516546d5f71e7acd62b3e89`. This documentation checkpoint records the repair requirement on the existing isolated branch. A separately authorized presentation repair and exact-head independent repeat are the next eligible work. Master, development milestone, World item authority and deployment preserve their current gates.

Process-control verified 14 registered roots closed. Thirteen browser and readiness runners had exited. Vite stopped after escalation and the 41877 listener was absent. Removed the temporary HTML, builds, scratch, dependency junction and tsbuildinfo. The original dependency target and ignored Wrangler pointer were preserved. Pointer SHA-256 `568e64df708db1aab4d2f625c38f8d590251e28ea783e073d6d1d03f5d0f00cb` matched and the isolated pointer returned to absence.
