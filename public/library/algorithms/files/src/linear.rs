//! One item after another: a ring buffer, a bitset.

/// A bounded queue in a fixed array. Capacity is a power of two.
pub struct Ring<T> {
    slots: Vec<Option<T>>,
    head: usize, // number of items ever taken
    tail: usize, // number of items ever put
}

impl<T> Ring<T> {
    pub fn new(capacity: usize) -> Self {
        assert!(capacity.is_power_of_two());
        Ring { slots: (0..capacity).map(|_| None).collect(), head: 0, tail: 0 }
    }
    pub fn len(&self) -> usize { self.tail.wrapping_sub(self.head) }
    pub fn is_empty(&self) -> bool { self.len() == 0 }

    /// Gives the item back when the queue is full.
    pub fn push(&mut self, item: T) -> Result<(), T> {
        if self.len() == self.slots.len() { return Err(item) }
        let i = self.tail & (self.slots.len() - 1);
        self.slots[i] = Some(item);
        self.tail = self.tail.wrapping_add(1);
        Ok(())
    }

    pub fn pop(&mut self) -> Option<T> {
        if self.is_empty() { return None }
        let i = self.head & (self.slots.len() - 1);
        self.head = self.head.wrapping_add(1);
        self.slots[i].take()
    }
}

/// 140 priorities, one bit each: which run queues hold a task?
#[derive(Default)]
pub struct Priorities([u64; 3]);

impl Priorities {
    pub fn set(&mut self, p: usize) { self.0[p / 64] |= 1 << (p % 64) }
    pub fn clear(&mut self, p: usize) { self.0[p / 64] &= !(1 << (p % 64)) }
    /// The lowest number set: the most urgent priority.
    pub fn first(&self) -> Option<usize> {
        (0..3).find(|&w| self.0[w] != 0).map(|w| w * 64 + self.0[w].trailing_zeros() as usize)
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::collections::{BTreeSet, VecDeque};
    #[test]
    fn ring_behaves_like_a_bounded_deque() {
        crate::check(300, |r| {
            let mut ring = Ring::new(1 << r.below(4));
            let cap = ring.slots.len();
            // start close to the overflow of the counters
            ring.head = usize::MAX - 3;
            ring.tail = ring.head;
            let mut model = VecDeque::new();
            for i in 0..200 {
                if r.below(2) == 0 {
                    assert_eq!(ring.push(i).is_ok(), model.len() < cap);
                    if model.len() < cap { model.push_back(i) }
                } else {
                    assert_eq!(ring.pop(), model.pop_front());
                }
                assert_eq!(ring.len(), model.len());
            }
        });
    }
    #[test]
    fn priorities_find_the_lowest() {
        crate::check(200, |r| {
            let (mut p, mut model) = (Priorities::default(), BTreeSet::new());
            for _ in 0..200 {
                let k = r.below(140);
                if r.below(2) == 0 { p.set(k); model.insert(k); } else { p.clear(k); model.remove(&k); }
                assert_eq!(p.first(), model.first().copied());
            }
        });
    }
}
