"""Render D6 medians and failures from a complete tests/compare.py log."""
import json
import statistics
import sys

rows = [json.loads(line) for line in sys.stdin if line.startswith('{')]
modes = ('1.2', '1.3', 'Off', 'Subtle', 'Relaxed')
assert len(rows) == 50, 'Expected two sizes, five modes and five trials'
print('# Free Map comparison · E31')
print()
print('All times are milliseconds. The first five measurements are medians across five runs. Pointer p95 uses nearest rank across five input samples. Worst frame is the maximum across all trials. Each trial retains its frame p95 and every interval over 50 ms in the [raw results](E31-comparison.jsonl).')
print()
print('| Rows | Build or motion | Ready | Search | Drawer | Pointer | FPS | Pointer p95 | Worst frame | Missed thresholds |')
print('|---:|---|---:|---:|---:|---:|---:|---:|---:|---|')
for size in (500, 1000):
    summary = {}
    for mode in modes:
        cases = [r for r in rows if r['size']==size and r['mode']==mode]
        assert sorted(r['trial'] for r in cases)==[1,2,3,4,5]
        assert all(r['stalls50']==len(r['outliers']) for r in cases)
        fields = ('usable','search','drawer','feedback','fps')
        stats = {k:statistics.median(r[k] for r in cases) for k in fields}
        summary[mode] = stats
        failures = []
        if mode not in ('1.2','1.3'):
            base = summary['1.3' if mode=='Off' else 'Off']
            for k in fields[:-1]:
                if stats[k] > 1.1 * base[k]:
                    failures.append(k)
            if stats['fps'] < 0.9 * base['fps']:
                failures.append('FPS')
        pointer = max(r['feedback'] for r in cases)
        frame = max(r['max'] for r in cases)
        if pointer > 100:
            failures.append('pointer p95')
        if frame > 200:
            failures.append('stall')
        values = ' | '.join(f'{v:.2f}' for v in [*stats.values(),pointer,frame])
        print(f"| {size} | {mode} | {values} | {', '.join(failures) or '—'} |")
print()
print('Compare Off to 1.3, then each enabled mode to Off. The limits are 110% of reference median latency, 90% of reference median FPS, 100 ms pointer p95 and a 200 ms stall threshold. Version 1.2 provides historical context. A dash means no measured threshold was missed in these samples.')
