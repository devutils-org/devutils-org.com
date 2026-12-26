//! Finding by key: hash table, balanced tree, heap, trie.

use std::cmp::Ordering;

// ----- hash table, open addressing with linear probing, no removal -----

pub struct Table { slots: Vec<Option<(u64, u32)>>, len: usize }

/// Mixes the bits so that close keys land far apart (the finalizer of MurmurHash3).
pub fn mix(mut k: u64) -> u64 {
    k = (k ^ (k >> 33)).wrapping_mul(0xff51_afd7_ed55_8ccd);
    k = (k ^ (k >> 33)).wrapping_mul(0xc4ce_b9fe_1a85_ec53);
    k ^ (k >> 33)
}

impl Default for Table { fn default() -> Self { Table { slots: vec![None; 8], len: 0 } } }
impl Table {
    /// The slot that holds the key, or the free slot where it would go.
    fn find(&self, key: u64) -> usize {
        let mask = self.slots.len() - 1;
        let mut i = mix(key) as usize & mask;
        while let Some((k, _)) = self.slots[i] {
            if k == key { break }
            i = (i + 1) & mask;
        }
        i
    }
    pub fn get(&self, key: u64) -> Option<u32> { self.slots[self.find(key)].map(|(_, v)| v) }

    pub fn insert(&mut self, key: u64, value: u32) {
        if (self.len + 1) * 4 > self.slots.len() * 3 { self.grow() }
        let i = self.find(key);
        self.len += self.slots[i].is_none() as usize;
        self.slots[i] = Some((key, value));
    }

    fn grow(&mut self) {
        let old = std::mem::take(&mut self.slots);
        self.slots = vec![None; old.len() * 2];
        for (k, v) in old.into_iter().flatten() {
            let i = self.find(k);
            self.slots[i] = Some((k, v));
        }
    }
}

// ----- AVL tree: the heights of two brothers differ by at most one -----

pub type Tree = Option<Box<Node>>;
pub struct Node { pub key: u32, height: u32, left: Tree, right: Tree }

pub fn height(t: &Tree) -> u32 { t.as_ref().map_or(0, |n| n.height) }
fn update(n: &mut Node) { n.height = 1 + height(&n.left).max(height(&n.right)) }

fn rotate_right(mut y: Box<Node>) -> Box<Node> {
    let mut x = y.left.take().unwrap();
    y.left = x.right.take();
    update(&mut y);
    x.right = Some(y);
    update(&mut x);
    x
}
fn rotate_left(mut x: Box<Node>) -> Box<Node> {
    let mut y = x.right.take().unwrap();
    x.right = y.left.take();
    update(&mut x);
    y.left = Some(x);
    update(&mut y);
    y
}

pub fn insert(t: Tree, key: u32) -> Tree {
    let Some(mut n) = t else { return Some(Box::new(Node { key, height: 1, left: None, right: None })) };
    match key.cmp(&n.key) {
        Ordering::Less => n.left = insert(n.left.take(), key),
        Ordering::Greater => n.right = insert(n.right.take(), key),
        Ordering::Equal => return Some(n),
    }
    update(&mut n);
    let (l, r) = (height(&n.left), height(&n.right));
    if l > r + 1 {
        let c = n.left.take().unwrap();
        n.left = Some(if height(&c.right) > height(&c.left) { rotate_left(c) } else { c });
        n = rotate_right(n);
    } else if r > l + 1 {
        let c = n.right.take().unwrap();
        n.right = Some(if height(&c.left) > height(&c.right) { rotate_right(c) } else { c });
        n = rotate_left(n);
    }
    Some(n)
}

// ----- binary heap: every parent is at most its children -----

#[derive(Default)]
pub struct Heap(pub Vec<u32>);

impl Heap {
    pub fn push(&mut self, x: u32) {
        self.0.push(x);
        let mut i = self.0.len() - 1;
        while i > 0 && self.0[i] < self.0[(i - 1) / 2] {
            self.0.swap(i, (i - 1) / 2);
            i = (i - 1) / 2;
        }
    }

    pub fn pop(&mut self) -> Option<u32> {
        if self.0.is_empty() { return None }
        let least = self.0.swap_remove(0);
        let mut i = 0;
        loop {
            let (l, r) = (2 * i + 1, 2 * i + 2);
            let mut m = i;
            if l < self.0.len() && self.0[l] < self.0[m] { m = l }
            if r < self.0.len() && self.0[r] < self.0[m] { m = r }
            if m == i { return Some(least) }
            self.0.swap(i, m);
            i = m;
        }
    }
}

// ----- trie on bits: the longest prefix that matches, as in a routing table -----

#[derive(Default)]
pub struct Routes { value: Option<u32>, next: [Option<Box<Routes>>; 2] }

impl Routes {
    /// `len` is the number of leading bits of `prefix` that count.
    pub fn add(&mut self, prefix: u32, len: u32, value: u32) {
        let mut n = self;
        for i in 0..len {
            let bit = (prefix >> (31 - i) & 1) as usize;
            n = n.next[bit].get_or_insert_with(Default::default);
        }
        n.value = Some(value);
    }

    pub fn lookup(&self, addr: u32) -> Option<u32> {
        let (mut n, mut best) = (self, self.value);
        for i in 0..32 {
            match &n.next[(addr >> (31 - i) & 1) as usize] {
                Some(c) => n = c,
                None => break,
            }
            best = n.value.or(best);
        }
        best
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::collections::{BTreeSet, HashMap};
    #[test]
    fn table_behaves_like_hashmap() {
        crate::check(200, |r| {
            let (mut t, mut model) = (Table::default(), HashMap::new());
            for _ in 0..300 {
                let (k, v) = (r.below(150) as u64, r.below(1000) as u32);
                t.insert(k, v);
                model.insert(k, v);
                let q = r.below(200) as u64;
                assert_eq!(t.get(q), model.get(&q).copied());
            }
            assert_eq!(t.len, model.len());
        });
    }
    fn walk(t: &Tree, out: &mut Vec<u32>) -> u32 {
        let Some(n) = t else { return 0 };
        let l = walk(&n.left, out);
        out.push(n.key);
        let r = walk(&n.right, out);
        assert!(l.abs_diff(r) <= 1, "unbalanced at {}", n.key);
        assert_eq!(n.height, 1 + l.max(r));
        n.height
    }
    #[test]
    fn avl_stays_sorted_and_balanced() {
        crate::check(200, |r| {
            let v = r.vec(300, 1000);
            let t = v.iter().fold(None, |t, &k| insert(t, k));
            let mut out = vec![];
            walk(&t, &mut out);
            assert_eq!(out, v.iter().copied().collect::<BTreeSet<_>>().into_iter().collect::<Vec<_>>());
        });
        // sorted input, the worst case of a plain search tree
        let t = (0..1023).fold(None, insert);
        assert_eq!(height(&t), 10);
    }
    #[test]
    fn heap_gives_everything_back_in_order() {
        assert_eq!(Heap::default().pop(), None);
        crate::check(500, |r| {
            let mut v = r.vec(60, 40);
            let mut h = Heap::default();
            for &x in &v {
                h.push(x);
                assert!((1..h.0.len()).all(|i| h.0[(i - 1) / 2] <= h.0[i]));
            }
            v.sort();
            assert_eq!(std::iter::from_fn(|| h.pop()).collect::<Vec<_>>(), v);
        });
    }
    #[test]
    fn routes_match_a_plain_scan() {
        let mut r = Routes::default();
        r.add(10 << 24, 8, 1);
        r.add(10 << 24 | 1 << 16, 16, 2);
        assert_eq!(r.lookup(10 << 24 | 1 << 16 | 7), Some(2));
        assert_eq!(r.lookup(10 << 24 | 2 << 16), Some(1));
        assert_eq!(r.lookup(11 << 24), None);
        crate::check(200, |g| {
            let (mut r, mut list) = (Routes::default(), HashMap::new());
            for v in 0..30 {
                let len = g.below(9) as u32;
                let p = if len == 0 { 0 } else { (g.next() as u32) >> (32 - len) << (32 - len) };
                r.add(p, len, v);
                list.insert((p, len), v);
            }
            let a = g.next() as u32;
            let best = list.iter().filter(|((p, l), _)| *l == 0 || a >> (32 - l) == p >> (32 - l)).max_by_key(|((_, l), _)| *l);
            assert_eq!(r.lookup(a), best.map(|(_, v)| *v));
        });
    }
}
