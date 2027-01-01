# LockMarks! · Phase 1.1 · phase-1.1-graph
G07 · Deliver reproducible 1.1 developer archive and verification evidence. Version 1.1.0 build df52ae4. Node 18 of 18 PASS, simulated UI, stress and release checks PASS. Median performance targets met. Installed Chrome BLOCKED by policy.

[Download 1.1](LockMarks-dev-1.1.zip) · [Verification records](docs/TESTING.md) · [Checkpoint log](docs/DEVELOPMENT.md) · [Architecture and recovery](docs/ARCHITECTURE.md)

|Acceptance|Path|Implementation|Verification|
|---|---|---|---|
|Website default, hub forces and cursor zoom|graph.ts, layout.ts|implemented|PASS packaged pointer and stress|
|Responsive overlay and alphabetical drawer|ui.ts, style.css|implemented|PASS 390×844 and desktop|
|Live map and independent submitted search|ui.ts, graph.ts|implemented|PASS draft, IME, restore, no matches|
|Lock during gesture, search and animation|ui.ts, graph.ts|implemented|PASS simulated, BLOCKED installed|
|100 mode changes and 100 drawer cycles|tests/perf.py|implemented|PASS idle, median 56.81 FPS|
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
