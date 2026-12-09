# Hosted World H1 — source pin, caller and acceptance reuse map

2026-12-09 Eastern. **H1_CONNECTOR_SOURCE_AND_TEST_MAP_COMPLETE / IMPLEMENTATION_HELD**. Supplement to [consolidation preflight](../hosted-world-consolidation-preflight-2026-12-09.md). Exact accepted Lineage master b980d7c0ffe7da157580aa0eee1ed28f997e1c33; infrastructure preparation 582f580067883138ae9e338102e244b7650f8949. No provider inventory, runtime edit, test execution, publication, repair or retirement. H0 remains the next operational gate. DEV-0.7.9 / Game 0.1.1-prealpha / INTEGRATED_LOOP unchanged.

## 1. Critical pinned-config constraint

All eight First World source manifests were inspected for exact paths of vite.config.ts, App.tsx, EpochApp.tsx, main.tsx and accountPresentationGate.ts. The manifests V3 through V8 each explicitly pin apps/rpg-ui/vite.config.ts; V1/V2 do not list it. None of those eight manifests explicitly lists the other four entry paths. This direct path census is not a complete transitive dependency or generated-source closure audit.

Current V8 pin for apps/rpg-ui/vite.config.ts is Git blob 71b5e594ea726a3b3d9723ee5e49e31c746d4a46, exactly the inspected current file. apps/rpg-ui/build/first-world-work-source-v8.mjs blob 38eb6018c39d39092792bdcf080765baa5470fd7 verifies all 43 pins and measured fingerprint, verifies V7 via historical mappings including vite.config.v7.ts.source, and returns the verified parent worker source. Standard Vite build invokes this verifier before emitting the package. Therefore an ordinary edit to current vite.config.ts without authorized pin succession will fail the existing build-time verification. Do not replace V8 pin/fingerprint or archive bytes just to enable a hosted flag.

Prefer evaluating whether an isolated hosted configuration can reuse the unchanged pinned base and preserve the genuine build/worker verification, without bypassing it; not a prescribed or validated solution. If an actual change to pinned authority is necessary, require explicit source succession review with exact historic readers, preserved manifests, complete source/JS mirrors and executable acceptance. Do not label source succession as database schema v9 or invent a new game-version milestone. H4 static package investigation must honor the same constraint. No pin changes by this pass.

## 2. Entry caller and exclusion map

| Path | Exact source fact / requirement |
| --- | --- |
| apps/rpg-ui/index.html -> src/main.tsx -> src/App.tsx | Default App returns EpochApp with developmentNativeV3. Legacy App retained as reference, not selected ordinary caller. |
| src/EpochApp.tsx lines 185–219 | Existing native dev path requires DEV + loopback + root/index. Compiled World path separately requires development prop, not candidate/staging, production review mode, owner build flag, loopback and exact three opt-ins. new-ui-development defaults only bare local URL. classicUi=1 excludes World. Trace all downstream uses of worldOwnerEnabled/nativeCandidate before deciding hosted gate; not enough to expose a screen. |
| src/game-shell/accountPresentationGate.ts | Preserve existing positive and negative admission rules. Separate hosted identity must check exact HTTPS origin/build/route and reject QA/staging leakage; origin checks do not authenticate provider access. |
| src/main.tsx | PROD review globals prepareChronicleWorldSourceForReview and worldOwnerReview (includes seedOriginalV7) are intentionally loopback-only and mode-specific. Never expose them at hosted URL. |
| nativeStagingOrigin.ts / vite.native-staging.config.ts | Staging rejects exact main origin and disables verified World source/review flags. No staging build reuse by relabeling. |
| build/first-world-source-worker.mjs | Emits pinned JSON at world-source/<runtimeFingerprint>/<gitBlobSha1>.json, rejects Node imports, unpinned dependencies and differing source bytes. Serve these exact assets, worker chunks and valid MIME; no HTML fallback masquerading as JSON. |
| worker/index.ts / wrangler.jsonc / .openai/hosting.json | Server asset forwarding, SPA handling and main project binding are distinct from browser worker. Preserve existing packaging until separately tested. |

## 3. Reusable tests and limits

| Test | Reuse / boundary |
| --- | --- |
| tests/unit/first-world-a3b-ui.test.mjs (63873d02cf6c73d271dbb6b4cbd7f0b607a5c93e) | Existing compiled review admission, missing/duplicate opts, wrong mode, missing flag, spoofed hostname, IPv6 and wrong path rejection; keep unchanged, add separate hosted tests. |
| apps/rpg-ui/tests/native-ordinary-development-entry.test.mjs (1dfac653f93cf329c88d0a65a40a6e8891f513da) | Vite SSR actual ordinary App caller and native dev gate; does not prove hosted admission. |
| apps/rpg-ui/tests/native-staging-origin.test.mjs / native-staging-build-check.mjs | Existing separate staging origin and asset contract; not main deployment acceptance. |
| apps/rpg-ui/tests/first-world-a3b-ui-browser-qa.py (d20ed69b02af5b95e6603fe0c3033c91093974b5) | Local real Create/reopen/Creator and source/receipt failure, account lifecycle, Classic exclusions; explicit task-owned loopback origins. Historical v8 archive cases are not current v9 restore acceptance. |
| apps/rpg-ui/tests/world-gameplay-save-browser-qa.py (04c515e05434f721ba5a08452e42d6be3931f644) | Soundings, Save, cold Continue, archive restore, isolation, retry/abort and stale second tab; CLI requires exact task-owned HTTP 127.0.0.1 origin with port and no path/query/fragment. |
| apps/rpg-ui/tests/world-u3c-independent-browser-qa.py (77249fa93210d3d81e00d066c6e52d8e275a6dcc) | Accepted ordinary and --check-work-identity U3 cases, actual contact topics, pending vs committed, two payments, cold/archive graph. Requires LINEAGE_TASK_OWNED_ORIGIN and http://127.0.0.1 prefix. |
| apps/rpg-ui/tests/world-u3cr1-journal-browser-qa.py (61d4a943ae4d6cfa9b4791d54877edca43de3bc6) | Supplemental journal accepted/pending withdrawal/reacceptance/completion, suspension, paid and cold/archive readback; same loopback restriction. |

Do not change existing loopback harness allowlists into generic hosted URLs. Reuse reviewed journey assertions through a separate exact-origin, provider-authenticated hosted harness or manual ordinary-browser witness, without seed/fault injection, direct database writes, credential logging, or review globals. Local fixture/adversarial and hosted ordinary evidence remain distinct. Existing pinned/archive/source verification, D2 baseline and T0a runner limitations remain controlling.

## 4. Minimal H1/H2 additional acceptance map (not run)

- Explicit build selection and exact HTTPS main origin; negative wrong scheme/host/port/subdomain/route, ordinary dev/Classic/QA/staging boundaries, flag behavior as designed. Actual provider-private access separately verified. No public exposure or review globals.
- Build manifest: exact accepted executable SHA, mode, config, full diagnostics and fresh source/worker hashes; direct Vite build versus full strict build accurately distinguished; package/archive digest, HTML and every referenced JS/CSS/worker/source JSON identity, image/art availability and correct MIME; root/index and hard refresh / SPA handling without mis-serving assets. No historical source pin rewrite or hidden build bypass.
- Actual ordinary hosted sign-in, create/reopen World, Character and gameplay, original-slot Save, full reload/Continue, scoped current-format v9/17-family archive export and restore into supported distinct empty disposable context; one Clear Quay work occurrence and payments, exact graph/revision/binding evidence. No protected data writes.
- Verify compatible fallback on resulting v9 graph before cutover, then actual saved-version rollback and re-publication without GitHub wrapper. Exact source/version/deployment/package/served hashes and nonsecret graph proof. Version 16 not assumed safe.
- H0 provider access, source binding, rollback inventory and both-origin custody still required before implementation/publication. No additional Connector pass can certify the local build, actual provider rollback or live storage without those capabilities.

## 5. Scope and custody

Additive docs-only evidence on existing hosted consolidation branch; same named H0/H1/H2 consumers and retention condition. No current T0a coordination files or master changes. Prior preflight remains controlling; this map supplements its source and packaging constraints. Connector inspected source/manifest path lists and test drivers only, no execution, no claimed complete transitive closure or hosted acceptance.
