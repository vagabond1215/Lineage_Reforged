# V8 and genesis worker — verified source custody and held successor decision

2026-12-08 Eastern. **V1_V8_MANIFEST_FINGERPRINTS_MATCH / V8_43_AND_WORKER_50_BLOB_PINS_MATCH / HISTORICAL_20_ARCHIVES_MATCH / SUCCESSOR_ACTIVATION_HELD**. Unversioned Connector evidence. DEV-0.7.8 / Game 0.1.1-prealpha / INTEGRATED_LOOP unchanged. U3-D remains controlling; no source, tests, canon, deployment, publication or milestone changes.

## Exact baseline and evidence limits

Master 0dbf9e6644dd9f2c70703a6a5801a301cc776657; Codex isolated U3 R1 b833fc2cf1aad5ba71a90459396afc86541c987f; U3-D preparation 51b801802ab7d588e238e51da62ed51138c8975a (this branch's parent). Independent debt 768e78763747675c91e0c49d052f6536874c9226, W2/W3 b3694daeb0d3f8dd8565f6b67edea0b7f383c578 and encounter d1bc0b228bcb86c00b58543d0ad1bfe357005562 are siblings, not automatic dependencies. [Previous downstream evidence](u3-post-b2-downstream-prework-2026-12-07.md) and [W1-B2 owner/source receipt](../starfall-w1b2-owner-source-checkpoint-2026-12-04.md) remain controlling evidence of earlier execution.

Connector independently fetched all 8 manifest JSONs, recalculated every fingerprint (including V1 plus registry intermediate), using a separate ASCII SHA-256 implementation self-checked against the standard abc digest, and matched every parent edge. All 43 current V8 paths, all 50 effective worker-pack entries and all 20 mapped historical archive paths were individually compared with exact Git blob metadata at the parent; 11 additional direct predecessor pin comparisons also matched. These counts overlap, not 124 unique dependencies. This verifies remote Git identities and manifest arithmetic, NOT executing repository verification code, checking checkout LF/CRLF or BOM bytes, bundler graph closure, runtime equivalence or actual old-reader restore. No local worktree, raw logs, test runs or browser access. Re-run production verifiers and witness tests locally.

## 1. Identity ledger (full SHA-256 values, prefix sha256:)

| Layer / manifest blob | Pin count | Recomputed fingerprint |
| --- | ---: | --- |
| V1 8dd06caec702c439ed36b59ac24c146b266adffb | 41 | 9482870a7784f877bb8c789f65f29dea8fd62a18392381dc1ffd7a3f7e2659eb |
| V1 plus registry cf58c82d4703b6fbc209e7701233881cdad415f3 | 42 | c489ca61176bc3a2100f9ee80839760fc2733c9bce84be1555abe3525f3537ca |
| V2 573ff2566dff73b6f64785180624ee2e379f8311 | 8 additional | 63ba33dc9873ce49e2a2d98ba9744e9e0c45a2ac88ef244212968bb371752437 |
| V3 25477117764ad35a91ffab1526f1ae810344c98d | 5 | 90d19ed5fa6f9c06bc093d6f775b65a5b69ad12b66a40362bd42a3bf948cfe33 |
| V4 3295662e10a1d9221f76c0e0663688bb3509713f | 9 | bc1620c7b63ca410aa38f3962ca958b3130289922ee52f9208221abd1b1e0370 |
| V5 ee166fca725bdcd60c77aae5fa03e067cfd280b2 | 9 | ad47a4ecdbe2bf4acaac5dafef45d16105b310f68b0fa1e004a1f6b15223a777 |
| V6 6899cc0ea9ea6712cfaf7bc110870af38249984a | 5 | edfcb51a8b30a30d9116e6664006f1a1c4d41a1012e285b7bde2d2897ff16cb1 |
| V7 83431cf1cfdba283d24f18855f3824c13efef9e3 | 5 | c80c28b2e5be72d564f833f386ac12fe55410fece0461add444e9ca5a2b18de9 |
| V8 8a0c917ee460c2e6b8afee863a12ddf5e5d9890f | 43 | 413d9771fbbfbe92ef2cdb917200bd0e35c923700c1583e4ef96d44e1f7db135 |

V1 sorts pin lines path TAB sha LF; V2 hashes JSON [format,loaderVersion,compactVersion,scenario.id,scenario.version,previousFingerprint] + LF + sorted 50 pin lines. V3–V8 hash format LF parent LF ordered pin lines. V4 overlays exactly six effective worker paths (five civilization TS and worker plugin) onto the original 50 entries; V2 runtime fingerprint remains the compact genesis identity while V4 source fingerprint binds those overlay changes. V5–V8 forward parent.workerSource unchanged. Therefore the V2 runtime identity alone is NOT a fresh digest of all effective V4 worker bytes; require both source chain and byte map equality. Do not conflate source version, worker runtime, snapshot/envelope, DB store names, archive, World version, Game version or DEV milestone. No new source V9 label found by targeted branch and default-source text search; not an exhaustive reservation search. Existing worldPlayableHeadsV9 store is unrelated. A next V9 source label is candidate only.

## 2. Historical reader routing map, all 20 exact archive pins verified

All physical files below under docs/design/first-world-source-history/. Mapping is logical path to archive, not a runtime import replacement.

| Predecessor reader boundary | Archive names | Count |
| --- | --- | ---: |
| V4 -> V1/V2 | economy.ts.source, runtime-economy.ts.source, settlement-simulation.ts.source, spatial-world.ts.source, transport-runtime.ts.source, first-world-source-worker.mjs.source | 6 |
| V4 -> V3 | cleanEpochAccountAdapter.ts.source, cleanEpochAccountStore.ts.source, vite.config.ts.source | 3 |
| V4 own frozen special reads | first-world-source-v4.mjs.source, vite.config.v4.ts.source | 2 |
| V6 -> V5 | cleanEpochAccountStore.v5.ts.source, vite.config.v5.ts.source | 2 |
| V7 -> V6/V5 | cleanEpochAccountStore.v6.ts.source, worldFounderContract.v6.ts.source (matches V5 contract), vite.config.v6.ts.source | 3 |
| V8 -> V7/V5 | campaignIndexedDbStore.v5.ts.source (matches V5), cleanEpochAccountStore.v7.ts.source, worldGameplayProgress.v7.ts.source, vite.config.v7.ts.source | 4 |

Reader composition is outer V8 historicalProgressSourceReader, V7 historicalEntrySourceReader, V6 historicalFounderSourceReader, V4 historicalWorldSourceReader. Each maps its own predecessor's logical paths; V4 explicitly uses archived original verifier/config for its own pins, while V5 pins the live V4 verifier. Existing archive path requests pass through rather than getting overwritten by outer mappings. Never archive one latest file over an existing predecessor or apply a blanket basename remap across nested versions. A new successor should select only actual changed logical paths that predecessor verification reads, with exact pre-change bytes under unique archive names and a frozen accepted parent fingerprint. Verify actual nested read trace, including unchanged paths. Keep old V1–V8 manifest bytes and existing archives immutable. Verify both old and new bytes even when a repair is believed equivalent. A hash reader does not execute the historical gameplay implementation: separate actual retained replay/version dispatch and old/new runtime reader admission tests are mandatory.

## 3. Worker isolation and local entry

| Source | Blob | Observed contract |
| --- | --- | --- |
| build/first-world-source-pack.mjs | 3e58c4654091424e6a6e88c207b9f98b4ae1af87 | Exact Git blob SHA-1; only exact reverse CRLF normalization if needed; preserve BOM |
| build/first-world-source-v4.mjs | 4054b0997f900d53f2cc76b3ecbd79be6d9e0169 | Historical readers and effective 50-entry overlay |
| build/first-world-work-source-v8.mjs | 38eb6018c39d39092792bdcf080765baa5470fd7 | Hard expected V7 parent; ordered 43 exact pins; returns parent's workerSource |
| build/first-world-source-worker.mjs | 46b07f877fc9442a58692adea06a1acdc8eca80f | Build plugin rejects node: and unpinned JS/TS transformed modules; checks code vs canonical text, adapts exact loader seam, emits verified content assets |
| build/first-world-browser-loader.mjs | 61dba4d9b991fedff27d406d1eff14382c6ba384 | Rewrites only canonical content.js node:fs read into verified content reader |
| build/first-world-local-source.mjs | ca6d4eed395e8b27f25f5b95e2794a869b8db385 | Local new-ui-development serves same verified build through loopback-only middleware; failed compilation returns 503, clears cached promise |
| vite.config.ts | 71b5e594ea726a3b3d9723ee5e49e31c746d4a46 | Build verifies V8 before Cloudflare plugin; local and build worker both use same verified workerSource |
| world-source/worker.mjs | 6fe54ae5b6a0cfc82ed653ee512b74bec8250bef | Preload canonical content, prepare tick-zero candidate, message result |
| world-source/candidate.mjs | d7847b64e267cf3d619e2f3023fb2c55c06f2a43 | Uses registry and template, retained candidate exact compact equality |
| world-source/worker-content.mjs | 8353e17cab236d201b938fcc602af367ebb0fa05 | Virtual manifest/assets -> canonical content |

No generic bypass, fallback to unverified source or new global Node typings to make worker pass. V4 overlay path verification does not authorize changing future tick-zero results under old identity. If successor only changes gameplay owner, preserve effective worker byte map and candidate output, including existing compact projection digest and retained seed. If actual worker graph must change, stop and decide versioned source/retained-world read strategy, projection-equivalent proof or new source contract; separate owner decision for changed tick-zero semantics. Never silently swap old worker content or recompute old genesis receipts. Local dev process restart required for changed sources; cached compiled worker not evidence of fresh verified bytes.

## 4. Direct pins versus behavioral dependencies

The V8 direct path list is not a complete semantic dependency graph. Examples verified by source: native-clear-quay.ts imports advancePlayerBodyState from player-engine index.js, which routes to body-state and difficulty/stat growth; these player files are not direct V8 pins. achievements.ts imports account-achievement-state, account-estate and legacy-account outside direct V8 pins. native-campaign-rules.ts imports physical gear, inventory-use and item/fit definitions; items.json is genesis pinned. Nearby encounter uses combat, spawn, persistence, campaign admission, time and normal-defeat; a new World caller would add previously separate runtime graph. Changing an unpinned dependency can alter historical replay, not necessarily fail manifest verification. This is a dependency risk, not demonstrated broken replay. Verify actual module resolution incl TS vs shipped JS, JSON, imports/reexports, aliases, worker/client/Node contexts and data-dependent loading. Do not presume every transitive dependency needs a pin; decide exact replay and worker closure based on effects and executable evidence, no sweeping repo-wide pin expansion by default.

| Consumer | Likely direct collision / separate gate |
| --- | --- |
| U3 presentation | Current two production paths not in V1–V8 or worker set; preserve existing owner. |
| W2/W3 | V8 native snapshot/quest/achievement/replay/transaction/clock; new occurrence/witness; preserve W1/Soundings, worker unchanged if closure proves. |
| Encounter | V8 World dispatch, replay, admission, normal defeat, time; additional existing candidate/combat/spawn graph. Coordinate-first canon can affect V1 pinned geography/habitat content if edited. No old-hex expansion; no automatic worker change. |
| TypeScript debt | Direct civilization content.ts V1 pin and content.js loader; other debt outside direct manifest may affect body, estate, achievements, difficulty and replay. Separate projection-equivalent and engine semantics review, don't rebaseline. |
| Achievement semantics | Presentation-only uiViewModel outside direct pins; any actual owner or catalog change V8, separate reward/qualifying policy and receipt replay. |
| Future economy/geography/resources | V1 content, worker pack and V4 engine files; highest genesis/source succession burden. Retained tick-zero identity and coordinate authority must be reconciled first. |

## 5. Held successor procedure and local acceptance

S0 local read-only fresh baseline, exact Git status, ref/PR/label/worktree inventory, current route and failure patterns, V1–V8 production verifier execution, exact worker bundle build and effective map/identity, focused tests and current diagnostic baseline. Source-only successor needs explicit actual consumer; do not create empty V9 framework in advance.
S1 exact candidate changes with source scope, transitive graph inventory and changed logical path/old archive/new pin mapping. Select whether unchanged genesis plus owner successor, worker overlay with explicit projection-equivalent proof, or new versioned genesis semantics. Require frozen V8 parent constant (413d... full above), not merely self-consistent parent hash; old manifests and archives immutable. Source generation, runtime witness, snapshot/envelope/DB/archive version decisions independently justified. Fail closed on unsupported input and older reader unknown record; no silent format reuse.
S2 implement narrow approved owner + source succession with appropriate separate local slices. Extend V8 by historical read map over only affected predecessor paths; exact ordered pins including new source verifier and actual required owner/replay changes, full before/after closure. Verify all older fingerprints and source pack maps. Build and local mode select successor verifier, worker source unchanged unless explicitly decided. No rewrite of old tests or pins to create green.
S3 independent source/owner/ordinary acceptance. Extend tests/unit/first-world-founder-source.test.mjs (existing blob ad9173835dcd441f30b45f2e42f0e13909b4517b) with each changed/new pin mutation, each historical archive tamper/misrouting, parent/format/order/duplicate/omission/extra/canonical fingerprint failures, self-consistent V8 replacement rejection. Verify original predecessor tests retained, correct CRLF normalization only, exact worker byte-map equality (or approved successor proof), worker unpinned import and Node refusal, correct browser loader and verified asset reads, local new-ui-development and build path. Actual old V7 restores P5/refuses W1 historically; current V8 restores both. New reader must restore exact accepted historical P5/W1 and new admitted result, old reader reject new unsupported graph without writes. Test new-only without prior W1, W1 followed by new, subsequent Soundings/work, altered/missing witness or source, graph-only corruption and all read/write/destructive entry boundaries, pre/post write faults, stale competing handles, lost acknowledgment exact retry, original slot, account consumers, cold process and archive. Compare exact native clock/body/wallet/quest/achievement and retained genesis values, not just screenshots or valid hash. Fresh full UI build comparison, Node config/direct Vite, geography no-new-hex and actual relevant tests; no full-green claim while inherited 118 remain. No Site deployment or version advance. Local authenticated Codex required; independent review and publication separate.

## 6. U3 exact-range erratum (review handoff, no routing edit)

The [U3-D work order](../u3-master-integration-review-work-order-2026-12-08.md) blob 9a386bd7f1cb72201b3797cbe460daffd4c75363 reports 29 paths (2 production, 10 tests, 17 docs). Fresh exact compare master 0dbf9e6644dd9f2c70703a6a5801a301cc776657 -> R1 b833fc2cf1aad5ba71a90459396afc86541c987f shows **30 paths, 2 production, 10 tests, 18 documentation, 37 ahead/0 behind**. Production paths remain WorldCurrentSituation.tsx and WorldInteractionDetail.tsx. No direct source manifest or worker pin path changed in range. This corrects my earlier clerical count, not the active gate or executable scope. U3-D local orientation should reconcile exact complete paths and correct the controlling receipt/work order under its existing ownership; no write to active prep or Codex branch here. Do not apply stale sibling branch register wholesale during reconciliation.

## Branch disposition

gpt/v8-worker-succession-readiness-2026-12-08 is HOLD_NAMED_CONSUMER for post-U3 actual owner/source succession preflight and exact closure verification, with U3-D count erratum available immediately by reference. Base U3-D preparation 51b801802ab7d588e238e51da62ed51138c8975a. No current prompt/output/handoff changes. Keep until accepted destination/equivalent preservation and named consumer/worktree review. Connector verification is bounded source and Git metadata plus independent manifest arithmetic, not local tests or new source successor approval.
