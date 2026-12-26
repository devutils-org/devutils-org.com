"""One processor, tasks that arrive at random: simulated waits against the M/M/1 formulas.

python3 queue_sim.py        (Python 3, no dependency, fixed seed, a few seconds)
"""
import math
import random


def waits(rate, service, tasks, rng, every=1, warmup=20_000):
    """Waiting time (ms) of every `every`-th task: Lindley's recurrence.

    rate: arrivals per ms, service: mean duration in ms, both exponential.
    """
    wait, out = 0.0, []
    for i in range(tasks * every + warmup):
        if i >= warmup and (i - warmup) % every == 0:
            out.append(wait)
        # the next task waits for what is left of this one when it arrives
        wait = max(0.0, wait + rng.expovariate(1 / service) - rng.expovariate(rate))
    return out


def mean_wait(rate, service):
    u = rate * service
    return u / (1 - u) * service


def quantile_wait(rate, service, q):
    """The exact quantile: P(W > t) = u exp(-(1/service - rate) t)."""
    u = rate * service
    return max(0.0, math.log(u / (1 - q)) / (1 / service - rate))


if __name__ == "__main__":
    rng = random.Random(42)
    print("utilization  formula (ms)  simulated (ms)")
    for u in (0.5, 0.7, 0.8, 0.9, 0.95):
        w = waits(u, 1.0, 1_000_000, rng)
        print(f"{u:11.2f}  {mean_wait(u, 1.0):12.2f}  {sum(w) / len(w):14.2f}")
