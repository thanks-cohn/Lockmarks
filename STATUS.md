# LockMarks! · Phase 1 · work
M13 · Verify downloaded restore across contexts and guard native writes. Next run clean archive checks and publish the handoff records. Build with npm run build. Installed checks BLOCKED by managed browser policy. No owner input needed during development.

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
