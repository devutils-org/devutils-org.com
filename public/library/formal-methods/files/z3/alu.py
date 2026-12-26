"""SAT: are two one-bit adders the same circuit? Then the same with a wire crossed.
pip install z3-solver==5.5.0 ; python3 alu.py"""
from z3 import *

a, b, c = Bools("a b c")

# the adder as the truth table says it, and as it is wired from gates
sum_spec, carry_spec = Xor(Xor(a, b), c), AtLeast(a, b, c, 2)
half = Xor(a, b)
sum_gate, carry_gate = Xor(half, c), Or(And(a, b), And(half, c))
crossed = Or(And(a, b), And(half, b))          # c replaced by b


def differ(name, carry):
    s = Solver()
    s.add(Or(sum_spec != sum_gate, carry_spec != carry))   # an input where they differ
    answer = s.check()
    print(f"{name}: {answer}", s.model() if answer == sat else "")


differ("wired as planned", carry_gate)
differ("one wire crossed", crossed)
