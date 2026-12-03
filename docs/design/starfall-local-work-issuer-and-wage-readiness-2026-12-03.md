# Starfall local work: issuer, workplace and wage readiness

**Date:** 2026-12-03. **Disposition:** SOURCE_REVIEW_COMPLETE / PROPOSED BOUNDED IMPLEMENTATION CONTRACT / NOT RUNTIME-AUTHORIZED. **Inspected master:** `15227824cd4e385470ee72b4de4d5ccd5d2fa9c3`. **Current game:** 0.1.1-prealpha, DEV-0.7.5, INTEGRATED_LOOP, P4 accepted / P5 pending at inspection. This record adds design evidence and a conditional work order; it does not replace current execution routing, activate jobs, establish new canon or change a game version.

**Inputs:** [Beginner local-work generation plan](beginner-local-work-quest-generation-plan-2026-12-03.md), [twelve contextual drafts](starfall-beginner-local-work-authoring-pack-2026-12-03.md), [P4 gameplay receipt](../dev/world-bound-gameplay-save-p4-2026-12-02.md).

## 1. Executive finding

Proceed toward two concrete low-risk local work witnesses, A Clear Quay and Marks on the Rope, after P5. Add A Receipt Before Supper only when exact endpoint and custody admission is supported. Do not wait for comprehensive NPC generation, a physical Starfall map, universal employment, or full market simulation. The minimum product is **an explicitly authorized, finite, settlement-scoped paid work occurrence**, with instructions, a truthful abstract work interaction, persistent accepted results, and exactly-once wages.

There is no verified live local labor demand or actual Starfall market/wage schedule. The task scenarios are proposed bounded occurrences, not evidence that a new guild site, staffing, inventory or employer budget exists. Existing descriptive authorities and explicit authored-context decisions can support a narrow task before broader simulation. Do not conflate this limited authority with generic employers, ownership of city land, NPC scheduling or economically conserved payments.

## 2. Investigation A: issuer and workplace source evidence

| Surface | Source and observed boundary | Decision for local work |
|---|---|---|
| Settlement | [settlements.json](../../packages/content/base/world/settlements.json): Starfall Port, local guild presences, economic and geographic facts. | Anchor every offered occurrence to the exact settlement and its supported World/Character context. |
| Guilds | [guilds.json](../../packages/content/base/civilization/guilds.json): 18 broad authorities; exact ids guild.merchant_guild, guild.shipwrights_guild, guild.fishers_guild, guild.teamsters_guild, guild.scribes_guild. | Use actual broad guild identity + matching Starfall presence when supported. A broad guild id is not a local employer instance, staffed counter or membership grant. |
| Workplaces | [workplaces.json](../../packages/content/base/civilization/workplaces.json): 58 generic facility/production templates, including chandlery, inn, kitchen, smokehouse, scriptorium. | Reuse types for genuine future workplace consumers, but don't create a new workplace type merely to describe sweeping, nor infer a placed shop/workforce from the generic type. |
| Static sites | [settlement_sites.json](../../packages/content/base/world/settlement_sites.json): 20 records, zero with Starfall parentSettlementId. [settlement_districts.json](../../packages/content/base/world/settlement_districts.json) inspection found no Starfall match. | No verified permanent local worksite id for these proposals. A task may use explicitly authorized settlement-level context; site-specific navigation requires actual admitted site/route. Do not fabricate coordinates or site ids. |
| Services | [services.json](../../packages/content/base/civilization/services.json): 5 provider-independent service definitions, including service.lodging and service.storage_warehouse. | Describes what a service is, not an available provider, price, capacity, transaction or worker. |
| Institutional runtime | [institutions-runtime.ts](../../packages/engines/civilization-engine/src/institutions-runtime.ts), [settlement-institutions.ts](../../packages/shared/types/src/settlement-institutions.ts): derived institution, guild, property/operator and start-access projections. | May inform context; don't mint canonical person, household, office, company or institution ids from synthesized operator ids. |
| Canonical institution / person / office | [Institution deferral](institution-authority-seed-evidence-deferral.md), [office boundary](institution-office-authority-boundary-decision.md), [person/NPC decision](person-vs-npc-schema-decision.md). | Preserve explicit authored-input gates; no generic employer/person registry or incidental institution seed. |
| Quest issuer | [Quest offer/issuer architecture](quest-offer-issuer-and-arc-architecture-consolidation.md) §18 and nearby issuer boundaries allow focused authored-canon approval of presentation-only role when canonical issuer identity is missing. Soundings uses Starfall Harbormaster's Office / Duty Harbormaster with entityId null. | Reuse this precedent for bounded role presentation only, subject to explicit approval for each new task's context. Do not assert person identity or introduce permanent NPCs. The accepted work occurrence is the execution authority. |
| Map | [Starfall template](../../packages/content/base/world/templates/starfall_port_chronicle_v1.json) has proposed harbor approach geometry, no usable placed NPC, service, resource or interactable site by implication. | No literal traversal or map coordinates in first abstract work witness. Hold any required physical endpoint until proof. |

### Minimum context approval packet

Approve these **proposed role and work contexts** only for the finite Starfall work order, not as permanent site or person records.

| Witness | Existing evidence | Requested narrowly scoped authored context | Required result/access proof |
|---|---|---|---|
| W1 A Clear Quay | Existing Starfall Harbormaster presentation and settlement harbor function | Duty Harbormaster authorizes one supervised safe dry-approach cleaning assignment; supplies broom/basket and instructions; no actual site ID asserted | Current Starfall settlement and accepted occurrence; bounded safe work unit, cleared/exception report, tools returned, acknowledgment |
| W2 Marks on the Rope | Exact guild.shipwrights_guild; Starfall Shipwrights Guildhouse presence, dock labor and rigging economy | Proposed yard assistant represents that presence for one six-coil supervised classification batch; no named worker or warehouse stock implied | Matching guild presence plus exact occurrence; two lots of three, verified markings/condition outcomes, partial compensation and report |
| W3 A Receipt Before Supper | Exact guild.merchant_guild; Starfall Merchants Exchange presence, contract/warehouse function | Proposed receiving clerk and reconciliation clerk roles, one sealed receipt for a designated local handoff | Two admitted endpoint roles, authorized transfer path or same-premises abstract handoff, custody, receipt/return; no foreign or fictional endpoint |

Remaining nine candidates use the same local pattern after owner acceptance. Do not add a standalone workplace/site for each quest. If a permanent place becomes necessary, write a minimal new authored-canon proposal using the existing settlement-site schema and explicit parent, provenance, function and site identity, then approve it separately. Staff, access and interaction remain distinct.

## 3. Minimal local-work lifecycle (proposed logical contract, not API or schema)

- **Definition:** stable quest_definition id, local embedded objective/action structure, existing archetype relationship where useful, descriptive requirements, authored narrative and branch terms. Compile against current strict schemas; do not copy this document into runtime JSON.
- **Offer/occurrence:** stable source-backed work order identity, definition/version or immutable digest, World and settlement scope, issuer owner-family reference where canonical, explicit role presentation otherwise, approved work-context/access token, finite batch/inspection facts, workload, required context, compensation and terms. A presentation string never authorizes arbitrary requests. Only the admitted occurrence permits the work.
- **Acceptance:** current authenticated World/Character, correct location, available occurrence, no already-settled or duplicate acceptance, disclosed terms retained in authoritative state. Initial pilot can have one active local work occurrence at a time; Soundings is independent. Do not consume offer merely by reading or declining.
- **Work:** typed shared action (e.g. perform assigned unit, classify/report, request clarification, withdraw; later handoff), validated against accepted occurrence, ordered stage, correct identity/lot, ability/access and expected World/campaign head. Retain factual result with elapsed tick and disposition of supplied task context. No user-controlled arbitrary reward amount, elapsed time, item creation, hazard or result. One work unit per staged command/Save under current P4 semantics.
- **Completion and settlement:** verify actual accepted units or valid report, close/return loaned context, derive earned amount from frozen terms and authoritative results, publish terminal work/quest state, wage receipt and native wallet delta coherently with World/campaign heads and existing consumers. Completion and payout may be one atomic turn-in. No duplicated currency on resume, no manual journal checkbox as evidence, no payout from an unaccepted work order.
- **Resume/withdraw:** retain exact offer, result and compensation state; a work order cannot reroll on reload. Safe withdrawal retains already verified compensation (where terms allow), releases custody and closes/reoffers only as explicitly allowed. No punitive debt or artificial cooldown.
- **Availability:** finite initial occurrences; no periodic regeneration, employer budget simulation, market stock depletion, clock-independent exploit or generic quest arc. Later employment may add genuine availability and budget/demand authority; this contract must not claim to own those systems.

Do not store a second player wallet, duplicate World authority, separate global objective registry, parallel generic organization registry, or replace the existing journal with a separate quest system. Resolve the narrow compatible runtime placement/version and real consumer graph from current source. The active `worldGameplayProgress.ts` is Soundings-specific; extend its authorized dispatch/replay seam to support the proven work commands, not a per-quest clone. Preserve all existing source pins and native Soundings receipt validation.

## 4. Investigation B: wallet and economy evidence

### Verified source versus unverified bridge

| Source | Actual finding |
|---|---|
| [currency_system.json](../../packages/content/base/civilization/currency_system.json) | Crown Standard base copper_penny; 12 cp per silver_shard, 240 cp per gold_crown, 2,400 cp per platinum_solar. All authored economy base values use cp. |
| [contracts.ts](../../packages/shared/types/src/contracts.ts#L2571-L2575) | PlayerCurrencyState = gold:number, silver:number, copper:number. No platinum field or conversion behavior is specified by this type. |
| [starting_bundles.json](../../packages/content/base/player/starting_bundles.json) | Traveler Bundle descriptor 16 gold, 8 silver, 0 copper. |
| [newGameSnapshot.ts](../../apps/rpg-ui/src/game-shell/newGameSnapshot.ts#L809-L837) | Bundle currency plus Legacy start delta, then Legacy preparation application, enters player state. |
| [legacyPreparationApplication.ts](../../apps/rpg-ui/src/game-shell/legacyPreparationApplication.ts) | Merchant Purse preparation adds two silver; actual wallet may differ from bundle descriptor. |
| [nativeNewGameSnapshot.ts](../../apps/rpg-ui/src/game-shell/nativeNewGameSnapshot.ts) | Reuses nonphysical source player fields including currency; zero currency in its physical gear-preparation helper is not the final starter wallet. [worldFounderCandidate.ts](../../apps/rpg-ui/src/game-shell/worldFounderCandidate.ts) uses the native builder with actual account preparation selection. |
| [native-soundings-turn-in.ts](../../packages/engines/game-engine/src/native-soundings-turn-in.ts) / [record](../../packages/engines/game-engine/src/native-soundings-turn-in-record.ts) | Checks safe integer gold+5, stores goldBefore and paymentGold:5, directly increments wallet.gold. No generic cp wage execution or conversion proven by this path. Preserve this accepted payout and historical receipt. |
| [market_item_values.json](../../packages/content/base/civilization/market_item_values.json) | Authored cp base values, often derived_snapshot pricing; not a current local offer or actual price charged. |
| [runtime-economy.ts](../../packages/engines/civilization-engine/src/runtime-economy.ts#L993) | Recipe cost model computes a laborRate from difficulty/skill factors; it is a production costing component, not a verified employee wage schedule. |
| [economy rules](../../packages/content/base/civilization/economy_rules.json), [Starfall economy alignment](starfall-base-economy-and-map-alignment-2026-11-12.md) | Price floors/ceilings, market simulation and read-only Starfall preview exist; no accepted Starfall market-purchase/room-price witness. |
| [economyClarityPresentation.ts](../../apps/rpg-ui/src/game-shell/economyClarityPresentation.ts) | Price/pressure/spread view models consume supplied price data, not an authoritative transaction. |

Source review establishes denominated wallet representation and concrete native gold addition. It does not prove a supported shared currency conversion, spend/settlement implementation, final fresh-account wallet, actual purchasing power, local employer budget or lodging charge. Do not invent those facts. No executable tests were run in this connector pass.

### Base-value anchors and editorial scenario

| Good | Authored cp base |
|---|---:|
| Grain | 4 |
| Salted fish | 5 |
| Bread loaf / hardtack | 8 each |
| Trail meal / traveler ration | 9 each |
| Inn hearty meal | 14 |
| Inn sausage board | 28 |
| Cloth | 10 |
| Butcher knife | 12 |
| Compass | 16 |
| Bedroll kit | 18 |
| Rope | 20 |
| Travel cloak | 49 |

No authoritative room-night price was established. Inn workplace output tags and service.lodging do not establish price or ability to rent a bed in Starfall.

Proposed 6 cp ordinary hour / 8 cp more physical hour: 8 hours yields 48/64 cp (4 silver / 5 silver 4 copper); three trail meals at base = 27 cp, leaving 21/37 cp before lodging, other costs and any actual price adjustments. This is an illustrative budget, not a daily food requirement or established living wage. Twelve finite drafts total 104 cp for 16 proposed hours (8 silver 8 copper). A Clear Quay 6 cp, Marks on the Rope 12 cp, messenger 6 cp: three witnesses total 24 cp (2 silver). All calculations assume authored conversion only.

**Balance warning:** if native wallet fields use the Crown Standard, the bundle's 16g8s would represent 3,936 cp (before modifiers), and Soundings' 5g would represent 1,200 cp. Soundings' accepted 16-hour journey would pay about 75 cp/hour versus proposed 6–8 cp/hour. The whole first beginner catalog would pay only 2.64% of unmodified bundle value and ~8.67% of Soundings reward. These are conditional arithmetic comparisons, not established runtime purchasing power. There is a large potential scale mismatch between introductory wages, starter grants and the accepted adventure reward. Do not solve it by raising sweeping to gold payouts, silently nerfing founder grants, or rewriting Soundings' accepted payment.

**Recommendation:** keep the draft rates as a small, bounded pilot hypothesis. Before enabling paid work, prove the current currency contract, then tune wages to actual staple and lodging prices and desired player progression. If the intended design is a true subsistence-to-adventure journey, later review starter cash and adventure compensation together as an explicit product decision. A comfortable starting purse may intentionally make work optional; do not assume poverty should be mandatory.

### Recommended wallet settlement decision to validate in local source

If existing authority already supports the Crown Standard, reuse it. Otherwise adopt a narrowly shared, versioned checked conversion under current player currency authority: accept only nonnegative safe integer wallet denomination amounts and bounded cp reward terms; compute checked total cp as 240*gold+12*silver+copper; add earned integer cp without overflow; convert back into existing three wallet fields by integer division/remainder (gold, silver 0–19, copper 0–11) **only if compatible with existing denomination semantics and admitted snapshots/receipts**. No platinum support without an owner; no new wallet, floating-point fractions, silently rounding to gold or mutation on read. If normalizing would invalidate existing native Soundings gold-based receipt or source rules, preserve existing denomination state and use an owner-supported additive copper credit first; settle the exchange semantics in a separate explicit decision. Do not migrate old disposable saves just to force normalization. Require replay and archive compatibility and reject malformed amounts. Exact receipt terms: currencyId, cp amount, verified accepted work units, source/target wallet (or existing accepted delta evidence), occurrence and publication identities. Never pay on an untrusted client field.

The recommended conversion is a design candidate; exact implementation belongs to source-backed local execution, not a connector edit. No guaranteed availability of purchase authority or budget conservation; bounded authored compensation remains an explicit exception until real employer funding is owned.

## 5. Conditional next Codex work order (draft; execute only after P5 acceptance and scope approval)

**Scope:** first local paid work witnesses, not full twelve-quest activation. Keep the canonical current P5 route until its actual receipt is accepted. Rebase on then-current master, read AGENTS and active handoffs, current proposal and authoring pack, all cited owner contracts and applicable tests. Resolve actual store/snapshot/content schema and canonical context, and verify any changed sources since this review.

**A. Admission and currency contract.** Establish exact accepted authored role/work-context for W1/W2; W3 conditional. Confirm narrow offer identity, immutable work terms and actual owner state. Verify fresh founder wallet, existing currency semantics and base/quoted prices; test checked cp credit with starting values, carry boundaries, stale/overflow/negative rejection and existing native receipt compatibility. Record actual local price evidence or explicitly report unavailable; no fake lodging price. Seek product confirmation only for materially new canon, wage/economic rebalancing or conflicting persistence policy, not routine engineering. If wage contract cannot be verified, keep paid tasks held.

**B. Shared execution witnesses.** Use current quest-definition, journal, offer/action and consequence boundaries. Build W1 and W2 against actual native World command/replay and descendant publication owner, one eligible occurrence per job, approved abstract local interaction, deterministic bounded work facts, complete and partial results, verified wages and honest decline/withdraw. No general employer, market or NPC simulation. Implement W3 only if both approved roles and custody/transfer authority genuinely exist; otherwise report HOLD with the exact dependency. Keep original Soundings and Classic behavior unchanged. If the schema/format needs extension, use explicit versioned change and exact source pin checks; no unvalidated ad hoc fields.

**C. Actual browser proof.** Fresh founder at Starfall sees real local work terms before acceptance; selects W1 and completes work, receives exact earned cp once, sees clock and journal changes; restarts and resumes. W2 tests two work units, correct handling of suspect material, partial pay on approved withdrawal, complete payment on full work, no duplicate lot or pay. Test incorrect/unsupported actions, wrong site/issuer/occurrence, no acceptance, decline/reload, malformed amount, no arbitrary grants, stale concurrent tab, wrong World/account, failure injected before final head publication and exact retry. Verify retained archive/lifecycle behavior and same-origin cold resume. Test missing/returned/incorrect custody if W3 admitted. Run focused Node/Chromium, source lint/pins, Vite/Node config, exact diagnostic delta and Soundings/Classic regression. No changes to unrelated systems.

**Exit:** W1 and W2 genuinely playable in normal New UI with accepted World/campaign/clock and wallet results; W3 accepted or explicit HOLD. Report actual counts, wage contract, context authorizations, scope limitations, test commands/status and exact SHA. No automatic game-version change; no unsupported quest displayed merely to reach 12. Later batches consume the verified shared owner.

## 6. Decisions for owner and next route

Recommended approval: authorize the three narrowly described task-role contexts as editorial canon for those specific occurrences; permit 6/8 cp per accepted ordinary/physical hour as provisional initial balancing values, conditional on proven currency semantics; adopt finite first occurrences and no forced guild membership. A final wage rebalance or changes to starter money and Soundings require separate explicit product approval if material. No need to choose permanent named NPCs, guild branch registries or all Starfall sites now.

The repository's P5 remains pending as of this inspection. The proposed work order is not the current execution route. Do not overwrite the current prompt/handoff or claim P5 acceptance. After P5, confirm updated head and scope, then convert these recommendations into the actual implementation work order. The two investigations are complete at connector source-review depth; executable wallet, site/access, offer and wage acceptance remain open.
