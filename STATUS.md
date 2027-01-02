# LockMarks! · Phase 1.3 · phase-1.3-floating-preview-position
D07 · WIP qualify search at scale and changed review membership. PASS python tests/management.py review, python tests/graph_ui.py advanced, python tests/ui.py exit 0. Advanced 500/1000 live search 59.7/81.7 ms and submitted drawer 74.7/50.2 ms (single observations under concurrent load). 500 private unlock 1.298 s, cross-tab downgrade and zero retained retired references passed. Installed BLOCKED.

[A1–A4 and R1–R7](docs/PHASE-1.3-AUDIT.md) · [Evidence](docs/TESTING.md) · [Log](docs/DEVELOPMENT.md)

Resume with `git status -sb && git fetch origin phase-1.3-floating-preview-position && git rev-parse HEAD FETCH_HEAD`. Stop on divergence. Read AGENTS.md, CODEX-REQUEST.md and the audit. Run `npm ci && npm run check && npm run lint && npm test && npm run build` then the packaged tests. Baseline 4a346ba. Only 1.3 builds may write here.

|Gate and owner|Status and next action|
|---|---|
|A1 build.mjs, package_check.py|PASS version isolation. Clean package qualification NOT RUN|
|R1–4 search and action scope|PASS parser, simulated searches, review invalidation and dense checks|
|A3–4 graph.ts, labels.ts, style.css|PASS packaged geometry.py via edges and dense|
|Dashboard placement.ts, preview.ts, localStorage|PASS simulated placement and schema, both tiers, Auto default|
|Lock cleanup, ui.ts and service.ts|PASS simulated privacy, cross-tab downgrade PASS|
|Regression and performance|NOT RUN|
|Installed Chromium|BLOCKED managed installation policy. Manual owner checks NOT RUN|
|A2 external launcher|Removed by owner. No implementation|
|R5 next phase|All eleven capabilities reserved for explicit future kickoff|

# LockMarks! · Phase 1.2 · phase-1.2-graph-management
P17 · Complete Phase 1.2 developer handoff. See docs/TESTING.md for qualification.
[Verified developer ZIP](LockMarks-dev-1.2.zip) · 27 Node tests PASS · simulated UI PASS · timing medians PASS, one pointer sample FAIL · installed BLOCKED · owner checks NOT RUN.

[Historical 1.1](LockMarks-dev-1.1.zip) · [Verification records](docs/TESTING.md) · [Checkpoint log](docs/DEVELOPMENT.md) · [Architecture and recovery](docs/ARCHITECTURE.md)

|Baseline and current feature inventory|Path|Implementation|Verification|
|---|---|---|---|
|Graph controls|menu.ts, graph.ts, ui.ts, layout.ts, D3 and DOM|implemented|PASS simulated management.py menus|
|Batch transfers and tags|service.ts, model.ts, native.ts, store.ts, Web Locks|implemented|PASS tests/service.test.mjs and simulated management.py menus|
|Image controls and card|src/images.ts, preview.ts, ui.ts, cache.ts, publisher.ts, Web Locks and optional permissions|implemented|PASS simulated management.py images|
|Publisher download safety|publisher.ts, parse5 and Web APIs|implemented|PASS tests/publisher.test.mjs mocks. Installed BLOCKED|
|Encrypted cache and shared accounting|cache.ts, service.ts, IndexedDB and Web Crypto|storage implemented|PASS tests/cache.test.mjs, service.test.mjs, simulated quota and lifecycle|
|Hint, pinning, parent labels and drawer|src/preview.ts, graph.ts, ui.ts, style.css, browser DOM|implemented|PASS tests/management.py simulated|
|Website default, hub forces and cursor zoom|graph.ts, layout.ts|implemented|PASS packaged pointer and stress|
|Responsive overlay and alphabetical drawer|ui.ts, style.css|implemented|PASS 390×844 and desktop|
|Live map and independent submitted search|ui.ts, graph.ts|implemented|PASS draft, IME, restore, no matches|
|Lock during gesture, search and animation|ui.ts, graph.ts|implemented|PASS simulated, BLOCKED installed|
|100 mode changes and 100 drawer cycles|tests/perf.py|implemented|PASS idle, median 57.6 FPS. One pointer sample over target|
|Package root manifest|build.mjs|implemented|PASS unzip|
|Toolbar and context save by native ID|native.ts, worker.ts, ui.ts|implemented|PASS native unit, BLOCKED installed|
|Page gate and inactivity|password.ts, ui.ts|implemented|PASS verifier and popup isolation, BLOCKED installed|
|Private encryption and password rotation|crypto.ts|implemented|PASS crypto|
|Stable ten, tags and overflow|model.ts|implemented|PASS 500 encrypted, cross-tab downgrade|
|Transfers and recovery|service.ts|implemented|PASS simulated round trip, tag retry, stale source, BLOCKED installed|
|Graph, search and accessible list|graph.ts, ui.ts|implemented|PASS simulated views, BLOCKED installed|
|Manager, import and tier selector|ui.ts, import.ts|implemented|PASS import and tier service, BLOCKED installed|
|Backup and manual restore|service.ts, ui.ts|implemented|PASS downloaded file in fresh context, BLOCKED installed|

Cloud, live licensing, Edge and workloads beyond the documented fixtures remain outside this phase.

Known limits include Chrome’s concurrent-edit race at removal, partial native writes, the 32 MiB envelope limit, possible label crowding in dense maps and no vendor recovery. Owner manual checks are NOT RUN. Do not use real sensitive bookmarks until installed behavior and backup recovery have been verified.
