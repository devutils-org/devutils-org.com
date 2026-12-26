// Two threads that count, each on its own core: on one shared counter, on two counters of the
// same cache line, on two counters far apart, and on one counter under a mutex.
//   gcc -O2 -pthread -o sharing sharing.c && ./sharing 1 2 > sharing.csv     (two cores to use)
#define _GNU_SOURCE
#include <pthread.h>
#include <sched.h>
#include <stdatomic.h>
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <time.h>
#define TURNS 4000000

static _Alignas(256) _Atomic uint64_t c[64];
static uint64_t plain;
static pthread_mutex_t lock = PTHREAD_MUTEX_INITIALIZER;
static pthread_barrier_t start;
struct arg { int cpu, slot; double ns; }; // slot -1: the mutex

static double now_ns(void) { struct timespec t; clock_gettime(CLOCK_MONOTONIC_RAW, &t); return t.tv_sec * 1e9 + t.tv_nsec; }
static void *count(void *p) {
    struct arg *a = p;
    cpu_set_t s; CPU_ZERO(&s); CPU_SET(a->cpu, &s);
    pthread_setaffinity_np(pthread_self(), sizeof s, &s);
    pthread_barrier_wait(&start);
    double t = now_ns();
    for (int i = 0; i < TURNS; i++)
        if (a->slot < 0) { pthread_mutex_lock(&lock); plain++; pthread_mutex_unlock(&lock); }
        else atomic_fetch_add_explicit(&c[a->slot], 1, memory_order_relaxed);
    a->ns = (now_ns() - t) / TURNS;
    return NULL;
}

int main(int argc, char **argv) {
    if (argc < 3) return 2;
    const char *name[] = { "two-lines", "same-line", "same-counter", "mutex" };
    int second[] = { 16, 1, 0, -1 };
    puts("round,case,ns_per_increment");
    for (int round = 0; round < 15; round++)
        for (int k = 0; k < 4; k++) {
            int which = (k + round) % 4;
            struct arg a = { atoi(argv[1]), which == 3 ? -1 : 0, 0 }, b = { atoi(argv[2]), second[which], 0 };
            pthread_t x, y;
            pthread_barrier_init(&start, NULL, 2);
            pthread_create(&x, NULL, count, &a); pthread_create(&y, NULL, count, &b);
            pthread_join(x, NULL); pthread_join(y, NULL);
            printf("%d,%s,%.3f\n", round, name[which], (a.ns + b.ns) / 2);
        }
    if (plain != 2ull * TURNS * 15) return 1; // the mutex lost nothing
}
