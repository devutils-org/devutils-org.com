"""Symbolic execution by hand: one formula per path of a small function.

    def slot(i, cap):            # where item i goes in a ring of cap slots
        if i < 0: i = i + cap
        if i >= cap: i = i - cap
        return i                 # must be 0 <= i < cap

pip install z3-solver==5.5.0 ; python3 paths.py"""
from z3 import *

i0, cap = Ints("i cap")


def paths(i=i0):
    for a in (True, False):
        c1 = (i < 0) if a else (i >= 0)
        i1 = i + cap if a else i
        for b in (True, False):
            c2 = (i1 >= cap) if b else (i1 < cap)
            yield f"{'i<0 ' if a else 'i>=0'} {'>=cap' if b else '<cap '}", [c1, c2], (i1 - cap if b else i1)


for name, conditions, result in paths():
    s = Solver()
    s.add(cap >= 1, *conditions)
    if s.check() == unsat:
        print(name, "impossible path")
        continue
    s.add(Not(And(0 <= result, result < cap)))
    print(name, "correct for every input" if s.check() == unsat else f"wrong for {s.model()}")
