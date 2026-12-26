# Files of the research methodology page

- `templates/`: five sheets to copy, in English and French.
- `lab/`: a small experiment on Linux scheduling, with its protocol, raw data and analysis.
- `examples/checks.py`: the computations and simulations quoted on the page. `python3 checks.py` prints `checks.txt`
  (Python 3.14.10, standard library, fixed seed).
- `examples/clock.rs`: what reading the clock costs. `rustc -O clock.rs && ./clock`. On a Ryzen 9 3900X, Linux 7.3.7:
  about 23 ns a reading, a smallest step of 20 ns, and an isolated gap of 7 to 15 us in a million.
