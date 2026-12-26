//! A model checker in a few dozen lines, on the queue that looks and then pushes.
//! Same model as ../tla/RacyQueue.tla, with the queue reduced to its length.
//!     rustc -O checker.rs && ./checker
use std::collections::{HashMap, VecDeque};

#[derive(Clone, Copy, PartialEq, Eq, Hash, Debug)]
enum Pc { Check, Push }

type State = ([Pc; 2], usize); // where each producer is, and the queue's length

fn next((pc, len): State, cap: usize) -> Vec<(String, State)> {
    let mut out = vec![];
    for p in 0..2 {
        let mut q = pc;
        match pc[p] {
            Pc::Check if len < cap => { q[p] = Pc::Push; out.push((format!("P{} looks", p + 1), (q, len))) }
            Pc::Push => { q[p] = Pc::Check; out.push((format!("P{} pushes", p + 1), (q, len + 1))) }
            _ => {}
        }
    }
    if len > 0 { out.push(("C pops".into(), (pc, len - 1))) }
    out
}

/// Visits every state, nearest first. Stops at the first one that breaks the property.
fn check(init: State, cap: usize, ok: impl Fn(&State) -> bool) -> Result<usize, Vec<String>> {
    let mut from: HashMap<State, Option<(State, String)>> = HashMap::from([(init, None)]);
    let mut todo = VecDeque::from([init]);
    while let Some(s) = todo.pop_front() {
        if !ok(&s) {
            let (mut trace, mut at) = (vec![], s);
            while let Some((before, action)) = &from[&at] {
                trace.push(format!("{action} -> {at:?}"));
                at = *before;
            }
            trace.reverse();
            return Err(trace);
        }
        for (action, t) in next(s, cap) {
            from.entry(t).or_insert_with(|| { todo.push_back(t); Some((s, action)) });
        }
    }
    Ok(from.len())
}

fn main() {
    let init = ([Pc::Check; 2], 0);
    println!("length <= 1: {:#?}", check(init, 1, |s| s.1 <= 1));
    println!("length <= 2: {:?}", check(init, 1, |s| s.1 <= 2));
    println!("length <= 3: {:?}", check(init, 1, |s| s.1 <= 3));
}
