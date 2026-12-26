// Finite automata: a DFA that checks numbers, an NFA run directly, the subset
// construction and minimization. No dependency: rustc --edition 2021 automata.rs && ./automata
// Tests: rustc --edition 2021 --test automata.rs -o automata-test && ./automata-test
use std::collections::{BTreeMap, BTreeSet, VecDeque};

// ----- a number such as -12.5, checked in one pass with six states -----

#[derive(Clone, Copy, PartialEq, Debug)]
enum S { Start, Sign, Int, Point, Frac, Dead }

fn step(s: S, c: char) -> S {
    match (s, c) {
        (S::Start, '+' | '-') => S::Sign,
        (S::Start | S::Sign | S::Int, '0'..='9') => S::Int,
        (S::Int, '.') => S::Point,
        (S::Point | S::Frac, '0'..='9') => S::Frac,
        _ => S::Dead,
    }
}

fn is_number(text: &str) -> bool {
    matches!(text.chars().fold(S::Start, step), S::Int | S::Frac)
}

// ----- automata given by their tables, over the symbols 0..symbols -----

struct Nfa { symbols: usize, start: usize, accept: BTreeSet<usize>, moves: BTreeMap<(usize, usize), Vec<usize>> }
struct Dfa { symbols: usize, start: usize, accept: BTreeSet<usize>, next: Vec<Vec<usize>> }

impl Nfa {
    // all the states reachable from a set by one symbol
    fn after(&self, set: &BTreeSet<usize>, c: usize) -> BTreeSet<usize> {
        set.iter().flat_map(|&q| self.moves.get(&(q, c)).into_iter().flatten().copied()).collect()
    }
    #[allow(dead_code)]
    fn accepts(&self, word: &[usize]) -> bool {
        let set = word.iter().fold(BTreeSet::from([self.start]), |set, &c| self.after(&set, c));
        !set.is_disjoint(&self.accept)
    }
    // subset construction: one DFA state per reachable set of NFA states
    fn to_dfa(&self) -> Dfa {
        let first = BTreeSet::from([self.start]);
        let mut id = BTreeMap::from([(first.clone(), 0)]);
        let mut todo = VecDeque::from([first]);
        let (mut next, mut accept) = (Vec::new(), BTreeSet::new());
        while let Some(set) = todo.pop_front() {
            if !set.is_disjoint(&self.accept) { accept.insert(id[&set]); }
            let mut row = Vec::new();
            for c in 0..self.symbols {
                let to = self.after(&set, c);
                let fresh = id.len();
                row.push(*id.entry(to.clone()).or_insert_with(|| { todo.push_back(to); fresh }));
            }
            next.push(row);
        }
        Dfa { symbols: self.symbols, start: 0, accept, next }
    }
}

impl Dfa {
    #[allow(dead_code)]
    fn accepts(&self, word: &[usize]) -> bool {
        self.accept.contains(&word.iter().fold(self.start, |q, &c| self.next[q][c]))
    }
    // Moore's method: split the states until two states of a class behave alike.
    // Every state must be reachable, which to_dfa guarantees.
    fn minimize(&self) -> Dfa {
        let mut class: Vec<usize> = (0..self.next.len()).map(|q| self.accept.contains(&q) as usize).collect();
        loop {
            let mut id = BTreeMap::new();
            let new: Vec<usize> = (0..self.next.len()).map(|q| {
                let mark = (class[q], self.next[q].iter().map(|&r| class[r]).collect::<Vec<_>>());
                let fresh = id.len();
                *id.entry(mark).or_insert(fresh)
            }).collect();
            let done = id.len() == class.iter().collect::<BTreeSet<_>>().len();
            class = new;
            if done { break }
        }
        let n = class.iter().max().unwrap() + 1;
        let next = (0..n).map(|k| { let q = class.iter().position(|&c| c == k).unwrap(); self.next[q].iter().map(|&r| class[r]).collect() }).collect();
        Dfa { symbols: self.symbols, start: class[self.start], accept: self.accept.iter().map(|&q| class[q]).collect(), next }
    }
}

// words of 0 and 1 whose n-th symbol from the end is a 1: n + 1 states
fn nth_from_end(n: usize) -> Nfa {
    let mut moves = BTreeMap::from([((0, 0), vec![0]), ((0, 1), vec![0, 1])]);
    for q in 1..n { for c in 0..2 { moves.insert((q, c), vec![q + 1]); } }
    Nfa { symbols: 2, start: 0, accept: BTreeSet::from([n]), moves }
}

// even number of 1s, written with four states where two are enough
fn wasteful_parity() -> Dfa {
    Dfa { symbols: 2, start: 0, accept: BTreeSet::from([0, 2]), next: vec![vec![2, 1], vec![3, 2], vec![0, 3], vec![1, 0]] }
}

fn main() {
    for w in ["42", "-12.5", "12.", ".5", "1.2.3", ""] { println!("{w:?}: {}", is_number(w)); }
    for n in [2, 3, 5, 10] {
        let nfa = nth_from_end(n);
        let dfa = nfa.to_dfa();
        println!("n = {n}: NFA {} states, DFA {}, minimal {}", n + 1, dfa.next.len(), dfa.minimize().next.len());
    }
    let p = wasteful_parity();
    println!("parity: {} states, minimal {}", p.next.len(), p.minimize().next.len());
}

#[cfg(test)]
mod tests {
    use super::*;
    fn words(max: usize) -> impl Iterator<Item = Vec<usize>> {
        (0..=max).flat_map(|n| (0..1usize << n).map(move |b| (0..n).map(|i| b >> i & 1).collect()))
    }
    #[test]
    fn numbers() {
        for w in ["0", "42", "+7", "-12.5", "00.10"] { assert!(is_number(w), "{w}"); }
        for w in ["", "+", ".5", "12.", "1.2.3", "1e3", " 1"] { assert!(!is_number(w), "{w}"); }
    }
    #[test]
    fn nfa_dfa_and_minimal_dfa_agree_on_every_word_up_to_10() {
        for n in 1..=5 {
            let nfa = nth_from_end(n);
            let dfa = nfa.to_dfa();
            let min = dfa.minimize();
            assert_eq!(min.next.len(), 1 << n);
            for w in words(10) {
                let truth = w.len() >= n && w[w.len() - n] == 1;
                assert_eq!((nfa.accepts(&w), dfa.accepts(&w), min.accepts(&w)), (truth, truth, truth));
            }
        }
    }
    #[test]
    fn parity_shrinks_to_two_states() {
        let (p, m) = (wasteful_parity(), wasteful_parity().minimize());
        assert_eq!(m.next.len(), 2);
        for w in words(10) { assert_eq!(p.accepts(&w), m.accepts(&w)); assert_eq!(m.accepts(&w), w.iter().sum::<usize>() % 2 == 0); }
    }
}
