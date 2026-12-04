# W1-B1 — Native Clear Quay contract checkpoint

2026-12-04 Eastern · `W1_B1_NATIVE_CONTRACT_CHECKPOINT / W1_B2_ATOMIC_OWNER_AND_SOURCE_PENDING`. Isolated implementation checkpoint with no milestone acceptance. Development impact `supports_current_band`, Game-version impact `none`. Game `0.1.1-prealpha`, posture `INTEGRATED_LOOP`, accepted `DEV-0.7.5` and `DEV-0.7.5.1`.

| Identity | Verified source |
| --- | --- |
| Inspected `master` and branch base | `4029cb2c5cf1f11e6d6a883ececc80a060fef915` |
| Accepted P5 runtime | `e52a04b88ebe0595c074e0bf690b7ec82b9f5329` |
| Connector integration | `5d62a76bc12527f1670a120d9668204bc0fe2686`, six commits fast-forwarded on the isolated branch. Five additive docs paths. |
| Executed B1 contract | `e11ce2261d87d065668a27b2a51fe192d471093e` on `codex/starfall-w1-b1-native-contract-2026-12-04` |
| Receipt publication | Commit adding this receipt on the isolated branch. Resolve with `git log --diff-filter=A --format=%H -- docs/dev/starfall-w1b1-native-contract-checkpoint-2026-12-04.md`. |

## Changed and protected paths

- [Quest definitions](../../packages/content/base/civilization/quest_definitions.json) add exactly one `quest_definition.starfall_clear_quay`. Its finite hour, role-only Duty Harbormaster, three debris groups, loose board and borrowed tools follow the [owner decision](../design/starfall-w1-clear-quay-bounded-context-decision-2026-12-04.md). Generic coin, item, bonus and standing fields are empty. Removing the new record from the candidate yields the exact prior catalog content.
- [Native transition](../../packages/engines/game-engine/src/native-clear-quay.ts) and [record contract](../../packages/engines/game-engine/src/native-clear-quay-record.ts) define strict commands, bound identities and a stable occurrence derived from definition/terms plus World, character and campaign. Offer observation is read-only. Accept and pre-work withdrawal cost zero, reacceptance keeps the occurrence, and a paid phase is terminal. The source gate checks manual slot binding, accepted onshore locality and posture, and suspends work during active Soundings while leaving the Soundings route available. The complete candidate advances one clock tick with existing clock and body-state helpers and applies checked `+9` copper. It projects the one work result, keeping gold, silver, tools, inventory, XP and standing intact. The before/after wallet, tick, bound source and fixed work result form the paid record.
- [Native snapshot gate](../../packages/engines/game-engine/src/native-campaign-rules.ts) validates the exact wallet, phase, result and journal when W1 is present. Legacy absent-W1 wallet behavior stays compatible. Reserved W1 journal or quest-index evidence without a matching occurrence is refused. The [focused tests](../../apps/rpg-ui/tests/native-clear-quay.test.mjs) use real native creator, transition and Soundings functions with bounded source fixtures. These adjacent native modules are TypeScript-only. The package barrel and JavaScript mirrors have no new exports.
- All seven predecessor manifests were inspected for active B1 pins. The V4–V7 verification chain passed, including V7 `sha256:c80c28b2e5be72d564f833f386ac12fe55410fece0461add444e9ca5a2b18de9`. Source history, manifests, Vite config, World progress, World founder, clean-epoch and campaign owners, Save manager, existing native Soundings files, shared contracts, UI callers and `GAME_VERSION` match the inspected base. The pure transition is unreferenced by production callers. B1 only adds structural native snapshot validation and the new authored definition to the existing inputs.

## Executed checks

| Command | Result |
| --- | --- |
| `node --test tests/native-clear-quay.test.mjs tests/native-reef-return.test.mjs` from `apps/rpg-ui` | Exit 0, 7/7. Six B1 cases and the retained native Soundings regression. Covers 36 malformed wallet fixtures including the original 32, exact six physical amounts, safe boundary and overflow, unsafe elapsed seconds, phase reacceptance, competing identities, unsupported context, and shape tampering. The Soundings test covers payment in both orders and accepted-work suspension/resumption using native fixtures and historical source replay. |
| `node --test tests/unit/first-world-founder-source.test.mjs tests/unit/first-world-a2b-source.test.mjs tests/unit/campaign-persistence-foundation.test.mjs tests/unit/player-soundings-turn-in.test.mjs tests/unit/player-soundings-turn-in-persistence.test.mjs` | Exit 0, 55/55. Includes 38 source/persistence and 17 Soundings checks. |
| `npm run tool:content-lint` | Exit 0, 72 files checked. Schema and catalog comparison retained all prior records. |
| `npm run typecheck:ui:node` | Exit 0. |
| `node node_modules/vite/bin/vite.js build --outDir ../../.codex-local/w1-b1-20261204/vite-dist` from `apps/rpg-ui` | Exit 0. Standard chunk sizing, import and timing warnings. Build exercised current pinned source. |
| `npm run ui:build` before and after B1 | Exit 2, 118 inherited diagnostics. Both full logs SHA-256 `3841584838ce595d98d4d45dff0a0563de54a4ad15dbe9eed5c197ffddc7eb53`. Initial candidate run had three additional TS2550 diagnostics because `Object.hasOwn` exceeds the UI target. Own-descriptor checks resolved all three. |
| `git diff --check` and `git diff --cached --check` | Exit 0. |

The scope proof covers a pure native transition, structural read admission and Soundings coexistence through real native fixture boundaries. Coherently forged history, real World permission, durable exact retry, atomic publication, cold resume, and archive admission of W1-bearing state remain B2 gates. Canonical game data, term gating and pure scope checks do not authorize a live payment on their own. P5, W1-A browser coverage and the regional audit were reused at unchanged owner boundaries.

`FP-001`, `FP-002`, `FP-003`, `FP-017`, `FP-021` distinguish the executed fixture path from the eventual local World caller. `FP-004`, `FP-005`, `FP-006`, `FP-012` cover immutable input on denial, duplicate phase refusal and the required future durable retry evidence. `FP-007`, `FP-008`, `FP-009` cover additive coordination, exact Connector comparison and separate source/candidate/publication identities. `FP-011`, `FP-013`, `FP-014`, `FP-015` cover pin preservation, retained owner data, strict shape and checked derived wallet/clock. `FP-018`, `FP-019` remain protected at the current owner boundaries. `FP-022` is applied in the pure transition by rechecking the current source at effect admission. The [branch register](branch-disposition-register.md) records the 79 open PRs, original 53 worktrees and four retained Starfall evidence refs. B1 used bounded foreground commands with closed Vite test instances. The scratch build and logs were removed after checks.

The next route is the coupled [W1-B2 continuation](starfall-w1b2-owner-source-continuation-2026-12-04.md), on the isolated B1 lineage. B3 owns UI wiring and B4 independent acceptance. Suggested receipt commit `docs: hand off the W1-B1 native contract checkpoint`.
