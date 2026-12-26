// A Turing machine simulator: a table of rules, a tape that grows on demand, and a
// budget of steps, since nothing can tell in advance whether a machine will stop.
// rustc --edition 2021 turing.rs && ./turing      Tests: rustc --edition 2021 --test turing.rs -o turing-test && ./turing-test
use std::collections::BTreeMap;

#[derive(Debug, PartialEq)]
enum End { Accept, Reject, OutOfSteps }

// (state, symbol read) -> (symbol written, head move, next state)
type Rules = BTreeMap<(&'static str, char), (char, i64, &'static str)>;

fn run(rules: &Rules, input: &str, budget: usize, show: bool) -> (End, usize, String) {
    let mut tape: BTreeMap<i64, char> = (0..).zip(input.chars()).collect();
    let (mut head, mut state) = (0i64, "start");
    for steps in 0..=budget {
        let read = *tape.get(&head).unwrap_or(&'_');
        if show { println!("{steps:>3} {state:<6} {}", picture(&tape, head)); }
        if state == "accept" { return (End::Accept, steps, text(&tape)); }
        // a missing rule rejects
        let Some(&(write, way, to)) = rules.get(&(state, read)) else { return (End::Reject, steps, text(&tape)) };
        tape.insert(head, write);
        head += way;
        state = to;
    }
    (End::OutOfSteps, budget, text(&tape))
}

fn text(tape: &BTreeMap<i64, char>) -> String { tape.values().collect::<String>().trim_matches('_').to_string() }
fn picture(tape: &BTreeMap<i64, char>, head: i64) -> String {
    let (a, b) = (tape.keys().next().map_or(head, |k| head.min(*k)), tape.keys().last().map_or(head, |k| head.max(*k)));
    (a..=b).map(|i| { let c = *tape.get(&i).unwrap_or(&'_'); if i == head { format!("[{c}]") } else { format!(" {c} ") } }).collect()
}

// as many a's as b's, all the a's first: cross out one a, then one b, and start again
fn same_count() -> Rules {
    BTreeMap::from([
        (("start", 'a'), ('X', 1, "find_b")), // cross out an a
        (("start", 'Y'), ('Y', 1, "check")),  // no a left: only Y may remain
        (("start", '_'), ('_', 1, "accept")), // empty word
        (("find_b", 'a'), ('a', 1, "find_b")),
        (("find_b", 'Y'), ('Y', 1, "find_b")),
        (("find_b", 'b'), ('Y', -1, "back")), // cross out its b
        (("back", 'a'), ('a', -1, "back")),
        (("back", 'Y'), ('Y', -1, "back")),
        (("back", 'X'), ('X', 1, "start")),
        (("check", 'Y'), ('Y', 1, "check")),
        (("check", '_'), ('_', 1, "accept")),
    ])
}

// adds one to a binary number: go to the end, then carry leftwards
fn increment() -> Rules {
    BTreeMap::from([
        (("start", '0'), ('0', 1, "start")),
        (("start", '1'), ('1', 1, "start")),
        (("start", '_'), ('_', -1, "carry")),
        (("carry", '1'), ('0', -1, "carry")),
        (("carry", '0'), ('1', 0, "accept")),
        (("carry", '_'), ('1', 0, "accept")),
    ])
}

// goes right for ever
fn runaway() -> Rules { BTreeMap::from([(("start", '_'), ('_', 1, "start"))]) }

fn main() {
    println!("aabb:");
    println!("{:?}", run(&same_count(), "aabb", 1000, true));
    println!("aab: {:?}", run(&same_count(), "aab", 1000, false));
    println!("1011 + 1: {:?}", run(&increment(), "1011", 1000, false));
    for k in [10, 20, 40, 80] {
        let word = "a".repeat(k) + &"b".repeat(k);
        println!("{} letters: {} steps", 2 * k, run(&same_count(), &word, 1_000_000, false).1);
    }
    println!("runaway: {:?}", run(&runaway(), "", 1000, false));
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn same_count_agrees_with_the_definition_on_every_word_up_to_10() {
        for n in 0..=10usize { for bits in 0..1usize << n {
            let w: String = (0..n).map(|i| if bits >> i & 1 == 1 { 'b' } else { 'a' }).collect();
            let truth = n % 2 == 0 && w == "a".repeat(n / 2) + &"b".repeat(n / 2);
            assert_eq!(run(&same_count(), &w, 10_000, false).0 == End::Accept, truth, "{w}");
        } }
    }
    #[test]
    fn increment_adds_one() {
        for n in 0..300u32 { assert_eq!(run(&increment(), &format!("{n:b}"), 1000, false).2, format!("{:b}", n + 1)); }
    }
    #[test]
    fn a_budget_is_all_we_can_give_a_machine_that_never_stops() {
        assert_eq!(run(&runaway(), "", 1000, false).0, End::OutOfSteps);
    }
}
