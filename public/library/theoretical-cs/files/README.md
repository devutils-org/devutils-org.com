# Programs of the Theoretical computer science page

Rust 1.99.1 (edition 2021), standard library only. Run on Linux on 26 December 2026.

    rustc --edition 2021 -O automata.rs && ./automata
    rustc --edition 2021 -O --test automata.rs -o automata-test && ./automata-test

The same two commands work for every file; `proofs.rs` has no test, it only has to compile.

| File | What it does | Tests | What to expect |
|---|---|---|---|
| `automata.rs` | DFA for numbers, NFA, subset construction, minimization | 3, on every word up to 10 symbols | n = 10: NFA 11 states, DFA 1024, minimal 1024 |
| `parser.rs` | recursive descent for `+`, `*` and brackets; a bracket checker | 4 | `2+3*4` = 14, `(2+3)*4` = 20 |
| `turing.rs` | Turing machine simulator, with a budget of steps | 3, on every word of a and b up to 10 letters | `aabb` accepted in 13 steps |
| `reduction.rs` | 3-SAT to independent set, both sides checked by brute force | 1, on 5,000 formulas (fixed seed) | 4381 satisfiable, 619 not, always the same answer |
| `types.rs` | simply typed lambda calculus: checker and small steps | 2, on every closed term up to 6 nodes | 3580 terms, 946 typed, 524 refused and stuck |
| `proofs.rs` | the Curry-Howard correspondence in Rust | none | four lines, starting with `("one", 1)` |

A test over a finite number of cases is not a proof: the proofs are on the page.
