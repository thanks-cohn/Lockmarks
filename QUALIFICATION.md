# LockMarks Phase 1.4 qualification

**Verdict: PARTIAL — HOLD.** Package evidence below applies to E17 (`5bc7a151bef1e7c1bd02861f1653b960fe03321a`). See the [original requirements](docs/LockMarks-Phase-1-Completion.md) and [audit](docs/PHASE-1.4-AUDIT.md).

| Gate | Result and evidence | Remaining acceptance |
|---|---|---|
| A/B Audit and scope | PASS checkpoint and branch recovery. E01–E02 audit and isolated builds recorded. | Preserve historical artifacts and deferred scope. |
| P1 Receipt | PASS simulated confirmed-record receipt and embedded icon smoke on both layers. | Installed import and restore grant prompts. |
| P2–P4 Preview coverage | Historical E12 synthetic pass. E17 ordinary inventory reached the expected 440 cached pictures and icons (93.6% of eligible) after separate host approval. Ordinary rendered 440 before and after simulated offline reload. Private rendered 440 before reload. Private offline result pending. | Verify 370 full, 70 icons, 30 unavailable, 30 excluded on both layers, with exact rendered identity and offline results. Consented external sample unavailable. |
| P5 Larger pages | Scan limit and scan behavior covered in the Node suite. | Browser cancellation, 500/1,000-row performance and native permission checks. |
| P6 Offline visuals | PASS simulated embedded icon, generated fallback and text-only smoke on both layers. | Verify full rendered fixture offline after browser restart. |
| C Graph | Simulated motion smoke, all 32 combinations on 36 records, 500 paired domains and 500/1,000-record search passed. | Full graph matrix and interaction results, eligible hardware and 100 lock transitions. |
| D1 Installed offline | BLOCKED by administrator policy for unpacked extensions. | Install exact Store ZIP in permitted unsynced Chrome with network disabled and exercise toolbar, context menu, graph, transfer and worker restart. |
| D2 Privacy | Node service denial and stale session tests passed. | Installed canary and accessibility inspection after lock. |
| D3 Transfers | Node restart, reverse transfer, quotas and competing edits passed. | Every documented fault boundary and installed Chrome behavior. |
| D4 Recovery | Node encrypted export, corruption, replacement, password rotation and restore passed. | Clean offline Chrome restore and rollback rehearsal preserving newer edits. |
| D5 Network | Synthetic offline and consent smoke only. | Installed platform permission, revoke and late-write tests. |
| D6 Performance | FAIL concurrent diagnostic exceeded the 200 ms investigation threshold (533.3 ms at 500 rows and 766.6 ms at 1,000 rows). A short CPU diagnostic also exceeded budget for both enabled modes. Attribution and controlled comparison pending. | 500/1,000 rows, same-fixture layout and motion baselines, CPU, memory, 100 cycles and comparable low-end hardware. |
| E1–E2 Packaging | PASS build, archive checks and two independent clean reproductions of both E17 archives. | Both ZIPs independently matched the fetched E19 branch artifacts. Installed checks remain blocked. |
| E3 Installed Store build | BLOCKED by managed browser policy. | Fresh install, same-identity upgrade, recovery and rollback on permitted Chrome. |
| E4 Listing | [Draft](STORE.md). Official publishing and policy pages reviewed. | Owner support contact, public privacy policy URL, distribution choices and qualified synthetic assets. |
| Appendix 7–8 | Phase 2 design remains in [PHASE-2-DESIGN.md](docs/PHASE-2-DESIGN.md). | Keep live services out of Phase 1.4. |

## Reproduced packages
The package checker tests ZIP CRCs, the PNG signature, manifest entry points and developer-tier UI isolation. The Store bundle excludes the developer control.

In two separate directories extracted with `git archive`, run `npm ci`, `npm run build`, `python tests/package_check.py`, `npm run release` and `STORE=1 python tests/package_check.py`. Both outputs matched the preserved E17 delivery byte for byte in each run. Manifest V3 version 1.4.0, nine expected root entries, required permissions, optional HTTPS hosts and extracted bytes passed. All four historical archive digests match the audit inventory.

```
4e054317fdb7303e905cd79d70e9b70223e51375a21fe319388e0152a12483d8  LockMarks-dev-1.4.zip
2aebb128d9b963741c495db8f8dff015ae2cb7b6d39ad1893c4b0bc53e4c05ae  LockMarks-1.4.0-Chrome-Store.zip
```

`npm run check`, `npm run lint` and `npm test` passed at E17. Node tests reported 55 passed, zero failed or skipped. For the embedded icon smoke use `python tests/coverage.py receipt offline` and `python tests/coverage.py private receipt offline`. This path does not exercise publisher download.
