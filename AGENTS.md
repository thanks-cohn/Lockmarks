# LockMarks! Phase 1.4
Read docs/LockMarks-Phase-1-Completion.md including its appendix in full, then docs/PHASE-1.4-AUDIT.md and STATUS.md. Work only on phase-1.4-stabilization-ambient-motion. Follow A → B → P → C → D → E. Preserve all prior protections and functionality including independent search, dashboard-only placement and lock cleanup. Archived briefs in docs/history/1.3 are historical. No external launcher, new permissions, live services, merge, publication or deployment. Phase 2 design only. Never overwrite earlier ZIPs or bypass browser policy.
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
| docs/PHASE-1.4-AUDIT.md | Decision IDs, evidence, rationale, fixes, residual risks, deferred work and verification links |

Verify referenced paths and commands against the checkout. Explain non-obvious invariants and tradeoffs near the code. Keep plans separate from observed behavior. Document any changes to these decisions and rerun affected tests.
