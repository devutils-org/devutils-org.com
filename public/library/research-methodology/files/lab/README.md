# Mini-lab: does the policy of background threads change how fast a short task wakes up?

Files: `protocol.md` (written before the runs), `probe.c` (the measurement), `run.py` (the campaign),
`analyze.py` (the analysis), `sweep.py` (the same comparison at five loads), `data/` (what they produced).
Linux, a C compiler and Python 3.9+; no package to install. Nothing runs as root and no system setting is changed.

## Redo the analysis (one second)

    python3 analyze.py                                          # must print data/results.txt
    python3 analyze.py data/excluded-loaded-start/runs.jsonl.gz # the campaign that was set aside

## Redo the measurement (a minute and a half, all CPUs busy)

    python3 run.py 14 my-runs.jsonl.gz     # writes provenance.json beside it; use an empty folder
    python3 analyze.py my-runs.jsonl.gz

The numbers will differ on your machine. What can be compared is the direction, the size and the verdicts.

## Conditions of the data

26 December 2026, AMD Ryzen 9 3900X (24 threads), Linux 7.3.7-arch1-1, EEVDF (no sched_ext scheduler loaded),
amd-pstate-epp / powersave / balance_performance, GCC 16.2.1. 48 CPU-bound threads, 4 probe threads waking every
2 ms, 14 rounds, 2,400 wake-ups per run. Ratios are candidate / baseline, 95% bootstrap interval over the rounds.

## What came out

| Comparison | p99 lateness | Throughput | Verdict under the protocol |
|---|---|---|---|
| `nice 19` against the default | x0.087 [0.037, 0.212] | x0.994 [0.977, 1.006] | H2 supported; H3 uncertain, by a hair (0.977 is under 0.98) |
| `SCHED_BATCH` against the default | x0.988 [0.358, 2.678] | x1.004 [0.999, 1.010] | H1 uncertain; H3 supported |

## Three readings to practise

1. **An uncertain effect.** `SCHED_BATCH` and p99: the interval goes from "almost three times better" to "almost three
   times worse". The data do not say that it does nothing.
2. **A negative result.** `SCHED_BATCH` and the share of wake-ups over 1 ms: -0.003 points [-0.063, +0.057], against
   0.62% for the baseline. Here an effect larger than about a tenth of the baseline is made unlikely.
   This metric was secondary in the protocol.
3. **An invalid comparison.** `batch-half` looks fourteen times better than the baseline (x0.070 [0.032, 0.165]) with
   the same throughput. It ran 24 CPU-bound threads instead of 48. The gain cannot be attributed to the policy.

The campaign set aside gives `SCHED_BATCH` x0.385 [0.186, 0.792], a "success". It started on a busy machine, against
the protocol. Its verdict did not survive the second campaign.

`data/pilot-timerslack.jsonl`: six runs without load, three with the timer slack Linux gives by default (50 us) and
three with 1 ns. The median lateness goes from 55-68 us to 5-18 us: the first version of the probe was measuring
the timer slack.
