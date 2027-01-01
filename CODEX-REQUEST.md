# LockMarks! | Build the first local Chrome test extension

Work in thanks-cohn/Lockmarks only. Implement Phase 1 now. Deliver a working Manifest V3 extension for Tinker & Co. that the owner can extract and load unpacked in Chrome without installing development tools. Build actual functionality, test it and fix failures before handoff. A plan, mock website or temporary in-memory demo does not satisfy this request.

## Phase 1 scope and order

1. Get the smallest complete path running first. Create two passwords → save into each vault → lock → restart Chrome → unlock → find and open the saved links. Package a checkpoint.
2. Complete the Free/Plus switch, graph, editing, quick saves, imports and encrypted backup/restore below. Test the final ZIP after extracting it into a clean directory. Preserve a runnable build if an individual check is blocked.
3. Work offline at runtime with bundled assets. No Google sign-in, OAuth, cloud code, remote storage, external repository access, keys or backend setup. Only deliberately opening a saved website should navigate externally. No network dependency for the extension itself.

Use one tier policy shared by every entry point. Default to Free. Provide an isolated developer-only Free/Plus selector to exercise transitions without checkout, a license code or a server. It must work in the developer ZIP, be visibly labeled, and be absent from release builds. Do not infer Plus from a backup, URL, bookmark count or imported settings. No Stripe or Supabase SDKs, configuration, calls, credentials, purchase screens or infrastructure in Phase 1. Stop after packaging and reporting. Edge qualification, large stress runs and external review are later release checks, not prerequisites for a working Chrome build.

## First session and daily use

1. Offer Create vaults and Restore encrypted backup on first launch. Label this build “Local test build • Back up before uninstalling”. Confirm two distinct nonempty passphrases, create both vaults atomically and reopen them for verification. For partial restores allow opening the surviving vault and adding the missing one independently. Never silently replace an existing vault.
2. Start locked. Offer one password field. Each password opens only its own collection from cold start, including after a browser restart or explicit backup restoration. From an open collection, let the user enter the other password to add its layer. The usual path is first password, ordinary map, second password, combined map. No secret click sequences in v1.
3. A wrong password leaves visible data and stored vaults unchanged. Allow locking the second layer alone and locking everything immediately. Lock all on inactivity, restart, owner page closure or loss of session state. Invalidate stale requests and clear all open views, workers, canvases, indexes, selections, undo buffers and key references. Never persist keys to survive worker suspension.
4. Provide toolbar quick save and right-click save page/link. When locked, prompt in trusted extension UI before saving. Make the destination explicit when both are open. Support open, rename, edit URL, delete, duplicate detection, folders, ordering, multi-tag assignment, search, import from bookmark HTML and encrypted export/restore per vault. Never automatically copy to native bookmarks. Validate HTTP(S) URLs and render untrusted labels as text. Disable external previews and favicon fetching.

## Local persistence and backup

- Implement a storage interface for discovery, reading, creating, revision-checked replacement and deletion of encrypted vaults. Implement only IndexedDB in the extension origin now. Keep crypto, UI and tier policy independent of storage. Persist one portable, versioned encrypted JSON envelope per vault with authenticated layer, vault ID, format and revision. Keep the two vaults independent.
- Prepare encryption before starting a short write transaction. Compare the expected revision and identity and commit in that same transaction. Use one transaction for cross-vault moves. Show Saved only after transaction completion. On stale writes, quota failures or aborts retain the previous data and offer a safe retry. Never replace unreadable data with an empty vault. Lock invalidates outstanding UI callbacks. No shutdown-only saves.
- Reuse one trusted full-tab editor for toolbar and context-menu actions. Handle duplicate windows, worker restarts and stale sessions explicitly. Never put pending URLs or titles into persisted queues or extension page URLs. If the target is locked, prompt and confirm the destination before writing.
- Settings → Backup & Restore must work on both tiers. Download one selected unlocked vault as a neutral .lockmarks file containing its complete committed encrypted envelope, including overflow and slot membership. Keep keys and passwords out of the filename and export no plaintext. Verify file bytes against storage. Explain that removing the extension or changing its ID/profile can lose local data. No automatic reinstall recovery in Phase 1.
- Allow restore before setup and from Settings. Bound file size and KDF parameters, authenticate with the backup password and validate schema, IDs, layer and slots before writing. Reject damaged or wrong-layer files. Restoring one vault never touches the other. On replacement also authenticate the destination, offer backup, warn about all replaced data and require confirmation. Retain the destination password and write a fresh revision. On creation use the backup password. Reject password collisions against the other layer during creation, restoration and password changes without displaying its data. Verify by reopening after commit. Cancellation or failed validation leaves storage untouched.
- Whole-vault deletion requires the corresponding password and separate explicit confirmation. Never delete independently downloaded backups.

## The visual product

Use the description here even if reference images are unavailable. Use original UI and synthetic data for tests only. Use a full-tab warm off-white canvas, compact floating controls on the left and a centered pill search bar. Keep the map dominant. Use large hollow labeled hubs, fine spokes, small satellite dots, subtle translucent cluster boundaries and generous space between islands. Dense groups should read as radial clouds at a distance. Reveal labels progressively on zoom or focus. Avoid a wall of overlapping titles.

- **Tags** creates a hub per visible tag. Connect a multi-tag bookmark to each relevant hub while preserving one bookmark identity. Include Untagged.
- **History** arranges saved links chronologically by save date, with expandable day/month groups. Use encrypted LockMarks timestamps only. Never request browser history access.
- **Website** groups by normalized hostname with labeled domain hubs and individual page satellites. No external lookup.
- Give ordinary clusters restrained blue, mint and amber accents. On second unlock keep existing hubs anchored as far as practical. Add red connecting lines, black outlines and distinctive double-ring nodes for the second collection. Preserve layer identity on shared domains and equal tag names. Never write combined graph relationships into either file.
- Support smooth pan, zoom, fit, reset, drag, expand/collapse, hover or keyboard preview, selection and explicit open. Search titles, URLs and #tags. Offer an accessible synchronized list and reduced motion. Use local rendering, clustering and label collision avoidance. Stop layout work when idle.
- Locking layer two must immediately restore the first-only map. Recompute layout from authorized records. No ghost nodes, gaps from hidden clusters, tooltips, stale pixels, tag suggestions, history, search hits, counts, quota hints, accessible text or exports derived from locked data. Exclude locked data before building the view model. CSS hiding is insufficient.

## Free and Plus — Phase 1 acceptance contract

| Capability | Free | LockMarks!+ |
| --- | --- | --- |
| Ordinary bookmarks | Unlimited | Unlimited |
| Accessible private bookmarks | 10 | Unlimited |
| Distinct tags per vault | 10 | Unlimited |
| Both passwords, encryption, local persistence, graph modes and full encrypted backup/restore | Included | Included |

Unlimited means no product cap within technical bounds. The future Plus price is $1.99 USD once. Passwords unlock vaults. The tier determines which unlocked items the application exposes. The limit is a product rule, not a separate cryptographic boundary. A password holder with an encrypted backup can use independent software to read its contents.

### Which ten

1. Give records immutable unique IDs and original UTC creation times. For a private collection without prior slot assignments, select the oldest ten by creation time ascending, breaking ties by stable ID in byte order. Validate IDs and dates. For legacy missing dates use a documented stable fallback after dated entries and persist it on migration. Renaming, sorting, editing, filtering or opening a link never changes eligibility.
2. Keep ten stable Free slots inside the authenticated encrypted private vault, including in Plus and backups. Initialize once before the first mutation, even if initially on Plus. Empty slots are valid. Distinguish an initialized empty set from missing legacy metadata. Validate unique existing references and the ten-slot maximum. Preserve assignments across writes, password changes, restarts, downloads, manual restores after reinstall and tier changes. A read-only legacy open may derive the same selection deterministically without writing.
3. Deleting a visible record frees its slot for a genuinely new save. Never fill it by promoting an existing overflow entry. Apply the same rule to moves out. Keep existing assignments on upgrade and subsequent downgrade. Fill vacancies only with newly created records in stable order. Filter or sort only after applying slot membership. Never recalculate a sliding top ten. Restoring a complete older snapshot intentionally restores its original membership. No claim of tamper-proof licensing.
4. On Free enforce membership before list, graph, history, search, suggestion, duplicate lookup, folder, tag, count, preview and accessibility projections. Recheck IDs at open, edit, delete, move and bulk action boundaries. Do not send overflow to renderers. On downgrade invalidate outstanding work and rebuild all views immediately. Do not reveal private quota information before private unlock. The full encrypted backup is the explicit exception. Preserve overflow during every save and restore. Never serialize the filtered UI as the complete vault.

### Tags and writes

Normalize whitespace, Unicode and case for distinct tag names within each vault. Reuse tags freely. Use stable tag IDs and the same ten-slot policy independently per vault for excess tags. On initial selection prioritize tags attached to Free-visible bookmarks, then sort by original creation time and stable ID. Hide overflow tag labels and associations on Free without losing them. Show a tag on the map only if attached to an accessible bookmark. Preserve hidden associations on edits. Do not let private tag usage affect ordinary quotas.

Check all mutations centrally, including toolbar, right-click, duplication, transfers, HTML import and concurrent requests. Count each bookmark once regardless of tags. Serialize same-session writes and recheck eligibility before commit. Reject over-limit batches with a preview and no partial changes. Never delete a move source before the destination is confirmed. Full encrypted restore accepts oversized collections and preserves them intact without granting Plus. A normal edit must never discard hidden records. Whole-vault replacement or deletion must warn that inaccessible records are included.

## Eligibility edge cases

Apply oldest-first selection to the first oversized snapshot without assignments. For vaults already tracked, maintain stable slots. Do not recompute on each downgrade. In a fresh bulk import assign by original date, then ID, not file order. Keep test fixtures for both unassigned and previously assigned backups. If only the private layer was open, locking it returns to the locked screen. The developer switch changes tier only and never unlocks either vault.

## Security and implementation

Keep the unlocked model in a trusted extension page with explicit ownership and lifetime. Route quick saves through that owner. Recheck lock deadlines on resume and before actions. If session ownership is lost, lock rather than relying on service-worker globals. Use TypeScript, bundled dependencies and minimal MV3 permissions. Separate storage, cryptography, session, graph, bookmark model and entitlement modules. Use established reviewed implementations of Argon2id and Web Crypto AES-256-GCM. Independently generate each vault's salt and random 256-bit data key. Wrap each key under its own password-derived key. Use unique fresh nonces per key, authenticated metadata binding vault identity, format, revision and purpose, and bounded input and KDF parameters. Benchmark on target devices. Include all necessary nonsecret parameters, wrapped key and ciphertext in each envelope. Support independent password changes and test interrupted changes. Document old backup behavior and loss of password. No master password or vendor reset.

Encrypt URLs, titles, folders, tags, history, ordering and any saved graph preferences. Never send plaintext or passwords to Google or Tinker. No analytics, remote code, sensitive logs or plaintext disk cache. Restrict extension messaging to trusted contexts. Document physical memory limits, browser history after opening links and compromised-device risks. Avoid claims of guaranteed erasure or undetectability.

If Argon2id uses WebAssembly, bundle the binary locally and declare only the necessary MV3 extension-page CSP allowance for WebAssembly. Verify real password creation and reopening in the installed ZIP. No remote scripts, unsafe JS evaluation, weaker crypto fallback or secret material in logs.

## Phase 1 test and delivery checklist

- Regression fixture with 500 private records, shuffled names, tied dates, shared domains and unique hidden markers. Restore on Free with no code. Assert exact oldest ten IDs. Rename and sort, delete one, verify nine remain and item 11 never appears. Save one new bookmark, download the updated backup, restart, reinstall and restore the updated backup. Verify the same ten IDs. Switch to Plus and verify all 500 surviving records including the new one. Switch back and verify the same Free membership. Repeat for excess tags. Check stale direct actions and cross-tab downgrade. Verify a full encrypted export still round-trips all records.
- Treat the graph description above as self-contained if the original images are unavailable. For Chrome's first build use small fixtures and the 500-record case. Track larger datasets and Edge separately.

- Run lint, type checks, unit and integration tests, packaged Chromium browser tests and dependency review. Include known-answer crypto tests, tamper rejection, wrong and swapped passwords, key separation, password changes, corrupted imports and interrupted saves.
- Seed both vaults with shared and unique tags, identical domains, distinct dates and unique private markers. Compare first-only results before and after combined mode in all three layouts. Inspect DOM, accessibility tree, rendered canvas, search, exports, extension storage and network logs. Test relocking during delayed reads and across tabs.
- Test private bookmark 10 succeeds and 11 is blocked on Free, deletion frees a slot, Plus exceeds 10, and downgrade or restore preserves all records. Exercise bulk and concurrent additions, multi-tag bookmarks, ordinary saves at private capacity and no quota disclosures while locked.
- Test free tags 10 and 11, reuse, rename, bulk import, Plus over 10 and downgrade. Test 500 now. Defer 10,000 and 50,000 synthetic bookmarks to release qualification. Record actual timings, hardware and memory. Capture synthetic screenshots of locked, first-only, combined and relocked views across all graph modes.
- Exercise failed writes, interrupted setup, quota errors, two simultaneous last-slot saves, wrong passwords, cross-layer password collision, tampering, worker suspension and locking during an edit. Test restore into an empty profile and replacement over existing data. Verify a full restart without importing anything first. Separately test removal and manual restore using downloaded files in a disposable profile.
- From a clean checkout build the unpacked directory and LockMarks-dev.zip with manifest.json at the archive root. Include the labeled developer switch in this ZIP. Exclude secrets, test fixtures and unrelated overrides. Verify a separate release-mode build excludes the switch. No publication, store submission or production changes.
- Deliver source, lockfile, installable ZIP, SHA-256, short README with Chrome load-unpacked steps, five-minute manual test, vault format, permission rationale and known limitations. Include the ZIP as a retrievable artifact. Commit and push to Lockmarks. Report commit, actual test commands, browser/version, screenshots, PASS/FAIL/BLOCKED and remaining issues. Distinguish automated Chromium checks from manual Chrome checks. Never call an untested build verified.

---

## Deferred roadmap only — stop before these phases

### Phase 2 — Google Drive appData only

Add Google OAuth and a Drive adapter later. Keep the same portable vault format, graph and tier rules. Offer explicit migration per vault. Verify the remote copy before offering any local removal. Do not silently upload or delete local files. In this future remote mode apply the following requirements.

Use Drive API v3 with only https://www.googleapis.com/auth/drive.appdata for file access. No other cloud, Tinker storage service, public Drive folder or server database. Read https://developers.google.com/workspace/drive/api/guides/appdata before implementing.

Inspect [ReDown's Google adapter](https://github.com/thanks-cohn/redown-chrome-extension-store-submission/blob/main/src/google.mjs) for appScope, authorization and the appDataFolder replica. Review [reinstall tests](https://github.com/thanks-cohn/redown-chrome-extension-store-submission/blob/main/tests/rdata-drive-reinstall.test.mjs) for defensive persistence patterns. Verify which paths use ordinary folders. Keep ReDown read-only and independent. Never reuse its IDs, OAuth project, secrets, ledger, branding or permissions. Document stable LockMarks extension IDs, dedicated Google application identity and Chrome/Edge OAuth setup separately.

- Store one independently encrypted, versioned JSON envelope per vault. Authenticate the layer role and stable vault ID. Reject ambiguous password matches and never merge layers implicitly. Verify distinct passwords on setup and changes. On restore into a missing layer, check the candidate password locally against any surviving layer before committing. Reject a match without exposing contents or changing the existing session. Use opaque stable identifiers and neutral filenames. Create under parents=["appDataFolder"], discover with spaces=appDataFolder and pagination, read/update by verified file ID. Never depend on a locally remembered ID. Bind operations to the authorized account. Treat incomplete lists, duplicates, expired consent, unavailable network, corruption and missing files as separate states. Never silently initialize over uncertain data.
- Encrypt and sync each accepted edit promptly. Display Saving, Saved or Unsaved accurately. Only confirm success after remote acknowledgement and verification. Use provider-supported conditional updates verified against real Drive or a tested immutable revision strategy with conflict detection. A version check followed by an unconditional overwrite is unsafe. Preserve competing edits, offer conflict resolution and prevent stale devices resurrecting deleted data. Bound retries and reconcile uncertain writes before retrying. No shutdown-only saves.
- No persistent local vault cache. Offer retry or explicit encrypted rescue export for unsynced edits. Explain that an offline edit cannot be guaranteed durable without an acknowledged remote save or exported backup. Never delay a security lock indefinitely.
- Removing the browser extension must issue no deletion requests. Reinstall with the same Google account, app identity and correct password must restore each surviving vault without local state or licensing. Distinguish this from uninstalling the app from My Drive or manually clearing its app data, which can delete remote files. Explain this during setup and offer portable encrypted backups outside Drive by explicit user action.
- Permanent deletion requires the corresponding password, clear scope and explicit confirmation. Delete only that vault's app-managed files and revisions, verify absence and report partial failures. Preserve the other vault. Never claim removal of separately exported copies.

#### Settings → Backup & Restore

Ship both actions on the full extension Settings page for Free and Plus. Work directly with Google Drive appDataFolder. No external site or manual Drive folder browsing. Show only unlocked vaults. If both are open, require an explicit single-vault selection. Always offer a generic restore entry after Google connection, including on a fresh install with no files.

##### Download encrypted vault

Fetch the selected vault's latest committed appDataFolder file directly from Drive. Verify identity, integrity and revision, then save those exact encrypted bytes through the browser's download flow as a neutral .lockmarks file. Include all recovery metadata. Never export plaintext or combine layers. Explain that unsynced edits are excluded and offer the separate encrypted rescue action if needed. Show download errors accurately and release temporary resources. Remind users to keep the file and its password separately.

##### Upload and restore to Google Drive

1. Open a local file picker for one .lockmarks file. Check size, format, version and parameter bounds, then require the backup password and authenticate and validate the complete contents locally before any write. Never trust the filename. Reject wrong passwords, malformed data, unsupported versions, tampering and wrong-layer files without remote changes.
2. Show the connected account, authenticated backup details and whether this creates a missing vault or replaces an existing one. Never expose the other layer. Require explicit confirmation. For replacement require current destination authentication too, warn that newer changes will be replaced, and offer a download of the current file first.
3. Restore the selected collection into appDataFolder with safe revision handling. Keep the current destination password on replacement, even for an older backup. For a missing vault use the backup password. Preserve all records, tags, timestamps and ordering regardless of current tier. Leave the other vault untouched. Abort on account changes, ambiguous matches or concurrent edits.
4. Read back and verify the remote file before reporting success. Refresh authorized views and verify recovery after a new session. Preserve the prior encrypted version during replacement for failure recovery. Reconcile uncertain writes before retrying.

##### Acceptance tests

Compare downloaded bytes with the Drive source. Round-trip each vault independently through Settings after removing only disposable test data, then reopen in a clean profile. Test cancellation, damaged files, wrong password or layer, password rotation, an empty account, over-limit backups, offline failure, conflicts and interrupted uploads. Verify no unintended writes, private layer disclosures or duplicate vaults. Record real Drive results separately from mocks.

### Phase 3 — Stripe and Supabase only

Follow the [ReDown checkout flow](https://github.com/thanks-cohn/redown-chrome-extension-store-submission/blob/main/src/checkout.mjs) and [DearPaint licensing client](https://github.com/thanks-cohn/dearpaint-chrome-submission/blob/Drawing-Expansion/src/js/unlimited/licensing/client.mjs). Consult [DearPaint's sandbox test workflow](https://github.com/thanks-cohn/paintx/blob/Icon-Change/docs/stripe-test/REPORT.md) for testing patterns only. Keep these references read-only. Use separate LockMarks product, price, configuration, signing trust and licensing records. Never import another product's price, credentials, activation limits or keys.

- In Settings offer **Upgrade to LockMarks!+ — $1.99 one-time** and **Restore purchase**. Check the server's offer before opening Stripe-hosted Checkout in payment mode. Block mismatched offers. Prevent duplicate clicks across tabs and resume a pending session after restart. Explain cancellation, expiry and pending confirmation.
- Implement a separate server-side checkout and licensing service following the existing Stripe and Supabase pattern. Keep secrets server-side. Verify webhook signatures, expected environment, product, price, quantity one, USD 199-cent subtotal and paid status. Process retries idempotently by event and order. Issue one signed LockMarks entitlement per paid order. A redirect alone grants nothing.
- Verify entitlement locally and provide purchase recovery after reinstall without repurchase. Separate purchase recovery from vault decryption. Keep bookmarks, tags, vault files, passwords, keys and Drive tokens out of billing. Google Drive remains the only cloud storage for vaults.
- Sandbox only. Test success, cancellation, expiry, interrupted checkout, duplicate webhooks, invalid signatures, wrong price, cross-product rejection, restore after reinstall and licensing outages. Verify free access and vault recovery throughout. Record missing sandbox configuration as BLOCKED. Leave live checkout disabled.
