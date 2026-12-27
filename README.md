# Cestio

![Cestio](assets/brand/logo-horizontal.png)

**Your shopping list, your cart total, and your purchase history in one place.**

Cestio is an Android shopping companion for everyday grocery trips in Brazil. Plan what you need before leaving home, check items as you shop, correct the quantities and prices you actually paid, and keep a record you can reuse next time. The app is in Brazilian Portuguese, uses BRL, and keeps its shopping data on your device.

[Download the Android preview APK](https://expo.dev/artifacts/eas/ucwWbc9m6WNKHqk8q-5_M_AXZ29etok_y9BEj550FKw.apk) · [See the roadmap](docs/ROADMAP.md)

## Shop with a clearer picture

- **Plan ahead.** Create and edit multiple lists, add products from a searchable catalog, or register a new product directly from a list.
- **Manage products.** Correct names and categories, distinguish brands and package sizes, and reactivate archived products or replace them when copying a list.
- **Keep the cart in view.** Check or uncheck items with one tap. The cart amount stays visible as you scroll, alongside planned, remaining, and projected totals in the list.
- **Record what happened.** Planned and purchased quantities and prices stay separate. You can correct the actual values without changing the original plan.
- **Know what is missing.** An unknown price is shown as unknown, not as R$ 0,00. Estimates with missing prices are labeled as partial.
- **Finish and reuse.** Review a purchase, confirm copied prices, browse read-only history by month, and duplicate a list as a new draft.
- **Use it in your preferred theme.** Cestio follows the Android light or dark appearance setting.

### A typical shopping trip

On first launch, a short tutorial introduces these steps. Tap **Criar primeira lista** to start or **Pular** to go to Home. Revisit it anytime from **Ajustes → Como usar o Cestio**.

1. Create a list and add products with planned quantities and optional estimated prices.
2. At the store, mark items as they go into the cart. Enter a price before checking an item whose price is unknown.
3. Adjust purchased quantities or prices when they differ from the plan. The cart total reflects checked items only.
4. Review and finalize the purchase. Pending items remain visible in history but do not count as spending.
5. Duplicate the list for another trip without changing the finalized purchase.

## Download and install

**[Download Cestio 1.0.0 for Android (preview APK)](https://expo.dev/artifacts/eas/ucwWbc9m6WNKHqk8q-5_M_AXZ29etok_y9BEj550FKw.apk)**

Open the downloaded APK on an Android device and, if prompted, allow installation from your download source. This is a standalone internal-test build; Expo Go is not needed to install it.

The linked APK is **build 1 from December 1, 2026** ([build details](https://expo.dev/accounts/le0_vi4ira/projects/cestio/builds/eb7576b7-af8e-43ff-a1bd-41d7bf9feb3e), source commit `011c804`). It predates the latest cart-summary, duplicate-add, and catalog/history fixes in this repository. EAS lists this artifact as expiring **December 15, 2026 at 21:56 UTC**; the direct download will need to be replaced with a newer build after that date.

## Local-first by design

Shopping lists, products, and completed purchases are stored in SQLite on the device. The core shopping workflow is designed to work without an account or a network connection. Money is calculated in cents, quantities use fixed precision, and each item's subtotal is rounded before totals are added. Completed purchases are read-only.

The current source adds **Ajustes → Exportar backup** and **Restaurar arquivo**. The older preview APK predates these controls. Save the unencrypted JSON file somewhere trusted outside the device. Restoration replaces all shopping records after confirmation. **Recuperar cópia anterior** opens the private safety copy from the last replacement. Android automatic app-data backup is disabled; uninstalling removes local records and the safety copy. Cestio does not use a backend or synchronization.

## Release status

**Internal preview — not a Google Play production release.** The shopping workflow has been exercised on a physical Android phone, including a 30-item list, theme and text-size checks, and recovery after an Expo Go restart without internet. The follow-up cart and navigation changes were also checked on-device. A native development-build pass, full accessibility and one-handed review, catalog and backup acceptance, and production assets remain on the [roadmap](docs/ROADMAP.md). See the [validation report](docs/PROTOTYPE_VALIDATION.md) for evidence and limitations.

## Develop locally

Cestio uses React Native, Expo SDK 58, Expo Router, TypeScript, pnpm, and Expo SQLite. To run it with Expo Go on a locally connected Android device:

```sh
pnpm install --frozen-lockfile
pnpm expo start --go --localhost --port 8081 --clear
```

To run the available code checks:

```sh
pnpm test:db
pnpm exec tsc --noEmit --incremental false
pnpm lint
```

## Project documentation

- [Product requirements](docs/PRD.md), [business rules](docs/BUSINESS_RULES.md), [data model](docs/DATA_MODEL.md), and [user flows](docs/USER_FLOWS.md)
- [Architecture](docs/ARCHITECTURE.md), [technology stack](docs/TECH_STACK.md), and [roadmap](docs/ROADMAP.md)
- [Commercial strategy](docs/COMMERCIAL_STRATEGY.md) and [Phase 1 Android release plan](docs/COMMERCIAL_PHASE_1.md)
- [Design system](docs/DESIGN_SYSTEM.md), [screen specifications](docs/SCREEN_SPECIFICATIONS.md), and [UX guidelines](docs/UX_GUIDELINES.md)
- [Brand guidelines](docs/BRAND_GUIDELINES.md), [component contracts](docs/COMPONENTS.md), and [prototype validation](docs/PROTOTYPE_VALIDATION.md)
- [Product context](PRODUCT.md), [design context](DESIGN.md), [agent tooling](docs/AGENT_TOOLING.md), and [repository instructions](AGENTS.md)

Project documentation and code use English; the app interface uses pt-BR. The logo in `assets/brand/` is a concept reference, not a production asset.
