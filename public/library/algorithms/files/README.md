# Programs of the algorithms page

A small Rust crate without dependencies, and three C benchmarks.

## Tests

    cargo test                  # rustc 1.99.1, also works offline
    cargo test -- --nocapture   # prints the figures quoted on the page

Expected: `35 passed; 0 failed`. Each structure is compared with a slow, obvious version on
random inputs (`check` in `src/lib.rs`, fixed seeds), besides hand-made edge cases.
The number of thefts printed by the work-stealing test changes from one run to the next.

These are teaching programs: read the invariants, do not ship them.

| File | Holds |
| --- | --- |
| `src/analysis.rs` | loop invariant, growth of an array, merge sort recurrence |
| `src/linear.rs` | ring buffer, bitset of priorities |
| `src/index.rs` | hash table, AVL tree, heap, binary trie |
| `src/sorting.rs` | binary search, insertion, merge, quick, heap and radix sort |
| `src/graphs.rs` | BFS, DFS, topological sort, Dijkstra, Bellman-Ford, A*, Kruskal, maximum flow |
| `src/methods.rs` | greedy, dynamic programming, branch and bound, list scheduling |
| `src/text.rs` | KMP, Rabin-Karp |
| `src/random.rs` | reservoir sampling, Bloom filter |
| `src/kernel.rs` | buddy allocator, FIFO, LRU and Clock, timer wheel |
| `src/concurrent.rs` | SPSC queue, ABA replayed step by step, work stealing (with mutexes) |
| `src/sched.rs` | FCFS, round robin, EDF, rate monotonic, weighted shares |

## Benchmarks (`bench/`)

    gcc -O2 -fno-tree-vectorize -o traverse traverse.c && taskset -c 2 ./traverse > traverse.csv
    gcc -O2 -o branches branches.c && taskset -c 2 ./branches > branches.csv     # needs AVX2
    gcc -O2 -pthread -o sharing sharing.c && ./sharing 1 2 > sharing-near.csv    # two cores of one L3
    ./sharing 2 6 > sharing-far.csv                                              # cores of two L3s
    python3 summary.py *.csv > summary.txt

The `.csv` files are the raw output of 15 rounds, on an AMD Ryzen 9 3900X, Linux 7.3.7,
gcc 16.2.1, frequency governor `powersave`, 26 December 2026; `environment.txt` has the load
of the machine before and after, which was not zero. Your figures will differ. What should
stay: the shuffled list falls behind as soon as the data leaves the first cache, and the
jump is only slow on shuffled values.
