# User flows

## Navigation

Four tabs: Home, Products, History, Settings. Detail screens use stack navigation; quick addition and editing use bottom sheets. The MVP includes a simple finalized monthly total, not analytics or comparisons. Screen names here are English documentation labels; the app remains localized to pt-BR in both light and dark themes. Android system Back and the header arrow return from a detail to its logical parent. From a tab root, system Back returns to the previously visited tab; when no previous destination exists, ask for confirmation before exiting. Dismiss the keyboard or an active dialog first.

| Screen | Content and actions | Destination |
| --- | --- | --- |
| Home | Finalized monthly spending, active lists, new list | List or creation |
| New list | Name, optional notes, reuse previous list | Active list |
| Active list | Cart total, planned, remaining, projection, progress, filters | Add, edit, finalize |
| Add product | Catalog search, latest price, quick registration | Active list |
| Edit item | Clearly separated planned or actual values | Active list |
| Products | Search, categories, registration, editing, archiving | Product details |
| Finalization | Review, pending items, unreviewed prices, effective date | History |
| History | Month selector, total, purchases, duplication | Read-only details |
| Settings | Preferences, backup, privacy, about, “Como usar o Cestio” | Import/export or tutorial replay |

### First launch (RF19)

After SQLite initialization, show S14 over Home for an empty installation. “Pular” and Android Back save dismissal and reveal Home. “Criar primeira lista” saves dismissal and opens the existing form; cancel returns to Home. If the write fails, keep the tutorial open and allow retry. Closing the app before choosing leaves the tutorial pending. Replay from Ajustes returns there without changing the preference.

### Product maintenance and reuse (RF03–05, RF13–14)

In Produtos, search Ativos or Arquivados by name or brand. Open a product to review its purchase unit, package and latest confirmed price. Name corrections and category changes affect the catalog only. Confirming a change of brand, purchase unit or packaging creates a separate active variant with independent price history. The original stays available. Both catalog and quick registration accept optional package contents.

When duplicating an active list or purchase, resolve archived products one at a time. Reactivate the original or select an unused active replacement in the same purchase unit. Review the choices before creating the draft; cancellation or Android Back discards them. After confirmation, reactivations and draft creation commit together. Check estimates when replacing a package: the new product's latest confirmed price takes precedence, with the source estimate as fallback (RN07).

## Main flow

Home → New list → Active list → Search product → Select existing or register new → Enter quantity and optional estimated price → Save → Repeat → Check items → Edit values when needed → Finalize → Review → Confirm → History.

## Quick checking

Tapping the checkbox fills actual quantity and price from planned values unless actual values have already been preserved. Update totals immediately after successful persistence. If price is missing, open editing and check only after confirmation. Tapping an item opens editing; do not silently check it. Unchecking removes it from spending and allows undo. Pending items appear first, with stable ordering within groups. Keep the financial header accessible while scrolling.

## Interface states

Empty list: add product CTA. No search results: registration CTA. Missing price: indicate unknown. Write failure: retain previous state and offer retry. Finalization with pending items: confirm. Copied prices: individual or bulk review. Empty history: explain how to create the first purchase. Invalid backup: report error without modifying data.

## Backup

Export a versioned JSON file of at most 25 MiB through user-initiated system sharing. Import through the file picker, validate format, size, limits and relationships before showing a summary and requesting confirmation of full data replacement. Create a safety backup before restoring and apply atomically. Do not merge or encrypt backups in the MVP. Disable automatic Android cloud backup of the SQLite data; explain that recovery after uninstall or device loss depends on a user-managed export.

## Design references

Use SCREEN_SPECIFICATIONS.md, COMPONENTS.md, UX_GUIDELINES.md and DESIGN_SYSTEM.md for layout and interaction guidance. On successful finalization, show the read-only history detail. When editing an item, distinguish planned and actual fields and preserve the explicit check action for pending items.
