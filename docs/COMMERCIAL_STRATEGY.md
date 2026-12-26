# Cestio commercial strategy

**Status: planning proposal, December 2026.** The [PRD](PRD.md) defines approved product scope. Prices, paid entitlements, targets and expansion ideas below require validation. The first release remains offline-first, with no accounts, ads, billing or analytics SDK.

## Audience and promise

Start with people who manage recurring household grocery trips in Brazil on Android. Their immediate question in the supermarket is “Quanto já tenho no carrinho?” Their next question is “Quanto paguei por isso da última vez?” Make the first answer effortless and the second more useful with each completed trip.

**Launch message:** “Cestio — Suas compras sob controle. Planeje sua lista, acompanhe o carrinho e consulte suas compras, mesmo sem internet.”

Test this positioning against a generic list description with Brazilian shoppers. [Listonic](https://listonic.com/pt) already offers free list sharing and price totals. Test whether clear planned versus actual spending, reliable offline use and personal price history influence repeat use and willingness to pay.

## Commercial phases

| Phase | What to deliver or investigate | Evidence needed to advance |
| --- | --- | --- |
| 1. [Release readiness](COMMERCIAL_PHASE_1.md) | Reliable free Android app, polished core screens, safe recovery, brand assets and store materials | Release checks pass and shoppers can complete and repeat a trip independently |
| 2. Acquisition and repeat use | Test budgets, WhatsApp sharing, pasted lists, starter templates, frequent products, categories and a unit-price calculator | Compare first-trip completion and repeat use with the initial release; prioritize features people actually reuse |
| 3. Cestio Plus | Test store labels, price history, spending reports and equivalent basket comparisons before billing integration | Users understand the comparisons and will pay for them; verify purchase, restoration, refunds and offline access |
| 4. Expansion | Evaluate replenishment suggestions, Android widgets, barcodes, NFC-e import, optional cloud backup and family lists | Validate demand, privacy, operating costs and technical feasibility separately for each service |
| 5. Partnerships | Evaluate opt-in coupons, cashback and clearly labeled affiliate or sponsored offers | Show incremental value and preserve independent comparisons; never sell personal purchase histories |

These are business priorities, separate from engineering phase numbers and version commitments. In particular, the PRD currently puts budgets in V2. Moving basic budgets earlier requires a scope decision before development.

## Revenue model to test

| Offer | Candidate features | Price hypothesis |
| --- | --- | --- |
| Free | Core shopping, reusable catalog, offline history, duplicate lists, last confirmed price, both themes, manual backup and restore. Consider basic budgets after launch. | R$ 0 |
| Plus | Detailed local price trends, comparisons by store, monthly/category reports, advanced budgets, recurring lists, CSV/PDF reports and customization | One-time R$ 39,90 introductory or R$ 59,90 regular |
| Optional family service | Ongoing synchronization, automatic cloud backups and shared household lists | R$ 6,90/month or R$ 59,90/year |

Define exactly which local features the one-time purchase covers before advertising lifetime access. Keep existing records readable and exportable regardless of payment status. Offer Plus when someone explores a relevant feature after completing purchases. Always offer “Continuar grátis” and “Restaurar compra”. Avoid interruptions during onboarding, item checking or checkout.

Before billing, review current [Google Play service fees](https://support.google.com/googleplay/android-developer/answer/112622?hl=pt-BR), billing rules and secure entitlement verification. Verify native library compatibility and any required server architecture separately. A subscription needs a recurring benefit and a sustainable support budget.

### Illustrative economics

At R$ 39,90 per purchase, 10,000 new users converting at 1%, 3% or 5% yield R$ 3.990, R$ 11.970 or R$ 19.950 gross **once**. At 3%, gross revenue is about R$ 1,20 per acquired user. This leaves little room for paid acquisition before store fees, refunds, taxes and support. Start with organic distribution. Separately, 500 active monthly subscribers at R$ 6,90 yield R$ 3.450 gross per month before churn and costs. These are scenarios, not forecasts.

## Product experiments

- **Budget:** show the limit, amount left and projected overrun. Label partial estimates when prices are missing. Ask shoppers to explain the difference between the cart and projection.
- **Price comparisons:** start with the same product, package, store and date context. Normalize compatible units for package comparisons. Disclose missing or old prices and basket coverage. Never describe different quantities as savings or personal spending as official inflation.
- **Faster setup:** try “Compra do mês”, “Feira da semana” and “Churrasco”. Preview pasted text before adding products. Let people review exactly what will be shared through Android, including whether prices appear.
- **Recurring purchases:** suggest replenishment from local history with a reason and explicit user selection. Test simple rules before paying for external services.
- **NFC-e:** investigate state-by-state availability, permitted access, consent, discounts, matching and correction before promising receipt import.

## Audience development and measurement

Test “Cestio: Lista de Compras” as the Play title. Use real screenshots with fictional shopping data. Start short videos with an everyday task: checking the cart total before checkout, adjusting a weighed item or reusing last month's list. Promote budgets and package comparisons only after shipping them.

Start with voluntary, moderated trials and follow-up interviews. Ask participants to complete a trip and return for their next one. Collect outcomes without product names, receipts, prices or backup contents. Review LGPD, consent, retention and Play disclosures before considering instrumentation.

| Candidate measure | Definition | Hypothesis |
| --- | --- | --- |
| First list | New participants creating a list within 7 days / all new participants | 70% |
| First purchase | New participants finalizing a trip within 30 days / all new participants | 50% |
| Repeat use | New participants shopping on a later day within 30 days / all new participants | 25% |
| Plus conversion | New eligible free users purchasing within 30 days / all new eligible free users | 2–5% after launch of Plus |
| Quality | Play rating and percentage of users without a crash, where measurable | 4.5+ and 99.5%+ |

Report cohort dates, counts, missing follow-ups and measurement limitations. These targets are exploratory. Small usability studies reveal friction; they cannot establish market conversion rates.
