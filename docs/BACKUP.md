# RF15 — manual shopping backup v1

The file is UTF-8 JSON, up to 25 MiB (26,214,400 bytes), without encryption. Only share it with trusted destinations. Automatic backup and network transfer by Cestio are disabled. Android may offer external destinations when the user requests sharing.

The top-level keys are `format` (`"cestio"`), `version` (`1`, independent of SQLite user_version), `exportedAt` (UTC ISO timestamp with milliseconds), `products`, `shopping_lists` and `shopping_list_items`. The three arrays contain all shopping rows, including archived products, pending items and finalized snapshots. Empty arrays are valid. No totals, preferences, safety copies or SQL are included.

The [field definitions](../src/features/backup/format.ts) use the snake_case columns of the [shopping schema](../src/db/migrations.ts). Every field must be present, including explicit nulls. Units, integer cents, thousandths, 0/1 flags, unique IDs, references, list limits and completion rules follow the [data model](DATA_MODEL.md). Unknown prices stay null. Validation checks structure and consistency; it does not authenticate the origin of the file.

Earlier builds could leave a list in draft after checking through the editor. Export normalizes such drafts with recorded purchase timestamps to in-progress using the earliest recorded item time. The original database and completed purchases remain unchanged.

## Recovery

1. Pick a file or the previous private safety copy in Ajustes. Validate before showing the date and record counts.
2. Review the warning and explicitly confirm full replacement. Cancellation leaves shopping data untouched.
3. Validate again, save and read back a private safety file, then replace shopping tables in one transaction. See [Architecture](ARCHITECTURE.md). Insufficient space, oversized current data or a failed safety export blocks replacement.
4. Reset navigation to avoid stale detail screens. The most recent pre-restore snapshot remains available on this installation. It cannot recover a lost device or survive uninstall. Temporary sharing files are stored in the app cache.
