# LockMarks! · Tinker & Co.


Phase 1.3 development · [Status and feature inventory](STATUS.md) · [Audit](docs/PHASE-1.3-AUDIT.md) · [Test evidence](docs/TESTING.md) · [Architecture](docs/ARCHITECTURE.md) · [Development log](docs/DEVELOPMENT.md)

Use Node 24, npm, zip, unzip and Python with Playwright and /usr/bin/chromium. Run `npm ci` then `npm run build` to produce LockMarks-dev-1.3.zip. Preserve older archives. Back up and verify recovery in a separate test profile before switching installations.

Use Filters in either search. Try `folder:"Field notes" -title:old`, `tag:music tag:guitar`, `website:example.org` or `date:last7days layer:1`. Saved dates use local days. From and Through are inclusive. Arrow keys and Enter choose a suggestion. Enter again submits the drawer. All resets filters. Both tiers have the same controls.

Settings → Graph previews → Preview position offers Auto, nine anchors and Custom. Drag the grip or focus it and use arrows (Shift for larger steps). Home or Reset position restores Auto. Only the dashboard card moves.

**Privacy on shared computers** · Password 1 hides this page from casual viewers. Chrome still shows Layer 1 bookmarks. Password 2 unlocks the encrypted private vault locally. Both locks work on Free and Plus. A future Google sign-in cannot substitute for Password 2. Opening links can leave history and network traces. An unlocked session, compromised browser or modified extension may expose content. Locking cannot guarantee memory erasure. Missing prompts or failed passwords cannot identify a viewer. There is no monitoring or email alert.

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
