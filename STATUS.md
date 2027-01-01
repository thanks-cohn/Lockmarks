# LockMarks! · Phase 1 · work
M08 · Add encrypted backup, restore, credential rotation and simulated browser smoke test. Next build three map layouts and accessible manager. Build with npm run build. Installed checks BLOCKED by managed browser policy. No owner input needed during development.

|Acceptance|Path|Implementation|Verification|
|---|---|---|---|
|Package root manifest|build.mjs|implemented|PASS unzip|
|Toolbar and context save by native ID|native.ts, worker.ts, ui.ts|implemented|PASS native unit, BLOCKED installed|
|Page gate and inactivity|password.ts, ui.ts|implemented|PASS verifier, BLOCKED installed|
|Private encryption and password rotation|crypto.ts|implemented|PASS crypto|
|Stable ten, tags and overflow|model.ts|implemented|PASS model|
|Transfers and recovery|service.ts|implemented|PASS simulated round trip, BLOCKED installed|
|Graph, search and accessible list|planned|planned|NOT RUN|
|Manager, import and tier selector|planned|planned|NOT RUN|
|Backup and manual restore|service.ts, ui.ts|implemented|PASS simulated, BLOCKED installed|

Deferred outside Phase 1: cloud, licensing, Edge and large stress runs.
