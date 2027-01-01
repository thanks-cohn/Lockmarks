# LockMarks! | Codex implementation request for v1

Build a working, installable Manifest V3 extension in thanks-cohn/Lockmarks for Tinker & Co. The main experience is exploring a visual map of saved links. A second password reveals another layer on the same map. Complete implementation, tests, visual inspection and developer packaging in one pass where possible. Continue independent work if live OAuth is unavailable. Report actual blockers honestly.

## First session and daily use

1. Connect Google on explicit action. Discover existing vaults before offering creation. On a new account explain the two layers, confirm two distinct passphrases, save and verify each vault. Handle partially completed setup without replacing the surviving file.
2. Start locked. Offer one password field. Each password opens only its own collection from cold start, including after reinstall. From an open collection, let the user enter the other password to add its layer. The usual path is first password, ordinary map, second password, combined map. No secret click sequences in v1.
3. A wrong password leaves visible data and remote files unchanged. Allow locking the second layer alone and locking everything immediately. Lock all on inactivity, restart, sign-out, account switch or loss of session state. Invalidate stale requests and clear all open views, workers, canvases, indexes, selections, undo buffers and key references. Never persist keys to survive worker suspension.
4. Provide toolbar quick save and right-click save page/link. When locked, prompt in trusted extension UI before saving. Make the destination explicit when both are open. Support open, rename, edit URL, delete, duplicate detection, folders, ordering, multi-tag assignment, search, import from bookmark HTML and encrypted export/restore per vault. Never automatically copy to native bookmarks. Validate HTTP(S) URLs and render untrusted labels as text. Disable external previews and favicon fetching.

## The visual product

Recreate the spatial feel of the four supplied graph references with original UI and synthetic demo data. Use a full-tab warm off-white canvas, compact floating controls on the left and a centered pill search bar. Keep the map dominant. Use large hollow labeled hubs, fine spokes, small satellite dots, subtle translucent cluster boundaries and generous space between islands. Dense groups should read as radial clouds at a distance. Reveal labels progressively on zoom or focus. Avoid a wall of overlapping titles.

- **Tags** creates a hub per visible tag. Connect a multi-tag bookmark to each relevant hub while preserving one bookmark identity. Include Untagged.
- **History** arranges saved links chronologically by save date, with expandable day/month groups. Use encrypted LockMarks timestamps only. Never request browser history access.
- **Website** groups by normalized hostname with labeled domain hubs and individual page satellites. No external lookup.
- Give ordinary clusters restrained blue, mint and amber accents. On second unlock keep existing hubs anchored as far as practical. Add red connecting lines, black outlines and distinctive double-ring nodes for the second collection. Preserve layer identity on shared domains and equal tag names. Never write combined graph relationships into either file.
- Support smooth pan, zoom, fit, reset, drag, expand/collapse, hover or keyboard preview, selection and explicit open. Search titles, URLs and #tags. Offer an accessible synchronized list and reduced motion. Use local rendering, clustering and label collision avoidance. Stop layout work when idle.
- Locking layer two must immediately restore the first-only map. Recompute layout from authorized records. No ghost nodes, gaps from hidden clusters, tooltips, stale pixels, tag suggestions, history, search hits, counts, quota hints, accessible text or exports derived from locked data. Exclude locked data before building the view model. CSS hiding is insufficient.

## Free and Plus

Both tiers include two passwords, both Drive vaults, all three graph modes, encryption, locking, reinstall recovery and encrypted backups. Free allows **10 distinct tags** per vault by default. This keeps one vault's usage private from the other. Normalize case and whitespace for uniqueness. Reuse existing tags freely. Enforce creation limits across edits, bulk actions and import with a preview and no silent truncation. Plus allows unlimited tags within technical limits. LockMarks!+ costs **$1.99 USD once**. No subscription or recurring renewal. 

Free allows **10 private bookmarks** in the second vault. **Plus allows unlimited private bookmarks** within technical limits. Ordinary first-layer bookmarks do not count toward this limit. Count each saved private record once regardless of its tags or graph appearances. Keep the tag allowance separate.

Enforce the limit on all additions including quick save, context menus, duplication, transfers and imports. At capacity, explain the upgrade only inside the unlocked private layer. Never silently truncate a batch or remove a source record on a blocked move. On downgrade or encrypted restore above the limit, preserve all records and allow viewing, editing, deletion, backup and recovery. Block new private additions until fewer than 10 remain or Plus is active.

Test both tiers via an isolated entitlement interface with test fixtures excluded from release builds. A downgrade must preserve reading, searching, editing existing records, recovery and export.

## Stripe Checkout and purchase recovery

Follow the [ReDown checkout flow](https://github.com/thanks-cohn/redown-chrome-extension-store-submission/blob/main/src/checkout.mjs) and [DearPaint licensing client](https://github.com/thanks-cohn/dearpaint-chrome-submission/blob/Drawing-Expansion/src/js/unlimited/licensing/client.mjs). Consult [DearPaint's sandbox test workflow](https://github.com/thanks-cohn/paintx/blob/Icon-Change/docs/stripe-test/REPORT.md) for testing patterns only. Keep these references read-only. Use separate LockMarks product, price, configuration, signing trust and licensing records. Never import another product's price, credentials, activation limits or keys.

- In Settings offer **Upgrade to LockMarks!+ — $1.99 one-time** and **Restore purchase**. Check the server's offer before opening Stripe-hosted Checkout in payment mode. Block mismatched offers. Prevent duplicate clicks across tabs and resume a pending session after restart. Explain cancellation, expiry and pending confirmation.
- Implement a separate server-side checkout and licensing service following the existing Stripe and Supabase pattern. Keep secrets server-side. Verify webhook signatures, expected environment, product, price, quantity one, USD 199-cent subtotal and paid status. Process retries idempotently by event and order. Issue one signed LockMarks entitlement per paid order. A redirect alone grants nothing.
- Verify entitlement locally and provide purchase recovery after reinstall without repurchase. Separate purchase recovery from vault decryption. Keep bookmarks, tags, vault files, passwords, keys and Drive tokens out of billing. Google Drive remains the only cloud storage for vaults.
- Sandbox only. Test success, cancellation, expiry, interrupted checkout, duplicate webhooks, invalid signatures, wrong price, cross-product rejection, restore after reinstall and licensing outages. Verify free access and vault recovery throughout. Record missing sandbox configuration as BLOCKED. Leave live checkout disabled.

## Google Drive is the sole cloud provider

Use Drive API v3 with only https://www.googleapis.com/auth/drive.appdata for file access. No other cloud, Tinker storage service, public Drive folder or server database. Read https://developers.google.com/workspace/drive/api/guides/appdata before implementing.

Inspect [ReDown's Google adapter](https://github.com/thanks-cohn/redown-chrome-extension-store-submission/blob/main/src/google.mjs) for appScope, authorization and the appDataFolder replica. Review [reinstall tests](https://github.com/thanks-cohn/redown-chrome-extension-store-submission/blob/main/tests/rdata-drive-reinstall.test.mjs) for defensive persistence patterns. Verify which paths use ordinary folders. Keep ReDown read-only and independent. Never reuse its IDs, OAuth project, secrets, ledger, branding or permissions. Document stable LockMarks extension IDs, dedicated Google application identity and Chrome/Edge OAuth setup separately.

- Store one independently encrypted, versioned JSON envelope per vault. Use opaque stable identifiers and neutral filenames. Create under parents=["appDataFolder"], discover with spaces=appDataFolder and pagination, read/update by verified file ID. Never depend on a locally remembered ID. Bind operations to the authorized account. Treat incomplete lists, duplicates, expired consent, unavailable network, corruption and missing files as separate states. Never silently initialize over uncertain data.
- Encrypt and sync each accepted edit promptly. Display Saving, Saved or Unsaved accurately. Only confirm success after remote acknowledgement and verification. Use provider-supported conditional updates verified against real Drive or a tested immutable revision strategy with conflict detection. A version check followed by an unconditional overwrite is unsafe. Preserve competing edits, offer conflict resolution and prevent stale devices resurrecting deleted data. Bound retries and reconcile uncertain writes before retrying. No shutdown-only saves.
- No persistent local vault cache. Offer retry or explicit encrypted rescue export for unsynced edits. Explain that an offline edit cannot be guaranteed durable without an acknowledged remote save or exported backup. Never delay a security lock indefinitely.
- Removing the browser extension must issue no deletion requests. Reinstall with the same Google account, app identity and correct password must restore each surviving vault without local state or licensing. Distinguish this from uninstalling the app from My Drive or manually clearing its app data, which can delete remote files. Explain this during setup and offer portable encrypted backups outside Drive by explicit user action.
- Permanent deletion requires the corresponding password, clear scope and explicit confirmation. Delete only that vault's app-managed files and revisions, verify absence and report partial failures. Preserve the other vault. Never claim removal of separately exported copies.

## Settings → Backup & Restore

Ship both actions on the full extension Settings page for Free and Plus. Work directly with Google Drive appDataFolder. No external site or manual Drive folder browsing. Show only unlocked vaults. If both are open, require an explicit single-vault selection. Always offer a generic restore entry after Google connection, including on a fresh install with no files.

### Download encrypted vault

Fetch the selected vault's latest committed appDataFolder file directly from Drive. Verify identity, integrity and revision, then save those exact encrypted bytes through the browser's download flow as a neutral .lockmarks file. Include all recovery metadata. Never export plaintext or combine layers. Explain that unsynced edits are excluded and offer the separate encrypted rescue action if needed. Show download errors accurately and release temporary resources. Remind users to keep the file and its password separately.

### Upload and restore to Google Drive

1. Open a local file picker for one .lockmarks file. Check size, format, version and parameter bounds, then require the backup password and authenticate and validate the complete contents locally before any write. Never trust the filename. Reject wrong passwords, malformed data, unsupported versions, tampering and wrong-layer files without remote changes.
2. Show the connected account, authenticated backup details and whether this creates a missing vault or replaces an existing one. Never expose the other layer. Require explicit confirmation. For replacement require current destination authentication too, warn that newer changes will be replaced, and offer a download of the current file first.
3. Restore the selected collection into appDataFolder with safe revision handling. Keep the current destination password on replacement, even for an older backup. For a missing vault use the backup password. Preserve all records, tags, timestamps and ordering regardless of current tier. Leave the other vault untouched. Abort on account changes, ambiguous matches or concurrent edits.
4. Read back and verify the remote file before reporting success. Refresh authorized views and verify recovery after a new session. Preserve the prior encrypted version during replacement for failure recovery. Reconcile uncertain writes before retrying.

### Acceptance tests

Compare downloaded bytes with the Drive source. Round-trip each vault independently through Settings after removing only disposable test data, then reopen in a clean profile. Test cancellation, damaged files, wrong password or layer, password rotation, an empty account, over-limit backups, offline failure, conflicts and interrupted uploads. Verify no unintended writes, private layer disclosures or duplicate vaults. Record real Drive results separately from mocks.

## Security and implementation

Use TypeScript, bundled dependencies and minimal MV3 permissions. Separate Drive, cryptography, session, graph, bookmark model and entitlement modules. Use established reviewed implementations of Argon2id and Web Crypto AES-256-GCM. Independently generate each vault's salt and random 256-bit data key. Wrap each key under its own password-derived key. Use unique fresh nonces per key, authenticated metadata binding vault identity, format, revision and purpose, and bounded input and KDF parameters. Benchmark on target devices. Include all necessary nonsecret parameters, wrapped key and ciphertext in each envelope. Support independent password changes and test interrupted changes. Document old backup behavior and loss of password. No master password or vendor reset.

Encrypt URLs, titles, folders, tags, history, ordering and any saved graph preferences. Never send plaintext or passwords to Google or Tinker. No analytics, remote code, sensitive logs or plaintext disk cache. Restrict extension messaging to trusted contexts. Document physical memory limits, visible Drive metadata, browser history after opening links and compromised-device risks. Avoid claims of guaranteed erasure or undetectability.

## Required evidence before release

- Run lint, type checks, unit and integration tests, packaged Chromium browser tests and dependency review. Include known-answer crypto tests, tamper rejection, wrong and swapped passwords, key separation, password changes, corrupted imports and interrupted saves.
- Seed both vaults with shared and unique tags, identical domains, distinct dates and unique private markers. Compare first-only results before and after combined mode in all three layouts. Inspect DOM, accessibility tree, rendered canvas, search, exports, extension storage and network logs. Test relocking during delayed reads and across tabs.
- Test private bookmark 10 succeeds and 11 is blocked on Free, deletion frees a slot, Plus exceeds 10, and downgrade or restore preserves all records. Exercise bulk and concurrent additions, multi-tag bookmarks, ordinary saves at private capacity and no quota disclosures while locked.
- Test free tags 10 and 11, reuse, rename, bulk import, Plus over 10 and downgrade. Test 500, 10,000 and 50,000 synthetic bookmarks. Record actual timings, hardware and memory. Capture synthetic screenshots of locked, first-only, combined and relocked views across all graph modes.
- Exercise revoked authorization, account switching, competing clients, duplicate files, quota errors, timeout after upload, worker restart, deletion isolation and backup restore. In a dedicated authorized test account save both vaults, uninstall the browser extension, reinstall under the same identity and compare every restored field. Repeat in a fresh profile. Never delete real user data. Mark live Drive and Edge checks BLOCKED if unavailable. Mock tests cannot establish reinstall survival.
- Deliver source, lockfile, setup README, threat model, vault format, permission rationale, automated tests, reproducible developer ZIP with manifest at root, checksum and PASS/FAIL/BLOCKED report with commands and commit. Keep secrets, test data and development overrides out of the package. Record open risks and require independent review before strong security claims. No production changes, live charges, publishing or store submission.
