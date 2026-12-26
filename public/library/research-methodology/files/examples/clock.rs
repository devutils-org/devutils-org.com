// What reading the clock costs, and the smallest step it can show.
//   rustc -O clock.rs && ./clock
use std::hint::black_box;
use std::time::Instant;

fn main() {
    const N: usize = 1_000_000;

    // the cost: many readings, one division
    let start = Instant::now();
    for _ in 0..N {
        black_box(Instant::now());
    }
    let cost = start.elapsed().as_nanos() as f64 / N as f64;

    // the step: the smallest difference between two readings in a row
    let mut gaps: Vec<u128> = (0..N)
        .map(|_| {
            let a = Instant::now();
            a.elapsed().as_nanos()
        })
        .collect();
    gaps.sort_unstable();
    let step = gaps.iter().find(|&&g| g > 0).unwrap();

    println!("one reading: {cost:.1} ns");
    println!("smallest step seen: {step} ns");
    println!("median gap: {} ns, p99.9: {} ns, largest: {} ns", gaps[N / 2], gaps[N * 999 / 1000], gaps[N - 1]);
}
