# Programs of the mathematics page

They print the numbers quoted on the page. The waits are **simulated**: nothing here was measured on a real scheduler.
Run with Python 3.14.10 (standard library only) and rustc 1.99.1. Seeds are fixed; another Python version may draw other values.

| Command | What it shows |
|---|---|
| `python3 queue_sim.py` | mean wait in an M/M/1 queue, formula against a million simulated tasks per load |
| `python3 latency.py` | quantiles and their intervals, bootstrap, permutation test, on simulated waits (about 10 s) |
| `python3 tasks.py` | topological order of six tasks and the longest chain |
| `python3 checks.py` | the small calculations of the cards; ends with `all right` |
| `rustc -O floats.rs && ./floats` | rounding, compensated summation, cancellation, step of a derivative |

`latency.py` imports `queue_sim.py`: keep them in the same folder.

## Expected output

`queue_sim.py`:

```
utilization  formula (ms)  simulated (ms)
       0.50          1.00            1.00
       0.70          2.33            2.31
       0.80          4.00            3.95
       0.90          9.00            8.87
       0.95         19.00           19.85
```

`latency.py`:

```
A, true mean 4.00 ms; 10,000 waits: mean 3.97 ms, standard deviation 4.91 ms, share of zeros 0.205
p50: true 2.4 ms
   n=  1000:   2.4 ms, 95% interval 2.0 to 2.7
   n= 10000:   2.3 ms, 95% interval 2.2 to 2.4
p99: true 21.9 ms
   n=  1000:  19.2 ms, 95% interval 17.6 to 27.3
   n= 10000:  22.7 ms, 95% interval 21.3 to 24.4
p99.9: true 33.4 ms
   n=  1000:  33.9 ms, 95% interval 26.7 to inf
   n= 10000:  33.4 ms, 95% interval 31.1 to 37.8
mean of 1000 waits: 3.93 ms, normal interval 3.63 to 4.22
   bootstrap interval 3.64 to 4.22
median of 1000 waits: 2.39 ms, bootstrap interval 2.05 to 2.65
A 3.93 ms, B 3.24 ms: difference -0.69 ms, 95% interval -1.08 to -0.31; true difference -0.99
permutation test, p = 0.0014
with 30 waits a side, p < 0.05 in 4 of 60 studies
with 100 waits a side, p < 0.05 in 18 of 60 studies
```

`tasks.py`:

```
order: input audio layout text draw show
earliest end: {'input': 1, 'audio': 3, 'layout': 5, 'text': 3, 'draw': 10, 'show': 11}
total work 16 ms, longest chain 11 ms
input waits for show: there is a cycle
```
