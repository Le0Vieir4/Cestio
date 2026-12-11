# Technology Stack & Tooling

Status: incremental implementation authorized. React Native + Expo, Android-first distribution, TypeScript, Expo Router, Expo SQLite and pnpm are approved as a validation-first baseline. The existing Expo SDK 58 starter and pnpm lockfile are candidates; verify versions and native compatibility before relying on them. Optional libraries require explicit justification and validation.

## Core runtime and workflow

| Technology | Role | Adoption |
| --- | --- | --- |
| React Native + Expo SDK | Native Android application | Confirmed |
| TypeScript (strict) | Application language | Baseline |
| Expo Router | File-based native navigation | Baseline |
| Hermes / Metro | Expo-managed runtime / bundler | SDK defaults |
| pnpm | Package manager | Approved; preserve the existing lockfile |
| expo-dev-client | Native development builds | Baseline for device validation |
| Android Studio / ADB | Emulator and physical-device debugging | Development tooling |

## UI and interaction

| Technology | Role | Adoption |
| --- | --- | --- |
| NativeWind | Token-based styling of native components | Preferred; validate stable SDK compatibility, otherwise propose StyleSheet |
| lucide-react-native | Consistent line icons | Preferred |
| expo-font | Bundle Manrope locally | Baseline |
| react-native-safe-area-context | Safe areas | Baseline |
| @expo/ui | Evaluate native sheet, picker and controls for Android | Already present in the starter; actual use is conditional on design and accessibility validation |
| react-native-reanimated / react-native-gesture-handler | Motion and gestures | Only if required by the chosen UI or interactions |
| expo-haptics | Optional check/uncheck feedback | Optional |

Use React Native primitives, FlatList for potentially long lists, native accessibility semantics and theme tokens. Support large text, keyboard avoidance, Android back behavior, edge-to-edge safe areas and 48 dp touch targets. Do not use browser-only HTML, CSS, DOM APIs, web UI kits or WebViews to render core screens. Do not introduce a second styling framework. Motion must be restrained and respect reduced-motion preferences.

## Local data and domain

| Technology | Role | Adoption |
| --- | --- | --- |
| expo-sqlite | Durable local database | Baseline |
| drizzle-orm / drizzle-kit | Typed SQLite access and bundled migrations | Preferred; stable compatible versions only |
| React state / context | Local transient UI state | Default |
| zustand | Cross-screen transient state | Conditional, no duplicate persistent data |
| react-hook-form / zod | Forms and runtime validation, including backups | Preferred |
| expo-crypto | UUID generation | Preferred |
| expo-file-system / expo-sharing / expo-document-picker | Local export and import | Required for backup feature |
| expo-localization / Intl | Locale awareness, formatting and dates | Preferred; MVP defaults to pt-BR and BRL |

Keep domain calculations pure. SQLite is authoritative for lists, items, products and history. Use parameterized statements, foreign key enforcement, transactions, explicit migration versions and a migration failure state. If Drizzle has no stable compatible release, propose direct Expo SQLite with versioned SQL rather than installing preview packages silently. Never introduce an API, cloud storage or authentication for the MVP. Do not use AsyncStorage as the shopping database.

## Quality and delivery

| Technology | Role |
| --- | --- |
| ESLint (Expo configuration) / Prettier | Linting and formatting |
| TypeScript type checking | Static verification |
| Jest / jest-expo | Unit tests |
| @testing-library/react-native | Behavior and component tests |
| Maestro | Android end-to-end flows |
| EAS Build / EAS Submit | Android build and authorized Play distribution |

Validate calculation edge cases, migrations, transactions, unknown prices, checking and unchecking, offline restart, backup and restoration. Verify on a native Android build; browser preview and Expo Go alone are insufficient for release acceptance. Use APKs for appropriate internal testing and a signed Android App Bundle for Play distribution. Do not publish without user authorization.

## Dependency selection gate

Before adopting dependencies, validate the existing SDK 58 starter and its matching React/React Native versions, inspect the lockfile, use the Expo installer for SDK/native dependencies, and preserve a reproducible lockfile. Verify compatibility with the SDK, New Architecture, Android, Metro and pnpm. Run Expo dependency checks and Expo Doctor after authorized changes. Document the resulting versions and any fallback decision. Never blindly copy prerelease commands or force incompatible peer dependencies. Prefer Expo modules over overlapping third-party alternatives. The starter contains template-only web dependencies and screens; they are not an approved web-first MVP architecture.

### Foundation selection (in progress)

The existing lockfile resolves Expo 58.1.0, React 19.3.0, React Native 0.88.1 and pnpm 10.33.0. The Expo installer selected `expo-sqlite` 58.0.18. The functional prototype uses the existing dependencies and direct Expo SQLite; no additional runtime package was installed. A physical Android Expo Go walkthrough completed an offline shopping session; native development-build verification is pending. On 2026-12-11, Expo Doctor passed 19/20 checks and recommended newer versions for `@expo/ui`, `expo`, `expo-router`, `expo-status-bar`, `react-native` and `react-native-screens`; the user chose to keep the existing lockfile versions in this repair.

Versioned SQL migrations and the shopping repository use Expo SQLite directly. Pure calculations live separately in `src/features/shopping/calculations.ts`; Node SQLite tests cover transaction rollback, integrity, rounding and file reopen. No prerelease Drizzle/Expo packages were installed. `src/constants/theme.ts` holds the documented semantic palette. React Native form inputs keep the prototype's controlled validation and keyboard behavior; `@expo/ui`, NativeWind and additional libraries remain conditional on compatibility and design review. ESLint 9 is pinned because the SDK 58 Expo ESLint configuration's plugins do not yet accept ESLint 10. Android development builds remain a later validation step.

## Official references

- [Expo SDK](https://docs.expo.dev/versions/latest/)
- [Expo library compatibility](https://docs.expo.dev/workflow/using-libraries/)
- [Expo development tools](https://docs.expo.dev/develop/tools/)
- [Expo SQLite](https://docs.expo.dev/versions/latest/sdk/sqlite/)
- [Drizzle Expo SQLite](https://orm.drizzle.team/docs/sqlite/connect-expo-sqlite)
- [Expo Router](https://docs.expo.dev/versions/latest/sdk/router/)
- [Expo testing](https://docs.expo.dev/develop/unit-testing/)
- [Expo Build](https://docs.expo.dev/build/)
- [Expo agent skills](https://docs.expo.dev/skills/)
