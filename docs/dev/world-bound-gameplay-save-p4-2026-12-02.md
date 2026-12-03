# DEV-0.7.5 — World-linked gameplay Save and resume

2026-12-02 · `WORLD_FOUNDER_P4_ACCEPTED_LOCAL_SAVE_RESUME / P5_PENDING` · Primary development milestone with no parent · Development impact `advances_current_band` · Game `0.1.1-prealpha`, posture `INTEGRATED_LOOP`, game-version impact `none`

Runtime `e52a04b88ebe0595c074e0bf690b7ec82b9f5329` on `master`, based on synchronized `235b259e1ad038a40593b1aa9c2fae84201e1451`. The runtime commit inventories the owner, New UI, source manifest and focused harness changes. This receipt, the current handoffs, the proposal and the README record the accepted boundary.

## Contract checkpoint

P4 uses the retained manual founder slot for one linear Soundings journey. The World owner replays each requested quest, travel, survey or turn-in command from the exact published head. One staged command can be saved at a time. The existing native artifact publisher and descendant owner validate and commit the result. The World-linked transaction also completes the account consumers before advancing the playable World head. The first-publication intent remains immutable and the compact v2 genesis stays separate.

The playable head gains a version 2 representation only on first progression. Version 1 empty, prepared and published heads remain readable. Each successful Save advances the campaign and World together; the clock derives from accepted simulation ticks at 24 ticks per day. An exact current-head retry returns the accepted publication. An older or conflicting request cannot overwrite the current head. Quick Save, cross-slot publication, unrelated actions and retirement are outside this package.

## Implementation evidence

- World-bound input consists of an approved command, a stable Save identifier and the exact World, Character, artifact, publication and account revision observed at admission. The owner replays native commands before the transaction and compares the same source inside it. Survey and turn-in use their existing request namespaces with the stable Save UUID.
- The transaction records the existing version 8 native artifact and descendant recovery, completes the established account consumers, and updates the campaign control, original manual slot address and version 2 playable World head. Resume validates the current World binding and existing descendant chain before returning the ready snapshot. The roster reflects the accepted location, tick and Soundings journal status.
- Source pin verification retains the historical v6 owner, config and founder contract bytes. The v7 World source fingerprint is `sha256:c80c28b2e5be72d564f833f386ac12fe55410fece0461add444e9ca5a2b18de9`.

## Acceptance evidence

- The [P4 Chromium harness](../../apps/rpg-ui/tests/world-gameplay-save-browser-qa.py) passed on the normal local New UI development entry. It created an account, World and founder, accepted Soundings, traveled from Starfall Port to Ashen Reef, saved four survey shifts, returned to Starfall and turned in the quest. Eight manual Saves advanced World revision 1 to 9 and the durable clock to tick 16 (57,600 elapsed in-world seconds). One five-gold payment reached the wallet. The roster displayed Harbormaster’s Office, tick 16 and the completed journal state.
- The harness closed Chromium and opened a fresh process with the same disposable profile and origin. Authentication, World selection, Character selection and Continue loaded `artifact.9d268ad1-19ab-472e-bcfb-065b335d49e8`. All inspected durable records matched the accepted graph, including the original slot, current artifact and campaign publication, version 2 World head, immutable genesis and first-publication intent, and 37 unique account-consumer records. The progressed graph also passed archive export validation.
- Injected transaction aborts at the final World-head write left the inspected graph unchanged, including on the reward Save. An exact request retry returned the same accepted publication. A changed payload under that identifier, a foreign World and a stale competing tab were rejected. The retry and fresh resume retained one five-gold payment.
- The P3 founder recovery and fresh-process browser regression and the compiled Classic browser smoke passed. `node --test tests/unit/first-world-founder-source.test.mjs tests/unit/first-world-a2b-source.test.mjs tests/unit/campaign-persistence-foundation.test.mjs` passed all 37 cases. Direct Vite build, Node-config typecheck and Git whitespace checks passed. UI typecheck reported the inherited 118 diagnostics with no touched-path diagnostics. P4 did not repeat the full validation matrix or restore a progressed archive.

## Verification guardrails

- `FP-001`, `FP-017` and `FP-021` are covered by the normal local UI journey from account creation through quest acquisition, payment and cold resume. `FP-009` is covered by the synchronized base, verified runtime and separate documentation checkpoint.
- `FP-004`, `FP-005` and `FP-012` are covered by full inspected graph comparison after late abort, same-request retry, conflicting request rejection, competing-tab rejection, unique consumers and reward readback. `FP-006` is covered by stale-tab rejection and exact latest-head resume.
- `FP-011`, `FP-014` and `FP-015` are covered by the nested source pins, owner replay, World binding and tick-derived clock. `FP-018` is addressed at the owner write boundary by the authentication lifecycle/generation check and validated through fresh authentication and wrong-World rejection. `FP-019` is addressed by recognizing the progressed head in graph validation, including archive export. A progressed-World erasure exercise was outside this P4 browser pass.

## Branches and next package

Master was synchronized before the change and checked again before the runtime commit. Open PR inventory and retention triggers are in the [branch register](branch-disposition-register.md). No non-default branch or PR was integrated or removed. Both task process sessions were stopped. Registered server PIDs and loopback listeners were clear after validation.

[P5 integrated acceptance](../design/world-bound-character-and-first-playable-publication-proposal-2026-12-02.md#p5-focused-acceptance-and-consolidation) is the next package. P4 acceptance is for the normal local New UI Soundings route and its original manual slot. Hosted activation, broader gameplay and Game-version promotion remain separate.
