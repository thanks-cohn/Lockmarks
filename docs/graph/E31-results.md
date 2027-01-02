# Free Map comparison · E31

All times are milliseconds. The first five measurements are medians across five runs. Pointer p95 uses nearest rank across five input samples. Worst frame is the maximum across all trials. Each trial retains its frame p95 and every interval over 50 ms in the [raw results](E31-comparison.jsonl).

| Rows | Build or motion | Ready | Search | Drawer | Pointer | FPS | Pointer p95 | Worst frame | Missed thresholds |
|---:|---|---:|---:|---:|---:|---:|---:|---:|---|
| 500 | 1.2 | 211.50 | 46.20 | 53.30 | 66.50 | 57.81 | 70.80 | 116.70 | — |
| 500 | 1.3 | 213.10 | 71.70 | 49.80 | 77.70 | 58.20 | 81.00 | 100.00 | — |
| 500 | Off | 275.60 | 65.10 | 56.30 | 53.00 | 57.59 | 64.70 | 166.60 | usable, drawer |
| 500 | Subtle | 296.00 | 70.80 | 62.70 | 59.20 | 57.01 | 95.70 | 66.80 | drawer, feedback |
| 500 | Relaxed | 289.30 | 59.20 | 51.70 | 57.60 | 58.61 | 63.70 | 66.70 | — |
| 1000 | 1.2 | 403.80 | 91.20 | 94.70 | 123.10 | 31.00 | 220.60 | 133.40 | pointer p95 |
| 1000 | 1.3 | 437.60 | 124.70 | 127.00 | 127.80 | 25.69 | 144.80 | 133.30 | pointer p95 |
| 1000 | Off | 446.40 | 130.30 | 122.90 | 108.00 | 31.20 | 193.10 | 166.70 | pointer p95 |
| 1000 | Subtle | 444.70 | 116.80 | 96.30 | 81.90 | 30.80 | 113.90 | 216.60 | pointer p95, stall |
| 1000 | Relaxed | 449.20 | 116.30 | 98.20 | 88.90 | 31.20 | 104.80 | 83.40 | pointer p95 |

Compare Off to 1.3, then each enabled mode to Off. The limits are 110% of reference median latency, 90% of reference median FPS, 100 ms pointer p95 and a 200 ms stall threshold. Version 1.2 provides historical context. A dash means no measured threshold was missed in these samples.
