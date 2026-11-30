# UI component specifications

All components consume semantic design tokens and expose accessible names, roles and states. These are behavioral contracts, not implementation interfaces.

| Component | Contract | States / safeguards |
| --- | --- | --- |
| Button | One clear action; primary filled, secondary outlined/text, destructive explicit | Pressed, focus, busy, disabled; prevent duplicate submits |
| IconButton | Icon action with accessible label | 48 dp target; tooltip/label where needed |
| TextInput | Persistent label, optional hint, inline error | Empty, filled, focus, invalid, disabled |
| SearchInput | Search local catalog, clear query | Results, no results, empty query, error |
| CurrencyInput | BRL per purchase unit; decimal comma; blank differs from zero | Valid, unknown, invalid, read-only |
| QuantityInput | Show purchase unit; whole units or fractional weight/volume | Positive values only; explain precision |
| Checkbox | One-tap check/uncheck independent of row tap | Pending, checked, disabled, busy; announce state |
| ShoppingItem | Name, package, quantity × unit price, subtotal, separate edit action | Pending, purchased, unreviewed price, unknown price, read-only |
| ProductRow | Name, package, category, latest confirmed price if known | Active, archived, no price history |
| ShoppingListCard | Name, status, item count, progress, relevant amount | Draft, in progress, finalized (read-only) |
| FinancialSummary | Cart amount, planned, remaining, projected; partial labels | Active, incomplete estimates, finalized |
| ProgressBar | Checked item count / total item count | Empty list, partial, complete; text equivalent |
| FilterChips | All, pending, checked; optional categories | Selected/unselected; state not color-only |
| BottomSheet | Search, add, edit; explicit save/cancel | Keyboard-safe, scrollable, focus restored on close |
| ConfirmDialog | Explain consequences, cancel and confirm | Finalize pending items, delete, restore backup |
| EmptyState | Explain no data and relevant next action | Lists, history, catalog, search results |
| Snackbar / Toast | Brief confirmation or actionable error | Undo if safe; persistent error if action needed |
| TabBar | Início, Produtos, Histórico, Ajustes | Active/inactive, labeled icons, safe-area spacing |

## Shopping item interaction contract

Checking uses preserved actual values if present, otherwise planned values. Missing price opens the editor; do not check before a valid price is saved. Copied prices are unreviewed. Row/edit action opens the correct editor without silently checking. Unchecking excludes spending and preserves actual fields for possible rechecking. Display pending rows first with stable ordering inside each group. A checked item represents completed recording, not necessarily fulfillment of planned quantity. Errors must restore the previous committed state.

## Review and feedback

Finalization shows pending and unreviewed counts and allows explicit bulk price confirmation. Keep totals tied to committed values; provide visible partial estimate labels. Do not rely solely on toast notifications for unknown prices or invalid input. Use accessible announcements without reading the entire screen on every tap.
