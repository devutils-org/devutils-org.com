"""The three obligations of a loop invariant, given to an SMT solver.

    i = 0; s = 0
    while i < n:  s += i; i += 1        # at the end, s = n(n-1)/2

pip install z3-solver==5.5.0 ; python3 loop.py"""
from z3 import *

n, i, s = Ints("n i s")


def check(title, inv):
    print(title)
    obligations = {
        "true at the start": Implies(n >= 0, inv(0, 0)),
        "kept by a turn   ": Implies(And(inv(i, s), i < n), inv(i + 1, s + i)),
        "enough at the end": Implies(And(inv(i, s), Not(i < n)), 2 * s == n * (n - 1)),
    }
    for name, claim in obligations.items():
        z = Solver()
        z.add(Not(claim))
        r = z.check()
        print("  ", name, "proved" if r == unsat else f"fails: {z.model()}")


check("2s = i(i-1) and i <= n", lambda i, s: And(2 * s == i * (i - 1), i <= n))
check("2s = i(i-1) alone", lambda i, s: 2 * s == i * (i - 1))
