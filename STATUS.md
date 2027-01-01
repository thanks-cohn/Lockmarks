# LockMarks! · Phase 1 · work
M05 · Policy implemented. Latest build via npm run build is an incomplete scaffold. Next connect both layers and transfers. No owner input needed for development. Installed checks BLOCKED by Chromium policy.

|Acceptance|Path|Implementation|Verification|
|---|---|---|---|
|Package root manifest|build.mjs|implemented|PASS unzip|
|Toolbar and context save by native ID|native.ts, worker.ts, ui.ts|in progress|PASS native unit, BLOCKED installed|
|Page gate and inactivity|password.ts, ui.ts|implemented|PASS verifier, BLOCKED installed|
|Private encryption and password rotation|crypto.ts|in progress|PASS crypto|
|Stable ten, tags and overflow|model.ts|implemented|PASS model|
|Transfers and recovery|planned|planned|NOT RUN|
|Graph, search and accessible list|planned|planned|NOT RUN|
|Manager, import and tier selector|planned|planned|NOT RUN|
|Backup and manual restore|planned|planned|NOT RUN|

Deferred outside Phase 1: cloud, licensing, Edge and large stress runs.
