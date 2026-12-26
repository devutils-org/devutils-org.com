// Floating point against exact arithmetic.
// rustc -O floats.rs && ./floats

// adding what rounding lost at the previous turn (Kahan, 1965)
fn kahan(values: &[f64]) -> f64 {
    let (mut sum, mut lost) = (0.0, 0.0);
    for v in values {
        let y = v - lost;
        let t = sum + y;
        lost = (t - sum) - y;
        sum = t;
    }
    sum
}

fn main() {
    println!("0.1 + 0.2 = {:?}", 0.1 + 0.2);
    println!("0.1 is stored as {:.25}", 0.1_f64);

    // ten million times 0.1: exactly 1,000,000
    let tenths = vec![0.1_f64; 10_000_000];
    let naive: f64 = tenths.iter().sum();
    println!("naive: {:?}", naive);
    println!("kahan: {:?}", kahan(&tenths));
    // the same in whole tenths, with integers: exact
    println!("exact: {}", tenths.iter().map(|_| 1_u64).sum::<u64>() / 10);

    println!("2^53 + 1 = {:?}", 9_007_199_254_740_992.0_f64 + 1.0);
    println!("(1e16 + 1) - 1e16 = {:?}", (1e16_f64 + 1.0) - 1e16);

    // the small root of x^2 - 10^8 x + 1 = 0, close to 1e-8
    let b = 1e8_f64;
    let d = (b * b - 4.0).sqrt();
    println!("subtracting: {:e}", (b - d) / 2.0);
    println!("rewritten:   {:e}", 2.0 / (b + d));

    // derivative of x^2 at 1 (exactly 2), with smaller and smaller steps
    for k in [1, 4, 8, 12, 16] {
        let h = 10f64.powi(-k);
        println!("h = 1e-{k:<2} derivative error {:.1e}", (((1.0 + h).powi(2) - 1.0) / h - 2.0).abs());
    }

    println!("i32: {:?}, wrapping {}", i32::MAX.checked_add(1), i32::MAX.wrapping_add(1));
}
