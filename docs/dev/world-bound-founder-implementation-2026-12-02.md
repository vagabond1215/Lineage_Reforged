# World-bound founder implementation

2026-12-02 · Base `10b7a878` on `master` · Game `0.1.1-prealpha` · `INTEGRATED_LOOP`

## P0 contract and baseline

- Keep the verified compact v2 genesis and creation receipt immutable. Add `worldPlayableHeadsV9` to `lineage.campaigns.epoch1` at DB version 9. The v1 record uses `[accountId, worldInstanceId]`, a `byAccount` index and unique indexes for the nested Character and campaign identities. It contains distinct head, publication intent, Character association and Save binding data in one aggregate. Missing a row for an existing compact genesis is corruption. Version 8 compact genesis rows receive empty heads during the additive upgrade. Legacy full Worlds stay incompatible with this publisher. Archive v3 carries the complete graph. Verified v7 archives remain restorable, with no compact Worlds to seed.
- The aggregate binds lifecycle generation, genesis creation ID, source fingerprint, projection fingerprint and tick-zero clock. World revision zero admits empty or prepared; revision one admits one active founder. The retained publication identifies the native snapshot character, campaign, continuity, immutable artifact and generation, publication and slot generation. P4 must advance both campaign and World heads with the accepted clock in one authenticated CAS. Existing account-slot readers and writers have no World-bound continuation authority.
- The native form maps validated identity and appearance, canonical backstory and starting bundle to the existing creator. Use `region.myridian_chain` → `region.starfall_isle` → `settlement.starfall_port`, backed by `area_template.starfall_port.harbor_approach_v1` in the genesis. The existing ordinary Soundings fixture supplies a legal witness with `backstory.craftsmans_child` and `starting_bundle.traveler`. The site rejects a local backstory without recognized access. The versioned `ordinary-starfall-v1` opening has no mechanical delta. The owner rejects heir sources, nonmanual destinations and draft bonuses.
- Preparation retains one exact native attempt, artifact/control payload and slot generation under the account/World-bound intent before any campaign publication. That write takes the account/lifecycle, genesis/receipt, playable head, slot address and slot-generation fences. Commit uses the existing campaign publisher extension across those stores, campaign attempts, first recovery, terminal fence, and native artifacts, controls, slots and witnesses. Pure first-campaign profile/Legacy consumer projection can run inside the same transaction, so rollback leaves only the prepared intent and a lost acknowledgement is recoverable from one completed receipt and exact graph readback.
- The six commits from `ba28ff4c` to the synchronized base touched only the accepted design, work order and routing docs. No tracked local edits were present; pre-existing untracked worktrees and dependencies were retained. PRs #102–104 are historical; the open branches cover older geography, gameplay and Save work, with no active founder implementation to import. Retained refs need the consumer-specific review in the branch register before any retirement.
- Baseline Node-config typecheck and direct Vite build passed. Broad UI typecheck reported 118 diagnostics. Initial direct focused Node run passed 55/59; four existing harness failures were missing TS-to-JS resolution, JSON loader support or the test-only fake IndexedDB dependency. Native browser checks use the compiled review origin. Broad Node sweep was launched separately for baseline evidence.

Next operation at this checkpoint is the P1 schema, reader, graph validation and archive/lifecycle integration. P2 publication and Chromium acceptance were not run at P0.

## P1 durable playable World authority

- P0 contract committed at `2b7b759c`. Implemented the v9 playable-head family, source/receipt validation, account-generation fence, Classic slot isolation, and the archive/reset/delete graph checks in the clean-epoch owner. Archived the exact historical pinned owner and verifier bytes. Version 8 archives are explicitly refused and the live v8 database upgrades additively.
- P0 broad default Node sweep completed at 3,831 of 3,855 passing. It reported 24 failures across pre-existing engine, presentation, asset and harness cases. This was the broad unit/integration glob with the current default Node loader.
- P1 compiled Chromium passed the empty World, immutable clock, wrong World and generation, archive restore, incompatible format, missing head, missing creation receipt, and corrupt-graph deletion denial checks. Direct review build, focused source pins (4/4), and diff check passed. Broad UI diagnostics remained at 118.
- P1 is committed at `2b40de3e9100df33d3f1411ba89f61bb0d9dc8ee`. Its next operation was P2 prepared candidate and same-transaction native publication and consumer completion.

## P2 atomic founder publication

`WORLD_FOUNDER_P0_P2_ACCEPTED_OWNER_PATH / P3_P5_PENDING`. Primary milestone `DEV-0.7.3 - World-bound founder publication`. Development impact `advances_current_band`. Game-version impact `none`. Canonical base `10b7a8788eda9de1ed237ebfe27192432a9459ad`; verified P2 runtime and harness `571ede4f82a045c33c8b9391cab6eb5a2dd37587` on `master`.

The owner retains the normalized form and exact candidate before any native save is admitted. One IndexedDB transaction publishes the World revision, Character association, native attempt and recovery, artifact, control, Save address, active slot generation and completed account consumers. The existing campaign publisher and consumer projection own their existing checks. The World clock is still at genesis and the native snapshot is at tick zero. Exact retries read the recorded receipt. Classic account-slot entry rejects the bound campaign until World-backed gameplay admission is implemented.

### Accepted disposable browser receipt

| Authority | Accepted identity |
| --- | --- |
| Account and lifecycle | `founder-main`, generation 1 |
| World and genesis | `world.instance.founder.main`, revision 1, creation intent `world.create.founder.main` |
| Entry | `world.founder.main`, `ordinary-starfall-v1`, `settlement.starfall_port` |
| Character | `character.e37d089e-b056-4479-b5b2-1c243e8a7961` |
| Campaign and continuity | `campaign.62f23bff-2a0d-478b-8e86-dc586208db4d`, `continuity.46045b05-e78d-4405-81ef-2f5053c808a4`, revision 1 |
| Native attempt | `new_campaign_attempt.b6b2e89a-f57f-40c0-9581-9cea43aaab6c` |
| Save format and address | `lineage.save_snapshot.v3`, `slot-1`, `slot.1fd57794-f52b-4560-87e9-6120a62a09e7` |
| Artifact and generation | `artifact.de5db7fb-5507-4b1d-afb5-023d5fa78242`, `generation.a03d8bd8-060d-4c06-b3dc-259a454826b1` |
| Publication | `publication.cb1dbd12-59b3-48dc-a431-54826a046952` |
| Applied consumers | `active_history`, `account_achievements`, `legacy_rewards`, `last_played`, `preparation_consumption` |
| Genesis source | `sha256:90d19ed5fa6f9c06bc093d6f775b65a5b69ad12b66a40362bd42a3bf948cfe33` |
| Genesis projection | `sha256:9d53637185c5e6e69649177619269bc7fedac55c91fd83b2428563fd44aba062` |

### Validation and boundaries

- [Compiled Chromium owner harness](../../apps/rpg-ui/tests/world-founder-browser-qa.py) passed at one loopback origin across fresh launches of a disposable persistent profile. It proved v8-to-v9 compact World upgrade, archive restore, missing and incompatible authority, legal native input and exact catalog starter quantities, two-tab competing intents and concurrent exact completion, early abort and late quota injection, stale scope and credential revocation, occupied Save denial, duplicate association rejection, corrupt or orphaned graph denial, preserved five consumer receipts, repeatable committed readback, reset and deletion. Quota was injected near the final World write after the account and campaign writes in the same transaction. The full graph matched its prepared state after rollback. The final browser process read the same receipt before deleting its disposable account.
- The retained compiled Classic application test created an ordinary campaign, entered gameplay and left the World stores empty. The compiled review harness directly called the owner. The selected New UI creation and gameplay entry remain P3.
- Focused Node verification passed 75/75 with the Node transform flag and a disposable test loader for the repository's TypeScript/JSON imports and optional fake IndexedDB fixture. The default-loader unit/integration sweep moved from 3,831/3,855 to 3,832/3,856 with the same 24 failures. Direct review and ordinary Vite builds and Node-config typecheck passed. The broad UI check remains at the identical 118 normalized diagnostics. Source pin verification, no-new-hex check and Git diff checks passed. The v5 build fingerprint is `sha256:ad47a4ecdbe2bf4acaac5dafef45d16105b310f68b0fa1e004a1f6b15223a777`.
- FP-001 and FP-017 are covered at the compiled owner and Classic caller boundaries. FP-002 and FP-003 keep the UI and parent playability gates open. FP-004, FP-005 and FP-012 are covered by competing writes, rollback, reload and exact receipt retry. FP-009 anchors the exact base and runtime. FP-011, FP-013 and FP-014 are covered by source pins, the immutable genesis, the executable native builder and graph checks. FP-018 and FP-019 are covered by revocation, generation reset, destructive preflight and coherent deletion.
- Source commits are the P0 baseline, P1 World authority and P2 native founder commits. See the [branch register](branch-disposition-register.md) for live overlap review. Deployment and Game-version promotion remain outside the package.
- The disposable browser contexts closed, all four registered validation servers stopped, and every recorded server PID and loopback listener was absent after cleanup.

The [P3 entry receipt](world-bound-founder-entry-p3-2026-12-02.md) records completed selected-World roster, creator and gameplay entry. P4 owns World-linked gameplay Save/resume and clock advancement. P5 owns integrated New UI acceptance.
