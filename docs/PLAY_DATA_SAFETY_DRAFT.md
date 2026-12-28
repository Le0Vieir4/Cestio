# Google Play Data Safety draft

**Status:** working worksheet; complete and review it in Play Console before any submission. It is based on the current MVP build and must be rechecked against the final production manifest.

## Collection and sharing

| Question | Draft answer | Basis |
| --- | --- | --- |
| Does Cestio collect user data? | No | No Cestio server, account, analytics, advertising or synchronization exists in the MVP. |
| Does Cestio share user data with third parties? | No automatic sharing | The user may explicitly send an unencrypted JSON backup through Android sharing. The chosen destination receives the file under the user's action; Cestio does not select or upload a destination. |
| Is data processed ephemerally? | Local processing only | Shopping data is stored in local SQLite while the app is installed. |
| Can users request deletion? | Local deletion controls | Users can edit/delete records, replace data with a backup, clear app data or uninstall. No server-side deletion request applies. |

## Data types handled locally

The app can store the following user-provided shopping information on the device:

- Product names, brands and categories.
- Shopping-list names and notes.
- Planned and purchased quantities.
- Planned and actual prices.
- Checked items and purchase dates.
- Purchase history and derived totals.

This information is not transmitted to Cestio infrastructure. User-exported backups can contain the same information and are not encrypted by Cestio.

## Security notes

- The MVP has no network API or account session.
- The SQLite database is local application storage.
- Android automatic backup is disabled for the application.
- User-managed JSON backups are validated before restore but are not encrypted.
- No claim of end-to-end encryption should be made.

## Required review before submission

1. Confirm the final manifest contains no new permissions or SDK integrations.
2. Confirm whether the selected Play sharing destination changes any declaration required by current Play Console wording.
3. Add the responsible legal entity, privacy-policy URL and support contact.
4. Recheck the answers against the production AAB, not only the preview APK.
