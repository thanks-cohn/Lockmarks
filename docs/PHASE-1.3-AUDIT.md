# Phase 1.3 decision log and handoff

Static review of phase-1.3-floating-preview-position at 40e2f01. These decisions amend the specification. No runtime fixes or passing tests are claimed here. Keep this log current as assumptions change. Link evidence from docs/TESTING.md and docs/DEVELOPMENT.md.

## Observed in source

| ID and evidence | Problem and consequence | Required decision and proof |
| --- | --- | --- |
| A1 · build.mjs, package.json | npm run build writes LockMarks-dev-1.2.zip and emits manifest 1.2.0. A baseline build could replace the archived artifact. | Before running builds or tests record hashes of tracked archives. Use a disposable copy for baseline runs. First build change targets 1.3.0 and LockMarks-dev-1.3.zip. Audit test scripts and fixed package lists. Compare old hashes and Git diff after every run. Preserve historical fixtures. |
| A2 · build.mjs, src/worker.ts, src/ui.ts, src/graph.ts | Only ui and worker bundles, toolbar popup, separate context-menu window and in-extension graph preview exist. No website launcher, content script or scripting permission. Existing optional image access does not constitute launcher consent. | **RESOLVED BY OWNER — removed from scope and roadmap.** No external launcher, injection, permission expansion or feasibility proposal required. Retain dashboard bookmark preview positioning only. This avoids unnecessary permissions and maintenance. |
| A3 · src/graph.ts label() | The allParents branch excludes singletons and bypasses bounds checks. Its default below-center placement clips edge text. | Include every visible authorized hub. Measure and reposition after transforms. Test actual rectangles and screenshots, including fractional zoom and the drawer. When space is physically insufficient, wrap, provide an accessible full name and record any residual clipping as a limitation. |
| A4 · src/graph.ts matching and src/style.css | Existing dim classes already affect graph marks. HTML labels render separately from SVG. Opacity alone cannot ensure foreground order. | Apply a single authorized match set to both surfaces. Paint matches last within layers, keep labels pointer-transparent, test overlapping click targets, and restore stable ordering on clear. Keep private styling distinguishable. |

## Foreseeable collisions and acceptance decisions

| ID | Risk | Decision and rationale |
| --- | --- | --- |
| R1 | Faded nodes remain visible and old selections can exceed the active query. | For filtered bulk operations intersect current authorization, graph matches and intended IDs at review and commit. If membership changed invalidate review and require a fresh confirmation. Drawer filtering stays independent. Test relock and deletes mid-review. |
| R2 | A layer filter can disclose existence through autocomplete, exclusions or error text. | Check authorization before lookup, including negative filters. Return the same generic locked response for empty and populated locked vaults. Purge stale work and UI on lock. Exercise cross-view races with synthetic canaries. |
| R3 | Users may assume before and after are exclusive. Unknown dates or folder ancestry may be mistaken for missing data. | Preserve inclusive From and Through in help and chips. Use local calendar days, test DST and unknown data. Unknown metadata fails both positive and negated predicates for that field. Avoid guessing paths or times. |
| R4 | Malformed input or Enter on a suggestion may trigger an unintended operation. | Consume suggestion Enter once. Keep drawer submitted state separate from edits, disable filtered actions for invalid submissions, and show a compact error. Test paste, quoting, colons, Escape and reset. |
| R5 | A mandatory future feature list can accidentally expand current permissions or sync native Chrome IDs. | Keep all eleven rows mandatory at next kickoff only. Use stable workspace IDs, explicit reconciliation, encrypted private derivatives and opt-in device restore. Never silently publish local data. |
| R6 | Simulated tests, median latency or a successful push can mask a failed gate. | Record raw outliers including the prior 105.9 ms sample. Separate installed and simulated evidence. A verified WIP push establishes preservation only. Report every unresolved failure or blocker and its next step. |
| R7 | A commit cannot reliably contain its own final SHA. | Use a milestone ID in the commit and log. Report the verified SHA externally and reference it in the next log entry. Record tested source SHA separately from the final ZIP commit. Avoid endless documentation commits. |

For each new issue record observed or predicted status, source revision and path, reproduction, impact, alternatives, decision, reason, affected tests, rollback, remaining risk and verified checkpoint. Reopen decisions when evidence changes.

## Owner scope clarification

The external website launcher is explicitly canceled, not deferred or blocked. Earlier A2 launcher requirements are superseded. Dashboard preview positioning remains in Phase 1.3; no external-site functionality or permissions are authorized. Branch name retained for continuity. All other audit decisions and eleven next-phase capabilities remain unchanged.

**D01** · A1/A2/R5. Preserve tracked archives and screenshot fixtures by changing only output paths, versions and checks. Prior baseline reproduced in isolation. Launcher canceled. Next implement search. [Evidence](TESTING.md) · [history](DEVELOPMENT.md)

**D02** · R2–R4. search.ts parses before evaluation so invalid or locked input cannot broaden scope. Preserve real folder segments on new transfers, leave old vaults readable. Next connect the dashboard. [Evidence](TESTING.md) · [history](DEVELOPMENT.md)

**D03** · R1–R4. filters.ts edits visible syntax so pills and typing cannot disagree. UI submits drawer drafts separately. graph.ts supplies matched IDs to menu.ts. Review checks source and query again. First test failed because an open filter panel intercepted Clear. Dismiss it on input. Next address graph order and geometry. [Evidence](TESTING.md) · [history](DEVELOPMENT.md)

**D04** · A3/A4. The prior search reframed and expanded the graph. Keep coordinates and folds, count collapsed matches, reorder within SVG layers and remove faded hit targets. First dense run expected 500 while only 456 intersected after opening the drawer. Fit before matched captures and compare every visible rectangle independently. Next position dashboard previews. [Evidence](TESTING.md) · [history](DEVELOPMENT.md)

**D05** · A2/R5. placement.ts handles only the dashboard card. Use remaining travel fractions so viewport changes do not overwrite custom placement. A dedicated grip separates movement from Open. Inspected desktop, drawer and narrow screenshots. Next test stale sessions. [Evidence](TESTING.md) · [history](DEVELOPMENT.md)

**D06** · R1/R2. Enforce page authorization at Session entry and after awaits. Ignore disconnected forms, review and visit controls. Check the matching population at confirmation. Without these guards retained handlers might reuse a later session. Next run complete regressions. [Evidence](TESTING.md) · [history](DEVELOPMENT.md)

**D07** · R1/R2/R6. Mutated graph query and deleted a native source mid-review in disposable data. Neither attempt wrote a private record. Checked rapid valid, invalid, denied and reset states without moving any coordinates. Remaining packaged replays and performance next. [Evidence](TESTING.md) · [history](DEVELOPMENT.md)

**D08** · R2/R6. Playwright single-page convenience context refused a second dashboard. Changed the harness to an explicit shared disposable context. Held a private image decode through relock and reauthentication. No late image attached. Next qualify clean builds and timing. [Evidence](TESTING.md) · [history](DEVELOPMENT.md)

**D09** · A1/R6. Built two disposable exports of 0311c8bfb4555373da96b091c7ec53fe459a28eb with independent npm ci installs. Compared both ZIPs to the exercised bundle. Recorded synthetic evidence, limitations and recovery. Timing and remote ZIP comparison remain. [Evidence](TESTING.md) · [history](DEVELOPMENT.md)

**D10** · R6/R7. Retained software implemented. Deliver the reproducible dashboard ZIP from 0311c8bfb4555373da96b091c7ec53fe459a28eb with validated contents and no permissions change. Timing medians passed but long frames remain. Next run the manual checklist on permitted Chrome and profile stalls. No launcher or next-phase work. [Evidence](TESTING.md) · [history](DEVELOPMENT.md)
