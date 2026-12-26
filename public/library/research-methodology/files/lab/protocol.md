# Protocol, written before the runs of data/runs.jsonl.gz

**Question.** Beside twice as many CPU-bound threads as CPUs, does changing the policy of these
threads make a short periodic task wake up sooner, without costing throughput?

**Hypotheses.**
- H1: with the CPU-bound threads in `SCHED_BATCH`, the p99 lateness of the probe is lower than with `SCHED_OTHER`.
- H2: with the CPU-bound threads at `nice 19`, the p99 lateness of the probe is lower than with `SCHED_OTHER`.
- H3: neither changes the throughput of the CPU-bound threads by more than 2%.

**What varies.** The policy of the CPU-bound threads: `other` (baseline), `batch`, `nice19`.

**What is held.** Machine, kernel, binary, number of CPU-bound threads (2 per CPU), 4 probe threads
with a 2 ms period and a timer slack of 1 ns, 1.2 s of samples per run, nobody at the keyboard,
no other heavy job (load below 3 at the start).

**What is measured.** Lateness = time of waking minus the date asked for, on `CLOCK_MONOTONIC`.
Primary metric: the p99 of a run (2,400 samples, so 24 above it). Secondary: the median, the share of
wake-ups more than 1 ms late, and rounds of computation per second.

**Repetitions.** 14 rounds, each with every configuration once, in an order drawn with seed 20261226.
Fourteen is what fits in a minute and a half; the pilot (a few runs of 1 s) showed p99 values from 7 to
640 µs, so a small effect will not be visible. The unit of analysis is the round, not the wake-up.

**Analysis.** For each round, log of the ratio candidate / baseline. Reported: the geometric mean of the
ratios and a 95% percentile bootstrap interval over the rounds (10,000 draws).

**Decision.** H1 or H2 is supported if the whole interval of the p99 ratio is below 1. If it contains 1, the
result is "uncertain", not "no effect". H3 is supported if the interval of the throughput ratio lies
within 0.98 to 1.02.

**Exclusions.** None planned. A run that fails stops the campaign, which starts again from zero.

**Known limits.** One machine, one kernel, a synthetic load that never sleeps, percentile bootstrap on
14 rounds (its intervals tend to be a little too narrow), two candidates tested without correction.

**Amendment, before the second campaign.** The first campaign (`data/excluded-loaded-start/`) started with
a load of 7.8, against the rule above. It is set aside for that reason alone, and kept. `run.py` now refuses
to start in that case. Nothing else changes.
