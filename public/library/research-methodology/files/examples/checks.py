#!/usr/bin/env python3
"""The small computations and simulations quoted on the page. Standard library only: python3 checks.py"""
import math, random, statistics

def quantile(xs, q):
    s = sorted(xs)
    return s[max(0, math.ceil(q * len(s)) - 1)]

print("== coordinated omission (simulated): one request due every 10 ms for 10 s, service 1 ms, one 1 s freeze")
due = [10 * k for k in range(1000)]
freeze_start, freeze_end, service = 5000, 6000, 1

def answer(t):
    """The server is frozen between the two dates; otherwise it answers in 1 ms."""
    return (freeze_end if freeze_start <= t < freeze_end else t) + service

polite, t = [], 0            # waits for each answer before asking again, and forgets the plan
while t < 10_000:
    polite.append(answer(t) - t)
    t = max(t + 10, answer(t))

planned = [answer(d) - d for d in due]   # measured from the date each request was due
for name, xs in (("polite client", polite), ("from the plan", planned)):
    print(f"{name}: {len(xs)} requests, mean {statistics.fmean(xs):.1f} ms, p50 {quantile(xs, .5)} ms, p99 {quantile(xs, .99)} ms, max {max(xs)} ms")

print("\n== repeated tests with no effect at all")
for m in (1, 5, 10, 20):
    print(f"{m} tests at 5%: {1 - .95 ** m:.3f} chance of at least one false alarm; Bonferroni threshold {.05 / m:.4f}")

print("\n== repetitions per group for a 5% two-sided test with 80% power, normal approximation")
for sigma, delta in ((5, 5), (5, 2), (5, 1), (1, 1)):
    print(f"spread {sigma}%, effect {delta}%: {math.ceil(2 * (1.95996 + .84162) ** 2 * (sigma / delta) ** 2)}")

print("\n== samples and high quantiles")
for q in (.99, .999, .9999):
    n = math.ceil(math.log(.05) / math.log(q))
    print(f"p{100 * q:g}: {n} independent samples for a 95% chance of seeing at least one value above it")

def rank_interval(n, q, level=.95):
    """Ranks l < u such that the true quantile lies between the l-th and the u-th value, exactly, for independent samples."""
    logp = lambda k: math.lgamma(n + 1) - math.lgamma(k + 1) - math.lgamma(n - k + 1) + k * math.log(q) + (n - k) * math.log(1 - q)
    cdf, tail, low, high = 0, (1 - level) / 2, None, None
    for k in range(n + 1):
        cdf += math.exp(logp(k))
        if low is None and cdf > tail: low = k
        if cdf >= 1 - tail: high = k + 1; break
    return low, high
for n, q in ((2400, .99), (100_000, .999)):
    low, high = rank_interval(n, q)
    print(f"n = {n}, p{100 * q:g}: between the {n - low + 1}th and the {n - high + 1}th largest value")

print("\n== drift: the machine slows by 1% per run, A and B are identical, true time 100")
def gap(order):
    a, b = [], []
    for i, c in enumerate(order): (a if c == "A" else b).append(100 * (1 + .01 * i))
    return 100 * (statistics.fmean(b) / statistics.fmean(a) - 1)
for order in ("AAAABBBB", "ABABABAB", "ABBABAAB"):
    print(f"{order}: B looks {gap(order):+.2f}% slower")

print("\n== average of ratios: two programs, times in seconds")
A, B = (2, 50), (10, 10)
r = [a / b for a, b in zip(A, B)]; s = [b / a for a, b in zip(A, B)]
print(f"mean of A/B {statistics.fmean(r):.2f}, mean of B/A {statistics.fmean(s):.2f}")
print(f"geometric mean of A/B {statistics.geometric_mean(r):.2f}, of B/A {statistics.geometric_mean(s):.2f}")

print("\n== choosing the best of k metrics afterwards (simulated): no effect, 14 paired rounds, t-test at 5%")
rng, T13, trials = random.Random(7), 2.160, 4000
def significant():
    xs = [rng.gauss(0, 1) for _ in range(14)]
    return abs(statistics.fmean(xs)) / (statistics.stdev(xs) / math.sqrt(14)) > T13
for k in (1, 5, 10):
    print(f"best of {k}: {sum(any(significant() for _ in range(k)) for _ in range(trials)) / trials:.3f} of the studies find 'something'")
