# W1-A — A Clear Quay executable admission receipt

2026-12-04 Eastern · `W1_A_EXECUTABLE_PREFLIGHT_COMPLETE / W1_B_OWNER_AND_SOURCE_CHANGES_REQUIRED` · Unversioned, development and Game-version impact `none`. Game `0.1.1-prealpha`, posture `INTEGRATED_LOOP`, primary `DEV-0.7.5`, accepted support `DEV-0.7.5.1`, P5 `WORLD_FOUNDER_P5_ACCEPTED_LOCAL_INTEGRATED_LOOP`.

## Source, authority and publication

| Checkpoint | Verified identity |
| --- | --- |
| Starting and live remote `master`, tracked worktree clean | `12b5ed106fee80a6fcc9011471419b091d8cdc13` |
| Accepted and tested runtime | `e52a04b88ebe0595c074e0bf690b7ec82b9f5329`. No production delta from this runtime through the inspected base and W1-A. |
| Connector head and exact fast-forward integration | `a2621b3c80a985af24f1854b42cb6b77041cb06c`. The original base equals the inspected `master`. Four commits added six documentation paths with zero removals. |
| Original Connector evidence and blob | `2e7dba98a669b78a3ba694da3f73d0511cdc718c` / `a275942f4b02c0d6162e27d08d9e2a73bc3d5e73` |
| Exact owner decision | `fc083806c54a6da56e53481cd26373bf9baf3ca2`. The earlier context-pending language records the original review. |
| W1-A receipt publication | The `master` commit adding this receipt. Find its exact SHA with `git log --diff-filter=A --format=%H -- docs/dev/starfall-w1a-wallet-and-source-admission-2026-12-04.md`. |

The [owner decision](../design/starfall-w1-clear-quay-bounded-context-decision-2026-12-04.md) governs the finite supervised assignment, and the [Connector packet](evidence/starfall-w1-admission-connector-preflight-2026-12-04.md) records the reviewed index of source and caller blobs. Existing regional economic research and [P5 browser evidence](world-bound-gameplay-acceptance-p5-2026-12-03.md) were reused within their verified scopes. The normal fresh founder’s accepted site label was `Starfall Port` and its travel locality `settlement.starfall_port`. Changing a clone’s label to `Survey Anchorage` resolved `location.ashen_reef` with the same settlement ID. That focused resolver fixture establishes why W1 must use accepted onshore context as well as settlement identity. The first accepted founder and completed Soundings onshore projections can both expose the approved Harbormaster offer. The source establishes no current Clear Quay definition, accepted occurrence or pay command.

## Wallet and actual admission

The [Chrome probe](../../apps/rpg-ui/tests/world-wallet-admission-browser-qa.py) created a normal disposable World founder on localhost. Its initial owner-read wallet was `16g / 8s / 0c`. The probe cloned the accepted snapshot for each case and varied only its wallet. Each artifact case used its own isolated campaign database in the disposable profile. The normal World database was exercised separately for the denial probes. The test reads the native engine and Save validators, serializes with the production persistence helper, reads the snapshot, builds the real native artifact, publishes through the existing `CampaignIndexedDbStore`, closes the handle, and opens the same fixture database to compare immutable artifact and slot bytes and returned amounts.

| Fixture input `g/s/c` | Native validator, serialized reader, artifact builder | IndexedDB publication and reopen | Slot funds label |
| --- | --- | --- | --- |
| `16/8/0` | Accepted | `16/8/0` | `16g 8s` |
| `16/8/7` | Accepted | `16/8/7` | `16g 8s 7c` |
| `16/8/9` | Accepted | `16/8/9` | `16g 8s 9c` |
| `16/8/12` | Accepted | `16/8/12` | `16g 8s 12c` |
| `16/8/16` | Accepted | `16/8/16` | `16g 8s 16c` |
| `16/8/20` | Accepted | `16/8/20` | `16g 8s 20c` |

The six exact cases establish physical representation, serialization and durable artifact storage, including balances at and above twelve copper with unchanged gold and silver. The checked-arithmetic witness is `16g / 8s / 7c → 16g / 8s / 16c`. Copper `9007199254740982` is the last safe input for `+9`, producing `9007199254740991`. Inputs `9007199254740983` and `9007199254740991` produce unsafe results. The offset calculation and the independently persisted wallets establish feasibility. An actual W1 transaction or W1 retry still requires the W1 owner.

| Malformed fixture | Native engine and Save admission / JSON snapshot reader | Builder | Isolated campaign publication |
| --- | --- | --- | --- |
| One denomination missing, `-1`, `1.5`, or `9007199254740992` | All accepted in each denomination | Accepted | All 12 committed and reopened. A missing field stayed absent. |
| One denomination is `'16'`, `null`, `true`, `NaN`, `Infinity` or `-Infinity` | All accepted. JSON encoded the three non-finite inputs as `null`. | All accepted | All 12 silver/copper cases committed and reopened. The six gold cases failed `invalid_record` at artifact envelope version or identity. |
| Whole wallet missing or `null` | Both accepted | Both failed `TypeError` on reading `gold` for metadata | Unreached |

The scope of the gap is 32 malformed fixtures, 24 durably admitted by the isolated campaign store. The gold asymmetry comes from `buildSaveMetadata` copying gold into `metadata.gold` and `isSaveSlotMetadata` allowing only `number` or absent there. It admits fractional, negative and unsafe numbers and provides no silver/copper validation. Non-finite JSON conversion and presentation formatting do not validate a wallet. The actual campaign core and native snapshot guard cover other invariants. W1-B must add strict pre-serialization physical wallet validation and exact checked addition at the W1 owner boundary, with W1-bearing native read validation. A blanket legacy tightening or healing migration is outside this package.

The real `saveWorldProgress` refused `w1_complete` with `conflict`, because the owner dispatch only admits the bounded Soundings action set. A valid Soundings quest preview carrying extra occurrence and amount fields matched the original seven-element fingerprint and produced the uncredited wallet. Direct `publishDescendant` with the same bound head, proper consumer plans and changed copper refused with `This campaign requires the World-bound owner.` All World archive families compared equal before and after those probes. Standalone fixture publication is evidence of a lower-level admission gap. The authority for lawful mutation remains the existing scoped World transaction.

## Historical receipt and retained command compatibility

- The native Soundings owner credits gold only, requires safe `gold + 5`, and retains `goldBefore`, `paymentGold: 5`, source account/continuity/artifact/publication/revision/slot, and source/survey fingerprints. Its local snapshot guard binds the immutable record to the completed journal, matching IDs and valid clock. The campaign store’s `validateNativeSoundingsRetainedSource` replays the original full source and compares the full accepted projection and recorded first result. `verifyNativeSoundingsInTransaction` finds that exact first payment artifact on later descendants and compares its receipt. Publication also rejects changes to the preceding receipt. The survey chain has its own exact predecessor and retained-stage reader. P5 covers actual paid and restored native campaigns. The focused unit results below separately cover retained legacy Soundings authority.
- For W1-before-Soundings, the retained first Soundings source must include the legitimately credited copper and immutable W1 record. Gold payment leaves copper intact. For W1-after-Soundings, leave the original paid artifact, result, `goldBefore`, source fingerprint and survey bytes intact. The later wallet is never used to recalculate historical gold payment. For both orders, the first World intent, original slot, account-consumer relationships and pinned genesis survive. Reproduce both orders at W1-B, including a later Save and restore.
- Current `worldProgressFingerprint` serializes `[worldRevision, characterId, artifactId, sourcePublicationId, accountRevision, kind, idOrNull]`. `checkWorldProgressBinding` parses those seven elements, ties source identities to `descendantPublicationRecoveries`, checks command eligibility and validates slot, artifact, control, clock and completed consumers. That readback cannot reconstruct omitted work terms or independently prove W1’s wallet delta. W1 needs a strict versioned command, receipt and retained-source replay that bind occurrence, terms, action, exact account/World and original address, accepted result, wallet, clock and consumer plans. Preserve the legacy seven-element read path. The [W1-B work order](starfall-w1b-clear-quay-work-order-2026-12-04.md) defines the new tagged path, same-slot transaction, phase/receipt immutability, atomic replay and archive constraints.

## Historical source succession

The live V4–V7 chain returned these exact fingerprints. All versions resolve the historical worker lineage, with V7 returning the V4 worker source unchanged.

| Build/source version | Fingerprint |
| --- | --- |
| V4 | `sha256:bc1620c7b63ca410aa38f3962ca958b3130289922ee52f9208221abd1b1e0370` |
| V5 | `sha256:ad47a4ecdbe2bf4acaac5dafef45d16105b310f68b0fa1e004a1f6b15223a777` |
| V6 | `sha256:edfcb51a8b30a30d9116e6664006f1a1c4d41a1012e285b7bde2d2897ff16cb1` |
| V7 | `sha256:c80c28b2e5be72d564f833f386ac12fe55410fece0461add444e9ca5a2b18de9` |

The [V7 manifest](../design/first-world-progress-source-manifest-v7.json) and [verifier](../../apps/rpg-ui/build/first-world-progress-source-v7.mjs) seal the World owner, founder contract, command replay, Vite config and verifier itself. [V5](../design/first-world-founder-source-manifest-v5.json) also seals the campaign artifact owner, creator, founder candidate and account adapter. `historicalEntrySourceReader` routes the V6 owner, founder contract and Vite bytes through the V6 history files. V6’s `historicalFounderSourceReader` routes its changed V5 paths, and V4’s `historicalWorldSourceReader` selects the earlier configuration, World transport, engines and account-owner bytes. V4 seals the shared contracts. W1 can use a local native snapshot extension and avoid modifying that contract or the historical worker.

| W1-B anticipated protected edit, at exact inspected blob | Historical reader strategy |
| --- | --- |
| `cleanEpochAccountStore.ts` `549739db6cd09c814b94cf7988b4de0b2da080f9` | Preserve exact V7 bytes as `cleanEpochAccountStore.v7.ts.source` and leave V3/V5/V6 history maps effective. |
| `worldGameplayProgress.ts` `91dc433fb083e272abd77e720771690e22919908` | Preserve exact V7 bytes as `worldGameplayProgress.v7.ts.source`. |
| `vite.config.ts` `cef373419c851efaae00fcc33b435de5e489292b` | Preserve exact V7 bytes as `vite.config.v7.ts.source` and keep earlier config overrides. |
| `campaignIndexedDbStore.ts` `8c8605b7b0117b4e92018a78e81930b529ef27c9` | Preserve the exact V5 bytes, which are still live at V7, as `campaignIndexedDbStore.v5.ts.source`. V7’s nested historical readers presently pass this path through. |

Add a V8 source verifier and manifest over the new current contract and pin paths. Its new outer historical reader maps only the changed predecessor logical paths to the copied files under `docs/design/first-world-source-history`. Compose it outside `verifyWorldProgressSource` so the nested V6/V5/V4 overrides still select their own exact versions. Leave the V7 verifier (`7a2ca00696d4694c7711bd60fdb49e8b2e40d183`), V7 founder contract (`b4279c249da1aae11c4436deadc1b4f0ecb2a306`), manifests, source-history files and start/genesis identities untouched. Switch all three live verifier call sites in `vite.config.ts` together: local dev transport, direct build admission and verified worker plugin. The new verifier returns the historical worker unchanged. No digest rewrite for old Worlds and no automatic schema, Save envelope or archive conversion.

The [source test](../../tests/unit/first-world-founder-source.test.mjs) individually changed one byte in memory on each planned protected path and observed pin refusal. Replaying the same verifier with the exact original bytes mapped at those paths restored the identical V7 fingerprint and V4 worker. W1-B must update that probe to use the actual historical copies and new verifier, reject tampering of both generations and historical mapping, and run P5 readback/archive compatibility against the successor. This run did not write a successor, a history file or a production pin.

## Verification and remaining gates

| Command | Actual result |
| --- | --- |
| `python apps/rpg-ui/tests/world-wallet-admission-browser-qa.py http://127.0.0.1:53852` | Exit 0. Six wallet cases, 32 malformed cases, arithmetic boundaries, onshore resolver, World refusal and unchanged archive checked. The earlier attempt at port 53851 exited 1 due to a probe JavaScript quoting error before any wallet probe. The corrected JavaScript passed `node --check` and the final browser run. |
| `node --test tests/unit/first-world-founder-source.test.mjs tests/unit/first-world-a2b-source.test.mjs tests/unit/campaign-persistence-foundation.test.mjs` | Exit 0, 38/38, including the new in-memory source-history witness. An initial run before adding that witness passed 37/37. |
| `node --test tests/unit/player-soundings-turn-in.test.mjs tests/unit/player-soundings-turn-in-persistence.test.mjs` | Exit 0, 17/17. Covers existing Soundings authority and legacy persistence, alongside native P5 evidence. |
| `git diff --check` and `git diff --cached --check` | Exit 0 for scoped integration and W1-A changes. |

Run the browser probe with Python Playwright, `CHROMIUM_EXECUTABLE`, and `LINEAGE_TASK_OWNED_ORIGIN` set to the exact loopback URL. Launch `node node_modules/vite/bin/vite.js --mode new-ui-development --host 127.0.0.1 --port 53852 --strictPort` from `apps/rpg-ui` using the repository process manager. The probe uses a temporary Chrome profile, stores fixture records only inside that profile, and closes the contexts and DB handles. Both task-owned servers stopped and lost their listeners. W1-A changes docs and probes only. The 118-diagnostic failing UI build is inherited from P5. The UI build, broad P5 browser matrix and economy audit were outside this pass.

`FP-001`, `FP-002`, `FP-003`, `FP-017` and `FP-021` separate actual owner calls and isolated fixture reachability from W1 acceptance. `FP-004`, `FP-005`, `FP-006` and `FP-012` retain whole-graph denial, existing exact retry evidence and required new occurrence retry/atomic checks. `FP-007`, `FP-008` and `FP-009` cover exact Connector ancestry, additive coordination and distinct source/publication identity. `FP-011`, `FP-013`, `FP-014` and `FP-015` cover historical pin provenance, the malformed metadata/admission gap, and source-derived wallet, locality and clock. `FP-018` and `FP-019` keep lifecycle scope and corrupt archive/destructive preflight at the owner boundary. The [branch register](branch-disposition-register.md) records open PRs, 53 worktrees, and the three retained Starfall refs and consumers.

W1-A closes executable preflight. W1-B requires the strict validator and checked credit, scoped native occurrence/work owner, tagged replay and exact retained receipt checks, and V8 source succession. Its [work order](starfall-w1b-clear-quay-work-order-2026-12-04.md) is bounded to one A Clear Quay occurrence through the existing World and campaign owners. Gameplay activation, any W1 exact-once or lawful credit claim, and wider release acceptance remain held pending that implementation and ordinary browser evidence.
