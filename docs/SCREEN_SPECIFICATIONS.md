# MVP screen specifications

All layouts are proposed design specifications; high-fidelity prototypes and device validation remain pending release gates. Both light and dark themes are in MVP scope. Screen names in this document are English; quoted UI labels are pt-BR.

| ID / screen | Layout and hierarchy | Actions / states |
| --- | --- | --- |
| S01 Home | Wordmark, current month, finalized spending and purchase count, list rows with progress and relevant amount | “Nova lista”, open list, illustrated empty state. Drafts show known planned totals, partial estimates or “Sem estimativa”. In-progress lists show checked spending only. |
| S02 New list | Back, name, optional notes, reuse previous list | Create draft; validation; cancel with unsaved-input handling |
| S03 Active list | Sticky cart amount and progress; estimates and filters above pending-first rows; fixed add/finalize controls | Check, uncheck, edit, add and finalize. “Opções da lista” reveals edit, duplicate and confirmed delete. Android Back closes open options. Unknown amounts use a dash and partial labels. |
| S04 Add product sheet | Search, matches, last confirmed price, register-new CTA | Select existing, duplicate warning, quantity/estimated price; empty catalog/results |
| S05 Product registration | Name, purchase unit, optional brand/category/package pair | Save product and list item atomically when invoked from list; validation; cancel |
| S06 Item editor | Product identity, clearly labeled planned or actual fields, unit price, subtotal | Save/cancel; explicit check for pending item; preserve planning when editing actuals |
| S07 Catalog | Header, add, search, “Ativos” / “Arquivados”, compact rows with variant details | Open details; no price history, empty and no-match states |
| S08 Product details | Identity, packaging, last confirmed price and date if known | Edit, confirm a separate variant, archive or reactivate |
| S09 Finalization | Shared cart summary, planned difference, checked/pending count, virtualized copied-price review, effective date in DD/MM/AAAA | Open copied items to correct values; confirm copied prices; confirm finalization. Unknown estimates use “Sem estimativa”; empty purchases remain blocked. |
| S10 History | Month picker, total for effective date period, finalized purchase rows | Open details, duplicate; empty period |
| S11 History details | Shared read-only financial summary, localized effective date, virtualized Comprados/Pendentes sections with planned vs actual fields | Duplicate as draft; no edits to original |
| S12 Settings | Backup, privacy/about, theme preference if shipped | Export/import; no account controls |
| S13 Backup restore | File picker, validation results, record summary, replacement warning | Cancel/confirm; safety backup and atomic restore; invalid file leaves data untouched |
| S14 Tutorial (RF19) | Full-screen, scrollable introduction with three numbered steps, offline reassurance and one primary action | “Pular” or Android Back dismisses; “Criar primeira lista” opens S02. Replay from S12 returns to Settings. |

## Navigation

Four primary tabs: Início, Produtos, Histórico, Ajustes. Stack detail screens and bottom sheets preserve list context. Android Back dismisses the keyboard or active overlay first, then returns to the previous screen or tab. If no destination remains, show a cancelable confirmation before exiting. No analytics tab in MVP. On successful finalization, open read-only history detail; Back from there returns to History, not an editable review. Duplicating navigates to the new draft; Back returns to its source purchase detail.

## Active list priorities

The main amount is “No carrinho”; it is an estimate of spending until purchase confirmation. The summary exposes “Planejado”, “Restante estimado” and “Projeção final”. Unknown estimated prices make relevant totals partial; show missing-price count. On smaller screens collapse secondary values into an accessible expandable area, keeping cart amount visible. Keep add and finalize reachable without covering the list or system insets. Use explicit edit affordance, not swipe-only gestures.

## Prototype validation matrix

Test new user with empty catalog; a typical 30+ item list; long names; missing prices; weight-based purchase; quantity different from plan; interrupted edits; pending items on finalization; offline restart; large font settings; one-handed use; both light and dark themes. Verify navigation and copy against BUSINESS_RULES.md and USER_FLOWS.md.
