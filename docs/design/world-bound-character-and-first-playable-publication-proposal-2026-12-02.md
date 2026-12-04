# Proposal: World-bound Character, first playable campaign, and Save/resume

**Prepared** 2026-12-02 · **Repository** `vagabond1215/Lineage_Reforged` · **Proposal source** `ba28ff4cb2d63b3e83ab00931facaea1abd5d9d2` · **Game** `0.1.1-prealpha`, `INTEGRATED_LOOP` through Classic.

**Implementation update** `WORLD_FOUNDER_P4_ACCEPTED_LOCAL_SAVE_RESUME / P5_PENDING`. The [publication receipt](../dev/world-bound-founder-implementation-2026-12-02.md) records the actual schema, Starfall locality and first publication. The [P3 receipt](../dev/world-bound-founder-entry-p3-2026-12-02.md) records normal local entry and recovery. The [P4 receipt](../dev/world-bound-gameplay-save-p4-2026-12-02.md) records the supported Soundings journey, atomic original-slot Save and exact cold resume. P5 owns integrated acceptance.

## Owner decision record (2026-12-02)

The owner explicitly accepted all three proposed product defaults: **(1)** restrict initial playable geography to one verified supported Starfall locality; **(2)** permit one active playable founder/POV per Individual World initially, without foreclosing later terminal/heir history; **(3)** allow the first ordinary World Entry choice to remain reversible, editorial and pre-publication, without mandatory mechanical effects. Retain truthful unsupported-feature states, the disposable experimental-data posture and the deferred gameplay expansion scope. These three questions are resolved; do not ask them again.

The owner authorized the [P0–P2 work order](../dev/codex-world-bound-founder-publication-work-order-2026-12-02.md). P3 connected the publication owner to the normal local New UI. P4 advanced the playable World and campaign through the bounded Soundings journey. P5 integrated acceptance is next.

## 1. Executive decision

**Build one real, account-owned Individual World → founder Character → native campaign/Save → existing gameplay → reload path.** Do it on the consolidated New UI mainline, using existing World genesis and native-v3/epoch campaign machinery. Do **not** reopen a parallel standalone UI, rebuild the simulation engines, or preserve disposable experimental account/Save formats at the expense of this work.

Make the *new* World-bound character association its own versioned authority. The current compact World pilot is deliberately immutable at World revision zero with empty Character/Save associations; merely enabling the UI's disabled button would bypass that contract. The first implementation must evolve a single authoritative World head and bind a genuine campaign head, character identity, and Save address to it, or reject the operation.

**Player-observable acceptance sentence:** On a clean local account, create a World, finish a legal founder and ordinary opening, enter the existing game with that precise World and Character, perform an authoritative action, Save, close/restart the browser, reauthenticate, choose the same World/Character, and resume the exact accepted state without new World creation, rerolling, double rewards, or cross-account leakage.

## 2. Verified starting facts versus proposals

| Current source fact on inspected `master` | Implication |
| --- | --- |
| [`EpochApp.tsx`](../../apps/rpg-ui/src/EpochApp.tsx) creates, lists, and reopens an authenticated World under a **compiled loopback `world-owner-review`** mode. Normal `new-ui-development` is a presentation default, not yet this durable owner. | Keep a testable local boundary until the new owner is proven; then integrate that verified route into ordinary local New UI development. |
| [`WorldCharactersScreen.tsx`](../../apps/rpg-ui/src/game-shell/components/WorldCharactersScreen.tsx) renders the exact selected World name/ID and a **No characters in this World** card. | Replace this empty-only view with owner-read roster states, not a table of global Save slots. |
| [`SelectedWorldCreator.tsx`](../../apps/rpg-ui/src/game-shell/components/SelectedWorldCreator.tsx) has an eight-stage presentation and narrative draft but no publication callback. It explicitly disables final **Create Character** and says starting skills, grants and Save are pending. | Reconcile its selected inputs with the actual supported campaign form; do not promote decorative or unsupported options into stored gameplay effects. |
| [`firstWorldCreationContract.ts`](../../apps/rpg-ui/src/game-shell/firstWorldCreationContract.ts) seeds empty association lists; [`world-source/pilot.ts`](../../apps/rpg-ui/src/game-shell/world-source/pilot.ts) admits compact v2 World genesis only as `CREATED_EMPTY`, World revision zero and **empty lists**; [`firstWorldDurableRegistry.ts`](../../apps/rpg-ui/src/game-shell/firstWorldDurableRegistry.ts) validates legacy genesis likewise. | Do **not** directly mutate genesis/receipt rows or soften old validators. Introduce a separately versioned runtime/head association contract with precise provenance. |
| [`cleanEpochAccountStore.ts`](../../apps/rpg-ui/src/game-shell/cleanEpochAccountStore.ts) uses IndexedDB v8, `worldsV8`/`worldCreationReceiptsV8`, existing campaigns, controls, artifacts, slots, lifecycle and recovery stores; the World pilot is capped to one World/account. | Extend the *existing* account/IndexedDB transaction owner; do not create another DB authority or infer Worlds from slot addresses. |
| [`cleanEpochFirstCampaignAdapter.ts`](../../apps/rpg-ui/src/game-shell/cleanEpochFirstCampaignAdapter.ts) builds first campaigns; [`nativeNewGameSnapshot.ts`](../../apps/rpg-ui/src/game-shell/nativeNewGameSnapshot.ts) creates a native-v3 candidate; [`nativeSelectedSession.ts`](../../apps/rpg-ui/src/game-shell/nativeSelectedSession.ts) and [`nativeSelectedGameplay.ts`](../../apps/rpg-ui/src/game-shell/nativeSelectedGameplay.ts) already implement guarded selected gameplay/save operations. Current Classic `createCampaign` takes no retained World identity. | Reuse the engine and artifact publisher. Add an authorized World-bound publication API; never create an account-slot campaign first and attach a World afterward. |
| [Playability calibration](../dev/playability-posture-and-version-calibration.md) accepts a Classic Soundings quest/travel/survey/turn-in/Save/restart loop. | The initial experience should *reach this existing gameplay*, not wait for broad combat, crafting, NPC, or Living World systems. |

**Existing design authorities:** [World-first entry, modes, owner requirements](first-world-player-first-world-creator-and-library-implementation-gate-2026-11-17.md), [Welcome/World/Character owner plan](welcome-world-library-character-entry-and-loading-plan-2026-11-11.md), [current UI shell and actual creator direction](first-world-contextual-launcher-shell-and-branching-entry-ui-contract-2026-11-17.md), and [selected-World implementation receipt](../dev/ui-selected-world-character-creator-receipt-2026-11-22.md). Dated “PR #104 is held” instructions are superseded for merge status by the [mainline cutover](../dev/development-mainline-cutover-and-cleanup-2026-11-28.md), but the incomplete World-to-Character ownership facts remain true.

## 3. Recommended first-player product scope

| Axis | Recommended initial implementation |
| --- | --- |
| Progression/World mode | One authored **Chronicle / Individual World**, Mortal rules, Normal Stakes, Hardcore Off, no Living World, Persistent mode, climate sliders, procedural continent generation or alternate scenario. |
| Account/World count | Existing **one-World-per-account pilot quota** for this first route. Preserve stable World identity and design indexes for eventual multiple Worlds; do not promise the quota is permanent. |
| Active founder | One new playable founder Character and one active POV in this pilot. An Individual World may later contain terminal/eligible heir records, but do not implement concurrent independent playable actors now. |
| Starting locality | One *actually engine-supported* starting point within the accepted authored Starfall local-area context. Do not accept an arbitrary continent/region/settlement draft as a playable spawn merely because a card can be selected. Keep unsupported choices visibly read-only or reject finalization with a clear reason. |
| Character creator | Preserve the merged **selected-World eight-stage UI** and its validated appearance/identity drafting; map only supported owner-backed fields to the actual native campaign creator. Distinguish visual preview choices from effective abilities/starting grants. |
| World Entry | Support **one ordinary valid opening** and optional reversible A/B editorial choice *before* first publication. No hidden World-Stray/Isekai unlock, terminal bad-ending death, Prestige expenditure or pretend simulation effect. Finalize only after the valid successful entry decision. |
| Save addresses | Allocate **one eligible initial Save destination**, bound to the Character/campaign by stable IDs. A manual/quick Save is an address to that same Character head, **not another character**. Do not overwrite an occupied slot silently. |
| Gameplay | Enter the already accepted gameplay shell, perform at least a real quest acceptance and a time/resource/state-changing action if reachable, then Save and resume. A newly engineered combat loop is not a prerequisite for this first integration package. |
| Experimental data | Clean disposable test profile/origin. No migration of old unassociated Classic Saves to World identities, no attempt to preserve obsolete character fixtures. Still preserve source history and explicit owner integrity. |

## 4. Proposed authority and data contract (engineering design to validate)

Keep the immutable v2 compact World **genesis + creation receipt** as the provenance root. Add a versioned *playable World authority* rather than changing the validated `CREATED_EMPTY` genesis into an unrecognized row. An additive IndexedDB successor version (candidate **v9**, exact schema chosen by the implementer after reviewing all v8 indexes) is preferable to duplicating the entire epoch account DB. No old test-data migration gate is needed; use a disposable origin/profile for new evidence.

Suggested logical records (store names and exact schema below are **proposed**, not extant APIs):

| Logical record | Identity and necessary fields | Owner/invariant |
| --- | --- | --- |
| `WorldPlayableHead` | `accountId`, account lifecycle generation, `worldInstanceId`, `worldHeadRevision`, genesis/source fingerprint, supported immutable rules, current clock/epoch, active `characterId` or null, accepted event/result head | One authoritative head per World; CAS revision. Empty World permitted before first Character. Never regenerate the atlas/economy during read. |
| `WorldCharacterAssociation` | `accountId`, `worldInstanceId`, `characterId`, `campaignId`, `continuityId`, status/eligibility, first-publication receipt/intent ID, current accepted head ID | World-scoped roster identity; never a manual Save slot masquerading as a character. Prevent duplicate/cross-World association of a live campaign. |
| `WorldCampaignSaveBinding` | Same account/World/character/campaign IDs, native-v3 snapshot format or explicitly versioned successor, `artifactId`, `publicationId`, current campaign revision, slot generation/address | Every advertised Resume/Save resolves both the World authority and exact accepted campaign head. No orphan slot or unassociated native snapshot exposed as in-World character. |
| `WorldCharacterPublicationIntent` | Stable `entryIntentId`, digest of normalized creator form, World/genesis/head preconditions, chosen ordinary opening/version, account lifecycle, status `prepared/committed`, accepted IDs and readback receipt | Same-source retry returns exact same identity; changed payload or stale head conflicts. Lost acknowledgments recover from retained receipt. |

**Contract decision before coding:** Whether to embed the World binding inside an explicitly versioned Save envelope or hold the authoritative binding as a sidecar validated against immutable native-v3 artifact bytes. **Recommended initial default:** use an owner-enforced, versioned binding/receipt in the same IndexedDB transaction, retaining native-v3 gameplay compatibility. If the existing v3 validators cannot safely carry/reconstruct all required provenance through export/import and selected Save readers, introduce a cleanly versioned World-bound successor instead of silently adding unsupported snapshot fields.

**Clock rule:** There is one World clock authority. Initial Character publication must not advance time merely by creating a Character or reading a story. For the first time-advancing gameplay command, reconcile its accepted campaign result and the World head's clock/revision through the same authenticated commit protocol. A loaded campaign never silently rerolls or forks World simulation state.

**Account/version rules:** The account's credential session and lifecycle generation, source-pin provenance, exact World genesis, active World head, Save source address, and intended Character binding are checked again *inside* the authoritative transaction. On logout, reset, account change, competing tabs or stale revision, reject without a partial published Character. An account reset/deletion must also handle the new owner families coherently.

## 5. First-publication operation: failure-safe sequence

1. **Read and hold the real scope:** authenticated account+generation; selected `worldInstanceId`, verified seed/projection fingerprint and immutable Individual rules; empty/eligible roster and current World head; choose an unoccupied permitted Save destination. UI only displays this state, it is not authority.
2. **Normalize and validate the Character:** map selected-World creator fields to legal native campaign form, backstory eligibility, supported starting site, skills, equipment/currency grants and no unsupported bonuses. Derive starting state through existing `createNativeNewGameSnapshot`/engine authority. Do not let UI preview stat totals become arbitrary grant inputs.
3. **Prepare the one stable intent:** allocate `entryIntentId` once, fingerprint exact normalized inputs and supported ordinary opening decision; retain the prepared candidate with generated Character/campaign IDs so retries never reroll. Prepare narrative first; rejected/aborted/terminal editorial draft creates no Character, reward or Save.
4. **Commit once within the existing IndexedDB owner:** lock account/lifecycle, World head and all touched campaign/slot/attempt/receipt stores in one `readwrite` transaction. Recheck exact source and expected revisions. Publish the native campaign artifact and control, first Character association, World↔campaign↔Save binding, World head update and durable receipt together. Reuse existing campaign-publication consumer logic with idempotent completion where necessary; never accept `publish Save` followed by an unrelated `attach World` second operation.
5. **Read back before allowing Play:** reopen World and selected campaign from storage, verify exact IDs, artifact bytes/head, account, World, Character, snapshot format, generation and committed intent. Reconcile lost acknowledgments from the same receipt. If any verification fails, show a blocked/recoverable state, **not** “No characters in World” or a new Create invitation.
6. **Enter gameplay from the readback:** construct the existing native selected session and `InGameShell` only from the admitted pair, with no independent `MainMenuScreen` global latest-Save shortcut.

For a first publish that requires existing account/profile side consumers after its core transaction, preserve an explicit pending/recoverable state and re-run the exact same consumers idempotently before marking the roster playable. The implementation must decide this sequencing by inspecting current `CleanEpochFirstCampaignAdapter` and owner transaction calls, not by optimistic UI chaining.

## 6. Save, Resume, and game action boundary

- **Roster read:** World selection yields an owner-backed roster: empty, playable, pending publication, terminal, incompatible, corrupt or blocked are distinct. A row names a real `characterId` with source-backed last location and one accepted campaign head; Save slots/quick Save are nested addresses.
- **Play/Continue:** reauthenticate as needed; read World head and chosen Character binding plus exact campaign control/address in one coherent admission. Refuse another World/account, stale generation, wrong head, wrong format, or orphan/duplicate associations.
- **Gameplay:** use accepted engine commands already exposed by `WorldPanel`, `QuestsPanel`, `ActivityPanel`, `nativeSelectedGameplay.ts`; do not duplicate simulation or fabricate reward/progress text. Authoritative action receipts and time/resource changes remain owned by their engines.
- **Save:** use existing native descendant/persistence mechanics with CAS expected World/campaign revisions and exact source addresses. Commit the new head and the World link/clock consequence coherently. Idempotent retry may not duplicate gold, loot, time, visits, quests, grants or achievements.
- **Resume:** after closing and reopening the browser, choose World then Character. Load the exact retained local state, inventory/grants, location, World clock, history, accepted quest/activity consequences and Save head. Preserve manual/quick Save as addresses, not independent Worlds or People.
- **Switching scope:** Back to Worlds, logout and account change clear transient selection, but never modify retained game data; no stale Continue shortcut across World boundaries.

## 7. Implementation packages (ordered, one consolidated mainline integration)

### P0. Exact baseline and decision record

- Refresh `master`; read full AGENTS/active prompt, v8 owner and native-v3 caller graph, source pins, tests, and clean worktree. Reconcile the proposal with latest owner decisions before touching data. Record typecheck diagnostic baseline and direct Vite/Node acceptance truth.
- Confirm supported Starfall spawn data and existing UI-to-native form mapping, including which selected creator fields do **not** yet affect real gameplay.
- Produce a short locked data-contract decision and table of stores/transaction participants, versioning and rollback, without a parallel prototype sprint.
- **Exit:** no critical unresolved source assumption; testable schema design and explicit supported founder inputs.

### P1. Versioned World playable-head / binding owner

- Implement additive database/schema successor and scoped read/validation APIs for first playable head, Character association, Save binding and creation intents. Extend account reset/delete, archive graph and readback to cover new stores. Preserve immutable `worldsV8` genesis, its creation receipt, source pins and account custody.
- Add negative owner tests for invalid World source, duplicate association, wrong account/gen, corrupt/missing receipt, missing/occupied slot, stale head and conflicting tabs.
- **Exit:** the only mutation path is a transactionally checkable owner, with empty World still valid.

### P2. Atomic founder publication through native campaign owner

- Adapt the real selected-World draft to native-v3 prepared creator input and legal supported starting state, reuse first-campaign publisher and account consumer plans. Add `prepareWorldFounder`/`commitWorldFounder` (illustrative API names) with stable intent and CAS/atomic first publication.
- Same-intent retry, interruption before/after commit, duplicate click, failed validation, and competing tab must neither double-publish nor double-grant. Read back exact World/Character/campaign/Save graph before success.
- **Exit:** a new World contains **one real owner-backed playable founder** and accepted initial head; no UI claim required yet.

### P3. Wire New UI World roster and first playable entry

- Replace fixed empty-only `WorldCharactersScreen` with actual owner-read roster states. Wire selected World Creator's valid Finalize/ordinary Opening to P2, retaining one selected World through back/focus/retry. Explicitly block unsupported draft fields or starts.
- Provide Create, Select, Continue, Back and error/pending states without allowing global Save slot activation to bypass World checks. After P1/P2 browser acceptance, make the proven route available from ordinary local `npm run ui:dev` without a special compiled-only review mode. Keep unsupported hosted/production activation separate.
- **Exit:** local player can create or reopen a World and play a newly finalized Character through the default development UI.

### P4. World-scoped action Save/resume

- Route at least one accepted quest action and one accepted location/time/resource-changing action through existing native selected gameplay. Implement exact World-head and campaign-head Save relation; preserve World revision/clock, account/Character ownership and history.
- Test Save to eligible address, quick Save if exposed, cold restart, logout/login, resume, same-source retry, world-scope rejection and concurrent stale write. Keep alternative Save formats honestly marked unassociated/incompatible.
- **Exit:** the full first-player acceptance sentence in §1 passes without mocks.

### P5. Focused acceptance and consolidation

- Run pure contract tests, IndexedDB transaction/fault injection, Chrome/Chromium with a persistent disposable profile on the **same origin**, restart in a fresh process, creator and gameplay keyboard/focus/320–1280 viewport essentials, and critical regression tests for Classic and exact First World source pins. No need to repeat an unchanged broad screenshot matrix.
- Run Node config typecheck and direct Vite build; record broad `npm run ui:build` actual exit code and compare all diagnostics against the inherited ~118 baseline. **Zero newly introduced unexplained diagnostics** is the minimum development exception, not a green build.
- Commit a bounded receipt with base/final SHA, exact passing/failing commands, real browser path, source fingerprint, failure classification, no hidden test-data migration, and rollout state. Update current handoff/roadmap only where true. No automatic game-version advance.
- **Exit:** an independently inspectable, reproducible first *New UI* gameplay loop on `master`.

**2026-12-03 P5 result.** [Integrated acceptance](../dev/world-bound-gameplay-acceptance-p5-2026-12-03.md) verified the bounded ordinary local New UI World, founder, Soundings, manual Save and cold-resume path. The receipt records the inherited failing UI build and the scope of the acceptance. The next review concerns exact A Clear Quay work-context and physical wallet admission.

## 8. Acceptance matrix (release blockers for this first functional path)

| Test | Required outcome |
| --- | --- |
| Fresh account → Chronicle → Create World → Open → creator → ordinary opening → Play | One World, exactly one Character, one associated native campaign/accepted Save head, actual gameplay; supported rules and start location |
| Close/relaunch in same origin/profile; authenticate; select same World/Character | Exact World/Character/campaign identities, clock, location and starting grants, no re-genesis or new character |
| First real action + Save + cold resume | Visible persisted action outcome, real state/time/resource differences, no duplicated consequences |
| Double Finalize / stable retry / lost success acknowledgement | Same IDs and receipt, one published head, one grant and no extra slot |
| Aborted/failing DB transaction | No orphan Character or Save, no falsely playable roster card; recoverable intent if committed/pending |
| Two tabs / stale World revision / stale Save head | Conflict or safe same-intent retry, no divergent World clock or duplicate publication |
| Sign out, account change, lifecycle reset or re-auth while drafting | Draft invalidated and cannot publish into another account/generation; no cross-account read |
| Wrong World, missing/corrupt World receipt, invalid source fingerprint, incompatible snapshot | Fail closed, distinguish blocked/corrupt/pending from genuinely empty |
| Incomplete, unsupported or invalid start/entry | No Character, artifact, rewards, time advancement or Save |
| Existing Classic account-slot creation on separate disposable profile | Unchanged account-slot path; does not fabricate World association |
| Archive/export/import if supported for new records | New store families and source/readback graph consistent; an unavailable exporter does not silently drop owner records |
| Source/test/build | Source manifests unchanged, target tests pass, no new unexplained TypeScript diagnostics and truthful build status |

## 9. Product questions and recommended defaults

**Owner decision recorded 2026-12-02:** The first three recommendations are explicitly accepted. The remaining recommendations stand as bounded implementation defaults consistent with prior owner direction; technical questions are resolved from source during P0. Historical question wording below is preserved for rationale.

| Question | Recommended default | Requires owner input to proceed? |
| --- | --- | --- |
| **Where may the founder actually begin?** Should the full geography cards be selectable before simulation of every location exists? | **Starfall supported locality only** for this slice. Retain full atlas visuals where informative, disable unsupported spawn options rather than ignore the choice. Expand after actual start-site authority exists. | **OWNER APPROVED (2026-12-02)** |
| **How many new founders may be playable per Individual World initially?** | **One active founder/POV** while proving World binding. Reserve roster/status model for future terminal characters and legitimate heirs. No simultaneous Living World. | **OWNER APPROVED (2026-12-02)** |
| **Must the first ordinary story choice have a mechanical consequence?** | **No for Step 1.** It must be eligible, reversible pre-publication and truthfully editorial. The first real consequential choice belongs to the following gameplay slice. | **OWNER APPROVED (2026-12-02)** |
| **Should unsupported Creator identity/attribute/appearance fields be saved as effective game mechanics?** | **No.** Only accepted native creator fields enter the campaign; unsupported visual choices may be retained as non-authoritative presentation metadata if identity-safe. Never invent stat effects. | Default sufficient, field-by-field source audit required |
| **Do old unassociated test Saves/accounts require import into a new World?** | **No**, per owner clarification. Use clean disposable test account/origin. Keep existing source and Classic fallback, not a migration delivery track. | Already answered |
| **Do we need multiple Worlds, Hardcore, Living World, heir succession or external deployment now?** | **No.** Keep existing one-World pilot quota and feature limits truthful. | Already effectively answered for first slice |
| **Should the first player Save be tied to a visible manual slot?** | **Not in the character library.** Publisher picks an actual eligible destination and tracks it as a Save address; Save controls can expose manual/quick addresses without confusing them with character identity. | Default sufficient |

**Technical questions for Codex to resolve from source, not to bounce to the owner:** exact v9 store/index layout; native-v3-compatible owner binding versus versioned envelope successor; whether first publication's existing account consumer chain needs a pending completion receipt; the first supported Starfall spawn/quest in the native-v3 path; and how the World head's clock/tick and the selected campaign snapshot agree for an advancing command.

## 10. Deliberate exclusions, risk controls and success criterion

- **Out:** full World geography runtime parity beyond selected supported starting locality, multi-World scaling, Living World concurrency, multi-actor simulation, NPC generation, hereditary succession, Prestige, Hardcore, alternative global scenarios, procedural continents, advanced economy, optional comedy/Isekai death sequences, new image production, hosted deployment and obsolete account migration.
- **Highest architectural risk:** accidentally creating two independent World/Save authorities. **Mitigation:** exact account/World/Character/campaign/Save identities checked in the owner transaction and on every read.
- **Highest data-integrity risk:** two-stage Save-first/World-link-second publication, unstable candidate generation on retry, or clock/head divergence. **Mitigation:** stable intent, atomically committed binding/receipt, CAS, durable readback, fault-injection tests.
- **Highest UX risk:** allowing a broad geographic/ability choice that the playable starting state cannot honor. **Mitigation:** one supported start, explicit unavailable states, no simulated preview value posing as gameplay.
- **Highest schedule risk:** enlarging Step 1 into the intended full vertical slice. **Mitigation:** stop at a real World-bound founder reaching existing gameplay and resuming correctly; then separately prioritize combat choice and resource/economy depth.

**Decision recorded:** owner accepted the three product defaults and directed preparation of the focused P0–P2 implementation work order. Keep documentation truthful, but drop an unnecessary owner approval at every intermediate patch. **No previous `MERGE_HELD` for PR #104 is resurrected by this proposal.** The actual World-bound publication is incomplete as of this source review and must pass new end-to-end acceptance before being described as playable.

**Final definition of done:** A tester with a new local profile can use the *normal New UI development entry* to create and reopen an authored World, finalize one legitimate Character into it, enter existing engine-backed gameplay, make a real stateful choice/action, Save, restart, and resume the same accepted World and Character. Any unsupported feature is honestly unavailable, and no writer can silently fork the World or Save head.
