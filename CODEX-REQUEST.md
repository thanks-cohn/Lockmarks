# LockMarks! Phase 1.2 — Graph actions and previews

Implement on phase-1.2-graph-management only. Continue from the branch tip. [Phase 1.1 at 18d6edb](https://github.com/thanks-cohn/Lockmarks/tree/18d6edbe82f401bd4e0d00b0f07fd46cb46f6d26) is the regression baseline. Read AGENTS.md. Deliver an installable local developer build. Keep the current visual language, D3 map, alphabetical drawer, independent search controls and existing data compatible.

## Preview behavior

In Settings add **Graph previews** with **On hover** (default for new and existing installations with no preference) and **On click**. Both tiers get both choices. Apply immediately across open graph pages, survive restart, and store only the non-sensitive mode locally. Changing modes dismisses the current preview and cancels scheduled callbacks.

- Use the existing bookmark detail card in src/ui.ts. Show title, URL, folder, authorized tags and explicit Open. Use text-safe rendering. This is local metadata only. Never visit or fetch a page, image, favicon or remote preview on hover.
- Hovering a bookmark for about 150 ms displays its card. Moving to another bookmark updates the same card. Latest target wins, even with fast movement. Allow a short leave grace period to reach the card. Keep it open over the card or while its controls have focus. Avoid covering the target. Hover never calls focus(), selects, navigates, moves the camera, rebuilds the graph or resets the idle timeout.
- Clicking a bookmark pins its preview until dismissal or another explicit choice. In On click mode hover may highlight links but must never expose the detail card or a duplicate text tooltip. Enter/Space and touch tap can explicitly open a preview in either mode. Preserve intentional keyboard focus and restore focus on keyboard dismissal. Keep existing hub expand/collapse behavior. Hovering a hub may highlight its connections without opening a bookmark.
- Suppress hover while dragging, panning, zooming, box-selecting or using a menu/dialog. Cancel pending timers on leave, Escape, mode or dataset changes, lock, downgrade and disposal. Close stale previews and menus immediately. Require fresh input to reopen. Never let a delayed callback reveal locked records.

## Context menus inside the extension tab

Use a custom, keyboard-accessible menu on graph targets only. Preserve the existing browser right-click save command for normal web pages and native text-field menus. Match the ivory interface with compact labels, subtle shadows, dividers and clear focus. Clamp to the viewport. Only one menu at a time. Support Shift+F10 or the menu key, arrows, Enter, Escape, outside dismissal and focus return. Stop right-click from also invoking D3 drag, zoom, preview or expansion.

| Target | Actions |
| --- | --- |
| Bookmark | Open, edit, manage tags, move to the opposite layer, duplicate, delete |
| Website, tag, Untagged, history day or month hub | Focus, view members, select members, assign tags, move group to opposite layer |
| Selected records | Show unique count, manage tags, move eligible selection in one direction |
| Blank canvas | Fit, reset layout, switch Website / Tags / History |

Keep deletion individual and confirmed for this update. No new one-click mass delete. Support Ctrl/Cmd+click toggling and Shift+drag rectangle selection without breaking ordinary pan. Provide an equivalent keyboard selection path. Right-clicking an unselected bookmark targets only that bookmark. A selected bookmark targets the current selection. For mixed layers offer separately counted directions and never move records both ways at once.

Resolve membership from the authorized source layer and current graph mode using src/layout.ts and the graph's canonical group keys. Include all eligible members of a collapsed group. When graph search is active, default to matching members only and say so in the label and confirmation. Drawer search never changes graph scope. Deduplicate by layer plus stable ID, never URL, node position or tag count. Equal domains or tag names across layers must stay distinct. Distinguish same-URL bookmarks in different folders. Show a review list with counts and allow deselection.

## Safe round trips

1. Reuse the existing session, transfer and recovery code in src/service.ts, including moveIn and moveOut. Password 1 gates the full page. Password 2 alone unlocks the vault. Prompt for it when needed without losing the proposed ordinary selection. Cancel or wrong password produces zero writes. After unlock revalidate the original source IDs. Never broaden the selection automatically.
2. Preflight the complete proposed batch before writing. Check current membership, changed records, writable sources, target folders, pending operations, tier and distinct destination tags. Free allows ten stable private bookmark slots and ten distinct tags per layer. Plus removes these product caps. Overflow stays inaccessible. If the batch cannot fit, write nothing and let the user explicitly choose a smaller set or adjust tags. No silent truncation, tag loss, duplicate writes or quota bypass. Moving out must not require a free private slot.
3. Confirm direction, count and any visibility or Chrome Sync implications once per reviewed batch. Warn before removing native copies because private storage is local. Restore to verified original writable folders when known, otherwise offer a picker. Never assume folder IDs are portable across profiles. Allow a destination override. Preserve titles, URLs, permitted tags and original date context where supported. Explain any native timestamp limitations.
4. Serialize writes, recheck permissions and source identity at execution, and disable duplicate submission. Verify the encrypted destination before removing any exact native ID. Verify each restored native bookmark and its metadata before removing the private source. Chrome and IndexedDB writes are separate. Preserve the verified copy on failures, reconcile pending operations and report completed, unchanged and unresolved counts. Never blindly rerun a batch. Stop new destructive steps on lock or invalidation and require fresh confirmation after recovery. Never replay native removals from backups.
5. Update affected hubs, edges, counts and drawer incrementally without resetting the camera. Private nodes use red connections and black accents. Locking must immediately clear private selections, menu labels, previews, accessible content, timers and stale bound data. Revalidate by current authorized ID before every action. Never expose private counts while locked.

## Evidence and delivery

- Add packaged pointer and keyboard tests for first-run hover, rapid target changes, pinned cards, crossing into the card, no focus theft, no automatic navigation, click-only behavior, persistence, touch fallback, lock during delay and mode switches. Check menu placement near all edges, dismissal and coexistence with drag, zoom and both search fields.
- Test individual and group transfers both ways in Website, Tags and History including month/day, Untagged, collapsed, filtered, overlapping tags, equal URLs, mixed selection, deleted folders, read-only entries, wrong password, cancellation, double submission and a full Free vault. Test 6 used plus 5 requested rejects all, then an explicit 4 succeeds. Exercise interruption after destination write, relock mid-batch, restart, retry and downgrade. Verify no missing records, silent partial success or duplicate retries.
- Run Phase 1.1 regressions including 500/1,000 records. Compare graph latency and pointer feedback against the prior report. Record slow frames and unresolved misses. Capture synthetic screenshots of both preview modes, Settings, menus, transfer review, completion and relock. Include a short manual test.
- Set manifest version 1.2.0. Update build.mjs, package verification and Python UI harnesses to exercise LockMarks-dev-1.2.zip exclusively for acceptance. Retain old ZIPs unchanged. Verify clean reproducible builds, root manifest, SHA-256 and release-mode exclusion of the developer switch. Deliver the exact tested ZIP with download link, source revision, test results and limitations. Stop before Phase 2.
