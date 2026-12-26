// The same tasks, read one after the other: side by side in an array, chained in memory
// order, chained in random order. Prints one CSV line per measurement.
//   gcc -O2 -fno-tree-vectorize -o traverse traverse.c && taskset -c 2 ./traverse > traverse.csv
#define _GNU_SOURCE
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <time.h>

struct task {
    struct task *next;
    uint64_t cost;
    char rest[48]; // 64 bytes in all: one cache line
};

static uint64_t rng = 88172645463325252u;
static uint64_t next_random(void) {
    rng ^= rng << 13; rng ^= rng >> 7; rng ^= rng << 17;
    return rng;
}
static double now_ns(void) {
    struct timespec t;
    clock_gettime(CLOCK_MONOTONIC_RAW, &t);
    return t.tv_sec * 1e9 + t.tv_nsec;
}

static uint64_t sum_array(const struct task *a, size_t n) {
    uint64_t s = 0;
    for (size_t i = 0; i < n; i++) s += a[i].cost;
    return s;
}

static uint64_t sum_list(const struct task *t) {
    uint64_t s = 0;
    for (; t; t = t->next) s += t->cost;
    return s;
}

static void chain(struct task *a, uint32_t *order, size_t n, int shuffle) {
    for (size_t i = 0; i < n; i++) order[i] = i;
    if (shuffle) for (size_t i = n - 1; i > 0; i--) {
        size_t j = next_random() % (i + 1);
        uint32_t x = order[i]; order[i] = order[j]; order[j] = x;
    }
    for (size_t i = 0; i < n; i++) a[order[i]].next = i + 1 < n ? &a[order[i + 1]] : NULL;
}

int main(void) {
    enum { SIZES = 8, ROUNDS = 15 };
    const char *name[] = { "array", "list-in-order", "list-shuffled" };
    volatile uint64_t sink;
    puts("round,layout,tasks,kib,ns_per_task");
    for (int round = 0; round < ROUNDS; round++) {
        int order[SIZES * 3]; // every round runs the 24 cases in a new random order
        for (int i = 0; i < SIZES * 3; i++) order[i] = i;
        for (int i = SIZES * 3 - 1; i > 0; i--) { int j = next_random() % (i + 1), x = order[i]; order[i] = order[j]; order[j] = x; }
        for (int c = 0; c < SIZES * 3; c++) {
            int layout = order[c] % 3;
            size_t n = (size_t)128 << (2 * (order[c] / 3)); // 8 KiB to 128 MiB, four times more each step
            struct task *a = aligned_alloc(4096, n * sizeof *a);
            uint32_t *perm = malloc(n * sizeof *perm);
            for (size_t i = 0; i < n; i++) a[i].cost = i;
            chain(a, perm, n, layout == 2);
            struct task *head = &a[perm[0]];
            size_t passes = n < (1u << 20) ? (1u << 20) / n : 1;
            sink = layout ? sum_list(head) : sum_array(a, n); // warm-up, not counted
            double t = now_ns();
            for (size_t p = 0; p < passes; p++) {
                sink = layout ? sum_list(head) : sum_array(a, n);
                __asm__ volatile("" ::: "memory"); // each pass really reads again
            }
            t = now_ns() - t;
            if (sink != (uint64_t)n * (n - 1) / 2) return 1; // the three layouts hold the same tasks
            printf("%d,%s,%zu,%zu,%.4f\n", round, name[layout], n, n * sizeof *a / 1024, t / (double)(n * passes));
            free(a); free(perm);
        }
    }
}
