//! Searching and sorting.

/// The first position whose value is at least x; a.len() if there is none. `a` is sorted.
pub fn lower_bound(a: &[u32], x: u32) -> usize {
    let (mut lo, mut hi) = (0, a.len());
    while lo < hi {
        // invariant: everything before lo is < x, everything from hi on is >= x
        let mid = lo + (hi - lo) / 2;
        if a[mid] < x { lo = mid + 1 } else { hi = mid }
    }
    lo
}

pub fn insertion_sort<T, K: Ord>(a: &mut [T], key: impl Fn(&T) -> K) {
    for i in 1..a.len() {
        let mut j = i;
        while j > 0 && key(&a[j]) < key(&a[j - 1]) {
            a.swap(j, j - 1);
            j -= 1;
        }
    }
}

pub fn merge_sort<T: Clone, K: Ord>(a: &[T], key: &impl Fn(&T) -> K) -> Vec<T> {
    if a.len() < 2 { return a.to_vec() }
    let (left, right) = a.split_at(a.len() / 2);
    let (l, r) = (merge_sort(left, key), merge_sort(right, key));
    let (mut i, mut j, mut out) = (0, 0, Vec::with_capacity(a.len()));
    while i < l.len() && j < r.len() {
        // on a tie the left one goes first: this is what makes the sort stable
        if key(&r[j]) < key(&l[i]) { out.push(r[j].clone()); j += 1 } else { out.push(l[i].clone()); i += 1 }
    }
    out.extend_from_slice(&l[i..]);
    out.extend_from_slice(&r[j..]);
    out
}

pub fn quicksort(a: &mut [u32], rng: &mut crate::Rng) {
    if a.len() < 2 { return }
    a.swap(0, rng.below(a.len()));
    let (pivot, mut i) = (a[0], 0);
    for j in 1..a.len() {
        // invariant: a[1..=i] < pivot <= a[i+1..j]
        if a[j] < pivot { i += 1; a.swap(i, j) }
    }
    a.swap(0, i);
    let (left, right) = a.split_at_mut(i);
    quicksort(left, rng);
    quicksort(&mut right[1..], rng);
}

/// Heapsort: a max-heap built in place, then emptied from the end.
pub fn heapsort(a: &mut [u32]) {
    fn sift(a: &mut [u32], mut i: usize) {
        while 2 * i + 1 < a.len() {
            let mut c = 2 * i + 1;
            if c + 1 < a.len() && a[c + 1] > a[c] { c += 1 }
            if a[i] >= a[c] { return }
            a.swap(i, c);
            i = c;
        }
    }
    for i in (0..a.len() / 2).rev() { sift(a, i) }
    for end in (1..a.len()).rev() {
        a.swap(0, end);
        sift(&mut a[..end], 0);
    }
}

/// Four passes of counting sort, one per byte, from the lowest.
pub fn radix_sort(a: &mut Vec<u32>) {
    let mut out = vec![0; a.len()];
    for shift in [0, 8, 16, 24] {
        let mut start = [0usize; 257];
        for x in a.iter() { start[(x >> shift & 255) as usize + 1] += 1 }
        for d in 0..256 { start[d + 1] += start[d] }
        for x in a.iter() {
            let d = (x >> shift & 255) as usize;
            out[start[d]] = *x;
            start[d] += 1;
        }
        std::mem::swap(a, &mut out);
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn lower_bound_matches_a_scan() {
        crate::check(1000, |r| {
            let mut a = r.vec(30, 20);
            a.sort();
            for x in 0..22 { assert_eq!(lower_bound(&a, x), a.iter().take_while(|v| **v < x).count()) }
        });
    }
    #[test]
    fn every_sort_agrees_with_the_library() {
        crate::check(500, |r| {
            let max = [3, 100, 1 << 32][r.below(3)];
            let v = r.vec(200, max);
            let mut good = v.clone();
            good.sort();
            assert_eq!(merge_sort(&v, &|x| *x), good);
            let mut a = v.clone(); insertion_sort(&mut a, |x| *x); assert_eq!(a, good);
            let mut a = v.clone(); quicksort(&mut a, r); assert_eq!(a, good);
            let mut a = v.clone(); heapsort(&mut a); assert_eq!(a, good);
            let mut a = v.clone(); radix_sort(&mut a); assert_eq!(a, good);
        });
    }
    #[test]
    fn merge_and_insertion_are_stable() {
        crate::check(300, |r| {
            let v: Vec<(u32, usize)> = r.vec(80, 5).into_iter().enumerate().map(|(i, k)| (k, i)).collect();
            let mut good = v.clone();
            good.sort(); // equal keys keep their first order
            assert_eq!(merge_sort(&v, &|x| x.0), good);
            let mut a = v; insertion_sort(&mut a, |x| x.0); assert_eq!(a, good);
        });
    }
}
