# LockMarks! Phase 1.3 — Floating website preview button positioning

## Starting point and scope

Work **only** on `phase-1.3-floating-preview-position`, cloned from the final Phase 1.2 checkpoint `4a346ba69535a0ab7b35051b4dc0d80b128565ea`. Read `AGENTS.md`, `STATUS.md`, `README.md`, `docs/ARCHITECTURE.md`, `docs/TESTING.md`, and relevant website/page pop-out implementation before editing. Phase 1.2 is delivered and is a regression baseline, not unfinished Phase 1.3 scope. Preserve the source branch, all archives and private data compatibility. No merges, publishing, deployment, live billing, cloud integration or Phase 2.

**Task:** Let the user drag the existing floating website preview/launcher button to a preferred location, and provide a setting that fixes its default location across websites and future sessions, while keeping existing placement behavior as the default for everyone until changed. This refers to the on-website floating button (content-script/page overlay), **not** the Chrome toolbar action popup, graph-node previews or bookmark drawer.

## Settings → Website Preview → Button Position

Provide three clearly labeled modes, available to Free and Plus:

1. **Default position (current behavior)** — default for existing and new users; preserve the current placement and activation of the website floating button, no surprise migration or new required permissions.
2. **Fixed position across websites** — nine selectable viewport anchors (top-left, top-center, top-right; middle-left, center, middle-right; bottom-left, bottom-center, bottom-right), with sensible edge offsets and an accessible preview of the chosen anchor. The chosen anchor follows the viewport across sites, tabs and browser sessions.
3. **Remember my dragged position** — allow the user to drag the on-page floating button to a location; persist a normalized, viewport-relative position (and any necessary anchor/offset) so it is restored across websites, new tabs, browser restarts and monitor/window changes. This is a single global preference unless the implementation already has an explicit per-site position model; do not silently store URL/domain-specific browsing history.

Allow dragging while in custom mode and a straightforward deliberate way to enter/move or save the position from the website itself. In fixed/default modes, avoid silently changing the persisted chosen setting through incidental pointer movement. If a drag is permitted before selecting custom mode, explicitly switch to custom only through an understandable gesture or prompt; do not introduce an invisible mode change.

Offer **Reset to default** that restores the original mode and placement, and clearly indicate when settings are saved. Persist only non-sensitive positioning settings through the existing local settings mechanism and synchronize open tabs and the Settings UI. No network or cloud required.

## Interaction and rendering

- Clearly distinguish click/tap, drag, touch scroll and keyboard activation with a deliberate drag threshold; a completed drag must never inadvertently open the pop-out, navigate, toggle the vault or trigger page controls. Preserve normal click, touch and keyboard activation in all modes.
- Keep the button visible and operable in the current visual viewport; clamp/reposition on resize, orientation changes, browser zoom, viewport changes and mobile-scale layouts where relevant. Do not allow offscreen inaccessible coordinates. Provide a keyboard-accessible alternative to pointer dragging, e.g. anchor selection or move commands.
- Position the **expanded preview/panel** separately and intelligently: flip/reposition near edges, remain within the available viewport, and avoid large layout shifts or clipping. Do not confuse relocating the launcher button with moving the actual browser extension toolbar popup (Chrome controls that popup).
- Avoid fighting host-page CSS: use existing encapsulation/Shadow DOM patterns when available, safe z-index, minimal event capture, no unwanted document scroll or text-selection during drag, no lingering pointer listeners, and no interfering with webpage drag, scroll or normal navigation. Maintain lightweight performance and remove listeners on disposal.
- Obey the website pop-out's existing enable/disable and privacy/lock rules. No private titles, URLs, images or vault state leaked through position storage or while locked; no new host permissions, third-party requests or page tracking. Keep any website-specific visibility rules unchanged.
- Define reliable fallback if persisted values are invalid, stale, corrupted or beyond viewport bounds. Restore to default safely. Do not place the button directly over its own close or unlock affordances.
- Preserve the current aesthetic, compact display, accessibility, keyboard focus, contrast, tooltips, responsive positioning and all existing Phase 1.2 functionality.

## Validation and acceptance

- Inspect the actual implementation and document architectural choices, touched files and settings schema/defaults. Do not claim the floating control exists or behaves in a particular way without inspecting the source.
- Test default unchanged; all nine fixed anchors; desktop narrow/wide windows; scroll/resize/browser zoom; different viewport aspect ratios; mouse, touch/pointer and keyboard; drag-threshold click suppression; panel edge flipping; persistence across two tabs, distinct domains and browser restarts; settings synchronization; reset; corrupt/legacy stored preferences.
- Verify no accidental activation at drag end; no interference with host page; no offscreen launcher or panel; no privileged content exposure across lock and private session changes; no additional permissions/network. Simulate installed content-script behavior and make manual tests for real Chrome when administrator policy blocks unpacked extension loading.
- Rerun the Phase 1.2 Node, UI, graph, privacy, management, 500/1,000 record, performance and packaging regressions where applicable. Keep the existing one-off 105.9 ms pointer sample documented as a known baseline rather than silently claiming fixed.
- Update `STATUS.md`, `docs/DEVELOPMENT.md`, `docs/ARCHITECTURE.md`, `docs/TESTING.md`, `README.md` and other relevant docs with actual behavior, decisions, tests, known issues and manual test instructions. Distinguish PASS / FAIL / BLOCKED / NOT RUN; do not claim real installed Chrome was tested when it was not.
- Incrementally validate, document, commit, **push and remotely verify** every coherent checkpoint. Never accumulate substantial unpushed work. No force pushes. A blocked or interrupted state must be recorded honestly. Deliver a reproducible, checked `LockMarks-dev-1.3.zip` while preserving `LockMarks-dev-1.2.zip` and prior releases unchanged. Record SHA-256, exact GitHub commit and limits. Do not merge, deploy or enter Phase 2.

## Completion gate

Phase 1.3 is complete only when each of the three modes works, original defaults remain compatible, the fixed and dragged global positions survive restart, expanded pop-outs stay visible, privacy/permissions stay unchanged, regression evidence is recorded and the source + ZIP are pushed and verified. If any gate is blocked, state it explicitly and ship an accurately labeled development checkpoint, not a falsely qualified release.
