# Conceptual data model

SQLite, three main shopping entities and one local app preference.

## onboarding (RF19, schema v2)

One row (id 1) records dismissal as 0 or 1. During migration, any existing product or shopping list, including archived products or completed purchases, sets dismissal to 1. Empty databases start at 0. Deleting shopping records does not reset the preference. This installation preference is separate from shopping backup data.

## products

| Field | Logical type | Constraint |
| --- | --- | --- |
| id | UUID | PK |
| name | Text | Required, nonempty |
| brand | Text | Optional |
| category | Text | Optional |
| purchaseUnit | Enum | Required: un, kg, L, pct |
| packageSize | Fixed decimal | Optional, positive |
| packageUnit | Enum | Optional: g, kg, ml, L, un |
| createdAt / updatedAt | UTC instant | Required |
| archivedAt | UTC instant | Null when active |

Package size and unit must be present together. Rice 5 kg: purchase unit un, size 5, package unit kg. Loose bananas: purchase unit kg, null packaging. Unit identifiers are retained from the original model.

## shopping_lists

| Field | Logical type | Constraint |
| --- | --- | --- |
| id | UUID | PK |
| name | Text | Required |
| description | Text | Optional |
| status | Enum | draft, in_progress, completed |
| purchaseDate | Local calendar date | Required at finalization |
| createdAt / updatedAt | UTC instant | Required |
| startedAt / completedAt | UTC instant | According to status |

## shopping_list_items

| Field | Logical type | Constraint |
| --- | --- | --- |
| id | UUID | PK |
| productId | UUID | FK products |
| shoppingListId | UUID | FK shopping_lists |
| plannedQuantity | Fixed decimal | Positive |
| purchasedQuantity | Fixed decimal | Null or positive |
| estimatedUnitPrice | Integer cents | Null or nonnegative |
| actualUnitPrice | Integer cents | Null or nonnegative |
| isPurchased | Boolean | Default false |
| isActualPriceConfirmed | Boolean | Default false |
| purchasedAt | UTC instant | Required when checked |
| productSnapshot | Immutable snapshot columns | Name, brand, category, purchase unit and packaging captured when added |
| createdAt / updatedAt | UTC instant | Required |

## Relationships and integrity

ShoppingList 1:N ShoppingListItem; Product 1:N ShoppingListItem. Enable foreign keys and enforce uniqueness of list + product. On a duplicate add, offer to increase planned quantity. Deleting an active list removes its items atomically; referenced products cannot be deleted. Index list, product, status and purchase date; validate against actual queries. Resolve archived products explicitly before duplicating a list.

Store quantities and package sizes as integers scaled by 1,000, avoiding floating point. Discrete purchase units (`un`, `pct`) require whole quantities; weight and volume (`kg`, `L`) allow up to three decimal places. Limit each quantity to 9,999 whole units or 9,999.999 kg/L, unit prices to 9,999,999 cents and lists to 1,000 items. Unknown price is null, not zero. Prices are cents per purchase unit. Store the immutable product snapshot as explicit item columns (name, nullable brand/category, purchase unit, nullable package size scaled by 1,000 and package unit) rather than depending on a mutable product join. Preserve existing snapshots on catalog edits. Totals are derived, not redundantly persisted.

## History and future analytics

Query checked and confirmed items from finalized lists by effective purchase date. Weighted monthly average price = sum of amounts paid / sum of equivalent quantities. Compare the same product and unit; normalize packaging only when equivalent. Percentage change = (current price / previous price − 1) × 100; a zero or missing baseline produces no percentage. Compare fixed baskets separately from total spending. Do not create a PriceHistory table in the MVP.
