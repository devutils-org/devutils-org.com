// A parser by recursive descent for sums, products and brackets, and the tree it builds.
//   expr   -> term   { "+" term }
//   term   -> factor { "*" factor }
//   factor -> digit  | "(" expr ")"
// rustc --edition 2021 parser.rs && ./parser      Tests: rustc --edition 2021 --test parser.rs -o parser-test && ./parser-test

#[derive(Debug, PartialEq)]
enum Tree { Num(u64), Add(Box<Tree>, Box<Tree>), Mul(Box<Tree>, Box<Tree>) }
use Tree::*;

struct Parser<'a> { text: &'a [u8], at: usize }

impl Parser<'_> {
    fn eat(&mut self, c: u8) -> bool {
        let yes = self.text.get(self.at) == Some(&c);
        self.at += yes as usize;
        yes
    }
    fn expr(&mut self) -> Option<Tree> {
        let mut left = self.term()?;
        while self.eat(b'+') { left = Add(left.into(), self.term()?.into()); }
        Some(left)
    }
    fn term(&mut self) -> Option<Tree> {
        let mut left = self.factor()?;
        while self.eat(b'*') { left = Mul(left.into(), self.factor()?.into()); }
        Some(left)
    }
    fn factor(&mut self) -> Option<Tree> {
        if self.eat(b'(') {
            let inside = self.expr()?;
            return self.eat(b')').then_some(inside);
        }
        let c = *self.text.get(self.at)?;
        self.at += 1;
        c.is_ascii_digit().then(|| Num((c - b'0') as u64))
    }
}

fn parse(text: &str) -> Option<Tree> {
    let mut p = Parser { text: text.as_bytes(), at: 0 };
    let tree = p.expr()?;
    (p.at == text.len()).then_some(tree) // nothing may be left over
}

fn eval(t: &Tree) -> u64 {
    match t { Num(n) => *n, Add(a, b) => eval(a) + eval(b), Mul(a, b) => eval(a) * eval(b) }
}

// a pushdown automaton reduced to its stack: brackets of two kinds that must nest
fn balanced(text: &str) -> bool {
    let mut stack = Vec::new();
    for c in text.chars() {
        match c {
            '(' => stack.push(')'),
            '[' => stack.push(']'),
            ')' | ']' => if stack.pop() != Some(c) { return false },
            _ => {}
        }
    }
    stack.is_empty()
}

fn main() {
    for s in ["2+3*4", "(2+3)*4", "2+", "((1)"] {
        let t = parse(s);
        println!("{s}: {:?} = {:?}", t, t.as_ref().map(eval));
    }
    for s in ["[(1)(2)]", "[(])", "(("] { println!("{s}: {}", balanced(s)); }
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn precedence_comes_from_the_grammar() {
        assert_eq!(parse("2+3*4").as_ref().map(eval), Some(14));
        assert_eq!(parse("(2+3)*4").as_ref().map(eval), Some(20));
        assert_eq!(parse("1+2+3"), Some(Add(Add(Num(1).into(), Num(2).into()).into(), Num(3).into())));
    }
    #[test]
    fn what_is_not_an_expression_is_refused() {
        for s in ["", "2+", "+2", "((1)", "1)", "12", "()"] { assert_eq!(parse(s), None, "{s}"); }
    }
    #[test]
    fn deep_nesting_needs_no_new_state() {
        for n in [1, 10, 500] { assert!(parse(&("(".repeat(n) + "7" + &")".repeat(n))).is_some()); }
        assert!(parse(&("(".repeat(500) + "7" + &")".repeat(499))).is_none());
    }
    #[test]
    fn brackets() {
        assert!(balanced("[(1)(2)]") && !balanced("[(])") && !balanced("((") && !balanced(")"));
    }
}
