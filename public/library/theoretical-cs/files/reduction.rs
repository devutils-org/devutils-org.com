// From 3-SAT to independent set: a formula becomes a graph, and the graph has a set of
// m vertices without any edge between them exactly when the formula can be made true.
// Both sides are solved by brute force here, to check the translation, not to be fast.
// rustc --edition 2021 -O reduction.rs && ./reduction      Tests: rustc --edition 2021 -O --test reduction.rs -o reduction-test && ./reduction-test

type Clause = [i32; 3]; // 1 means x1, -1 means not x1

// one vertex per literal of each clause; an edge inside a clause, and between x and not x
fn to_graph(f: &[Clause]) -> Vec<Vec<bool>> {
    let v: Vec<(usize, i32)> = f.iter().enumerate().flat_map(|(i, c)| c.map(|l| (i, l))).collect();
    v.iter().map(|a| v.iter().map(|b| a != b && a.0 == b.0 || a.1 == -b.1).collect()).collect()
}

fn holds(f: &[Clause], values: u32) -> bool {
    f.iter().all(|c| c.iter().any(|&l| (values >> (l.abs() - 1) & 1 == 1) == (l > 0)))
}
fn satisfiable(f: &[Clause], vars: u32) -> Option<u32> { (0..1 << vars).find(|&v| holds(f, v)) }

// one vertex picked per clause: enough, since a clause's three vertices are linked
fn independent(g: &[Vec<bool>], m: usize) -> Option<Vec<usize>> {
    fn go(g: &[Vec<bool>], m: usize, set: &mut Vec<usize>) -> bool {
        if set.len() == m { return true }
        let i = set.len();
        for v in 3 * i..3 * i + 3 {
            if set.iter().all(|&u| !g[u][v]) { set.push(v); if go(g, m, set) { return true } set.pop(); }
        }
        false
    }
    let mut set = Vec::new();
    go(g, m, &mut set).then_some(set)
}

// the way back: the vertices chosen say which variables are true
fn read_back(f: &[Clause], set: &[usize]) -> u32 {
    set.iter().map(|&v| f[v / 3][v % 3]).filter(|&l| l > 0).fold(0, |a, l| a | 1 << (l - 1))
}

fn main() {
    let f = [[1, 2, 3], [-1, -2, 3], [-1, 2, -3]];
    let g = to_graph(&f);
    let edges = g.iter().flatten().filter(|&&e| e).count() / 2;
    println!("{} vertices, {edges} edges", g.len());
    let set = independent(&g, f.len()).unwrap();
    println!("independent set {set:?}, values {:03b}, formula true: {}", read_back(&f, &set), holds(&f, read_back(&f, &set)));
    let all: Vec<Clause> = (0..8).map(|b| [1, 2, 3].map(|x| if b >> (x - 1) & 1 == 1 { -x } else { x })).collect();
    println!("the 8 clauses on 3 variables: satisfiable {:?}, independent set {:?}", satisfiable(&all, 3), independent(&to_graph(&all), 8));
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn the_formula_and_the_graph_always_agree() {
        // a small generator with a fixed seed, so that the test is the same every time
        let mut s = 42u64;
        let mut rnd = |n: u64| { s ^= s << 13; s ^= s >> 7; s ^= s << 17; s % n };
        let (mut yes, mut no) = (0, 0);
        for _ in 0..5000 {
            let m = 1 + rnd(24) as usize;
            let f: Vec<Clause> = (0..m).map(|_| {
                let skip = 1 + rnd(4) as i32;
                let mut xs = (1..=4).filter(|&x| x != skip);
                [0; 3].map(|_| xs.next().unwrap() * if rnd(2) == 0 { 1 } else { -1 })
            }).collect();
            let set = independent(&to_graph(&f), m);
            assert_eq!(set.is_some(), satisfiable(&f, 4).is_some());
            match set { Some(set) => { assert!(holds(&f, read_back(&f, &set))); yes += 1 } None => no += 1 }
        }
        println!("{yes} satisfiable, {no} not");
        assert!(yes > 500 && no > 500);
    }
}
