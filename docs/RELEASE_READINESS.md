# Release readiness — Phase 5

Status: internal preparation only. Cestio is not published, submitted, or distributed through a testing track.

## Evidence completed

| Area | Status | Evidence |
| --- | --- | --- |
| Core shopping flow | Passed | Physical Android walkthroughs and automated SQLite coverage |
| Offline cold start | Passed | Preview build `3473d34a`, no Metro, airplane/offline relaunch |
| SQLite persistence | Passed | 26/26 database tests and physical-device relaunch |
| Backup export/share | Passed | Native Android share sheet opened with timestamped JSON |
| External restore | Passed manually | User-confirmed external export/import flow |
| Safety-copy recovery | Passed | Restore completed and previous copy reopened from Settings |
| Unexpected termination | Smoke passed | Force-stop after list save recovered the list after cold relaunch |
| Accessibility semantics | Incremental pass | Roles, labels, states, error announcements and modal isolation implemented |
| Full TalkBack traversal | Open | Home, catalog, checkout, text entry and backup need a spoken traversal |
| Release-like acceptance matrix | In progress | Remaining focused accessibility and clean-install checks |

## Current Android release configuration

- Package: `com.le0_vi4ira.cestio`
- Version: `1.0.0`
- Preview artifact: EAS build `3473d34a-fa2f-4c35-8a7c-ae30c59db797`
- Preview format: internal APK
- Production format: Android App Bundle (`app-bundle`)
- Target API observed on preview: 36
- Launcher: approved adaptive, monochrome and splash assets
- Automatic Android backup: disabled in `app.json`; user-managed JSON export is the recovery path
- Data model: local SQLite; no account, server, synchronization, advertising or analytics service in MVP

Google Play's current requirement for new apps and updates is Android 16 / API 36 or higher from August 31, 2026. Cestio's observed preview target satisfies that floor. Recheck the Play Console policy and generated production manifest immediately before any authorized submission.

## Release blockers

1. Complete human-assisted TalkBack speech and focus-order traversal.
2. Validate keyboard, Android Back and safe-area behavior on form-heavy flows.
3. Run a clean-install and v1-to-v2 migration acceptance pass.
4. Produce fictional-data screenshots in both themes and at representative text scale.
5. Review and approve the privacy policy and Play Data Safety declaration.
6. Build and test a production-like AAB only after explicit authorization.

No store upload, testing-track distribution, publication or external service setup is authorized by this document.
