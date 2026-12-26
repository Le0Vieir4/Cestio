# Architecture

## Direction

Local-first/offline-first app, without backend or authentication in the MVP. Separate presentation, application/domain and persistence without excessive abstractions. SQLite is the source of truth; UI state must not duplicate persistent data.

| Layer | Responsibility |
| --- | --- |
| Presentation | Screens, components, navigation, feedback and forms |
| Application/Domain | Create lists, add items, check, edit, calculate, finalize, duplicate and validate |
| Data | Repositories, transactions, migrations, queries and backup |

Organize conceptually by features: lists, products, history, settings; shared database infrastructure and components. Expo Router routes should delegate logic to features.

## Stack

See [Technology Stack](TECH_STACK.md) for the approved validation-first baseline and compatibility gate. React Native + Expo, TypeScript, Expo Router, Expo SQLite and pnpm form the foundation; the existing SDK 58 starter and lockfile are candidates subject to validation. NativeWind, Drizzle and `@expo/ui` usage depend on stable compatibility and Android UX checks. See [Agent Tooling](AGENT_TOOLING.md) for skills and native testing tools.

Keep route files thin. Organize features for shopping lists, products, history and settings; share domain utilities, database infrastructure and design tokens. Native Android is the acceptance target; do not use a web-first framework.

## Persistence and reliability

Use transactions for hybrid registration, finalization, duplication and restoration. Version migrations and test against older databases. Update UI after commit or roll back optimistic updates on failure. Keep calculations pure, testable and independent of UI. Store event timestamps in UTC and purchase dates as local calendar dates. No remote data collection by default.

The first migration is in `src/db/migrations.ts`, uses SQLite `user_version` and runs before route rendering. It enables foreign keys and WAL, creates the three MVP tables with immutable item snapshots and guards completed history. Route screens live in `src/app/(tabs)/`; the shopping repository and pure calculations live in `src/features/shopping/`. An Expo Go walkthrough on a USB-connected Android phone exercised creation, hybrid registration, actual-value correction, finalization, duplication and recovery after an airplane-mode restart. Development-build verification remains pending.

## Backup and privacy

RF15 uses a validated JSON snapshot and an exclusive SQLite transaction for replacement. A separate database file swap would require closing every connection and coordinating WAL sidecars and crash recovery. Instead, pin replacement to schema v2, verify a durable private safety export first, then rebuild only the three shopping tables from the application schema inside the transaction. Insert completed lists as in progress, populate their items, then finalize through the existing guards. Check foreign keys before commit. Preserve the local onboarding preference and never execute SQL from the file. Every future migration must review this version gate. Normal writes keep history protection at all times.

Use a versioned JSON format (maximum 25 MiB) with data, metadata and integrity validation; validate limits, types and references before importing. Restoration replaces the database only after confirmation and a safety backup, atomically. Exported files may contain consumption habits; warn users and do not upload automatically. Disable automatic Android cloud backup of SQLite data and verify the native configuration. Do not promise recovery after uninstalling without a user-managed backup; disclose actual practices in Play Console.

## Evolution

Stable IDs and repositories allow future synchronization to be evaluated. Do not prematurely implement APIs, synchronization queues or conflict resolution.

## Presentation design

Use semantic design tokens and reusable components documented in DESIGN_SYSTEM.md and COMPONENTS.md. Keep UI localization separate from domain logic. Manrope and any design-related libraries remain subject to compatibility, legibility and licensing verification. Both light and dark modes are MVP requirements and must be validated on Android.
