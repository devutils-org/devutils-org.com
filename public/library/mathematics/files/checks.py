"""The small calculations of the mathematics page, redone by a program.

python3 checks.py           (prints each figure; stops on a wrong one)
"""
import heapq
import math
import random
from fractions import Fraction
from itertools import product


def close(a, b, eps=5e-3):
    assert abs(a - b) <= eps * max(1, abs(b)), (a, b)


# logic: the contrapositive has the table of the implication, the converse has not
imp = lambda p, q: (not p) or q
B = (False, True)
assert all(imp(p, q) == imp(not q, not p) for p, q in product(B, B))
assert any(imp(p, q) != imp(q, p) for p, q in product(B, B))
assert all((not (p and q)) == ((not p) or (not q)) for p, q in product(B, B))
print("satisfying (a|b)&(!a|c)&(!b|!c):", [v for v in product((0, 1), repeat=3) if (v[0] | v[1]) & ((1 - v[0]) | v[2]) & ((1 - v[1]) | (1 - v[2]))])

# n^2 + n + 41
prime = lambda n: n > 1 and all(n % d for d in range(2, math.isqrt(n) + 1))
assert all(prime(n * n + n + 41) for n in range(40)) and 40 * 40 + 40 + 41 == 41 ** 2

# numbers
assert 0b101101 == 45 == 0x2D and (-5) & 0xFF == 0b11111011
assert pow(3, 13, 7) == 3 and (7 * 3) % 10 == 1
assert math.gcd(252, 198) == 18 == 4 * 252 - 5 * 198
p, q = 11, 3
n, phi, e, d = 33, 20, 3, 7
assert e * d % phi == 1 and pow(4, e, n) == 31 and pow(31, d, n) == 4
print("key 12345 modulo 16:", 12345 % 16, " log2(1e6):", round(math.log2(1e6), 2), " log2(1e9):", round(math.log2(1e9), 2))


# counting
def paths(threads, steps):
    return math.factorial(threads * steps) // math.factorial(steps) ** threads


print("interleavings: 2x2", paths(2, 2), " 2x10", paths(2, 10), " 3x10", paths(3, 10))
birthday = 1 - math.prod(1 - k / 365 for k in range(23))
close(birthday, .507)
print("23 birthdays:", round(birthday, 3), " 77,163 random 32-bit hashes:", round(1 - math.exp(-77163 * 77162 / 2 / 2 ** 32), 3))
assert len([x for x in range(1, 101) if x % 2 == 0 or x % 3 == 0]) == 67
c = {1: 0}
T = lambda n: c[n] if n in c else c.setdefault(n, 2 * T(n // 2) + n)
assert T(1024) == 1024 * 10


# linear algebra
def mul(a, b):
    return [[sum(x * y for x, y in zip(r, col)) for col in zip(*b)] for r in a]


assert mul([[1, 2], [3, 4]], [[5, 6], [7, 8]]) == [[19, 22], [43, 50]] != mul([[5, 6], [7, 8]], [[1, 2], [3, 4]])
P = [[.9, .1], [.5, .5]]  # idle, busy: a row holds where one goes from there
v = [[1, 0]]
for k in range(1, 21):
    v = mul(v, P)
    if k in (1, 2, 3, 20):
        print(f"after {k:2} steps: idle {v[0][0]:.4f}, busy {v[0][1]:.4f}")
close(v[0][0], 5 / 6)
a, b = (1, 2, 2), (2, 1, 2)
print("cosine:", round(sum(x * y for x, y in zip(a, b)) / 9, 3))
A = mul([[1, -1], [1, 1]], [[1], [1]])
assert A == [[0], [2]]

# calculus
f = lambda x, y: x * x + 3 * y * y
x, y = 4.0, 2.0
trace = [(x, y, f(x, y))]
for _ in range(3):
    x, y = x - .1 * 2 * x, y - .1 * 6 * y
    trace.append((x, y, f(x, y)))
print("descent:", [tuple(round(t, 3) for t in s) for s in trace])
for step in (.1, .3, .35):
    y = 2.0
    for _ in range(20):
        y -= step * 6 * y
    print(f"   step {step}: y after 20 turns = {y:.3g}")
trap = lambda g, a, b, n: (b - a) / n * (g(a) / 2 + sum(g(a + i * (b - a) / n) for i in range(1, n)) + g(b) / 2)
print("integral of x^2 from 0 to 1:", [round(trap(lambda t: t * t, 0, 1, n), 5) for n in (2, 4, 8)])

# probability
alarm = Fraction(1, 1000) * Fraction(99, 100) + Fraction(999, 1000) * Fraction(2, 100)
post = Fraction(1, 1000) * Fraction(99, 100) / alarm
print("P(fault | alarm) =", post, "=", round(float(post), 4))
print("at least one slow in 100 at 1%:", round(1 - .99 ** 100, 3))
close(sum(k * Fraction(1, 6) for k in range(1, 7)), 3.5)
rng = random.Random(1)
for m in (10, 1000, 100000):
    print(f"   mean of {m} exponential draws of mean 1: {sum(rng.expovariate(1) for _ in range(m)) / m:.3f}")
print("Poisson, 5 a second: P(0) =", round(math.exp(-5), 4), " P(>10) =", round(1 - sum(math.exp(-5) * 5 ** k / math.factorial(k) for k in range(11)), 4))
print("no value above p99.9 in 1,000 draws:", round(.999 ** 1000, 3), " for 95% of seeing one:", math.ceil(math.log(.05) / math.log(.999)))

# information
H = lambda ps: -sum(p * math.log2(p) for p in ps if p)
freq = {"run": .5, "wait": .25, "io": .125, "stop": .125}
heap = [(p, i, {s: ""}) for i, (s, p) in enumerate(freq.items())]
heapq.heapify(heap)
i = 9
while len(heap) > 1:
    p1, _, a1 = heapq.heappop(heap)
    p2, _, a2 = heapq.heappop(heap)
    heapq.heappush(heap, (p1 + p2, i, {**{s: "0" + c for s, c in a1.items()}, **{s: "1" + c for s, c in a2.items()}}))
    i += 1
code = heap[0][2]
print("entropy", H(freq.values()), "bits; code", code, "mean", sum(freq[s] * len(code[s]) for s in freq))
print("entropy of a 90/10 coin", round(H((.9, .1)), 3), " channel that flips 1 bit in 100:", round(1 - H((.99, .01)), 3))
print("Shannon-Hartley, 20 MHz at 20 dB:", round(20 * math.log2(1 + 100), 1), "Mbit/s")
rep = 3 * .01 ** 2 * .99 + .01 ** 3
print("bit sent three times:", f"{rep:.3e}")
print("all right")
