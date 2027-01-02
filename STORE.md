# LockMarks! Chrome Web Store candidate

**Submission status: HOLD.** Installed qualification and owner listing materials are pending. See [qualification](QUALIFICATION.md).

## Listing draft

**Name** LockMarks!

**Category** Productivity

**Single purpose** Organize Chrome bookmarks locally, with optional private storage for bookmarks managed by the extension.

**Description** Save and organize bookmarks from Chrome, then browse them in a searchable list or graph. Use folders and tags to find saved pages. An optional encrypted local vault keeps private bookmarks separate from Chrome's bookmark tree. Export an encrypted vault backup for recovery. Preview images are optional, and retrieval requires consent.

**Distribution** Owner to confirm visibility, supported regions, and listing languages. Confirm official support contact and a public privacy policy URL before submission.

## Permissions and disclosures

| Access | Use |
|---|---|
| Bookmarks | Save, read, organize and transfer native bookmarks. |
| Active tab | Use the current tab's title and URL when saving from the toolbar. |
| Context menus | Offer bookmark capture from Chrome's context menu. |
| Storage | Retain local settings, authorization data and vault records. |
| Optional HTTP and HTTPS hosts | Automatic mode requests both wildcard patterns once. Each layer opts in separately. Requests include eligible bookmarked sites and image hosts. HTTP traffic is unencrypted. Manual mode supports selected sites. |
| Local WebAssembly | Run the bundled password derivation library. The extension ships the executable code. |

Chrome can expose native bookmarks and sync them according to the browser's settings. The dashboard password protects access to the dashboard. The vault uses a separate password. Vault backups exclude preview images, ordinary bookmarks, ordinary tags and preferences. Optional preview requests disclose IP address and requested URLs to contacted sites. Use these disclosures when completing the Store data-use form and verify them against the installed candidate.

## Reviewer walkthrough

Extract the release ZIP and load it in a permitted disposable Chrome profile with synthetic bookmarks. Open the dashboard and set a page password. Save a test page from the toolbar, then locate and tag it in the dashboard. Create a separate vault password and verify that private entries disappear when locked. Export a vault backup and restore it into a fresh test profile. Keep network disabled for these checks. Separately, review the optional preview permission prompt and approve only a synthetic fixture origin.

Use the bundled icon from `src/icon.png`. Capture listing screenshots with synthetic data in the exact installed candidate. Final screenshots, promotional art, support contact, public privacy policy URL and distribution settings are pending.

[Publishing instructions](https://developer.chrome.com/docs/webstore/publish) · [Program policies](https://developer.chrome.com/docs/webstore/program-policies/policies)

The candidate includes ambient motion controls and defaults to Off. Enabled motion currently exceeds the renderer CPU budget in Phase 1.4 testing. Treat the current listing as an internal draft while this and the installed-browser gates remain open.
