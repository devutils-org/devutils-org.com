//! The production side: a bounded queue on a mutex and two condition variables.
//! It follows ../tla/TwoCondvars.tla; nothing here proves that it does.
//!     rustc --test -O queue.rs && ./queue
use std::collections::VecDeque;
use std::sync::{Condvar, Mutex};

pub struct Queue<T> {
    items: Mutex<VecDeque<T>>,
    cap: usize,
    not_full: Condvar,
    not_empty: Condvar,
}

impl<T> Queue<T> {
    pub fn new(cap: usize) -> Self {
        assert!(cap >= 1);
        Queue { items: Mutex::new(VecDeque::new()), cap, not_full: Condvar::new(), not_empty: Condvar::new() }
    }

    pub fn put(&self, x: T) {
        let mut q = self.items.lock().unwrap();
        while q.len() == self.cap { q = self.not_full.wait(q).unwrap(); }
        q.push_back(x);
        debug_assert!(q.len() <= self.cap); // the invariant, checked while testing
        self.not_empty.notify_one();
    }

    pub fn get(&self) -> T {
        let mut q = self.items.lock().unwrap();
        while q.is_empty() { q = self.not_empty.wait(q).unwrap(); }
        let x = q.pop_front().unwrap();
        self.not_full.notify_one();
        x
    }
}

/// The first version: it looks under the lock, lets go of it, then pushes.
pub struct Racy { items: Mutex<VecDeque<u32>>, cap: usize }

impl Racy {
    pub fn new(cap: usize) -> Self { Racy { items: Mutex::new(VecDeque::new()), cap } }
    pub fn try_put(&self, x: u32) -> bool {
        if self.items.lock().unwrap().len() >= self.cap { return false; }
        self.items.lock().unwrap().push_back(x); // another thread may have pushed since
        true
    }
    pub fn len(&self) -> usize { self.items.lock().unwrap().len() }
    pub fn pop(&self) -> Option<u32> { self.items.lock().unwrap().pop_front() }
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::sync::{atomic::{AtomicUsize, Ordering::SeqCst}, Barrier};

    // the tests one writes first: they all pass, on the version that is wrong
    #[test] fn racy_refuses_when_full() { let q = Racy::new(1); assert!(q.try_put(1)); assert!(!q.try_put(2)); }
    #[test] fn racy_keeps_order() { let q = Racy::new(2); q.try_put(1); q.try_put(2); assert_eq!((q.pop(), q.pop()), (Some(1), Some(2))); }
    #[test] fn racy_has_room_again() { let q = Racy::new(1); q.try_put(1); q.pop(); assert!(q.try_put(2)); }

    // two threads started together, many times over: how often does the queue overflow?
    fn stress(meet: impl Fn() + Sync) -> usize {
        let (q, mut over) = (Racy::new(1), 0);
        std::thread::scope(|s| {
            s.spawn(|| for _ in 0..ROUNDS { meet(); q.try_put(1); meet(); });
            for _ in 0..ROUNDS {
                meet(); q.try_put(2); meet();
                if q.len() > 1 { over += 1 }
                while q.pop().is_some() {}
            }
        });
        over
    }
    const ROUNDS: usize = 200_000;

    #[test] fn racy_started_by_a_barrier() {
        let gate = Barrier::new(2);
        println!("sleeping start: {} overflows in {ROUNDS} rounds", stress(|| { gate.wait(); }));
    }
    #[test] fn racy_started_by_spinning() {
        let here = AtomicUsize::new(0);
        println!("spinning start: {} overflows in {ROUNDS} rounds", stress(|| {
            let round = here.fetch_add(1, SeqCst) / 2; // both spin until the second arrives
            while here.load(SeqCst) / 2 == round { std::hint::spin_loop() }
        }));
    }

    #[test] fn nothing_lost_nothing_twice() {
        let (q, n) = (Queue::new(1), 50_000u32);
        let mut seen = vec![];
        std::thread::scope(|s| {
            for p in 0..2 { let q = &q; s.spawn(move || for i in 0..n { q.put(p * n + i) }); }
            for _ in 0..2 * n { seen.push(q.get()) }
        });
        for p in 0..2 { assert!(seen.iter().filter(|&&x| x / n == p).is_sorted()); }
        seen.sort();
        assert!(seen.iter().copied().eq(0..2 * n));
    }
}
