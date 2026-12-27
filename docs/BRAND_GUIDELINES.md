# Cestio — Brand guidelines

## Identity

- Name: Cestio; lowercase `cestio` in the wordmark; capitalized Cestio in prose.
- Approved direction: Organic Minimalism.
- Positioning: a calm, practical shopping companion with clear financial feedback, not a bank or a retailer.
- Brand attributes: calm, smart, practical, trustworthy, approachable.
- Optional tagline (pt-BR): “Suas compras sob controle.” English equivalent: “Your shopping, under control.” Omit from core shopping screens unless it improves a specific task.
- Promise: plan before shopping, track the cart during shopping, understand spending afterwards. Do not claim guaranteed savings or official inflation measurement.

## Approved product logo — December 27, 2026

![Cestio product logo](../assets/brand/logo-horizontal.png)

The user approved the open C monogram with a separate shopping basket on its right. The basket has a single continuous rounded handle, a wide shallow body and an open grid. Preserve the separation between the C and the basket. On forest, use a cream C and lime basket; on light backgrounds, use forest for both. The lowercase wordmark is custom vector lettering, with no external font dependency.

SVG masters and PNG exports are in `assets/brand/`; regenerate SVGs with `node scripts/export-brand.mjs`. PNGs were rasterized from those SVGs in the MCP browser at intrinsic dimensions with transparent backgrounds where appropriate. Re-export PNGs after changing masters. The earlier `logo-concept.png` is retained as a superseded reference, not the product logo. The review sheet is `assets/brand/concepts/preview.html`.

## Logo usage — proposed production specifications

| Variant | Usage |
| --- | --- |
| Horizontal lockup | Website, release collateral, onboarding |
| Standalone mark | Launcher, small spaces, splash screen |
| Reverse lockup | Forest or dark backgrounds |
| Monochrome | Single-color contexts and themed launcher icon |

Clear space: at least 25% of symbol height around the lockup. Initial minimum sizes: 120 dp horizontal lockup, 24 dp standalone mark; validate legibility at actual sizes. Never stretch, rotate, recolor arbitrarily, or place the mark over busy photography. Prefer forest or ink for text; lime is not a readable text color on white.

## Asset deliverables before release

Delivered: editable horizontal, standalone, reverse and monochrome SVGs; horizontal PNGs; 1024 px general icon; 512 px Play icon; 432 px transparent adaptive foreground and monochrome layers; 288 px transparent splash. Adaptive layers use a solid forest background configured in `app.json`, with no baked corner mask. Icon and splash configuration requires a new native build; Expo Go does not demonstrate the installed launcher identity. Small-size basket detail, launcher masks, themed icons and splash appearance still require physical Android acceptance. Trademark availability (including INPI), app store name conflicts and domain availability remain unverified.

## Voice

Plain, encouraging but not patronizing, short, action-oriented. Use “No carrinho”, “Adicionar produto”, “Preço não informado”, “Revisar valores” and “Finalizar compra”. Never call a spending difference “economia” if quantities or fulfillment differ. Avoid exclamation-heavy copy and marketing claims inside core flows.
