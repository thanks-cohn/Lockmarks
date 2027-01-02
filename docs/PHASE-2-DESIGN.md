# Optional Drive AppData · proposal for owner approval
Design only. No account login, OAuth manifest entry, evacuation, licensing or network client exists for this proposal. All acceptance tests below are NOT RUN. No local operation depends on a subscription or network.

## Responsibilities and dependency review
Keep Session as the authorization boundary. Introduce a future snapshot adapter above the existing model, native remapping and recovery journals. Treat the transport as untrusted opaque object storage. Request only https://www.googleapis.com/auth/drive.appdata access for appDataFolder through a user-initiated Chrome identity flow for the selected account. Bind every journal and request to an immutable account subject and dataset UUID. Review OAuth verification requirements and whether a separate identity scope is needed before approval. Never embed a client secret or log bearer tokens. Prefer the browser token cache and fetch over a cloud SDK to reduce executable dependencies. Restrict the future adapter to Drive endpoints. Keep schema, encryption and reconstruction tests transport-independent. No background transfer while a layer is locked.

## Independent authority and recovery
|Authority|Proposed access|Failure and recovery|
|---|---|---|
|Password 1|Local dashboard and a separately wrapped ordinary snapshot key. Native records remain readable in Chrome.|A fresh profile requires the ordinary backup password or an independently exported recovery wrapper. A local gate reset cannot decrypt snapshots.|
|Password 2|Private layer and its distinct data key, independent of Password 1|Authenticate and unwrap separately even after ordinary restore. No recovery without the matching credential or separately secured recovery key.|
|Google consent|Read or write opaque objects under one authorized account|Revocation stops transport, keeps local data and never releases key material. Account switching purges transient plaintext, tokens and pending handles before reauthorization.|
|Offline backup|Independent encrypted, versioned export for each layer|Verify offline restore before evacuation. Preserve the original password for old exports. Existing .lockmarks backups remain Layer 2 only.|

Reuse audited Web Crypto AEAD and bundled Argon2id via current crypto boundaries. Generate independent random data keys per layer. Wrap each with its own salted password-derived key. Authenticate version, dataset, account binding, layer, revision and chunk sequence as associated data with fresh nonces. Validate bounded lengths and KDF parameters before use. Keep titles, URLs, tag names, topology, private membership and journals inside the appropriate encrypted envelope. No plaintext manifest of private counts. Password rotation rewraps keys and verifies readback before retiring old wrappers. Device loss requires revocation and, if key exposure is suspected, new data keys and verified re-encryption. Old copies may remain readable to prior credential holders. Google can observe object sizes, update times and account activity. AppData itself provides no end-to-end secrecy.

## Portable structure and conflict rules
Snapshot manifest lists authenticated chunk digests, parent revisions, schema version and dataset ID. Immutable records have random stable IDs, per-record revision ancestry, ordered sibling references, folder parent IDs and saved instants with explicit unknown dates. Never match solely by URL. Track local Chrome IDs in a device mapping outside the portable snapshot. Verify native creations by reading back identity, title, URL, path and order before mapping. Retain old data through staged migration. Refuse unsupported newer versions, missing chunks, repeated identities, cycles and foreign references. Never overwrite an intact destination on failure.

|Capability|Portable representation|
|---|---|
|Bookmark hierarchy|Ordered folder nodes plus remappable stable references|
|Tags|Layer-qualified dictionaries, assignments, slot history and overflow|
|Timeline|Original saved time and precision, recompute local bins|
|Layer 2 management|Independently sealed private graph and recovery metadata|
|Settings|Versioned allowlist of portable preferences, no permissions, credentials or device paths|
|Smart Collections|Versioned query definitions, references scoped by layer|
|Relationship Discovery|Provenance and stable endpoints, rebuild derived indexes|
|Duplicate Discovery|Candidate groups and explicit resolutions, preserve duplicate records|
|Graph Workspaces|Named layout, camera and filter state with private portions separately sealed|
|Manual positioning and resizing|Normalized coordinates and size per workspace and stable node|
|Command Palette|Portable command preferences only, no query log|

Queue offline mutations in a protected outbox. Upload immutable chunks then conditionally advance the manifest against the expected parent. On conflict fetch and verify both heads. Merge independent fields and present ambiguous edits as recoverable copies. Never let stale deletion beat a concurrent edit. Keep tombstones until all enrolled devices acknowledge them or the owner explicitly retires a device. Detect rollback against last verified local generation. A fresh install cannot independently prove freshness without an external trusted checkpoint. Retry throttling with bounded backoff, resume by authenticated chunk ID and quarantine incomplete snapshots. Ordinary browsing and vault backups continue offline.

## Operations and destructive safety
Backup copies without changing originals. Restore into staging and compare records, tags, ordering, overflow and references before explicit commit. Use the same preview completion receipt with local unlock and fresh site consent. Do not transport browser permissions or assume pictures exist. Export to Chrome only on deliberate selection with a plaintext and Chrome Sync warning. Remote-only mode is a separate explicit policy after evacuation. Avoid persisting plaintext or native copies, keep only protected local metadata and explain offline limits. Synchronization is a separate opt-in per dataset and device. Disconnect revokes access and leaves remote objects intact. Deleting a remote dataset requires an independent verified export, explicit account and dataset confirmation and verified removal. Do not treat disconnect or expiry as permission to delete.

### Evacuation protocol
1. Freeze the exact authorized inventory and source fingerprint per item. Exclude locked and ambiguous sources.
2. Produce a complete encrypted snapshot and independent offline recovery copy.
3. Upload immutable objects and manifest to the selected account.
4. Independently fetch the committed generation and verify hashes, authenticated integrity and account binding.
5. Decrypt and reconstruct in isolation. Compare every field, count and association.
6. Revalidate authorization, account, scope and current sources against the frozen inventory.
7. Explain that native deletions may propagate through Chrome Sync to other devices. Obtain explicit itemized confirmation with a safe cancel path.
8. Before any removal persist and verify an encrypted journal containing authorized inventory, verified snapshot identity and pending actions.
9. Immediately recheck each original. Skip changed or ambiguous items. Remove only verified originals, persist each result and reconcile uncertain outcomes before retry. Chrome check and remove cannot be atomic.
10. After interruption authenticate again, reconcile journal with native and remote readback, offer restoration and require fresh review. Never automatically replay deletion. Preserve copies on doubt.

## Threats, sequence and acceptance
First qualify offline snapshot and migration against two independent synthetic profiles. Then approve minimal consent and read-only discovery, then upload and independent restore. Run conflict and revocation simulations before any separately approved evacuation prototype. Last qualify optional sync and remote-only UX. Reject swapped accounts, wrong layer passwords, missing keys, tamper, truncation, reordered chunks, rollback and malicious size fields. Test loss of network, quota, browser restart and concurrent edits at every journal step. Require zero unverified removals, no secret output and exact two-device round trips for each implemented capability, including downgrade and reinstall. Verify refusal of unlock with Google or Password 1 alone. Treat compromised endpoints and already exported plaintext as outside cryptographic protection.

Future Plus expiry must retain local Free functionality, both password gates, authenticated recovery including overflow, independent export and a safe retrieval path for preexisting remote data. Propose blocking new remote writes while allowing recovery and disconnect. Owner must approve read-only retention, deletion timing, grace periods and entitlement verification before implementation. Commercial integration belongs to Phase 3 only, proposed Stripe and Supabase at USD 3.99 per year renewing automatically annually. No billing in Phase 1 or Phase 2.
