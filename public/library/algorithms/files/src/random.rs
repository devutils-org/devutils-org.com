//! Randomness: a fair sample of a stream, and a set that may answer yes by mistake.

use crate::index::mix;
use crate::Rng;

/// k items drawn from a stream whose length is unknown, each with the same chance.
pub fn sample<T>(stream: impl Iterator<Item = T>, k: usize, rng: &mut Rng) -> Vec<T> {
    let mut kept = Vec::with_capacity(k);
    for (i, item) in stream.enumerate() {
        if i < k { kept.push(item) } else {
            let j = rng.below(i + 1);
            if j < k { kept[j] = item }
        }
    }
    kept
}

pub struct Bloom { bits: Vec<u64>, m: u64, k: u64 }

impl Bloom {
    pub fn new(m: u64, k: u64) -> Self { Bloom { bits: vec![0; m.div_ceil(64) as usize], m, k } }

    /// The k positions of a key, from two hashes.
    fn at(&self, key: u64) -> impl Iterator<Item = u64> {
        let (a, b, m) = (mix(key), mix(key ^ 0x9E37_79B9_7F4A_7C15) | 1, self.m);
        (0..self.k).map(move |i| a.wrapping_add(i.wrapping_mul(b)) % m)
    }
    pub fn insert(&mut self, key: u64) {
        for i in self.at(key) { self.bits[i as usize / 64] |= 1 << (i % 64) }
    }
    /// false: certainly absent. true: probably present.
    pub fn may_contain(&self, key: u64) -> bool {
        self.at(key).all(|i| self.bits[i as usize / 64] >> (i % 64) & 1 == 1)
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn sampling_is_fair() {
        let mut rng = Rng(42);
        let mut hits = [0u32; 10];
        for _ in 0..100_000 { for x in sample(0..10, 3, &mut rng) { hits[x] += 1 } }
        println!("3 of 10, drawn 100,000 times: {hits:?}");
        // expected 30,000 each, standard deviation about 145
        assert!(hits.iter().all(|h| h.abs_diff(30_000) < 145 * 5));
        assert_eq!(sample(0..2, 3, &mut rng), [0, 1]);
    }
    #[test]
    fn bloom_never_forgets_and_errs_as_predicted() {
        let mut b = Bloom::new(100_000, 7);
        for k in 0..10_000 { b.insert(k) }
        assert!((0..10_000).all(|k| b.may_contain(k)));
        let wrong = (10_000..1_010_000).filter(|k| b.may_contain(*k)).count();
        let predicted = (1.0 - (-7.0f64 * 10_000.0 / 100_000.0).exp()).powi(7);
        println!("false positives: {wrong} of 1,000,000, predicted {:.0}", predicted * 1e6);
        assert!((wrong as f64 / 1e6 - predicted).abs() < 0.0015);
    }
}
