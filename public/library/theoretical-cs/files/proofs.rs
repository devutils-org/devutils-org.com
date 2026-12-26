// Curry-Howard in Rust: a type read as a statement, a function read as its proof.
// It compiles, so each function has the type it claims.   rustc --edition 2021 proofs.rs && ./proofs

// A and B implies B and A
fn swap<A, B>((a, b): (A, B)) -> (B, A) { (b, a) }

// if A implies B, and B implies C, then A implies C
fn chain<A, B, C>(f: impl Fn(A) -> B, g: impl Fn(B) -> C) -> impl Fn(A) -> C { move |a| g(f(a)) }

enum Or<A, B> { Left(A), Right(B) }

// A or B implies B or A: one case for each side
fn other_way<A, B>(x: Or<A, B>) -> Or<B, A> {
    match x { Or::Left(a) => Or::Right(a), Or::Right(b) => Or::Left(b) }
}

// and the hole: this "proves" anything, because it never returns
#[allow(dead_code)]
fn anything<A>() -> A { loop {} }

fn main() {
    println!("{:?}", swap((1, "one")));
    println!("{}", chain(|n: u32| n + 1, |n: u32| n * 10)(4));
    for x in [Or::Left(3), Or::Right("three")] {
        match other_way(x) { Or::Left(s) => println!("left {s}"), Or::Right(n) => println!("right {n}") }
    }
}
