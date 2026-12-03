# Starfall Port: first twelve beginner local-work quests

**Date:** 2026-12-03. **Status:** CONTEXT_BOUND EDITORIAL DRAFTS / NOT LIVE CONTENT / NOT CANONICAL SITE OR NPC APPROVAL. **Source baseline:** `b85dc616c083931b0d5db5041590bb31cd099b01` on master. **Parent:** [Beginner local-work generation plan](beginner-local-work-quest-generation-plan-2026-12-03.md). P5 integrated acceptance remains the preceding executable gate. This pack is documentation-only, with no change to the active Codex route, runtime, quest schemas or canonical content collections.

## A. Local source packet and interpretation

- Canonical settlement `settlement.starfall_port`, region `region.starfall_isle`, macro-region `region.myridian_chain`, locality `region_locality.myridian_ports`; large port city (authored population 28,000), ring of natural harbors and lighthouse hills, principal naval brokerage point. Customs, shipbuilding and interregional trade dominate. Rope, rigging, salted fish, pearls and beacon oil are supply strengths; grain, timber, cloth and metal are demand pressures. [Settlement records](../../packages/content/base/world/settlements.json), exact inspected blob `7e00f4243e96909e161ec09a2e8a4c3395f89216`.
- Authored guild presence: Merchants Exchange (merchant_guild, warehousing/banking/contract broking); Teamsters Chapterhouse (teamsters_guild, haulage and convoy scheduling); Shipwrights Guildhouse (shipwrights_guild, dock labor, timber allotment); Fishers Hall (fishers_guild, auctions and salting rooms); Scribes and Factors Hall (scribes_guild, records/charters/ledgers). The Harbormaster's Office and Duty Harbormaster are presentation roles used by [authored Soundings](../../packages/content/base/civilization/quest_definitions.json). Do not turn these display strings or guild-type slugs into invented canonical NPC or local institutional instance IDs.
- [Settlement sites](../../packages/content/base/world/settlement_sites.json) has 20 records, none for Starfall. [Harbor Approach](../../packages/content/base/world/templates/starfall_port_chronicle_v1.json) contains proposed geometry and no placed interactive site, NPC or resource; marker usability is false. Each work area/role below is proposed, requiring a verified minimal local offer/access/interaction owner. No new named person, street, building, trade shipment, weather event or permanent site is declared canonical. All specified batches/conditions are bounded fictional work orders to be admitted by an actual occurrence owner, not claims of live stock.
- [Quest objective decision](quest-objective-and-condition-schema-decision.md) and [issuer architecture](quest-offer-issuer-and-arc-architecture-consolidation.md): retain separate definitions, archetypes and generation templates; objective nodes local to owner; authored branches descriptive, not executable. Proposed stable IDs below are candidate definition IDs, not registered records. Use existing menial-labor or porter structures where suitable; do not adopt their generic risk/reward multipliers without narrowing.
- [P4 owner](../../apps/rpg-ui/src/game-shell/worldGameplayProgress.ts) admits only the Soundings journey, with one staged action per Save; P4 receipt `world-bound-gameplay-save-p4-2026-12-02.md`. The 12 quests below are not playable today. First three witnesses are cleaning, sorting/reporting and messenger custody; use them to prove shared owner behavior before extending catalog.

## B. Common authoring contract and proposed compensation

All drafts are finite, one-occurrence introductory rank.f / risk.low / no combat, voluntary, no level/skill/class/lineage/guild-standing gate, no upfront payment or required owned equipment. Solo, supervised when relevant. Offer summary must state the actual effort and compensation before acceptance; decline leaves nothing accepted; withdrawal returns loan equipment/custody and settles only verified accepted output. No arbitrary critical failure, forced danger, injury, penalty to global reputation or progression award. Safe partial outcomes and supervisor clarification are valid. Where a complication is not executable, hold that branch or quest, not merely print a fictitious result. Every job has a short brief, bounded work result, and acknowledgement/settlement. No implied literal movement until actual local access is proven. Time shown in existing whole native simulation ticks (1 in-world hour each); briefing and acknowledgement can be included in work time unless separately justified. All work quantities, condition cases, dialogue, roles and prices below are **specific editorial proposals**.

### Wage calibration draft (not approved economy rates)

[Currency Standard](../../packages/content/base/civilization/currency_system.json) defines 1 copper penny (cp), 12 cp per silver shard, 240 cp per gold crown, 2,400 cp per platinum solar. [Market values](../../packages/content/base/civilization/market_item_values.json) are copper-denominated base values: bread loaf 8, trail meal 9, grain 4, salted fish 5, rope 20, timber 6, cloth 10, salt 3. Pricing profiles are derived snapshots; these are not verified Starfall retail prices. [Traveler bundle](../../packages/content/base/player/starting_bundles.json) authors startingCurrency gold 16 / silver 8 / copper 0; this is the bundle descriptor, not a proof of final founder wallet. [Starfall economy alignment](starfall-base-economy-and-map-alignment-2026-11-12.md) explicitly describes read-only preview, no market purchases or stock writes. P4's accepted Soundings payment is five native wallet gold, not evidence that every coin field uses the same conversion as the authored economy.

For editorial pacing propose 6 cp per accepted ordinary hour, 8 cp per accepted more physical hour. This is an initial hypothesis against the base-value anchors, not a historical wage claim or balanced price. One-hour tasks pay 6 or 8 cp; two-hour tasks pay 12 or 16 cp. Pay only once for defined units. For a two-hour task with a single complete accepted work unit, partial pay is half; no blanket payout for merely starting. For one-hour assignments, accurate reporting of a safe exception can satisfy the whole task if specified; otherwise no partial pay without a verified completed unit. If a proposed unit is unavailable through real owner mechanics, hold that payout until verified. The employer supplies tools/work materials in an occurrence-scoped nonmarket context; they do not become free player inventory. No dynamic budget simulation, meal grant, XP, skill or standing claim without its own authority.

**Before activation:** verify real wallet denominations and settlement purchasing-power bridge, exact starting wallet, available staple costs and task economics. Freeze the agreed wage in each accepted offer and publish it through native currency/reward authority. If copper settlement is unsupported, do not round tiny wages up to gold, invent a second wallet or silently change currency. Hold payout pending a bounded owner implementation or explicit wage calibration. No mandatory repeatable gold farming. The proposed cumulative full-success catalog payment is editorial arithmetic only.

## C. First twelve complete editorial quest cards

### 01. A Clear Quay

**Candidate definition:** `quest_definition.starfall_clear_quay` · **Pattern:** Cleaning / menial labor · **Proposed effort/wage:** 1 tick / 6 cp · **Status:** CONTEXT_BOUND / HELD FOR OWNER ADMISSION.

**Requester:** Harbormaster's Office; Duty Harbormaster (existing presentation role). **Work location:** Assigned dry cargo approach within Starfall, away from quay edge; proposed work zone, not an admitted marker.

**Reason for work:** The office needs a clear walking strip before ordinary cargo handling. Loose cord and packing debris belong in a basket, not under a carrier's feet.

**Offer dialogue:** “The carriers have enough to mind without tripping over loose cord. Clear the marked stretch and bring the basket back. Leave any suspect boards alone.”

**Brief and supplies:** Provide broom, basket and instructions covering one marked dry stretch. Point out three small debris groups; do not enter water or active cargo lanes.

**Objectives and accepted work:** One work unit: collect the three assigned groups, put scrap/waste in designated container and report anything left for safety. No saleable scrap or terrain edit is granted.

**Ordinary choice or complication:** A loose board at one edge of the assigned stretch should be flagged and left alone. The Character may clear the remaining safe stretch and accurately report the exception instead of attempting repair.

**Acknowledgment, accepted:** “That will keep the way clear. Thank you for leaving the loose board for someone who knows the work.”

**Acknowledgment, incomplete or withdrawn:** “You've done right to leave it if it isn't safe. Return the tools; we'll have the stretch cleared when we can.”

**Compensation and partial outcomes:** Full wage for the cleared safe portion plus accepted defect report; no pay if no usable result was accepted. No injury roll.

**Completion evidence:** Occurrence-scoped completed cleaning unit and either clear-area or accepted flagged-exception report; return supplied tools.

**Unresolved dependency:** Approved dry local zone, instruction role, cleaning result and once-only pay owner. First witness W1.

### 02. Marks on the Rope

**Candidate definition:** `quest_definition.starfall_marks_on_rope` · **Pattern:** Sorting / condition reporting · **Proposed effort/wage:** 2 ticks / 12 cp · **Status:** CONTEXT_BOUND / HELD FOR OWNER ADMISSION.

**Requester:** Shipwrights Guildhouse; proposed yard assistant role. **Work location:** Dry rigging sorting bench on permitted guild work premises; no active rigging or shipboard work.

**Reason for work:** The next fitting job needs rope coils arranged by their visible marks and questionable stock set aside rather than sent out unexamined.

**Offer dialogue:** “Match the coils to their marks. If a strand is badly frayed, put that coil aside and tell me. I need a trustworthy tally, not a perfect-looking pile.”

**Brief and supplies:** Supervisor supplies a lot of six manageable coils in two groups of three, a simple symbol legend and a separate suspect-stock spot. Marking recognition is demonstrated, not literacy- or craft-gated.

**Objectives and accepted work:** Two work units of three coils; each records matching marks, visible condition and tally. One coil in the second lot has a frayed outer strand. All coils remain in employer custody.

**Ordinary choice or complication:** Ask for clarification when a mark is indistinct, or set an uncertain coil aside for review. Do not classify unknown or damaged coil as sound.

**Acknowledgment, accepted:** “Six accounted for, and the frayed one is where I can find it. A good tally saves a great deal of trouble later.”

**Acknowledgment, incomplete or withdrawn:** “This doesn't match the lot I gave you. Set it aside and we'll check it before it goes to the yard.”

**Compensation and partial outcomes:** 6 cp for one correctly accounted lot; 12 cp for both. A properly flagged damaged coil counts as accounted for, not failed production.

**Completion evidence:** Two identified lots, count reconciliation and supervisor-accepted classification/report; no generated rope item or repair claim.

**Unresolved dependency:** Admitted yard role/site, occurrence-scoped batch and classification result owner. First witness W2.

### 03. A Receipt Before Supper

**Candidate definition:** `quest_definition.starfall_receipt_before_supper` · **Pattern:** Messenger / authorized handoff · **Proposed effort/wage:** 1 tick / 6 cp · **Status:** CONTEXT_BOUND / HELD FOR OWNER ADMISSION.

**Requester:** Merchants Exchange; proposed receiving clerk role. **Work location:** Permitted Exchange receiving counter and designated reconciliation clerk; both endpoint roles must be admitted.

**Reason for work:** A received consignment needs its sealed paperwork acknowledged by the clerk before its records are reconciled. The Character is only the messenger.

**Offer dialogue:** “Take this receipt to the clerk at the other counter and bring back word that it has been received. There is no need to open it.”

**Brief and supplies:** Issue one sealed receipt in occurrence-scoped custody with named destination role and return instruction. No purchasable inventory item assumed.

**Objectives and accepted work:** One delivery unit: obtain authorized handoff acknowledgment from the designated recipient, then return the confirmation to the requester. One proposed tick includes the short permitted movement and handoff.

**Ordinary choice or complication:** If the designated clerk is unavailable, return the intact receipt. Do not leave it with a stranger, open it, trespass or forge acknowledgment.

**Acknowledgment, accepted:** “Received and acknowledged. That's one fewer entry waiting on my desk.”

**Acknowledgment, incomplete or withdrawn:** “Keep the seal intact and give it back to me. I'll send it when the clerk returns.”

**Compensation and partial outcomes:** No delivery wage without confirmed correct handoff; safe return closes or releases the incomplete occurrence without debt or punishment.

**Completion evidence:** Exact token/receipt custody, sender and recipient roles, handoff and requester acknowledgment, nonreusable completion receipt.

**Unresolved dependency:** Admitted two-role local interaction/access and genuine token custody/handoff. First witness W3; keep held if owner unavailable.

### 04. A Place for the Grain

**Candidate definition:** `quest_definition.starfall_place_for_grain` · **Pattern:** Light porterage / storage · **Proposed effort/wage:** 2 ticks / 16 cp · **Status:** CONTEXT_BOUND / HELD FOR OWNER ADMISSION.

**Requester:** Merchants Exchange; proposed storekeeper role. **Work location:** Permitted dry receiving and storage staging points within one worksite.

**Reason for work:** Imported grain must be kept clear of damp surfaces before another receiving lot arrives. The worker handles only small employer-owned sacks.

**Offer dialogue:** “Put the small sacks on the marked dry boards. Take them one at a time if you need to. If a sack is damp, tell me before it goes with the others.”

**Brief and supplies:** Four small sealed sacks, two designated pairs, marked dry storage spots. Verify actual weight/capacity; smaller load option and no lifting beyond safe limits.

**Objectives and accepted work:** Two work units of two sacks: transfer each from receiving to the assigned dry spot or storekeeper-approved separate position. A damp sack is identified for review, not opened or discarded.

**Ordinary choice or complication:** Carry one manageable sack per trip; report damp wrapping and let the storekeeper decide disposition. Never invent dry goods from damp ones.

**Acknowledgment, accepted:** “All four accounted for, and the damp sack is separate. That's how we keep the next delivery from spoiling the last.”

**Acknowledgment, incomplete or withdrawn:** “Leave the remaining sacks where they are. I'll have another pair of hands finish them.”

**Compensation and partial outcomes:** 8 cp per completed pair with verified custody and accepted disposition.

**Completion evidence:** Exact batch units, safe-capacity eligibility, source/target transfer evidence, no duplicated goods.

**Unresolved dependency:** Physical or approved abstract custody, capacity, storage endpoint and transfer authority. Distinct from granting the Character sacks.

### 05. The Empty Baskets

**Candidate definition:** `quest_definition.starfall_empty_baskets` · **Pattern:** Cleaning / organization · **Proposed effort/wage:** 1 tick / 6 cp · **Status:** CONTEXT_BOUND / HELD FOR OWNER ADMISSION.

**Requester:** Fishers Hall; proposed landing assistant role. **Work location:** Permitted basket-washing station with clean water and safe drainage, on land.

**Reason for work:** Empty catch baskets from ordinary handling need rinsing and stacking before reuse. Damaged baskets should not return to the ready pile.

**Offer dialogue:** “Six empty baskets, there. Rinse them and stack the good ones. If the wicker is split, put that basket aside for mending.”

**Brief and supplies:** Loan water vessel and brush at an approved work point; six empty baskets, one with a split rim. No catch handling, seawater wading or unsafe cleaning chemicals.

**Objectives and accepted work:** One assigned batch: rinse, drain and stack five sound baskets, segregate the visibly split one and report six accounted for.

**Ordinary choice or complication:** Flag the split rim rather than force the basket into the stack; if the approved water source is unavailable, stop and report.

**Acknowledgment, accepted:** “Five ready and one for mending. That's a better start to the next landing.”

**Acknowledgment, incomplete or withdrawn:** “Leave them apart for now. We can't call them clean without water.”

**Compensation and partial outcomes:** Full wage for complete accepted batch including damaged-basket report; otherwise no payout until a verified result, safe release available.

**Completion evidence:** Six occurrence-owned basket units accounted for, accepted cleaning/segregation, supplied tools returned.

**Unresolved dependency:** Approved washing point, water/tool context and batch result. Do not create actual water depletion, food cleanliness or basket inventory without owners.

### 06. A Tally of Barrels

**Candidate definition:** `quest_definition.starfall_tally_of_barrels` · **Pattern:** Visual count / discrepancy reporting · **Proposed effort/wage:** 1 tick / 6 cp · **Status:** CONTEXT_BOUND / HELD FOR OWNER ADMISSION.

**Requester:** Merchants Exchange; proposed tally clerk role. **Work location:** Authorized dry storage face; all visible marked closed barrels within safe reach.

**Reason for work:** A clerk's note lists eight barrels for a consignment, but the visible batch needs an independent count before reconciliation.

**Offer dialogue:** “Count the barrels carrying this mark. Leave their lids shut. If the number differs from my slip, tell me what you see, not what the slip says.”

**Brief and supplies:** Explain a simple cargo mark; provide a tally aid without requiring literacy. Eight expected, seven matching visible barrels in this proposed occurrence; unrelated stock excluded.

**Objectives and accepted work:** One count unit: inspect visible marks, count seven matching closed barrels and report one discrepancy. Do not move, open or search for the missing barrel.

**Ordinary choice or complication:** Report seven honestly; if unsure, ask for a supervised recount. Do not 'correct' the paper or invent a missing unit.

**Acknowledgment, accepted:** “Seven, not eight. Good. I'll reconcile the missing entry before the lot is released.”

**Acknowledgment, incomplete or withdrawn:** “That tally isn't confirmed yet. We'll count again before anything is entered.”

**Compensation and partial outcomes:** Full wage for accurate report, including discrepancy; no pay for an unverified count. Clarification/recount remains available.

**Completion evidence:** Accepted count of the specified lot and discrepancy report; no inventory mutation or automatic discovery of theft.

**Unresolved dependency:** Verified visible lot and observation/report result; suitable no-carry work.

### 07. Offcuts for the Yard

**Candidate definition:** `quest_definition.starfall_offcuts_for_yard` · **Pattern:** Ground-level upkeep / sorting · **Proposed effort/wage:** 2 ticks / 12 cp · **Status:** CONTEXT_BOUND / HELD FOR OWNER ADMISSION.

**Requester:** Shipwrights Guildhouse; proposed yard keeper role. **Work location:** Inactive dry workbench area; no active saws, hoists, sharp splinters or hot work.

**Reason for work:** The yard wants safe short timber scraps separated for later use, with damaged pieces left for authorized disposal.

**Offer dialogue:** “Gather the short offcuts from the marked bench area. The clean pieces go in this box; leave anything sharp or too heavy and show me where it is.”

**Brief and supplies:** Provide two labeled containers and safe handling instructions; two small groups of four preidentified pieces, including one unusable or sharp piece to flag without handling.

**Objectives and accepted work:** Two units: account for each group by placing approved manageable offcuts in the designated container or reporting unsafe ones for supervisor removal.

**Ordinary choice or complication:** Report unsafe pieces, leave machinery alone, request help with weight. No sawing, timber harvesting, firewood grant or timber sale.

**Acknowledgment, accepted:** “The useful pieces are together, and I know which one needs taking away. Thank you.”

**Acknowledgment, incomplete or withdrawn:** “Don't risk a hand over an offcut. Leave the rest for the yard keeper.”

**Compensation and partial outcomes:** 6 cp per accepted group; verified exception report counts where supervisor accepts it.

**Completion evidence:** Two assigned groups reconciled; reusable/waste disposition and flagged exceptions, no player material duplication.

**Unresolved dependency:** Approved inactive work area, safe material context and classification owner.

### 08. Two Loads, Not One

**Candidate definition:** `quest_definition.starfall_two_loads_not_one` · **Pattern:** Light porterage / supervised delivery · **Proposed effort/wage:** 2 ticks / 16 cp · **Status:** CONTEXT_BOUND / HELD FOR OWNER ADMISSION.

**Requester:** Teamsters Chapterhouse; proposed staging foreman role. **Work location:** Two permitted ground-level handoff points on the same staging premises; no wagon operation.

**Reason for work:** The haulage crew needs a small set of wrapped bundles brought to its dispatch point before arranging a convoy.

**Offer dialogue:** “Bring these four wrapped bundles to the marked handoff. Two smaller trips are better than one that leaves you sore. The receiver will count them in.”

**Brief and supplies:** Four employer-owned manageable bundles; two groups of two. The actual load must meet capacity checks. Extra subtrips are allowed inside the bounded time estimate or quoted before acceptance.

**Objectives and accepted work:** Two work units: move and hand over each assigned pair, or smaller approved loads counted into the pair. Obtain recipient tally; no transport off the premises.

**Ordinary choice or complication:** Use lighter trips instead of overloading; flag a damaged wrapping and ask receiver for disposition before continuing.

**Acknowledgment, accepted:** “Four received. No need to break your back to prove you can carry a bundle.”

**Acknowledgment, incomplete or withdrawn:** “Set the remainder down safely and let me know what's reached the receiver.”

**Compensation and partial outcomes:** 8 cp per accepted pair; no payout for an unverified transfer. No cargo-loss debt from routine safe withdrawal.

**Completion evidence:** Source and recipient custody, exact quantity and capacity checks, confirmed handoff.

**Unresolved dependency:** Admitted local transfer route and capacity/custody owner; reuse W3/porter work rather than create duplicate cargo authority.

### 09. The Ledger Cover

**Candidate definition:** `quest_definition.starfall_ledger_cover` · **Pattern:** Fetch and return / supervised clerical assistance · **Proposed effort/wage:** 1 tick / 6 cp · **Status:** CONTEXT_BOUND / HELD FOR OWNER ADMISSION.

**Requester:** Scribes and Factors Hall; proposed records assistant role. **Work location:** Authorized public/supervised desk and supplies counter within the same premises.

**Reason for work:** A closed working ledger needs a protective wrapping before being put aside. The assistant can keep the record private while fetching the wrapping.

**Offer dialogue:** “The spare cover is at the supplies counter. Ask for the marked one and bring it here. I'll fit it to the ledger myself.”

**Brief and supplies:** Request one supplied marked cover; ledger remains with clerk. No reading, writing or handling sensitive papers required.

**Objectives and accepted work:** One unit: ask the authorized supplies role for the correct cover, return it to the requester and confirm custody.

**Ordinary choice or complication:** If the cover is missing, return with the accurate explanation. Do not substitute a privately owned cover or buy one at your expense.

**Acknowledgment, accepted:** “That's the one. I'll wrap the ledger before it goes back into the cupboard.”

**Acknowledgment, incomplete or withdrawn:** “Then we'll wait for another cover. Thank you for checking; leave the ledger with me.”

**Compensation and partial outcomes:** Full payment on accepted handoff; no delivery wage for unavailable cover. Safe close without penalty.

**Completion evidence:** Authorized request, supply confirmation, single cover handoff and acknowledgment; no invented inventory acquisition.

**Unresolved dependency:** Approved desk/counter roles and supply/token authority; no document access or permanent site invention.

### 10. The Day's Marks

**Candidate definition:** `quest_definition.starfall_days_marks` · **Pattern:** Basic count / matching / clerical assistance · **Proposed effort/wage:** 1 tick / 6 cp · **Status:** CONTEXT_BOUND / HELD FOR OWNER ADMISSION.

**Requester:** Scribes and Factors Hall; proposed tally assistant role. **Work location:** Supervised public-facing work counter.

**Reason for work:** A clerk needs simple cargo marks matched to tally slips before doing the actual records. A worker can help without reading the full text.

**Offer dialogue:** “Match these marks to the slips beside them. If two look too much alike, ask me. A wrong match takes longer to undo than a question.”

**Brief and supplies:** Demonstrate three symbol pairs on a small practice example; five actual slips, one intentionally ambiguous for supervisor clarification. No literacy or arithmetic skill gate.

**Objectives and accepted work:** One work unit: match four unambiguous slips and obtain clarification on the fifth, then return five correctly reconciled pairs.

**Ordinary choice or complication:** Ask about the ambiguous mark rather than guess. No forging, editing official records or independently validating taxes.

**Acknowledgment, accepted:** “Five in their proper places. I can enter the figures now without hunting for the slips.”

**Acknowledgment, incomplete or withdrawn:** “Leave those two apart. We won't enter a guess in the records.”

**Compensation and partial outcomes:** Full wage on accepted complete matching/report; no partial until a complete work unit. Supervisor can clarify and allow correction.

**Completion evidence:** Five assigned matches or accepted exception resolution; no live ledger, tax or market effects.

**Unresolved dependency:** Validated small work result and authorized supervisor role; no-carry alternative.

### 11. Three Sound Boards

**Candidate definition:** `quest_definition.starfall_three_sound_boards` · **Pattern:** Basic visual inspection / safety report · **Proposed effort/wage:** 1 tick / 6 cp · **Status:** CONTEXT_BOUND / HELD FOR OWNER ADMISSION.

**Requester:** Harbormaster's Office; proposed quay work supervisor role. **Work location:** Three marked boards visible from a permitted dry, stable approach; do not step onto suspect surface.

**Reason for work:** The supervisor wants obvious defects reported before deciding whether a trained worker should examine the approach.

**Offer dialogue:** “Look at the three marked boards from the sound side. Tell me if you see a split or a loose end. Don't test them with your weight. I'll send the right person if there's a fault.”

**Brief and supplies:** Show the three observation points and signs to report. Two appear intact; one has an obvious split. The worker is not certifying structural safety.

**Objectives and accepted work:** One unit: observe all three from permitted positions, report two with no obvious defect and one visibly split. Use 'not visible' rather than guess when a point is obscured.

**Ordinary choice or complication:** Stay on safe ground; report a blocked view and request supervisor inspection rather than crossing the board.

**Acknowledgment, accepted:** “That's enough to tell me where to send a carpenter. You've saved them a search.”

**Acknowledgment, incomplete or withdrawn:** “We'll keep that part unconfirmed until someone can see it properly. Don't step out for a better look.”

**Compensation and partial outcomes:** Full wage if the authorized supervisor accepts accurate visible/obscured observations for all three. No repair or certification claim.

**Completion evidence:** Three point observations and accepted report; no mutation of structural status or route closure without owner.

**Unresolved dependency:** Approved observation positions, occurrence defect facts and report result. No hazard or geometry inferred from blueprint.

### 12. A Quiet Hour at the Landing

**Candidate definition:** `quest_definition.starfall_quiet_hour_landing` · **Pattern:** Observation and reporting · **Proposed effort/wage:** 1 tick / 6 cp · **Status:** CONTEXT_BOUND / HELD FOR OWNER ADMISSION.

**Requester:** Harbormaster's Office; proposed approach supervisor role. **Work location:** Safe permitted onshore waiting point; away from active cargo movement and water edge.

**Reason for work:** The office wants a short factual account of whether a specified walkway obstruction remains before assigning a clearing crew.

**Offer dialogue:** “Watch that marked approach from here for an hour. Tell me whether the obstruction is still there when the hour is up. Don't move it or bother the carriers.”

**Brief and supplies:** Assign one safe observation point and one marked obstruction: an empty crate outside the designated clear strip. No watch duty, private-person surveillance or security confrontation.

**Objectives and accepted work:** One hour observation unit; at the end report whether the specified obstruction remains, was cleared, or cannot be seen from the assigned point. A result must be derived from admitted occurrence facts, not invented dynamic traffic.

**Ordinary choice or complication:** If view is blocked, say so; if the observation point becomes unsafe, withdraw and report. Never confront workers or move heavy cargo.

**Acknowledgment, accepted:** “That's what I needed to know. I'll arrange the clearing if it hasn't already been dealt with.”

**Acknowledgment, incomplete or withdrawn:** “Leave it there for now. We'll ask again when there's a safe view.”

**Compensation and partial outcomes:** Full wage for completed accepted observation, including honest loss of visibility after the prescribed period. Early withdrawal without accepted work yields no pay.

**Completion evidence:** Elapsed observation tick, bounded observation state and acknowledged report; no unowned change to obstruction or traffic.

**Unresolved dependency:** Safe site and timed observation fact/result owner. No-carry job; no autonomous moving-cargo simulation implied.

## D. Catalog and acceptance order

| Candidate | Pattern | Ticks | Proposed cp | First activation dependency |
|---|---|---:|---:|---|
| A Clear Quay | Cleaning / menial labor | 1 | 6 | Approved dry local zone, instruction role, cleaning result and once-only pay owner |
| Marks on the Rope | Sorting / condition reporting | 2 | 12 | Admitted yard role/site, occurrence-scoped batch and classification result owner |
| A Receipt Before Supper | Messenger / authorized handoff | 1 | 6 | Admitted two-role local interaction/access and genuine token custody/handoff |
| A Place for the Grain | Light porterage / storage | 2 | 16 | Physical or approved abstract custody, capacity, storage endpoint and transfer authority |
| The Empty Baskets | Cleaning / organization | 1 | 6 | Approved washing point, water/tool context and batch result |
| A Tally of Barrels | Visual count / discrepancy reporting | 1 | 6 | Verified visible lot and observation/report result; suitable no-carry work |
| Offcuts for the Yard | Ground-level upkeep / sorting | 2 | 12 | Approved inactive work area, safe material context and classification owner |
| Two Loads, Not One | Light porterage / supervised delivery | 2 | 16 | Admitted local transfer route and capacity/custody owner; reuse W3/porter work rather than create duplicate cargo authority |
| The Ledger Cover | Fetch and return / supervised clerical assistance | 1 | 6 | Approved desk/counter roles and supply/token authority; no document access or permanent site invention |
| The Day's Marks | Basic count / matching / clerical assistance | 1 | 6 | Validated small work result and authorized supervisor role; no-carry alternative |
| Three Sound Boards | Basic visual inspection / safety report | 1 | 6 | Approved observation positions, occurrence defect facts and report result |
| A Quiet Hour at the Landing | Observation and reporting | 1 | 6 | Safe site and timed observation fact/result owner |
| **Total, all full success once** | 12 occurrences | 16 | 104 | Editorial totals only |

Select from these 12 before expanding the remaining 12 concepts in the parent plan. The recommended opening visible pool once admitted is A Clear Quay, Marks on the Rope, A Tally of Barrels and A Receipt Before Supper (only if handoff proven; substitute Three Sound Boards if its inspection owner is ready). Keep 3–5 available offers a product target, not a reason to expose unsupported jobs. Avoid mandatory progression locks. Keep Soundings independently available according to its existing rules. No offer is advertised until exact source, scope, work evidence and payout are verified.

### Shared work execution proposal for Codex (after P5)

1. Review active quest schemas, issuer/context contract, native quest acceptance/tracking, World save descendant owner, economy and currency. Verify source version and current P5 disposition. Convert W1/W2/W3 to strict canonical authored definitions only when source, context and actual action support permit. Do not load this editorial document as runtime content.
2. Use one existing-owner-admitted offer instance per finite work order. Bind its exact definition/version, account/World/Character and place, issuer role, accepted compensation and immutable assigned work units. Stable offer identity survives refresh/restart. Brief/accept, authorized work result, completion and settlement must have real owner events rather than client-authored progress. Preserve local node identity and established journal and consequence boundaries. Reuse menial-labor and porter archetypes where appropriate.
3. Prove the smallest common reusable local-work contract with W1 cleaning and W2 sorting/reporting; admit W3 only with verified local endpoint/custody behavior. Proposed verbs are not existing runtime APIs. Persist only authorized work results, validated counts/classification and explicit exception reports. Approved work can be settlement-level and abstract, but the UI must clearly represent it as such. Do not fabricate a grid interaction, named NPC or live cargo stock. Clock and payout must publish atomically with the authoritative World/campaign head, using existing exact retry/CAS and consequence owners. Respect one staged command per Save until approved changes.
4. Test complete, partial and safe withdrawal outcomes, wrong role/site/lot/quantity, duplicate handoff and duplicate payout, unaccepted or unavailable offer, stale/cross-account/World state, retries, abort and cold resume. Show pre-acceptance terms, clear instructions, earned wage and accurate completion. Preserve Soundings and Classic. No achievement/Legacy farm, duplicate market currency, orphan loan tools or impossible route.
5. After accepted witnesses, reuse shared mechanics for the other nine in bounded batches. Re-evaluate each dependency; HOLD is valid. Confirm full dialogue, quantities and branch consequences survive source lint and runtime validation. Do not activate a quest simply to meet a numeric target. Future repeatable occurrences require actual need/budget/availability owner and distinct durable identity.

## E. Remaining decisions and handoff

No further player/product input is necessary to finish these editorial drafts. The 6/8 cp per tick wage model, work quantities, employer roles and site descriptions are recommendations, not owner-approved economics or new canon. Prior accepted scope limits Starfall gameplay to one founder, and this pack makes no change to that scope. Exact payout denomination and final economy, real site/role/access authority, occurrence and shared work/result owner, and context-specific item custody remain implementation decisions. If P5 finds blockers, resolve those first; do not substitute beginner quests for integrated acceptance.

**Next design-safe action:** review the first three witness cards and confirm the actual local-work and currency implementation seam; prepare the scoped post-P5 work order only after the current repository disposition supports it. Remaining twelve candidate concepts remain in the parent plan, not silently promoted. This pack may be used as a source for future authoring, but it is not itself a canonical quest definition collection.
