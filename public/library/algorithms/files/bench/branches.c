// Adding up the values of at least 128 among 32,768 bytes: with a branch, without, and
// by vectors (the compiler's, then ours); on shuffled then on sorted values. x86-64 with AVX2.
//   gcc -O2 -o branches branches.c && taskset -c 2 ./branches > branches.csv
#define _GNU_SOURCE
#include <immintrin.h>
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <time.h>
#define N 32768

static uint8_t v[N];
static double now_ns(void) { struct timespec t; clock_gettime(CLOCK_MONOTONIC_RAW, &t); return t.tv_sec * 1e9 + t.tv_nsec; }

__attribute__((noinline, optimize("no-tree-vectorize")))
static uint64_t branch(void) {
    uint64_t s = 0;
    for (int i = 0; i < N; i++)
        if (v[i] >= 128) { s += v[i]; __asm__ volatile("" : "+r"(s)); } // keeps the jump
    return s;
}

__attribute__((noinline, optimize("no-tree-vectorize")))
static uint64_t mask(void) {
    uint64_t s = 0;
    for (int i = 0; i < N; i++) s += v[i] & -(uint64_t)(v[i] >= 128);
    return s;
}

__attribute__((noinline, optimize("O3"), target("avx2")))
static uint64_t compiler(void) {
    uint64_t s = 0;
    for (int i = 0; i < N; i++) s += v[i] >= 128 ? v[i] : 0;
    return s;
}

__attribute__((noinline, target("avx2")))
static uint64_t vectors(void) {
    __m256i sum = _mm256_setzero_si256(), zero = sum;
    for (int i = 0; i < N; i += 32) {
        __m256i x = _mm256_loadu_si256((const __m256i *)&v[i]);
        __m256i big = _mm256_cmpgt_epi8(zero, x);         // 0xff where the top bit is set: x >= 128
        sum = _mm256_add_epi64(sum, _mm256_sad_epu8(_mm256_and_si256(x, big), zero)); // adds 8 by 8
    }
    uint64_t s[4];
    _mm256_storeu_si256((__m256i *)s, sum);
    return s[0] + s[1] + s[2] + s[3];
}

static int by_value(const void *a, const void *b) { return *(const uint8_t *)a - *(const uint8_t *)b; }

int main(void) {
    uint64_t (*f[])(void) = { branch, mask, compiler, vectors };
    const char *name[] = { "branch", "mask", "compiler", "vectors" };
    srandom(1);
    puts("round,order,version,ns_per_value");
    for (int round = 0; round < 15; round++)
        for (int sorted = 0; sorted < 2; sorted++) {
            for (int i = 0; i < N; i++) v[i] = random() >> 8;
            if (sorted) qsort(v, N, 1, by_value);
            uint64_t good = branch();
            for (int k = 0; k < 4; k++) {
                int which = (k + round) % 4; // no version always goes first
                volatile uint64_t s = f[which]();
                double t = now_ns();
                for (int p = 0; p < 300; p++) s = f[which]();
                t = now_ns() - t;
                if (s != good) return 1;
                printf("%d,%s,%s,%.4f\n", round, sorted ? "sorted" : "shuffled", name[which], t / (300.0 * N));
            }
        }
}
