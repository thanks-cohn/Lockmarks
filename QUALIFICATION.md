# LockMarks Phase 1.4 qualification

**Verdict: PARTIAL — HOLD.** Package evidence below applies to E17 (`5bc7a151bef1e7c1bd02861f1653b960fe03321a`). See the [original requirements](docs/LockMarks-Phase-1-Completion.md) and [audit](docs/PHASE-1.4-AUDIT.md).

| Gate | Result and evidence | Remaining acceptance |
|---|---|---|
| A Audit | PASS checkpoint recovery and action inventory. | Continue reconciling documented acceptance gaps with the code. |
| B Boundaries | PASS separate local developer and Store builds. Phase 2 stays design-only. | Owner must complete release acceptance before any submission. |
| P0 Baseline | PASS reproduced historical test evidence in E03. 120/470 cached on 1.3 and 107/470 appeared after reload in the short display window. | Historical timing cannot establish the cause on an owner's real library. |
| P1 Receipt | PASS simulated confirmed-record import and restore receipt, Later and embedded icon smoke on both layers. | Installed import and restore grant prompts. |
| P2 Picture selection | PASS synthetic same-origin, CDN review, direct image, large HTML, broken first choice and icon cases on both layers. | Consented external sample unavailable. Hidden redirect destinations remain unsupported. |
| P3 Queue | PASS simulated pause, resume, cancel, scope review and held-request abort across record move, vault lock, tier change and page lock. | Installed permission behavior and broader concurrent-dashboard scheduling validation. |
| P4 Coverage | PASS both simulated layers showed 440 of 470 eligible pictures and icons (93.6%) before and after reload. Each reached 370 full, 70 icons, 30 unavailable and 30 excluded. Zero wrong identities and no requests to excluded URLs. | Verify identical coverage evidence after an installed Chrome process restart with adequate entitlement and storage. |
| P5 Larger pages | Scan limit and scan behavior covered in the Node suite. | Browser cancellation, 500/1,000-row performance and native permission checks. |
| P6 Offline visuals | PASS simulated embedded icon, generated fallback and text-only smoke on both layers. | Verify full rendered fixture offline after browser restart. |
| C Graph layouts and grouping | Simulated motion smoke, all 32 combinations on 36 records, 500 paired domains and 500/1,000-record search passed. | Full graph matrix and interaction results, eligible hardware and 100 lock transitions. |
| D1 Installed offline | BLOCKED by administrator policy for unpacked extensions. | Install exact Store ZIP in permitted unsynced Chrome with network disabled and exercise toolbar, context menu, graph, transfer and worker restart. |
| D2 Privacy | Node service denial and stale session tests and simulated privacy canary passed. | Installed canary and accessibility inspection after lock. |
| D3 Transfers | Node restart, reverse transfer, quotas and competing edits passed. Simulated concurrent fetch cancellation on move, vault lock, tier change and page lock passed. | Every documented fault boundary and installed Chrome behavior. |
| D4 Recovery | Node encrypted export, corruption, replacement, password rotation and restore passed. Archived 1.3 to Store 1.4 simulated upgrade and rollback preserved tagged records and new edits. | Clean offline Chrome restore and rollback rehearsal preserving newer edits. |
| D5 Network | Synthetic two-layer coverage, isolated consents and concurrent cancellation passed. | Installed platform permission, revoke and late-write tests. |
| D6 Performance | FAIL concurrent diagnostic exceeded the 200 ms investigation threshold (533.3 ms at 500 rows and 766.6 ms at 1,000 rows). A short CPU diagnostic also exceeded budget for both enabled modes. Attribution and controlled comparison pending. | 500/1,000 rows, same-fixture layout and motion baselines, CPU, memory, 100 cycles and comparable low-end hardware. |
| E1 Store packaging | PASS separate DEV false candidate, MV3/1.4.0, root entries, local code, license file, CRCs and no required host access. | Install exact Store candidate. |
| E2 Reproducibility | PASS package checks, two independent clean reproductions and digest agreement with both fetched E19 archives. | Complete remaining performance and installed suites. |
| E3 Installed Store build | BLOCKED by managed browser policy. | Fresh install, same-identity upgrade, recovery and rollback on permitted Chrome. |
| E4 Listing | [Draft](STORE.md). Official publishing and policy pages reviewed. | Owner support contact, public privacy policy URL, distribution choices and qualified synthetic assets. |
| E5 Handoff | PARTIAL report and checksums delivered. | All red and blocked gates must clear before submission. |
| Appendix 7–8 | Phase 2 design remains in [PHASE-2-DESIGN.md](docs/PHASE-2-DESIGN.md). | Keep live services out of Phase 1.4. |

## Reproduced packages
The package checker tests ZIP CRCs, the PNG signature, manifest entry points and developer-tier UI isolation. The Store bundle excludes the developer control.

In two separate directories extracted with `git archive`, run `npm ci`, `npm run build`, `python tests/package_check.py`, `npm run release` and `STORE=1 python tests/package_check.py`. Both outputs matched the preserved E17 delivery byte for byte in each run. Manifest V3 version 1.4.0, nine expected root entries, required permissions, optional HTTPS hosts and extracted bytes passed. All four historical archive digests match the audit inventory.

```
4e054317fdb7303e905cd79d70e9b70223e51375a21fe319388e0152a12483d8  LockMarks-dev-1.4.zip
2aebb128d9b963741c495db8f8dff015ae2cb7b6d39ad1893c4b0bc53e4c05ae  LockMarks-1.4.0-Chrome-Store.zip
```

`npm run check`, `npm run lint` and `npm test` passed at E17. Node tests reported 55 passed, zero failed or skipped. For the embedded icon smoke use `python tests/coverage.py receipt offline` and `python tests/coverage.py private receipt offline`. This path does not exercise publisher download.

## Owner acceptance in a permitted Chrome profile

1. Use a disposable, unsynced Chrome profile with synthetic data. Extract the Store candidate and load the directory containing the root manifest via `chrome://extensions`. Record Chrome version, package SHA and extension ID. Keep the extracted directory path stable during upgrade and rollback.
2. Start offline. Set independent passwords, capture through toolbar and context menu, then edit, tag, search and move records both ways. Compare IDs, titles, URLs, folder destinations, ordering and tags with the expected data. Reopen the dashboard, restart Chrome and repeat after worker suspension.
3. Lock each scope separately. Look for private title, path, image and tag canaries in the DOM, accessibility tree, preview, suggestion and storage surfaces. Exercise wrong passwords, rotation, inactivity and a second dashboard. Confirm stale review and preview actions cannot access the old session.
4. Export and verify recovery into a clean offline profile. Compare exact restored records, including hidden entries. Try wrong passwords, damaged backups and canceled replacement against a populated destination. Preserve a fresh backup before rehearsal. Rehearse same-identity upgrade and rollback as described in the [engineering appendix](docs/LockMarks-Phase-1-Completion.md#rollback-rehearsal). Preserve edits made after initial upgrade.
5. With network available, approve a single synthetic source, deny the secondary host, then approve it separately. Revoke it and clear private images while a download is held. Inspect actual requests and verify no late writes. Return offline, restart Chrome and verify cached pictures for both layers with fallback and text-only behavior.
6. Retain proof of the exact installed package, synthetic input, pass or failure and recovery result. Keep the candidate on hold while any required gate remains open.

## E23 owner feedback and authentic image recovery

The E17 owner collection reported 30 saved, 292 failed, and 177 skipped. The 199 approval-needed failures are a failure reason within that run. The receipt did not separate full pictures from icons among the 30 saves or enumerate the reasons for the 177 skips. E18–E22 changed checks and documentation. Their packages reproduced E17, so those checkpoints did not repair the owner-observed preview behavior.

E23 retains discovered image hosts for explicit later review and encrypts the private layer's review under its existing vault keys. Review still requires the bookmarked origin to be authorized and the additional host to be approved separately. Reports distinguish policy exclusions, missing site approval, outside-batch rows and retained cache entries. For already completed collections, retry generated cards to preserve existing full pictures while attempting icon-only or artwork cards again.

The previous 500-record synthetic figure of 440/470 included 70 icons. The genuine website-picture count was 370/470 (78.7%). The fixture deliberately includes 30 unavailable pages and 70 icon-only bookmarks. Report the denominator and those categories separately for every owner run. A representative real-library 80% result remains unverified.

Safe page-body discovery evaluates bounded editorial candidates and checks actual decoded dimensions before storing. Inspected redirects resolve relative links against the verified final page. Hidden redirect targets, login, server denials, missing content, unsupported formats and resource limits can still prevent recovery. Background screenshots are unavailable under the approved extension workflow. No capture or manual-image selection UI is present. Existing full pictures survive failed refresh and icon fallbacks. The settings preference controls what the card displays and pauses automatic retrieval while showing only artwork.

For a comparison, back up any private vault first. Install the E23 developer ZIP in a permitted test profile, choose Prefer website images, then Settings → Bookmark preview images → Retry generated cards → Review sites. Review the proposed first-party sites, then separately use Review additional image hosts. Record the per-layer website picture, webpage thumbnail, favicon and artwork figures and the skip breakdown. Reload and repeat the host review if you deferred it. Use the same collection and record policy exclusions separately.

## Ambient motion CPU evidence

60-second renderer CPU, normalized to one core

| Bookmarks | Off | Subtle | Relaxed |
|---:|---:|---:|---:|
| 500 | 1.31% | 157.48% | 148.87% |
| 1,000 | 2.88% | 149.92% | 181.95% |

Both enabled modes failed the allowed increase of five percentage points. A five-trial 500-record run also produced frames above 200 ms. Off is the default. Per-layout comparisons, low-end hardware, stall attribution and installed Chrome qualification remain open.

## E23 owner comparison packages

These are the E23 developer and Store candidates. The original E17 archives remain available from their earlier commit and delivery directory. The E23 type check, lint, package verification and 58 Node tests passed. Installed Chrome and a representative genuine-coverage result are pending.

```
3ebd3736470b1bd109e5bec4e163463e84587e48772a816995de8c7acc01f129  LockMarks-dev-1.4.zip
3ebdac41ec684e2ca3ff0d558416d692d3f2bb275d5d5992840e969479593c88  LockMarks-1.4.0-Chrome-Store.zip
```

## E24 candidate archives

E24 adds bounded structured graph and responsive editorial image discovery. Type checking, lint and 21 focused tests passed. The files below are fresh E24 packages. E17 and E23 deliveries remain preserved.

```
1ba70ccf8279510247653c1d83770eab90a4ab81701fac203ec3d48207646f55  LockMarks-dev-1.4.zip
a53a10fd43646c49623298a695cc48a9219f9ac42567d4723526dbb692392936  LockMarks-1.4.0-Chrome-Store.zip
```

## E25 owner comparison

E25 limits Retry generated cards to bookmarks without a cached full website picture before showing site selection. It also avoids re-reading successful images during that retry. Passive hydration of the review list updates only the current dashboard. Failed refreshes leave previously recovered genuine pictures cached.

```
d2b4ff8fc5b34e6f8cceeae50d5c7607a28ca548044b773ef3a804f45b30dfca  LockMarks-dev-1.4.zip
a1baa3ceccc1269503ee81f03ef144b3d0028c2f89584dbaee7430a8055cb154  LockMarks-1.4.0-Chrome-Store.zip
```
