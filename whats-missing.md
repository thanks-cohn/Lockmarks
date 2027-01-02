# LockMarks Phase 1.4 handoff

**Production verdict: PARTIAL — HOLD.** The E25 candidate is available for owner comparison. Source and package commit: [871a337a876c149df14e417b0e422f2c10588da2](https://github.com/thanks-cohn/Lockmarks/commit/871a337a876c149df14e417b0e422f2c10588da2), on `phase-1.4-stabilization-ambient-motion`. E17, E23 and E24 archives remain preserved at their checkpoints. See the [qualification matrix](QUALIFICATION.md), [test commands](docs/TESTING.md) and [Store draft](STORE.md).

## What passed

- E25 passed 59 Node tests, TypeScript, ESLint, both package checks, both focused preview browser fixtures, the privacy canary, cross-dashboard simulation and concurrent cancellation. Two independent clean exports reproduced both E25 ZIPs byte for byte. The exact Store bundle passed simulated 1.3 → 1.4 → 1.3 upgrade and rollback with new edits retained.
- E23 added review of discovered image hosts after reload, private encryption for the review list, separate skip reasons, bounded editorial discovery and a preview source preference. E24 added structured and responsive discovery. E25 narrowed generated-card retries to unresolved cards. Both E25 focused fixtures verified that failed refreshes preserve all three previously recovered full pictures.
- In the 500-record fixture, E23 ordinary rendered 440 correctly identified pictures or icons both before and after simulated offline reload. The E23 private retry also rendered all 440 correctly before and after offline reload. E22 had already passed the offline reload on both layers with its earlier package. No excluded URLs were contacted in the passing fixture runs.
- Graph layout and grouping passed the 32-combination fixture, dense search and pointer checks. Motion smoke passed reduced-motion, freeze, Off and lock. The 500- and 1,000-record performance diagnostics finished 100 mode/drawer cycles and a two-second idle check.

## What remains

| Priority | State | Missing work |
|---|---|---|
| Owner genuine coverage | **Unverified** | E17 owner's 30 saved, 292 failed and 177 skipped are historical. The 199 approvals were failure reasons and the old skip total was undifferentiated. E25 adds durable review and skip categories. On a representative retained collection, rerun with explicit first-party and image-host approval. Record genuine website pictures separately from icons, artwork and webpage captures. The synthetic fixture recovered 370 genuine pictures of 470 eligible (78.7%) plus 70 icons. The 80% genuine target has not been demonstrated. |
| Authentic source breadth | **Partial** | Site metadata, direct supported raster images and bounded editorial markup work. Some HTTP denials, hidden redirects, unsupported formats, oversized images and unavailable publisher content still prevent retrieval. No screenshot workflow or manual image-selection UI was implemented. There is no safe, qualified background capture workflow in the current permission model. Declared ad and tracking heuristics are imperfect. |
| Ambient motion and frames | **Failed budget** | The two 60-second samples showed Off/Subtle/Relaxed at 1.31/157.48/148.87% of one core for 500 rows and 2.88/149.92/181.95% for 1,000 rows. Enabled modes exceed the five-percentage-point budget. Off remains default. The five-trial 500-record diagnostic still recorded a 333.3 ms frame. Isolate render and paint costs, implement a bounded repair and rerun the same-fixture comparators. |
| Full graph and lifetime gates | **Partial** | Repeat all layouts and groupings across all mandated edge fixtures. Measure the appendix's per-layout comparisons, CPU and memory on comparable low-end hardware. Complete the 60-second inactive-state checks and 100 real lock/unlock lifecycle cycles. Keep raw outliers and attribute stalls with traces. |
| Installed Chrome | **Blocked here** | Managed Chromium rejected unpacked extensions. On a permitted unsynced Chrome profile, run the exact Store ZIP offline and online as required. Verify native bookmark identity/order, toolbar and context-menu capture, worker suspension, privacy canaries and access scopes, permission denial and revocation, real offline restart and cache persistence, vault backup and restore, same-identity upgrade and safe rollback. Simulations remain separate. |
| Transfers and recovery | **Partial** | Node and packaged UI cover core behavior and representative failures. Complete the full installed transfer fault-boundary matrix and confirm recovery in a fresh offline Chrome profile. Preserve edits created after upgrade when rehearsing rollback. |
| Chrome Store materials | **Owner inputs pending** | Confirm public privacy policy URL, support contact, distribution choices and listing details. Capture installed synthetic screenshots and prepare approved promotional assets. Store qualification remains on hold. |
| Phase 2 | **Design only** | Preserve the Drive AppData and recovery design. Live services, billing, deployment, merge, publication and submission remain outside this campaign. |

## Owner comparison steps

1. Back up the private vault and test in a permitted disposable Chrome profile. Extract `LockMarks-dev-1.4.zip` and load its manifest directory through Chrome's **Load unpacked**.
2. In **Settings → Bookmark preview images**, select **Prefer website images** and **Retry generated cards**, then **Review sites**. Approve the intended HTTPS destinations. Review and approve additional image hosts separately. You can defer host review and return after reload.
3. Use the same input collection where practicable. Record **Website pictures**, **Webpage thumbnails**, **Favicons**, **Generated artwork fallback**, and each skip category. Record a second observation after an offline restart. Share aggregate counts and clearly separate E17 and E25 results.

## Package checksums

```
d2b4ff8fc5b34e6f8cceeae50d5c7607a28ca548044b773ef3a804f45b30dfca  LockMarks-dev-1.4.zip
a1baa3ceccc1269503ee81f03ef144b3d0028c2f89584dbaee7430a8055cb154  LockMarks-1.4.0-Chrome-Store.zip
```
