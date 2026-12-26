//! Several threads: a queue for one producer and one consumer, the ABA problem, work stealing.

use std::cell::UnsafeCell;
use std::collections::VecDeque;
use std::mem::MaybeUninit;
use std::sync::atomic::{AtomicU64, AtomicUsize, Ordering::*};
use std::sync::{Arc, Mutex};

/// 64 bytes apart, so that the two counters never share a cache line.
#[repr(align(64))]
struct Alone(AtomicUsize);

struct Shared<T> { slots: Box<[UnsafeCell<MaybeUninit<T>>]>, head: Alone, tail: Alone }
// A slot belongs to the producer while it is free, to the consumer while it is full.
unsafe impl<T: Send> Sync for Shared<T> {}

pub struct Producer<T>(Arc<Shared<T>>);
pub struct Consumer<T>(Arc<Shared<T>>);

/// One end each: neither can be cloned, so there is one producer and one consumer.
pub fn spsc<T>(capacity: usize) -> (Producer<T>, Consumer<T>) {
    assert!(capacity.is_power_of_two());
    let slots = (0..capacity).map(|_| UnsafeCell::new(MaybeUninit::uninit())).collect();
    let s = Arc::new(Shared { slots, head: Alone(AtomicUsize::new(0)), tail: Alone(AtomicUsize::new(0)) });
    (Producer(s.clone()), Consumer(s))
}

impl<T> Producer<T> {
    pub fn push(&mut self, item: T) -> Result<(), T> {
        let q = &*self.0;
        let tail = q.tail.0.load(Relaxed); // only this thread writes it
        if tail.wrapping_sub(q.head.0.load(Acquire)) == q.slots.len() { return Err(item) }
        unsafe { (*q.slots[tail & (q.slots.len() - 1)].get()).write(item) };
        q.tail.0.store(tail.wrapping_add(1), Release); // publishes the item
        Ok(())
    }
}

impl<T> Consumer<T> {
    pub fn pop(&mut self) -> Option<T> {
        let q = &*self.0;
        let head = q.head.0.load(Relaxed);
        if q.tail.0.load(Acquire) == head { return None } // sees the items published
        let item = unsafe { (*q.slots[head & (q.slots.len() - 1)].get()).assume_init_read() };
        q.head.0.store(head.wrapping_add(1), Release); // hands the slot back
        Some(item)
    }
}

impl<T> Drop for Shared<T> {
    fn drop(&mut self) {
        let (mut h, t) = (*self.head.0.get_mut(), *self.tail.0.get_mut());
        while h != t {
            let i = h & (self.slots.len() - 1);
            unsafe { self.slots[i].get_mut().assume_init_drop() };
            h = h.wrapping_add(1);
        }
    }
}

/// A stack of slot numbers. The top word holds a slot (low 32 bits, 0 = empty) and a
/// version (high 32 bits) that grows at each change when `tagged`.
pub struct Stack { top: AtomicU64, next: Vec<AtomicU64>, tagged: bool }

impl Stack {
    pub fn new(slots: usize, tagged: bool) -> Self {
        Stack { top: AtomicU64::new(0), next: (0..=slots).map(|_| AtomicU64::new(0)).collect(), tagged }
    }
    fn word(&self, old: u64, slot: u64) -> u64 {
        if self.tagged { ((old >> 32).wrapping_add(1) & 0xffff_ffff) << 32 | slot } else { slot }
    }
    pub fn push(&self, slot: u64) {
        let mut old = self.top.load(Acquire);
        loop {
            self.next[slot as usize].store(old & 0xffff_ffff, Relaxed);
            match self.top.compare_exchange_weak(old, self.word(old, slot), AcqRel, Acquire) { Ok(_) => return, Err(now) => old = now }
        }
    }
    /// First half of a pop: what the thread read before being interrupted.
    pub fn begin_pop(&self) -> Option<(u64, u64)> {
        let old = self.top.load(Acquire);
        let slot = old & 0xffff_ffff;
        (slot != 0).then(|| (old, self.next[slot as usize].load(Relaxed)))
    }
    /// Second half: succeeds if the top has not changed since.
    pub fn end_pop(&self, (old, next): (u64, u64)) -> Option<u64> {
        self.top.compare_exchange(old, self.word(old, next), AcqRel, Acquire).ok().map(|w| w & 0xffff_ffff)
    }
    pub fn pop(&self) -> Option<u64> {
        loop { let seen = self.begin_pop()?; if let Some(s) = self.end_pop(seen) { return Some(s) } }
    }
}

/// Runs tasks that may create others; each worker empties its own deque, then steals.
/// Returns how many tasks each worker ran, and how many were stolen.
pub fn run_stealing(workers: usize, first: u64, run: impl Fn(u64) -> Vec<u64> + Sync) -> (Vec<usize>, usize) {
    let deques: Vec<Mutex<VecDeque<u64>>> = (0..workers).map(|_| Mutex::default()).collect();
    let (left, stolen) = (AtomicUsize::new(1), AtomicUsize::new(0));
    deques[0].lock().unwrap().push_back(first);
    let ran = std::thread::scope(|s| {
        let handles: Vec<_> = (0..workers).map(|me| {
            let (deques, left, stolen, run) = (&deques, &left, &stolen, &run);
            s.spawn(move || {
                let mut ran = 0;
                while left.load(Acquire) > 0 {
                    // its own newest task, or the oldest one of a neighbour
                    let own = deques[me].lock().unwrap().pop_back();
                    let task = own.or_else(|| (1..workers).find_map(|i| {
                        let t = deques[(me + i) % workers].lock().unwrap().pop_front();
                        if t.is_some() { stolen.fetch_add(1, Relaxed); }
                        t
                    }));
                    let Some(task) = task else { std::thread::yield_now(); continue };
                    let children = run(task);
                    left.fetch_add(children.len(), AcqRel); // before they can be taken
                    deques[me].lock().unwrap().extend(children);
                    left.fetch_sub(1, AcqRel);
                    ran += 1;
                }
                ran
            })
        }).collect();
        handles.into_iter().map(|h| h.join().unwrap()).collect()
    });
    (ran, stolen.into_inner())
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn spsc_loses_nothing_and_keeps_the_order() {
        let (mut p, mut c) = spsc(8);
        let n = 200_000;
        std::thread::scope(|s| {
            s.spawn(move || for i in 0..n { while p.push(Box::new(i)).is_err() { std::hint::spin_loop() } });
            for i in 0..n { let v = loop { if let Some(v) = c.pop() { break v } std::hint::spin_loop() }; assert_eq!(*v, i) }
            assert!(c.pop().is_none());
        });
    }
    #[test]
    fn spsc_drops_what_is_left() {
        let item = Arc::new(());
        let (mut p, mut c) = spsc(4);
        for _ in 0..4 { p.push(item.clone()).unwrap() }
        assert!(p.push(item.clone()).is_err());
        drop(c.pop());
        assert_eq!(Arc::strong_count(&item), 4);
        drop((p, c));
        assert_eq!(Arc::strong_count(&item), 1);
    }
    /// The interleaving, step by step: thread 1 stops in the middle of a pop.
    fn aba(tagged: bool) -> (Option<u64>, Vec<u64>) {
        let s = Stack::new(3, tagged);
        for x in [3, 2, 1] { s.push(x) } // top is 1, then 2, then 3
        let seen = s.begin_pop().unwrap(); // thread 1 reads top = 1, next = 2, and is interrupted
        assert_eq!((s.pop(), s.pop()), (Some(1), Some(2))); // thread 2 takes 1 and 2, keeps 2
        s.push(1); // and gives 1 back: the top is 1 again
        let got = s.end_pop(seen); // thread 1 resumes
        (got, std::iter::from_fn(|| s.pop()).collect())
    }
    #[test]
    fn aba_corrupts_a_plain_stack_and_not_a_tagged_one() {
        // plain: 2 is back in the stack while thread 2 still uses it, and 3 is reached through it
        assert_eq!(aba(false), (Some(1), vec![2, 3]));
        // tagged: thread 1 fails and will try again; 1 and 3 are there, 2 is not
        assert_eq!(aba(true), (None, vec![1, 3]));
    }
    #[test]
    fn stealing_runs_every_task_once() {
        // task n makes n/2 and n-1-n/2: n tasks in all, for n >= 1
        let (ran, stolen) = run_stealing(4, 100_000, |n| [n / 2, (n - 1) - n / 2].into_iter().filter(|x| *x > 0).collect());
        println!("ran per worker {ran:?}, stolen {stolen}");
        assert_eq!(ran.iter().sum::<usize>(), 100_000);
    }
}
