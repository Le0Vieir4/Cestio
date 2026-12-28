# Roadmap

Visual consistency increment: S07–13 now share financial hierarchy, localized dates, catalog empty states and grouped recovery/help actions. Automated date-entry coverage supplements the existing persistence and immutable-history tests. Full native accessibility and release acceptance remain open.

No time estimates until development availability and capacity are established.

The [commercial strategy](COMMERCIAL_STRATEGY.md) describes proposed business priorities. [Commercial Phase 1](COMMERCIAL_PHASE_1.md) coordinates remaining design, foundation, MVP and release work below. The engineering phase numbers and approved MVP scope remain unchanged.

## Tutorial (RF19)

The single-page tutorial and Settings replay use schema v2, following the earlier prototype cleanup described below. Validate first launch, upgrade, dismissal and replay in an Android development build before release.

## Phase 1 - Planning

- [x] Initial scope, requirements, rules, conceptual model and flows.
- [x] Approve core business, backup, scope and validation-first technical decisions; document them before implementation.

## Phase 2 — Design

- [x] Choose name: Cestio.
- [x] Approve visual direction: Organic Minimalism.
- [x] Document brand concept, tokens, components and screen/UX specifications.
- [ ] Verify trademark and name availability.
- [ ] Approve logo concept and produce vector masters / Android assets.
- [ ] Validate token values, typography and high-fidelity prototypes.
- [ ] Validate one-handed use and accessibility.

## Phase 3 — Foundation

- [x] Document proposed native technology stack and agent tooling.
- [x] Approve pnpm and TypeScript/Expo Router/Expo SQLite as a validation-first baseline.
- [ ] Validate the existing Expo SDK 58 starter and compatible stable dependencies.
- [ ] Validate navigation, clean installation and SQLite v1-to-v2 migration on Android. The [physical-device prototype pass](PROTOTYPE_VALIDATION.md) covers the shopping vertical slice, a 30-item list and an airplane-mode Expo Go restart. Native development-build migration/recovery and human-assisted accessibility checks remain pending.

The user explicitly waived the former design-before-code gate to begin incremental implementation. High-fidelity prototypes, vector logo assets, accessibility and one-handed validation remain release gates. Both light and dark themes and basic All/Pending/Checked filters are MVP scope.

The December 2026 prototype validation found that the cart summary scrolled out of view in long lists (S03/RNF03), plus smaller copy/navigation follow-ups. A compact persistent cart summary, explicit duplicate-add action and review-copy fix are implemented. A follow-up Expo Go pass confirmed the amount stays visible during 30-item scrolling and updates after checking; native development-build and broader accessibility acceptance remain pending. This pass used v1 before the RF19 migration.

## Phase 4 — MVP

- [ ] Catalog and hybrid registration.
- [ ] Lists and duplication.
- [ ] Checking, editing and calculations.
- [ ] Finalization and history.
- [ ] [Backup and restoration](BACKUP.md) implemented; complete external-file and Android recovery acceptance.

Functional prototype evidence: list creation/editing, hybrid product registration, independent planned/actual edits, checking, partial totals, pending-item finalization, monthly history and duplication worked on the connected Android phone. Node SQLite tests cover calculations, transactions and disk reopen. Catalog editing, variant creation and archived-product resolution are implemented. Remaining MVP work includes catalog and backup/restore acceptance, deeper accessibility/offline checks and native development-build validation.

## Phase 5 — Validation and release

- [x] Test on Android devices, offline and under unexpected termination.
- [x] Test migrations and restoration.
- [ ] Prepare icon, screenshots, description and privacy policy.
- [ ] Verify current Play Console requirements, target API, required testing, signing and data safety declaration.
- [ ] Generate production build and distribute through a testing track before release.

Release preparation is tracked in [Release readiness](RELEASE_READINESS.md); the privacy document is currently a non-publishable [draft](PRIVACY_POLICY_DRAFT.md).

## Acceptance matrix

| Case | Expected result |
| --- | --- |
| Quick offline registration | Product and item persisted together |
| Check 2 units at R$ 5.00 | Spending R$ 10.00 |
| Edit to 3 at R$ 4.00 | Spending R$ 12.00; planning unchanged |
| Uncheck | Zero spending for that item |
| Unknown price | Request price before checking |
| Free item | Accept zero actual price |
| 0.333 kg at R$ 10.00/kg | Subtotal R$ 3.33 |
| Terminate app | Recover latest confirmed change |
| Finalize with pending items | Confirm and exclude pending items from spending |
| Duplicate history | New draft; original unchanged |
| Archive product | History preserved |
| Invalid backup | Original database unchanged |
| Restore valid backup | Equivalent records and totals |

## Future versions

V1.1: monthly analytics, weighted prices and equivalent baskets. V2: evaluate cloud, shared lists and barcode scanning. Do not implement these prematurely in the MVP.
