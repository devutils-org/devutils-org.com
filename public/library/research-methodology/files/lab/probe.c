// A wake-up latency probe beside a CPU-bound load, for the research methodology lab.
//   ./probe <policy> <hogs> <seconds> [slack]
//   policy: other | batch | nice19   (applied to the CPU-bound threads only)
//   slack: how late, in ns, the kernel may group a timer with others (1 here, 50000 by default in Linux)
// Four probe threads sleep until an exact date, every 2 ms, and note how late they wake.
// The CPU-bound threads count the rounds of a fixed computation: this is the throughput.
// Prints one JSON line: every lateness in nanoseconds, and the rounds done per second.
#define _GNU_SOURCE
#include <pthread.h>
#include <sched.h>
#include <stdatomic.h>
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <sys/prctl.h>
#include <sys/resource.h>
#include <sys/syscall.h>
#include <time.h>
#include <unistd.h>

enum { PROBES = 4, PERIOD_NS = 2000000, MAX_SAMPLES = 20000 };

static atomic_int stop;
static const char *policy;
static int64_t late[PROBES][MAX_SAMPLES];
static int64_t begin;
static int samples;
static long slack_ns = 1;

static int64_t now_ns(void) {
    struct timespec t;
    clock_gettime(CLOCK_MONOTONIC, &t);
    return t.tv_sec * 1000000000LL + t.tv_nsec;
}

static void *hog(void *out) {
    pid_t tid = (pid_t)syscall(SYS_gettid);
    if (!strcmp(policy, "batch")) {
        struct sched_param p = { 0 };
        if (sched_setscheduler(tid, SCHED_BATCH, &p)) { perror("SCHED_BATCH"); exit(1); }
    } else if (!strcmp(policy, "nice19")) {
        if (setpriority(PRIO_PROCESS, tid, 19)) { perror("nice"); exit(1); }
    }
    uint64_t x = (uint64_t)tid | 1, rounds = 0;
    while (!atomic_load_explicit(&stop, memory_order_relaxed)) {
        for (int i = 0; i < 100000; i++) { x ^= x << 13; x ^= x >> 7; x ^= x << 17; }
        rounds++;
    }
    volatile uint64_t keep = x; (void)keep;
    *(uint64_t *)out = rounds;
    return NULL;
}

static void *probe(void *arg) {
    int me = (int)(intptr_t)arg;
    if (prctl(PR_SET_TIMERSLACK, slack_ns)) { perror("timer slack"); exit(1); }
    // the dates are fixed in advance: when a wake-up comes so late that the next dates have
    // passed too, each of them is counted with its own lateness (coordinated omission)
    for (int k = 0; k < samples; k++) {
        int64_t due = begin + me * (PERIOD_NS / PROBES) + (int64_t)k * PERIOD_NS;
        struct timespec t = { due / 1000000000, due % 1000000000 };
        clock_nanosleep(CLOCK_MONOTONIC, TIMER_ABSTIME, &t, NULL);
        late[me][k] = now_ns() - due;
    }
    return NULL;
}

int main(int argc, char **argv) {
    if (argc != 4 && argc != 5) { fprintf(stderr, "usage: probe other|batch|nice19 hogs seconds [slack]\n"); return 2; }
    policy = argv[1];
    int hogs = atoi(argv[2]);
    double seconds = atof(argv[3]);
    if (argc == 5) slack_ns = atol(argv[4]);
    if (strcmp(policy, "other") && strcmp(policy, "batch") && strcmp(policy, "nice19")) return 2;
    if (hogs < 0 || hogs > 1024 || seconds <= 0 || seconds > 30 || slack_ns < 1) return 2;
    samples = (int)(seconds * 1e9 / PERIOD_NS);
    pthread_t h[1024], p[PROBES];
    static uint64_t rounds[1024];
    int64_t start = now_ns();
    begin = start + 300000000; // 0.3 s for every thread to start and the clock speeds to settle
    for (intptr_t i = 0; i < PROBES; i++) pthread_create(&p[i], NULL, probe, (void *)i);
    for (int i = 0; i < hogs; i++) pthread_create(&h[i], NULL, hog, &rounds[i]);
    for (int i = 0; i < PROBES; i++) pthread_join(p[i], NULL);
    atomic_store(&stop, 1);
    uint64_t total = 0;
    for (int i = 0; i < hogs; i++) { pthread_join(h[i], NULL); total += rounds[i]; }
    double elapsed = (now_ns() - start) / 1e9;
    printf("{\"policy\":\"%s\",\"hogs\":%d,\"slack_ns\":%ld,\"seconds\":%.3f,\"rounds_per_s\":%.1f,\"late_ns\":[", policy, hogs, slack_ns, elapsed, total / elapsed);
    for (int i = 0; i < PROBES; i++)
        for (int k = 0; k < samples; k++) printf("%s%lld", i || k ? "," : "", (long long)late[i][k]);
    puts("]}");
    return 0;
}
