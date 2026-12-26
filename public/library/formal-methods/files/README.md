# Runnable files of the Formal Methods page

Everything here was run on 26 December 2026 (Linux 7.3.7, AMD Ryzen 9 3900X). The
outputs are kept beside the sources; the page quotes them.

| Folder | What it holds | Tool | Output |
|---|---|---|---|
| `tla/` | the bounded queue, wrong then right; a ring buffer that refines a sequence; Peterson's algorithm; a task moved between two run queues | TLC 2026.12.24 (`tla2tools.jar`, release v1.8.0 of tlaplus/tlaplus), Java 21 | `tla/out/*.txt` |
| `lean/` | a queue whose type carries its bound, and the same bound proved as an invariant | Lean 4.37.1, no Mathlib | `lean/output.txt` |
| `z3/` | two adders compared (SAT), a midpoint, a loop invariant, the paths of a function (SMT) | Z3 5.5.0, Python 3.14 | `z3/output.txt` |
| `rtl/` | a FIFO proved by k-induction, then with a bug; an 8-bit adder against its gates | Yosys 0.72+120 and SBY (OSS CAD Suite, 26 December 2026) | `rtl/output.txt` |
| `code/` | a small model checker, the queue in Rust with its tests, a property-based test, a memory-order test in C | rustc 1.99.1, gcc 16.2.1 | `code/output.txt` |

## Commands

```sh
# TLA+: every model and its configuration (about 15 seconds)
JAR=/path/to/tla2tools.jar tla/run.sh

cd lean && lean Queue.lean          # passes; `lean Refused.lean` must fail

pip install z3-solver==5.5.0
cd z3 && python3 alu.py && python3 midpoint.py && python3 loop.py && python3 paths.py

cd rtl && sby -f fifo.sby good      # PASS
sby -f fifo.sby bug                 # must FAIL
yosys adder.ys                      # "SAT proof finished - no model found: SUCCESS!"

cd code && rustc -O checker.rs && ./checker
rustc --test -O queue.rs && ./queue --nocapture --test-threads 1
rustc -O props.rs && ./props
gcc -O2 -pthread store_buffer.c -o sb && ./sb
```

## What the TLC runs found

Two producers, one consumer, one slot, unless said otherwise.

| Model | Configuration | Result | Distinct states |
|---|---|---|---|
| RacyQueue | RacyQueue | `NeverTooFull` violated in 4 steps | stopped at 9 |
| OneCondvar | OneCondvar | everyone asleep after 8 steps | stopped at 21 |
| TwoCondvars | Safety | holds | 14 |
| TwoCondvars | Inductive (starts from every state where `Inv` holds) | holds | 14 |
| TwoCondvars | Bigger (4 producers, 6 slots) | holds | 84,054 |
| TwoCondvars | NoFairness | `KeepsConsuming` violated: everything may stop | 14 |
| TwoCondvars | WeakConsuming | holds | 14 |
| TwoCondvars | WeakServed | `EveryProducerServed` violated | 14 |
| TwoCondvars | StrongServed | `EveryProducerServed` violated | 14 |
| FifoWake | FifoWake (oldest sleeper woken first, strong fairness) | holds | 16 |
| RingQueue | RingQueue (3 slots, 2 values) | refines `AbstractQueue` | 96 |
| Peterson | Peterson | exclusion and progress hold | 20 |
| Peterson | LookThenRaise (turn ignored) | exclusion violated in 4 steps | stopped at 9 |
| Migrate | MigrateLocked (3 tasks) | holds | 8 |
| Migrate | MigrateTwoSteps | violated in 1 step | stopped at 2 |

## Limits

These are models with small bounds. A result holds for the numbers of producers, slots
and tasks written in the `.cfg` files. The Rust queue follows the model; nothing here
proves that it does. The numbers of overflows and of reordered reads in `code/` depend
on the machine and change at every run.
