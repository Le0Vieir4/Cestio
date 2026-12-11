# AGENTS.md

## Context and authority

Cestio is the confirmed project name. This is an Android project using React Native and Expo. The user has explicitly authorized incremental implementation and waived the former design-before-code gate. Prototype, accessibility and production-asset review remain necessary before release.

Consult README and docs/ before proposing changes. PRD defines scope; BUSINESS_RULES defines behavior; DATA_MODEL defines integrity; USER_FLOWS defines UX; ARCHITECTURE defines technical boundaries; DESIGN_SYSTEM defines the proposed token baseline for the approved Organic Minimalism direction; ROADMAP defines priorities. If documents conflict, request a decision and update the documentation before implementing.

## Constraints

Preserve the hybrid catalog, separate planned and actual values, and quick checking with optional editing. Do not add a backend, authentication, synchronization or advanced analytics to the MVP. Do not modify finalized history. Unknown prices are not zero. Store money in cents, use fixed-precision quantities and consistent per-item rounding. SQLite is the source of truth. Do not log personal data or backup contents. Write project documentation, code identifiers and comments in English; retain pt-BR localization and BRL for user-facing strings.

## When implementation is authorized

Work in small changes traceable to requirement IDs. Verify SDK and library compatibility before selecting dependencies. Justify new dependencies. Separate domain logic from UI. Use transactions for compound operations and versioned migrations. Test calculations, persistence, accessibility and offline flows. Do not claim tests passed without running them.

## Definition of done

Report requirements addressed, tests run and results, limitations and pending decisions. Update affected documents. Do not publish, create external services or perform destructive actions without authorization.

## Design rules

Read root DESIGN.md and the brand, component, screen and UX specifications before design work. Use semantic tokens, preserve accessible touch targets and prioritize quick shopping interactions. If Impeccable is available, use it for design review without overriding requirements. The generated logo reference is not a production asset. Do not add features or begin implementation without authorization.

## Native stack and tooling
Always run the development enviroment using this pnpm expo start --go --localhost --port 8081 --clear

Read [TECH_STACK.md](docs/TECH_STACK.md) and [AGENT_TOOLING.md](docs/AGENT_TOOLING.md) before proposing implementation. React Native + Expo is mandatory; use the proposed TypeScript/Expo Router/Expo SQLite baseline and validate the remaining choices before adoption. No Next.js, Vite, React DOM, HTML-based UI kits, browser storage, server APIs, or WebView-first architecture for the MVP. NativeWind, Drizzle and pnpm are preferred proposals, not permission to install them or override an existing lockfile. Prefer React local state; add Zustand only for justified transient shared state. Use Expo-managed versions and native Android development builds; run dependency checks and Expo Doctor after authorized changes. Report any incompatibility or deviation and request approval for architectural changes. Browser previews do not replace native Android testing. Do not install skills or dependencies or scaffold the app until explicitly authorized.
