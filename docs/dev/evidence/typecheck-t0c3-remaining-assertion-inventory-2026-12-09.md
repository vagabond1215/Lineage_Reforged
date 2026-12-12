# T0-C3 exact remaining Legacy assertion inventory and grouping

2026-12-09 Eastern. **STATIC_TAIL_INVENTORY_COMPLETE / THREE_MISMATCHES / LOCAL_EXECUTION_HELD**. Source ca72a717af7f9103e4902be1fa5ed842a63708e4; test blob 029738f1823c5f15f5799ddcf91fa51bddef9770. Scope is every assert.match/assert.doesNotMatch after the reconciled line1084 block, candidate lines1088–1159. Enumerated 66 assert calls, parsed all 66 literal regex patterns (including multiline calls), read all eight exact inputs, evaluated JS RegExp and intended polarity individually in Connector runtime. 63 satisfy their source predicates, three do not. This is not Node test execution; only line1088 is locally observed first failure. The other two are independently observed static mismatches. No change to test or source in this preparation. Do not treat static matches as proof of actual behavior, nor edit them to clean up historical patterns.

## Exact source inputs

| Binding | Path | Blob |
| --- | --- | --- |
| appSource | apps/rpg-ui/src/App.tsx | 4af30f2d27c153ba1dbf1bbb07e4f53d2bdb6faa |
| characterCreationFormSource | apps/rpg-ui/src/game-shell/characterCreationForm.ts | 91d907cfbdd98d7b106dae8231d72841bed5bcf7 |
| characterCreationSource | apps/rpg-ui/src/game-shell/components/CharacterCreationNarrativeScreen.tsx | e394e4fcc0d9b55f029907992a3e1c15167c28f4 |
| topStatusBarSource | apps/rpg-ui/src/components/TopStatusBar.tsx | 01822d772184184ab48bb56dfb639f2bd10cb714 |
| progressBarSource | apps/rpg-ui/src/components/ui/ProgressBar.tsx | 1734ef7db292df02868799fdf74ca0ac2205a917 |
| uiViewModelSource | apps/rpg-ui/src/runtime/uiViewModel.ts | d97408ac0a10307a8872b869f35bff65781ca0f3 |
| indexCssSource | apps/rpg-ui/src/index.css | 4275e0b48f72f868197cce855a9162f63fe230c3 |
| newGameSnapshotSource | apps/rpg-ui/src/game-shell/newGameSnapshot.ts | 69f32275963e045147297bcbf22794e1a1a99f56 |

## Complete tail inventory

Line numbers refer to exact candidate above. Regex delimiters and escaped tokens preserved. MATCH = assertion's expected polarity satisfied; MISMATCH = not satisfied.

| Line | Source | Predicate | Pattern | Static result |
| --- | --- | --- | --- | --- |
| 1088 | appSource | match | `appliedLegacyPreparationIds: preparationSelection\.selectedUnlockIds` | MISMATCH |
| 1089 | appSource | match | `appliedLegacyPreparationChoices: preparationSelection\.selectedChoicePayloads` | MISMATCH |
| 1090 | appSource | match | `sourceRunId: selectedSourceRunId` | MATCH |
| 1091 | appSource | match | `selectedHeirSource\.lineageId !== state\.form\.lineageId` | MATCH |
| 1092 | appSource | match | `crossLineageStart: true` | MATCH |
| 1093 | characterCreationFormSource | match | `sourceRunId: string` | MATCH |
| 1094 | characterCreationFormSource | match | `sourceRunId: ""` | MATCH |
| 1095 | characterCreationSource | match | `eligibleHeirSources\?: AccountRunHistoryRecord\[\]` | MATCH |
| 1096 | characterCreationSource | match | `Lineage Start` | MATCH |
| 1097 | characterCreationSource | match | `Fresh Start` | MATCH |
| 1098 | characterCreationSource | match | `Heir Start` | MATCH |
| 1099 | characterCreationSource | match | `Source Line` | MATCH |
| 1100 | characterCreationSource | match | `buildCharacterCreationStepStates` | MATCH |
| 1101 | characterCreationSource | match | `getNextAvailableCharacterCreationStepId` | MATCH |
| 1102 | characterCreationSource | match | `Randomize Character` | MATCH |
| 1103 | characterCreationSource | match | `min-h-\[3\.25rem\] w-full` | MATCH |
| 1104 | characterCreationSource | match | `grid-cols-\[repeat\(auto-fit,minmax\(2\.5rem,1fr\)\)\]` | MATCH |
| 1108 | characterCreationSource | match | `summaryContextRows` | MATCH |
| 1109 | characterCreationSource | match | `var\(--color-progress-active\)` | MATCH |
| 1110 | characterCreationSource | match | `var\(--color-action-primary\)` | MATCH |
| 1111 | characterCreationSource | match | `AppShell` | MATCH |
| 1112 | characterCreationSource | match | `ShellBrandLogo` | MATCH |
| 1113 | characterCreationSource | doesNotMatch | `SidebarNav` | MATCH |
| 1114 | characterCreationSource | doesNotMatch | `summaryVisible` | MATCH |
| 1115 | characterCreationSource | doesNotMatch | `SUMMARY_COLLAPSED_STEP_IDS` | MATCH |
| 1116 | characterCreationSource | doesNotMatch | `xl:grid-cols-\[144px_minmax\(0,1fr\)_204px\]` | MATCH |
| 1120 | characterCreationSource | doesNotMatch | `sticky top-20 flex flex-col items-start gap-1` | MATCH |
| 1121 | characterCreationSource | doesNotMatch | `grid-cols-9` | MATCH |
| 1122 | topStatusBarSource | match | `var\(--color-shell-bar-bg\)` | MATCH |
| 1123 | topStatusBarSource | match | `var\(--color-surface-overlay\)` | MATCH |
| 1124 | topStatusBarSource | match | `var\(--color-action-danger\)` | MATCH |
| 1125 | topStatusBarSource | match | `overflow-x-auto pb-1` | MISMATCH |
| 1126 | topStatusBarSource | doesNotMatch | `trackedQuestDetail` | MATCH |
| 1127 | topStatusBarSource | doesNotMatch | `Icon name="coin"` | MATCH |
| 1128 | topStatusBarSource | doesNotMatch | `activeQuestLabel` | MATCH |
| 1129 | progressBarSource | match | `min-w-\[138px\]` | MATCH |
| 1130 | progressBarSource | match | `text-\[10px\]` | MATCH |
| 1131 | progressBarSource | match | `var\(--color-surface-muted\)` | MATCH |
| 1132 | progressBarSource | doesNotMatch | `pointer-events-none absolute inset-0 flex items-center justify-center` | MATCH |
| 1133 | uiViewModelSource | match | `var\(--color-hp-fill\)` | MATCH |
| 1134 | uiViewModelSource | match | `var\(--color-mp-fill\)` | MATCH |
| 1135 | uiViewModelSource | match | `var\(--color-stamina-fill\)` | MATCH |
| 1136 | uiViewModelSource | doesNotMatch | `trackedQuest: trackedQuest\?\.title` | MATCH |
| 1137 | uiViewModelSource | doesNotMatch | `activityTag` | MATCH |
| 1138 | uiViewModelSource | doesNotMatch | `renownLabel` | MATCH |
| 1139 | indexCssSource | match | `background-position: calc\(100% - 7rem\) bottom;` | MATCH |
| 1140 | indexCssSource | match | `background-position: center bottom;` | MATCH |
| 1141 | indexCssSource | doesNotMatch | `background-size: auto 100%;` | MATCH |
| 1142 | characterCreationSource | match | `art\?\.backgroundPosition \?\? 'center bottom'` | MATCH |
| 1143 | characterCreationSource | match | `art\?\.selectedBackgroundPosition \?\? 'right bottom'` | MATCH |
| 1144 | newGameSnapshotSource | match | `fillCoreResourcesToMax\(resolution\.resources\)` | MATCH |
| 1145 | newGameSnapshotSource | match | `fillCoreResourcesToMax\(resources\.resources\)` | MATCH |
| 1146 | appSource | match | `prepareCharacterAchievementProgress` | MATCH |
| 1147 | appSource | match | `applyVerifiedPublicationToAccount` | MATCH |
| 1148 | newGameSnapshotSource | match | `appliedLegacyPreparationIds\?: string\[\]` | MATCH |
| 1149 | newGameSnapshotSource | match | `appliedLegacyPreparationChoices\?: Record<string, string>` | MATCH |
| 1150 | newGameSnapshotSource | match | `sourceRunId\?: string` | MATCH |
| 1151 | newGameSnapshotSource | match | `crossLineageStart\?: boolean` | MATCH |
| 1152 | newGameSnapshotSource | match | `saveMeta: \{` | MATCH |
| 1153 | newGameSnapshotSource | match | `appliedLegacyPreparationIds` | MATCH |
| 1154 | newGameSnapshotSource | match | `appliedLegacyPreparationChoices` | MATCH |
| 1155 | newGameSnapshotSource | match | `sourceRunId && options\.crossLineageStart` | MATCH |
| 1156 | appSource | match | `saveAccountProfile\(purchased\.profile\)` | MATCH |
| 1157 | appSource | match | `accountProfile: savedProfile` | MATCH |
| 1158 | appSource | match | `Legacy Purchased` | MATCH |
| 1159 | appSource | doesNotMatch | `onNewCharacter=\{\(\) =>` | MATCH |

## Bounded contract groups

**A — preparation IDs and grouped-choice payloads (1088,1089; original1085,1086).** Historical App retains the same fields split across lines; no runtime authority inferred from historical wording. Actual selected adapter cleanEpochFirstCampaignAdapter.ts blob 6a0a8e6ab10c458726aebe4ffde73413d5e2166b lines104–149 resolves persisted account selection, passes selectedUnlockIds and selectedChoicePayloads to chosen snapshot creator, fingerprints both and registers preparation_consumption. nativeNewGameSnapshot.ts blob 6e0e47d3d13f2a615b50618c516e96bea174222b lines104–138 uses createNewGameSnapshot plus physical starter generation and both options. cleanEpochAccountStore.ts blob 2959b80d9e671fb5183327a626410a9c1ff9035f lines631–674 checks both exact saveMeta values against retained selection, verifies consumer plan and fingerprint, consumes selections, records receipts. CleanEpochLegacyActionAdapter blob 482da4a0e67e432bbc1ca10fa2fc6bfb2b5495b2 lines54–91 owns purchase/select/choice/remove using revisioned writes. Candidate setup guidance: campaign-clean-epoch-legacy-qa.ts blob 557fd327ff1f24fea3c35f354b89226de0ff445b lines54–85 purchases Prepared Lineage twice, Storehouse Keys and Martial Legacy then selects/sets STR; historical synthetic eligibility only. g9-residual-selected-20261008.tsx blob 3e981e2495aa61fc1b15e449c3fb73b3853ef1b1 lines46–85 mounted selected preparation control with synthetic eligibility. Existing T0-C2 fixture covers inheritance, not nonempty preparation payloads. Require new actual native-v3 owner evidence for both nonempty IDs and choice, once-only consumption and exact retry/refusal. Repair both only after same contract witness; keep unrelated matching historical and inheritance assertions unchanged.

**B — responsive top bar (1125; original1122).** TopStatusBar.tsx blob 01822d772184184ab48bb56dfb639f2bd10cb714 imports top-status-layout.css (line18), uses top-status-layout (201), resource group (278–282), body preview and condition group (284–311), accessible calendar/settings/condition disclosure. CSS blob 6b55a19a8526c3c5111c91f8d4a3049db2e53aaf lines1–28,149 onward: grid areas at base, 640px and 1100px; not old horizontal scroll strip. Dedicated apps/rpg-ui/tests/top-status-bar-render.test.mjs blob 42ed9958613d7f08ef2def3a2b03ccd1017fd901 lines45–50 explicitly asserts no overflow-x-auto and grid class; checks owner resources, illustrative nutrition, conditions, calendar, settings and CSS. Historical UI #16 audit [semantic equivalence](../historical-ui-prs-10-16-exact-master-semantic-equivalence-audit-2026-11-09.md) blob 66d7d4db33f3a657eaaa9651bca5c04db20ecad5 line18 accepts reauthored source scope but holds real transition/focus behavior. [UI authority](../../design/ui-information-architecture-boundary.md) blob 709520d348d95269ec90f51124f1c6b65656f7d2 lines503–523 preserves owner-backed values, illustrative nutrition, keyboard/narrow layout, controls and weather-unavailable. Do not restore old class or equate SSR with actual geometry. Require existing render suite plus bounded rendered/browser proof at responsive breakpoints before conditional replacement with current grid and no horizontal-scroll contract. Preserve selected-held UX boundaries, no product redesign. Separate from persisted preparation contract; checkpoint A before B, if B blocked retain A partial.

**All other predicates (63)** unchanged. Grouped context: source/inheritance and creator eligibility 1090–1102; creator layout 1103–1121; resource/status/theme/negative text guards 1122–1138 excluding1125; CSS/art/start snapshot and historical owner/receipt/metadata controls 1139–1159. Static matches are not new implementation or acceptance evidence. No mechanical migration of all historical references. If fresh suite reaches unexpected failure, preserve and stop, do not expand scope. [Proposed work order](../typecheck-t0c3-remaining-assertions-work-order-2026-12-09.md).
