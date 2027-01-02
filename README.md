# LockMarks! · Tinker & Co.
[Owner testing and checksums](whats-missing.md) · [Current qualification matrix](QUALIFICATION.md) · [Store listing draft](STORE.md)
Settings → Bookmark preview images → Automatically recover website pictures opts in one open layer at a time. The first grant covers HTTP and HTTPS websites and CDNs. Keep the dashboard open. Use a synthetic profile first. Requests disclose IP and requested paths. HTTP is unencrypted. The private switch requires unlock. Turn off to abort and retain cached images, clear to delete them and stop automatic recovery, or revoke access for both layers.
Phase 1.4 WIP · [Current audit and action inventory](docs/PHASE-1.4-AUDIT.md) · [Status](STATUS.md) · [Requirements](docs/LockMarks-Phase-1-Completion.md). Earlier instructions below describe archived versions. Do not run historical builds in this checkout.
Run npm ci, npm run check, npm run lint and npm test. npm run build writes dist and LockMarks-E31-owner.zip. npm run release writes release and LockMarks-E31-store.zip. Compare each using python tests/package_check.py and STORE=1 python tests/package_check.py respectively. These are unqualified candidates.
After HTML import or vault restore choose Get preview images or Later. Review sites under Settings → Bookmark preview images. Optional visits disclose IP and page activity. Automatic HTML retrieval requires separate consent. After reopening use All missing. Backups exclude preview images.
Settings → Bookmark preview images → Scan larger pages raises the HTML scan limit from 512 KB to 2 MB by default when enabled. Choose 513–8,000 decimal KB. Retry with Review sites. Changing the limit does not download anything.
Preview cards start with local constellation art. Text-only cards in Settings hide visuals. Embedded raster icons from bookmark HTML may appear offline even without site grants. Clearing the layer image cache removes those copies.
In manual mode, use Review additional image hosts to approve other sources. Hidden redirects cannot be followed safely. In automatic mode the browser grant covers eligible secondary sites. Artwork-only and text-only pause automatic recovery. Switch back to Prefer website images for cached pictures.
Choose Retry generated cards to revisit every eligible card without a full picture. Retry failed uses this session’s failures. Use Refresh all for an explicit refresh. Check the full collection count and expand Bookmarks without a genuine picture for individual reasons. Keep private titles local.
[Optional Drive design and recovery protocol](docs/PHASE-2-DESIGN.md) is a proposal only. The current extension has no live cloud or billing service.
Use Folder to group by containing folder. History shows saved days or months in the local time zone. Undated items do not match calendar predicates.
Choose Layout to switch among eight maps. Group by Website, Folder, Tags or History independently. Select a cluster, orbit, sector or pulse to inspect it. In Synapse select a bookmark. Use Back for the overview. Layout and grouping sync locally across open dashboards.
Settings → Graph → Ambient Motion defaults to Off. Subtle floats 2–5 pixels, Relaxed moves more slowly over 1–3 pixels. At 200 leaves and above, only a few decorative lights move in small steps. Reduced motion takes priority.


Phase 1.3 development · [Status and feature inventory](STATUS.md) · [Audit](docs/PHASE-1.3-AUDIT.md) · [Test evidence](docs/TESTING.md) · [Architecture](docs/ARCHITECTURE.md) · [Development log](docs/DEVELOPMENT.md)

Use Node 24, npm, zip, unzip and Python with Playwright and /usr/bin/chromium. Run `npm ci` then `npm run build` to produce LockMarks-dev-1.3.zip. Preserve older archives. Back up and verify recovery in a separate test profile before switching installations.

Use Filters in either search. Try `folder:"Field notes" -title:old`, `tag:music tag:guitar`, `website:example.org` or `date:last7days layer:1`. Saved dates use local days. From and Through are inclusive. Arrow keys and Enter choose a suggestion. Enter again submits the drawer. All resets filters. Both tiers have the same controls.

Settings → Graph previews → Preview position offers Auto, nine anchors and Custom. Drag the grip or focus it and use arrows (Shift for larger steps). Home or Reset position restores Auto. Only the dashboard card moves.

**Privacy on shared computers** · Password 1 hides this page from casual viewers. Chrome still shows Layer 1 bookmarks. Password 2 unlocks the encrypted private vault locally. Both locks work on Free and Plus. A future Google sign-in cannot substitute for Password 2. Opening links can leave history and network traces. An unlocked session, compromised browser or modified extension may expose content. Locking cannot guarantee memory erasure. Missing prompts or failed passwords cannot identify a viewer. There is no monitoring or email alert.

## Install and check Phase 1.3 in five minutes

[LockMarks-dev-1.3.zip](LockMarks-dev-1.3.zip) · **PARTIAL developer qualification** · [Tested source](https://github.com/thanks-cohn/Lockmarks/commit/0311c8bfb4555373da96b091c7ec53fe459a28eb)

SHA-256 `7e756340109932cd7e55e50849012874e0c9b6afe11933eeadd542f520ceb232`

1. Before changing paths, unlock the existing private vault, export an encrypted backup and retain its password. Keep the old profile and installation intact. Use a disposable, unsynced profile with synthetic bookmarks for these checks.
2. Verify the ZIP hash. Extract to its own folder. Where administrator policy permits, open `chrome://extensions`, enable Developer mode and choose **Load unpacked** on the folder containing manifest.json. Confirm 1.3.0 and no new permissions. Open the dashboard from the toolbar popup.
3. Create different passwords. Use two folders with the same child name. Search by ancestor, add a quoted tag and exclude a host. Submit a different drawer query. Check the graph stays fixed and the menu review contains only matching records. Cancel it.
4. Turn on parent hostnames. Pan a singleton partly beyond each edge. Check names remain readable around the controls. Try the nine anchors, move the grip with a pointer and keyboard, reopen the dashboard and reset. Check the toolbar popup remains unchanged.
5. Relock during suggestions and during a preview in a second dashboard. Check that Password 1 alone shows only ordinary bookmarks. Exercise real optional grant refusal and revocation using controlled HTTPS sites. Check that image caching starts off and no graph interaction contacts a site.

**Restore and rollback** · In a separate test installation use Settings → Restore backup with the original backup password. Replacing a vault also needs its current password. Verify counts, tags and sample records before retiring anything. A backup excludes Chrome bookmarks, ordinary tags and preview preferences. To roll back, return to the preserved installation and profile. Never uninstall the only copy or restore over a newer vault without a verified backup. A snapshot cannot recover subsequent edits. Inspect pending transfers individually. Do not replay native removals.

## Historical 1.2 handoff

[Download LockMarks-dev-1.2.zip](./LockMarks-dev-1.2.zip) · [Qualification](docs/TESTING.md) · [Feature inventory](STATUS.md) · [Architecture](docs/ARCHITECTURE.md) · [Development history](docs/DEVELOPMENT.md)

Version 1.2.0 · developer build from `7c8633033226334e21da975a3d40b28833410206` on `phase-1.2-graph-management`

SHA-256 `97117110f89de7a65103a3599d1acba3fa40b25199ad63d0c7544e80f9ab3b65`

Back up the encrypted vault before changing installation paths. Keep the existing installation until you verify recovery. Use a disposable unsynced Chrome profile and synthetic bookmarks. Extract the ZIP, open chrome://extensions, enable developer mode where permitted and load the directory containing manifest.json. Installed behavior is BLOCKED here by administrator policy.

Right-click a graph target or use Shift+F10. Ctrl or Cmd with click or Space toggles bookmarks. Shift-drag selects visible dots. Review each direction separately. Fit returns to overview. Settings offers independent optional image downloads. Clear stored images under Layer 2 also turns off automatic retrieval.

## Historical Phase 1.1 handoff

[Download LockMarks-dev-1.1.zip](./LockMarks-dev-1.1.zip) · [Status](STATUS.md) · [Development log](docs/DEVELOPMENT.md) · [Architecture](docs/ARCHITECTURE.md) · [Test report and screenshots](docs/TESTING.md)

**Export and verify an encrypted backup before changing your extension folder, installation path or Chrome profile.** Use the existing popup to unlock Layer 2 and choose **Back up vault**. Keep the original installation until you confirm recovery.

Version 1.1.0 · branch `phase-1.1-graph` · build revision `df52ae4a6aa4b6bc0e4a13dab7eab814e1542672`

SHA-256 `3e1529652c7d06377feed2f054eae9fda1af2b315c7c13150c21ae4e35de2a81`

The inherited `LockMarks-dev.zip` is the old 1.0 build and remains unchanged.

![Website map with synthetic bookmarks](docs/graph/after-Website.png)

**Use a disposable, unsynced Chrome profile and synthetic bookmarks.** The Chromium harness exercised the packaged UI with simulated Chrome APIs. Administrator policy blocked loading the unpacked extension here. Native writes, toolbar and service worker behavior, and real restart and removal still need an installed test.

## Five-minute owner check

1. Extract the ZIP to a folder you can keep. Open `chrome://extensions`, enable Developer mode where permitted, choose **Load unpacked** and select the folder directly containing `manifest.json`. Pin LockMarks! in the toolbar.
2. Open an HTTPS test page. Save to Layer 1 with a folder and two tags. Check Chrome’s bookmark manager. Right-click a link and try **Save to LockMarks!** as well.
3. Choose **Open Graph**, create Password 1 and check the Website map. Zoom over a hub, drag it, then try Fit and Reset. Switch to Tags and History. Search by #tag in the top pill, then clear it. Open **Bookmarks** and expand two letters. Type a different query in the drawer and press Enter. Clear to restore the sections. Reload and check the gate.
4. Choose **Unlock Private** and create a different Password 2. In Bookmarks choose Manage, expand a letter and select a disposable Chrome bookmark and move it. Confirm only that leaf disappears from Chrome. Download **Back up vault**. Lock Private and check the title disappears from search and the list.
5. Restart Chrome. Check the page gate, then unlock both layers and verify the private record. Try **Settings → Developer only · Test tier**. Switching Free and Plus relocks private access. Move back to a chosen Chrome folder only if the address may become visible and sync.

## Protect your data

Password 1 protects only this page. Chrome bookmarks, sync, history and ordinary tags remain outside the vault. Password 2 alone can open the private popup and download the encrypted backup even if Password 1 is lost. No password reset is available. Keep old passwords for old backups.

Before removal, verify the downloaded .lockmarks file in another disposable profile using Settings → Restore backup. Replacement overwrites all private items including hidden ones and retains the destination password. Ordinary tags are local and excluded. Removing the extension or changing profile may lose local data. Never uninstall as a first troubleshooting step.

If a transfer stalls, reopen Private and inspect both copies. Resolve the pending operation before repeating the save. Choose **Keep existing copies** when uncertain. Chrome cannot atomically check and remove a bookmark. Avoid simultaneous edits. Full technical limits and recovery steps are in [architecture](docs/ARCHITECTURE.md).

## Development

Use Node 24, npm and Info-ZIP. On branch `phase-1.1-graph`, inspect `git status`, `git log -5` and STATUS.md. Run `npm ci`, `npm run lint`, `npm run check`, `npm test` and `npm run build` to produce dist and the ZIP. Run `npm run release` for the separate release directory without the developer switch. See [testing](docs/TESTING.md) to reproduce the browser harness. No server, sign-in or remote service is needed at runtime.

Keyboard controls include Tab to focus a graph item, Enter or Space to toggle a hub or preview a bookmark, F on a focused hub to frame it and Escape to dismiss an open menu, preview or drawer. Use the row menu for individual actions. The alphabetical list leaves native folder order unchanged. The manual order arrows edit the source folder.
