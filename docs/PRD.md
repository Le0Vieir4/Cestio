# PRD — Product Requirements Document

## Vision and objectives

Help people plan recurring purchases, track cart totals in real time and preserve records for future price comparisons. The workflow must work inside supermarkets, including without internet access.

## Scope

Android, Brazilian Portuguese, BRL, local storage. No account, server, ads, collaborative list sharing, barcode scanning or advanced charts in the MVP. User-initiated backup export through the Android share sheet is allowed. Monetization is undecided.

## Functional requirements

| ID | Requirement | Priority |
| --- | --- | --- |
| RF01 | Create named shopping lists | Essential |
| RF02 | Edit and delete active lists | Essential |
| RF03 | Register reusable products | Essential |
| RF04 | Search the catalog | Essential |
| RF05 | Register products directly from a list | Essential |
| RF06 | Record planned quantity and price | Essential |
| RF07 | Check and uncheck with one tap | Essential |
| RF08 | Edit actual quantity and price | Essential |
| RF09 | Recalculate totals immediately | Essential |
| RF10 | Persist changes automatically | Essential |
| RF11 | Review and finalize purchases | Essential |
| RF12 | Browse monthly history and details | Essential |
| RF13 | Duplicate lists | Essential |
| RF14 | Edit and archive products | Essential |
| RF15 | Export and restore backups | Release |
| RF16 | Categorize products | Desirable |
| RF17 | Filter active-list items by all, pending or checked; advanced sorting and category filters are optional | Essential (basic filters) |
| RF18 | Light and dark themes | Essential |
| RF19 | Offer a skippable first-run shopping tutorial and replay from Settings | MVP |

## Non-functional requirements

| ID | Criterion |
| --- | --- |
| RNF01 | Core flow works in airplane mode |
| RNF02 | Confirmed changes survive app termination |
| RNF03 | Totals update within the same interaction without network waits |
| RNF04 | Deterministic monetary calculations in cents |
| RNF05 | Layout adapts to Android screens |
| RNF06 | Confirm destructive actions |
| RNF07 | Accessibility: screen reader, contrast and touch targets |
| RNF08 | Migrations preserve records |
| RNF09 | Versioned backups validated before restoration |
| RNF10 | No unnecessary permissions |

## MVP success

Complete a purchase offline, recover progress after restarting, verify totals and duplicate a list without modifying history. Validate on a physical device. Quantitative performance and adoption targets remain undefined.

## Evolution

V1.1: product price comparisons, equivalent baskets and monthly spending analytics. A simple monthly sum of finalized purchases belongs to the MVP. V2: evaluate synchronization, collaborative sharing, budgets and barcodes. Do not confuse increased spending with price inflation.

## Brand and UI direction

The confirmed name is Cestio and the approved visual direction is Organic Minimalism. Follow the design documents without expanding the MVP. The identity does not imply guaranteed savings or official inflation measurement.
