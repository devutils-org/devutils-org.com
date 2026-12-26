//! What a kernel keeps in order: free memory, pages, timers.

use std::collections::{BTreeSet, VecDeque};

/// Buddy allocator over 2^top units. free[o] holds the starts of the free blocks of 2^o units.
pub struct Buddy { pub free: Vec<BTreeSet<usize>> }

impl Buddy {
    pub fn new(top: usize) -> Self {
        let mut free = vec![BTreeSet::new(); top + 1];
        free[top].insert(0);
        Buddy { free }
    }

    /// A block of 2^order units: the smallest one that is large enough, cut in halves.
    pub fn alloc(&mut self, order: usize) -> Option<usize> {
        let mut o = (order..self.free.len()).find(|&o| !self.free[o].is_empty())?;
        let start = self.free[o].pop_first()?;
        while o > order {
            o -= 1;
            self.free[o].insert(start + (1 << o));
        }
        Some(start)
    }

    /// Gives a block back, and joins it to its buddy as long as that one is free too.
    pub fn release(&mut self, mut start: usize, mut order: usize) {
        while order + 1 < self.free.len() && self.free[order].remove(&(start ^ (1 << order))) {
            start &= !(1 << order);
            order += 1;
        }
        self.free[order].insert(start);
    }
}

/// Page faults of three policies on the same sequence of pages, with `frames` frames.
pub fn faults_fifo(pages: &[u32], frames: usize) -> usize {
    let (mut mem, mut faults) = (VecDeque::new(), 0);
    for p in pages {
        if mem.contains(p) { continue }
        faults += 1;
        if mem.len() == frames { mem.pop_front(); }
        mem.push_back(*p);
    }
    faults
}
pub fn faults_lru(pages: &[u32], frames: usize) -> usize {
    let (mut mem, mut faults) = (VecDeque::new(), 0);
    for p in pages {
        if let Some(i) = mem.iter().position(|q| q == p) { mem.remove(i); } else {
            faults += 1;
            if mem.len() == frames { mem.pop_front(); }
        }
        mem.push_back(*p); // the most recent is at the back
    }
    faults
}
/// Clock: one "used" bit per frame, and a hand that spares the pages used since its last visit.
pub fn faults_clock(pages: &[u32], frames: usize) -> usize {
    let (mut mem, mut hand, mut faults) = (Vec::<(u32, bool)>::new(), 0, 0);
    for p in pages {
        if let Some(f) = mem.iter_mut().find(|f| f.0 == *p) { f.1 = true; continue }
        faults += 1;
        if mem.len() < frames { mem.push((*p, true)); continue }
        while mem[hand].1 { mem[hand].1 = false; hand = (hand + 1) % frames }
        mem[hand] = (*p, true);
        hand = (hand + 1) % frames;
    }
    faults
}

/// Hashed timer wheel: one list per tick modulo the size of the wheel.
pub struct Wheel { slots: Vec<Vec<(u64, u32)>>, now: u64 }

impl Wheel {
    pub fn new(size: usize) -> Self { Wheel { slots: vec![vec![]; size], now: 0 } }
    /// Fires `id` in `delay` ticks, at least 1.
    pub fn add(&mut self, delay: u64, id: u32) {
        let due = self.now + delay.max(1);
        let slot = (due % self.slots.len() as u64) as usize;
        self.slots[slot].push((due, id));
    }
    /// One tick: the timers of this slot that are due; the others wait for another turn.
    pub fn tick(&mut self) -> Vec<u32> {
        self.now += 1;
        let (now, slot) = (self.now, (self.now % self.slots.len() as u64) as usize);
        let (due, later) = std::mem::take(&mut self.slots[slot]).into_iter().partition::<Vec<_>, _>(|t| t.0 == now);
        self.slots[slot] = later;
        due.into_iter().map(|t| t.1).collect()
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn buddy_never_overlaps_and_joins_everything_back() {
        crate::check(300, |r| {
            let (mut b, mut held) = (Buddy::new(6), Vec::<(usize, usize)>::new());
            for _ in 0..200 {
                if r.below(2) == 0 {
                    let o = r.below(5);
                    if let Some(s) = b.alloc(o) {
                        assert!(s % (1 << o) == 0 && s + (1 << o) <= 64);
                        assert!(held.iter().all(|&(t, p)| s + (1 << o) <= t || t + (1 << p) <= s));
                        held.push((s, o));
                    }
                } else if !held.is_empty() {
                    let (s, o) = held.swap_remove(r.below(held.len()));
                    b.release(s, o);
                }
                let free: usize = b.free.iter().enumerate().map(|(o, f)| f.len() << o).sum();
                assert_eq!(free + held.iter().map(|h| 1usize << h.1).sum::<usize>(), 64);
            }
            for (s, o) in held { b.release(s, o) }
            assert_eq!(b.free[6].len(), 1);
        });
    }
    #[test]
    fn page_faults_and_belady() {
        let p = [1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5];
        assert_eq!((faults_fifo(&p, 3), faults_fifo(&p, 4)), (9, 10)); // more memory, more faults
        assert_eq!((faults_lru(&p, 3), faults_lru(&p, 4)), (10, 8));
        crate::check(300, |r| {
            let p = r.vec(100, 12);
            for f in 1..12 { assert!(faults_lru(&p, f + 1) <= faults_lru(&p, f)) }
        });
        // a loop that keeps two pages warm, and a long scan
        let mut rng = crate::Rng(7);
        let work: Vec<u32> = (0..10_000).map(|_| if rng.below(10) < 8 { rng.below(6) as u32 } else { 6 + rng.below(60) as u32 }).collect();
        println!("10,000 accesses, 8 frames: fifo {}, clock {}, lru {}", faults_fifo(&work, 8), faults_clock(&work, 8), faults_lru(&work, 8));
    }
    #[test]
    fn wheel_fires_each_timer_at_its_tick() {
        crate::check(200, |r| {
            let (mut w, mut due) = (Wheel::new(8), vec![]);
            for t in 1..=100u64 {
                if t < 60 { let d = 1 + r.below(30) as u64; w.add(d, due.len() as u32); due.push(t - 1 + d) }
                for id in w.tick() { assert_eq!(due[id as usize], t); due[id as usize] = 0 }
            }
            assert!(due.iter().all(|d| *d == 0));
        });
    }
}
