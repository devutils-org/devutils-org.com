//! A property-based test without a library: random sequences of operations on a ring
//! buffer, compared with a plain list, and the shortest failure kept.
//!     rustc -O props.rs && ./props
use std::collections::VecDeque;

struct Ring<const BUG: bool> { slot: Vec<u8>, head: usize, count: usize }

impl<const BUG: bool> Ring<BUG> {
    fn new(cap: usize) -> Self { Ring { slot: vec![0; cap], head: 0, count: 0 } }
    fn push(&mut self, x: u8) -> bool {
        if self.count == self.slot.len() { return false; }
        // the bug: the place of the next item forgets where the queue starts
        let at = if BUG { self.count } else { (self.head + self.count) % self.slot.len() };
        self.slot[at] = x;
        self.count += 1;
        true
    }
    fn pop(&mut self) -> Option<u8> {
        if self.count == 0 { return None; }
        let x = self.slot[self.head];
        self.head = (self.head + 1) % self.slot.len();
        self.count -= 1;
        Some(x)
    }
}

/// The property: the ring answers as the list does, whatever the operations.
fn agrees<const BUG: bool>(ops: &[Option<u8>]) -> bool {
    let (mut ring, mut list) = (Ring::<BUG>::new(3), VecDeque::new());
    ops.iter().all(|op| match op {
        Some(x) => { let room = list.len() < 3; if room { list.push_back(*x) } ring.push(*x) == room }
        None => ring.pop() == list.pop_front(),
    })
}

fn random(seed: &mut u64) -> u64 { *seed ^= *seed << 13; *seed ^= *seed >> 7; *seed ^= *seed << 17; *seed }

fn hunt<const BUG: bool>(tries: usize) -> Option<(usize, Vec<Option<u8>>)> {
    let mut seed = 2026;
    for t in 1..=tries {
        let n = random(&mut seed) % 20;
        let mut ops: Vec<_> = (0..n).map(|i| (random(&mut seed) % 2 == 0).then_some(i as u8 + 1)).collect();
        if agrees::<BUG>(&ops) { continue; }
        // shrink: drop operations one at a time as long as it still fails
        while let Some(i) = (0..ops.len()).find(|&i| { let mut o = ops.clone(); o.remove(i); !agrees::<BUG>(&o) }) { ops.remove(i); }
        return Some((t, ops));
    }
    None
}

fn main() {
    println!("with the bug:    {:?}", hunt::<true>(100_000));
    println!("without the bug: {:?}", hunt::<false>(100_000));
}
