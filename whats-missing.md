# LockMarks Phase 1.4 handoff

**Production hold.** Compare [E31 owner](LockMarks-E31-owner.zip) and keep [E31 Store](LockMarks-E31-store.zip) separate. [Qualification and limitations](QUALIFICATION.md) · [Evidence](docs/TESTING.md)

## What passed

- E31 passed the dense drag coordinate and private lock tests. Two independent clean builds matched both archives. The [50 Free Map trials](docs/graph/E31-results.md) passed relative FPS. Pointer p95 failed at 1,000 records, and one pan interval exceeded 200 ms. A separate replay recorded a 304.7 ms long animation frame.


- E30 passed 64 Node tests, TypeScript, lint, both focused consent and cancellation simulations, two clean archive reproductions, Store core simulation, four inactive-state checks and dense geometry assertions. Full results and historical failures are in [testing](docs/TESTING.md).

### Historical checkpoints

- E25 passed 59 Node tests, TypeScript, ESLint, both package checks, both focused preview browser fixtures, the privacy canary, cross-dashboard simulation and concurrent cancellation. Two independent clean exports reproduced both E25 ZIPs byte for byte. The exact Store bundle passed simulated 1.3 → 1.4 → 1.3 upgrade and rollback with new edits retained.
- E23 added review of discovered image hosts after reload, private encryption for the review list, separate skip reasons, bounded editorial discovery and a preview source preference. E24 added structured and responsive discovery. E25 narrowed generated-card retries to unresolved cards. Both E25 focused fixtures verified that failed refreshes preserve all three previously recovered full pictures.
- In the 500-record fixture, E23 ordinary rendered 440 correctly identified pictures or icons both before and after simulated offline reload. The E23 private retry also rendered all 440 correctly before and after offline reload. E22 had already passed the offline reload on both layers with its earlier package. No excluded URLs were contacted in the passing fixture runs.
- Graph layout and grouping passed the 32-combination fixture, dense search and pointer checks. Motion smoke passed reduced-motion, freeze, Off and lock. The 500- and 1,000-record performance diagnostics finished 100 mode/drawer cycles and a two-second idle check.

## What remains

| Priority | State | Missing work |
|---|---|---|
| Owner genuine coverage | **Unverified** | No owner collection was provided. E17 reported 30 saved, 292 failed, 177 skipped and 199 approvals. The later run had 55 saved, 288 failed, 156 skipped and 206 approvals. Saved may include icons. The 25 HTTP 400, 26 missing metadata and five format errors cannot be individually attributed from totals. |
| Authentic sources | **Partial** | Automatic HTTP(S) and CDN consent is per layer. Inspected redirects are followed. Chrome opaque redirects, client-rendered pages, login walls, unsafe links, unsupported images and resource ceilings still limit recovery. No live screenshot capture. Inspect the individual reasons in Settings. |
| Ambient motion and frames | **Partial** | Dense graphs now move up to eight markers in small steps instead of repainting the whole graph. Full comparative frame budgets remain open. Off remains default. |
| Graph and lifetime | **Partial** | Verify installed drag, keyboard, narrow view, clipping, filters, lock during transitions, memory and 100 lifecycle cycles under real extension suspension. Run the low-end hardware comparisons. |
| Installed Chrome | **Blocked here** | Managed Chromium rejected unpacked extensions. On a permitted unsynced Chrome profile, run the exact Store ZIP offline and online as required. Verify native bookmark identity/order, toolbar and context-menu capture, worker suspension, privacy canaries and access scopes, permission denial and revocation, real offline restart and cache persistence, vault backup and restore, same-identity upgrade and safe rollback. Simulations remain separate. |
| Transfers and recovery | **Partial** | Node and packaged UI cover core behavior and representative failures. Complete the full installed transfer fault-boundary matrix and confirm recovery in a fresh offline Chrome profile. Preserve edits created after upgrade when rehearsing rollback. |
| Chrome Store materials | **Owner inputs pending** | Confirm public privacy policy URL, support contact, distribution choices and listing details. Capture installed synthetic screenshots and prepare approved promotional assets. Store qualification remains on hold. |
| Phase 2 | **Design only** | Preserve the Drive AppData and recovery design. Live services, billing, deployment, merge, publication and submission remain outside this campaign. |

## Owner comparison steps

1. Export and verify an encrypted backup. Keep the old installation intact. In a permitted disposable unsynced Chrome profile, extract the owner ZIP, then choose Developer mode and Load unpacked in chrome://extensions. Select the directory containing manifest.json. Keep real private data out of diagnostic screenshots and logs.
2. Start with a synthetic collection. In Settings → Bookmark preview images choose Prefer website images, turn off text-only, then enable automatic recovery for Layer 1. Approve HTTP and HTTPS only if comfortable contacting those destinations. Keep the dashboard open. No CDN approval should follow. Unlock private separately and repeat with synthetic private records. Lock during an attempt and verify private details disappear.
3. Repeat on the same authorized collection. Note the total, website pictures, icons, artwork, policy exclusions and individual reasons. Exclusions and failures overlap the artwork or icon groups. Divide genuine pictures by the full total. For 499 bookmarks, 400 genuine pictures reach 80%. Report only aggregates. Try larger page scanning and Retry generated cards, then log both observations.
4. Switch off mid-run. Verify requests stop and cached images survive an offline restart. Re-enable with the existing grant and check no second prompt appears. Test the separate Clear and Revoke controls last. Clearing deletes thumbnails. Revoking applies to both layers. Avoid uninstalling an existing extension to roll back. Restore a verified encrypted backup into a separate installation and compare records before retiring anything.

## Package checksums

```
d777961ed1f2be09975ef9fe4469804b9d696cb13544cd96e62f17d38fc1fc9a  LockMarks-E31-owner.zip
947a5ad690b84285dcba4b18a4a27a61339d5856f3aa0d573c6f49f065cb879c  LockMarks-E31-store.zip
```
