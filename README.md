# Cestio — Project documentation

Product specification and implementation baseline. Cestio is an Android shopping management application built with React Native and Expo, intended for Google Play distribution. Incremental implementation is authorized; the existing Expo SDK 58 starter is a candidate foundation, not an implemented MVP.

## Download the Android APK

[Download Cestio 1.0.0 preview APK](https://expo.dev/artifacts/eas/ucwWbc9m6WNKHqk8q-5_M_AXZ29etok_y9BEj550FKw.apk) (internal-test build 1, Android).

This APK was built on December 1, 2026 from commit `011c80433b39017d1f27b056a3fb99594ca3eed9`. It is a prototype and does **not** include the later, uncommitted fixes described below. EAS lists the download artifact as expiring on **December 15, 2026 at 21:56 UTC**. For build details or a newer artifact, see the [EAS build page](https://expo.dev/accounts/le0_vi4ira/projects/cestio/builds/eb7576b7-af8e-43ff-a1bd-41d7bf9feb3e). Install the APK on an Android device after allowing installation from your chosen download source; no Expo Go is required for this build.

## Product and engineering

- [PRD](docs/PRD.md): product scope and requirements.
- [Business rules](docs/BUSINESS_RULES.md): behavior and calculations.
- [Data model](docs/DATA_MODEL.md): entities and integrity.
- [User flows](docs/USER_FLOWS.md): navigation and interaction.
- [Architecture](docs/ARCHITECTURE.md): technical boundaries.
- [Technology stack](docs/TECH_STACK.md): proposed native stack and dependency policy.
- [Agent tooling](docs/AGENT_TOOLING.md): skills and Android validation tools.
- [Roadmap](docs/ROADMAP.md): milestones and acceptance tests.
- [Prototype validation](docs/PROTOTYPE_VALIDATION.md): physical Android walkthrough, findings and remaining checks.

## Brand and design

- [Brand guidelines](docs/BRAND_GUIDELINES.md): identity, positioning and logo concept.
- [Design system](docs/DESIGN_SYSTEM.md): tokens, typography and accessibility.
- [Components](docs/COMPONENTS.md): reusable component contracts.
- [Screen specifications](docs/SCREEN_SPECIFICATIONS.md): layouts, actions and states.
- [UX guidelines](docs/UX_GUIDELINES.md): interaction and usability.
- [Design context](DESIGN.md): instructions for design agents, including Impeccable if available.
- [Product context](PRODUCT.md): confirmed users, operating context and product boundaries for design work.
- [Logo concept](assets/brand/logo-concept.png): raster reference, not a production asset.
- [AGENTS](AGENTS.md): repository-wide agent instructions.

## Decision status

Confirmed by the user: Cestio name, Organic Minimalism direction, React Native/Expo, Android/Google Play, hybrid catalog, separate planned and actual quantities, quick checking with optional editing, English documentation, and the business and backup decisions in BUSINESS_RULES.md and DATA_MODEL.md. The UI is pt-BR and BRL. Offline-first SQLite without a backend or authentication is the MVP architecture. Basic list filters, a simple monthly total and both light and dark themes are in the MVP. pnpm and the existing SDK 58 scaffold are approved as a candidate foundation; supplementary libraries require compatibility validation. The basket/checkmark logo concept, Manrope and token values are design baselines pending asset and device review; the tagline is optional. Trademark availability has not been checked.

Project documentation, code identifiers and comments use English; user-facing strings use pt-BR. The repository began with an Expo starter; its sample screens and web configuration have been removed. The user waived the former pre-code prototype and asset gate, but prototypes, accessibility and production assets must be reviewed before release.

## Implementation status

The app now has a functional shopping vertical slice on four pt-BR native tabs with semantic light/dark tokens and a SQLite v1 migration. Users can create, edit, delete and duplicate active lists; register or reuse catalog products; enter planned and actual quantities/prices; check, uncheck and edit items; review and finalize a purchase; and browse immutable monthly history. Totals use fixed-precision quantities and per-item cent rounding. Android automatic app-data backup is disabled. Backup import/export, product identity editing and archived-product reactivation are not part of this prototype yet; the settings screen says so. A physical Android Expo Go validation pass covered a 30-item list, calculations, completion with a pending item, duplication, themes, font scaling and recovery after an airplane-mode restart; it found that the cart total scrolls out of view on long lists. Type-checking, lint, 14 persistence/calculation tests and Expo dependency checks passed in that pass. Earlier Expo Doctor and Android bundle export checks passed. A native development build, human-assisted accessibility and one-handed testing, and release review remain pending; see the validation report.

The follow-up implementation places a compact cart amount above the scrolling item list, adds an explicit planned-quantity increase when adding an existing product, and uses virtualized catalog/history rows with batched local queries. The incomplete onboarding branch and invalid SQLite V2 proposal were removed; the database remains at v1. A connected Android Expo Go pass confirmed the cart amount while scrolling and after a reversible check/uncheck, the duplicate-add dialog, catalog search, monthly history and Back navigation. Native development-build and human-assisted accessibility validation remain pending; see the prototype report.
