# Commercial Phase 1 — Android release readiness

**Goal:** a Brazilian shopper can plan, complete, recover and repeat a grocery trip independently, even offline. This plan closes outstanding work in [engineering phases 2–5](ROADMAP.md). It does not authorize publishing, new dependencies or external services.

**Baseline:** the [prototype report](PROTOTYPE_VALIDATION.md) covers core shopping and tutorial flows in Expo Go. Schema v2 stores tutorial dismissal separately from shopping data. Product editing, archived-item resolution and backup/restore are implemented with release validation pending. Production assets and native release acceptance remain open.

## First work package: reliability and recovery

**Implementation checkpoint:** SDK 58 alignment, the [backup contract](BACKUP.md), transactional replacement, Settings controls and initial Home/S03 progress treatments are implemented. Keep the release checks open until physical development-build validation. See [prototype validation](PROTOTYPE_VALIDATION.md) for evidence.

Start with the first three tasks below. Prototype the key screens in parallel using fictional data. Hold file integration until the recovery design and required packages are approved.

- [ ] **1. Reproduce the baseline (RNF01–04, RNF08).** Record the commit, lockfile, Android device, SDK and build type. Run `pnpm test:db`, `pnpm exec tsc --noEmit`, `pnpm exec eslint src tests`, Expo dependency checks and Expo Doctor. Recheck the ten version mismatches reported during onboarding. Propose a compatible set before changing dependencies; rerun checks after approval.
- [ ] **2. Specify the backup contract (RF15, RNF09).** Define a versioned UTF-8 JSON envelope, independent of SQLite schema versions, with export metadata, products, lists and item snapshots. Include archived products, pending items, actual and planned values, confirmation flags and effective dates. Exclude installation preferences. Define bounds, supported versions and pt-BR errors. Reject files over 25 MiB, duplicate IDs, broken references, invalid amounts and inconsistent completed purchases before any live write.
- [ ] **3. Prove safe restoration (RF15, RNF02, RNF06, RNF08–09).** Build isolated SQLite fixtures containing active and completed lists, archived products, unknown and zero prices, fractional quantities and changed product names. Verify a round trip preserves IDs, snapshots, dates, totals and read-only history. Inject failures before and during replacement and reopen the database to prove recovery.

**Technical decision before restore implementation:** `src/db/migrations.ts` prevents deletion of completed lists and insertion into completed purchases. A simple delete-and-reinsert restore will fail. Compare staging a validated replacement database with a transactional rebuild in an isolated test. Require atomic recovery after termination, preserved tutorial state, enforced foreign keys and working history guards after restore. Document the chosen approach in [Architecture](ARCHITECTURE.md) before integration. Never weaken normal history protections.

## Remaining delivery order

| Work | Requirements and screens | Acceptance evidence |
| --- | --- | --- |
| 4. Manual export and restore | RF15, RNF06/09/10; S12–13 | Review SDK-compatible file, picker and sharing packages. Export through Android sharing with a privacy warning. Validate imports, show record counts, confirm full replacement and create a recoverable safety copy first. Cancel, invalid file, insufficient space and safety-copy failure leave original data intact. Verify recovery instructions and automatic backup exclusion on Android. |
| 5. Catalog and duplication | RF03–05, RF13–14; RN07, RN09–15; S07–08, S11 | Correct metadata without changing prior snapshots. Create a new variant for commercial identity changes. Resolve each archived product by explicit reactivation or replacement before committing a draft. Test duplicate targets, cancellation, failure and unchanged source history. |
| 6. Core screen polish | RF01, RF06–12, RF17–19; RNF03/05/07 | Approve prototypes and implement shared visual changes. Check both themes, long pt-BR text and one-handed use against the tasks below. |
| 7. Brand and listing | [Brand guidelines](BRAND_GUIDELINES.md), RNF10 | Review name conflicts, INPI, domain availability and font licenses. Approve vector masters, adaptive and monochrome launcher assets, splash and Play icon. Prepare pt-BR copy, screenshots, support contact, privacy policy and Data safety disclosures matching the actual build. |
| 8. Release candidate | RNF01–10; [acceptance matrix](ROADMAP.md#acceptance-matrix) | Run the matrix on a physical Android development build and a release-like build. Verify clean install, v1 upgrade, v2 restart, offline cold start, interrupted writes and restore. Check current Play target API, signing and testing requirements. Obtain authorization before any external build, upload, testing-track distribution or publication. |

## First visual review

Brand checkpoint (December 27, 2026): the user approved the C + separate basket logo with a continuous rounded handle. Vector masters and raster exports are delivered; Android adaptive/themed icons and splash are configured. Native-build visual acceptance and trademark/store checks remain open.

The second visual increment extends the shared financial panel to History, finalization and product price details. Catalog now includes clearable search and active/archived filters; purchase details separate purchased and pending items; Settings groups backup and help actions. S07–13 implementation is ready for visual acceptance, not release sign-off. No dependencies or schema changes were introduced.

S01 and S03 now have interactive implementations. The [Android pass](PROTOTYPE_VALIDATION.md) covered synthetic data in dark mode. Formal review of both themes, small screens, font scaling, TalkBack and one-handed use remains open.

Use the existing Organic Minimalism direction and [design tokens](DESIGN_SYSTEM.md). Start with two high-fidelity screens in light and dark themes:

1. **Home (S01):** compare a new installation with a returning shopper who has multiple lists. Keep “Nova lista” easy to find. Show finalized monthly spending separately from active-list progress. Ask participants which amount has already been spent.
2. **Active list (S03):** use a 30-item basket with a missing estimate, a free item and a weighed product. Keep “No carrinho” visible during scrolling. Ask participants to check, correct and uncheck an item, then explain the projected total.

Extend approved patterns to onboarding, creation, catalog, item editing, review, history and recovery. Test TalkBack order and announcements, 48 dp targets, 4.5:1 normal text and 3:1 essential control contrast, large system fonts, keyboard, Android Back and safe areas. Never truncate money or rely on color alone.

## Release decision

Record build identifiers, device details, expected versus observed results, defects and retest evidence in [prototype validation](PROTOTYPE_VALIDATION.md). Use synthetic records for screenshots and recovery tests. Run a small moderated pilot with Brazilian Android shoppers before public distribution.

**Hold release** for data loss, incorrect totals, editable finalized history, blocked offline shopping, inaccessible essential controls or unresolved privacy/store requirements. Require explicit approval of production assets and the release candidate. Track the responsible reviewer and remaining risks for every exception.

**Outside Phase 1:** budgets, sharing, paid tiers, price analytics, cloud services, receipt scanning and advertising. See the [commercial strategy](COMMERCIAL_STRATEGY.md) for the experiments that follow.
