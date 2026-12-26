//! The programs of https://devutils-org.com/library/algorithms/, written to be read.
//! No dependency: the random generator of the property tests is below.

pub mod analysis;
pub mod concurrent;
pub mod graphs;
pub mod index;
pub mod kernel;
pub mod linear;
pub mod methods;
pub mod random;
pub mod sched;
pub mod sorting;
pub mod text;

/// xorshift64*: small, reproducible, good enough for tests, never for secrets.
pub struct Rng(pub u64);
impl Rng {
    pub fn next(&mut self) -> u64 {
        self.0 ^= self.0 >> 12;
        self.0 ^= self.0 << 25;
        self.0 ^= self.0 >> 27;
        self.0.wrapping_mul(0x2545_F491_4F6C_DD1D)
    }
    /// A number in 0..n. The bias of the modulo is below n / 2^64.
    pub fn below(&mut self, n: usize) -> usize {
        (self.next() % n as u64) as usize
    }
    pub fn vec(&mut self, max_len: usize, max: usize) -> Vec<u32> {
        let n = self.below(max_len + 1);
        (0..n).map(|_| self.below(max) as u32).collect()
    }
}

/// Runs a property on many random cases, always the same ones; the seed names the failing case.
pub fn check(cases: u64, property: impl Fn(&mut Rng)) {
    for seed in 1..=cases {
        let run = std::panic::AssertUnwindSafe(|| property(&mut Rng(seed * 0x9E37_79B9)));
        if std::panic::catch_unwind(run).is_err() {
            panic!("property failed for seed {seed}");
        }
    }
}
