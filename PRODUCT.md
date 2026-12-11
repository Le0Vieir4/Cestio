# Cestio — Product context

<!-- impeccable:product-schema 1 -->

## Platform

android

## Users

The primary user is a person coordinating recurring household grocery purchases in Brazil on their own Android phone. They plan a list before shopping, check items and correct quantities or prices in a supermarket, and may have no reliable internet connection. The MVP does not support shared accounts or collaborative lists.

## Product Purpose

Cestio helps the user plan purchases, track what is actually in the cart and retain completed purchases for later reference. Success means completing a shopping trip offline, recovering confirmed progress after app termination, understanding totals and reusing a prior list without altering history.

## Positioning

An offline-first shopping companion combining a reusable catalog with registration directly from a list. One-tap checking uses planned values when known, while actual quantities and prices remain independently editable. It does not claim guaranteed savings or measure official inflation.

## Operating Context

Shopping is often one-handed, interrupted and conducted without connectivity. The user works with pt-BR names, decimal commas and BRL amounts. A purchase may include loose weight-based items, unknown prices, pending items and products whose brands or packages differ. Backup export and restore are explicit user actions.

## Capabilities and Constraints

Four tabs cover Home, Products, History and Settings. The MVP includes lists, a hybrid catalog, check/uncheck and actual-value edits, read-only finalized history, duplication, basic All/Pending/Checked filters, simple finalized monthly totals, light and dark themes, and versioned local backups. SQLite is authoritative. Money is stored in cents; quantities use integers scaled by 1,000. Unknown prices are distinct from free items. No backend, authentication, synchronization, collaborative sharing, barcode scanning or advanced analytics belong to the MVP. The implementation baseline is React Native, Expo, TypeScript, Expo Router, Expo SQLite and pnpm, with supplementary libraries validated before use. Monetization is undecided.

## Brand Commitments

The name Cestio and Organic Minimalism direction are approved. The voice is plain, calm and action-oriented. The basket/checkmark image at `assets/brand/logo-concept.png` is an approved concept direction but not a production asset. The tagline “Suas compras sob controle.” is optional and should not distract from core shopping tasks. UI copy is pt-BR; source identifiers and project documentation are English.

## Evidence on Hand

The PRD, business rules, data model, user flows, architecture, roadmap and design specifications in `docs/` define the product. A functional shopping prototype runs in Expo Go on Android; the device walkthrough and remaining findings are in `docs/PROTOTYPE_VALIDATION.md`. High-fidelity prototypes, production vector logo assets, representative usability testing, native development-build and full Android accessibility validation are pending; no product performance or savings claims have been established.

## Product Principles

- Prioritize quick, reliable in-store checking over feature breadth.
- Distinguish planned, actual, unknown and confirmed monetary values.
- Preserve confirmed changes and immutable finalized history.
- Make offline operation and recovery behavior clear to the user.

## Accessibility & Inclusion

Support TalkBack, 48 dp touch targets, large system text, clear focus order and restoration, adequate contrast and non-color state cues. Keep monetary values legible, actions reachable with one hand and input/error states accessible in both themes.
