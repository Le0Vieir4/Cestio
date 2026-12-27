# Cestio — Design context for agents

## Approved direction

Organic Minimalism. Calm, practical, trustworthy, modern shopping management with personal-finance clarity. Forest green, warm off-white, restrained lime accents, rounded geometric details and strong monetary hierarchy. The approved product logo is the C monogram with a separate basket and continuous rounded handle. SVG masters and PNG exports are in assets/brand; native asset acceptance remains pending.

## Sources of truth

Read docs/BRAND_GUIDELINES.md, DESIGN_SYSTEM.md, COMPONENTS.md, SCREEN_SPECIFICATIONS.md, UX_GUIDELINES.md and USER_FLOWS.md before proposing UI. Business behavior comes from BUSINESS_RULES.md and PRD.md. Use Impeccable design guidance if available, but do not override the product's documented constraints. Do not install skills/dependencies or implement without permission.

## Design review rubric

- Does the screen have one obvious purpose and action hierarchy?
- Is the cart total prominent and semantically accurate, including unknown estimates?
- Are controls reachable, labeled and accessible, including at large text sizes?
- Are pending and checked states distinct without color alone?
- Are spacing, typography and colors consistent with the token system?
- Are error, empty, offline, read-only and keyboard states addressed?
- Is the layout restrained rather than a generic grid of nested cards?
- Are all UI strings in pt-BR and project documentation in English?

Avoid gratuitous gradients, decorative icons, fake metrics, glassmorphism, card overload, unnecessary onboarding, account prompts and features outside the MVP. Prefer flat lists, meaningful whitespace, consistent icons and a clear monetary hierarchy. Show tradeoffs explicitly; do not claim design validation without testing.

## Deliverables before release

High-fidelity prototypes for all core screens, production-ready logo assets, accessibility and one-handed usability review, and token/component validation. The user explicitly authorized incremental implementation before these deliverables were completed; they remain required for release. Both light and dark themes must be validated on Android.

## Native implementation constraints

Follow docs/TECH_STACK.md. Use native React Native components and approved semantic tokens. Impeccable is design guidance only; do not generate DOM, CSS-only or web UI kit implementations for Android. Verify native touch, back, keyboard and accessibility behavior.
