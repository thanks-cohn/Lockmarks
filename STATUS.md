# Phase 1.4 · PARTIAL — HOLD
E32 · [Free Map comparisons](docs/graph/E31-results.md) · E31 remains the latest packaged source. Run python tests/compare.py to repeat all 50 trials. Hold on latency, installed Chrome and owner image evidence.
E31 · Dense drag and private auto-lock passed. [Owner and Store archives](whats-missing.md). Hold pending comparative evidence and installed gates. Run python tests/graph_ui.py dense-drag.
E30 · [Current qualification](QUALIFICATION.md) · [Owner test and hashes](whats-missing.md). Production hold. Run npm ci, npm run check, npm run lint, npm test, npm run build and npm run release. Resume with python tests/coverage.py auto and the private variant. Older handoffs follow.
E26 handoff · See [what remains](whats-missing.md). E25 packages are reproducible and remain on production hold.
E25 · Review only origins relevant to generated-card retries. Existing genuine pictures remain cached after refresh failures. Production hold remains.
E24 · Responsive editorial candidates and bounded structured graph discovery. Both candidate archives pass package checks. Real-library comparison pending.
E23 · Persist explicit host review, expose skip reasons and recover bounded editorial imagery ahead of generated artwork. Owner comparison pending.
E22 · Both preview fixtures passed simulated offline reload. Packaged 1.3 → 1.4 → 1.3 rehearsal preserved new edits. Installed acceptance and graph performance remain open.
E21 · Ordinary synthetic coverage passed before and after offline reload. Short ambient-motion CPU diagnostic exceeded budget. See the qualification matrix for current limits.
E20 · Packaged browser diagnostics passed graph layout and dense search checks. Performance outliers and full visual coverage qualification remain open.
E19 · Verify package integrity and developer-tier isolation and retain both reproducible candidate archives.
E18 · Reproduced both E17 packages independently and recovered 55 passing Node tests. See [qualification](QUALIFICATION.md) for remaining gates.

E17 · Add bounded ambient motion with reduced-motion override. PASS check, lint, dev and Store package checks, two motion tests and python tests/graph_ui.py motion. Simulated freeze, reduced motion, 100 visibility events, settings reload, Off and lock. This was not 100 vault unlock cycles.

Resume with `git status -sb && git fetch origin phase-1.4-stabilization-ambient-motion && git rev-list --left-right --count HEAD...FETCH_HEAD`. Expect 0 0. Read AGENTS.md and [current audit](docs/PHASE-1.4-AUDIT.md). Preview coverage, graph expansion, local qualification and submission gates pending. Earlier reports below are historical only.

# LockMarks! · Phase 1.3 · phase-1.3-floating-preview-position
D10 · PARTIAL Phase 1.3 developer handoff. PASS python tests/graph_ui.py perf exit 0, 100 cycles, idle, local links, archived hashes and package extraction. Unresolved 449.9 ms frame. Installed Chrome BLOCKED. Manual owner verification NOT RUN.

[A1–A4 and R1–R7](docs/PHASE-1.3-AUDIT.md) · [Evidence](docs/TESTING.md) · [Log](docs/DEVELOPMENT.md)

Resume with `git status -sb && git fetch origin phase-1.3-floating-preview-position && git rev-parse HEAD FETCH_HEAD`. Stop on divergence. Read AGENTS.md, CODEX-REQUEST.md and the audit. Run `npm ci && npm run check && npm run lint && npm test && npm run build` then the packaged tests. Baseline 4a346ba. Only 1.3 builds may write here.

|Gate and owner|Status and next action|
|---|---|
|A1 build.mjs, package_check.py|PASS version isolation. Clean builds PASS. See final branch verification for remote bytes|
|R1–4 search and action scope|PASS parser, simulated searches, review invalidation and dense checks|
|A3–4 graph.ts, labels.ts, style.css|PASS packaged geometry.py via edges and dense|
|Dashboard placement.ts, preview.ts, localStorage|PASS simulated placement and schema, both tiers, Auto default|
|Lock cleanup, ui.ts and service.ts|PASS simulated privacy, cross-tab downgrade PASS|
|Regression and performance|PASS core, graph and management simulations. Median targets PASS, longest frame 449.9 ms|
|Installed Chromium|BLOCKED managed installation policy. Manual owner checks NOT RUN|
|A2 external launcher|Removed by owner. No implementation|
|R5 next phase|All eleven capabilities reserved for explicit future kickoff|


**Remaining work** · Installed Chrome verification in a permitted disposable profile, including real permissions, worker, native operations, restart and restore. Investigate the long frame on target hardware. No merge or deployment. Do not start the next phase without explicit kickoff.
### 1.3 feature inventory and recovery

[Build and browser evidence](docs/dashboard/qualification.txt) · [Timing samples](docs/dashboard/performance.txt) · [Known risks and decisions](docs/PHASE-1.3-AUDIT.md). Existing 1.2 ownership below still applies except where amended here.

|Feature and owner|Dependencies, defaults and persistence|Access, evidence and recovery|
|---|---|---|
|Search · search.ts, filters.ts, layout.ts, native.ts, model.ts|Local DOM, URL and calendar. All by default. No query persistence. Optional protected ancestor segments on transfer.|Both tiers. Current projection only. PASS search.test.mjs, management.py search and graph_ui.py advanced. Clear All on errors. Refresh for external folder changes. Legacy spaced slashes may be ambiguous.|
|Reviewed actions · menu.ts, ui.ts, service.ts|Shared matcher and Web Locks. No saved selections. Graph scope and submitted drawer scope stay separate.|Both tiers with existing quotas. PASS review, menus and service tests. Reopen a changed review and inspect pending journals.|
|Parent names · labels.ts, graph.ts, style.css|D3, rendered DOM rectangles, ResizeObserver. Local parents defaults off.|Both tiers, authorized hubs. PASS edges and dense. Names may overlap or lack room in extreme windows. Fit, zoom or use drawer.|
|Foreground · graph.ts, menu.ts|D3 layer order and CSS. No saved emphasis.|Both tiers. PASS edges and advanced. Reset with All. Matches inside a collapsed group require expansion to see the leaves.|
|Card placement · placement.ts, preview.ts|Pointer capture, keyboard, localStorage previewPlacement v1, Auto default.|Both tiers, no private payload. PASS placement.test.mjs, placement and cross. Home or Reset position. Full-width drawer can dismiss the card.|
|Access and cleanup · ui.ts, service.ts, images.ts|Independent passwords, volatile sessions and BroadcastChannel. Dashboard starts locked.|Both tiers. PASS privacy, cross, races and UI simulations. Relock and reopen on stale state. Chrome history and previously sent requests may remain.|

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

## E27 · Automatic preview consent
Parent E26 84b695a3df1e9a9f551ab8165abea153f0cb6f41. Owner amendment supersedes HTTPS-only and secondary site review in automatic mode. The 499-row reports (30 then 55 saved, 199 then 206 approvals) predate this path. E26 still required manual approval, excluded HTTP and counted icons among saves. Exact causes for 156 exclusions and 25 HTTP 400 responses cannot be inferred from aggregates.
Settings in src/images.ts opt each layer into an optional HTTP(S) grant. src/cache.ts rotates the rule revision on opt-out without deleting encrypted pictures. Existing rules stay manual. src/publisher.ts checks each host and visible redirect, omits credentials and refuses opaque redirects. No hidden tab capture. Reopen an authorized layer to retry missing pictures. Disable before clearing to prevent future refill.
npm test passed 59. python tests/coverage.py focused-review auto and the private variant passed in extracted Chromium simulation (3 pictures, one metadata miss, one unsafe exclusion, one prompt across re-enable, cached pictures after revocation). Installed Chrome, real recovery rate and redirect compatibility remain open.

## E28 · D6 dense motion, partial
E27 verified at 470d18820bacf64a9bc12eef456e68a682a26bcf. src/graph.ts and src/style.css keep the dense map static from 200 leaves. Up to eight decorative markers drift in subpixel steps every three seconds. This deliberately trades smooth movement of whole groups for bounded work. The viewport, anchors and picking stay in the existing camera model. Off remains default. Run python tests/graph_ui.py dense-motion and idle-cpu. Full idle and active qualification pending.

## E29 · P2–P6, partial
Verified E28 90898c13c48dc68f112399edbcd0f956c390030e. Broadened image discovery and bounded raster support, added conservative tracking-field cleanup on HTTP 400 and session-only failure details. See README for operation. No measured owner improvement yet. Repeat python tests/coverage.py focused-review auto with and without private. Verify installed browser prompts, genuine picture count and offline retention in a permitted profile.
