"""A scheduler latency study on simulated waits: quantiles, intervals, bootstrap, test.

python3 latency.py          (Python 3, no dependency, fixed seed, under a minute)

The waits come from queue_sim.py, one task out of 500 so that the samples are nearly
independent. The true quantiles are known, which a real measurement never offers.
"""
import math
import random
import statistics
from queue_sim import mean_wait, quantile_wait, waits


def quantile(values, q):
    """The smallest value with at least a share q of the values at or below it."""
    s = sorted(values)
    return s[math.ceil(q * len(s)) - 1]


def quantile_interval(values, q, z=1.96):
    """About 95%: the ranks that a binomial count puts around q (normal approximation)."""
    s, n = sorted(values), len(values)
    half = z * math.sqrt(n * q * (1 - q))
    low, high = math.floor(n * q - half), math.ceil(n * q + half) + 1
    return s[max(low, 1) - 1], (s[high - 1] if high <= n else math.inf)


def bootstrap(values, stat, times, rng):
    """95% percentile bootstrap: redraw n values with replacement, `times` times."""
    n = len(values)
    s = sorted(stat(rng.choices(values, k=n)) for _ in range(times))
    return s[int(0.025 * times)], s[int(0.975 * times) - 1]


def permutation_p(a, b, times, rng):
    """How often shuffled labels give a difference of means at least this large."""
    pool, n = a + b, len(a)
    seen = abs(statistics.fmean(a) - statistics.fmean(b))
    total, hits = sum(pool), 0
    for _ in range(times):
        rng.shuffle(pool)
        left = sum(pool[:n])
        hits += abs(left / n - (total - left) / len(b)) >= seen
    return (hits + 1) / (times + 1)


if __name__ == "__main__":
    rng = random.Random(7)
    RATE = 0.8                                   # tasks per ms
    a = waits(RATE, 1.00, 10_000, rng, every=500)  # version A: 1 ms of work a task
    b = waits(RATE, 0.95, 1_000, rng, every=500)   # version B: 5% less work
    small = a[:1000]

    print(f"A, true mean {mean_wait(RATE, 1):.2f} ms; 10,000 waits: mean {statistics.fmean(a):.2f} ms, "
          f"standard deviation {statistics.stdev(a):.2f} ms, share of zeros {sum(x == 0 for x in a) / len(a):.3f}")
    for q in (0.5, 0.99, 0.999):
        print(f"p{100 * q:g}: true {quantile_wait(RATE, 1, q):.1f} ms")
        for s in (small, a):
            lo, hi = quantile_interval(s, q)
            print(f"   n={len(s):6}: {quantile(s, q):5.1f} ms, 95% interval {lo:.1f} to {hi:.1f}")

    m, sd = statistics.fmean(small), statistics.stdev(small)
    half = 1.96 * sd / math.sqrt(len(small))
    print(f"mean of {len(small)} waits: {m:.2f} ms, normal interval {m - half:.2f} to {m + half:.2f}")
    lo, hi = bootstrap(small, statistics.fmean, 5000, rng)
    print(f"   bootstrap interval {lo:.2f} to {hi:.2f}")
    lo, hi = bootstrap(small, lambda v: quantile(v, 0.5), 2000, rng)
    print(f"median of {len(small)} waits: {quantile(small, 0.5):.2f} ms, bootstrap interval {lo:.2f} to {hi:.2f}")

    ma, mb = statistics.fmean(small), statistics.fmean(b)
    diffs = sorted(statistics.fmean(rng.choices(b, k=1000)) - statistics.fmean(rng.choices(small, k=1000)) for _ in range(5000))
    print(f"A {ma:.2f} ms, B {mb:.2f} ms: difference {mb - ma:.2f} ms, 95% interval {diffs[125]:.2f} to {diffs[4874]:.2f}; "
          f"true difference {mean_wait(RATE, .95) - mean_wait(RATE, 1):.2f}")
    print(f"permutation test, p = {permutation_p(small, b, 5000, rng):.4f}")
    # sixty separate studies: each has its own waits, drawn apart from the samples above
    apart = random.Random(8)
    more_a, more_b = (waits(RATE, s, 6000, apart, every=500) for s in (1.00, 0.95))
    for n in (30, 100):
        p = [permutation_p(more_a[i * n:(i + 1) * n], more_b[i * n:(i + 1) * n], 500, rng) for i in range(60)]
        print(f"with {n} waits a side, p < 0.05 in {sum(x < 0.05 for x in p)} of 60 studies")
