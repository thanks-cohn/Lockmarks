# LockMarks! Phase 1.3 — Search, graph readability, privacy and launcher feasibility

## Starting point and scope

Work **only** on `phase-1.3-floating-preview-position`, cloned from the final Phase 1.2 checkpoint `4a346ba69535a0ab7b35051b4dc0d80b128565ea`. Read `AGENTS.md`, `STATUS.md`, `README.md`, `docs/ARCHITECTURE.md`, `docs/TESTING.md`, and relevant website/page pop-out implementation before editing. Phase 1.2 is delivered and is a regression baseline, not unfinished Phase 1.3 scope. Preserve the source branch, all archives and private data compatibility. No merges, publishing, deployment, live billing, cloud integration or Phase 2.

## Execution order and verified checkpoints

Read [the audit and decision log](docs/PHASE-1.3-AUDIT.md) before running any commands that can write artifacts. Its decisions and this section govern conflicting older assumptions. Apply the AGENTS.md checkpoint rules at every step. A blocked gate does not stop independent work.

1. Inventory source, manifest, permissions, archive hashes and baseline failures in isolation. Resolve A1 before any in-place build. Record A2 feasibility and proposal separately.
2. Implement and test the shared parser, matching and authorized projections.
3. Integrate both searches, pills, help, suggestions and reviewed action scope.
4. Fix edge labels and foreground rendering. Capture comparable synthetic screenshots.
5. Qualify lock, downgrade and asynchronous cleanup across views. Run full regressions and performance checks.
6. Reconcile documentation, known issues and recovery. Verify packaging from clean inputs twice, inspect extracted manifest and contents, compare hashes, push only to this development branch and verify the remote ZIP bytes. No external release.

Split large steps into smaller verified pushes. For each gate record acceptance criteria, changed files, actual evidence, remaining work and how to resume. Follow the existing test setup and package scripts for check, lint, test and build. Capture commands, versions and exit codes. Do not infer success from a script name.

### Binding edge cases and evidence

- A1 applies even to legacy instructions in docs/TESTING.md. Run baseline commands only in a disposable copy. Confirm the new ZIP name, manifest version and test paths before running the updated build in place. Compare extracted files to the tested bundle and verify the downloaded archive hash independently. An unverified artifact is not a deliverable.
- Apply A3 and A4 together. Foreground rendering may prioritize matched labels but cannot hide other authorized parent hostnames when the setting is on. Determine visibility by hub intersection with the exposed graph, including partial hubs. Clamp using actual rendered dimensions. During zoom and drag coalesce updates per frame and remeasure on layout changes without a resize loop.
- Apply R1–R4 to both input methods. Keep the submitted drawer query separate from draft edits. Require a fresh review if scope changes and never move, delete or select a faded nonmatch in a filtered bulk operation. Deduplicate matching records by layer and stable record ID across multiple tags. Keep existing transfer safeguards.
- For website filters match the exact normalized hostname ignoring only a leading www. Avoid substring matching unrelated hosts. Free text remains broader. Define same-name folder paths and escaped separators using real ancestor segments. Test quoted colons, Unicode and repeated operators. A contradictory valid query yields zero matches. Invalid input never falls back to all records.
- Verify every required gate in STATUS.md with links to evidence. Record the installed-browser and launcher gates separately. Preserve the Phase 1.2 baseline when a measurement cannot be reproduced. Do not treat missing evidence as a pass.

## Conditional website launcher specification — currently BLOCKED by A2

The following placement and website interaction requirements apply only once an authorized website launcher exists. Preserve them for implementation after clearance. Until then, leave website injection and permissions unchanged, document the blocker and run every independent test. Do not represent the launcher as available.

**Target behavior:** Let the user drag the floating website preview/launcher button to a preferred location, and provide a setting that fixes its default location across websites and future sessions, while keeping existing placement behavior as the default for everyone until changed. This refers to the on-website floating button (content-script/page overlay), **not** the Chrome toolbar action popup, graph-node previews or bookmark drawer.

## Settings → Website Preview → Button Position

Provide three clearly labeled modes, available to Free and Plus:

1. **Default position (current behavior)** — default for existing and new users; preserve the current placement and activation of the website floating button, no surprise migration or new required permissions.
2. **Fixed position across websites** — nine selectable viewport anchors (top-left, top-center, top-right; middle-left, center, middle-right; bottom-left, bottom-center, bottom-right), with sensible edge offsets and an accessible preview of the chosen anchor. The chosen anchor follows the viewport across sites, tabs and browser sessions.
3. **Remember my dragged position** — allow the user to drag the on-page floating button to a location; persist a normalized, viewport-relative position (and any necessary anchor/offset) so it is restored across websites, new tabs, browser restarts and monitor/window changes. This is a single global preference unless the implementation already has an explicit per-site position model; do not silently store URL/domain-specific browsing history.

Allow dragging while in custom mode and a straightforward deliberate way to enter/move or save the position from the website itself. In fixed/default modes, avoid silently changing the persisted chosen setting through incidental pointer movement. If a drag is permitted before selecting custom mode, explicitly switch to custom only through an understandable gesture or prompt; do not introduce an invisible mode change.

Offer **Reset to default** that restores the original mode and placement, and clearly indicate when settings are saved. Persist only non-sensitive positioning settings through the existing local settings mechanism and synchronize open tabs and the Settings UI. No network or cloud required.

## Interaction and rendering

- Clearly distinguish click/tap, drag, touch scroll and keyboard activation with a deliberate drag threshold; a completed drag must never inadvertently open the pop-out, navigate, toggle the vault or trigger page controls. Preserve normal click, touch and keyboard activation in all modes.
- Keep the button visible and operable in the current visual viewport; clamp/reposition on resize, orientation changes, browser zoom, viewport changes and mobile-scale layouts where relevant. Do not allow offscreen inaccessible coordinates. Provide a keyboard-accessible alternative to pointer dragging, e.g. anchor selection or move commands.
- Position the **expanded preview/panel** separately and intelligently: flip/reposition near edges, remain within the available viewport, and avoid large layout shifts or clipping. Do not confuse relocating the launcher button with moving the actual browser extension toolbar popup (Chrome controls that popup).
- Avoid fighting host-page CSS: use existing encapsulation/Shadow DOM patterns when available, safe z-index, minimal event capture, no unwanted document scroll or text-selection during drag, no lingering pointer listeners, and no interfering with webpage drag, scroll or normal navigation. Maintain lightweight performance and remove listeners on disposal.
- Obey the website pop-out's existing enable/disable and privacy/lock rules. No private titles, URLs, images or vault state leaked through position storage or while locked; no new host permissions, third-party requests or page tracking. Keep any website-specific visibility rules unchanged.
- Define reliable fallback if persisted values are invalid, stale, corrupted or beyond viewport bounds. Restore to default safely. Do not place the button directly over its own close or unlock affordances.
- Preserve the current aesthetic, compact display, accessibility, keyboard focus, contrast, tooltips, responsive positioning and all existing Phase 1.2 functionality.

## Validation and acceptance for the whole phase

Mark launcher-only tests BLOCKED while A2 applies. All independent requirements below remain mandatory.

- Inspect the actual implementation and document architectural choices, touched files and settings schema/defaults. Do not claim the floating control exists or behaves in a particular way without inspecting the source.
- Test default unchanged; all nine fixed anchors; desktop narrow/wide windows; scroll/resize/browser zoom; different viewport aspect ratios; mouse, touch/pointer and keyboard; drag-threshold click suppression; panel edge flipping; persistence across two tabs, distinct domains and browser restarts; settings synchronization; reset; corrupt/legacy stored preferences.
- Verify no accidental activation at drag end; no interference with host page; no offscreen launcher or panel; no privileged content exposure across lock and private session changes; no additional permissions/network. Simulate installed content-script behavior and make manual tests for real Chrome when administrator policy blocks unpacked extension loading.
- Rerun the Phase 1.2 Node, UI, graph, privacy, management, 500/1,000 record, performance and packaging regressions where applicable. Keep the existing one-off 105.9 ms pointer sample documented as a known baseline rather than silently claiming fixed.
- Update `STATUS.md`, `docs/DEVELOPMENT.md`, `docs/ARCHITECTURE.md`, `docs/TESTING.md`, `README.md` and other relevant docs with actual behavior, decisions, tests, known issues and manual test instructions. Distinguish PASS / FAIL / BLOCKED / NOT RUN; do not claim real installed Chrome was tested when it was not.
- Incrementally validate, document, commit, **push and remotely verify** every coherent checkpoint. Never accumulate substantial unpushed work. No force pushes. A blocked or interrupted state must be recorded honestly. Subject to the safety gate below, deliver a reproducible, checked `LockMarks-dev-1.3.zip` while preserving `LockMarks-dev-1.2.zip` and prior releases unchanged. Record SHA-256, exact GitHub commit and limits. Do not merge, deploy or enter Phase 2.

## Completion gate

Full qualification requires the search, label, privacy and evidence gates below as well as launcher clearance. Phase 1.3 is complete only when each of the three modes works, original defaults remain compatible, the fixed and dragged global positions survive restart, expanded pop-outs stay visible, privacy/permissions stay unchanged, regression evidence is recorded and the source + ZIP are pushed and verified. If any gate is blocked, state it explicitly and ship an accurately labeled development checkpoint, not a falsely qualified release.

## Additional Phase 1.3 scope — unified advanced bookmark search

Implement in both graph search and alphabetical bookmark drawer search, preserving independent query/filter state and existing submission behavior (drawer Enter to search). Available equally to Free and Plus. Inspect actual search implementation and folder metadata before changing it. One shared parser, authorized-record projection and matching engine; do not duplicate search logic.

- Compact selectable pills: All (default), Folder, Website, Tags, Title, URL. Selecting a field permits entering/selecting its filter value and additional unrestricted search terms. Show active filters as removable chips, with clear/reset and keyboard-accessible controls. Keep the drawer compact and responsive. All without operators searches titles, complete URLs, hostnames, tags and available folder names/ancestor paths.
- Support case-insensitive operator names folder:, website:, tag:, title:, url: (tags: alias). Syntax: tag:music guitar lessons; tag:"Music Production" tutorials; folder:"Web Development" React; website:youtube.com tutorials; folder:Programming tag:reference Rust. Quoted values support spaces; unquoted values end at whitespace. Additional free-text terms each match at least one searchable property, ANDed together and with every operator. Multiple operators combine with AND. Do not interpret arbitrary URL schemes as operators; preserve ordinary URLs and unknown prefixes as literal search text. Provide understandable inline feedback for recognized empty or unterminated filters without crashes or silent broadening. No regex execution from user input.
- Pills and typed operators must compile to the same query semantics; allow combining filters, editing/removing them and resetting to All without hidden stale filters. Provide local autocomplete of existing authorized folder paths/names, tags and hostnames, with keyboard navigation, Enter selection and Escape dismissal. Preserve drawer Enter submission without accidentally submitting when choosing suggestions.
- Folder matching includes ancestor folder names and complete paths, returning descendant bookmarks even when titles do not match. Resolve actual native folder ancestry and protected private folder metadata where available; do not invent missing paths or assume native IDs are portable. Handle renamed/moved/deleted folders and duplicate names in different paths; full path disambiguates. Website matches normalized hostname (case-insensitive, optional leading www); distinguish unrelated suffix lookalikes. Tags match assigned tag names case-insensitively (exact tag filter; autocomplete assists selection). Title and URL filters use case-insensitive substring matching. Document matching semantics and examples.
- Search locally only; no network, additional permissions or new dependencies unless justified. Suggestions, results, counts, filter chips and query-derived private metadata must never reveal locked or tier-ineligible private records. On relock/full-page lock/downgrade invalidate pending search work, clear private-derived suggestions/chips/results and any sensitive query state as necessary. Do not persist search history or private query text. Render untrusted text safely.
- Preserve graph camera, grouping, selection semantics, collapsed hubs and independent drawer filtering. Graph-filtered group actions continue to target only eligible matching members; drawer filtering never changes graph action scope. Recompute on authorized data changes without needless graph rebuilds.
- Add parser and matcher unit tests and packaged UI tests for all pills/operators, combined and quoted queries, extra terms, nested folders, duplicate names, full paths, renames/moves, empty/malformed queries, URLs with colons, unknown prefixes, keyboard/autocomplete, independent searches, lock during pending work, tier changes and 500/1,000-record responsiveness. Verify no private suggestions/counts while locked. Capture synthetic screenshots and document actual behavior, known limits and installed Chrome manual tests.
- This is additive to floating website preview positioning; both features are required for Phase 1.3 completion. Preserve Phase 1.2 behavior, archives and all checkpoint/qualification rules. After running applicable regressions, deliver one development ZIP if package integrity, data protection and archive preservation checks pass. Label it PARTIAL when a gate remains blocked or failed. If unsafe, push source and diagnostics only.

## Advanced search expansion — approved date, layer, metadata and exclusion operators

Extend the previous unified search addendum; all prior operators remain supported. Both tiers receive the full search language. Support arbitrarily combined operators subject only to reasonable input/resource safety, not a product filter-count cap. Repeated positive tag filters require all tags. Negative filters exclude matches within the authorized projection. Example: tag:music tag:guitar folder:Education -website:youtube.com lessons.

- date:YYYY, date:YYYY-MM, date:YYYY-MM-DD, date:today, date:yesterday, date:last7days, date:last30days; before:YYYY-MM-DD and after:YYYY-MM-DD. Use saved bookmark date, never browsing history or new history permissions. Use local calendar boundaries, inclusive after/before calendar dates (label UI From/Through and document inclusivity), DST-safe calendar arithmetic, last N calendar days including today. Unknown dates do not match date constraints; never fabricate timestamps. Preserve existing date context on transfers where supported. History pill provides date presets and optional date range picker compiling to the same query. Validate malformed/impossible dates and reversed ranges without silently broadening results.
- layer:1 and layer:2. Layer 2 operator, pill choice, autocomplete and results are available only after Password 2 unlock and current tier authorization. While locked a manually typed layer:2 query must yield a generic unlock-required state without private counts, metadata, existence checks or automatic unlock; do not evaluate it against vault data. Negative filters cannot bypass authorization. On relock remove private-derived suggestions, chips, results, counts and sensitive query state; cancel stale work. Full-page lock supersedes all searches. Layer 1 remains searchable when otherwise authorized.
- has:tag, has:folder, is:untagged, is:unfiled only where metadata semantics are reliable; document missing vs unknown folder metadata and do not misclassify unknown as unfiled. Reject unsupported recognized values clearly. Support minus prefix on every supported operator and optionally plain terms with documented semantics. Quoted values and escaped quotes must parse predictably; ordinary hyphenated words and URLs remain literal. No arbitrary regex. AND all positive clauses and extra terms, exclude negative matches. No hidden OR semantics.
- Add discoverable compact search help with copyable examples, active removable filter chips, authorized autocomplete, and clear-all. History and Layer controls must remain responsive without overcrowding drawer. Do not introduce new permissions, remote indexing, search history, cloud services or dependencies without necessity.
- Add tests for date precision, local timezone/DST, leap days, inclusive boundaries, unknown dates, relative presets, invalid/reversed ranges, repeated filters, negation, mixed operators, has/is, layer authorization including typed layer:2 while locked, relock during suggestions, downgrade and 500/1000-record responsiveness. Ensure all graph/drawer actions still use authorized filtered scope. Update documentation and screenshots; both previous Phase 1.3 tasks and this expansion are mandatory.
## Phase 1.3 required fix — Show parent hostnames at the edges

In Website view with Show parent hostnames on, display one full hostname without leading www. for EVERY visible authorized parent hub, including single-bookmark, collapsed and partially visible hubs. No hover or click required. Keep normal automatic label selection when off. Leave child labels and other views unchanged.

In src/graph.ts the allParents path skips hubs with one member and places text below each center without checking its bounds. Remove the member threshold. Measure the actual label box at screen scale. Prefer below, flip above near the bottom, shift inward at left and right, and choose another side near corners or controls. Keep the whole label inside the usable graph area excluding drawer, search and floating controls. Wrap exceptionally long hostnames within available width. Use a leader line when displaced. Allow text-to-text overlap in dense maps. Never suppress a visible parent to avoid overlap. Never pin fully offscreen nodes to the edge.

Recalculate during pan, zoom, fit, drag, resize, drawer transitions, font loading and search. Fade nonmatches without hiding their hostnames. Prioritize matching text. Preserve click-through and remove unauthorized labels immediately on lock.

Acceptance requires screen-space bounding-box checks for every expected label, not just DOM counts. Test all four edges and corners, a partially visible hub, one and many children, long hostnames, dense overlapping groups, collapsed groups, open and closed drawer, narrow windows, active search, relock and switching the setting off. Capture synthetic edge screenshots before and after. Fail on clipping by the viewport or occlusion by controls where placement is feasible. Intentional text-to-text overlap is allowed. For impossible geometry document the accessible fallback and residual limitation per A3.

## Phase 1.3 required graph search highlighting

Use the shared search engine's current authorized matches for every valid graph query, including pills, combined operators and exclusions. Keep the drawer independent. Its Enter search filters the list only.

- Keep the authorized graph in place. Fade nonmatching nodes, labels and edges to pale versions of their original hues (start around 20% opacity). Draw matched nodes last, in full color with a contrasting outline. Prioritize their labels and hit targets over faded neighbors. Emphasize paths to their group hubs without highlighting unrelated siblings. Keep the search bar and active menus above the graph.
- Foreground means paint and pointer priority. Preserve coordinates, sizes, camera, collapse state and saved layouts. Mark collapsed groups with the authorized match count. Expanding shows the same highlighting. Never persist emphasis as a layout edit.
- Only matching eligible records count toward filtered selection and bulk actions. Revalidate before execution. Zero matches fades the entire authorized graph and shows a compact empty state. Invalid or locked queries clear stale highlights and disable filtered actions. Unauthorized records must disappear completely, including edges, labels and hit targets.
- Clearing restores normal styling immediately. Ignore stale asynchronous results. Test overlapping nodes, mixed groups, rapid typing, drawer independence, relock, downgrade, zero hits and reset with 500 and 1,000 records. Capture before, during and after screenshots. Confirm stable coordinates and measure interaction latency.

## Phase 1.3 privacy acceptance criteria

Design for everyday privacy on a shared computer. Explain both locks in Settings and the README in plain language.

- Password 1 hides the LockMarks page from casual viewers. Ordinary Layer 1 bookmarks remain available through Chrome. Password 1 alone must never unlock Layer 2.
- Password 2 unlocks the encrypted private vault locally. A future Google sign-in retrieves the encrypted workspace and cannot substitute for this password. Keep both protections available on Free and Plus.
- While the page is locked, render only the unlock surface. Keep bookmark content out of the underlying page, including hidden elements, canvas pixels and accessibility text. Removing the prompt should leave an empty workspace. Check authorization at the data and action handlers independently of visible controls. A full page lock must also end private access. Locking only Layer 2 leaves authorized Layer 1 usable.
- Invalidate pending previews, thumbnail decodes and searches on lock. Reject stale responses even after a subsequent unlock. Clear private selections, menus, tooltips and rendered content across affected open views. Preserve encrypted records and encrypted cache according to existing settings.
- Document the limits. Opened links can leave browser history or network traces. An unlocked session, compromised browser or modified extension can expose content. Avoid guarantees of complete memory erasure or intrusion detection. A failed password or missing prompt cannot establish who interacted with the page. Do not introduce monitoring, email alerts or telemetry in this phase.

Use synthetic bookmarks to test prompt removal, direct invocation of locked actions, incorrect passwords, Password 1 alone, private relock, full lock during pending work and reopening after restart. Verify that removing the prompt reveals no bookmarks and that stale actions neither disclose nor modify data. Record results separately for simulated and installed Chrome. These checks are part of the Phase 1.3 completion gate.

## Required next-phase implementation and portability

After Phase 1.3 qualification and explicit kickoff, branch from the qualified checkpoint and carry all eleven requirements below into the implementation request. Each is a delivery gate for that phase. Keep Phase 1.3 local and preserve its existing scope.

| Capability | Required durable behavior |
| --- | --- |
| Smart Collections | Save names and dynamic queries. Recompute results against authorized records on each device using the same graph highlighting. |
| Relationship Discovery | Restore chosen relationship types, filters and display settings. Recompute links locally. |
| Duplicate Discovery | Propagate confirmed merges and organization edits, preserving retained tags, folders and reviewed deletions. Never auto-merge candidates. |
| Graph Workspaces | Create, rename, switch and restore named layouts with grouping, camera and collapse state. |
| Manual node positioning | Drag, resize, pin and reset individual nodes per workspace. Preserve edits across regrouping, search, restarts and viewport changes. |
| Timeline Exploration | Preserve original bookmark creation dates and unknown values across transfers and restores. |
| Command Palette | Restore user preferences and shortcuts. Resolve conflicts on the destination device and exclude command history. |
| Bookmark hierarchy | Preserve nested folders, parent relationships, sibling order and moves using stable IDs. Reject cycles and handle missing parents explicitly. |
| Tags | Preserve names, assignments and colors across renames and merges. Keep private assignments protected. |
| Layer 2 | Restore encrypted private bookmarks and associated metadata. Require independent vault unlock on the destination. |
| Settings | Restore portable workspace preferences including preview placement. Keep permissions, credentials, entitlements and session state device-local. |

For each row, test local restart without an account and opt-in Plus AppData sync from device A to a clean device B, then edit on B and verify on A. Include offline conflicts, interrupted writes and repeat imports without duplication. Preserve both versions on unresolved conflicts. Use synthetic data and document per-row evidence, implementation files, migrations and recovery steps. Mark untested live sync as unverified. No simulated pass substitutes for a real cross-device test.

Permanent architecture: local-first by default, optional Plus Google Drive AppData portability (not public Drive folders). No Google account required for local use. Design every new persistent workspace feature against a versioned storage abstraction with local and future AppData adapters, portable stable IDs and explicit schema migrations. Do not add OAuth permissions, production payment changes or deploy cloud integration during Phase 1.3. Keep current implementation compatible; document adapter boundaries and migration plan rather than unnecessary refactoring.

Portable workspace includes managed bookmarks and hierarchy, tags, encrypted Layer 2 vault, saved smart queries, graph layouts/node positions/sizes, workspace preferences, timeline saved-date metadata, and other durable user-authored state. Optional cached thumbnails may be portable only by explicit choice and encrypted when private; exclude session tokens, plaintext passwords/keys, transient UI state and search history. Native Chrome bookmarks are a separate source of truth; design explicit import/reconciliation and avoid duplicate or destructive writes. Do not assume native IDs are portable. Google sign-in grants access to AppData, never decrypts Layer 2; require Password 2 on every new session/device according to lock policy. Private saved queries, layouts and metadata must be encrypted and inaccessible while locked.

Next-phase features:
- Smart Collections: named dynamic saved searches using shared query engine; no bookmark duplication; private collections encrypted and hidden while locked.
- Relationship Discovery: graph traversal through shared tags, hosts and folders, explain relationship provenance; authorized records only.
- Duplicate Discovery: exact URL and conservative normalized candidates, reviewed actions, no automatic deletion, preserve metadata and recovery.
- Graph Workspaces: named layouts, manual node dragging/resizing, persistent positions, grouping and camera settings; stable IDs, private layouts encrypted.
- Timeline Exploration: saved dates, calendar/range filters and chronological grouping, no browsing history permission.
- Command Palette: keyboard-accessible search and authorized actions, confirmations for destructive operations, no private suggestions while locked.
- Encrypted Cloud Portability: optional Plus AppData using least-privilege appdata scope; explicit opt-in, account binding, local-to-cloud and cloud-to-local migration with verified backups, offline operation and retry, versioned manifests, conflict detection/resolution across devices, no silent last-write-wins data loss. Verify recovery after uninstall/reinstall with correct Google account and vault password. Provide export/import and explicit disconnect/delete controls; never silently delete remote data or strand user data on entitlement loss. Distinguish local-only vs cloud-backed state and show sync status. Plan entitlement downgrade read/export/recovery policy before implementation. Do not promise native browser settings or entire OS workstation sync.

Qualification: local-only mode works without network/account; migration round trips, concurrent edits, offline edits, interrupted uploads, corrupt snapshots, account switches, relock, uninstall/reinstall, downgrade and recovery; privacy checks for all new persisted metadata. Document actual limitations, storage ownership and threat model. Preserve previous archives and incremental verified commits. No production deployments without approval.
