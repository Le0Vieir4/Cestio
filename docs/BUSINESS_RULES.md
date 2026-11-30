# Business rules

## Lists

| ID | Rule |
| --- | --- |
| RN01 | Allow multiple simultaneous lists. |
| RN02 | Create lists in draft status. |
| RN03 | The first checked item starts the purchase; unchecking all items does not return it to draft. |
| RN04 | Allow editing and new items in active lists. |
| RN05 | Require at least one checked item to finalize. Allow pending items after explicit confirmation and exclude them from spending. Confirm copied prices individually or in bulk before finalization. |
| RN06 | Finalized lists are read-only in the MVP. |
| RN07 | Duplication creates a draft with planned quantities and latest confirmed prices, falling back to previous estimated prices. Do not copy check marks. Resolve archived products by explicit reactivation or replacement before creating the draft; cancellation leaves the source unchanged. |
| RN08 | Persist each confirmed change atomically. |

## Catalog

| ID | Rule |
| --- | --- |
| RN09 | Every item references a catalog product. |
| RN10 | Quick registration creates the product and item in the same transaction. |
| RN11 | Brand, packaging and unit distinguish variants; do not merge automatically. Changing a product's commercial identity creates a new variant rather than reusing its ID. |
| RN12 | Archive referenced products; do not delete history. |
| RN13 | Catalog edits do not change previous snapshots. |
| RN14 | Suggest the latest confirmed price from a finalized purchase by effective purchase date; break ties by completion timestamp and ID. |
| RN15 | Allow one item per catalog product in a list. On a duplicate add, offer to increase its planned quantity instead. |

## Purchases

| ID | Rule |
| --- | --- |
| RN16 | Planned and purchased quantities are independent. |
| RN17 | Estimated and actual prices are independent. |
| RN18 | Checking copies planned values if no previous actual values exist; unknown prices require entry before checking. |
| RN19 | Edit actual values without changing planning; editing a pending item requires an explicit check action. |
| RN20 | Unchecking excludes the item from spending and preserves actual values for possible rechecking. |
| RN21 | Only checked items contribute to spending. |
| RN22 | Actual quantity may be higher or lower than planned; the check mark indicates completed recording, not full fulfillment. |
| RN23 | Quantities must be positive; prices must be nonnegative. |
| RN24 | Checked items require positive actual quantity and a known actual price; zero is valid for free items. |
| RN25 | Snapshot name, brand, category, purchase unit and packaging when an item is added. Subsequent catalog edits do not change the item snapshot. |
| RN26 | Copied prices are unreviewed; confirm individually or in bulk before finalizing. |
| RN27 | Unknown prices are null, never zero. |
| RN28 | Record the effective local purchase date separately from completion. |

## Calculations

Subtotal = quantity × unit price, rounded to the nearest cent per item with half-up rounding. Sum rounded subtotals. Planned total = all known estimated subtotals; spending = actual subtotals of checked items; remaining estimate = estimates for pending items; projected total = spending + remaining estimate. If estimated prices are missing, label affected indicators as partial and report the number of items without prices. A checked item with a lower actual quantity than planned is not included in the remaining estimate. Final difference = spending minus planned total; do not call it savings if quantities differ or items remain pending. The simple monthly total is the sum of finalized purchases by effective purchase month, not an analytics feature.

Example: 3 units of milk at R$ 5.50 planned = R$ 16.50; 4 at R$ 4.99 purchased = R$ 19.96; difference +R$ 3.46.

## Additional proposed cases

Per-item quantities are limited to 9,999 whole `un`/`pct` or 9,999.999 `kg`/`L`; unit prices are limited to R$ 99,999.99; a list has at most 1,000 items. Empty lists cannot be finalized. Deleting an active list requires confirmation. Finalized history has no correction or deletion flow in the MVP; any future policy requires a separate decision. Global discounts and multiple prices for the same item are outside the MVP; actual price represents the entered effective unit price.
