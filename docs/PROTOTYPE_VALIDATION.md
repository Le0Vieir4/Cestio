# Prototype validation - Android device pass

## Approved logo assets — December 27, 2026

User approved the C + separate basket with continuous rounded handle in the browser concept review. SVGs and PNGs are delivered and native icon/splash paths configured. Verified raster dimensions: icon 1024², Play 512², adaptive foreground/monochrome 432², splash 288², horizontal lockups 352×100. Transparent exports have zero-alpha corner pixels; icon backgrounds are opaque. TypeScript, ESLint, dependency check and Expo Doctor (20/20) passed. This is asset/config validation, not native acceptance: launcher masks, small-size grid detail, themed icons and cold-launch splash must be reviewed in a new Android build.

## Development build acceptance — December 27, 2026

Added the SDK-compatible `expo-dev-client` package and built an Android development APK through EAS. Build `06e84e6a-1115-4368-80b8-1447c16f9266` finished successfully, was installed on the physical 2510DPC44G device, and opened the Expo development launcher with the approved C + basket icon visible. Connected the installed build to Metro on port 8082; the app loaded the History screen at font scale 1.3 in dark mode. Runtime error monitoring reported no errors for five seconds. The adaptive launcher crop, icon legibility and development-client startup passed this limited check.

Remaining native acceptance: cold start without Metro, light-theme native build, TalkBack, process interruption, backup external-file round trip and release-like build. The build was internal development only; nothing was submitted or published.

## Preview build cold-start and offline pass — December 28, 2026

Preview build `3473d34a-fa2f-4c35-8a7c-ae30c59db797` finished on EAS and was installed on the physical 2510DPC44G device. After removing ADB reverse connections and stopping Metro, a forced cold launch opened the packaged app directly in `MainActivity`—not the development launcher. The app rendered History with no network and no runtime/render error. Wi-Fi and mobile data were disabled during a second force-stop/relaunch; the local SQLite-backed screen still opened and displayed its empty-month state. The installed preview target SDK is 36.

TalkBack was enabled temporarily and the History screen exposed readable headings, monetary amount, empty-state copy, navigation labels and the “Voltar ao início” action in the accessibility tree. The device accessibility service and network settings were restored afterwards. This is a smoke pass, not a full TalkBack traversal: interactive month controls, catalog search, text fields, checkout and backup picker still need focused announcements and keyboard testing.

## Accessibility implementation increment — December 28, 2026

Shared controls now expose assertive error announcements, explicit search semantics, radio-group semantics, disabled/busy states for duplicate actions, modal isolation for archived-product resolution, and labels for list edit/delete/duplicate actions. TypeScript, ESLint, 26 database tests and Expo Doctor 20/20 passed. On the development client, the Android accessibility tree exposed the History month controls as buttons, navigation tabs as labeled controls, the empty-state action, headings and the monetary amount. Full TalkBack traversal and keyboard testing remain open.

## External backup and safety-copy pass — December 28, 2026

On the physical Android 17 / 2510DPC44G device with preview build `3473d34a`, Settings → Exportar backup opened the native Android share sheet with a timestamped `cestio-backup-*.json` artifact. The file picker then imported an external JSON file from `/Download`; preview validation displayed the export date and zero counts for products, lists, completed purchases and items. Explicit replacement confirmation completed successfully, returned to Home with the empty local state and showed “Backup restaurado” with the message that the previous copy was available in Settings. Settings → Recuperar cópia anterior reopened the safety backup preview and restoring it also completed successfully.

The share sheet did not provide a local file-save target on this device, so this pass proves export/share invocation and external-file import plus safety recovery, but not re-import of the exact artifact emitted by the share sheet. Android process-kill during the native transaction remains pending; the automated backup suite still covers injected safety-copy failure, interrupted replacement rollback and disk reopen.

## Unexpected termination smoke pass — December 28, 2026

Using preview build `3473d34a` on the same physical device, a new local list was saved and the app was immediately force-stopped before relaunch. The list name was present after the cold restart, with no error or render screen. This confirms recovery of the latest completed list write in the sampled Android flow. It does not prove a kill at every byte-level point inside a compound transaction; the automated SQLite suite continues to cover rollback during injected failures.

## Accessibility implementation increment 2 — December 28, 2026

Reusable form fields now expose an explicit Android text role and an example hint when a placeholder exists. The backup review modal now declares modal accessibility isolation so TalkBack does not traverse the Settings screen behind it. TypeScript, ESLint and 26 database tests passed; Expo Doctor remains the previously recorded 20/20. Device traversal of the updated bundle is still required.

## Clean install and v1-to-v2 migration pass — December 28, 2026

After clearing the synthetic test data and installing preview build `3473d34a`, the first launch opened the tutorial with “Criar primeira lista” and “Pular”; no database error screen appeared. Skipping the tutorial persisted through a force-stop and cold relaunch, which opened the application without showing onboarding again.

For migration, a synthetic schema-v1 `cestio.db` containing a product, draft list and item was placed in Expo SQLite's Android storage location (`files/SQLite/cestio.db`) through a debuggable test build, then the preview build was installed over it without clearing data. The app initialized successfully; inspecting the live database including its WAL showed `PRAGMA user_version = 2`, the v1 list `Lista v1 migrada` still present, and onboarding `dismissed = 1`. This confirms the physical v1-to-v2 migration preserved records and completed the onboarding migration. The fixture was then cleared and the preview app was left on a clean, post-tutorial state.

## S07–S12 Android visual pass — December 27, 2026

Using an isolated SQLite fixture on the physical Android 17 / 2510DPC44G device in Expo Go, verified the dark theme for checkout price review, copied-price editing, bulk confirmation, pending-item finalization confirmation, read-only purchase history, active/archived catalog filtering and Settings backup/help rows. Verified the light theme on Home with monthly total, draft amount, new-list CTA and bottom navigation. The fixture was removed and the app database name restored to `cestio.db`.

Observed: checkout showed R$ 13,33 before correction; editing 2 × R$ 5,00 to 3 × R$ 4,00 changed the total to R$ 15,33; bulk confirmation removed copied-price review; finalization with one pending item required confirmation and opened read-only history. No console or render error was observed. Large font, TalkBack, external backup round trip, process interruption, and native development-build icon/splash acceptance remain pending.

## Catalog, history, finalization and Settings consistency — December 2026

Implemented S07–13 visual consistency and localized purchase-date entry. Automated verification: 26/26 tests, TypeScript, ESLint, Expo Doctor 20/20 and dependency compatibility passed. The new date test verifies localized/compact/ISO inputs, rejects invalid February dates without finalizing, and preserves the effective purchase day.

Physical Android validation was attempted using the existing isolated synthetic database. Metro did not answer on port 8081 and runtime reload reported NO_DEV_SERVER; no screen or interaction pass is claimed for this increment. The temporary database selection was removed. Pending: both themes, copied-price editing and finalization, history navigation, catalog search/archive flows, Settings replay, large fonts, TalkBack, keyboard reachability and development-build acceptance.

## Home and active-list redesign — December 2026

S01/S03, RF07–09, RF17–18: Android 17, Expo Go, physical 2510DPC44G, dark appearance, isolated SQLite data. Home displayed R$ 245,30 finalized, a partial R$ 19,00 draft and R$ 51,92 in the active cart. Checking two units of milk moved the cart to R$ 64,90 and progress from 4/12 to 5/12. Unchecking under Marcados restored 4/12 and R$ 51,92. The Pendentes filter removed the checked row. The options control revealed edit, duplicate and delete; Android Back closed it. Cart and shopping actions stayed visible while scrolling. Tested empty Home → Nova lista → empty shopping list.

The original progress fill looked dark against the track on this device. The installed Expo UI Compose indicator rendered a distinct lime fill. Token contrast for the revised financial fill/track is 3.85:1; white on forest is 9.54:1. The final track color and filter checkmark still need visual review with a populated list. Light theme, large fonts, TalkBack, smaller screens and development-build acceptance remain pending. Temporary fixture code was removed.

## Catalog and duplication — December 2026

RF03–05, RF13–14: on Android 17 in Expo Go, used an isolated SQLite database with a synthetic archived 500 g product and a 250 g alternative. Chose the replacement, canceled the review, then repeated and confirmed. Verified the new draft showed the substitute, 0 of 1 checked, two planned units and the previous R$ 15,00 estimate. Removed the fixture code after testing.

Node SQLite tests cover corrections, variants, archived search, reactivation, mixed choices on completed purchases, price selection, conflicting targets, incompatible units and injected write failure. Device testing of the editor, reactivation, history entry point, accessibility and both themes remains pending.

## Commercial Phase 1 checkpoint — December 2026

Starting point: `cb0ebf9` plus local tutorial and planning changes. SDK 58.1.5, React Native 0.88.2, pnpm lockfile, Expo Go on Android 17 (2510DPC44G). The ten SDK version warnings were resolved. A scoped Worklets Metro config override matches the React Native CLI peer. The updated Router required `expo-symbols` for existing Android tab icons. Expo Doctor: 20/20 after alignment.

RF15: used an isolated database and separate safety-file names with synthetic active and completed lists. Verified SQLite export and replacement, safety copy counts, explicit confirmation, return to Home with restored list and R$ 12,98 monthly total. Replaced an unsupported navigation reset with a targeted stack replacement and retested. Opened and canceled the Android share sheet and file picker. No file was sent to another app. Removed fixture code after validation.

Pending: actual external-file round trip, interrupted Android process, storage pressure, maximum-size files, accessibility and both themes in a development build. Node tests cover an injected failure and disk reopen; this does not establish process-kill behavior on Android.

## Tutorial follow-up (RF19, December 2026)

Using Expo Go on a physical Android device with isolated SQLite databases, verified that the tutorial opened on first launch, “Criar primeira lista” opened S02, Back returned to Home, and replay from Ajustes returned there on Back. Back on first launch dismissed the tutorial and reopening showed Home. The checks below describe the earlier v1 build. Development-build migration, TalkBack, large text and full theme validation remain pending.

## Original shopping flow pass

Date: 2026-12-01. Status: functional prototype pass, not MVP or release acceptance.

## Environment and scope

- Physical Android 17 (API 37) phone, model 2510DPC44G, pt-BR, 1156 × 2510 pixels with a 384 dpi display override.
- Expo SDK 58 prototype in Expo Go, started with `pnpm expo start --go --localhost --port 8081 --clear`. Windows ADB forwarded device port 8081 to the local Metro server over USB.
- Existing records were test data. A new list and product records were created for this pass; no application data was cleared.
- Dark and light system themes were inspected. Font scale 1.3 was inspected on Home and the active list in light mode, and on Home in dark mode. System settings were restored to dark mode, font scale 1.0, airplane mode off, Wi-Fi on and TalkBack off.
- The native development build, Android backup configuration and standalone offline launch were **not** validated by Expo Go.

## Device walkthrough

| Case / requirements | Observed result |
| --- | --- |
| Create a draft and add a catalog product (RF01, RF03–RF06, RN09) | A named list opened empty; adding an existing product with 2 units at R$ 5,00 showed R$ 10,00 planned. |
| One-tap check, actual edit and uncheck (RF07–RF10, RN16–RN21) | Checking showed R$ 10,00 in the cart. Editing actual values to 3 units at R$ 4,00 showed R$ 12,00 in the cart while planning remained R$ 10,00. Unchecking showed R$ 0,00 spent; checking again restored the actual values. |
| Weight and fixed-precision rounding (RNF04) | 0,333 kg at R$ 10,00/kg showed R$ 3,33, and the two checked items totaled R$ 15,33. |
| Hybrid registration and unknown price (RF05, RN10, RN27) | A product registered from the list appeared as a pending item with an unknown price and a partial-total label. Tapping its checkbox opened the editor instead of checking it. |
| Free item (RN24, RN27) | An item with R$ 0,00 was accepted and could be checked; it remained distinct from the unknown-price item. |
| Basic filters (RF17) | Pending showed only the unmarked item; Checked showed only marked items. |
| Review and finalization (RF11, RN05, RN26) | The review blocked finalization until two copied prices were confirmed. It then showed a native confirmation for the one pending item; the finalized detail showed R$ 15,33 paid and retained the pending item outside that total. |
| Read-only history and duplication (RF12–RF13, RN06–RN07) | Finalization opened read-only history. Duplicating produced a separate draft with four unchecked items and R$ 11,33 in known planned estimates; its milk estimate used the last confirmed R$ 4,00 price. |
| Offline restart and recovery (RNF01–RNF02) | With airplane mode on and Wi-Fi off, Expo Go was force-stopped and reopened through USB-forwarded Metro. The R$ 15,33 monthly finalized total and four-item duplicate were recovered. This checks local persistence without internet, **not** a standalone installed build without Metro. |
| 30-item list and in-store interaction (RNF03, RNF05) | A draft with 30 items opened and scrolled to the last item without an observed crash. Checking a last-row item with a known actual price updated the cart to R$ 1,00, but the amount was offscreen until scrolling back to the top. No frame-time or latency measurement was made. |
| Themes, text scale and input (RF18, RNF05, RNF07) | Both themes rendered on the phone. At font scale 1.3, Home and the active list remained readable; rows and actions could be reached by scrolling. Decimal-comma input and Android Back/keyboard dismissal worked in the sampled editor. |
| Accessibility semantics (RNF07) | Android's accessibility tree exposed named checkboxes with checked state, separately named edit buttons, selected filter radios, and labeled tabs. TalkBack was enabled briefly and focus appeared on app headings and navigation. Spoken output, full traversal and post-reorder focus restoration need a human-assisted pass. |

## Findings and follow-up

1. **P1 — Cart amount disappears while shopping a long list.** On the 30-item list, scrolling to later rows moved the entire financial summary offscreen. After checking a last-row item, the new R$ 1,00 total was only visible after scrolling back. `src/app/(tabs)/(home)/list/[id].tsx` renders the summary in the `FlatList` `ListHeaderComponent` prop (around line 69), rather than a sticky region. This misses the S03 and USER_FLOWS.md quick-checking contract; keep a compact cart amount visible while scrolling without covering rows or bottom actions, including at large text sizes.
2. **P2 — Review has incorrect singular pt-BR copy.** With one missing estimate the screen displayed “1 itens sem preço estimado.” in `src/app/(tabs)/(home)/review.tsx` (line 54). Use the singular form for one item. The active-list summary already does this correctly.
3. **P2 — Inactive bottom destinations have icons but no visible labels.** In both themes the Android native tab bar showed the selected tab label only. Android's accessibility tree still exposed “Produtos”, “Histórico” and “Ajustes”, but sighted users must infer inactive destinations from icons. Review against the labeled-tab contract in COMPONENTS.md and test with representative users before changing native tab behavior.
4. **Source-level follow-up — duplicate-add handling.** `src/app/(tabs)/(home)/add-item.tsx` redirects a duplicate product to its existing item editor after a uniqueness error, without explaining the duplicate or explicitly offering the RN15 planned-quantity increase. This was identified from code, not reproduced as a device failure in this pass.
5. **Scale risk to measure — catalog and history.** The active list uses `FlatList`, but product and history screens map all results into `ScrollView`; the product screen also fetches the latest price once per product. The 30-product catalog rendered during the TalkBack pass, but larger catalogs and history collections were not profiled.

## Provisional native UI audit

These scores summarize the sampled phone and source review only; they are not release certification.

| Dimension | Score / 4 | Evidence or gap |
| --- | --- | --- |
| Accessibility | 2 | Named roles and targets; partial TalkBack and font-scale coverage, no verified spoken traversal. |
| Performance | 2 | 30-item list worked; no frame-time data and potential unvirtualized catalog/history work. |
| Appearance and theming | 3 | Both themes and semantic tokens rendered; inactive-tab contrast needs measurement. |
| Android conformance | 3 | Native tabs, Back, keyboard and confirmation dialog worked in sampled flows. |
| Adaptivity | 2 | One phone and 1.3 font scale sampled; no smaller device, foldable or expanded layout validation. |
| **Total** | **12 / 20** | **Provisional / acceptable; address the shopping-summary issue first.** |

## Checks run

- `pnpm test:db`: 14 tests passed, 0 failed. Covers calculations, migration rollback, integrity, transactions, read-only history and disk reopen in Node SQLite; it does not replace Android instrumentation.
- `pnpm exec tsc --noEmit`: passed.
- `pnpm lint`: passed.
- `pnpm exec expo install --check`: dependencies up to date.

## Still needed before acceptance

- Human-assisted TalkBack speech and focus-order walkthrough; real one-handed use, touch-target/contrast measurement, smaller-screen and long-name testing in both themes.
- Representative user tasks from UX_GUIDELINES.md. Backup/restore, full product editing and archived-product resolution remain unimplemented MVP work, not failures of this prototype walkthrough.

## Follow-up implementation (2026-12-11)

The active-list cart amount now sits outside the scrolling `FlatList`, so it remains visible as rows move. The secondary totals and filters still scroll with the list, while add/finalize actions stay reachable. Duplicate catalog selection now explicitly offers to increase the existing item's planned quantity without changing actual values or its estimated price (RN15). Review copy handles a single missing price. Catalog and monthly-history screens use virtualized lists and batched local queries, retaining per-item rounding. The incomplete onboarding UI and invalid V2 SQLite flag were removed; v1 remains the current schema.

On the connected physical Android phone in Expo Go, the 30-item list showed a persistent R$ 9,00 cart amount while scrolling in dark mode. Checking a known-price banana changed it to R$ 12,33 and kept it visible while scrolled; unchecking restored R$ 9,00 and the original two checked items. The duplicate-product dialog offered Cancel, Edit and Sum Quantity; Cancel left the list unchanged. Catalog search filtered to banana, monthly history still showed R$ 15,33, and system Back returned through the previous tab before showing a cancelable exit dialog at Home. Light mode at font scale 1.3 kept the summary and bottom actions legible and visible during scrolling. The phone's theme and font scale were restored to dark and 1.0. No native development build, full TalkBack speech/focus pass, one-handed or smaller-screen test was performed in this follow-up.

After these changes, `pnpm test:db` passed 16 tests, `pnpm exec tsc --noEmit --incremental false` passed and `pnpm lint` passed. Expo Doctor passed 19/20 checks; the remaining check flags six existing packages behind current SDK 58 recommendations. Dependency versions were deliberately left unchanged for this fix.
