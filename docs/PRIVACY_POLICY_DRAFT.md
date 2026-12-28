# Cestio privacy policy draft

**Status:** draft for legal and product review. Do not publish this document without adding the responsible entity, support contact and effective date.

## What Cestio stores

Cestio stores shopping information entered by the user, including product names, brands, categories, quantities, prices, shopping lists, checked items and purchase history. This information is stored locally on the Android device in an SQLite database.

Cestio does not require an account and does not send shopping data to a Cestio server. The MVP does not include synchronization, advertising, analytics, location tracking, contacts access or receipt scanning.

## Backups and sharing

The user may explicitly export a JSON backup through Android sharing or restore a file selected with the Android document picker. A backup can contain shopping history and consumption habits and is not encrypted by Cestio. The user chooses whether and where to share or store it. Cestio does not upload backups automatically.

Before a replacement restore, Cestio creates one local safety copy. Android automatic backup for the Cestio database is disabled in the application configuration. Uninstalling the app can remove local data; users who need recovery should keep an export in a trusted location.

## Retention and deletion

Data remains on the device until the user edits or deletes it, restores another backup, clears application data or uninstalls Cestio. Files exported outside the app are controlled by the user and must be deleted from their chosen storage or sharing destination separately.

## Security

Cestio uses local SQLite persistence and validates backup structure, size, IDs, references, quantities, prices and completed-purchase invariants before restoration. No local database or exported backup should be treated as encrypted storage. Users should protect the device and share backups only with trusted destinations.

## Children

Cestio is a general shopping utility and is not directed to children.

## Contact and changes

Replace this section before publication:

- Responsible entity: `[legal name]`
- Support contact: `[support email]`
- Effective date: `[YYYY-MM-DD]`

Changes to this policy should be reflected in the app listing and any published policy URL.
