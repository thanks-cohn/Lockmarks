# LockMarks! · Phase 1 · work
M07 · Wire core popup, page and transfer recovery into runnable checkpoint. Next verify bundled UI with simulated APIs and add backup. Build with npm run build. Installed checks BLOCKED by managed browser policy. No owner input needed during development.

|Acceptance|Path|Implementation|Verification|
|---|---|---|---|
|Package root manifest|build.mjs|implemented|PASS unzip|
|Toolbar and context save by native ID|native.ts, worker.ts, ui.ts|implemented|PASS native unit, BLOCKED installed|
|Page gate and inactivity|password.ts, ui.ts|implemented|PASS verifier, BLOCKED installed|
|Private encryption and password rotation|crypto.ts|in progress|PASS crypto|
|Stable ten, tags and overflow|model.ts|implemented|PASS model|
|Transfers and recovery|service.ts|implemented|PASS simulated round trip, BLOCKED installed|
|Graph, search and accessible list|planned|planned|NOT RUN|
|Manager, import and tier selector|planned|planned|NOT RUN|
|Backup and manual restore|planned|planned|NOT RUN|

Deferred outside Phase 1: cloud, licensing, Edge and large stress runs.
