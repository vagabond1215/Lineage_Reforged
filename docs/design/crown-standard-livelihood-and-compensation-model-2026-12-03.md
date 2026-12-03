# Crown Standard: livelihood, wages and compensation model

**Date:** 2026-12-03. **Status:** PROPOSED ECONOMIC CONSOLIDATION / FANTASY NAMING DIRECTED / NUMERICAL RATES NOT YET APPROVED. **Inspected master:** `bb633fb1fd139d5e5d99ee4f6eed761c15e8df07`. **Scope:** Lineage: Reforged, Starfall Port first. This document advances E1–E3 design and identifies the E4–E7 dependencies. It is not an executable economic system, new canonical collection, or authorization to change starting grants, accepted quest payment or Game version. P5 remains the current runtime route at inspection.

**Inputs:** [Economy dictionary](../data-dictionary/economy.md), [economic authority boundary](economy-authority-boundary-decision.md), [owner decisions](user-design-decisions-2026-06-18.md), [local work generation plan](beginner-local-work-quest-generation-plan-2026-12-03.md), [twelve contextual drafts](starfall-beginner-local-work-authoring-pack-2026-12-03.md), [issuer/wage readiness](starfall-local-work-issuer-and-wage-readiness-2026-12-03.md).

## 1. Product direction and what changes

Retain the existing Crown Standard and use exclusively the game's fantasy/RPG-style currency names in player-facing design. Do not import real-world monetary names, dates, exchange values, wages, labor law, or historical prices. Purchasing-power/basket reasoning is a balancing method, not setting lore. Preserve all 1,617 authored base-value records initially; inspect relative price, nutrition and production-unit consistency before any repricing. Use the existing regional economy, workplace, production and quest authorities.

The owner's latest instruction authorizes continuation of design and fantasy naming. It is **not** approval of the previous 6/8 cp wages, new issuer contexts, or any proposed new numerical balance. This proposal supersedes the earlier 6/8 cp hypothesis for further balancing discussion only. The earlier twelve cards remain intact as historical editorial drafts; table in §5 gives the proposed replacement schedule if approved.

## 2. E1: Crown Standard and physical currency

[Canonical currency file](../../packages/content/base/civilization/currency_system.json), blob `9c559b574434ebb95d4a44475b7b1b46fa497b89`, owns these names, denominations and ratios.

| Existing canonical unit | Full label | Recommended compact presentation | Value in Copper Pennies |
|---|---|---|---:|
| copper_penny | Copper Penny | Copper (cp) | 1 |
| silver_shard | Silver Shard | Shard (ss) | 12 |
| gold_crown | Gold Crown | Crown (gc) | 240 |
| platinum_solar | Platinum Solar | Solar (ps) | 2,400 |

12 Copper Pennies = 1 Silver Shard; 20 Silver Shards = 1 Gold Crown; 10 Gold Crowns = 1 Platinum Solar. Compact names/symbols are a recommended presentation, not new canonical keys or a request to rewrite existing UI suffixes g/s/c. Use full labels when ambiguity matters; do not use bare historical denominations as alternative currency. No new exchange standard.

Separate **valuation** (integer cp equivalent) from **physical holdings** (counts of each denomination and eventually container custody). The owner explicitly requires purse coin limits, excess coins converted or moved, and legal storage in non-purse containers (June 18 owner decisions). Do NOT automatically transform twelve paid copper coins into one silver coin, or convert gold into copper simply by displaying a price. Displaying an equivalent value does not change actual holdings. The current `PlayerCurrencyState` fields are gold/silver/copper only ([contracts.ts](../../packages/shared/types/src/contracts.ts#L2571-L2575)); platinum is authored denomination vocabulary, not a supported current wallet field. Preserve current Save structure and accepted Soundings receipts.

### Proposed rules for a bounded currency owner

- Read canonical currency record/version; compute checked nonnegative safe integer total cp = 240*g + 12*s + c. Reject non-integer, negative, unsafe arithmetic and unknown denomination. No floating point currency settlement. For authored fractional quote/valuation, round once according to the canonical nearest_copper policy when owner freezes actual terms, not once per UI render.
- Settlement specifies exact accepted payout in cp **and delivered coin counts**. Initial local work can pay copper directly or a fixed exact mixture of supported coins. Add those counts to the actual existing wallet, preserving other counts. No automatic carry/normalization. For example 9 cp paid to 16g 8s 7c yields 16g 8s 16c, total value rises by 9; no spontaneous Shard. Receipt retains terms, before/after or checked delta and occurrence/publication identity.
- Pure breakdown for display may express equivalent value in optimal denominations but cannot claim those coins are owned. Later exchange/change-making must be an authorized transaction with counterparty denominations, fee if any, capacity/custody and a receipt. If a future purse is full, require legal storage or approved exchange; do not delete coins or conjure a moneychanger. Physical wallet implementation remains a later bounded owner extension, not a prerequisite to truthful initial aggregate-wallet credits.
- Native gold award of five Gold Crowns from Soundings remains unchanged. Verify new copper credits coexist with native record validation and replay. No generic untyped coinBase inference, no account Prestige/Legacy/cross-mode currency exchange, no new ledger overriding player wallet.

## 3. E2: Cost of living and the actual World calendar

[Clock implementation](../../packages/shared/time/src/index.ts), blob `a49f38c2fda8743b0da0ec61bcde243321aedf83`, defaults to six ticks per subday, four subdays per day, eight days per month, thirteen months per year: 24 ticks/day, 104 days/year. [Calendar content](../../packages/content/base/world/calendar.json) identifies thirteen months and six seasons. P4 explicitly maps a native tick to one in-world hour. An eight-day budgeting cycle here is a model period aligned with the actual month; not a new seven-day week, mandatory schedule, or lore-defined day of rest. Six paid days x eight hours = 48 paid ticks per eight-day period is the reference assumption; irregular employment, family care, illness, season and availability can change it.

### Verified market anchors

[Market item values](../../packages/content/base/civilization/market_item_values.json), blob `4879a5e6a0c54dcd22ed50f64a6c0dcefaea6637`: all values below are authored cp base values, not verified retail quotes. Existing recipe/production units and actual stack quantities must be confirmed before comparing price per serving/weight. [Consumable profiles](../../packages/content/base/items/consumable_profiles.json) contain abstract resource amounts (e.g. traveler_ration calories 22, trail_meal 30, inn_hearty_meal 38), **not** verified real calorie or daily dietary requirement. Do not assume three meals automatically meet needs. Use future actual resource engine results to validate a balanced basket.

| Item key | Base cp | Role in calibration |
|---|---:|---|
| grain | 4 | Raw staple, preparation/quantity need review |
| salted_fish | 5 | Local preserve, serving and nutrition need review |
| bread_loaf / hardtack | 8 each | Ready staple |
| trail_meal / traveler_ration | 9 each | Reference prepared portion |
| game_stew / inn_hearty_meal | 14 each | Prepared meal |
| seafood_stew | 15 | Prepared meal |
| inn_sausage_board | 28 | Higher-cost board |
| soap | 7 | Periodic hygiene |
| cloth | 10 | Raw/material value |
| casual_boots | 17 | Clothing durability/replacement anchor |
| bedroll_kit | 18 | Travel equipment |
| butcher_knife | 12 | Basic tool |
| compass | 16 | Navigation tool |
| rope | 20 | Utility tool/material |
| travel_cloak | 49 | Durable clothing |

Do not add these separate item base values again if the prepared meal already includes the ingredient costs. A lodging service descriptor does not establish actual provider, charge, occupancy or access. No accepted local room price, potable-water charge or fixed repair schedule found. Do not inject proposed values into actual markets.

### Reference baskets (per in-world day, proposed only)

| Expenditure | Economizing/shared household scenario | Independent modest traveler (reference) | Higher-comfort traveler |
|---|---:|---:|---:|
| Food | 18 (two 9 cp portions as a budget proxy) | 27 (three 9 cp portions) | 42 (three 14 cp portions) |
| Shelter | 6 (shared/household allocated cost assumption) | 12 (modest shared lodging assumption) | 24 (private room assumption) |
| Water/fuel/hygiene | 2 | 2 | 4 |
| Clothing/tool repair reserve | 3 | 3 | 6 |
| **Daily total** | **29** | **44** | **76** |
| **8-day period** | **232** | **352** | **608** |

All amounts and consumption patterns in this table are editorial planning assumptions, not available purchasable services or survival prescriptions. Shelter may be owned, shared, provided in kind or rented; actual household budget must account for dependents, pooled income, rent, taxes, season, unpaid labor and durable purchases. Don't force every Character to purchase three separate meals or a room each day. A no-lodging/bedroll plan may be permitted only where actual rest/access safety exists.

## 4. E3: Derive wages from livelihood instead of arbitrary quest ranks

Reference target coverage: **1.20 times** modest independent living costs over a normal paid-work period. This is a recommended design tuning target (small reserve for irregularity and advancement), not a law, global guaranteed minimum, or source-established fact.

reference wage = ceil((daily basic basket * days in budgeting period * target coverage) / expected paid hours).

With 44 cp/day, 8 days, 6 paid days at 8 hours (48 hours), the ordinary wage is ceil(352*1.20/48) = **9 cp/hour**. More demanding unskilled work proposal = 12 cp/hour (4/3 factor). Compare the earlier 6/8 hypothesis, which would not reliably support this specific scenario.

| Hourly rate | 48-hour earnings | Surplus vs 352 cp | Coverage |
|---|---:|---:|---:|
| 6 (earlier ordinary draft) | 288 | -64 | 0.82 |
| 8 (earlier physical draft) | 384 | 32 | 1.09 |
| 9 (recommended ordinary) | 432 | 80 | 1.23 |
| 12 (recommended physical) | 576 | 224 | 1.64 |

Sensitivity: with the same 44 cp basket and 1.20 target, 5 paid days x 8 hours needs 11 cp/hour; 4 paid days x 8 hours needs 14 cp/hour; 7 paid days x 8 hours needs 8 cp/hour. With 48 hours and daily cost 29/76 cp, target wage is 6/16 cp/hour. These are scenario calculations, not an asserted live labor market. Do not automatically raise all wages when a worker takes fewer shifts; scarcity, employer demand, household support and actual negotiated rates determine available compensation. Allow poverty and hardship where intentional and safe, but avoid trapping ordinary gameplay in unavoidable insolvency.

### Recommended occupational reference bands (not rank or level gates)

| Classification | Proposed factor | Illustrative cp/hour at base 9 |
|---|---:|---:|
| Ordinary unskilled | 1 | 9 |
| More demanding unskilled | 4/3 | 12 |
| Supervised trade assistance / apprentice | 1.5 | 13.5 (quote once in whole cp per assignment) |
| Competent tradesperson | 2 | 18 |
| Experienced specialist | 3 | 27 |
| Master craftsperson | 4 | 36 |
| Rare expertise / high responsibility | 6 | 54 |

Actual competence, responsibility, difficulty, productivity, tools, scarcity and employment arrangement determine value; Character level alone does not. Apprenticeship may legitimately involve lower cash wage plus authorized meals, lodging or training; declare and value in-kind terms transparently. No mandatory Guild membership for beginner work. No double count of provided tools/benefits. A fixed wage compensates accepted labor/time, not unlimited idle waiting; a piece-rate contract pays verified units with a disclosed expected duration.

## 5. Revised proposed first twelve compensation terms

This is a **replacement balancing proposal**, not a change to canonical content or earlier drafts. The first three witness contexts, objectives and durations are unchanged. Ordinary units are 9 cp; more physical units 12 cp. Two-unit jobs pay the disclosed per-unit amount if partially completed; single-unit jobs only on accepted result, including authorized accurate exception reports. All terms conditional on proven currency execution and local role/context admission.

| Quest | Paid ticks | Rate cp/tick | Full cp | Equivalent for valuation only |
|---|---:|---:|---:|---|
| A Clear Quay | 1 | 9 | 9 | 9 Copper |
| Marks on the Rope | 2 | 9 | 18 | 1 Shard 6 Copper |
| A Receipt Before Supper | 1 | 9 | 9 | 9 Copper |
| A Place for the Grain | 2 | 12 | 24 | 2 Shards |
| The Empty Baskets | 1 | 9 | 9 | 9 Copper |
| A Tally of Barrels | 1 | 9 | 9 | 9 Copper |
| Offcuts for the Yard | 2 | 9 | 18 | 1 Shard 6 Copper |
| Two Loads, Not One | 2 | 12 | 24 | 2 Shards |
| The Ledger Cover | 1 | 9 | 9 | 9 Copper |
| The Day's Marks | 1 | 9 | 9 | 9 Copper |
| Three Sound Boards | 1 | 9 | 9 | 9 Copper |
| A Quiet Hour at the Landing | 1 | 9 | 9 | 9 Copper |
| **Total, all once** | **16** | | **156** | **13 Shards** |

First three witnesses total 36 cp (value of three Shards); W1/W2 together 27 cp. The twelve finite jobs yield only two eight-hour workdays, so they do not provide a full eight-day livelihood; do not market them as guaranteed employment. Recurring employment and other income paths remain a distinct authority. Compare total 156 cp with reference 352 cp eight-day consumption, rather than suggesting one-off quests alone sustain a life. No XP, standing, inventory or relationship effect added by changing wage proposal.

## 6. E4–E6: Connect services, regional prices, production and rewards

**Services and property (E4).** Draft local price schedule only after source check. Shelter 6/12/24 cp above are assumptions for analysis, not rent canon. Obtain real approved provider/service/access terms, capacity, length of stay, condition, payment and expiry. Establish water, upkeep, transport, rent, tool repair, property maintenance and household budgets against actual quantity and duration. Don't use the price of a bedroll as the price of an inn room.

**Regional economy (E5).** Reuse settlement specialization, market rules and the actual civilization engine. [Starfall economy preview](../../packages/engines/civilization-engine/src/starfall-base-economy.ts) estimates rates/stocks/prices at owner-supplied clock, explicitly read-only, not transactional. Record fixed-clock baseline and representative seasonal/shortfall cases from real executable projections. Derive local living-cost index from a fixed comparable basket of actual quoted goods/services where available; unknown items yield unknown or clearly labeled incomplete index, not zero. Starting proposal: use local basket/base basket as a planning index and separately measured labor-demand/skill scarcity; do not automatically multiply prices twice or let every inflated price force an immediate wage increase. Freeze offer amount at acceptance; future offers can use accepted local conditions. Avoid claiming physical route or supply access from a macro trade link.

**Production cost consistency.** Current runtime economy uses a recipe laborRate component from difficulty/skill factors (runtime-economy.ts near L993), not the employee wage schedule. A 9 cp wage could exceed the labor-cost component of existing very inexpensive products; do not simply substitute 9 into all 121 production chains. Audit actual workCycleHours, per-cycle output, workforce counts, market quantity/unit, labor aggregation, raw inputs and tool wear. Distinguish per-worker-hour cost from per-item labor allocation. Example proposed accounting: direct wage cost for a batch = sum(worker hours * accepted wage), per-saleable-unit wage allocation = batch direct wage / accepted saleable yield; materials, wear, overhead, losses and margin remain separately owned. In-kind benefits and expenses counted once. Preserve base values until contradictions are measured and reviewed. Add deterministic before/after test basket and report unacceptable margin/price loops. Do not reprice every item wholesale.

**Starting wealth and adventures (E6).** [Starting bundles](../../packages/content/base/player/starting_bundles.json) have seven authored currency schedules. With the Crown Standard conversion assumed, no modifiers:

| Bundle | Authored wallet (Crowns, Shards) | Equivalent cp | Reference 44 cp living days (illustrative) |
|---|---|---:|---:|
| Laborer | 8, 4 | 1,968 | 44.7 |
| Hunter | 10, 4 | 2,448 | 55.6 |
| Warrior | 9, 3 | 2,196 | 49.9 |
| Crafter | 11, 5 | 2,700 | 61.4 |
| Arcanist | 9, 6 | 2,232 | 50.7 |
| Traveler | 16, 8 | 3,936 | 89.5 |
| Trader | 22, 12 | 5,424 | 123.3 |

Only current supported Traveler founder route is relevant to immediate browser work. [Earlier accepted Soundings receipt](soundings-durable-completion-implementation-record.md) records a fresh Traveler with 16g8s0c and five-gold payment (21g8s0c after) at tick16; current P4 reports five-gold accepted outcome. Not every account has the same start; Legacy modifiers apply. Wallet value is not actual spendable purchasing power until shop/service/exchange authority exists. The hypothetical Traveler reserve covers 89.5 days, over eleven 8-day months. Five Gold Crowns = 1,200 cp at defined ratios, 75 cp/hour across 16 ticks, 8.33x proposed ordinary labor rate; the first 12 work assignments earn 156 cp, 3.96% of unmodified Traveler currency and 13% of the adventure payout. These are material economic pacing questions, not evidence that existing grants are broken.

Preserve current starting bundle money, existing gold payment and old authored quest/template rewards during initial work implementation. If the long-term desired identity is subsistence-to-wealth, consider a later controlled starting-reserve target expressed in days of expenses plus explicit equipment grant policy, risk/skill/expense and narrative justification for major contracts, in-kind pay, property/household inheritance. Do not impose poverty or rewrite a completed receipt. Separate balance approval for altered grants and adventure rewards.

**Contract compensation formula (proposal).** For an approved contract, calculate labor or fixed piece amount, add approved scarcity/skill/hazard/urgency/responsibility premiums only if not already in the base quote, approved reimbursements and explicit bonuses; item rewards remain authorized separately. Freeze terms before acceptance; pay derived verified outcomes. For rank F routine work use ordinary/physical rate, no hazard premium. Existing generic quest generator coinBase + 2*quantity and bonus items remain distinct legacy inputs with unverified denomination; audit exact consumers before migration. Never treat a numeric rank or generic raw coin field as equivalent to Crowns or Copper by inference.

## 7. E7: Executable scope and acceptance gate

After P5 and explicit approval of the bounded work terms and context, prepare one Codex package for checked currency accounting and the first two local work witnesses (third handoff conditional). Preserve existing account/World and campaign head, CAS, replay and receipt ownership. Use actual authoritative wallet terms and no physical coin conversion until supported; do not require a full market or wage engine before two finite paid work assignments. Clearly label bounded authored compensation, not conserved employer payroll. Validate integer rounding/overflow, exact denomination delivery, before/after total cp, partial and withdrawal pay, stale and duplicate publication, cold restart, archive/lifecycle, existing Soundings and Classic compatibility, and display of actual denominations vs equivalent value. Source/manifest history preserved; no separate currency owner database or broad legacy migration. Actual market buying, change making, coin storage limits, provider availability, household accounting, repeatable budgets and regional dynamics are subsequent focused packages.

## 8. Decisions and recommendation

- **Directed naming:** use fantasy/RPG labels Copper Penny, Silver Shard, Gold Crown, Platinum Solar; optional compact Copper, Shard, Crown, Solar. Retain existing canonical ratios/keys and historical owner purse rule.
- **Recommended for approval:** 9 cp ordinary / 12 cp more physical per accepted hour as provisional Starfall rates. This revises 6/8 proposal based on explicit eight-day budget; 44 cp/day, 48 paid hours and 1.20 coverage are calibration assumptions. If actual prices or resource requirements disagree, revise before live offers. Authoring contexts and finite availability still pending owner's earlier requested approval.
- **Do not change yet:** 1,617 item base values, starter wallet grants, Soundings five-Gold-Crown compensation, other quest rewards, global prices or source schema. No auto coin conversion.
- **Next step:** owner review of the proposed wage/basket model and W1–W3 contextual roles; then create scoped executable work order contingent on P5. Remaining balancing work can be done in parallel as source/design evidence without changing current prompt or runtime. No claim of local tests executed in this connector pass.
