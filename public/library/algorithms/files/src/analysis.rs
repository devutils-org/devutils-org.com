//! Counting the work: a loop and its invariant, and a vector that doubles.

/// Position of the smallest value, or None.
pub fn argmin(a: &[u32]) -> Option<usize> {
    if a.is_empty() { return None }
    let mut best = 0;
    for i in 1..a.len() {
        // invariant: a[best] <= every value of a[0..i]
        if a[i] < a[best] { best = i }
    }
    Some(best)
}

/// How many elements are copied while pushing n of them, one by one.
/// `grow` gives the next capacity from the current one.
pub fn copies(n: usize, grow: impl Fn(usize) -> usize) -> usize {
    let (mut cap, mut copied) = (1, 0);
    for len in 0..n {
        if len == cap {
            copied += len;
            cap = grow(cap);
        }
    }
    copied
}

/// The comparisons of merge sort in the worst case: T(n) = T(n/2) + T(n/2) + n - 1.
pub fn merge_cost(n: u64) -> u64 {
    if n < 2 { 0 } else { merge_cost(n / 2) + merge_cost(n - n / 2) + n - 1 }
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn argmin_is_a_minimum() {
        assert_eq!(argmin(&[]), None);
        crate::check(500, |r| {
            let a = r.vec(20, 50);
            if let Some(i) = argmin(&a) { assert!(a.iter().all(|v| a[i] <= *v)) }
        });
    }
    #[test]
    fn doubling_copies_less_than_twice() {
        for n in 1..5000 { assert!(copies(n, |c| c * 2) < 2 * n) }
        assert_eq!(copies(1000, |c| c * 2), 1023);
        assert_eq!(copies(1000, |c| c + 10), 49_600);
    }
    #[test]
    fn merge_sort_costs_n_log_n() {
        assert_eq!(merge_cost(8), 17);
        assert_eq!(merge_cost(1 << 20), (20 << 20) - (1 << 20) + 1);
    }
}
