# LockMarks! · Tinker & Co.

Phase 1.1 under development on phase-1.1-graph. Build with npm run build for LockMarks-dev-1.1.zip · [Status](STATUS.md) · [Development log](docs/DEVELOPMENT.md) · [Architecture](docs/ARCHITECTURE.md) · [Testing and screenshots](docs/TESTING.md)

Historical Phase 1 LockMarks-dev.zip checkpoint `a3b3ac50c54d391e719a001ab945e33bb4372242` on `work`.

SHA-256 `373c3ebddc071ee35fd5f89dd58458241c8e652104ce8581f955a20d10d2a30b`

**Use a disposable, unsynced Chrome profile and synthetic bookmarks.** The Chromium harness exercised the packaged UI with simulated Chrome APIs. Administrator policy blocked loading the unpacked extension here. Native writes, toolbar and service worker behavior, and real restart and removal still need an installed test.

## Five-minute owner check

1. Extract the ZIP to a folder you can keep. Open `chrome://extensions`, enable Developer mode where permitted, choose **Load unpacked** and select the folder directly containing `manifest.json`. Pin LockMarks! in the toolbar.
2. Open an HTTPS test page. Save to Layer 1 with a folder and two tags. Check Chrome’s bookmark manager. Right-click a link and try **Save to LockMarks!** as well.
3. Choose **Open Graph**, create Password 1 and explore Tags, History and Website. Search by #tag. Manage includes HTML import to a chosen folder. Reload and check the page gate.
4. Choose **Unlock Private** and create a different Password 2. Select a disposable Chrome bookmark and move it. Confirm only that leaf disappears from Chrome. Download **Back up vault**. Lock Private and check the title disappears from search and the list.
5. Restart Chrome. Check the page gate, then unlock both layers and verify the private record. Try **Settings → Developer only · Test tier**. Switching Free and Plus relocks private access. Move back to a chosen Chrome folder only if the address may become visible and sync.

## Protect your data

Password 1 protects only this page. Chrome bookmarks, sync, history and ordinary tags remain outside the vault. Password 2 alone can open the private popup and download the encrypted backup even if Password 1 is lost. No password reset is available. Keep old passwords for old backups.

Before removal, verify the downloaded .lockmarks file in another disposable profile using Settings → Restore backup. Replacement overwrites all private items including hidden ones and retains the destination password. Ordinary tags are local and excluded. Removing the extension or changing profile may lose local data. Never uninstall as a first troubleshooting step.

If a transfer stalls, reopen Private and inspect both copies. Resolve the pending operation before repeating the save. Choose **Keep existing copies** when uncertain. Chrome cannot atomically check and remove a bookmark. Avoid simultaneous edits. Full technical limits and recovery steps are in [architecture](docs/ARCHITECTURE.md).

## Development

Use Node 24, npm and Info-ZIP. On branch `phase-1.1-graph`, inspect `git status`, `git log -5` and STATUS.md. Run `npm ci`, `npm run lint`, `npm run check`, `npm test` and `npm run build` to produce dist and the ZIP. Run `npm run release` for the separate release directory without the developer switch. See [testing](docs/TESTING.md) to reproduce the browser harness. No server, sign-in or remote service is needed at runtime.

Phase 1.1 starts in Website. Click Bookmarks to open the alphabetical drawer. Press Enter in its search field to submit. The top pill searches the graph live. Use Manage for native selection and the row menu for individual actions.
