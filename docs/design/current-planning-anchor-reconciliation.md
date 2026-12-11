# Lineage: Reforged — current game and design

Reviewed 11 December 2026 against master `a7cb6423e1d83a92404090a8002ae964e1917177`. The [game version](../../GAME_VERSION) is **0.1.1-prealpha**, Early Pre-Alpha / First Playable, **INTEGRATED_LOOP**. [DEV-0.7.9](../dev/u3-milestone-classification-2026-12-08.md) is the engineering milestone. Neither label implies a hosted release.

## What a player can do

Start with `npm run ui:dev` on loopback. Create a Chronicle World, finalize or recover a Starfall founder and select the Character from the World roster. Inspect the scene, Character and Inventory. Use an available interaction to find work, follow commitments in the journal, save to the original slot and continue from the accepted World state. Save before leaving. A preview, an unsaved choice and a paid commitment have different consequences.

| Capability on master | Boundary and acceptance |
| --- | --- |
| [World, founder, Save and resume](../dev/world-bound-gameplay-acceptance-p5-2026-12-03.md) | The bounded Soundings of Ashen Reef journey uses a linked Character and World clock. Keep the original Save slot. |
| [Clear Quay work](../dev/starfall-w1-master-integration-2026-12-05.md) | One finite assignment with contextual acquisition, payment and replay protection. Soundings retains its own rewards. |
| [Scene and interactions](../dev/u1-master-integration-2026-12-06.md) | Show the situation and actions available to this Character. Use existing owners for effects. |
| [Character and Inventory](../dev/u2-master-integration-2026-12-07.md) | Inspection is distinct from applying an equipment change or consuming an item. |
| [Interaction details and journal](../dev/u3-milestone-classification-2026-12-08.md) | Harbormaster, Clear Quay and Soundings share details. The read-only journal separates categories and reconciles confirmed work before filtering. |

## Which UI owns what

The [development scripts](../../apps/rpg-ui/package.json) select [Vite mode and verified World source](../../apps/rpg-ui/vite.config.ts). [App](../../apps/rpg-ui/src/App.tsx) delegates to [EpochApp](../../apps/rpg-ui/src/EpochApp.tsx). [InGameShell](../../apps/rpg-ui/src/game-shell/InGameShell.tsx) selects the native Character review for eligible v3 snapshots. The legacy shell still uses TopStatusBar. Keep `npm run ui:dev:classic` for Classic checks. A result on one header cannot certify the other.

[PR #104](../dev/development-mainline-cutover-and-cleanup-2026-11-28.md) made the New UI the local development default. Its earlier review checkouts supply no runtime files. Keep the [standalone preview and manifest](../prototypes/README.md) for artwork, palette, creator flow and interaction reference. The [migration witness](../dev/new-ui-mainline-final-acceptance-2026-11-23.md) records v7/v8 account compatibility. Neither the preview nor a staging bundle establishes current Save behavior.

## Design decisions that still matter

- **Lineage and consequence.** Characters develop through choices in a grounded world. Family history, places and inherited consequences provide continuity. Preserve classless progression where supported. See the [system ledger](future-system-design-ledger.md) and [World entry and succession direction](core-world-entry-hardcore-prestige-and-succession-product-direction-2026-11-09.md).
- **Discovery through circumstances.** Players learn about work through observable people, places, boards and events. The [scene-first decision](contextual-scene-first-gameplay-ui-direction-2026-12-04.md) supersedes the free-standing quest button example in the older UI proposal. Examples of terrain or encounters do not create authored content.
- **Continuity has limits.** [Heir creation](heir-creation-and-activation-design-intent-2026-11-21.md) and [inheritance](heir-world-entry-prestige-assistance-inheritance-intent-2026-11-21.md) guide future design. Succession activation, wider geography, additional Save slots and hosted rollout remain outside this accepted loop. Preserve original map sources and unresolved geography decisions.

## Current work and precedence

The [current handoff](../dev/current-gpt-handoff.md) separates accepted master from isolated repair work. The [active instruction](../dev/current-codex-prompt.md) controls execution. Consult [repository rules](../../AGENTS.md), the [workflow](../dev/repository-first-agent-work-protocol.md), [branch register](../dev/branch-disposition-register.md) and [deferred routes](../dev/historical-version-and-deferred-route-register.md) for their respective decisions. Use the [roadmap](../dev/project-roadmap.md) for progression criteria.

Earlier “next” instructions describe the date and branch that issued them. Read the [complete earlier reconciliation](planning-history-through-2026-12-09.md) for provenance. A later review branch can document a failure without changing accepted master.
