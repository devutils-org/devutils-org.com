"""SMT with 32-bit integers: the middle of a search range, wrong then right.
pip install z3-solver==5.5.0 ; python3 midpoint.py"""
from z3 import *

lo, hi = BitVecs("lo hi", 32)                  # signed, as an int in C or Java
valid = And(0 <= lo, lo <= hi)


def prove(name, mid):
    s = Solver()
    s.add(valid, Not(And(lo <= mid, mid <= hi)))   # look for a counterexample
    if s.check() == unsat:
        print(f"{name}: unsat, always between lo and hi")
    else:
        m = s.model()
        print(f"{name}: sat, lo={m[lo]} hi={m[hi]} mid={m.eval(mid).as_signed_long()}")


prove("(lo + hi) / 2     ", (lo + hi) / 2)
prove("lo + (hi - lo) / 2", lo + (hi - lo) / 2)
