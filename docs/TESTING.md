# Phase 1.3 qualification · local dashboard

[Sanitized results](dashboard/qualification.txt) · [Previous archive hashes](dashboard/archives.sha256) · [Exact build input](https://github.com/thanks-cohn/Lockmarks/commit/0311c8bfb4555373da96b091c7ec53fe459a28eb)

**PARTIAL** · Real extension installation is BLOCKED. Chromium 156.0.8078.79 is managed with ExtensionInstallBlocklist containing a wildcard. The previous unpacked-load rejection remains applicable. No changes to administrator policy, no host requests to test websites and no real bookmarks used. The launcher was canceled, never a qualification gate.

[Audit](PHASE-1.3-AUDIT.md) · [Feature inventory](../STATUS.md) · [Maintenance guide](ARCHITECTURE.md) · [Checkpoint log](DEVELOPMENT.md). D01 onward are chronological results at the end of this document. Reports for earlier versions are historical. In particular, never run an old build in a checkout containing the archived ZIPs.

## 1.3 performance and handoff

[Developer ZIP](../LockMarks-dev-1.3.zip) · SHA-256 `7e756340109932cd7e55e50849012874e0c9b6afe11933eeadd542f520ceb232` · [raw timing](dashboard/performance.txt). Node 24.22.3, npm 11.19.1, Python 3.12.14, Chromium 156.0.8078.79. The build, regression and benchmark commands below passed with exit 0. Clipboard, native extension installation and real Chrome permission behavior were not exercised.

|500 ordinary bookmarks, three warm runs|1.2 median|1.3 median|
|---|---:|---:|
|Usable graph, ms|332.1|179.8|
|Live search, ms|53.6|48.9|
|Drawer search, ms|52.7|43.8|
|Pointer feedback, ms|63.3|50.4|
|Settle, ms|736.4|626.6|
|Frames per second|57.60|54.62|

PASS median targets. Prior 1.2 individual pointer FAIL at 105.9 ms remains a baseline finding. The three 1.3 feedback samples were 35.1, 50.9 and 50.4 ms. Six animation intervals exceeded 50 ms across the three runs. The worst frame was 449.9 ms. This intermittent stall is unresolved. A browser frame interval is distinct from the pointer feedback measurement. Profile on the target machine before drawing conclusions. After 100 drawer and mode cycles listener count was unchanged, DOM nodes grew by 32 and idle monitoring saw one world, no frames and no changes in two seconds.

## Reproduce 1.3

Linux with Node 24, npm, Python 3.12, Playwright, /usr/bin/chromium, zip and unzip. Use a fresh clone, retain an independent copy of the downloaded archive and run the following in the repository root. UI fixtures only write synthetic screenshots under docs/dashboard. Run the timing benchmark without other workloads.

```sh
set -e
sha256sum -c docs/dashboard/archives.sha256
npm ci
npm run check
npm run lint
npm test
npm audit
npm run build
sha256sum LockMarks-dev-1.3.zip
unzip -t LockMarks-dev-1.3.zip
PYTHONPATH=tests python -c 'from package_check import extract; import tempfile; extract(tempfile.mkdtemp())'
npm run release
cmp dist/manifest.json release/manifest.json
grep -q 'Developer only' dist/ui.js
if grep -q 'Developer only' release/ui.js; then exit 1; fi
python tests/ui.py
for mode in search edges placement review privacy cross preview menus images races
do
  python tests/management.py "$mode"
done
python tests/graph_ui.py
python tests/graph_ui.py dense
python tests/graph_ui.py advanced
python tests/graph_ui.py perf
sha256sum -c docs/dashboard/archives.sha256
git diff --exit-code -- LockMarks-dev.zip LockMarks-dev-1.1.zip LockMarks-dev-1.2.zip
```

To reproduce from a specific commit use `git archive <source-SHA>` piped to tar in two separate empty directories. Run the install, validation and build steps independently in each. Use cmp on the two generated ZIPs and compare to your preserved download. Tests/package verification compare all eight extracted files with dist. The ZIP root contains manifest.json, icon.png, page.html, popup.html, style.css, ui.js, worker.js and THIRD-PARTY.txt. Required permissions remain bookmarks, activeTab, storage and contextMenus. Optional HTTPS access remains solely for approved image downloads. No content scripts or new browser permissions. management.py and ui.py apply the page CSP on loopback. graph_ui.py uses instrumentation without enforcing extension CSP. These simulations exercise real rendering and IndexedDB with replacement Chrome APIs.

## Synthetic evidence

- [Search](dashboard/search.png) · Input, operators and pills compile identically. review alters the active query then deletes a source in a separate attempt. Both stale confirmations must refuse the write. advanced switches between valid, malformed and denied queries before resetting. See [500/1000 samples](dashboard/advanced.txt).
- [Automatic](dashboard/edge-auto.png) · [Persistent](dashboard/edge-on.png) · [Corner](dashboard/corner.png) · [Narrow](dashboard/edge-narrow.png) · [Dense before](dashboard/dense-auto.png) · [Dense after](dashboard/dense-all.png). geometry.py compares transformed boundary intersections with actual text and checks every rendered label against viewport and control boxes. A narrow gap can make very long names physically impossible to fit. Deliberate text overlap is expected.
- [Normal](dashboard/normal.png) · [Foreground](dashboard/foreground.png) · [Cleared](dashboard/cleared.png). The overlap fixture places two synthetic nodes at one coordinate before checking the active click and restored order. Search deliberately preserves camera and folds, superseding the old auto-fit expectation. Fit remains explicit.
- [Anchors](dashboard/anchors.png) · [Custom](dashboard/custom.png) · [Narrow placement](dashboard/placement-narrow.png). Tests check all nine positions, small pointer movements, bounds, persistence, reset, keyboard and corrupt values.
- privacy removes the prompt, invokes detached actions and compares the DOM and accessibility text to private synthetic markers. cross holds a mock image decode over a private relock and subsequent unlock. ui.py uses a 500-record encrypted fixture, downgrade from another tab and heap cleanup checks. No claim of forensic erasure.

## NOT RUN on an installed browser

Use README's owner checklist when installation is permitted. Verify toolbar and context-menu save, native changes and Sync implications, permission prompts and background revocation, real browser restart, device touch and OS storage pressure. Live publisher, cloud, real account and billing tests were not performed. No next-phase capability was implemented.

# Phase 1.2 verification · 2027-01-02

[Developer archive](../LockMarks-dev-1.2.zip) · [Feature inventory](../STATUS.md) · [Architecture](ARCHITECTURE.md) · [Checkpoint history](DEVELOPMENT.md)

Source `7c8633033226334e21da975a3d40b28833410206` produced version 1.2.0. The later review timing fix changes only test code. SHA-256 `97117110f89de7a65103a3599d1acba3fa40b25199ad63d0c7544e80f9ab3b65`.

|Area|Result|Evidence and boundary|
|---|---|---|
|Build and dependencies|PASS|Clean Git archive, npm ci, type check, lint, 27 Node tests and npm audit. Two deterministic builds matched the committed ZIP. Release omits the developer selector. Old ZIPs unchanged.|
|Manifest and CSP|PASS|package_check.py verifies eight root files, manifest v3, exact four required permissions, optional HTTPS, policy and bytes against dist. management.py serves the extracted CSP over loopback. graph_ui.py uses loopback without CSP for instrumentation.|
|Simulated browser|PASS|Chromium 156, disposable contexts, synthetic bookmarks and mocked grants/fetch. Preview, menus, images, races, dense, core and graph suites. P14 recorded an asynchronous test failure, corrected and rerun at P16.|
|Timing|PASS median targets, FAIL one pointer sample|[Three warm runs](management/performance.txt). Median usable 332.1 ms, live search 53.6 ms, drawer 52.7 ms, feedback 63.3 ms, settle 736.4 ms, 57.6 FPS. First feedback 105.9 ms. Longest frame 100 ms. DOM count rose by 32 over 100 cycles, listeners unchanged, no idle frames or mutations over two seconds. The separate replay began after the timed runs.|
|Installed extension|BLOCKED|Managed Chromium denies unpacked installations. No policy changes. Actual permission prompts, background worker dispatch, native Chrome writes, toolbar, OS restarts and uninstall recovery remain unqualified.|
|Owner and external checks|NOT RUN|No actual user data, live publisher traffic, physical touch hardware, real disk exhaustion, Chrome Sync or cross-device testing. Failure injections and page reloads are simulations.|

## Reproduce

Use Node 24 with npm, zip, unzip, Python 3 with Playwright and /usr/bin/chromium. In a fresh checkout of this branch run the following commands from the root. Tests write synthetic captures to docs/management. Use a disposable checkout to avoid changing the recorded images. Run performance separately.

```sh
npm ci
npm run check
npm run lint
npm test
npm audit
npm run build
sha256sum LockMarks-dev-1.2.zip
unzip -t LockMarks-dev-1.2.zip
npm run release
grep -q 'Developer only' dist/ui.js
! grep -q 'Developer only' release/ui.js
python tests/ui.py
python tests/graph_ui.py
python tests/graph_ui.py dense
for scenario in preview menus images races
do
  python tests/management.py "$scenario" || exit 1
done
python tests/graph_ui.py perf
```

All Python entry points above extract the 1.2 ZIP. tests/perf.py is invoked by graph_ui.py perf. To compare directly with the supplied archive, save a copy outside the checkout before building and use cmp. Do not load the repository root.

## Manual qualification in an authorized, unsynced test profile

1. Follow README installation steps. Try toolbar and right-click save. Create different test passwords. Verify no site permission prompt or publisher traffic at either default switch state. Check that relocking removes private labels, menus and previews.
2. Use duplicate synthetic URLs in two folders. Compare [automatic](management/dense-auto.png) and [persistent](management/dense-all.png) labels. Check [hover](management/hover.png), [pin](management/pinned.png), [drawer](management/drawer-unlocked.png) and [keyboard menu](management/node-menu.png). Test drawer search independently of map search.
3. Use [group actions](management/hub-menu.png) and [review](management/transfer-review.png). Cancel once, deselect one record and move the rest. Confirm [completion](management/completion.png), verify the backup in a fresh profile, then move back. Check the folder and tags. Chrome assigns a new timestamp. Check pending transfers before retrying any interruption.
4. With controlled HTTPS test sites, refuse permission once, approve one origin per layer, compare [Settings](management/image-settings.png) and [thumbnail](management/image-on.png), then restart offline. Check combined-only usage before Password 2. Confirm Clear stored images while a private request is pending. Restart and check retrieval stays off, the ordinary image remains and graph dots and bookmark data are unchanged.
5. Revoke a host in Chrome, change the tier, rotate the private password, then test a backup restore. Verify the recovery procedure before using sensitive bookmarks. Browser history, permissions and historical backups cannot be erased by clearing this cache.

## Scope and limitations

Dense parent names deliberately overlap. Use Fit after regrouping when preserving the camera leaves a target outside the viewport. Automatic retrieval runs in an authorized full graph, never from the background worker. Reopen the graph after external or popup edits to reconcile the projection. The cache is disposable and excluded from backups. Chrome and IndexedDB cannot commit together. Review unresolved operations individually. See ARCHITECTURE.md for permission traces, DNS limitations, storage pressure and recovery. Phase 2 has not started.

# Phase 1.1 verification · 2027-01-01 UTC

Developer build **1.1.0** from `df52ae4a6aa4b6bc0e4a13dab7eab814e1542672`. All final rows below refer to [LockMarks-dev-1.1.zip](../LockMarks-dev-1.1.zip), SHA-256 `3e1529652c7d06377feed2f054eae9fda1af2b315c7c13150c21ae4e35de2a81`.

|Check|Result|Evidence|
|---|---|---|
|Clean package|PASS|[Two hashes and root ZIP check](graph/clean-build.txt). The archive matched two clean builds and all eight extracted files matched dist. The manifest differs from 1.0 only in version. Fourteen runtime license notices included.|
|Node|PASS|18 passed, zero skipped. Synthetic native adapters, fake IndexedDB, encryption, 500-record backup, stable membership, grouping, deterministic layout and transfers. Lint, types and dependency audit passed.|
|Packaged simulated UI|PASS|[Browser output](graph/packaged-ui.txt). Password gates, independent popup, native transfer, backup download, restore in a fresh context, exact ten and all 500 private IDs in both map and expanded rows, downgrade with outstanding queries, repeated relock during drag and animation.|
|Interactions and stress|PASS|Real Chromium pointer actions on the extracted UI. Pan, wheel, drag at zoom, collapse and keyboard expand, focus, Fit, Reset, camera restore, IME draft, independent submitted drawer, clear and scroll restoration. Empty, singleton, mixed 500, 500 under one host, 500 distinct hosts, 206 untagged, mixed 1,000.|
|Performance|Median targets met|[Three warm runs](graph/final-profile.txt). One feedback sample exceeded 100 ms. See below.|
|Release mode|PASS|Separate release directory, no developer selector string in release/ui.js. Present in dist/ui.js.|
|Installed Chrome|BLOCKED|Managed Chromium disabled loading unpacked extensions. No alternative authorized browser was available. Native Chrome behavior, real toolbar, context menu worker, suspension, restart and uninstall remain unverified. Use the [owner smoke test](../README.md) where permitted.|
|Owner manual test|NOT RUN|Export a verified encrypted backup before changing profile or extension path.|

## Performance and lifetime

Chromium 156.0.8078.79 headless on Linux, AMD EPYC 9V74 host, four CPU quota, 32 GiB memory limit, 1366×768. D3 forces on copied hubs, composited SVG geometry and HTML text labels. Baseline frame callback interval 16.67 ms, approximately 60 Hz. These measurements cover browser callbacks and DOM changes. Physical display latency and device touch behavior are unmeasured.

The deterministic [fixture](../tests/collection.py) uses 500 ordinary bookmarks, 85 hosts, a dominant 175-record domain, mixed titles and dates. Each warm run measures the final simulated tree read to two frames after initial binding, then two frames after graph input, drawer submission and pointer motion. Settling ends at the final SVG or label mutation. Five seconds of scripted mouse pan and wheel events per run sample animation frame intervals. Separate real pointer checks verify geometry. The isolated benchmark excludes password derivation. The separate 500-private integration run included decryption, drawer expansion, automation and ID checks and took 2.502 s for unlock and 3.585 s for the many-tag mode check.

|Metric|Run 1|Run 2|Run 3|Median|
|---|---:|---:|---:|---:|
|Usable graph, ms|213.3|200.5|180.6|200.5|
|Live search, ms|34.8|32.8|35.9|34.8|
|Drawer search, ms|33.2|34.9|32.3|33.2|
|Pointer feedback, ms|56.2|122.5|48.7|56.2|
|Settling, ms|680.7|993.9|556.1|680.7|
|Frames per second|59.40|56.61|56.81|56.81|
|95th percentile frame, ms|16.8|16.8|16.8|16.8|
|Longest frame, ms|66.7|83.3|50.1|66.7|
|Frames over 50 ms|1|1|1|1|

Initial medians were [47.04 FPS](graph/first-profile.txt) and [49.84 FPS](graph/second-profile.txt). The first run overlapped other browser work. We reduced hit-area style changes and unnecessary spoke updates, then separated the SVG camera and label layer. Run conditions and code changed, so the difference cannot be attributed solely to one optimization.

Across 100 mode switches and 100 drawer cycles the browser reported one document, 3,662 listeners before and after, and 3,069 then 3,101 DOM nodes after garbage collection. The two camera states display different labels. The 32-node difference is recorded without assuming its cause. One rendered world remained. No new animation frames or graph mutations occurred during a two-second idle check. The code owns one stopped simulation per mounted controller. Direct heap counts of simulation and controller objects were unmeasured. Three relocks removed window drag handlers immediately, matched a fresh ordinary layout and left zero of six sampled private node and hub weak references alive after forced GC.

## Visual evidence

- Website [baseline](graph/e20c4d9-Website.png) and [1.1](graph/after-Website.png), [zoom detail](graph/detail.png), [1920×1080](graph/wide.png), [390×844](graph/narrow.png).
- Tags [baseline](graph/e20c4d9-Tags.png) and [1.1](graph/after-Tags.png). History [baseline](graph/e20c4d9-History.png) and [1.1](graph/after-History.png).
- [Private overlay](graph/combined-Website.png), [relocked](graph/relocked-Website.png), [page gate](graph/locked.png) and [popup](graph/popup.png). All three modes are in [graph](graph).
- Desktop [collapsed](graph/desktop-collapsed.png), [expanded](graph/desktop-expanded.png), [submitted](graph/desktop-submitted.png). Narrow [collapsed](graph/narrow-collapsed.png), [expanded](graph/narrow-expanded.png), [submitted](graph/narrow-submitted.png).
- The original archive at `e20c4d9` has SHA-256 `373c3ebddc071ee35fd5f89dd58458241c8e652104ce8581f955a20d10d2a30b`. Only the before screenshots use it.

## Reproduction

Use Node 24, npm 11, Info-ZIP and Python Playwright 1.62.0 with /usr/bin/chromium. Run these commands in a fresh checkout of phase-1.1-graph. The Python suites serve the extracted files on loopback and install synthetic Chrome APIs in disposable browser contexts. Run each suite separately. The package checker rejects missing ZIPs, an unexpected version, extra entries or differences from dist. No test hooks ship.

```bash
set -e
cp LockMarks-dev-1.1.zip /tmp/LockMarks-expected-1.1.zip
npm ci
npm run lint
npm run check
npm test
npm audit
npm run build
cmp /tmp/LockMarks-expected-1.1.zip LockMarks-dev-1.1.zip
npm run build
cmp /tmp/LockMarks-expected-1.1.zip LockMarks-dev-1.1.zip
sha256sum LockMarks-dev-1.1.zip
unzip -t LockMarks-dev-1.1.zip
npm run release
grep -q 'Developer only' dist/ui.js
if grep -q 'Developer only' release/ui.js; then exit 1; fi
python tests/ui.py
python tests/graph_ui.py
python tests/graph_ui.py perf
```

If a check fails, preserve the original data and reproduce with the synthetic fixture. Rebuild from the lockfile before comparing hashes. Never substitute the old archive. Original Phase 1 evidence and commands follow for historical reference only.

# Historical Phase 1 verification
2027-01-01 UTC · Node 24.22.3, npm 11.19.1, Chromium 156.0.8078.79 Debian, Python Playwright 1.62.0. Run npm ci, npm run check, npm test, npm run build and unzip -t LockMarks-dev.zip from the checkout. Expect no type or ZIP errors. Checkpoint evidence is reproducible at each Git revision via git archive into a fresh directory.

M01 build PASS. M02 tests/native.test.mjs 2 PASS. M03 tests/auth.test.mjs and native 3 PASS using fake-indexeddb. M04 5 PASS including Node-derived known answer. M05 8 PASS including tests/model.test.mjs with 500 synthetic records, paired dates, reversed order and hidden tags. These are unit checks.

Installed extension BLOCKED. Chromium reported loading unpacked extensions disabled by administrator for a disposable probe. Use an authorized clean Chrome profile with Developer mode and Load unpacked where permitted. Never change managed policy. See README for manual flow. On failure keep encrypted backups and reproduce with synthetic data only.

2027-01-01 M06 · node --test tests/service.test.mjs PASS with simulated Chrome and fake IndexedDB. Failed removal kept source, restart and retry removed it, reverse restored tags.

2027-01-01 M07 · npm run build and unzip -l LockMarks-dev.zip PASS. README core flow BLOCKED installed. Use git show M07_SHA:LockMarks-dev.zip to retrieve the early checkpoint.

2027-01-01 M08 · node --test tests/service.test.mjs 2 PASS. After build run python tests/ui.py with Playwright and system Chromium. Loopback serves the extracted ZIP under matching script CSP. Simulated bookmarks, page unlock, private move, relock and reload PASS. See docs/screens/popup.png. No installed API claims.

2027-01-01 M09 · npm run build and python tests/ui.py PASS. docs/screens contains synthetic ordinary, combined and relocked captures for three modes plus locked.png. Accessibility tree and body checked after relock. Initial one-record fixture leaves only a private record in combined mode.

2027-01-01 M10 · npm test 12 PASS, python tests/ui.py PASS. npm run release followed by checking Developer only absent in release/ui.js PASS. Tests include two competing last-slot saves, tier change and invalid import.

2027-01-01 M11 · node --test tests/regression.test.mjs PASS 7.22 s. python tests/ui.py PASS with encrypted replacement, download, 500 private and 14 ordinary records, cross-tab downgrade and relock. Simulated Chromium unlock and render 1.805 s, Tags 0.489 s, Website 0.330 s, History 0.287 s including automation. AMD EPYC 9V74 host, four CPU quota and 32 GiB memory limit. npm audit zero findings. Updated docs/screens.

2027-01-01 M12 · npm run lint and npm run check PASS. node --test tests/service.test.mjs 5 PASS including forced tag failure on reverse, delayed read and changed source. Two npm run build and sha256sum LockMarks-dev.zip runs matched.

2027-01-01 M13 · npm run lint, npm run check, npm run release and python tests/ui.py PASS. Simulated popup isolation, wrong Password 1, actual encrypted file download and fresh-context restore showed ten Free entries. Browser install and uninstall BLOCKED.

## Reproduce the handoff

Use a Linux shell with the versions above, Info-ZIP, Python Playwright and an authorized Chromium at /usr/bin/chromium. From the repository root run the following commands. The fresh export keeps synthetic screenshots away from the working checkout.

```bash
set -eo pipefail
scratch=$(mktemp -d)
git archive a3b3ac5 | tar -x -C "$scratch"
cd "$scratch"
cp LockMarks-dev.zip expected.zip
npm ci
npm run lint
npm run check
npm test
npm audit
npm run build
cmp expected.zip LockMarks-dev.zip
sha256sum LockMarks-dev.zip
unzip -t LockMarks-dev.zip
npm run release
grep -q 'Developer only' dist/ui.js
if grep -q 'Developer only' release/ui.js; then exit 1; fi
python -u tests/ui.py
```

The UI harness serves only the extracted package on loopback. It uses a disposable context, matching script and connection restrictions, and synthetic Chrome bookmark and tab functions. It tests the actual bundled password derivation and IndexedDB. Synthetic bookmarks live in the harness origin only. No mock adapter is shipped. UI evidence is in [screens](screens), including [popup](screens/popup.png), [locked](screens/locked.png), [ordinary](screens/ordinary-Tags.png), [combined](screens/combined-Tags.png) and [relocked](screens/relocked-Tags.png). SVG is the rendered map, so there is no separate canvas buffer to inspect.

### Installed Chrome acceptance still needed

Use the README profile instructions. Compare the two copies by folder and ID for equal URLs, including a managed folder if available. Exercise popup dismissal mid-save, browser shutdown after verification, native external edits, context menu links, failed native writes and worker suspension. Confirm no source removal occurs on restart without confirmation. Do not retry a destructive transfer until the copies have been reviewed. Test another window, five minutes idle, manual lock, keyboard navigation and direct URL reload. Compare all modes and #tag search before and after locking.

Use synthetic data to test Free entries 10 and 11, rename, delete, refill, HTML import and Plus downgrade. Back up before removal, restore into a second disposable profile, then remove and reinstall only in the disposable profile. Verify all overflow survives in Plus. For any failure record the Chrome version, checkpoint, action and sanitized error only. Preserve the original vault and old backup. Never attach passwords, real browsing data or vaults to issues.

## M14 clean export · 2027-01-01 UTC

Source a3b3ac5. PASS npm ci, lint, type checking, 15 Node tests in 9.895 s with zero failed, skipped or cancelled, npm audit with zero reported vulnerabilities, both builds, selector inclusion and exclusion, ZIP integrity and byte comparison. npm warned about the esbuild postinstall allowlist. The pinned platform binary built successfully without relaxing script policy.

PASS Python Playwright simulated API suite on Chromium 156.0.8078.79. Private 500 plus ordinary 14 unlock and render took 1.487 s. Mode switches including automation took 0.402 s for Tags, 0.489 s for Website and 0.377 s for History on the M11 machine. The encrypted 500-item Node regression took 7.916 s. See [clean run](clean-run.txt) and the fixtures above. No claim of an installed Chrome pass.

BLOCKED native installed checks listed above. NOT RUN owner manual checks, independent security review, Edge or extended stress testing.

# Phase 1.1 chronological checks

**G01** · Baseline reproduced. New package byte check PASS 59edac03. D3 integration and UI migration pending. Installed checks BLOCKED.

**G02** · node --test tests/layout.test.mjs 3 PASS and type check PASS. Packaged browser and installed checks pending.

**G03** · Type check and lint PASS. First-pass synthetic Website fit reached 0.829. Build b3f3782b includes eleven D3 packages. Full packaged checks pending.

Run python tests/ui.py for storage and authorization, python tests/graph_ui.py for pointer and drawer checks and python tests/graph_ui.py perf for performance. These programs require the exact 1.1 ZIP and matching dist. They print the archive hash. The measured load interval starts at the simulated tree response and ends two frames after SVG data binding. Latencies use two frame callbacks. Settling uses the last SVG mutation. The five-second animation samples requestAnimationFrame intervals during scripted pan and wheel events. Separate pointer tests use Playwright mouse input. See docs/graph/first-profile.txt for raw initial measurements.

**G04** · Packaged simulated UI and stress tests PASS b3f3782b. Initial performance below FPS target. Idle zero redraws and one world. Installed BLOCKED.

**G05** · 37516775 simulated privacy, lint and types PASS. Second profile 49.84 median FPS with 4 median stalls over 50 ms. Idle PASS. Installed BLOCKED.

**G06** · 3e152965 packaged graph suite PASS. Profile medians 200.5 ms usable, 34.8 ms map search, 33.2 ms drawer search, 56.2 ms feedback and 680.7 ms settling. Installed BLOCKED.

**G07** · Version 1.1.0 build df52ae4. Node 18 of 18 PASS, simulated UI, stress and release checks PASS. Median performance targets met. Installed Chrome BLOCKED by policy.

**P01** · 1.2 f0007393 lint, types and packaged management smoke PASS. Image, menu and batch checks NOT RUN. Installed BLOCKED.

**P02** · Build and types PASS. Two cache tests and five service regressions PASS. Browser image checks NOT RUN.

**P03** · Three publisher tests, types, build and package permission/CSP checks PASS. Installed grants BLOCKED.

**P04** · PASS tsc, lint, build and simulated management.py baseline under package CSP. Opt-in scenarios NOT RUN. Installed BLOCKED.

**P05** · PASS types, lint, build, python tests/management.py images under extracted CSP with simulated Chrome and fetch. Installed BLOCKED.

P05 covers all four opt-in combinations on Free, combined limit default/invalid/GB/reset, cancel/denied consent, ordinary batch with missing metadata, shared publisher, automatic private save and fresh offline reload, hidden locked controls, confirmation dismissal, held request, failed image DB open and successful retry, empty private accounting across restart, surviving ordinary image and five graph nodes. Synthetic screenshots in management/. Does not demonstrate secure erasure or real permission dialogs.

**P06** · PASS types, lint and six service tests with synthetic APIs including 6 plus 5 rejection, explicit 4, read-only, duplicate ID, missing folder, stale tags and pending retry. UI NOT RUN.

**P07** · PASS types, lint, build and packaged management.py menus simulation including touch, four edges, keyboard, filtered and collapsed hubs, wrong password, rectangle, mixed directions, Website, Untagged, month, day and overlapping tags. Installed BLOCKED.

**P08** · PASS python tests/graph_ui.py dense against extracted package, 500 unique stripped names, fixed camera, collapsed hub, zoom and mode switching. Installed BLOCKED.

**P09** · PASS 26 Node tests and python tests/ui.py simulated Chromium 156. Installed BLOCKED.

**P10** · PASS python tests/graph_ui.py in Chromium 156 with simulated APIs including 0, 1, 206, 500 and 1000 records. 1.2 timing NOT RUN.

**P11** · PASS four cache unit tests including partial grant loss, independent reapproval, late writes and lock during clear. Types, lint and build PASS. Installed event delivery BLOCKED.

**P12** · PASS python tests/management.py races on 97117110 with simulated permissions and network. Held requests aborted on transfer, private relock and tier change. Missing and low estimates, excluded new publisher, locked trimming and full-page lock passed. The harness now uses Manage while the drawer is visible. Installed BLOCKED. Next qualify performance and the final archive.

**P13** · PASS python tests/management.py preview on the extracted 97117110 archive with simulated bookmarks. Checked title and 240-character path at zoom, bounds, Space and Escape focus restoration, then suppressed pending previews on mode change and full lock. Installed BLOCKED. Final regression replay underway.

**P14** · PASS median targets, 100 mode and drawer cycles and two seconds idle without graph mutations or frames. Against 1.1, usable 200.5 → 332.1 ms, graph search 34.8 → 53.6 ms, drawer 33.2 → 52.7 ms, pointer 56.2 → 63.3 ms, settle 680.7 → 736.4 ms, FPS 56.81 → 57.6. FAIL individual pointer run 105.9 ms. Each run had one frame over 50 ms. See management/performance.txt. The separate menu replay failed when deselection ran before review appeared. Fix test synchronization next.

**P15** · PASS git archive of 7c8633033226334e21da975a3d40b28833410206, npm ci, check, lint, 27 Node tests, audit (zero reported vulnerabilities), two byte-identical builds, unzip integrity, root file comparison and release selector exclusion. SHA-256 97117110f89de7a65103a3599d1acba3fa40b25199ad63d0c7544e80f9ab3b65. Older ZIP checksums unchanged. Installed BLOCKED. Final UI replays ongoing.

**P16** · A fast test could query zero checkboxes before asynchronous review creation, leaving all three synthetic rows checked. Wait for the list and require one checked row and one displayed member before confirmation. PASS corrected menus replay, images, races and dense on the exact 97117110 archive. No runtime or archive change. Installed BLOCKED.

**P17** · PASS final extracted archive core UI and graph regressions through 1000 records, zero retained retired private references in the drag test, corrected menu replay, all report links and fetched ZIP byte comparison. FAIL individual 105.9 ms feedback sample. Installed BLOCKED. Owner checks NOT RUN. See the report for reproduction, limits and manual steps. No Phase 2 changes.

**D01** · PASS disposable npm ci, npm test 27/27, baseline build and sha256sum -c, 1.3 npm run build and package_check.extract exit 0. Installed BLOCKED.

**D02** · PASS node --test tests/search.test.mjs 4/4, npm run check and lint exit 0. Packaged search NOT RUN.

**D03** · PASS npm run check, lint, build and python tests/management.py search (exit 0 after panel fix). Synthetic capture dashboard/search.png. Installed BLOCKED.

**D04** · PASS check, lint, build, python tests/management.py edges and python tests/graph_ui.py dense exit 0. Verified corners, partial and invisible boundaries, controls, 500 paired hosts, overlap clicks and clear. Installed BLOCKED.

**D05** · PASS node --test tests/placement.test.mjs 1/1, check, lint, build and python tests/management.py placement exit 0. Auto, nine anchors, drag, keyboard, bounds, reload, corrupt values, reset and lock. Installed BLOCKED.

**D06** · PASS check, lint, build, node --test tests/service.test.mjs 8/8 and python tests/management.py privacy exit 0 including direct denial, stale callbacks after reauthentication and empty page after prompt removal. Installed BLOCKED.

**D07** · PASS python tests/management.py review, python tests/graph_ui.py advanced, python tests/ui.py exit 0. Advanced 500/1000 live search 59.7/81.7 ms and submitted drawer 74.7/50.2 ms (single observations under concurrent load). 500 private unlock 1.298 s, cross-tab downgrade and zero retained retired references passed. Installed BLOCKED.

**D08** · PASS python tests/management.py cross, menus, images and races and python tests/graph_ui.py exit 0. Cross-dashboard placement, lock broadcasts, URL revocation, 1000-record graph, independent drawer and transfer regressions. Installed BLOCKED.

**D09** · PASS both clean builds, check, lint, audit, 33/33 Node tests, release selector exclusion, unzip and full simulated regression matrix (exit 0). SHA-256 7e756340109932cd7e55e50849012874e0c9b6afe11933eeadd542f520ceb232. Installed BLOCKED.

**D10** · PASS python tests/graph_ui.py perf exit 0, 100 cycles, idle, local links, archived hashes and package extraction. Unresolved 449.9 ms frame. Installed Chrome BLOCKED. Manual owner verification NOT RUN.

**E01** · PASS disposable git archive of a1645de, npm ci, npm test 33/33, npm run build and four archive hashes. Installed Chromium BLOCKED by ExtensionInstallBlocklist.

**E02** · PASS npm ci --no-audit, check, lint, build, release, python tests/package_check.py with STORE unset and STORE=1. Eight files per ZIP, permission and CSP checks passed. Full qualification NOT RUN.

**E03** · PASS python tests/coverage.py baseline simulated ordinary harness. Coverage FAIL against P4. 120 saves, 350 failures, 30 excluded, zero excluded hits or deletes. 242 IDB puts including directory. At eight 5 ms polls 101 visible then 107 after page reload without requests, no wrong pixels, no art. IDB reads including directory 2081 then 1204. Timing dependent. Private and installed NOT RUN.

**E04** · PASS check, lint, build, npm test 34/34, python tests/coverage.py receipt and python tests/management.py images. Simulated 500-row receipt, cancel without visits, opt-in isolation, private reload and clear retry. Inspected synthetic narrow and desktop views. Installed BLOCKED.

**E05** · PASS six scan and publisher tests, check, lint, both builds and nine-file package checks. Simulated management.py races and scan passed. 20 MB early stop at 32768 inspected bytes, 750 KB tag missed at 512 KB and found at 1 MB, beyond 8 MB ignored. Real compression and 1000-row responsiveness NOT RUN.

**E06** · PASS five cache tests, check, lint, both builds and package checks. python tests/coverage.py offline imported 500 ordinary rows, reloaded, rendered Record 370 at intrinsic width 32 without requests, and verified text-only Open. Inspected synthetic card. Private fixture NOT RUN.

**E07** · PASS 10 cache and publisher tests, check, lint, both builds and package checks after correcting candidate array typing. Unauthorized redirects made no secondary requests. P4 end-to-end result pending.

**E08** · PASS check, lint, builds, package checks, six publisher tests and python tests/management.py jobs. Ten rows with nine unique URLs used 18 requests. Peak four, zero origin collisions. Cross-dashboard peak NOT RUN. E07 coverage running separately.

### E07 controlled coverage, before the E08 scheduler
Run python tests/coverage.py and python tests/coverage.py private on the development ZIP e113ab6c33117f92e59c3a3fe5db131990d00dd020d2fa1aa03ec533db53cbaa. Both import the same categories as E03 with no outside requests. Mocked Chrome APIs and publishers, actual HTML import, Chromium image decoding and encrypted private vault under simulated Plus. Both initial batches reported 300 saved, 170 failed, 30 skipped. This raw attempt counter includes rows with embedded icons among failures, so cannot represent coverage. A separately confirmed CDN retry added 100. Forty embedded icons were already present. No excluded contacts. Ordinary visible pictures 440 initially and after reload with 0 mismatched samples, 130 art canvases including 70 icon backdrops. Private initial display 440 with 0 mismatches. New harness allows up to 400 five-ms polls for expected images versus eight in the baseline so visible counts cannot establish a latency improvement. Reload tests use the same browser context. Full installed restart not established.

**E09** · PASS check, lint, builds, package checks, seven cache tests and management.py resume. E07 private offline reload also rendered 440 with 0 wrong samples and 130 canvases. Both E07 fixtures exited successfully. Installed BLOCKED.

**E10** · PASS 44/44 Node tests, type check, lint, both builds, package checks and historical hashes. Rerunning both 500-card scripts on ce7713cd6c7b211e666aa50f571614bd283d4df6041035717e3684e9a65b3fb3. Installed BLOCKED.

**E11** · PASS structural review of eleven feature rows, ten safety steps and four credential boundaries after correcting the row-count assertion. No runtime diff. All proposed cloud tests NOT RUN.

### E12 · E10 packaged fixture rerun
Use npm run build at fe36104, then python tests/coverage.py and python tests/coverage.py private. Tests run on separate loopback origins with synthetic permission prompts and a CSP copied from the manifest. Development ZIP ce7713cd6c7b211e666aa50f571614bd283d4df6041035717e3684e9a65b3fb3. Both projected 500 rows, selected 470 eligible, excluded 30 HTTP URLs and made zero excluded requests. First network attempts yielded 300 saves, 100 pending CDN approvals and 70 no metadata, including 40 embedded icons. Approval yielded 100 additional saves in each. Both dashboards reported 370 full, 70 icon, 30 unavailable, 0 pending and 30 excluded. Distinguish 130 canvas backdrops (70 icons plus 60 art only) from real image coverage. On initial display both produced 500 immediate visuals and 440 visible pictures with no wrong sampled colors or widths. Ordinary first canvas and first cached image appeared at 16 and 235.7 ms, private at 24.3 and 190.7 ms in the scripted traversal. These timings include automation and concurrent workloads, exclude download time and are not benchmark medians. Ordinary offline page reload repeated the totals at 21.3 and 252.5 ms.

Additional checks on this package
- python tests/management.py scanload. A mock endless decoded body claiming length 12 stopped at the scan limit on 500 and 1,000 ordinary rows. A 10 ms UI interval ran 24 and 20 times during scanning. This is evidence of event processing, not a frame budget measurement.
- python tests/management.py live. Pinned canvas replaced after releasing the network latch without reopening the card. python tests/management.py cross verified two-dashboard locks and stale decode rejection.
- python tests/ui.py. Simulated Chromium 156.0.8078.79 core, Free restore receipt with ten authorized rows, downgrade, popup and lock passed. Zero retained retired private node and bound hub weak references after forced collection. Inspected synthetic Website, combined History and relocked Tags screenshots.
- node --test tests/receipt.test.mjs tests/scan.test.mjs. Future restore event uses the existing completion function with mock authority. No live Drive call. Gzip decompression, lower in-flight limit and abort passed.

**E12** · PASS 500 immediate visuals, 440 genuine images including 70 icons, zero wrong samples on both layers before and after request-free reload. Private reload first visual 177.2 ms, first image 470.6 ms. PASS simulated core, cross, live, images, scanload and five receipt and scan tests. No owner collection claims.

**E13** · PASS check, lint, both builds and package checks, 48/48 Node tests covering repeated folder names, invalid ancestors, local midnight, DST, unknown dates and existing regressions.

**E14** · PASS check, lint, node --test tests/charts.test.mjs 5/5. ID and coordinate checks across 32 combinations at 0, 1, 12 and 1000 items. Browser layout interactions NOT RUN.

**E15** · PASS check, lint, both builds, package checks and python tests/graph_ui.py views on development ZIP b251e89c. 32 simulated combinations, retained query, 36 exact IDs, five keyboard focus returns and reload. Narrow screenshots inspected. Full interactive matrix NOT RUN.

**E16** · PASS check, lint, builds, package checks, five chart tests and simulated graph_ui.py views after narrowing an overbroad picker selector that counted the map. Reviewed radial, picker, pulse overview, focused and narrow screenshots.

**E17** · PASS check, lint, dev and Store package checks, two motion tests and python tests/graph_ui.py motion. Simulated freeze, reduced motion, 100 visibility events, settings reload, Off and lock. This was not 100 vault unlock cycles.

## E18 · Recovered tests and clean package reproduction

See [qualification](../QUALIFICATION.md) for clean export commands, checksums, 55 Node results and the simulated embedded-icon smoke scope.

E19 added checks for ZIP CRC, PNG header, popup and worker entry points, and the presence of developer controls only in the developer build. Both package checks passed.

## E20 · Packaged browser diagnostics

Chromium 156.0.8078.79. Run graph_ui.py with motion, views, advanced and dense as separate invocations. All four passed. The concurrent 500-record perf diagnostic recorded 200, 533.3 and 316.6 ms maximum frames. It cannot establish the cause or satisfy the controlled comparator requirement. The developer core run and privacy canary run first timed out while authenticating. The Store core run reached popup authentication and timed out before backup became available. Rerun with scoped authentication selectors and explicit waits.

## E21 · Coverage and performance diagnostics

The ordinary packaged fixture reached 370 full pictures and 70 icons. It displayed all 440 expected pictures and icons before and after simulated offline reload, with zero wrong identities and no excluded URL requests. The private fixture reached the same inventory and rendered all 440 before reload. Both fixtures use synthetic publisher responses with real browser rendering and storage. These checks do not cover a Chrome process restart or traffic to real publishers.

The recovered developer core run and the Store-specific rerun passed. The developer run found zero retained retired private node and hub references after disposal. The privacy canary passed on retry. The 500-record performance script completed 100 mode/drawer cycles with one document and 3,734 listeners both before and after. The two-second idle sample showed zero mutations or frame requests. This is shorter than the required 60-second idle check.

Use `LOCKMARKS_PERF_SIZE=1000 LOCKMARKS_PERF_TRIALS=5 python tests/graph_ui.py perf` to retain every interval above 50 ms. The one-trial 1,000-record diagnostic recorded a maximum 766.6 ms frame and 683.3 ms p95 while other suites were active. Keep the outliers and rerun without overlapping suites before assigning a cause.

Use `LOCKMARKS_PERF_SIZE=500 python tests/graph_ui.py idle-cpu` and repeat with 1000. The default 60-second window sums renderer process CPU normalized to one core. A preliminary three-second 500-record run measured Off 0.66%, Subtle 86.79% and Relaxed 64.76%. Both enabled modes exceeded the five-percentage-point budget in the short diagnostic. The modes remain unqualified.

## E22 · Offline reload, cancellation and migration

Both coverage.py invocations completed with exit 0. The private fixture rendered 440 correct pictures and icons and 500 immediate visuals before and after reload, matching the ordinary fixture. Zero requests to excluded URLs. The management.py races retry passed with all outstanding mock requests accounted for after move, private lock, tier change and page lock. The fixture uses sessionStorage to retain the abort count across full page reload. All 14 local management scenarios passed after the privacy and race retries. The live sample was not run.

Run python tests/upgrade.py from the repository root. Exit 0 on Chromium 156.0.8078.79 with the archived 1.3 developer and E17 Store 1.4 bundles. Same-origin simulation preserved native identity, private access, search tags and new edits through rollback. The installed profile and extension identity are still untested.

## E23 · Owner comparison candidate

Run python tests/coverage.py focused-review and python tests/coverage.py focused-review private. The fixture checks no request before secondary approval, host review after reload, native editorial pixels, a retry that skips successful pictures, and artwork-only display. Full fixture reruns use reload-review. See QUALIFICATION.md for full CPU samples and the distinction between genuine pictures and icons.

## E24 · Responsive editorial discovery

The 21 focused cache, scan and publisher tests passed, including bounded JSON-LD graph discovery and responsive editorial images. Type checking, linting and both package checks passed. The full fixture remains a separate measurement from the responsive-parser unit test.

## E25 · Retry scope and previous picture retention

Run python tests/coverage.py focused-review and the private variant. The generated-card review proposes one eligible record in the focused fixture, excludes one unsafe URL, and issues exactly one request. A subsequent forced HTTP 410 refresh keeps the three full pictures.

E25 passed all 59 Node tests, TypeScript, ESLint and both archive checks. E23 ordinary full-fixture rerun passed after persisted host review and offline reload. The first E23 private attempt timed out at the short authentication assertion. Retried with the same authentication checks and a longer observation window.

## E26 · Handoff verification

Two independent clean E25 exports reproduced both packages byte for byte. The exact E25 Store bundle passed the simulated archived upgrade/rollback harness. See [what remains](../whats-missing.md).

E23 ordinary and private full fixtures completed with exit 0 after durable host review and simulated offline reload. Both rendered 440 correctly identified pictures or icons before and after reload. E25 privacy, cross-dashboard and race cases also returned exit 0.

## E27 · Automatic preview consent
Parent E26 84b695a3df1e9a9f551ab8165abea153f0cb6f41. Owner amendment supersedes HTTPS-only and secondary site review in automatic mode. The 499-row reports (30 then 55 saved, 199 then 206 approvals) predate this path. E26 still required manual approval, excluded HTTP and counted icons among saves. Exact causes for 156 exclusions and 25 HTTP 400 responses cannot be inferred from aggregates.
Settings in src/images.ts opt each layer into an optional HTTP(S) grant. src/cache.ts rotates the rule revision on opt-out without deleting encrypted pictures. Existing rules stay manual. src/publisher.ts checks each host and visible redirect, omits credentials and refuses opaque redirects. No hidden tab capture. Reopen an authorized layer to retry missing pictures. Disable before clearing to prevent future refill.
npm test passed 59. python tests/coverage.py focused-review auto and the private variant passed in extracted Chromium simulation (3 pictures, one metadata miss, one unsafe exclusion, one prompt across re-enable, cached pictures after revocation). Installed Chrome, real recovery rate and redirect compatibility remain open.
97921e9ed09b89297c6cff581e9ff9715fac0c5150a94534ee76fe40a65f7a2e  LockMarks-E27-owner.zip
dda4a8e0cbb88fd1ea0e08d5c3175b0251a42f8c7f487e2136ce964fb4162893  LockMarks-E27-store.zip

## E28 · D6
Chromium 156 simulation. Motion and views passed (32 combinations) during development. Intermediate 750 ms marker updates still missed budget at 500, Off 2.23%, Subtle 10.78% of one renderer core over 60 s each during concurrent checks. The final 3 s staged source passed python tests/graph_ui.py dense-motion including visible drift, drawer freeze, reduced motion and lock. Intermediate diagnostic ZIPs are not delivery candidates.

## E29 · Preview recovery
Node 24, Chromium 156, npm test 63 passed, tsc and lint clean. python tests/coverage.py focused-review auto and private variant passed. The original harness used a CSP-blocked eval predicate. Replaced it with direct Playwright evaluation without changing CSP. Both simulations aborted a held download on opt-out, reused one grant, recovered three of five pictures including a CDN, reported one metadata miss, excluded localhost, then retained cached pictures through disable and revoke. No owner data was available. Both package checks passed.
f476315938c564a96563229de627ce98722a8995f1f600b8a3bdda4e5eb55b00  LockMarks-E29-owner.zip
8501965d2f91c86c005daf86f5d77fa54b260fb3382c91cca8470dc8f703d59b  LockMarks-E29-store.zip

## E30 · Automatic import ordering and D6 diagnostics

Node 24.22.3 and managed Chromium 156.0.8078.79, Linux. All browser results below are extracted-package simulations with synthetic bookmarks, no installed Chrome qualification.

- E29 ordinary 500 failed. Starting the network queue interrupted local import, leaving 34 of 70 icons. E30 awaits local completion before enabling automatic mode. Disabling still cancels immediately.
- npm run check, npm run lint, npm test exited 0. 64 passed, 0 skipped or failed. tests/charts.test.mjs checks dense sets across all 32 combinations at 390/844 and 1366/768 aspects. This verifies finite geometry, unique IDs and layer membership, not visual overlap.
- STORE=1 python tests/ui.py passed E30 core. python tests/upgrade.py passed on E29. VAULT_CYCLES=100 python tests/upgrade.py passed on an intermediate E28 Store build f83a1a31095939e85c7165957d343b57691df74ab8a8bd65f91cfd77ffcac639 with unchanged vault code. The fixture repeatedly unlocked the real encrypted test payload and relocked it via the UI, checked title absence on lock and sampled retired private nodes and bound data via weak references. After forced GC every ten cycles all samples were gone. Reverting the served bundle to 1.3 preserved newer native and vault records.
- Two clean staged exports via git checkout-index and separate npm ci installs produced the same hashes with npm run build and npm run release. python tests/package_check.py and STORE=1 python tests/package_check.py each passed on both. Each ZIP has nine root files. Store excludes the developer tier selector.
- E29 graph code unchanged in E30. LOCKMARKS_PERF_SIZE=500 python tests/graph_ui.py idle-cpu and the 1000 variant passed. Renderer CPU normalized to one core. Concurrent cloud activity and multiple independent browser processes limit comparability. The 750 ms intermediate failed (500 Subtle +8.55, Relaxed +10.29). After limiting updates to once every three seconds the largest delta across the four enabled measurements was +3.03. Off remains the default.

| Rows | Off | Subtle | Relaxed |
|---:|---:|---:|---:|
| 500 | 2.05% over 60.04 s | 1.55% over 60.08 s | 2.31% over 60.14 s |
| 1000 | 1.75% over 60.05 s | 4.78% over 60.30 s | 3.45% over 60.08 s |

947875db2bc41832a88f5a2ba3c219e1c32d7fce46db0adc90f781389a3521f0  LockMarks-E30-owner.zip
04351de75af64f83154196d2134cf7ca9ddbd6ff1f314343d95e314c1b6b93a2  LockMarks-E30-store.zip

E30 python tests/coverage.py focused-review auto and private variant exited 0. python tests/graph_ui.py inactive STATE exited 0 for Off, hidden, reduced and locked. Each 60-second sample after settling saw zero observed DOM mutations, animation frame requests and dense motion timer ticks. Hidden uses a simulated document visibility event. The E30 ordinary automatic run counted 370 website pictures (74% of all 500), 70 icons and 60 artwork-only fallbacks. The 30 policy exclusions are included in the 60. The 70 missing-metadata attempts include 40 records with imported icons. This fixture provides exactly 370 genuine pictures. It cannot validate 80% real recovery.

## E31 · Recovery, relock and drag

E30 owner archive at 7f798cb9fe2ce130c7f8302cbdb940092e5d443a. python tests/coverage.py auto and python tests/coverage.py auto private both exited 0. Each fixture reported 370 genuine, 70 icons, 60 artwork-only, 30 exclusions, 30 eligible misses, 0 approval skips, 0 screenshots. Before and after simulated offline reload each layer rendered 500 immediate visuals and 440 matching cached images with 0 wrong pixels or dimensions. No post-reload publisher requests. The 130 cards with an artwork element include 70 that also show an icon. All 500 remain in the denominator. No change to image code in E31.

E30 LOCKMARKS_PERF_SIZE=500 LOCKMARKS_PERF_TRIALS=5 python tests/graph_ui.py perf and the 1000 variant measured median pointer feedback of 65.6 and 134.4 ms. The latter exceeds 100 ms. The test harness now uses direct page evaluation to avoid the Playwright string predicate that triggered CSP errors in coverage testing. Browser CSP was unchanged.

E31 npm run check and npm run lint passed. python tests/graph_ui.py dense-drag passed at 500 and 1,000 rows. Verified camera stability, pointer alignment during drag, leaf and parent transforms and finite coordinates on release. python tests/coverage.py focused-review auto private lock-auto passed on E31. All held requests aborted on lock with no subsequent contacts or private test title in the DOM during the observation.

Both E31 archives matched in two independent clean staged builds using npm ci and the package checks.

d777961ed1f2be09975ef9fe4469804b9d696cb13544cd96e62f17d38fc1fc9a  LockMarks-E31-owner.zip
947a5ad690b84285dcba4b18a4a27a61339d5856f3aa0d573c6f49f065cb879c  LockMarks-E31-store.zip

## E32 · D6 comparison on E31

Tested source and archives [998b80f85ee02adafb009ea13d5e9c1c30b5ce72](https://github.com/thanks-cohn/Lockmarks/commit/998b80f85ee02adafb009ea13d5e9c1c30b5ce72). See [results](graph/E31-results.md), [raw comparison trials](graph/E31-comparison.jsonl) and [earlier lifecycle samples](graph/E30-lifecycle.txt).

Use Python with Playwright and Chromium 156.0.8078.79. Run `npm run build`, then `python -u tests/compare.py > /tmp/lockmarks-comparison.log` and `python tests/compare_summary.py < /tmp/lockmarks-comparison.log`. Both commands exited 0. The comparison script measures, and the report identifies failures. Exit 0 means all samples were collected. It does not establish that thresholds passed.

Five rounds at each size rotated the starting mode across 1.2, 1.3, E31 Off, Subtle and Relaxed. The two historical ZIPs are hash-checked. Each trial used a new browser context, warm-up, then one measured load in a 1366×768 viewport, search, drawer submission, synthetic drag and five seconds of pan and wheel input. The browser is headless and the CPU is shared. No installed extension, physical low-end machine, network or real owner data was involved. Readiness begins when the synthetic bookmark API supplies its data. It excludes password entry and installation. The measured samples are Free Map only.

Five trials cannot establish a reliable population tail. Pointer p95 is the largest of the five samples. At 1,000 rows, E31 Off median pointer feedback was 108 ms versus 127.8 ms in 1.3 and 134.4 ms in the separate E30 diagnostic. These are different runs. No causal attribution is implied. The 100 ms p95 target failed across all three E31 modes at 1,000. Subtle trial five recorded a 216.6 ms frame. Preserve this outlier irrespective of replay results.

The E30 lifecycle runs ended with one document, no animation requests or observed changes over the final two seconds, +32 nodes and unchanged listener count at 500, +55 nodes and +7 listeners at 1,000. Some other checks ran during the lifecycle loops. Repeat with heap snapshots before diagnosing retained objects. The separate encrypted-vault weak-reference test is narrower.

Three [diagnostic replays](graph/E31-replay.jsonl) with `python tests/compare.py --trace-subtle` exited 0. The worst pan interval in each replay was 66.7 ms. Chromium Long Animation Frames observed a separate 304.7 ms frame in replay one across the broader interaction sequence, with 290 ms of script time and 57 ms forced layout. These counters can overlap and include test activity. The original stalled frame was not instrumented and cannot be attributed to that event. Investigate script and layout timing on target hardware. Do not discard the original 216.6 ms result.

Both `python tests/upgrade.py` and `STORE=1 python tests/ui.py` exited 0 on the exact E31 Store ZIP. Same-origin simulated upgrade and rollback preserved both newer native and vault edits. This does not test extension identity or an installed profile.
