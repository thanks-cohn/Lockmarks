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
