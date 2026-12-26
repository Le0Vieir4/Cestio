# Cestio — Design system

Approved direction: Organic Minimalism. The following token specification is the proposed baseline; validate on device before marking design complete. Use semantic tokens rather than raw colors in components.

## Color tokens

| Semantic token | Light | Dark |
| --- | --- | --- |
| canvas | #F5F7F2 | #121A15 |
| surface | #FFFFFF | #202D25 |
| surfaceSubtle | #E4E9E1 | #29382F |
| textPrimary | #19241E | #F5F7F2 |
| textSecondary | #52665B | #A7B5AA |
| borderSubtle | #DFE5DD | #36463B |
| borderStrong | #74867A | #84988A |
| actionPrimary | #244D3C | #C7E7A0 |
| onActionPrimary | #FFFFFF | #19241E |
| brandForest | #244D3C | #244D3C |
| brandLime | #C7E7A0 | #C7E7A0 |
| financialSurface | #244D3C | #244D3C |
| onFinancialSurface | #FFFFFF | #FFFFFF |
| financialSecondary | #C7E7A0 | #C7E7A0 |
| financialTrack | #527362 | #527362 |
| success | #15803D | #86EFAC |
| warning | #B45309 | #FCD34D |
| error | #DC2626 | #FCA5A5 |
| focus | #244D3C | #C7E7A0 |

Forest, Lime, Canvas and Ink are the brand palette. The previous slate muted color (#64748B) may be used only if its actual pairing passes contrast; use textSecondary by default. Lime is for accents or dark surfaces, never small text on white. Subtle borders are decorative; meaningful control boundaries require strong contrast. Use text, icons and labels in addition to color. Aim for WCAG AA contrast: 4.5:1 normal text, 3:1 large text and essential non-text controls; verify all states and pairings. Both light and dark themes are required for the MVP and must be tested on Android.

## Typography

Proposed: Manrope for UI and wordmark inspiration; Android system sans-serif fallback. Verify font availability, license and tabular numeral support before implementation. Use system font scaling and avoid fixed-height text containers.

| Role | Size (sp) | Line height (sp) | Weight |
| --- | --- | --- | --- |
| Display / amount | 36 | 44 | 700 |
| Screen heading | 28 | 36 | 700 |
| Section heading | 22 | 28 | 600 |
| Body / item | 16 | 24 | 400–600 |
| Secondary / label | 14 | 20 | 500 |
| Caption | 12 | 18 | 500 |

Use tabular numerals for amounts and right-align related monetary columns. Display pt-BR currency with decimal commas and BRL; avoid truncating amounts. Long labels may wrap.

## Layout tokens

| Token | dp |
| --- | --- |
| spacing.1 / .2 / .3 / .4 / .6 / .8 | 4 / 8 / 12 / 16 / 24 / 32 |
| screen padding | 20 |
| minimum touch target | 48 × 48 |
| input / button minimum height | 52 |
| radius small / medium / large / sheet | 8 / 12 / 16 / 24 |

Use safe-area insets, flexible vertical sizing, compact sticky summaries and thin dividers. Prefer flat grouped rows over a card for every item. Limit elevation to overlays and necessary hierarchy. Use Lucide-style consistent outline icons, subject to library validation. Avoid decorative gradients and heavy shadows.

## States and motion

Every interactive component has default, pressed, focused, disabled and applicable busy/error states. Short purposeful motion only; no delayed financial feedback, no animation required to understand state, respect reduced-motion preferences. Keep controls stable as rows reorder. All UI text is pt-BR; all design documentation is English.

See [Components](COMPONENTS.md), [Screen specifications](SCREEN_SPECIFICATIONS.md) and [UX guidelines](UX_GUIDELINES.md) for contracts and acceptance criteria.
