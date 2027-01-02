# LockMarks! | Phase 1 completion request
## Local product, graph layouts and Chrome Web Store readiness

**For Codex when assigned for implementation.** Work only in thanks-cohn/Lockmarks on phase-1.4-stabilization-ambient-motion. Finish a local product that can be submitted independently. Stop before upload, merge, deployment or publication. This is a requirements document. All release checks remain to be executed.

This directive governs scope, priority and completion. The original Phase 1.4 request is preserved below as an engineering appendix. Retain its safeguards, test budgets, documentation, checkpoints and design-only deliverables. Its development ZIP is an intermediate milestone. The phase ends only at the Store gate below. Historical instructions naming 1.3 as the write target or requiring live two-device sync at the next kickoff are superseded for this phase.

**Execution order** — A, B, P, C, D, E. Refer to the engineering appendix by section number. Preserve the existing 1.3 history. Phase 2 design only. No live billing or publication.

## A. Audit and first checkpoint

GitHub comparison on January 2, 2027 showed zero differences from [761d0ef](https://github.com/thanks-cohn/Lockmarks/commit/761d0ef2b8892cdfefa8ace1fb8e1987a91d162c). The prior tested source was 0311c8b, distinct from the handoff. This is a static review. Historical 33 Node passes and browser simulations cannot certify the installed product.

| Evidence at that revision | Consequence and required action |
|---|---|
| AGENTS.md and CODEX-REQUEST.md still specify 1.3. docs/CODEX-LATEST-REQUEST.md covers image management. STATUS.md reports partial qualification. | Verify ancestry and preserve remote advances. Archive historical briefs, point all current instructions to this request and update resume commands first. Preserve the canceled external launcher decision. |
| build.mjs lines 12–40 and 81–82 emit 1.3.0. Only the dev path creates a ZIP. | Hash archives before builds. Run historical builds in disposable copies. Isolate dev and release outputs, update package, lockfile, generated manifest and tests together. |
| src/ui.ts around 562 offers Website, Tags and History. src/layout.ts arrange chooses membership and geometry together. | Separate grouping from layout. Keep the familiar map as the migration default. Add folder grouping with real ancestry. |
| src/graph.ts around 607–609 runs 26 or 42 synchronous ticks. Lines 401–445 also tick during gestures. | Instrument setup, simulation, geometry, labels, rendering and input separately. These are leads, not a diagnosis of the 449.9 ms frame. |
| src/layout.ts formats saved dates with UTC ISO slices. src/ui.ts around 689 also formats dates. Search uses local days. | Test local midnight, DST, unknown timestamps and month boundaries. Use one documented local calendar rule for display and search. Never show the unknown-date sentinel as a real year. Preserve timestamps. |
| src/service.ts around 263 and 338 already records pending transfers. src/model.ts around 96–98 maintains ten slots. | Extend and test the existing journals and tier rules. Chrome changes and local writes can fail independently. Do not replace working vault code or add a second ledger. |

Run the appendix onboarding. Create a matrix with each visible action, entry point, handler, storage owner, success, cancellation, error, restart and test ID. Include popup, right-click, dashboard, list, graph, dialogs, settings and keyboard. Repair disconnected paths. Remove dead release controls. Record decisions and incremental evidence on this branch only.

## B. Scope and product boundaries

1. Phase 1 ships a fully usable local Free build. Preserve both passwords, genuine encrypted Layer 2, ten private bookmarks and ten tags per layer on Free, and development-only Plus simulations. This is the compatibility default pending any explicit tier redesign. Never convert encrypted records to plaintext on downgrade. Allow password-authenticated backup and recovery of all existing private data including overflow. Never require payment to retrieve prior data. No purchase prompts or unavailable cloud buttons.
2. Phase 2 adds optional Google Drive AppData. Deliver only the appendix blueprint now. Phase 3 adapts ReDown and DearPaint patterns for Stripe and Supabase at USD 3.99 per year, automatically renewing annually. No live OAuth, sync, evacuation, licensing, billing, telemetry, server dependency or new permissions in Phase 1.
3. Carry the eleven historical capabilities into a traceability table. Qualify existing hierarchy, tags, saved-date timeline, Layer 2 and local settings now. Keep Smart Collections, Relationship Discovery, Duplicate Discovery, named Graph Workspaces, durable manual node positioning and Command Palette as separate future work. Preserve current dragging and grouping. The eight layouts below are the approved scope of this proposed graph expansion. Do not silently add unrelated features or require future sync for local completion.

## P. Preview cards | Mandatory before layout expansion

This section replaces the separate Preview Repair amendment and controls D5. Resolve instructions and isolate builds first. Capture historical baseline before changes. Then complete P before new graph work. Reuse existing import, service, queue, publisher, cache and card modules. Do not introduce an external preview service.

**P0 · Baseline.** The reported 10 images out of 500 is an owner observation. Do not assume a ten-image cap. Record eligible rows, approved origins, attempts, parsed candidates, downloads, writes, evictions, reads and visible results separately. Compare old and new builds with identical inputs. Verify the dashboard-only queue is available from the import receipt, that re-rendering cannot cancel a batch silently and that a visible card updates after a cache write. Report the first failed stage per record without logging private content.

### P1. Offer previews at completion

After a committed HTML import or local vault restore, show a nonblocking receipt with exact successful records and a **Get preview images** action. Offer **This import**, **All missing** and **Refresh all**. Include **Later**. Expose the same choices at Settings → Bookmark preview images at any time. For partial imports target only confirmed records. Never repeat the import to acquire images. Pass committed IDs through the existing service and resolve them against current authorization. Do not restrict jobs to visible dots, current filters or the first ten rows. Show separate counts for eligible, locked or unavailable scope without revealing private inventory while locked. Respect existing Free and Plus rules.

A single confirmation starts the batch after site selection and required browser permission prompts. Include Select all eligible and exclusions. Explain that visiting bookmarked sites and image hosts may disclose IP and activity. Allow cancellation. Keep automatic retrieval off by default and independent by layer. Offer an explicit automatic option for newly imported records on approved sites. Never initiate unapproved visits. Offline import must finish normally and offer retry when online.

Phase 2 must call the same completion action after a verified Drive AppData restore. Do not implement OAuth now. Test the interface with a synthetic restore event. Do not transfer browser permissions, assume Drive contains pictures, or fetch private images before local unlock and consent.

### P2. Recover the best available picture

- Use valid existing local thumbnails first. Where the file includes image bytes, validate size, signature, dimensions and decode, downsample locally and attach to committed IDs. Support safe embedded raster ICON values offline. Treat icons as fallbacks, never as full page previews. Treat ICON_URI as a potential remote source requiring approval. Missing or malformed image data must never invalidate a good bookmark.
- Support direct raster image bookmarks. For HTML, read a bounded head even on large pages, stop early at head completion, and cancel the remaining stream. Retain resource ceilings. Collect multiple Open Graph and Twitter candidates, image_src and bounded structured image metadata. Resolve relative paths safely. Ignore malformed candidates individually. Try the next eligible candidate on failure. Consider a clearly identified article hero before the fallback icon. Never execute page scripts or inject fetched markup.
- Permit separately approved HTTPS image hosts including publisher CDNs. Batch discovered origins for user review with a user-initiated approval action. Continue independent jobs while approval is pending. Recheck permission, layer consent, session and URL policy at every request and commit. Never grant all HTTPS by default. Permit a bounded redirect chain only where the next destination can be inspected and authorized before contact. If Chrome hides a redirect target, report it as blocked. Never blindly follow redirects. Preserve local-address, sensitive-link and unsafe-scheme exclusions, omitted credentials, no referrer and image validation. Do not bypass login, access controls or site restrictions.
- When no large image exists, try safe embedded icons and approved site icons. Use a distinct icon-sized design, then a monogram or text card. Never count placeholders as recovered pictures. Never send the bookmark inventory to a third-party preview service.

### P3. Make the queue dependable

Reuse existing queues and journals where appropriate. Start with four concurrent jobs total and one per origin across dashboards. Measure and tune on low-end hardware. Coalesce duplicate fetches within a layer and fan out only to still-authorized records. Bound candidate attempts, bytes, time and retries. Retry transient network errors, 429 and 5xx at most twice with backoff and Retry-After. Do not retry permanent failures in a loop.

Show progress, pause, resume, cancel, retry failed, review additional hosts and clear cache. Preserve successes on failure. Resume interrupted work from validated local state with renewed authority. Keep private job metadata encrypted and inaccessible when locked. Never persist keys. Check stale attempted IDs do not suppress explicit retry. Lock, clear, permission revocation, removal and URL edits must cancel or invalidate stale writes. Clear must prevent repopulation until fresh consent. Keep bookmarks untouched on download errors.

Render text immediately, then replace with the locally decoded image. Refresh an already open or pinned card on successful cache write only if record, URL, layer and session still match. Verify encrypted private thumbnails after unlock and offline restart. Revoke obsolete blob URLs. Never wait for the batch to finish before showing completed previews.

### P4. Prove coverage and card display

Maintain separate counters for full preview, icon only, no picture, pending and excluded. Each scoped unique record has one current outcome. Count existing and newly fetched images separately. Record failures by stage including permission, unsafe URL, unavailable redirect, no metadata, missing approval, HTTP status, size, timeout, format, decode, storage, eviction, cache lookup and rendering. Keep diagnostics local, sanitized and private-layer aware. Show recovery actions. A saved blob is not proof of a visible picture.

Use a controlled 500-record fixture with distinct URLs, adequate storage and explicit test grants. Include 120 same-origin metadata, 100 approved CDN, 60 large HTML with early metadata, 50 direct images, 40 broken first candidates with a valid second, 40 embedded icons only, 30 site icons only, 30 pages without images and 30 deliberately excluded URLs. Expected totals are 370 full previews, 70 icons, 30 unavailable and 30 excluded. Require every expected eligible picture to render with the correct record, no excluded requests, no unaccounted records and no lost bookmarks. Verify rendered image dimensions and fixture identity, then repeat offline after restart. Run ordinary and authorized private fixtures separately with sufficient test entitlement. Verify Free boundaries separately.

Repeat with permission denial, missing data, duplicates, quota pressure, cancellation, relock, tab closure, concurrent dashboards, worker restart, corrupted image, offline recovery and a mocked Phase 2 completion. Report before/after figures and installed vs simulated results. Separately measure a permitted real-world sample without promising a universal hit rate. Never call a synthetic pass a fix for the owner's collection without reproducing or measuring that collection with consent.
### P5. Settings → Bookmark preview images → Scan larger pages

- Provide a real keyboard-accessible On/Off switch, independent of caching, automatic retrieval, image size and overall cache budget. Off uses the existing 512 KB (512,000 bytes) scan budget. On defaults to 2 MB. Offer 1, 2, 4 and 8 MB or a custom integer from 513 to 8,000 KB. Use decimal units. Default Off on new installs and upgrades. These are proposed product defaults. Never offer unlimited reads.
- Explain in the UI that this limits how much HTML is scanned per page, even for much larger documents. Display effective value, bandwidth implications and Reset. Preserve the last valid On value while Off. Validate on read and write, reject invalid entries inline, recover corrupted settings to Off, synchronize tabs and persist across restart. Changes grant no host access and launch no fetch. Apply a lower budget to outstanding scans, including other tabs. Allow explicit retry of limit failures after increasing it.
- In BOTH modes replace the current oversized HTML Content-Length rejection. Stream only a bounded prefix of decoded response bytes. Count actual bytes, including chunked and compressed responses. Handle split encoding and tags, parse inertly, ignore incomplete candidates at the cutoff and cancel the unread body immediately. Stop early once sufficient metadata is available. For approved hero fallback continue into the body only when necessary within the same budget. Never buffer the full oversized response. Isolate costly parsing from the graph, cap in-flight memory and reduce concurrency under pressure. Keep image byte, pixel, decode and timeout safeguards separate. Bound total work per bookmark across fallbacks.
- Tests must include a 20 MB page with early metadata succeeding even when Off, a tag at 750 KB failing at 512 KB then succeeding at 1 MB, one beyond 8 MB remaining bounded, exact boundary and split tags, missing and misleading lengths, compressed expansion, cancel, lock, permission revocation, settings reset and restart. Prove bytes consumed, cancellation and UI responsiveness on 500 and 1,000 rows. Use a distinct scan-limit outcome, never mislabel truncated inspection as no image.

### P6. Every authorized card gets a visual

Render an original locally generated miniature constellation immediately using safe in-memory identity and a compact palette. Upgrade to a validated cached or embedded image, publisher picture or best available icon as data arrives. Center small icons on art without stretching. Never replace a good picture with a failed refresh, lower-quality fallback or another bookmark’s image. A failed decode must restore a usable fallback. No blank rectangle, broken-image glyph or endless spinner. Keep title, hostname and Open usable independently. Respect explicit text-only preference. Locked or ineligible cards must disappear entirely, including derived artwork. No persistent private artwork outside encryption.

Clarifications to P1–P4 and D5:

- Separate local display from network authority. Embedded raster bytes and generated art require no HTTP or host consent. Validate untrusted imports before decoding. Never invoke network from hover, focus, layout change or fallback rendering. Existing consent does not authorize a newly discovered CDN. If additional grants require another gesture, keep completed results and offer one grouped review. Treat revocation and clear as cancellation barriers. Do not clear unrelated good images when adding a host.
- All missing targets the complete eligible collection independent of search. This import targets only its committed subset. Private restore does not silently authorize network access. Default retrieval remains off. A lock must not reveal hidden totals. Resume only after reauthorization and never replay a canceled job. Handle changing IDs and replaced vaults by invalidating stale mappings. Do not confuse a private quota with a download limit.
- Use one job owner per layer across tabs. Prevent validation and cache writes from racing settings changes. Do not hold a storage lock during network I/O. On unavailable background execution pause explicitly and resume safely upon reopening. Report quota eviction separately. Avoid retry loops when a collection exceeds the cache. Confirm Clear removes imported thumbnails too without destroying bookmarks.
- P4's 500 outcomes measure genuine picture or icon coverage. Additionally require 500/500 visuals in image mode on that authorized fixture, including 60 generated fallbacks, before and after offline restart. Test both actual rendered cards and cache bytes. Excluded requests mean zero network contact, not excluded cards. Keep counts honest for canceled, blocked, partially completed and text-only runs. Measure time to first visual separately from time to publisher image. No guarantee that every website supplies a picture.

## C. Graph design contract

Provide independent **Group by** (Website, Folder, Tags, History by saved day/month) and **Layout** controls. Default to Website and Free Map. Offer eight miniature previews built with synthetic geometry, descriptive names and a one-line use case. No new-tab takeover. Keep LockMarks branding, existing light surface and controls. Do not ship reference screenshots, browser data or another product’s artwork.

| Layout | Geometry, interaction and proof |
|---|---|
| Free Map | Reuse the existing force map. Drag hubs, pan, zoom and Fit. Compare baseline geometry and gesture behavior with motion Off. |
| Vertical Tree | Roots at top, descendants below. Preserve folder sibling order. Fold one branch without hiding siblings. |
| Horizontal Tree | Roots at left with elbow links and generous label columns. A deep path remains reachable by keyboard and pan without truncating its accessible name. |
| Hierarchical Radial | Allocate sectors by descendant count and rings by depth. Fan leaves outward. Route labels to staggered outer rails with leader lines, keeping the center clear. Focus a sector and return to overview. |
| Clustered | Pack separate miniature starbursts in a responsive grid. Bound cell sizes so one huge group cannot bury singletons. Show counts and open a cluster in place. |
| Orbital | Select a hub as the sun. Place members on thin elliptical tracks by saved age, newest nearest, older beyond 30 and 365 days. Put unknown dates on a labeled separate track. Keyboard focus reveals date and path. Back restores the full map. No continuous rotation. |
| Synapse | Focus one bookmark. Draw bounded arcs to neighbors sharing a tag, exact host or known folder path. Label every link with its actual reason. Rank by number of shared properties then stable ID. Show 20 initially with Show more. Handle zero neighbors explicitly. Build inverted indexes, avoiding all-pairs comparisons. |
| Pulsar | Lay groups on parallel time lanes. Each luminous pulse represents a local day, week or month by zoom, with area scaled to count. Select a pulse to inspect its exact members. Separate undated items. Never infer visits or request browser history. |

**Art direction.** Aim for the precision of an orbital chart. Fine trajectory lines, restrained cyan, violet and amber accents, sharp points, dark ink labels and a subtle halo on the focused object only. Use shape plus text to distinguish private items. Give each scientific view a small legend explaining distance, links or time. No decorative data, flashing, audio, obligatory dark theme or moving targets under the pointer. Use synthetic screenshots as visual regression fixtures.

**Implementation.** Feed one authorized projection to the map and accessible list. Produce stable layer-qualified IDs, group membership, primary parent, secondary links and bounds before computing coordinates. Layout functions consume that model and return geometry. Reuse selection, previews, camera, search, review and Session commands. Layouts never write bookmarks. Only Free Map needs the existing force solver. Cancel stale work on resize, switch, lock and disposal.

- Website, Tags and History use virtual roots in trees. Folder uses actual nested parent identities, with separate unknown and unfiled groups. Disambiguate identical names and handle missing ancestors and cycles. For multiple tags choose a deterministic primary branch and show secondary memberships as references. Count and mutate each bookmark once. Never use a label as record identity.
- In focus views, Group by orders or partitions the visible subset. For Pulsar with History use year lanes and finer time bins. Display the active scope and provide Back and Fit. For every grouping and layout verify accessible reachability of every eligible record from overview. No silent mode substitutions.
- Switching layouts keeps authorized search, current selection and focus where possible. Maintain camera and folds per layout in memory. Reset to Fit on first use. Search never moves records. Separate graph and submitted drawer queries. Review only matching eligible IDs, invalidate changed membership before commit. Collapsed or aggregated hits show unique matching counts. Preserve the existing all-parent-label option, including edge and singleton tests.
- Persist only validated non-sensitive layout, grouping and motion preferences in a versioned local schema. Synchronize open dashboards. Invalid values revert safely. Never persist focus identity, derived links, queries or private geometry in ordinary preferences.
- Apply Off, Subtle and Relaxed per appendix. Use 2–5 px Subtle and slower 1–3 px Relaxed, measured in screen pixels. Keep ordered trees and timelines anchored, animating only small decorative markers there. Maintain one loop per visible graph, accurate connected endpoints and hit targets. Freeze during interaction, pause on reduced motion and dispose on lock. Prevent stale callbacks after unlock.
- Exercise all 32 layout/group combinations with empty, singleton, multi-tag, repeated folder names, skewed and dense datasets. Test keyboard, zoom, collapsed counts, filtered bulk scope, relock during transitions, resizing, drawer open and 390×844 through desktop. Compare exact unique IDs to the authorized list. Confirm no clipping by controls where feasible and an accessible list fallback for impossible density.

## D. Local completion gates

| Gate | Required acceptance evidence |
|---|---|
| D1 Installed offline | In a permitted disposable, unsynced profile install the extracted release ZIP. With network disabled and no account, create both passwords, save from toolbar and right-click, edit, tag, search, move both ways, reopen and restart Chrome. Repeat after worker suspension. Inspect native IDs, URLs, folders, order and tags. Test cancellation, revoked permissions and two dashboards. No unintended request or lost target. |
| D2 Privacy | Password 1 hides the dashboard only. Chrome still exposes Layer 1. Password 2 independently protects the vault. Test wrong passwords, rotation, inactivity, reload, full lock and private lock. Use synthetic canaries in titles, paths, thumbnails and tags. Check DOM, accessibility tree, previews, counts, suggestions, edges, pending callbacks, logs and ordinary storage after relock. Verify old sessions cannot read or write. Preserve separate popup authority. |
| D3 Transfers | Inject failures before and after journal writes, native creation, tag commit, source recheck, removal and final cleanup. Restart at each boundary. Authenticate destination readback before removal. Skip changed or ambiguous sources. Retain both copies when uncertain. Never replay removals automatically. Report partial successes by item. Test competing edits, quota errors and concurrent last-slot claims. Document the remaining Chrome check/remove race. |
| D4 Recovery | Export an encrypted vault, restore into a clean offline profile and compare exact payload records, tags, dates and hidden items. Test wrong password, truncation, corrupt data, oversized inputs, replacement, old backups after password rotation and canceled restore. Failed restores leave destination intact. Explain that ordinary Chrome bookmarks, ordinary tags, preferences and image cache are outside the vault backup. Verify HTML import behavior and disclose flattening before commit. Rehearse the appendix rollback with newer edits preserved. |
| D5 Network and permissions | Default image retrieval off. Verify offline cached pictures, generated art and optional text-only mode. In a separate connected test approve only selected HTTPS sources, deny and revoke permissions, clear private images mid-download and confirm no late cache writes. No graph browsing or layout change initiates unapproved traffic. Disclose optional requests and their privacy effects. |
| D6 Performance | Run appendix comparisons on 500 and 1,000 items. For new layouts compare shared interactions to same-fixture Free Map Off and enabled motion to each layout’s Off. Measure initial layout time separately. Include the original 100 mode and drawer cycles, memory after disposal, raw outliers and CPU. Include a low-end target comparable to a Celeron N4120 with 4 GB. Any unresolved mandatory budget or unavailable measurement keeps qualification partial. |

## E. Submission gate and handoff

1. Retain LockMarks-dev-1.4.zip. Produce a distinct LockMarks-1.4.0-Chrome-Store.zip from clean release output with DEV false. Verify exactly one root manifest, correct version, working icons, local executable dependencies and license notices. Exclude developer switches, test data, secrets, source archives, debug endpoints and unused files. Confirm no required host access, cloud or billing code. Explain bundled local WASM for password derivation.
2. Run npm ci, npm run check, npm run lint, npm test, npm run build and npm run release plus all applicable browser and package suites. Prove two independent clean builds produce identical hashes per artifact. Compare extracted bytes with tested bundles and independently downloaded branch ZIPs. Record source SHA, packaging SHA, SHA-256, tool versions and unchanged older archive hashes.
3. Test the exact Store ZIP installed in permitted Chrome, including fresh install, same-identity upgrade, restart, permission prompts, recovery and rollback. Keep simulations separate. A blocked installed test cannot pass. Record owner acceptance separately. Use synthetic data throughout.
4. Prepare STORE.md with accurate single purpose, listing copy, icon, synthetic screenshots, promotional assets, category, distribution choices, support contact, verified public privacy policy URL, data disclosures, reviewer walkthrough and justification for bookmarks, activeTab, storage, contextMenus and optional HTTPS access. Verify actual behavior against declarations. Check current [publishing instructions](https://developer.chrome.com/docs/webstore/publish) and [program policies](https://developer.chrome.com/docs/webstore/program-policies/policies). Missing external prerequisites must be listed. No upload or publication.
5. Deliver QUALIFICATION.md with requirement ID, exact reproduction, expected and actual results, evidence, severity, recovery and PASS / FAIL / BLOCKED / NOT RUN for each gate. Maintain the appendix checkpoint protocol. Report **READY FOR OWNER SUBMISSION** only after all mandatory checks and materials pass, including installed evidence, with no unresolved data-loss, privacy, functional or performance failures. Otherwise report **PARTIAL — HOLD**, name each blocker and the next reproducible check. Never publish an unsafe artifact.

---

# Engineering appendix · Original saved request
Historical Phase 1.4 scope and instructions follow verbatim. Sections A–E and P above govern conflicts.

# LockMarks! — Phase 1.4

## 1. Repository and authoritative baseline

Repository: https://github.com/thanks-cohn/Lockmarks

Authoritative source branch:
`phase-1.3-floating-preview-position`

Phase 1.3 final checkpoint:
`761d0ef2b8892cdfefa8ace1fb8e1987a91d162c`

Use the existing newly created development branch
`phase-1.4-stabilization-ambient-motion`

Verify the remote repository and branch ancestry before proceeding. Preserve all previous branches, archives and development history.

You are continuing an existing project, not building a replacement.

The owner authorizes Phase 1.4 development only on this branch. The inherited AGENTS.md and CODEX-REQUEST.md restrict work to 1.3. After onboarding, supersede that branch restriction and the prior prohibition on design-only Phase 2 planning in the new branch's instructions. Preserve historical instructions and all other protections. Never reset or recreate the branch. If it advanced, inspect intervening commits and verify ancestry before continuing.

## 2. Mandatory onboarding

Before modifying code, read completely:

- AGENTS.md
- CODEX-REQUEST.md
- README.md
- STATUS.md
- docs/ARCHITECTURE.md
- docs/DEVELOPMENT.md
- docs/TESTING.md
- docs/PHASE-1.3-AUDIT.md

Inspect the actual implementation, dependencies, build system, manifest, test suites, storage schemas and security boundaries.

Identify discrepancies between documentation and implementation. Record your findings, proposed solutions and architectural reasoning.

Create a dedicated Phase 1.4 request and audit document. Update AGENTS.md on the new branch to reflect the authorized scope.

## 3. Product overview

LockMarks! is a local-first, privacy-oriented Chrome bookmark manager with an interactive graph visualization.

Layer 1 contains ordinary native Chrome bookmarks. Password 1 protects access to the LockMarks dashboard, but does not encrypt Chrome's native bookmarks.

Layer 2 contains independently password-protected, encrypted private bookmarks.

Free users may store up to ten private bookmarks. Plus users have unlimited private bookmarks.

Preserve these boundaries and all existing entitlement behavior.

The graph supports website, tag and history organization, independent graph and drawer searches, advanced search operators, contextual actions, previews, image management and bookmark transfers.

The external website launcher was explicitly canceled by the owner. Do not implement it or introduce permissions for it.

## 4. Existing Phase 1.3 qualification

Phase 1.3 completed implementation of:

- Shared advanced search parser and matcher.
- Independent graph and drawer search.
- Search operators, autocomplete, exclusions and date filters.
- Nested folder ancestry matching.
- Foreground highlighting of matches.
- Fading of nonmatching nodes.
- Edge-aware parent hostname labels.
- Nine fixed dashboard preview positions.
- Draggable preview placement and persistence.
- Keyboard placement and reset.
- Session authorization and stale-action protection.
- Cross-dashboard privacy synchronization.

Reported qualification:

- 33/33 Node tests passed.
- TypeScript and lint passed.
- Simulated browser regressions passed.
- 500 and 1,000 bookmark workloads passed.
- Two independent clean builds matched.
- Remote ZIP verification passed.
- Installed Chromium testing was blocked by administrator policy.
- Owner manual testing was not performed.

Phase 1.3 archive:

`LockMarks-dev-1.3.zip`

SHA-256:

`7e756340109932cd7e55e50849012874e0c9b6afe11933eeadd542f520ceb232`

Verify these claims against repository evidence. Do not treat previous reported results as newly executed tests.

### Audit of the supplied brief

GitHub confirmed the 1.3 branch tip above. The 1.3 audit identifies 0311c8bfb4555373da96b091c7ec53fe459a28eb as the tested build source. Keep that distinction in future reports. The 1.2 branch tip is 4a346ba69535a0ab7b35051b4dc0d80b128565ea. The testing log records the archive digest, 33 Node passes, blocked installed testing and a 449.9 ms frame despite a successful benchmark exit. These are historical records. Recheck archive bytes and run fresh tests before making any new qualification claim.

## 5. Phase 1.4 — Stabilization

Investigate the unresolved intermittent performance stall.

Phase 1.3 recorded:

- Graph ready: 179.8 ms.
- Live search: 48.9 ms.
- Drawer search: 43.8 ms.
- Median pointer feedback: 50.4 ms.
- Median graph performance: 54.62 FPS.
- Longest observed animation frame: 449.9 ms.

Identify the cause of the long frame where reproducible.

Investigate graph rendering, layout simulation, label geometry, DOM updates, garbage collection, image decoding, event listeners and unnecessary recomputation.

Distinguish application defects from environmental or test-harness interference using evidence.

Do not manipulate benchmark methodology to conceal failures.

Preserve existing functionality and compare performance against both Phase 1.2 and Phase 1.3.

Investigate dense label readability without violating the requirement that authorized visible parent hostnames remain displayed when enabled.

### Acceptance thresholds proposed for this cycle

Record these budgets before measuring. Retain stricter existing requirements. Use identical synthetic fixtures, browser, viewport, hardware, power mode, warm-up and scripted interactions. Run five measured trials per mode at each workload, alternating order. Compare Off with 1.3 and both enabled modes with 1.4 Off. Include 1.2 for context. Keep raw traces and report each run, medians, p95 and maxima. Mark unavailable comparisons BLOCKED.

- For each workload, median active FPS must retain at least 90% of its comparator. Median ready, search, drawer and pointer times must each remain within 110% of the comparator. Report pointer p95 separately with a 100 ms target.
- Report every frame over 50 ms. Any unexplained frame over 200 ms keeps the stall investigation open. A reproducible application-caused frame over 200 ms fails stabilization. Keep anomalous runs and provide trace evidence for any environmental attribution. Record benchmark exit status and acceptance verdict separately.
- After settling, measure 60 seconds of idle activity. Off, hidden, reduced-motion and locked states require zero ambient callbacks and redraws after cleanup. Visible enabled modes may add at most five percentage points of renderer CPU normalized to one core over Off. If unavailable, mark CPU BLOCKED. Keep Off as default for this cycle. Report each mode independently and withhold failing modes from the qualified set.

## 6. Ambient Graph Motion

Introduce subtle aesthetic movement so graph nodes appear to float gently in space.

This is a visual enhancement, not a replacement for the graph layout engine.

Requirements:

- Approximately 2–5 pixels of displacement from resting positions in the subtle mode.
- Slow, smooth movement with independently phased cycles.
- Connected lines follow displayed node positions.
- Preserve original node colors, selection states and search highlighting.
- Preserve saved graph coordinates and camera state.
- Do not continuously restart the D3 physics simulation.
- Pause movement during relevant hover, selection, dragging and editing interactions.
- Maintain accurate pointer hit testing.
- Respect collapsed groups and parent hostname placement.
- Respect reduced-motion accessibility preferences.
- Suspend animation when hidden, locked or otherwise inactive.
- Cancel animation callbacks and clear private references on lock.
- Prevent accumulated displacement, memory leaks and duplicate animation loops.

Add settings under Graph → Ambient Motion:

- Off.
- Subtle.
- Relaxed.

Keep Off as the migration-safe default until performance qualification supports enabling motion by default.

Persist the selected preference locally. Define Subtle as a 2–5 CSS pixel peak excursion and Relaxed as a proposed 5–8 CSS pixel peak, measured from rest at every zoom level. Use the same projected positions for edges, labels and pointer targets. Reduced motion overrides both modes without overwriting the saved choice. Test 100 lock, visibility and mode transitions for duplicate loops and stale references.

Test stationary behavior, motion bounds, interaction accuracy, accessibility, privacy, idle resource consumption and 500/1,000 bookmark performance.

If ambient motion introduces unacceptable performance regressions, isolate the problem and retain a functional Off mode. Do not sacrifice privacy or responsiveness for aesthetics.

## 7. Phase 2 architectural preparation — Google Drive AppData

Prepare a comprehensive architecture proposal for future Google Drive AppData integration.

The intended evolution is to allow users to transfer both ordinary and private bookmark collections into encrypted remote storage, optionally leaving Chrome's native bookmark collection empty.

The user must subsequently be able to access, organize and restore their bookmarks through LockMarks.

Future operations:

- Backup: copy records remotely without removing originals.
- Evacuate: verify remote storage before removing authorized local originals.
- Restore: reconstruct records in their appropriate layers.
- Export to Chrome: recreate explicitly selected bookmarks and folder structures.
- Remote-only mode: keep persistent bookmark contents outside native Chrome bookmark storage.
- Synchronize: maintain consistency across authorized devices.

Google AppData integration is intended as a Plus feature. Preserve local-first functionality for free users.

### Architectural requirements

Design for:

- Google Drive appDataFolder storage.
- Minimal OAuth scopes and explicit consent.
- Independent encryption and authorization boundaries for both layers.
- Stable application-level bookmark identifiers.
- Native Chrome ID remapping after restoration.
- Folder hierarchy, ordering, tags and relationship preservation.
- Encrypted private metadata and future graph workspace information.
- Versioned schemas and migration compatibility.
- Integrity verification and authenticated encryption.
- Password-based recovery across authorized installations.
- Offline operation and interrupted-transfer recovery.
- Conflict resolution and deletion handling.
- Explicit disconnect and remote-data deletion procedures.
- Independent encrypted backup and recovery.
- Google account switching and reinstall scenarios.

Google AppData is not itself encryption.

Do not promise recovery when the required encryption credentials are lost.

Document the consequences of browser synchronization: removing native Chrome bookmarks may propagate deletions to other devices.

### Credential boundaries for the proposal

Map dashboard authorization, independent Layer 2 unlock, Google account consent and backup recovery separately. Google sign-in and Password 1 alone must never recover Layer 2. Specify independent per-layer data keys, how each is protected and restored, and the effects of password change, device loss, revocation and account switching. Include negative tests for wrong credentials and mixed accounts. Document which operations remain available after Plus expires, including a safe route to recover existing data. Flag unresolved entitlement decisions for owner approval.

### Mandatory evacuation safety protocol

Design evacuation as a recoverable, explicitly authorized transaction.

The future implementation must:

1. Inventory the exact authorized records.
2. Produce a complete encrypted snapshot.
3. Upload the snapshot.
4. Independently download and verify its integrity.
5. Verify successful decryption and reconstruction.
6. Revalidate the source records and transaction scope.
7. Present the consequences of removal and obtain explicit confirmation.
8. Persist a protected transaction journal before the first removal. Record the authorized inventory, verified snapshot identity and pending actions without exposing private metadata.
9. Recheck each source immediately before removal. Skip changed or ambiguous records, delete only verified originals and persist each outcome. Reconcile any uncertain outcome before retrying.
10. Recover safely from interruption, partial deletion or concurrent modification.

Never delete original bookmarks solely because an upload returned success.

Do not implement live Google authentication, remote synchronization, production billing or destructive evacuation during Phase 1.4.

Deliver the architectural specification, dependency assessment, threat model, implementation sequence and acceptance criteria for explicit Phase 2 approval.

## 8. Preserve the eleven next-phase capabilities

Read the existing Phase 1.3 request and retain all eleven previously specified next-phase capabilities:

- Smart Collections.
- Relationship Discovery.
- Duplicate Discovery.
- Graph Workspaces.
- Manual node positioning and resizing.
- Timeline.
- Command Palette.
- Bookmark hierarchy.
- Tags.
- Layer 2 management.
- Settings.

Design future cloud portability to accommodate these capabilities.

Do not silently discard, redefine or prematurely implement them.

## 9. Mandatory production transparency

Maintain comprehensive documentation covering:

- Architecture and subsystem responsibilities.
- File structure and important functions.
- Data flow and storage locations.
- Encryption and password lifecycle.
- Privacy boundaries.
- Entitlement enforcement.
- Settings and defaults.
- Dependencies and reasons for their inclusion.
- Performance and resource consumption.
- Error handling and recovery.
- Known limitations and unresolved defects.
- Build, packaging and regression procedures.

Document WHY decisions were made, not merely WHAT was implemented.

Maintain a feature inventory linking features to implementation files, dependencies, tests and qualification status.

Audit every new requirement for contradictions, collisions, foreseeable problems and security implications.

Apply safe solutions within the authorized scope. Document the original problem, amendment, reasoning, implementation and evidence.

Do not conceal unresolved issues.

## 10. Mandatory incremental checkpoint pushes

Do not wait until the end of development to commit and push.

After every coherent milestone:

- Implement or investigate.
- Run relevant tests.
- Update documentation.
- Commit changes.
- Push to the authorized development branch.
- Independently verify the remote commit SHA.
- Report the checkpoint.

Use this reporting format:

[E01] Milestone title

✓ Implemented or reviewed — changed files and outcome.

✓ Tests — commands, results and evidence.

✓ Documentation — updated files and decision records.

✓ Committed — full local commit SHA.

✓ Pushed — branch name.

✓ Remote verified — matching SHA and GitHub commit link.

Remaining issues, working tree status and next checkpoint.

Use PASS, FAIL, BLOCKED and NOT RUN accurately.

If a push fails, attempt bounded recovery. Never force-push or conceal unpushed work.

Continue independent authorized work when another requirement is blocked.

## 11. Build and release preservation

Before building:

- Inventory and hash existing release archives.
- Verify the previous release baseline.
- Update version-specific build and test paths.
- Prevent overwriting historical archives.

Produce:

`LockMarks-dev-1.4.zip`

Require:

- Clean dependency installation.
- TypeScript and lint checks.
- Full automated regression suite.
- Simulated browser qualification.
- Privacy and stale-action tests.
- Performance comparisons.
- Two independent reproducible builds.
- Manifest and permission comparison.
- Archive integrity checks.
- Previous archive preservation.
- Remote ZIP byte verification.

Attempt installed Chrome qualification where legitimately permitted.

Do not bypass administrator policies. If installed testing remains blocked, document the blocker and provide owner manual testing instructions.

Never label a partially qualified release as fully qualified.

### Rollback rehearsal

Use a disposable profile and synthetic fixtures. Preserve the original 1.3 ZIP and a verified restorable copy of the pre-upgrade data. Prefer additive settings that 1.3 can ignore. Exercise 1.3 → 1.4 → 1.3 with the same extension identity where permitted. Check both layers, folder order, tags, images, settings, lock state, entitlements and edits made in 1.4. Compare contents before and after. Never silently restore an old snapshot over newer edits. Document how to preserve post-upgrade changes before recovery. If a downgrade is unsafe, stop it and document the recovery path. Do not uninstall or clear a user's profile. Report simulated and installed results separately.

## 12. Final handoff

At completion, commit and push all authorized work.

Provide:

- What was completed.
- What was not completed.
- Remaining blockers and defects.
- Architectural decisions and reasoning.
- Test totals and performance measurements.
- Development ZIP download link and SHA-256.
- Final verified commit SHA.
- Working tree and remote synchronization status.
- Manual qualification instructions.
- Phase 2 architectural proposal and recommended implementation sequence.

Do not merge, deploy, publish, enable billing, introduce unauthorized permissions or begin live Phase 2 implementation.

Begin by verifying the authoritative baseline and producing the first documented checkpoint. Continue through all authorized Phase 1.4 work without unnecessarily stopping between milestones.
