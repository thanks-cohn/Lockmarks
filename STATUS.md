# LockMarks! · Phase 1 · work
M06 · Add encrypted transfer journal and serialized storage service. Next connect the core UI. Build with npm run build. Installed checks BLOCKED by managed browser policy. No owner input needed during development.

|Acceptance|Path|Implementation|Verification|
|---|---|---|---|
|Package root manifest|build.mjs|implemented|PASS unzip|
|Toolbar and context save by native ID|native.ts, worker.ts, ui.ts|in progress|PASS native unit, BLOCKED installed|
|Page gate and inactivity|password.ts, ui.ts|implemented|PASS verifier, BLOCKED installed|
|Private encryption and password rotation|crypto.ts|in progress|PASS crypto|
|Stable ten, tags and overflow|model.ts|implemented|PASS model|
|Transfers and recovery|service.ts|in progress|PASS simulated round trip, BLOCKED installed|
|Graph, search and accessible list|planned|planned|NOT RUN|
|Manager, import and tier selector|planned|planned|NOT RUN|
|Backup and manual restore|planned|planned|NOT RUN|

Deferred outside Phase 1: cloud, licensing, Edge and large stress runs.
