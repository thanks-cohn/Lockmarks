# LockMarks! — Phase 1.3 agent instructions

Read `CODEX-REQUEST.md` in full **before changes**. Work only on `phase-1.3-floating-preview-position`, forked from final Phase 1.2 commit `4a346ba69535a0ab7b35051b4dc0d80b128565ea`. Do not edit `phase-1.2-graph-management`, `phase-1.1-graph`, `work` or `main`. No reset, force-push, merge, publish or deploy. Phase 2, cloud services and billing are out of scope.

Read docs/PHASE-1.3-AUDIT.md in full. Follow the execution order in CODEX-REQUEST.md. Protect existing archives before any build. Prioritize advanced search, edge labels, foreground rendering and privacy. Website launcher positioning is a conditional gate under A2. Preserve its specification and document feasibility. No new permissions, injection or substitute toolbar or graph behavior. Continue all independent work if blocked.

- Before coding inspect `STATUS.md`, `README.md`, `docs/ARCHITECTURE.md`, `docs/TESTING.md`, relevant source for content scripts/website pop-outs/settings/state persistence and manifest. Record file owners, data flow, defaults and WHY decisions were made.
- Use one consistent settings schema and existing local persistence. Default to prior behavior if no preference exists, and safely handle corrupted values. Do not persist private content, browsing histories, per-origin positions or secret data. Synchronize across tabs without a network service.
- Once A2 is cleared, drag threshold separates click/tap/keyboard from movement; avoid activation after dragging. Clamp button and expanded panel to visible viewport with resize/zoom support; give keyboard users an equivalent position choice. No lingering listeners or host-page gesture interference. Respect lock state, content-script lifecycle and all existing privacy checks.
- After launcher clearance test all nine anchors, custom persistence, reset, cross-site tabs, refresh/restart, mouse/touch/keyboard, invalid settings, panel edge behavior, privacy relock, host-page interactions, and all relevant Phase 1.2 regressions. Do not bypass admin policy to force browser install.
- Maintain **production transparency**: keep `STATUS.md`, `docs/DEVELOPMENT.md`, `docs/ARCHITECTURE.md`, `docs/TESTING.md`, `README.md`, feature inventory, recovery, limitations and build instructions synced with code; record WHY as well as WHAT and name relevant implementation files and tests. Distinguish PASS / FAIL / BLOCKED / NOT RUN; never promote mocked checks to installed-Chrome success.
- Build and verify a deterministic `LockMarks-dev-1.3.zip` with SHA-256, exact tested revision and manual Chrome instructions, keeping 1.2 and older ZIP files intact. Do not introduce unnecessary dependencies or new required browser permissions. Stop after Phase 1.3.

- Additional required Phase 1.3 task: unified advanced search in graph and drawer with independent states, All/Folder/Website/Tags/Title/URL pills, folder:/website:/tag:/title:/url: operators, quoted values, AND-combined extra terms, authorized local autocomplete and nested folder ancestry. Read the full search addendum in CODEX-REQUEST.md. Share parser/matcher, preserve graph action scope and drawer Enter behavior, protect locked/tier-ineligible data and do not persist private queries. Test parser, packaged UI, privacy and dense datasets. Full qualification requires both. A partial development checkpoint must identify all missing gates.

- Approved search expansion is mandatory: date:/before:/after: using saved dates (not browsing history), History calendar/presets, layer:1/2 with Layer 2 strictly unavailable until Password 2 unlock, has:/is: metadata filters and minus exclusions. Support multiple simultaneous/repeated operators, validate date boundaries and malformed queries, and qualify privacy, parser and UI regressions. Phase 1.3 must foreground graph matches and fade authorized nonmatches as specified. Verify hit testing, filtered actions, lock transitions and clearing search.

- Permanent architecture direction: local-first default, optional Plus Google Drive AppData portability; design durable workspace features for versioned portable storage, preserve Layer 2 encryption and separate Google authentication from vault unlock. All eleven workspace capabilities in CODEX-REQUEST.md are mandatory for the next phase. Verify local restart and opted-in two-device round trips for every row. Do not begin next-phase implementation or OAuth/production changes before Phase 1.3 qualification and explicit kickoff.

## Mandatory checkpoint and handoff protocol

For each coherent change use a short stable milestone ID. Before starting, inspect branch, local changes, upstream and remote SHA. Preserve other contributors' work. Check the last verified checkpoint and resume from evidence. Never overwrite a remote advance.

- Plan the outcome, acceptance checks, affected paths and risks. Use synthetic data. Keep credentials, local profiles, real bookmarks, private images, raw sensitive logs and unsanitized screenshots out of Git.
- Run focused tests and review the staged diff, archive hashes and permission changes. Update docs with the change. Commit only intended files. Push immediately to the named branch. Compare the full local commit SHA against the remote branch ref independently after the push. Confirm the remote files for the milestone. A local commit or successful push command alone is insufficient.
- Report each checkpoint in chat using the following lines. Use ✓ only for verified successes. Replace any unearned check with FAIL, BLOCKED or NOT RUN, the reason and next action. Identify partial work as WIP. Never wait until final delivery to push.

```text
[ID] Outcome and scope
✓ Implemented or reviewed — changed paths
✓ Tests — commands, totals and evidence
✓ Documentation — updated paths and decision IDs
✓ Committed — full local SHA
✓ Pushed — branch
✓ Remote verified — matching SHA and commit link
Remaining issues, working tree state and next checkpoint
```

- If a push or verification fails, check connectivity, credentials availability and remote divergence. Retry transient failures with bounded backoff. Fetch and reconcile compatible changes safely, rerun checks and verify again. Never force push. If unresolved preserve a safe local WIP commit, report exact unpushed SHAs and recovery steps, and pause further dependent edits. If tests fail, record the failure, push a sanitized diagnostic checkpoint when possible and continue fixes. Never label a failed build qualified.
- At handoff compare local and remote history again, disclose uncommitted or unpushed files, link the audit, test evidence, source revision and any verified ZIP. Use the next checkpoint to record previous SHAs as described in R7.

## Living documentation contract

Keep one source of truth per topic and link it from README.md. Update affected sections in the same milestone. Write for a developer or agent starting without chat history.

| Location | Required content |
| --- | --- |
| README.md | Prerequisites, clean setup, build, install, five-minute smoke test, backup before upgrade, restore and safe rollback |
| STATUS.md | Milestone ID, qualification matrix, last verified baseline, open defects, blockers, next task and exact resume commands |
| docs/DEVELOPMENT.md | Chronological changes, decisions and alternatives, prior verified commits, migration notes and lessons |
| docs/ARCHITECTURE.md | File and function map, entry points, event and data flow, storage schemas, lifecycle, permissions, trust boundaries, dependency versions and rationale, failure paths and cleanup |
| Feature inventory linked from README | Per feature list owner modules, dependencies, defaults, setting persistence, Free/Plus and layer rules, tests, actual status, limitations and recovery |
| docs/TESTING.md | Reproduction inputs, environment, commands, expected and observed results, exit codes, timings and outliers, synthetic evidence, manual checks, package contents and SHA-256 |
| docs/PHASE-1.3-AUDIT.md | Decision IDs, evidence, rationale, fixes, residual risks, deferred work and verification links |

Verify referenced paths and commands against the checkout. Explain non-obvious invariants and tradeoffs near the code. Keep plans separate from observed behavior. Document any changes to these decisions and rerun affected tests.
