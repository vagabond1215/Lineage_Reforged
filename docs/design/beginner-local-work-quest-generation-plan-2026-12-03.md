# Beginner local work: contextual quest generation and authoring plan

**Prepared:** 2026-12-03. **Source baseline:** `54218e7cd5dfb2dd7791fc8e6e6d670fbc676ab5` on master. **Disposition:** PROPOSED CONTENT/DESIGN PLAN; no new canon, schema, gameplay activation or Game-version advancement. Scope: Lineage: Reforged only. Initial locality: Starfall Port, Myridian Chain. P5 integrated World-bound acceptance remains the preceding implementation gate; content preparation may run independently.

## 1. Purpose and player promise

Give a newly arrived Character ordinary, voluntary ways to earn a living, become familiar with a settlement and meet its inhabitants without a combat build, equipment investment, prior reputation or heroic destiny. The world should need sweepers, porters, messengers, tally assistants, kitchen hands and many other ordinary workers. Such jobs are stories about the people and institutions that rely on them, not disguised monster hunts.

**Reusable structure, locally authored meaning.** A generic cleaning or delivery pattern is an authoring instrument, never a complete player-facing quest. Before any offer appears, resolve who needs the work, why now, where it happens, how the worker is instructed, what they will actually do, what completion looks like, what can go wrong, and who pays or acknowledges it. No unresolved placeholders, fabricated canonical IDs, or identical text with a settlement name swapped.

## 2. Existing authorities to reuse

- [Quest data dictionary](../data-dictionary/quests.md), [objective/condition decision](quest-objective-and-condition-schema-decision.md), [offer/issuer/arc architecture](quest-offer-issuer-and-arc-architecture-consolidation.md), [quest identity direction](quest-identity-offer-context-and-travel-access-product-direction.md).
- Live [quest archetypes](../../packages/content/base/civilization/quest_archetypes.json): eight records, including `quest_archetype.menial_labor` (low risk, F–D) and `quest_archetype.porter` (F–C, baseline moderate; must explicitly narrow route and hazards for beginner work).
- Live [procedural templates](../../packages/content/base/civilization/quest_templates.json): 36, including Cargo Restacking, Porter Run, Temporary Farmhands, Granary Sanitation Detail, Irrigation Ditch Clearing and River Net Repair. Reuse/refine eligible patterns, not every risk-bearing template as beginner work.
- Live [authored definitions](../../packages/content/base/civilization/quest_definitions.json): six, including `quest_definition.starfall_ashen_reef_soundings` (rank D, moderate risk, no combat, nonrepeatable). Its runtime identity is `quest.ashen_reef_survey`; preserve it. Rank F explicitly means introductory local work; risk.low describes minor injury, delays or local reputation loss. Beginner policy below narrows further.
- [Civilization generation](../../packages/engines/civilization-engine/src/quest-generation.ts) emits offers from shortfall, surplus, frontier and security triggers. Existing generated objectives are not proof of runtime execution. Existing formula coinBase + quantity * 2 is not automatically an appropriate wage for short local tasks.
- [P4 receipt](../dev/world-bound-gameplay-save-p4-2026-12-02.md) and [World progress owner](../../apps/rpg-ui/src/game-shell/worldGameplayProgress.ts): current World route explicitly admits one staged Soundings action per Save. Generic local-work commands and reward owners are not yet admitted. Preserve accepted Soundings rather than cloning its special case for each new job.

Maintain separate layers: archetype (reusable action/branch structure); template (generation policy); definition (unique authored story); contextual offer (resolved instance, issuer and scope); active quest/journal (player state); execution evidence; consequence receipt. Do not add a parallel quest database, global objective IDs, invented issuer entities or independent reward ledger. Later accepted architecture overrides older generic five-band/class/lineage formula assumptions in the historical [modular template framework](../architecture/quest-template-system.md).

## 3. Beginner eligibility and realism

Target rank.f, risk.low, combatIntensity none, legitimate local employment/favor, no required level, class, lineage, magic, expensive equipment, guild rank or prior standing for the introductory pool. Contextual availability, safe location access and ability to carry out the task remain real constraints. Supply loan tools or instructions when needed. Unskilled means trainable and supervised, not an expert inspector, physician, licensed pilot, guard, structural engineer or independent smith. Adapt tasks to mobility/carry limits using smaller loads or alternate suitable duties.

Use safe, accessible settlement sites; no hostile spawn, wilderness, diving, open sea, mine, active furnace, rooftop, heavy machinery, illegal action or surprise combat. Ordinary slips, fatigue, breakage, missed work, rejected output and minor losses may be plausible, but first-pool implementation should prefer bounded non-injury outcomes until hazard systems are verified. Refusal and safe withdrawal are valid. Report a defect, do not require the novice to repair it. Avoid arbitrary humiliations, forced purchases, confiscation or debt, punitive RNG, forced timer pressure and irreversible punishment for routine errors.

Job types: brief favor, casual task, paid shift, local delivery, inspection/report, supply retrieval or supervised assistance. Preserve issuer vocabulary (a clerk asks for a task, a foreman hires a shift, a neighbor asks a favor); not all employers use an adventurer rank or bounty board. No obligatory guild membership or hidden heroic escalation.

Recommended initial durations: one short task/shift of roughly 1–3 existing simulation ticks (current native tick is one in-world hour); longer work only if separately justified. Exact time, quantities, fatigue and payouts must be calibrated against actual runtime granularity and economy, not invented as canonical wages. Work may be interrupted, declined, retried where sensible, or partially compensated for verified useful output.

## 4. Reusable authoring patterns (12)

| Pattern | Standard action sequence | Context inputs and legitimate variations |
|---|---|---|
| Cleaning/sanitation | Receive instructions → clear/sweep/wash assigned area → report | Site surface, debris, supplied tools, safe disposal, cleanliness standard; avoid contamination hazards |
| Sorting and restacking | Receive batches → sort by visible marker/condition → tally | Cargo/storage owner, material, safe unit weight, order; separate damaged goods |
| Light porterage | Collect owned load → transport on permitted local route → hand over | Exact source/recipient, route, count/weight, handling, proof of handoff; no remote escort |
| Messenger | Receive sealed message/token → deliver → confirm receipt | Authorized sender/recipient, permitted destination, timing; no reading or forging private records |
| Fetch/return | Request/borrow item → retrieve from authorized source → return | Item, custody, available supply, owner permission; no free stock duplication or required spending |
| Visual count | Obtain checklist → count visible goods → report variance | Countable batch, accessible stock, instructions; no literacy gate unless justified |
| Basic condition inspection | Inspect specified visible signs → flag/report → supervisor reviews | Approved safe check points, what can be observed; no engineering certification or repairs |
| Ground-level upkeep | Prepare safe area → minor nontechnical upkeep → inspect | Clear leaves, gather offcuts, rinse tools, remove obstructions; no active equipment |
| Workshop assistance | Receive supplied materials → perform simple preparatory work → hand over | Actual trade, skill boundary, supervised steps, no professional-grade output claim |
| Food-service assistance | Receive instructions → wash/sort/lay out → report | Food safety, accessible supplies, kitchen authority; no unsafe cooking or contamination |
| Grounds/community help | Receive request → tidy/carry/set out → confirm | Household/civic/temple context only if exists; accessible path, local custom, consent |
| Observation/report | Assigned safe observation point → record/relay fact → report | Bounded time window, clear observable fact, no patrol, surveillance of private people or dangerous investigation |

Use existing menial-labor and porter archetypes where structurally appropriate. Other patterns may be editorial modules, not 12 new archetype records; add schema/content only after a real consumer proves the need. Prefer 3 meaningful narrative beats (brief, work, acknowledgment) over padding every task with five forced branches. Where existing authored schemas require branch outcomes, supply valid descriptive outcomes with no unsupported mechanical effect claims. Use local node IDs and explicit completion nodes.

## 5. Local context packet and generation pipeline

Before authoring a settlement's batch, prepare a compact verified packet:
- Settlement ID/name, region/locality, settlement type, terrain, scale, purpose, economy goods and pressure, ordinary trades and institutions, actual sites/access/route identities, canon descriptions and source versions.
- Candidate employer roles, existing issuer identity/owner or explicitly presentation-only office/role; no invented permanent named NPC from an unbound string. Guild presence implies a plausible function, not a staffed interactive site, current inventory, budget or available job.
- Goods/items: resolve exact market item key versus actual physical item ID, owner, quantity, transfer permissions, tool custody and allowed stock mutation. No fictitious stock or placeholder item IDs.
- Eligible action verbs, clock/time budget, risk, capacity, payment authority and accounting units, supported UI interaction and completion evidence.
- Current World/settlement context and eligibility: offer triggers only from accepted facts. If no live demand or weather owner, author a fixed local introductory occurrence rather than claiming a current storm or shortage.
- Exclusions: restricted interiors, unknown routes, proposed map markers, nonmaterialized provider, unsupported skill or service.

Pipeline: **inventory → select pattern → bind verified locality → draft narrative and branch outcomes → resolve every content and runtime dependency → human/automated review → approve authored definition/eligible template → admit a concrete offer → execute with owner-backed receipts → regression and feedback.**

Each candidate card should include: proposed stable authored slug (or approved template ID), pattern/archetype, settlement/site references and status, giver role and actual issuer binding, narrative premise/why now, visible title, opening text, clear objective, work sequence, optional decision, supported tools/cargo, expected effort/risk, eligibility, repeatability/occurrence key, completion evidence, compensation/partial/failure/withdrawal, consequence and post-task acknowledgment, dependencies, source refs and status. No title-only generation; no unfilled variables allowed at admission.

For repeatable jobs use stable template identity + bounded resolved occurrence (World, settlement/site, issuer, work order/batch/window) under the existing offer owner design. Persist accepted context and version so Save/resume cannot reroll the work, price, count or issuer. Expire only unaccepted offers unless a disclosed deadline and actual runtime supports it. Do not replace accepted definitions in place when new content ships. A one-time authored quest can use a reusable pattern, but is not automatically repeatable. New occurrences require a new legitimate need, budget, capacity and fresh identity. Prevent unlimited board rerolls or multiple workers paid for the same completed lot. Initial authored catalog can be finite; defer live autonomous generation until offer and economic authorities are proven.

## 6. Starfall Port pilot: 24 candidate briefs

Source: [settlement records](../../packages/content/base/world/settlements.json) identify Starfall as a major naval brokerage city with customs, shipbuilding, interregional trade, rope/rigging, salted fish, pearls and beacon oil supply strengths; grain, timber, cloth and metal pressures. Authored guild presence includes Merchants Exchange (warehousing/contracts), Teamsters Chapterhouse (haulage), Shipwrights Guildhouse (dock labor, timber allotment), Fishers Hall (auctions/salting rooms), Scribes and Factors Hall (ledgers/record copying) and Starfall Adventurers Hall (contracts/salvage). The established Soundings offer uses the Harbormaster's Office presentation, not a canonical NPC ID.

All titles, requests, work batches, exact workplaces, quantities and rewards in the following table are **proposed authored candidates**, not assertions that an interactive institution, cargo or live condition exists. The [Harbor Approach blueprint](../../packages/content/base/world/templates/starfall_port_chronicle_v1.json) has an illustrative quay/road grid but no placed NPCs, resources, interactable sites or approved exits; the [settlement site registry](../../packages/content/base/world/settlement_sites.json) contains no Starfall site records at this baseline. Confirm or add approved minimal site/role authority before enabling jobs. Use the existing settlement-level interface if it can actually support the action; do not build a grid engine just to present a shift. Asterisks identify the recommended first three real implementation witnesses.

| Candidate title | Proposed requester / local context | Concrete work and why | Ordinary choice / complication |
|---|---|---|---|
| * A Clear Quay | Harbormaster's Office / safe quay approach | Sweep assigned dry walkway; collect loose rope scraps into supplied basket so carriers can pass | Work around traffic; flag unsafe boards rather than approaching water |
| * Marks on the Rope | Shipwrights Guildhouse / dry rigging yard | Sort a supplied batch of rope coils by visible markers; tally damaged coils separately for the next outfitting job | Set aside frayed coils rather than mislabel them |
| * A Receipt Before Supper | Merchants Exchange / permitted local handoff | Carry a sealed warehouse receipt to authorized clerk and return confirmation so cargo can be reconciled | If clerk unavailable, return intact; do not open document |
| A Place for the Grain | Merchants Exchange / dry storage | Move small sealed grain sacks to marked dry spaces before next delivery | Smaller loads vs safe normal loads; report damp sack |
| The Empty Baskets | Fishers Hall / sorting space | Rinse and stack empty fish baskets for next landing | Separate split baskets for repair |
| Salt on the Boards | Fishers Hall / dry curing work area | Sweep spilled salt and place waste in supplied container | Flag contaminated patch instead of reusing salt |
| Hooks in Their Places | Fishers Hall / safe gear counter | Sort blunt floats and marked gear containers under instructions | Keep unidentified tackle separate; no sharp-hook handling |
| A Tally of Barrels | Merchants Exchange / authorized storage | Count marked closed barrels, report total to clerk for inventory reconciliation | Record discrepancy without opening or stealing cargo |
| Offcuts for the Yard | Shipwrights Guildhouse / inactive yard | Collect safe timber offcuts from assigned dry work area | Separate usable wood from waste; no sawing |
| Before the First Wagon | Teamsters Chapterhouse / permitted loading approach | Remove loose obstruction and set empty baskets aside | Flag heavy obstruction; supervisor handles it |
| Two Loads, Not One | Teamsters Chapterhouse / local staging | Move small supplied bundles to assigned handoff | Choose lower weight per trip, with reasonable time tradeoff |
| A Cart's Missing Marker | Teamsters Chapterhouse / staging area | Retrieve an authorized route marker from stores and return it | Report absent marker rather than buying replacement |
| Cloth Under Cover | Merchants Exchange / receiving space | Carry folded dry cloth into approved storage | Set aside damp or damaged bundle; obtain receipt |
| The Ledger Cover | Scribes and Factors Hall / supervised counter | Fetch a supplied wrapping/cover and return the closed ledger to clerk | Do not open records; confirm custody |
| The Day's Marks | Scribes and Factors Hall / public counter | Match visible cargo symbols to tally slips with instruction | Ask clerk about unclear mark instead of guessing |
| Before the Auction | Fishers Hall / auction space | Set out empty marked containers and clear the walking area | Avoid occupied handling lanes |
| Water for the Hands | Shipwrights Guildhouse / approved water point | Fetch supplied drinking-water containers for workers | Use only clean authorized source; smaller loads |
| The Dry Rack | Shipwrights Guildhouse / inactive rigging area | Lay out supplied empty rope racks and remove clutter | Report damaged rack; do not load it |
| Three Sound Boards | Harbormaster's Office / dry permitted approach | Visually check three marked boards for obvious splits/looseness and report | Do not cross damaged board or certify structure |
| A Lamp's Empty Crate | Merchants Exchange / dry dispatch | Collect empty beacon-oil transport crates for return | Report leaking residue; no oil handling or lighthouse ascent |
| The Lost Label | Merchants Exchange / counter | Fetch a replacement tally label, match supplied reference and return | Ask for confirmation; never forge cargo identity |
| A Seat for the Crew | Shipwrights Guildhouse / resting area | Wipe benches and set out supplied cups | Separate broken cup; no food-service promise |
| The Unclaimed Work Notice | Starfall Adventurers Hall / approved public counter | Deliver ordinary labor notice to designated recipient | Return if refused; no automatic contract acceptance |
| A Quiet Hour at the Landing | Harbormaster's Office / safe onshore observation | Note visible obstruction at assigned public approach and relay report | Report uncertainty; do not confront anyone or perform watch duties |

These are deliberately distinct uses of local activity, not all mechanically distinct. Rotate between sanitation, inspection, carrying, delivery, sorting and assisting. No creature suddenly emerges from a crate. No pearl diving, ferry transfer, vessel boarding, actual oil handling, real warehouse access or resource harvesting merely because the settlement economy supports those trades.

## 7. Three filled editorial examples for the first implementation witnesses

### A Clear Quay (cleaning; proposed first witness)
**Premise:** The duty Harbormaster's Office wants an assigned dry approach cleared before ordinary cargo handling resumes. No invented storm event is required. **Offer:** “The carriers have enough to mind without tripping over loose cord. Clear the marked stretch of the approach and bring the basket back. Leave any suspect boards alone.”
**Brief:** Provide a basket and broom as temporary authorized task equipment (only if supported; otherwise represent tools as non-transferable supplied work context). Work only in the approved safe zone.
**Work:** Clear assigned debris, separating reusable scraps from waste if the owner supports that distinction; report marked boards that cannot safely be cleared. Proposed one tick; completion is an accepted work result for this occurrence, not simply clicking a journal checkbox.
**Outcome:** “That will keep the way clear. Thank you.” Pay agreed wage once on verified completion; if safely stopped, settle only accepted useful work or no pay with a clear explanation. No inventory grants from scraps, world terrain changes, or relationship awards unless owned.

### Marks on the Rope (sorting; second witness)
**Premise:** Starfall's shipwright trade creates a practical need to separate ready coils from visibly damaged ones. **Offer:** “Match the coils to their marks. If a strand is badly frayed, put that coil aside and tell me. I need a trustworthy tally, not a perfect-looking pile.”
**Work:** Inspect supplied batch with simple visual instructions, sort marked lots, flag anomalies, report count. No seamanship or rope manufacture proficiency assumed. Suggested one or two ticks after calibration.
**Choice:** Ask for clarification on ambiguous markings; set aside suspect coil rather than force a match. Count and classification need an actual work-result owner; don't pretend a new rope stock ledger exists.
**Outcome:** Acknowledgment of the tally, modest wage or accepted partial output. Employer retains ownership of all material. No duplicate rope or payment on retry.

### A Receipt Before Supper (messenger; third witness)
**Premise:** The Merchants Exchange reconciles bonded cargo and paperwork; a local sealed receipt needs a confirmed handoff. **Offer:** “Take this receipt to the designated clerk. Bring back confirmation that it was received. There's no need to open it.”
**Work:** Receive occurrence-scoped custody, use an explicitly permitted local route or settlement interaction, hand off to an authorized recipient, obtain confirmation, report. No invented walkable inter-island route. Suggested one or two ticks.
**Choice:** If recipient cannot be reached, return the intact receipt; do not bypass locked premises. Use a real item-transfer owner if available, otherwise an explicit non-inventory task token with no market value and a verified handoff. Never model this as fetching a free trade good.
**Outcome:** One wage for a confirmed delivery, truthful noncompletion otherwise. Clerk and return acknowledgment require actual issuer/site admission. No forced standing or guild entry.

These three descriptions are sufficiently filled for editorial review, not executable definitions. Resolve real site IDs, quantities, tool ownership, route, issuer authority, wages and event semantics before declaring them authored-ready.

## 8. Reward and availability policy

Use the actual currency and economy owners; avoid inventing a parallel coin denomination or arbitrary conversion. Calibrate a wage table against existing starter wallet, staple food/service costs, expected daily labor/time, existing quest payout and local economic context. The accepted Soundings five-gold payment is an anchor for comparison, not a universal beginner wage. A short cleaning job should not outpay an exposed multi-shift survey without justified scarcity/skill. Do not use raw generic template reward numbers as accepted wages. State final offer pay before acceptance. Optional meals or supplied tools are appropriate only with real transfer and supply authority. Expenses should be employer-funded or disclosed; no required advance purchase for first-pool jobs.

Pay on completion or verified partial work, once per occurrence and authorized recipient. No repeatable account achievement/Legacy farming, automatic guild standing, prestige, skill XP or inventory rewards without a separate accepted owner. Where only coin payment is currently verified, use only coin plus narrative acknowledgment; store the consequence receipt and use owner-authorized withdrawal/delivery. Do not simulate actual economic expenditure if no employer budget owner exists: distinguish a bounded authored payout from an economy-driven contract. Cap authored one-offs/finite occurrences; defer dynamic budgets/cooldowns until properly owned.

Offer 3–5 distinct jobs at a time (recommended, not a schema law), allowing free refusal. Have at least one low-effort, no-carry task and one short paid job. No mandatory tutorial lock or artificial forced quest chain. Provide useful local prose and post-task acknowledgment, not gamey experience bars or repeated exposition. Availability depends on proven place and offer state; if a site or job owner is missing, withhold the job rather than generate a broken marker.

## 9. Production targets and implementation stages

**Recommendation:** use 12 reusable editorial patterns, 24 Starfall candidate briefs (above), select 12 for full content authoring, implement and validate 3 witnesses first, then activate up to 8–12 verified local quests as their action owners mature. Counts are planning targets, not promises of content/runtime readiness. Keep a diverse pool rather than maximizing quantity. These are separate from the existing Soundings quest.

A. **Connector-safe content preparation:** establish Starfall context packet, candidate inventory, exact source evidence, flag missing issuer/site and wage decisions; write complete draft cards for the 12 selected jobs, including narrative and ordinary outcomes. No runtime changes.
B. **Contract and authoring:** after P5, identify the minimum generic offer/quest/command and payout seam using the second real quest as architecture evidence. Decide authored definitions vs contextual repeatable inputs and resolve site/role identities and supported interaction. Keep the existing collections separate. Produce strict schema-valid records and lint referenced IDs, action-tree links, availability, source pins and all strings. No generic content ID should reach the journal as an admitted playable quest.
C. **Executable witnesses:** use A Clear Quay, Marks on the Rope and A Receipt Before Supper to prove simple work, classification/reporting and custody/handoff. If transfer/location authority is not ready, implement cleaning and sorting first and keep messenger held. Reuse the native World publication path and exact-once consumer/receipt semantics. A work action advances meaningful time; owner replays/validates it, then publishes World and campaign heads atomically. No generic button that grants pay without evidence. Respect current one-staged-action-per-Save boundary until a separately accepted multi-action/autosave improvement. Avoid making each job a new hardcoded command family. Implement one bounded generic local-work command contract only where the three witnesses demonstrate shared behavior.
D. **Acceptance:** fresh normal New UI founder → legitimate local offer → acceptance → work/choice → compensation/acknowledgment → Save/restart → same quest progress and World clock. Prove rollback, duplicate/retry, cancellation and partial result, stale tab, cross-account/World denial, wrong site/recipient, unavailable tools, wrong item/custody and completed/repeated offers. Prove no duplicate reward and no fabricated world effect. Regression Soundings/Classic, lint and source checks, exact baseline diagnostics. Confirm text is readable at narrow viewport; no placeholders or invisible prerequisites.
E. **First local catalog:** fill/activate more Starfall jobs only against the proven owner verbs. Track each candidate as CONCEPT → CONTEXT_BOUND → AUTHORED_VALIDATED → OWNER_READY → PLAYABLE_ACCEPTED (or named HOLD). Review quest variety, wage/time, accessibility and repetition in actual play.
F. **Expansion:** create one context packet per locality; never copy Starfall names/materials or job amounts blindly. Harbormast Quay supports convoy/pilotage and bonded warehouse context; Foammarket Ferry supports short-haul trade/fish landing/market transfer. Both need actual access/route proof before activation. Other source-supported settlement economies can receive their own agriculture, workshop, civic, household, ferry or monastery tasks, subject to canon and local safety. No geographic runtime expansion required for editorial drafts.

## 10. Product questions and defaults

No new approval is needed for drafting the candidate cards. Before runtime activation, recommend these explicit defaults:
- **How many?** 12 fully authored, 3 implemented first, then 8–12 active once proven. Avoid dozens of repetitive variants.
- **One-off vs repeatable?** Begin with finite authored local occurrences, then contextual repeatability when actual work demand/availability and budgets can govern it. Do not make every errand an infinite income exploit.
- **Risk?** Rank F/low/no combat; common failure is lost time, incomplete work or reduced compensation for verified output, not death.
- **Who offers work?** Direct local issuer or authorized notice board; no forced adventurer guild membership; use known institutions and explicit presentation-only roles until canonical ownership exists.
- **Progression?** No required standing; success may demonstrate reliability in narrative. Do not grant permanent standing/skills/achievements until their actual owner and balance are accepted.
- **Payment/time?** Exact values remain a source-backed calibration decision, not a user-blocking editorial question. If the owner wants a specific wage/economy pacing philosophy, resolve it before balancing payouts.
- **Do all tasks require physical map navigation?** No. Use an honest settlement-level interaction if existing owner supports the specific workplace/hand-off; hold tasks requiring unimplemented route/site interactions. Do not invent walking, NPCs or cargo to satisfy a template.

**Done means:** a fresh Character can choose several genuinely different, lore-appropriate low-risk jobs, understand who needs the work and why, perform actual bounded actions, receive proportionate once-only consequences, and resume the same accepted state. Generic templates are invisible to the player until context, narrative, feasibility and authority are all resolved.
