# Asset duplication refresh — December 9

**CONNECTOR_ASSET_IDENTITY_REFRESH_COMPLETE / MUTATION_HELD**. Unversioned maintenance; DEV-0.7.9 / Game 0.1.1-prealpha / INTEGRATED_LOOP unchanged. Exact master b980d7c0ffe7da157580aa0eee1ed28f997e1c33. [Immutable refresh](evidence/connector-asset-duplication-refresh-2026-12-09.json), [November evidence](connector-asset-duplication-evidence-2026-11-28.json), [December 1 cleanup receipt](codex-mainline-asset-and-worktree-cleanup-second-pass-receipt-2026-12-01.md).

Compared complete untruncated recursive Git trees for unused assets, apps (canonical comparison restricted to apps/rpg-ui), packages, assets. All remaining 70 archive entries retain original exact blob and size. 18 previously removed paths absent; each removed blob still has an archive counterpart and canonical match. No binary read/render, local filesystem inspection or consumer closure by this Connector.

| Class | Paths | Logical bytes | Disposition |
| --- | ---: | ---: | --- |
| Archive remaining | 70 | 164886877 | retain pending review |
| Archive matches canonical trees | 34 | 80927598 | candidates only |
| Unmatched archive | 36 | 83959279 | preserve |
| Previously removed duplicate dist copies | 18 | 66744722 | confirmed absent; retained counterparts verified |
| Active selected continent variant copies | 9 | 33372361 | hold named runtime URLs/visual review |

Remaining 34 duplicate archive paths consist of 14 launcher/theme/font/logo copies, 18 historical public continent exports, and 2 First World biome/elevation copies. Existing active selected/normal continent pairs retain exact identical blobs. Do not delete public exports without provenance review: they were the retained archive counterparts for the earlier removed dist copies. Preserve geographic source art and pinned bytes. Candidate logical savings are not physical Git or disk reclamation; identical Git objects are already deduplicated. Do not delete assets or rewrite references on identity alone.

Next bounded consumer: local asset-custody review of the 14 theme-related copies first, tracing original art/renamed canonical files, docs and build consumers; separately review 18 retained public archive exports and 2 map images; keep 36 unmatched and active selected variants untouched unless separately reviewed with source provenance, manifest, actual browser appearance and keyboard/focus tests. No arbitrary asset deletion or new persistent worktree. Reuse existing cleanup lane after owner approval. No runtime or version changes, no merge, PR, deployment or branch retirement. Additive docs-only on existing consolidation branch; branch register and T0-B1 coordination not touched by this pass.
