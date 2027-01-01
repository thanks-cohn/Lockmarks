# LockMarks! | Build the first local Chrome test extension

Work in thanks-cohn/Lockmarks only. Implement Phase 1 now. Deliver a working Manifest V3 extension for Tinker & Co. that the owner can extract and load unpacked in Chrome without installing development tools. Build actual functionality, test it and fix failures before handoff. A plan, mock website or temporary in-memory demo does not satisfy this request.

## Commit and push throughout Phase 1

Push the first working scaffold as soon as it builds. After each meaningful milestone (native popup, page lock, encrypted vault, transfers, graph, tier controls, backup and test fixes), run available focused checks, review the diff, commit the relevant changes and immediately push to the current Lockmarks development branch. Do not wait until final packaging. Before a long test run or a pause, push any coherent outstanding work and label incomplete work clearly.

Verify each pushed SHA against the remote branch and report the branch, short SHA, changes and test status. Mark blocked checks explicitly and continue independent work. If a push fails, preserve local commits, report the error and retry safely. Never force-push, overwrite concurrent work or include secrets, browser profiles or real bookmark data. Deliver the final tested ZIP and report separately as specified below.

## Phase 1 scope and order

1. Prove the core flow in a clean profile. Show existing Chrome bookmarks, save a native bookmark from the popup, open the page with Password 1, move one selected bookmark into Layer 2 with Password 2, lock, restart and verify both states. Package a runnable checkpoint.
2. Complete the Free/Plus switch, graph, editing, quick saves, imports and encrypted backup/restore below. Test the final ZIP after extracting it into a clean directory. Preserve a runnable build if an individual check is blocked.
3. Work offline at runtime with bundled assets. No Google sign-in, OAuth, cloud code, remote storage, external repository access, keys or backend setup. Only deliberately opening a saved website should navigate externally. No network dependency for the extension itself.

Use one tier policy shared by every entry point. Default to Free. Provide an isolated developer-only Free/Plus selector to exercise transitions without checkout, a license code or a server. It must work in the developer ZIP, be visibly labeled, and be absent from release builds. Do not infer Plus from a backup, URL, bookmark count or imported settings. No Stripe or Supabase SDKs, configuration, calls, credentials, purchase screens or infrastructure in Phase 1. Stop after packaging and reporting. Edge qualification, large stress runs and external review are later release checks, not prerequisites for a working Chrome build.

## Two passwords with different jobs

| Surface | Required access |
| --- | --- |
| Chrome bookmark manager, native folders, ordinary toolbar save and ordinary tag chips | No LockMarks password |
| Full LockMarks page including graph, manager, settings and developer switch | Password 1, page lock only |
| Layer 2 from toolbar | Password 2 only, within the popup |
| Layer 2 on full page | Open page with Password 1, then unlock private vault with Password 2 |

Layer 1 is the existing Chrome bookmark tree. Never create a second encrypted copy of that tree. Password 1 hides only the full extension page. It cannot hide Chrome bookmarks, prevent Chrome Sync, protect ordinary tag metadata from local inspection or decrypt private data. Password 2 protects the only encrypted vault. Use distinct prompts, separate salts and independent checks. Never offer a single input that tries both passwords.

On first full-page visit set and confirm Password 1. Persist only a salted Argon2id verifier. Allow ordinary quick save even before setup. On first private use offer create and confirm Password 2 or restore a backup. Never auto-create over an unreadable vault. Reject reuse of the same password when both credentials exist or the second is being created. Require the current page password to change it. Do not offer an unauthenticated bypass. Explain that loss of the page password may require reinstall and that users must back up private data first. Allow authenticated encrypted backup via the private popup with Password 2 alone before reinstall. Never change, wipe or unlock the private vault during page reset. Explain that a page lock is a casual privacy feature.

Start each full-page document behind the gate before loading or painting any records. Guard direct routes, refresh, history navigation, stale callbacks and secondary windows. Open Graph always lands at the gate unless focusing an already authorized page. Lock Private leaves the ordinary map open. Lock Page also locks Private. On inactivity, owner closure or restart revoke the affected sessions and clear sensitive state. Wrong passwords never change stored data. The popup must not authorize a page session or expose full-page controls without Password 1.

## Toolbar popup and bookmark manager

Match the supplied screenshot's compact white popup, about 420 px wide. Use a LockMarks! header, Open Graph at right, editable current title, muted truncated URL, two obvious Layer 1 / Layer 2 choices, folder picker, comma-separated tags with suggested chips and a black Save button at bottom right. Support keyboard operation, visible focus, progress, errors and a confirmed save. Use local icons. Support right-click page/link saving through the same destination and quota rules.

- Default to Layer 1. Populate real writable Chrome folders with their paths and create the native bookmark there. Offer editing of a selected existing match. Show duplicates by path and never overwrite by URL. Capture the intended tab at invocation. Validate HTTP(S) destinations, reject unsafe schemes, render labels as text and never fetch previews.
- Selecting Layer 2 clears ordinary suggestions and folder choices. Unlock with Password 2 in trusted extension UI. Show only private folders and eligible private tags. Save new links directly into encrypted storage without ever creating a native bookmark. If the URL is already bookmarked, distinguish Save private copy from Move selected Chrome bookmark. Warn about any remaining ordinary copies. Never fall back to Layer 1 after cancellation or error. Clear private drafts and suggestions on switching back. Keep popup unlock scoped to that interaction. Closing it must not make the page accessible.
- On the full page show searchable Chrome folders, breadcrumbs, checkboxes, multi-select, editable tags and Move to Layer 2. Include create, rename, edit URL, folder selection, ordering, delete with confirmation and safe bookmark HTML import to an explicitly chosen destination. Do not require import to see existing Chrome bookmarks. Include a confirmed Move back to Chrome action with writable folder selection and a warning that the link becomes visible and may sync.

## Native data and safe moves

Use chrome.bookmarks with bookmarks permission, activeTab for user-invoked page saves and contextMenus for right-click. Avoid broad host access and browsing history. Read the real tree, handle managed/read-only entries, external edits, removals, moves, reordering and imports. Reconcile on reopen. Key ordinary tag associations by profile-local bookmark ID, never URL. Store only ordinary metadata locally, never append tags to Chrome titles or URLs. Clear stale associations, including unused tag suggestions from moved entries. Do not change ordinary Chrome data merely by installing, opening, locking or restoring the vault.

Chrome bookmark writes and IndexedDB cannot share one transaction. Implement this recovery procedure in a trusted extension context that survives popup dismissal or safely resumes after interruption.

1. Require explicit selection of individual writable bookmark IDs, preview paths and count, confirm the move and warn that native removals may sync. Never remove a folder tree. Unlock Layer 2, validate duplicates and preflight the entire batch against bookmark and tag limits before changes. Preserve title, URL, original save date, tags and folder context inside the encrypted record. Reject oversized batches without partial transfer.
2. Prepare encrypted destination records and an encrypted pending-operation journal with stable operation IDs. Commit together, read back, authenticate and verify every record before removing any source. Serialize writers and check session, tier, revision and source identity again. If locked, changed or stale, stop. Never delete by URL. Chrome removal accepts an ID without an atomic content check, so document the remaining concurrent-edit risk.
3. Remove only confirmed unchanged native leaf IDs individually. Verify absence and reconcile ordinary metadata. If a removal fails, keep the verified private copy and disclose that an ordinary copy remains. Report exact outcomes after unlock. On restart reconcile pending operations after Password 2. Require fresh confirmation before retrying destructive steps. No automatic source deletion or duplicate private entries. Reverse moves must verify native creation before removing private data. A failed tag write after native creation must report partial success and retry tags without duplicating the bookmark.
4. Warn that previously synced copies, browser history, exports and duplicate bookmarks can remain. Moving into local-only storage removes the ordinary copy after verification. Offer encrypted backup immediately and warn before the first move about uninstall risk.

## Local persistence and backup

- Separate the native bookmark adapter, ordinary tag store, page verifier, private vault storage, encryption, tier policy and rendering. Use extension-origin IndexedDB for one portable, versioned encrypted private JSON envelope. Compare identity and expected revision within the same short write transaction after preparing encryption. Report success only after commit. Handle quota failure, competing windows and worker suspension without overwrites or plaintext queues.
- Settings → Backup & Restore exports the entire committed encrypted Layer 2 .lockmarks file after private unlock, including overflow and stable slots. Never include page credentials, native bookmarks, developer tier or plaintext. Explain ordinary tags are local and outside this backup. Removing the extension or changing profile may lose the vault and tags. Chrome bookmarks remain under Chrome's control.
- Support manual restore on fresh install after page setup. Validate size, KDF bounds, schema, IDs and integrity with the backup password. For replacement require current private authentication, explicit confirmation including overflow and an offer to back up first. Keep the destination password on replacement. For a missing vault use the backup password or rewrap under a fresh private password if it matches Password 1. Never replay pending native deletions from a backup. Verify the restored vault after commit. Cancellation or failure must preserve the prior data. Permanent vault deletion requires Password 2 and separate confirmation.

## The visual product

Use the description here even if reference images are unavailable. Use original UI and synthetic data for tests only. Use a full-tab warm off-white canvas, compact floating controls on the left and a centered pill search bar. Keep the map dominant. Use large hollow labeled hubs, fine spokes, small satellite dots, subtle translucent cluster boundaries and generous space between islands. Dense groups should read as radial clouds at a distance. Reveal labels progressively on zoom or focus. Avoid a wall of overlapping titles.

- **Tags** creates a hub per visible tag. Connect a multi-tag bookmark to each relevant hub while preserving one bookmark identity. Include Untagged.
- **History** arranges saved links chronologically by save date, with expandable day/month groups. Use Chrome dateAdded for ordinary entries and encrypted save dates for private entries. Never request browser history access.
- **Website** groups by normalized hostname with labeled domain hubs and individual page satellites. No external lookup.
- Give ordinary clusters restrained blue, mint and amber accents. On private unlock keep existing hubs anchored as far as practical. Add red connecting lines, black outlines and distinctive double-ring nodes for the second collection. Preserve layer identity on shared domains and equal tag names. Never write combined graph relationships into either file.
- Support smooth pan, zoom, fit, reset, drag, expand/collapse, hover or keyboard preview, selection and explicit open. Search titles, URLs and #tags. Offer an accessible synchronized list and reduced motion. Use local rendering, clustering and label collision avoidance. Stop layout work when idle.
- Locking layer two must immediately restore the first-only map. Recompute layout from authorized records. No ghost nodes, gaps from hidden clusters, tooltips, stale pixels, tag suggestions, history, search hits, counts, quota hints, accessible text or exports derived from locked data. Exclude locked data before building the view model. CSS hiding is insufficient.

## Free and Plus — Phase 1 acceptance contract

| Capability | Free | LockMarks!+ |
| --- | --- | --- |
| Ordinary bookmarks | Unlimited | Unlimited |
| Accessible private bookmarks | 10 | Unlimited |
| Distinct tags per layer | 10 | Unlimited |
| Page lock, private encryption, local persistence, graph modes and full encrypted backup/restore | Included | Included |

Unlimited means no product cap within technical bounds. The future Plus price is $1.99 USD once. Only Password 2 decrypts the private vault. The tier determines which unlocked items the application exposes. The limit is a product rule, not a separate cryptographic boundary. A password holder with an encrypted backup can use independent software to read its contents.

### Which ten

1. Give records immutable unique IDs and original UTC creation times. For a private collection without prior slot assignments, select the oldest ten by creation time ascending, breaking ties by stable ID in byte order. Validate IDs and dates. For legacy missing dates use a documented stable fallback after dated entries and persist it on migration. Renaming, sorting, editing, filtering or opening a link never changes eligibility.
2. Keep ten stable Free slots inside the authenticated encrypted private vault, including in Plus and backups. Initialize once before the first mutation, even if initially on Plus. Empty slots are valid. Distinguish an initialized empty set from missing legacy metadata. Validate unique existing references and the ten-slot maximum. Preserve assignments across writes, password changes, restarts, downloads, manual restores after reinstall and tier changes. A read-only legacy open may derive the same selection deterministically without writing.
3. Deleting a visible record frees its slot for a genuinely new save. Never fill it by promoting an existing overflow entry. Apply the same rule to moves out. Keep existing assignments on upgrade and subsequent downgrade. Fill vacancies only with newly created records in stable order. Filter or sort only after applying slot membership. Never recalculate a sliding top ten. Restoring a complete older snapshot intentionally restores its original membership. No claim of tamper-proof licensing.
4. On Free enforce membership before list, graph, history, search, suggestion, duplicate lookup, folder, tag, count, preview and accessibility projections. Recheck IDs at open, edit, delete, move and bulk action boundaries. Do not send overflow to renderers. On downgrade invalidate outstanding work and rebuild all views immediately. Do not reveal private quota information before private unlock. The full encrypted backup is the explicit exception. Preserve overflow during every save and restore. Never serialize the filtered UI as the complete vault.

### Tags and writes

Normalize whitespace, Unicode and case for distinct tag names within each layer. Reuse tags freely. Use stable tag IDs and the same ten-slot policy independently per layer for excess tags. On initial selection prioritize tags attached to Free-visible bookmarks, then sort by original creation time and stable ID. Hide overflow tag labels and associations on Free without losing them. Show a tag on the map only if attached to an accessible bookmark. Preserve hidden associations on edits. Do not let private tag usage affect ordinary quotas.

Check all mutations centrally, including toolbar, right-click, duplication, transfers, HTML import and concurrent requests. Count each bookmark once regardless of tags. Serialize same-session writes and recheck eligibility before commit. Reject over-limit batches with a preview and no partial changes. Never delete a move source before the destination is confirmed. Full encrypted restore accepts oversized collections and preserves them intact without granting Plus. A normal edit must never discard hidden records. Whole-vault replacement or deletion must warn that inaccessible records are included.

## Eligibility edge cases

Apply oldest-first selection to the first oversized snapshot without assignments. For vaults already tracked, maintain stable slots. Do not recompute on each downgrade. In a fresh bulk import assign by original date, then ID, not file order. Keep test fixtures for both unassigned and previously assigned backups. The developer switch changes tier only and never unlocks private data. Apply encrypted slot persistence only to Layer 2. Keep ordinary tag slots in ordinary local metadata.

## Security and implementation

Use TypeScript and locally bundled dependencies. Keep plaintext private data confined to authorized contexts. Validate sender, action, session and destination on each write. Invalidate pending callbacks on lock. Never rely on worker globals for durable state or persist passwords or plaintext keys. Use reviewed Argon2id and Web Crypto AES-256-GCM. Wrap a random 256-bit vault key with the Password 2 derived key. Use fresh unique nonces per key, authenticated vault ID, format, revision and purpose, and bounded KDF parameters. Encrypt all private fields including graph metadata. Support password changes independently and document that old backups still need their original password. No vendor reset for private data. No analytics, remote code or sensitive logs. Document memory and browser-history limits.

If Argon2id uses WebAssembly, bundle the binary locally and declare only the necessary MV3 extension-page CSP allowance for WebAssembly. Verify real password creation and reopening in the installed ZIP. No remote scripts, unsafe JS evaluation, weaker crypto fallback or secret material in logs.

## Phase 1 test and delivery checklist

- Use a disposable browser profile and synthetic records only. Verify popup screenshot and interactions before page setup, gated direct URLs, page-only unlock, private-only popup, both layers open, wrong credentials, independent credential changes, manual and automatic relock. Inspect native Chrome bookmarks after each operation. Test writable and managed folders, equal URLs in different folders, selective bulk moves, failed source removal, source edits, popup dismissal, crashes between move steps, retries, restore without deletion replay and moving back. Verify that entry 11 blocked on Free remains in Chrome.
- Regression fixture with 500 private records, shuffled names, tied dates, shared domains and unique hidden markers. Restore on Free with no code. Assert exact oldest ten IDs. Rename and sort, delete one, verify nine remain and item 11 never appears. Save one new bookmark, download the updated backup, restart, reinstall and restore the updated backup. Verify the same ten IDs. Switch to Plus and verify all 500 surviving records including the new one. Switch back and verify the same Free membership. Repeat for excess tags. Check stale direct actions and cross-tab downgrade. Verify a full encrypted export still round-trips all records.
- Treat the graph description above as self-contained if the original images are unavailable. For Chrome's first build use small fixtures and the 500-record case. Track larger datasets and Edge separately.

- Run lint, type checks, unit and integration tests, packaged Chromium browser tests and dependency review. Include known-answer crypto tests, tamper rejection, wrong passwords, page/private separation, password changes, corrupted imports and interrupted saves.
- Seed both layers with shared and unique tags, identical domains, distinct dates and unique private markers. Compare first-only results before and after combined mode in all three layouts. Inspect DOM, accessibility tree, rendered canvas, search, exports, extension storage and network logs. Test relocking during delayed reads and across tabs.
- Test private bookmark 10 succeeds and 11 is blocked on Free, deletion frees a slot, Plus exceeds 10, and downgrade or restore preserves all records. Exercise bulk and concurrent additions, multi-tag bookmarks, ordinary saves at private capacity and no quota disclosures while locked.
- Test free tags 10 and 11, reuse, rename, bulk import, Plus over 10 and downgrade. Test 500 now. Defer 10,000 and 50,000 synthetic bookmarks to release qualification. Record actual timings, hardware and memory. Capture synthetic screenshots of locked, first-only, combined and relocked views across all graph modes.
- Exercise failed writes, interrupted setup, quota errors, two simultaneous last-slot saves, wrong passwords, password reuse, tampering, worker suspension and locking during an edit. Test restore into an empty profile and replacement over existing data. Verify a full restart without importing anything first. Separately test removal and manual restore using downloaded files in a disposable profile.
- From a clean checkout build the unpacked directory and LockMarks-dev.zip with manifest.json at the archive root. Include the labeled developer switch in this ZIP. Exclude secrets, test fixtures and unrelated overrides. Verify a separate release-mode build excludes the switch. No publication, store submission or production changes.
- Deliver source, lockfile, installable ZIP, SHA-256, short README with Chrome load-unpacked steps, five-minute manual test, vault format, permission rationale and known limitations. Include the ZIP as a retrievable artifact. Commit and push to Lockmarks. Report commit, actual test commands, browser/version, screenshots, PASS/FAIL/BLOCKED and remaining issues. Distinguish automated Chromium checks from manual Chrome checks. Never call an untested build verified.

---

## Deferred roadmap only — stop before these phases

### Phase 2 — Google Drive appData only

Deferred. Add OAuth and a Drive adapter only for Layer 2. Keep Layer 1 native and the page gate local. Offer explicit verified migration of the private envelope. No silent upload or removal. Require same-account reinstall recovery with Password 2 after setting a new local page lock. Never depend on the original page verifier. Preserve Settings download and restore, conflict detection and the distinction between extension uninstall and Drive data deletion.

Use Drive API v3 with only https://www.googleapis.com/auth/drive.appdata for file access. No other cloud, Tinker storage service, public Drive folder or server database. Read https://developers.google.com/workspace/drive/api/guides/appdata before implementing.

Inspect [ReDown's Google adapter](https://github.com/thanks-cohn/redown-chrome-extension-store-submission/blob/main/src/google.mjs) for appScope, authorization and the appDataFolder replica. Review [reinstall tests](https://github.com/thanks-cohn/redown-chrome-extension-store-submission/blob/main/tests/rdata-drive-reinstall.test.mjs) for defensive persistence patterns. Verify which paths use ordinary folders. Keep ReDown read-only and independent. Never reuse its IDs, OAuth project, secrets, ledger, branding or permissions. Document stable LockMarks extension IDs, dedicated Google application identity and Chrome/Edge OAuth setup separately.

- Store one independently encrypted, versioned JSON envelope per vault. Authenticate the layer role and stable vault ID. Use opaque stable identifiers and neutral filenames. Create under parents=["appDataFolder"], discover with spaces=appDataFolder and pagination, read/update by verified file ID. Never depend on a locally remembered ID. Bind operations to the authorized account. Treat incomplete lists, duplicates, expired consent, unavailable network, corruption and missing files as separate states. Never silently initialize over uncertain data.
- Encrypt and sync each accepted edit promptly. Display Saving, Saved or Unsaved accurately. Only confirm success after remote acknowledgement and verification. Use provider-supported conditional updates verified against real Drive or a tested immutable revision strategy with conflict detection. A version check followed by an unconditional overwrite is unsafe. Preserve competing edits, offer conflict resolution and prevent stale devices resurrecting deleted data. Bound retries and reconcile uncertain writes before retrying. No shutdown-only saves.
- No persistent local vault cache. Offer retry or explicit encrypted rescue export for unsynced edits. Explain that an offline edit cannot be guaranteed durable without an acknowledged remote save or exported backup. Never delay a security lock indefinitely.
- Removing the browser extension must issue no deletion requests. Reinstall with the same Google account, app identity and correct password must restore each surviving vault without local state or licensing. Distinguish this from uninstalling the app from My Drive or manually clearing its app data, which can delete remote files. Explain this during setup and offer portable encrypted backups outside Drive by explicit user action.
- Require Password 2 and explicit confirmation for private deletion. Protect native bookmarks. Verify downloaded bytes, restore into an empty profile and test concurrent writes, account changes and revoked consent with disposable data.

### Phase 3 — Stripe and Supabase only

Follow the [ReDown checkout flow](https://github.com/thanks-cohn/redown-chrome-extension-store-submission/blob/main/src/checkout.mjs) and [DearPaint licensing client](https://github.com/thanks-cohn/dearpaint-chrome-submission/blob/Drawing-Expansion/src/js/unlimited/licensing/client.mjs). Consult [DearPaint's sandbox test workflow](https://github.com/thanks-cohn/paintx/blob/Icon-Change/docs/stripe-test/REPORT.md) for testing patterns only. Keep these references read-only. Use separate LockMarks product, price, configuration, signing trust and licensing records. Never import another product's price, credentials, activation limits or keys.

- In Settings offer **Upgrade to LockMarks!+ — $1.99 one-time** and **Restore purchase**. Check the server's offer before opening Stripe-hosted Checkout in payment mode. Block mismatched offers. Prevent duplicate clicks across tabs and resume a pending session after restart. Explain cancellation, expiry and pending confirmation.
- Implement a separate server-side checkout and licensing service following the existing Stripe and Supabase pattern. Keep secrets server-side. Verify webhook signatures, expected environment, product, price, quantity one, USD 199-cent subtotal and paid status. Process retries idempotently by event and order. Issue one signed LockMarks entitlement per paid order. A redirect alone grants nothing.
- Verify entitlement locally and provide purchase recovery after reinstall without repurchase. Separate purchase recovery from vault decryption. Keep bookmarks, tags, vault files, passwords, keys and Drive tokens out of billing. Google Drive remains the only cloud storage for vaults.
- Sandbox only. Test success, cancellation, expiry, interrupted checkout, duplicate webhooks, invalid signatures, wrong price, cross-product rejection, restore after reinstall and licensing outages. Verify free access and vault recovery throughout. Record missing sandbox configuration as BLOCKED. Leave live checkout disabled.
