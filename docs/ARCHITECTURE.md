# Local architecture
MV3 extension documents own their sessions. No content scripts or required host permissions. HTTPS host access is optional for approved image sources. activeTab captures the invoked tab, bookmarks reads and writes Chrome nodes, contextMenus routes clicks through worker.ts and storage.session holds a temporary target until popup pickup. Chrome titles, URLs, sync, history and ordinary metadata are outside page protection. The page starts gated. Reload or timeout discards document state. Password 1 has a salted Argon2id verifier in IndexedDB lockmarks/state under gate. A local attacker can bypass this casual gate.

crypto.ts format 1 authenticates format, random ID, revision, KDF, salt and purpose as AES-256-GCM additional data. Separate random 96-bit IVs cover wrapped key and JSON payload with a fresh wrap per revision. Password 2 derives a wrapping key. Both passwords use Argon2id v19, 64 MiB, three passes, one lane, independent 16-byte salts. Envelope limit 32 MiB. JS memory and browser crash dumps cannot be reliably erased. No password recovery. Keep old passwords for old backups.

model.ts tracks items, tags, slots, tagSlots and pending. Missing dates sort last at 8640000000000000. Missing assignments derive by date then ASCII ID. Empty arrays stay empty. Deletions release slots only for new writes. Filter before rendering and preserve hidden tag IDs on edits. Free grants ten private records and ten tags per layer. Plus removes product caps. Eligibility is a UI policy, not cryptographic isolation.

Web Locks serialize writes across extension documents. Ordinary metadata stores tag IDs by native ID only. Private saves decrypt under session authority, preflight a disposable copy, seal and compare the old envelope inside an IndexedDB transaction. Readback authenticates the full payload. Inbound moves record the original Chrome snapshot and new ID together before rechecking and removing each leaf. Chrome has no conditional delete, leaving a concurrent edit race. Outbound moves journal intent before creation then retain the Chrome ID before writing and checking tags. Interrupted creation needs manual matching by ID. Never auto-delete on recovery.

Popup and page sessions never share keys. Popup resets on layer switch. Page access is checked before reading the tree. Lock Private clears the document before rebuilding ordinary rows. Retrying a pending move requires fresh confirmation. Keep existing copies drops the pending operation without deleting data.

Restore authenticates and parses the full snapshot before committing. It clears pending operations to avoid replay, preserves slots and retains the current private password on replacement. Fresh restore can choose a new password. Roll back only by deliberately restoring a verified earlier snapshot. BroadcastChannel revokes other sessions on credential changes.

Authorized Point arrays feed SVG and list together. Tags share satellites within a layer. History sorts UTC month or day and Website groups local hostnames. Drag hubs or background, zoom with wheel or controls and press Enter to select. Explicit Open rechecks membership. No animation loop or stored layout. Removing the map also removes previews.

HTML imports flatten into one chosen folder after full URL and quota validation. Native bulk operations can fail partially at the Chrome boundary. Tier lives in a separate IndexedDB record. Changes invalidate the current view and broadcast relock. Release builds compile out the selector and use Free.

Test fixtures are generated outside the bundle. The browser harness uses real Web Crypto, WASM and IndexedDB with a synthetic bookmark adapter. Layer eligibility is checked before the graph receives records.

The page checks elapsed inactivity on focus and visibility changes as well as a five-minute timer. A generation counter invalidates stale results. The release and dev directories include license notices for bundled dependencies.

A native write rechecks the captured session immediately before dispatch. Once dispatched Chrome may still finish it. Missing native timestamps use the same last-place fallback as legacy data. Context targets are discarded on pickup.

## Operational limits and recovery

Only extension pages call the storage and mutation services. There is no message handler accepting commands from web pages. The worker launches the context-menu flow and invalidates removed grants. A session uses in-memory CryptoKeys. The application never saves plaintext passwords or keys. Extension-origin IndexedDB contains the gate verifier, ordinary tag metadata, the encrypted vault and a separate developer tier flag. The raw backup consists of format, id, revision, kdf, salt, wrapIV, dataIV, wrapped and data. Payload fields and operation identities are inside the ciphertext. Unknown versions and invalid KDF parameters fail closed.

New private saves never call the Chrome bookmark creation API. Native saves validate the destination before a Chrome write and commit tags afterward. A native write can succeed even when its tag write fails. Inspect the existing Chrome ID before editing tags. A private transfer with hidden tags is blocked until all its associations can be carried over. Native metadata is reconciled on page rebuild. Reopen the manager after external edits. Previously synced copies, history and exported files can persist.

Prefer restoring a verified file into a separate profile when diagnosing corruption. Replacement requires authentication of the existing destination and the backup. If the destination cannot authenticate, keep its data intact and use a new profile. Reinstall can change extension identity and discard local state. Switching the extension folder is not a migration strategy. A full snapshot rollback restores old membership and excludes later edits. No cloud recovery is available.

## Phase 1.1
Build outputs start clean. esbuild input metadata drives license collection. The inherited archive is retained solely as a baseline.

layout.ts derives immutable layer-qualified keys from the authorized snapshot. Only copied hubs enter the stopped D3 simulation. Member placement uses deterministic radial spacing. Each leaf has one primary hub and links to all matching tags. Alphabetical grouping works on separate arrays.

graph.ts owns a keyed SVG, stopped simulation, transform, resize observer and frame callbacks. The drawer and map consume the same projected data independently. The drawer submits an explicit draft and intersects native selection with rendered groups. wipe disposes the controller before clearing the page. No layout state goes to disk.

### Camera and lifetime

D3 zoom attaches to the fixed map surface. A CSS transform moves one SVG containing keyed hubs, leaves and cross-links. A separate keyed HTML layer measures and places text in screen pixels. This lets Chromium composite pan and zoom while keeping labels readable. The toolbar and drawer bounds define the usable center. Resize preserves the world point there. Reset discards manual positions, while Fit uses existing bounds. Regrouping interpolates leaf offsets and reduced motion skips that interpolation.

The controller owns one stopped d3-force simulation. Layout advances it synchronously for a bounded number of ticks. A drag temporarily pins a hub, then two ticks per animation frame settle neighbors until alpha is below .004. There is no ongoing frame loop. Disposal cancels frames, removes D3 listeners including active window gestures, disconnects resize observation and removes data bindings. The drawer owns separate submitted and draft queries. Expanded letters, restore positions, visible selection and the previous camera are all document-local.

## Phase 1.2 boundaries

The extension tab is the trusted UI. src/preview.ts owns ephemeral hover and leave timers, pin state, node-relative hints and the content-sized card. Graph gestures and disposal interrupt pending callbacks. The drawer uses a non-growing status row so an empty message does not compete with the alphabetical list. LocalStorage keys cardMode (hover default) and parents (false default) contain preferences only. Storage events update other open documents. Parent labels use the existing Website group ID and distinct eligible members. Opting in bypasses label culling without changing layout. The full URL is rendered with textContent to avoid interpreting markup.

### Disposable storage

src/cache.ts opens lockmarks-thumbnails/images separately from lockmarks/state. One transaction touches the directory, current consent revision, payload writes and any cross-layer evictions. A cursor-free directory keeps coarse ordinal recency and byte size for locked trimming. Usage counts the stored payload including the date, private IV and authentication tag. Browser database overhead is outside this number. A quota error reclaims only thumbnails and retries once.

Session.imageKeys derives non-extractable AES-GCM and HMAC keys via domain-separated HKDF from the unlocked random vault key. Password changes rewrap that key. Private payloads and origin scope are encrypted with fresh nonces. Private IDs are HMACs binding record identity and URL. An opaque permission fingerprint allows shared grant cleanup without opening private records. Browser permissions, filesystem sizes and network history can still disclose activity. Replacing or deleting a vault clears its disposable layer. Vault backups contain no image settings or files. Clear rotates a consent revision so late writes fail.

src/publisher.ts accepts default-port HTTPS DNS names and rejects literals, known local names and suspect paths or tokens. DNS resolution and site intent cannot be proven by URL inspection. Optional Chrome host patterns cover HTTPS only. Script policy stays local. Chrome applies one extension-page CSP, so connect-src permits HTTPS and img-src permits only local assets and blobs. Consent, per-request grant checks, omitted credentials, no referrer, no HTTP caching and rejection of redirects constrain downloads. parse5 reads static metadata without a DOM. Off-origin images are excluded even if approved elsewhere. Requests have a 12 second combined deadline. HTML is limited to 512 kB and image input to 4 MB. Raster header checks cap inputs at 12 megapixels and 8192 per dimension before WebP downsampling to 320×240 or smaller. Missing or rejected metadata leaves a text-only card.

### Image lifecycle (1.2)
Only the full authorized graph calls images.mount. Separate queues use one Web Lock per layer, and recheck projected ID and URL before publisher access. Private automation and its approved scope are a single encrypted opt-in independent of ordinary downloads. A changed projection or unlock checks for missing or 30-day-old private thumbnails. Explicit refresh can replace fresh ones. Storage estimates below 5 MB remaining pause downloads. The shared limit defaults to decimal 100 MB. Settings changes and queue cancellations use BroadcastChannel, with durable revision checks on write. Thumbnail reads attach a temporary blob URL only after decode. Detach revokes it on replacement, clear or lock. Generic graph dots remain when no image is available.

No favicon store, service-worker CacheStorage or screenshot files exist. Clear stored images requires an unlocked private view, confirms and removes Layer 2 data including scope, so re-enabling requires fresh consent. Ordinary Clear cache retains ordinary scope. Neither action writes bookmarks or vault state. Retry a failed clear from Settings. Browser permission records, filesystem remnants, network logs and historical copies are outside this operation. Grant fingerprints support shared permission release but guessed origins may be matched against them. Aggregate usage may reveal activity. No secure erasure guarantee.

Session.moveOutBatch validates private slots, visible tags, unique IDs, current writable paths and aggregate Chrome tag capacity before preparing the first journal. Each Chrome creation is separately journaled because Chrome cannot participate in the vault transaction. Failed creation or verification stops new work and preserves the source for review. Recover only against a verified copy, or keep both. Session.assign adds tags after validating both layers. Mixed tag writes span separate stores and can partially commit on storage failure, so inspect both before retrying.

### From D3 events to a transfer

- layout.arrange groups projected points by [layer, mode, canonical name]. Each tag can contribute a separate membership. menu.controls uses hub.members even when collapsed, filters by current graph query, and stores selected layer-prefixed IDs in a Set. Drawer search has no path into this resolver. The rectangle uses rendered dot centers so folded nodes are selected through the group command instead.
- graph.bind retains D3's ordinary drag and zoom. The graph-only context handler captures keyboard commands, Shift pointer selection and modified clicks. A single menu renders text through DOM properties. Disposal aborts listeners and empties selection. Dataset changes reuse the SVG and camera where possible.
- ui.review retains the original proposal through Password 2 and compares each record with a fresh projection. A missing or ambiguous original path requires choosing a writable folder. Native dateAdded is assigned by Chrome. The review lets users deselect before committing once. Drawer and graph use the same review, editor, changeRecord and Session commands. The separate popup uses its existing confirmation and Session.moveIn.
- Preflight failures leave the review available for corrections. If execution stops after a verified write, examine pending transfers before moving anything else. Never assume a Chrome error means a native write did not happen.

The permission removal event reaches worker.ts even when no graph is open in an installed extension (expected API behavior, installed test BLOCKED). cache.revoke subtracts grant fingerprints and rotates revisions without decrypting the vault. rule intersects decrypted approvals with remaining grants. Open documents also abort affected queues. Fresh permission in the other layer cannot restore an invalidated approval. Failed or oversize downloads wait for explicit refresh or the next private session.

## Maintenance guide

Start at STATUS.md for per-feature evidence, then read AGENTS.md, CODEX-REQUEST.md and docs/CODEX-LATEST-REQUEST.md. The P-series in docs/DEVELOPMENT.md follows the historical reports. Production distribution, subscriptions and cloud remain outside this branch.

|Boundary|Owner and reason|
|---|---|
|Page, popup, idle lock and recovery|src/ui.ts owns DOM lifecycle and authorization. The toolbar can save under its own session without opening a full graph. src/worker.ts only stages an invoked target in chrome.storage.session, opens the popup and processes permission removals.|
|Identity and persistence|src/native.ts maps Chrome IDs and writable paths. src/store.ts supplies strict compare-and-swap commits. src/service.ts validates current entitlements and runs Session commands under a shared Web Lock to avoid two tabs spending the last slot.|
|Passwords|src/password.ts and crypto.ts use bundled hash-wasm for Argon2id, which Web Crypto lacks. Web Crypto provides authenticated encryption and key derivation. Never log inputs or decrypted snapshots.|
|Free and Plus (Premium)|src/model.ts project and eligible restrict reads. apply, remove and rename guard mutations. New installs default to Free. Only developer builds read the local plus flag. The preview settings and clearing controls have no paid gate.|
|Map and drawer|src/layout.ts uses d3-force for cluster spacing. src/graph.ts uses d3-selection for keyed SVG updates, d3-zoom for the camera and d3-drag for hub movement. src/menu.ts has no storage authority. src/style.css controls responsive layout.|
|Images|src/preview.ts schedules text and attaches local thumbnails through images.ts. Only the latter schedules publisher.ts downloads. parse5 and its entities dependency handle inert HTML. Browser storage estimates are advisory. The dedicated cache can fail independently of bookmark writes.|
|Import and distribution|src/import.ts reads local bookmark HTML. build.mjs bundles local modules with esbuild, creates the MV3 manifest, and collects licenses. TypeScript, Chrome/D3 types, ESLint and Prettier support development. fake-indexeddb and Playwright exercise disposable storage and UI. Runtime dependencies are pinned by package-lock.json.|

## Phase 1.3 · local dashboard

A1/A2. build.mjs bundles src/ui.ts and src/worker.ts only. The page graph owns src/preview.ts and its card timers. The popup has an independent session. src/native.ts flattens the Chrome tree, service.Session.view intersects both layers with model.project, ui.home builds the only authorized point list for graph and drawer. Search currently uses layout.filter. Existing localStorage cardMode and parents default to hover and automatic labels. No content scripts, launcher, new permission or vault migration. R5 reserves the eleven rows in CODEX-REQUEST.md for later. Future adapters must version portable preferences separately from grants, use stable workspace IDs instead of native IDs, encrypt private derivatives and preserve conflicts for explicit resolution. Google access cannot unlock private data.

### D02 · Search contract
src/search.ts compile creates predicates over the caller’s authorized projection only. queryFor converts errors to zero matches. No user regex, history or query storage. NFKC case folding and AND apply throughout. Repeated tags require all assignments. Exact normalized host ignores one leading www. Unknown prefixes and URLs stay literal. A leading minus negates a term. Unknown dates (including the legacy maximum stamp) and unavailable ancestry fail even negative constraints. Empty known ancestry means unfiled. Relative dates use local setDate, never elapsed 24-hour windows. From and Through are inclusive.

native.flatten now supplies ancestor title segments. model.apply optionally keeps the segments inside encrypted private entries, validated against path on read. No ID migration. Legacy private strings use spaced slash boundaries. A single folder name matches any ancestor. Paths match from the root through descendants. Escape a literal slash as \/ and quote spaces. Legacy names with spaced literal slashes remain ambiguous. Rebuild the projection after external changes. To roll back, preserve an encrypted backup and return to the earlier checkout in a separate profile.
