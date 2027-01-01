# Phase 1.1 verification
Use npm run build then python tests/ui.py with LockMarks-dev-1.1.zip only. Historical Phase 1 commands below apply to the old checkout.

# Verification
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

**G01** · Baseline reproduced. New package byte check PASS 59edac03. D3 integration and UI migration pending. Installed checks BLOCKED.

**G02** · node --test tests/layout.test.mjs 3 PASS and type check PASS. Packaged browser and installed checks pending.

**G03** · Type check and lint PASS. First-pass synthetic Website fit reached 0.829. Build b3f3782b includes eleven D3 packages. Full packaged checks pending.

Run python tests/ui.py for storage and authorization, python tests/graph_ui.py for pointer and drawer checks and python tests/graph_ui.py perf for performance. These programs require the exact 1.1 ZIP and matching dist. They print the archive hash. The measured load interval starts at the simulated tree response and ends two frames after SVG data binding. Latencies use two frame callbacks. Settling uses the last SVG mutation. The five-second animation samples requestAnimationFrame intervals during scripted pan and wheel events. Separate pointer tests use Playwright mouse input. See docs/graph/first-profile.txt for raw initial measurements.

**G04** · Packaged simulated UI and stress tests PASS b3f3782b. Initial performance below FPS target. Idle zero redraws and one world. Installed BLOCKED.

**G05** · 37516775 simulated privacy, lint and types PASS. Second profile 49.84 median FPS with 4 median stalls over 50 ms. Idle PASS. Installed BLOCKED.

**G06** · 3e152965 packaged graph suite PASS. Profile medians 200.5 ms usable, 34.8 ms map search, 33.2 ms drawer search, 56.2 ms feedback and 680.7 ms settling. Installed BLOCKED.
