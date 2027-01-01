# LockMarks! · Phase 1 · work
M14 · [Developer ZIP](LockMarks-dev.zip) built from a3b3ac5 and reproduced byte for byte. The implementation is ready for disposable-profile evaluation. The clean build, 15 Node tests and simulated Chromium suite passed. Administrator policy blocked installed extension testing. The next step is the [owner smoke check](README.md) on a computer where unpacked extensions are permitted.

[Verification records](docs/TESTING.md) · [Checkpoint log](docs/DEVELOPMENT.md) · [Architecture and recovery](docs/ARCHITECTURE.md)

|Acceptance|Path|Implementation|Verification|
|---|---|---|---|
|Package root manifest|build.mjs|implemented|PASS unzip|
|Toolbar and context save by native ID|native.ts, worker.ts, ui.ts|implemented|PASS native unit, BLOCKED installed|
|Page gate and inactivity|password.ts, ui.ts|implemented|PASS verifier and popup isolation, BLOCKED installed|
|Private encryption and password rotation|crypto.ts|implemented|PASS crypto|
|Stable ten, tags and overflow|model.ts|implemented|PASS 500 encrypted, cross-tab downgrade|
|Transfers and recovery|service.ts|implemented|PASS simulated round trip, tag retry, stale source, BLOCKED installed|
|Graph, search and accessible list|graph.ts, ui.ts|implemented|PASS simulated views, BLOCKED installed|
|Manager, import and tier selector|ui.ts, import.ts|implemented|PASS import and tier service, BLOCKED installed|
|Backup and manual restore|service.ts, ui.ts|implemented|PASS downloaded file in fresh context, BLOCKED installed|

Deferred outside Phase 1: cloud, licensing, Edge and large stress runs.

Known limits include Chrome’s concurrent-edit race at removal, partial native writes, the 32 MiB envelope limit, possible label crowding in dense maps and no vendor recovery. Owner manual checks are NOT RUN. Do not use real sensitive bookmarks until installed behavior and backup recovery have been verified.
