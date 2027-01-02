# Checkpoint log
Reconstructed from Git when documentation requirements arrived at 101363b. Dates use the build machine UTC clock. Earlier subjects predate milestone IDs.

- 2027-01-01 M01 8bdb148 · TypeScript and esbuild scaffold produced expected root manifest ZIP. Chromium policy blocked loading a probe. Next native API.
- 2027-01-01 M02 b2e4059 · native.ts and worker.ts capture context targets via session storage to avoid URL parameters. HTTP filtering and managed inheritance passed. Live API unverified. Next gate.
- 2027-01-01 M03 9e5b821 · store.ts and password.ts use short guarded transactions so delayed authentication cannot overwrite state. Stale and wrong-password checks passed. Next vault.
- 2027-01-01 M04 043cf2c · crypto.ts wraps a random key to support independent password rotation. Tampered revisions rejected as expected. Browser WASM pending. Next slots.
- 2027-01-01 M05 · model.ts retains initialized empty slots to avoid promoting overflow. Eight tests passed including 500 tied records. Fixed tsc rejection of journal IDs by narrowing helper requirements to id. UI integration remains. Next core transfers.

- 2027-01-01 M06 · service.ts stores the journal before source removal. Simulated removal failure retained both records and restart retry succeeded. Chrome atomicity remains a risk. Next connect the core UI.

- 2027-01-01 M07 · ui.ts connects separate sessions and explicit reverse destination matching to avoid ambiguous retries. Developer ZIP built with six expected files. Installed behavior remains blocked. Next verify bundled UI with simulated APIs and add backup.

- 2027-01-01 M08 · service.ts verifies snapshots before replacement. ui.ts offers toolbar recovery independently of page access. Tamper was rejected and simulated bundled WASM worked. Actual download behavior needs an installed check. Next build three map layouts and accessible manager.

- 2027-01-01 M09 · graph.ts uses one satellite per bookmark and independent layer hubs. Three projections and relock ran in the browser harness. M08 archive staging omitted the rebuilt binary, corrected here. Manage controls still pending. Next complete manager and developer tier controls.

- 2027-01-01 M10 · Added manager actions and parse5 to avoid live resource loads. Concurrency test accepted one final slot and rejected stale tier writes. Installed folder reorder still needs manual verification. Next stress 500-record backups and browser privacy transitions.

- 2027-01-01 M11 · tests/fixture.mjs generates unassigned encrypted records in a temporary directory. tests/regression.test.mjs verified assigned backups after edit, deletion, refill and fresh restore. Simulated quota abort preserved the prior snapshot. Browser automation showed ten again after downgrade. True uninstall remains blocked. Next harden interrupted transfers and stale callbacks, then clean-build.

- 2027-01-01 M12 · Consolidated duplicate imports after lint failure. Recheck tier and source tags, revoke delayed renders and surface incomplete reverse transfers. Formatted source. Fixed changing ZIP hashes by normalizing member times and permissions. Two builds matched. Browser suspension still needs native checks. Next verify packaged UI and finish owner documentation.

- 2027-01-01 M13 · Added a local toolbar icon, removed locked quota hints and rechecked session after asynchronous native reads. SVG conversion was unavailable so the bundled PNG was drawn from equivalent primitives. Wrong page password failed, popup stayed separate and a new context restored the download. Native policy remains unchanged. Next run clean archive checks and publish the handoff records.

- 2027-01-01 M14 · Handoff documentation and clean-run evidence. Exported a3b3ac5 without node_modules, installed from the lockfile and compared the rebuilt ZIP byte for byte. Expected and observed 15 passing tests plus the packaged simulated UI. The host blocked unpacked extension loading, so installed Chrome acceptance remains outstanding. See README and docs/TESTING.md for the owner check and limits. Stopped at Phase 1.

## 2027-01-01 · G01 · Reproduce Website strip and separate 1.1 packaging

Baseline e20c4d9 archive 373c3ebddc071ee35fd5f89dd58458241c8e652104ce8581f955a20d10d2a30b. Synthetic tests/collection.py at 1366×768 produced a 0.0583 Website fit. See docs/graph/e20c4d9-*.png. Modulo-three coordinates, shared maximum radius and persistent sidebar caused the strip. Next replace layout and event ownership.

## 2027-01-01 · G02 · Add deterministic hub physics and locale-aware grouping

New layout.ts uses bounded D3 ticks on hubs only and avoids the shared maximum radius. Verified deterministic placement with 500 independent hosts. Next mount the controller and profile actual rendering.

## 2027-01-01 · G03 · Mount keyed D3 map and independent alphabetical drawer

Replaced the grid with viewport-aware forces and drag ownership. Drawer defaults closed. Visual review of first pass showed spokes obscuring hub interiors and too many overview labels. Trimmed spokes and reduced label density. Next migrate browser assertions and measure interaction.

## 2027-01-01 · G04 · Exercise packaged authorization, responsive drawer, pointer gestures and stress fixtures

Migrated assertions to exact projected keys. Corrected test title case and collapsed the remaining E section before the second viewport. Interaction checks now pass. First profile ran alongside other UI checks. Median pan and zoom 47.04 FPS missed the target. Next reduce SVG work and retest in isolation.

## 2027-01-01 · G05 · Reduce SVG style churn and verify mid-drag revocation

Bucketed zoom hit sizes, avoided redundant spoke geometry on drag and resolved interrupted regrouping. Mid-drag private locks removed window handlers synchronously. Three relocks matched fresh geometry. No sampled retired private node or bound object survived GC. Next separate label painting for smoother pan.

## 2027-01-01 · G06 · Composite the SVG camera separately from screen-space labels

Changed zoom ownership to the fixed surface and moved the SVG with a CSS transform. HTML labels remain keyed and screen-sized. The previous median was 49.84 FPS. This build reached 56.81 FPS. One feedback sample took 122.5 ms. Visual inspection and pointer checks passed across desktop and narrow widths. Next verify clean build and final authorization evidence.

## 2027-01-01 · G07 · Deliver reproducible 1.1 developer archive and verification evidence

Built df52ae4 twice from a clean export. Both archives matched the tested file and the inherited ZIP remains unchanged. README includes the backup warning and owner flow. See docs/TESTING.md for individual runs, outliers, simulation limits, screenshots and actual Chrome restrictions. Next is owner evaluation on an authorized browser. Stopped before Phase 2.

## 2027-01-01 · P01 · Implement two-line hints, preview modes, parent labels and compact drawer

Reproduced the 1.1 ZIP from the inherited sources. Replaced growing output space with a compact status and backup line. Fixed event typing before browser checks. Visually inspected locked, unlocked, hover and pinned captures. Next implement isolated optional image caching.

1.2 f0007393 lint, types and packaged management smoke PASS. Image, menu and batch checks NOT RUN. Installed BLOCKED.

## 2027-01-01 · P02 · Isolate encrypted image storage and enforce a transactional shared budget

Stored only disposable payloads and consent outside the vault. Separating accounting from ciphertext lets a locked user trim storage without decrypting private images. Next implement bounded consent-gated downloads and settings.

Build and types PASS. Two cache tests and five service regressions PASS. Browser image checks NOT RUN.

## 2027-01-01 · P03 · Bound publisher metadata requests and verify optional HTTPS policy

Isolated the downloader. No UI invokes it at this checkpoint. Inert parsing, strict response caps and same-origin-only images reduce publisher and third-party exposure. Next integrate opt-in queues.

Three publisher tests, types, build and package permission/CSP checks PASS. Installed grants BLOCKED.

## 2027-01-01 · P04 · Connect image settings, consent queues and local card display

Incorporated 48cb4e8. Private Clear stored images and disabling both confirm and atomically discard Layer 2 consent and images to prevent restart refill. Preserve ordinary data. Next qualify mock permissions, cancellation, shared hosts and failure recovery.

PASS tsc, lint, build and simulated management.py baseline under package CSP. Opt-in scenarios NOT RUN. Installed BLOCKED.

## 2027-01-01 · P05 · Keep clear feedback stable during cancellation

Mocked storage failure exposed an aborted download overwriting the more useful Clear failure message. Bind late feedback to the current job. Poll mock counters without eval to preserve packaged CSP. Inspected synthetic image-on, image-settings and image-narrow captures. Next add full batch validation.

PASS types, lint, build, python tests/management.py images under extracted CSP with simulated Chrome and fetch. Installed BLOCKED.

## 2027-01-01 · P06 · Preflight round trips and shared tag operations

Compare snapshots including projected tags, check all destinations and apply complete batches to disposable state before persisting. Reverse transfers stop on the first uncertain journal. Keep single-call recovery compatible. Next connect graph commands and drawer reviews.

PASS types, lint and six service tests with synthetic APIs including 6 plus 5 rejection, explicit 4, read-only, duplicate ID, missing folder, stale tags and pending retry. UI NOT RUN.

## 2027-01-01 · P07 · Add graph menus, selection and reviewed transfers

Scoped controls to the graph. Capture source records before unlock and require explicit review after revalidation. Inspected menu, matching transfer, completion and relock screenshots. The camera stays fixed, so newly regrouped nodes can leave the viewport. Fit restores overview. Harness now waits for remount after relock and creates a vault before testing rejection.

PASS types, lint, build and packaged management.py menus simulation including touch, four edges, keyboard, filtered and collapsed hubs, wrong password, rectangle, mixed directions, Website, Untagged, month, day and overlapping tags. Installed BLOCKED.

## 2027-01-01 · P08 · Qualify persistent labels on 500 paired domains

Added a 1000-record synthetic paired-domain fixture. Inspected matched dense-auto and dense-all screenshots. The deliberate overlap is severe at overview zoom. Default automatic labels retain density control. Remaining 1.1 regression sweep in progress.

PASS python tests/graph_ui.py dense against extracted package, 500 unique stripped names, fixed camera, collapsed hub, zoom and mode switching. Installed BLOCKED.

## 2027-01-01 · P09 · Exercise storage pressure, key changes and privacy regressions

Added injected quota errors to check reclamation, one retry, oversize refusal and finite failure. Verified image writes leave backup identical, rotation retains readable thumbnails, restore and destroy purge. Full UI simulated core retained zero retired private node or bound hub references after drag and relock. Separate graph stress still running.

PASS 26 Node tests and python tests/ui.py simulated Chromium 156. Installed BLOCKED.

## 2027-01-01 · P10 · Record packaged graph regression evidence

Checked ordinary pan, drag, hub toggle, anchored zoom, keyboard preview, fit, drawer search and resize. Inspected synthetic views. No regression failures. Separate timing qualification pending.

PASS python tests/graph_ui.py in Chromium 156 with simulated APIs including 0, 1, 206, 500 and 1000 records. 1.2 timing NOT RUN.

## 2027-01-01 · P11 · Prevent cross-layer grant revival and stale cache actions

A Chrome grant can be shared but the two application approvals must remain independent. Worker and document removal listeners invalidate matching fingerprints and rotate revisions. Guard clear at transaction time, recheck before decryption and attachment, and bound automatic attempts per unlocked session. Next run packaged race scenarios.

PASS four cache unit tests including partial grant loss, independent reapproval, late writes and lock during clear. Types, lint and build PASS. Installed event delivery BLOCKED.

## 2027-01-02 · P12 · Cover image cancellation and locked storage pressure

PASS python tests/management.py races on 97117110 with simulated permissions and network. Held requests aborted on transfer, private relock and tier change. Missing and low estimates, excluded new publisher, locked trimming and full-page lock passed. The harness now uses Manage while the drawer is visible. Installed BLOCKED. Next qualify performance and the final archive.

## 2027-01-02 · P13 · Verify long URL wrapping and delayed preview dismissal

PASS python tests/management.py preview on the extracted 97117110 archive with simulated bookmarks. Checked title and 240-character path at zoom, bounds, Space and Escape focus restoration, then suppressed pending previews on mode change and full lock. Installed BLOCKED. Final regression replay underway.

## 2027-01-02 · P14 · Measure 500-bookmark interaction latency and idle behavior

PASS median targets, 100 mode and drawer cycles and two seconds idle without graph mutations or frames. Against 1.1, usable 200.5 → 332.1 ms, graph search 34.8 → 53.6 ms, drawer 33.2 → 52.7 ms, pointer 56.2 → 63.3 ms, settle 680.7 → 736.4 ms, FPS 56.81 → 57.6. FAIL individual pointer run 105.9 ms. Each run had one frame over 50 ms. See management/performance.txt. The separate menu replay failed when deselection ran before review appeared. Fix test synchronization next.

## 2027-01-02 · P15 · Package the reproducible 1.2 developer archive

PASS git archive of 7c8633033226334e21da975a3d40b28833410206, npm ci, check, lint, 27 Node tests, audit (zero reported vulnerabilities), two byte-identical builds, unzip integrity, root file comparison and release selector exclusion. SHA-256 97117110f89de7a65103a3599d1acba3fa40b25199ad63d0c7544e80f9ab3b65. Older ZIP checksums unchanged. Installed BLOCKED. Final UI replays ongoing.

## 2027-01-02 · P16 · Synchronize review deselection with the visible list

A fast test could query zero checkboxes before asynchronous review creation, leaving all three synthetic rows checked. Wait for the list and require one checked row and one displayed member before confirmation. PASS corrected menus replay, images, races and dense on the exact 97117110 archive. No runtime or archive change. Installed BLOCKED.

## 2027-01-02 · P17 · Complete Phase 1.2 developer handoff

PASS final extracted archive core UI and graph regressions through 1000 records, zero retained retired private references in the drag test, corrected menu replay, all report links and fetched ZIP byte comparison. FAIL individual 105.9 ms feedback sample. Installed BLOCKED. Owner checks NOT RUN. See the report for reproduction, limits and manual steps. No Phase 2 changes.

## D01 · WIP isolate 1.3 builds
Prior verified tip [c284a2336dda328b3cce74966f1fbf7eebe58feb](https://github.com/thanks-cohn/Lockmarks/commit/c284a2336dda328b3cce74966f1fbf7eebe58feb).

A1/A2/R5. Preserve tracked archives and screenshot fixtures by changing only output paths, versions and checks. Prior baseline reproduced in isolation. Launcher canceled. Next implement search.

PASS disposable npm ci, npm test 27/27, baseline build and sha256sum -c, 1.3 npm run build and package_check.extract exit 0. Installed BLOCKED.

## D02 · WIP shared search language and ancestry
Prior verified tip [9fcf075ec17c7ef318f55326ece4bb6a48d2d26a](https://github.com/thanks-cohn/Lockmarks/commit/9fcf075ec17c7ef318f55326ece4bb6a48d2d26a).

R2–R4. search.ts parses before evaluation so invalid or locked input cannot broaden scope. Preserve real folder segments on new transfers, leave old vaults readable. Next connect the dashboard.

PASS node --test tests/search.test.mjs 4/4, npm run check and lint exit 0. Packaged search NOT RUN.

## D03 · WIP integrate independent searches and reviewed scope
Prior verified tip [6575cdb3fbf7be0b3f1b29c979a9d8c2dae3fe20](https://github.com/thanks-cohn/Lockmarks/commit/6575cdb3fbf7be0b3f1b29c979a9d8c2dae3fe20).

R1–R4. filters.ts edits visible syntax so pills and typing cannot disagree. UI submits drawer drafts separately. graph.ts supplies matched IDs to menu.ts. Review checks source and query again. First test failed because an open filter panel intercepted Clear. Dismiss it on input. Next address graph order and geometry.

PASS npm run check, lint, build and python tests/management.py search (exit 0 after panel fix). Synthetic capture dashboard/search.png. Installed BLOCKED.

## D04 · WIP measured parent labels and stable foreground
Prior verified tip [8da5dab515612a9aa2a7374a459a30b02e5a7010](https://github.com/thanks-cohn/Lockmarks/commit/8da5dab515612a9aa2a7374a459a30b02e5a7010).

A3/A4. The prior search reframed and expanded the graph. Keep coordinates and folds, count collapsed matches, reorder within SVG layers and remove faded hit targets. First dense run expected 500 while only 456 intersected after opening the drawer. Fit before matched captures and compare every visible rectangle independently. Next position dashboard previews.

PASS check, lint, build, python tests/management.py edges and python tests/graph_ui.py dense exit 0. Verified corners, partial and invisible boundaries, controls, 500 paired hosts, overlap clicks and clear. Installed BLOCKED.

## D05 · WIP dashboard preview placement
Prior verified tip [d8cd7a90a303ed15005c9d7a574d5f3651bdc7c3](https://github.com/thanks-cohn/Lockmarks/commit/d8cd7a90a303ed15005c9d7a574d5f3651bdc7c3).

A2/R5. placement.ts handles only the dashboard card. Use remaining travel fractions so viewport changes do not overwrite custom placement. A dedicated grip separates movement from Open. Inspected desktop, drawer and narrow screenshots. Next test stale sessions.

PASS node --test tests/placement.test.mjs 1/1, check, lint, build and python tests/management.py placement exit 0. Auto, nine anchors, drag, keyboard, bounds, reload, corrupt values, reset and lock. Installed BLOCKED.

## D06 · WIP guard sessions and reject retired actions
Prior verified tip [977b74d904eeff5e5bd1c5e22c0ffe0923f33d00](https://github.com/thanks-cohn/Lockmarks/commit/977b74d904eeff5e5bd1c5e22c0ffe0923f33d00).

R1/R2. Enforce page authorization at Session entry and after awaits. Ignore disconnected forms, review and visit controls. Check the matching population at confirmation. Without these guards retained handlers might reuse a later session. Next run complete regressions.

PASS check, lint, build, node --test tests/service.test.mjs 8/8 and python tests/management.py privacy exit 0 including direct denial, stale callbacks after reauthentication and empty page after prompt removal. Installed BLOCKED.

## D07 · WIP qualify search at scale and changed review membership
Prior verified tip [df33732f79a1c18b612646086e0c1e7e6d2d6235](https://github.com/thanks-cohn/Lockmarks/commit/df33732f79a1c18b612646086e0c1e7e6d2d6235).

R1/R2/R6. Mutated graph query and deleted a native source mid-review in disposable data. Neither attempt wrote a private record. Checked rapid valid, invalid, denied and reset states without moving any coordinates. Remaining packaged replays and performance next.

PASS python tests/management.py review, python tests/graph_ui.py advanced, python tests/ui.py exit 0. Advanced 500/1000 live search 59.7/81.7 ms and submitted drawer 74.7/50.2 ms (single observations under concurrent load). 500 private unlock 1.298 s, cross-tab downgrade and zero retained retired references passed. Installed BLOCKED.

## D08 · WIP verify multi-view privacy and regression behavior
Prior verified tip [f4ef26132bbcaab87afc74bd68c31457fc32ef6a](https://github.com/thanks-cohn/Lockmarks/commit/f4ef26132bbcaab87afc74bd68c31457fc32ef6a).

R2/R6. Playwright single-page convenience context refused a second dashboard. Changed the harness to an explicit shared disposable context. Held a private image decode through relock and reauthentication. No late image attached. Next qualify clean builds and timing.

PASS python tests/management.py cross, menus, images and races and python tests/graph_ui.py exit 0. Cross-dashboard placement, lock broadcasts, URL revocation, 1000-record graph, independent drawer and transfer regressions. Installed BLOCKED.

## D09 · WIP qualify clean binaries and packaged simulations
Prior verified tip [0311c8bfb4555373da96b091c7ec53fe459a28eb](https://github.com/thanks-cohn/Lockmarks/commit/0311c8bfb4555373da96b091c7ec53fe459a28eb).

A1/R6. Built two disposable exports of 0311c8bfb4555373da96b091c7ec53fe459a28eb with independent npm ci installs. Compared both ZIPs to the exercised bundle. Recorded synthetic evidence, limitations and recovery. Timing and remote ZIP comparison remain.

PASS both clean builds, check, lint, audit, 33/33 Node tests, release selector exclusion, unzip and full simulated regression matrix (exit 0). SHA-256 7e756340109932cd7e55e50849012874e0c9b6afe11933eeadd542f520ceb232. Installed BLOCKED.

## D10 · PARTIAL Phase 1.3 developer handoff
Prior verified tip [9504e70debeec9369d70542070dd35a3fa7306c6](https://github.com/thanks-cohn/Lockmarks/commit/9504e70debeec9369d70542070dd35a3fa7306c6).

R6/R7. Retained software implemented. Deliver the reproducible dashboard ZIP from 0311c8bfb4555373da96b091c7ec53fe459a28eb with validated contents and no permissions change. Timing medians passed but long frames remain. Next run the manual checklist on permitted Chrome and profile stalls. No launcher or next-phase work.

PASS python tests/graph_ui.py perf exit 0, 100 cycles, idle, local links, archived hashes and package extraction. Unresolved 449.9 ms frame. Installed Chrome BLOCKED. Manual owner verification NOT RUN.

## E01 · Reconcile Phase 1.4 scope and preserve baseline
Previous verified tip a1645de3a2971fef50e1887b66218f320b2b9bcc.

Archived conflicting instructions and traced action families. Isolate outputs next because the old builder overwrites 1.3.

PASS disposable git archive of a1645de, npm ci, npm test 33/33, npm run build and four archive hashes. Installed Chromium BLOCKED by ExtensionInstallBlocklist.

## E02 · Isolate development and Store candidates
Previous verified tip bf222ed4a2f72a8ebfda1cb24b48777cf3bb3e06.

Moved package, lockfile, manifest and archive checks together. Separate screenshot output protects historical evidence. Next measure P0.

PASS npm ci --no-audit, check, lint, build, release, python tests/package_check.py with STORE unset and STORE=1. Eight files per ZIP, permission and CSP checks passed. Full qualification NOT RUN.

## E03 · Measure archived preview baseline
Previous verified tip 4e4c7691e4d0c3d1e9edf7ac9e91e2cd6a6124cf.

P0 synthetic HTML import. No receipt. One origin approved. Of 470 eligible, 420 HTML and 50 direct requests, 160 metadata image attempts including 40 broken first choices. Same-origin policy excluded 100 CDN candidates. Length rejected 60. No icon fallback for 70. 30 genuinely missing. No proof of an owner-specific cause.

PASS python tests/coverage.py baseline simulated ordinary harness. Coverage FAIL against P4. 120 saves, 350 failures, 30 excluded, zero excluded hits or deletes. 242 IDB puts including directory. At eight 5 ms polls 101 visible then 107 after page reload without requests, no wrong pixels, no art. IDB reads including directory 2081 then 1204. Timing dependent. Private and installed NOT RUN.

## E04 · Connect preview receipts and scoped consent
Previous verified tip 49b003d5362592ad49936c1b40af96b584ba2f87.

P1 WIP. Return eligible records after restore and confirmed identities after partial import. Keep scope in memory for privacy. No automatic retrieval on unlock. Pending synthetic future restore test, race rerun, queue durability and coverage.

PASS check, lint, build, npm test 34/34, python tests/coverage.py receipt and python tests/management.py images. Simulated 500-row receipt, cancel without visits, opt-in isolation, private reload and clear retry. Inspected synthetic narrow and desktop views. Installed BLOCKED.

## E05 · Stream bounded HTML in a packaged worker
Previous verified tip d2eec785b88fd92b330acc9b479c8c43d63382d4.

P2/P5 WIP. Avoid whole-document parsing and declared length rejection. Support direct images and ordered same-origin fallbacks. Cross-origin consent, rendering quality and failure reporting remain open.

PASS six scan and publisher tests, check, lint, both builds and nine-file package checks. Simulated management.py races and scan passed. 20 MB early stop at 32768 inspected bytes, 750 KB tag missed at 512 KB and found at 1 MB, beyond 8 MB ignored. Real compression and 1000-row responsiveness NOT RUN.

## E06 · Recover embedded icons and render local card art
Previous verified tip f53f0911787a60e873d9b93e7faf229c90de11eb.

P2/P6 WIP. Preserve icon bytes outside bookmark payloads and guard against quality downgrade. Full fixture coverage, remote ICON_URI and cross-tab completion pending.

PASS five cache tests, check, lint, both builds and package checks. python tests/coverage.py offline imported 500 ordinary rows, reloaded, rendered Record 370 at intrinsic width 32 without requests, and verified text-only Open. Inspected synthetic card. Private fixture NOT RUN.

## E07 · Separate image-host approval from bookmark access
Previous verified tip c067806f1f8f5f164b235b3f08328053fc9214e8.

P2 WIP. Keep additional approvals separate because a CDN grant should never authorize a bookmark visit. Inspect redirects before following and retry only mapped rows. Dual fixture measurements underway.

PASS 10 cache and publisher tests, check, lint, both builds and package checks after correcting candidate array typing. Unauthorized redirects made no secondary requests. P4 end-to-end result pending.

## E08 · Bound concurrent requests and coalesce duplicates
Previous verified tip 30f680c5fc34b970b40fc35c05f1a5eb7cd1c734.

P3 WIP. Request permits cover body consumption. Group jobs per URL, recheck each destination, cap backoff, expose sanitized failure stages and explicit retry. Durable pause and resume next.

PASS check, lint, builds, package checks, six publisher tests and python tests/management.py jobs. Ten rows with nine unique URLs used 18 requests. Peak four, zero origin collisions. Cross-dashboard peak NOT RUN. E07 coverage running separately.

## E09 · Preserve resumable scope across interruption
Previous verified tip b1352a93f6d8c9bf7aa2108f2d6746bde485c381.

P3 WIP. Encrypt private batch identity, rotate revision on pause, discard on cancel and require explicit resume. P4 current coverage counters and rerun after scheduler changes next.

PASS check, lint, builds, package checks, seven cache tests and management.py resume. E07 private offline reload also rendered 440 with 0 wrong samples and 130 canvases. Both E07 fixtures exited successfully. Installed BLOCKED.

## E10 · Distinguish coverage from download attempts
Previous verified tip 3cd6b8d49833659f1c29396c5e942f4210182fdf.

P4 WIP. Report current authorized inventory outcomes separately from attempts and refresh matching cards on other dashboards. Directory totals alone do not certify rendered pixels.

PASS 44/44 Node tests, type check, lint, both builds, package checks and historical hashes. Rerunning both 500-card scripts on ce7713cd6c7b211e666aa50f571614bd283d4df6041035717e3684e9a65b3fb3. Installed BLOCKED.

## E11 · Record design-only AppData recovery proposal
Previous verified tip fe36104c5b0b2ffc8e8060d824afe13186e9cd48.

Appendix 7 and 8. Separate dashboard, vault, account and recovery authority. Require explicit review and protected journal before any future evacuation. No live services or permission changes.

PASS structural review of eleven feature rows, ten safety steps and four credential boundaries after correcting the row-count assertion. No runtime diff. All proposed cloud tests NOT RUN.

## E12 · Qualify simulated preview coverage on both layers
Previous verified tip 324ce528e299c3d016aac25dd0440ab0639e6eb5.

P1–P6 controlled path. Both authorized synthetic collections reached expected counts. Real sample BLOCKED without a consented collection. Installed Chrome BLOCKED. Residual risks include transport behavior, concurrent scheduling across dashboards and interrupted refresh replacing a prior job. Next reconcile graph grouping and local dates.

PASS 500 immediate visuals, 440 genuine images including 70 icons, zero wrong samples on both layers before and after request-free reload. Private reload first visual 177.2 ms, first image 470.6 ms. PASS simulated core, cross, live, images, scanload and five receipt and scan tests. No owner collection claims.

## E13 · Separate grouping from geometry and align saved dates
Previous verified tip d02add7e14a35dcd837105186127044bc7f095ea.

C foundation. Introduce folder identity paths and separate membership from Free Map coordinates. Use local calendar display to match date predicates. New layouts and interactive folder qualification pending.

PASS check, lint, both builds and package checks, 48/48 Node tests covering repeated folder names, invalid ancestors, local midnight, DST, unknown dates and existing regressions.

## E14 · Generate structured and scientific geometry
Previous verified tip 7318bb4c46f3334eeddcf6eb290a72a209499ba4.

C WIP. Pure chart model consumes authorized membership and computes branches, age bands, bounded neighbor rankings, clusters and time bins. Dashboard integration pending.

PASS check, lint, node --test tests/charts.test.mjs 5/5. ID and coordinate checks across 32 combinations at 0, 1, 12 and 1000 items. Browser layout interactions NOT RUN.

## E15 · Connect eight layouts and independent group controls
Previous verified tip ba2bdd509e62b9879cca55e2214650d88862534b.

C WIP. Reuse the dashboard camera, labels, search, preview and actions. Adapt historical mode-reset assertions to retained search and persisted grouping. Visual review exposed dense Pulsar lanes, radial labels crossing groups and oversized focused marks. Correct next.

PASS check, lint, both builds, package checks and python tests/graph_ui.py views on development ZIP b251e89c. 32 simulated combinations, retained query, 36 exact IDs, five keyboard focus returns and reload. Narrow screenshots inspected. Full interactive matrix NOT RUN.

## E16 · Route radial labels and declutter time lanes
Previous verified tip 52e90310e99cddfb06268e16fadc0af2944b7cdc.

C visual correction. Use outer rails, branch-aware labels, aggregated Pulsar marks, smaller focused views and a wider picker. Dense single-date mobile lanes still suppress colliding labels.

PASS check, lint, builds, package checks, five chart tests and simulated graph_ui.py views after narrowing an overbroad picker selector that counted the map. Reviewed radial, picker, pulse overview, focused and narrow screenshots.

## E17 · Add bounded ambient motion with reduced-motion override
Previous verified tip c743e1fa8e4a602f7301bfc35caf5ef6bbaaf767.

C motion WIP. Move projected groups together without restarting physics. Keep ordered geometry still. CPU and frame qualification pending. Migration default remains Off.

PASS check, lint, dev and Store package checks, two motion tests and python tests/graph_ui.py motion. Simulated freeze, reduced motion, 100 visibility events, settings reload, Off and lock. This was not 100 vault unlock cycles.

## E18 · Reproduce E17 and record remaining gates

Verified E17 at remote SHA 5bc7a151bef1e7c1bd02861f1653b960fe03321a. Preserved both archives and documented the package and listing requirements in QUALIFICATION.md and STORE.md.

## E19 · Retain qualification candidates

E18 verified baseline fa03928db92d27a713744bc2a354052938d7bdb7. Added the two matching candidate archives and verified the checksums and developer UI isolation.

## E20 · Packaged browser diagnostics

E19 remote baseline 185fe0642299048eae264f15b0c2988c03271a. Kept the developer simulation checks confined to the developer bundle. Both builds still exercise ordinary and private scenarios. Scope the vault form submission explicitly and record authentication timeouts separately from privacy failures.

## E21 · Measure CPU and preserve coverage evidence

E20 remote baseline a5438fa1b619785aa4340a8b9ccdfc1f8ccec682. Use process CPU and retain all slow frame intervals. The race harness now counts concurrent held requests across origins and verifies each is canceled. Generated screenshots remain outside tracked source.

## E22 · Rehearse upgrade and rollback

E21 baseline fd0cfe3b97499c13371412cd6ebad997fae6126f. Serve the archived 1.3 and Store 1.4 bundles at the same simulated origin. Verify private authorization and native identities, then return to 1.3 with edits made on 1.4. Initiation and abort counters in the image harness survive the page lock reload as test-only state.

## E23 · Owner preview recovery amendment

Previous verified E22 SHA 5c36a9b9d9f9a94a50ffe6bb350a2ef2cd328664. E18–E22 reproduced the E17 runtime. E23 stores discovered hosts and opaque identities in the existing revision-guarded consent state. Private review is encrypted. Body discovery accepts bounded editorial candidates and omits obvious ads and tracking assets. URL policy, permission checks, session checks and storage constraints still apply.

## E24 · Extend bounded editorial discovery

E23 baseline d4f2fb7b2e92cab20132f5c97b09d9793396e586. Accept constrained width descriptors for editorial responsive images, retain the static fallback, and scan bounded JSON-LD graph and main entity entries. No new permissions or requests outside existing explicit review.

## E25 · Narrow generated-card review

E24 verified at 5dbde0430bb058314ed2946c456fb53749561796. Two clean exports reproduced both E24 archives. E25 uses cache directory entries to exclude full pictures from consent and network scheduling. The focused test also checks that a failed refresh preserves the earlier full pictures.

## E26 · Handoff and outstanding qualification

E25 package source 871a337a876c149df14e417b0e422f2c10588da2. The handoff separates owner evidence, synthetic runs, blocked installed tests, CPU failures and the unresolved genuine recovery target.

## E27 · Automatic preview consent
Parent E26 84b695a3df1e9a9f551ab8165abea153f0cb6f41. Owner amendment supersedes HTTPS-only and secondary site review in automatic mode. The 499-row reports (30 then 55 saved, 199 then 206 approvals) predate this path. E26 still required manual approval, excluded HTTP and counted icons among saves. Exact causes for 156 exclusions and 25 HTTP 400 responses cannot be inferred from aggregates.
Settings in src/images.ts opt each layer into an optional HTTP(S) grant. src/cache.ts rotates the rule revision on opt-out without deleting encrypted pictures. Existing rules stay manual. src/publisher.ts checks each host and visible redirect, omits credentials and refuses opaque redirects. No hidden tab capture. Reopen an authorized layer to retry missing pictures. Disable before clearing to prevent future refill.
npm test passed 59. python tests/coverage.py focused-review auto and the private variant passed in extracted Chromium simulation (3 pictures, one metadata miss, one unsafe exclusion, one prompt across re-enable, cached pictures after revocation). Installed Chrome, real recovery rate and redirect compatibility remain open.

## E28 · D6 dense motion, partial
E27 verified at 470d18820bacf64a9bc12eef456e68a682a26bcf. src/graph.ts and src/style.css keep the dense map static from 200 leaves. Up to eight decorative markers drift in subpixel steps every three seconds. This deliberately trades smooth movement of whole groups for bounded work. The viewport, anchors and picking stay in the existing camera model. Off remains default. Run python tests/graph_ui.py dense-motion and idle-cpu. Full idle and active qualification pending.

## E29 · P2–P6, partial
Verified E28 90898c13c48dc68f112399edbcd0f956c390030e. Broadened image discovery and bounded raster support, added conservative tracking-field cleanup on HTTP 400 and session-only failure details. See README for operation. No measured owner improvement yet. Repeat python tests/coverage.py focused-review auto with and without private. Verify installed browser prompts, genuine picture count and offline retention in a permitted profile.

## E30 · P1 import race and qualification
Parent E29 5652003e4f4846774dea3ffc7ed40349beb157b1 verified. The 500-row automatic fixture exposed cancellation of embedded icon processing on opt-in. Wait for the import before rotating authorization. Keep immediate opt-out. Both focused cancellation tests passed, as did 64 Node tests and Store core simulation. The ordinary run counted 370 pictures, 70 icons and 60 artwork fallbacks out of 500. D6 idle checks passed on this machine. See [testing](TESTING.md) for limitations and [current matrix](../QUALIFICATION.md) for outstanding work.

## E31 · D6 pointer work
Verified E30 7f798cb9fe2ce130c7f8302cbdb940092e5d443a. After 134.4 ms median feedback at 1,000 entries, defer dense collision work to release. Both dense pointer checks and held automatic private lock passed. See [tests](TESTING.md). Keep active performance comparative qualification open.

## E32 · D6 qualification hold
Verified E31 998b80f85ee02adafb009ea13d5e9c1c30b5ce72. Retained 50 Free Map comparisons, lifecycle sample and three diagnostic replays. Relative FPS passed. Pointer p95 failed at 1,000 and a 216.6 ms interval remains unexplained. A separate replay recorded 304.7 ms of main-thread frame duration. E31 remains the test package. See [results](graph/E31-results.md) and [method](TESTING.md).
