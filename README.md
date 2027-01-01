# LockMarks! · Tinker & Co.
Start with [status](STATUS.md), [checkpoint history](docs/DEVELOPMENT.md), [architecture](docs/ARCHITECTURE.md) and [tests](docs/TESTING.md).

Use Node 24, npm and zip. Run `npm ci`, `npm run check`, `npm test` and `npm run build`. Extract LockMarks-dev.zip. In a disposable Chrome profile open chrome://extensions, enable Developer mode where permitted and load the extracted folder containing manifest.json. If unavailable use an authorized unmanaged test computer. Use synthetic bookmarks only. Back up private data before removal. Resume from work using git log and the status checklist.

Core smoke check. From an HTTPS page save to Chrome and verify in the bookmark manager. Open Graph and create Password 1. Unlock Private with a different Password 2. Select a synthetic Chrome leaf, move it, check native removal, lock and restart. Verify the page gate and reopen both layers. Move the private leaf back and check the selected folder.

Back up vault downloads an encrypted .lockmarks snapshot while private access is open, including from the popup if Password 1 is lost. Verify a restore in a disposable profile before uninstalling. Settings can change either password or replace the entire vault. Restoring over existing data retains the current private password. Lost private passwords cannot be recovered.

In the developer build open Settings → Developer only · Test tier. Choose Free or LockMarks!+. Reopen private access after switching. Manage offers HTML import into one chosen folder. Run npm run release for a separate release directory without the switch.
