/* Two threads, two variables. Each writes one, then reads the other. Can both read 0?
 *   gcc -O2 -pthread store_buffer.c -o sb && ./sb
 * Relaxed atomics allow it; sequentially consistent ones forbid it (C11, 7.17.3). */
#include <pthread.h>
#include <stdatomic.h>
#include <stdio.h>

enum { ROUNDS = 1000000 };
static _Alignas(64) atomic_int x;
static _Alignas(64) atomic_int y;
static _Alignas(64) atomic_int turn;
static _Alignas(64) atomic_int done;
static int r1, r2, strong;

static void step(atomic_int *mine, atomic_int *other, int *seen) {
    if (strong) {
        atomic_store_explicit(mine, 1, memory_order_seq_cst);
        *seen = atomic_load_explicit(other, memory_order_seq_cst);
    } else {
        atomic_store_explicit(mine, 1, memory_order_relaxed);
        *seen = atomic_load_explicit(other, memory_order_relaxed);
    }
}

static void *second(void *arg) {
    for (int i = 1; i <= ROUNDS; i++) {
        while (atomic_load(&turn) != i) {}
        step(&y, &x, &r2);
        atomic_store(&done, i);
    }
    return arg;
}

int main(void) {
    for (strong = 0; strong <= 1; strong++) {
        int both = 0;
        pthread_t t;
        atomic_store(&turn, 0);
        atomic_store(&done, 0);
        pthread_create(&t, 0, second, 0);
        for (int i = 1; i <= ROUNDS; i++) {
            atomic_store(&x, 0);
            atomic_store(&y, 0);
            atomic_store(&turn, i);
            step(&x, &y, &r1);
            while (atomic_load(&done) != i) {}
            both += r1 == 0 && r2 == 0;
        }
        pthread_join(t, 0);
        printf("%s: both read 0 in %d rounds out of %d\n", strong ? "seq_cst" : "relaxed", both, ROUNDS);
    }
}
