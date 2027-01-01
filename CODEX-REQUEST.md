# LockMarks! Phase 1.1 — Interactive graph and interface redesign

Implement this request on **phase-1.1-graph** in thanks-cohn/Lockmarks. Start from the working Phase 1 extension at [e20c4d9](https://github.com/thanks-cohn/Lockmarks/tree/e20c4d965d4ea29964bc97f7d31aa0d3bf5b63a1). Read STATUS.md, README.md, docs/ARCHITECTURE.md and docs/TESTING.md. The [original Phase 1 request](https://github.com/thanks-cohn/Lockmarks/blob/e20c4d965d4ea29964bc97f7d31aa0d3bf5b63a1/CODEX-REQUEST.md) remains the functional regression baseline. This document governs the current work. Deliver a tested developer ZIP. Do not rebuild the extension from scratch.

## What the owner saw

In Website mode a real collection appeared as three narrow vertical columns of tiny unreadable circles. The right-hand bookmark manager and vault form consumed much of the canvas. The graph felt unresponsive. In src/graph.ts inspect the modulo-three coordinates, shared maximum radius, zoom bounds, fit calculations, event handlers and redraw lifecycle. Reproduce with synthetic data before changing them. Preserve a before screenshot. The goal is a responsive map of recognizable website clusters that people can explore immediately.

## 1. Make the map the main interface

Use the Graphmarks reference as visual inspiration. The following description is self-contained. Keep original LockMarks! branding and assets. Never publish the owner's screenshots or actual bookmark data.

- Fill the unlocked tab with a warm ivory canvas, subtle shading and no conspicuous dot grid. Float a centered search pill near the top, approximately 420 × 48 CSS pixels on desktop, with a soft shadow and responsive width.
- Anchor a compact stack of rounded, translucent white controls near the lower left. Use restrained typography, thin separators, a small wordmark and settings button, clear active mode, and accessible actions for Website, Tags, History, Manage, Unlock/Lock Private and Lock Page. Keep zoom, fit and reset unobtrusive. Collapse to a compact menu on small windows. Avoid dead controls copied from the reference.
- Open in Website view on first use. Keep the right drawer closed by default. Open management, settings or private authentication only on request. Support close, Escape and focus return. A node selection may open a lightweight preview without permanently shrinking the canvas. Keep every existing management action reachable.
- Make clusters look like small radial constellations with hollow central hubs, fine spokes, satellite dots and faint colored boundaries. Use restrained blue, green, amber and neutral accents. Layer 2 uses red links, black accents and double rings. Size each group by its own population. Keep singletons compact. Show the most useful non-overlapping hub labels at overview scale and progressively reveal more on zoom, hover or focus.

## 2. Replace the fixed layout with locally bundled D3

Use d3-force, d3-zoom, d3-drag and d3-selection with compatible TypeScript declarations. Update package manifests, lockfile, build and third-party notices. Bundle all runtime code locally for MV3. No CDNs, external graph service, telemetry, remote favicon requests or broader permissions.

- Simulate hubs with attraction toward the usable viewport, repulsion and radius-aware collision avoidance. Seed deterministic positions by stable IDs. Arrange satellites radially within each hub. Keep one bookmark identity across multiple tag connections. Avoid running a full pairwise simulation of all leaves. Preserve ordinary hub positions where possible on unlock.
- Fit actual bounds to the unobstructed viewport. Handle resizing and drawer changes with ResizeObserver. Avoid zero-size initialization and runaway zoom-out. Preserve user pan and zoom during ordinary interaction. Fit frames all visible clusters. Reset also clears manual positions and restores the default layout. Neither should produce the old three-column strip.
- Support smooth cursor-centered wheel zoom, pinch, background pan, dragging groups with their satellites, neighbor displacement and natural settling. Distinguish clicks from drags. Keep hit targets usable across scales. Hover or keyboard focus highlights related edges and shows a readable preview. Clicking a hub focuses or expands it. Bookmark previews offer an explicit Open action. Provide keyboard equivalents, an accessible list and reduced motion.
- Search title, URL and #tag. Highlight and frame matches, handle empty results and restore the previous camera on clear. Animate regrouping between Website, Tags and History without unrelated resets. Use authorized bookmark dates only. No browser history permission.
- Reuse keyed elements and transforms. Avoid rebuilding the DOM on every tick. Stop simulation and rendering when settled. Tear down listeners, timers, observers and stale callbacks on redraw, navigation and lock. Profile before switching to Canvas if SVG is insufficient.

## 3. Preserve privacy and Phase 1 behavior

Password 1 gates only the full extension page. Ordinary Chrome bookmarks remain native and quick save stays accessible. Password 2 alone protects Layer 2. Preserve encrypted storage compatibility, backup/restore, safe transfers, popup, context menu, tag handling and developer Free/Plus selector. No vault migration or destructive reset for a UI change.

Free retains unlimited ordinary bookmarks, ten stable private slots and ten tags per layer. Plus removes those product caps. Filter before constructing graph data. On private lock or downgrade immediately discard unauthorized nodes, links, positions, labels, previews, suggestions, cached data and accessibility text. Cancel outstanding transitions before repainting. Do not animate private records fading out. Rebuild from authorized records only. Page lock clears the entire graph. Test locks during dragging, searching and animation. Never persist private layout information in ordinary preferences.

## 4. Acceptance and delivery

1. Run existing regression tests and add automated interaction tests against the packaged UI. Use empty, single, many-singleton, mixed-size and 500-bookmark datasets. Include at least 75 distinct hosts, a dominant domain, long labels, shared tags and duplicate domains across layers. Verify no rigid columns, clipped initial view or unreadable label pileups. Test 1920×1080, 1366×768 and a narrow viewport. Verify the map responds to live resize without reload.
2. Exercise real pointer input for pan, wheel zoom, drag, click, fit and reset. Assert camera and node changes, stable positions after settling, no accidental navigation and no accumulating simulations after repeated mode switches. Record timings, environment and idle behavior. Inspect screenshots and correct visible regressions before handoff.
3. Capture synthetic before/after screenshots of Website, Tags, History, private overlay, relock, zoom detail and drawer states. Include interaction evidence. Run type checks, lint, tests, clean build and ZIP verification. Separate simulated APIs from installed Chrome evidence. If administrator policy blocks unpacked testing, mark that check BLOCKED and continue permitted checks. Provide a short owner smoke test.
4. Update STATUS.md, docs/DEVELOPMENT.md, docs/ARCHITECTURE.md, docs/TESTING.md and README.md as work progresses. Commit and push coherent milestones to phase-1.1-graph only. Verify each remote SHA and report changes, results and blockers. Preserve the original work branch. Never force-push.
5. Deliver **LockMarks-dev-1.1.zip** with manifest.json at archive root, SHA-256, build revision, download link and verified test report. Identify the inherited LockMarks-dev.zip as the old build. Warn testers to export an encrypted backup before changing extension profile or installation path. Stop after Phase 1.1. No Google Drive, OAuth, Stripe, Supabase, production changes, merging or store submission.
