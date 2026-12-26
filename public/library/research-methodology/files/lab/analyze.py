#!/usr/bin/env python3
"""Analyse the runs: python3 analyze.py [data/runs.jsonl.gz]. Standard library only."""
import gzip, json, math, os, random, statistics, sys

HERE = os.path.dirname(os.path.abspath(__file__))
path = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "data", "runs.jsonl.gz")
runs = [json.loads(line) for line in gzip.open(path, "rt")]

def quantile(xs, q):
    """The smallest value that at least a share q of the samples do not exceed."""
    s = sorted(xs)
    return s[max(0, math.ceil(q * len(s)) - 1)]

METRICS = {
    "p50 (us)": lambda r: quantile(r["late_ns"], .5) / 1e3,
    "p99 (us)": lambda r: quantile(r["late_ns"], .99) / 1e3,
    "over 1 ms (%)": lambda r: 100 * sum(x > 1e6 for x in r["late_ns"]) / len(r["late_ns"]),
    "rounds/s": lambda r: r["rounds_per_s"],
}
table = {}
for r in runs:
    for m, f in METRICS.items():
        table.setdefault((r["config"], m), {})[r["round"]] = f(r)

def bootstrap(xs, draws=10_000, seed=1):
    rng = random.Random(seed)
    means = sorted(statistics.fmean(rng.choices(xs, k=len(xs))) for _ in range(draws))
    return means[int(.025 * draws)], means[int(.975 * draws)]

def ratio(a, b, m):
    """Geometric mean of a/b over the rounds, with its 95% interval."""
    logs = [math.log(table[a, m][k] / table[b, m][k]) for k in table[b, m]]
    low, high = bootstrap(logs)
    return [math.exp(v) for v in (statistics.fmean(logs), low, high)]

configs = ["other", "batch", "nice19", "batch-half"]
print(f"{len(runs)} runs, {len(runs[0]['late_ns'])} wake-ups each\n")
print(f"{'median [min, max] of runs':26}" + "".join(f"{c:>26}" for c in configs))
for m in METRICS:
    print(f"{m:26}" + "".join(f"{f'{statistics.median(v):.4g} [{min(v):.4g}, {max(v):.4g}]':>26}" for v in (list(table[c, m].values()) for c in configs)))

print("\nratio to the baseline, by round, 95% interval")
for c in configs[1:]:
    for m in ("p99 (us)", "rounds/s"):
        g, low, high = ratio(c, "other", m)
        print(f"{c:12}{m:12}{g:8.3f}  [{low:.3f}, {high:.3f}]" + ("   UNFAIR: half the load" if c == "batch-half" else ""))

diff = lambda c: [table[c, "over 1 ms (%)"][k] - table["other", "over 1 ms (%)"][k] for k in table["other", "p99 (us)"]]
print("\nshare of wake-ups over 1 ms, difference with the baseline, in points")
for c in configs[1:]:
    d = diff(c); low, high = bootstrap(d)
    print(f"{c:12}{statistics.fmean(d):+8.3f}  [{low:+.3f}, {high:+.3f}]")

print("\nthe trap: every wake-up counted as independent, instead of every round")
def pooled(c):
    xs = [x for r in runs if r["config"] == c for x in r["late_ns"]]
    k = sum(x > 1e6 for x in xs)
    return k, len(xs)
k0, n0 = pooled("other")
for c in ("batch", "nice19"):
    k1, n1 = pooled(c)
    d, se = k1 / n1 - k0 / n0, math.sqrt(k1 / n1 * (1 - k1 / n1) / n1 + k0 / n0 * (1 - k0 / n0) / n0)
    print(f"{c:12}{100 * d:+8.3f}  [{100 * (d - 1.96 * se):+.3f}, {100 * (d + 1.96 * se):+.3f}]   {k1}/{n1} against {k0}/{n0}")
