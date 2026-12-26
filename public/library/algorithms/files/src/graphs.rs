//! Graphs as adjacency lists: g[u] holds (v, weight) for each edge u -> v.

use std::cmp::Reverse;
use std::collections::{BinaryHeap, VecDeque};

pub type Graph = Vec<Vec<(usize, u32)>>;

/// Number of edges on the shortest way from s to each node.
pub fn bfs(g: &Graph, s: usize) -> Vec<Option<u32>> {
    let mut dist = vec![None; g.len()];
    dist[s] = Some(0);
    let mut queue = VecDeque::from([s]);
    while let Some(u) = queue.pop_front() {
        for &(v, _) in &g[u] {
            if dist[v].is_none() {
                dist[v] = dist[u].map(|d| d + 1);
                queue.push_back(v);
            }
        }
    }
    dist
}

/// Nodes reached from s, in the order a depth-first search meets them.
pub fn dfs(g: &Graph, s: usize) -> Vec<usize> {
    let (mut seen, mut order, mut stack) = (vec![false; g.len()], vec![], vec![s]);
    while let Some(u) = stack.pop() {
        if std::mem::replace(&mut seen[u], true) { continue }
        order.push(u);
        stack.extend(g[u].iter().rev().map(|e| e.0).filter(|v| !seen[*v]));
    }
    order
}

/// An order that respects every edge, or None if there is a cycle (Kahn).
pub fn topological(g: &Graph) -> Option<Vec<usize>> {
    let mut waits = vec![0; g.len()];
    for e in g.iter().flatten() { waits[e.0] += 1 }
    let mut ready: VecDeque<_> = (0..g.len()).filter(|&u| waits[u] == 0).collect();
    let mut order = vec![];
    while let Some(u) = ready.pop_front() {
        order.push(u);
        for &(v, _) in &g[u] {
            waits[v] -= 1;
            if waits[v] == 0 { ready.push_back(v) }
        }
    }
    (order.len() == g.len()).then_some(order)
}

/// Shortest distances from s. Weights are never negative: the type u32 says so.
pub fn dijkstra(g: &Graph, s: usize) -> Vec<Option<u32>> {
    let mut dist = vec![None; g.len()];
    let mut heap = BinaryHeap::from([Reverse((0, s))]);
    while let Some(Reverse((d, u))) = heap.pop() {
        if dist[u].is_some() { continue } // already settled, by a shorter way
        dist[u] = Some(d);
        for &(v, w) in &g[u] {
            if dist[v].is_none() { heap.push(Reverse((d + w, v))) }
        }
    }
    dist
}

/// Shortest distances with weights of any sign; Err if a negative cycle is reachable.
pub fn bellman_ford(n: usize, edges: &[(usize, usize, i64)], s: usize) -> Result<Vec<Option<i64>>, ()> {
    let mut dist = vec![None; n];
    dist[s] = Some(0);
    for round in 0..=n {
        let mut changed = false;
        for &(u, v, w) in edges {
            if let Some(d) = dist[u] {
                if dist[v].is_none_or(|old| d + w < old) { dist[v] = Some(d + w); changed = true }
            }
        }
        if !changed { return Ok(dist) }
        if round == n { break }
    }
    Err(())
}

/// Shortest way on a grid ('#' is a wall) from s to t; gives (length, cells settled).
/// `h` guesses the distance left and must never guess too much.
pub fn a_star(grid: &[&[u8]], s: (usize, usize), t: (usize, usize), h: impl Fn(usize, usize) -> usize) -> Option<(usize, usize)> {
    let mut done = vec![vec![false; grid[0].len()]; grid.len()];
    let mut heap = BinaryHeap::from([Reverse((h(s.0, s.1), Reverse(0), s))]);
    let mut settled = 0;
    while let Some(Reverse((_, Reverse(g), (y, x)))) = heap.pop() {
        if std::mem::replace(&mut done[y][x], true) { continue }
        settled += 1;
        if (y, x) == t { return Some((g, settled)) }
        for (ny, nx) in [(y.wrapping_sub(1), x), (y + 1, x), (y, x.wrapping_sub(1)), (y, x + 1)] {
            if ny < grid.len() && nx < grid[0].len() && grid[ny][nx] != b'#' && !done[ny][nx] {
                heap.push(Reverse((g + 1 + h(ny, nx), Reverse(g + 1), (ny, nx))));
            }
        }
    }
    None
}

/// Disjoint sets: who is linked to whom.
pub struct Sets(Vec<usize>);
impl Sets {
    pub fn new(n: usize) -> Self { Sets((0..n).collect()) }
    pub fn find(&mut self, x: usize) -> usize {
        if self.0[x] != x { self.0[x] = self.find(self.0[x]) }
        self.0[x]
    }
}

/// Minimum spanning tree (Kruskal): total weight and the edges kept.
pub fn kruskal(n: usize, edges: &[(u32, usize, usize)]) -> (u32, Vec<(usize, usize)>) {
    let (mut sorted, mut sets) = (edges.to_vec(), Sets::new(n));
    sorted.sort();
    let (mut total, mut kept) = (0, vec![]);
    for (w, u, v) in sorted {
        let (a, b) = (sets.find(u), sets.find(v));
        if a != b { sets.0[a] = b; total += w; kept.push((u, v)) }
    }
    (total, kept)
}

/// Maximum flow from s to t (Edmonds-Karp). `cap[u][v]` becomes the capacity left.
pub fn max_flow(cap: &mut [Vec<u32>], s: usize, t: usize) -> u32 {
    let (n, mut total) = (cap.len(), 0);
    loop {
        // the shortest way that still has room, by breadth-first search
        let mut from = vec![usize::MAX; n];
        from[s] = s;
        let mut queue = VecDeque::from([s]);
        while let Some(u) = queue.pop_front() {
            for v in 0..n {
                if cap[u][v] > 0 && from[v] == usize::MAX { from[v] = u; queue.push_back(v) }
            }
        }
        if from[t] == usize::MAX { return total }
        let way: Vec<_> = std::iter::successors(Some(t), |&v| (v != s).then(|| from[v])).collect();
        let room = way.windows(2).map(|p| cap[p[1]][p[0]]).min().unwrap();
        for p in way.windows(2) { cap[p[1]][p[0]] -= room; cap[p[0]][p[1]] += room }
        total += room;
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    fn random(r: &mut crate::Rng, n: usize, m: usize) -> Graph {
        let mut g = vec![vec![]; n];
        for _ in 0..m { let (u, v) = (r.below(n), r.below(n)); g[u].push((v, r.below(20) as u32)) }
        g
    }
    #[test]
    fn shortest_paths_agree_with_floyd_warshall() {
        crate::check(300, |r| {
            let n = 1 + r.below(12);
            let g = random(r, n, 3 * n);
            let far = 1u64 << 40;
            let mut hops = vec![vec![far; n]; n];
            let mut d = vec![vec![far; n]; n];
            let mut edges = vec![];
            for u in 0..n {
                hops[u][u] = 0; d[u][u] = 0;
                for &(v, w) in &g[u] { if u != v { hops[u][v] = 1; d[u][v] = d[u][v].min(w as u64) } edges.push((u, v, w as i64)) }
            }
            for k in 0..n { for i in 0..n { for j in 0..n {
                hops[i][j] = hops[i][j].min(hops[i][k] + hops[k][j]);
                d[i][j] = d[i][j].min(d[i][k] + d[k][j]);
            } } }
            let some = |x: u64| (x < far).then_some(x as u32);
            assert_eq!(bfs(&g, 0), hops[0].iter().map(|&x| some(x)).collect::<Vec<_>>());
            assert_eq!(dijkstra(&g, 0), d[0].iter().map(|&x| some(x)).collect::<Vec<_>>());
            assert_eq!(bellman_ford(n, &edges, 0).unwrap(), d[0].iter().map(|&x| some(x).map(i64::from)).collect::<Vec<_>>());
            let mut seen = dfs(&g, 0);
            seen.sort();
            assert_eq!(seen, (0..n).filter(|&v| hops[0][v] < far).collect::<Vec<_>>());
        });
    }
    #[test]
    fn negative_weights() {
        assert_eq!(bellman_ford(3, &[(0, 1, 2), (0, 2, 3), (2, 1, -2)], 0), Ok(vec![Some(0), Some(1), Some(3)]));
        assert_eq!(bellman_ford(2, &[(0, 1, 1), (1, 0, -2)], 0), Err(()));
    }
    #[test]
    fn topological_order_respects_edges_or_finds_the_cycle() {
        crate::check(300, |r| {
            let n = 1 + r.below(10);
            let g = random(r, n, n);
            let cyclic = (0..n).any(|u| g[u].iter().any(|&(v, _)| dfs(&g, v).contains(&u)));
            match topological(&g) {
                None => assert!(cyclic),
                Some(o) => {
                    assert!(!cyclic);
                    let at = |x| o.iter().position(|&y| y == x).unwrap();
                    for u in 0..n { for &(v, _) in &g[u] { assert!(at(u) < at(v)) } }
                }
            }
        });
    }
    #[test]
    fn a_star_finds_the_same_length_with_less_work() {
        let grid: Vec<&[u8]> = vec![b"..........", b"..........", b"....#.....", b"....#.....", b"....#.....", b"..........", b".........."];
        let (s, t) = ((3, 1), (3, 8));
        let blind = a_star(&grid, s, t, |_, _| 0).unwrap();
        let aimed = a_star(&grid, s, t, |y, x| y.abs_diff(t.0) + x.abs_diff(t.1)).unwrap();
        println!("dijkstra {blind:?}, a* {aimed:?}");
        assert_eq!(blind.0, aimed.0);
        assert!(aimed.1 < blind.1);
    }
    #[test]
    fn kruskal_matches_every_subset() {
        crate::check(60, |r| {
            let n = 2 + r.below(4);
            let edges: Vec<_> = (0..9).map(|_| (r.below(9) as u32, r.below(n), r.below(n))).collect();
            let mut best = None;
            for mask in 0u32..1 << edges.len() {
                let mut s = Sets::new(n);
                let (mut w, mut parts) = (0, n);
                for (i, &(c, u, v)) in edges.iter().enumerate() {
                    if mask >> i & 1 == 1 { w += c; let (a, b) = (s.find(u), s.find(v)); if a != b { s.0[a] = b; parts -= 1 } }
                }
                if parts == 1 && best.is_none_or(|b| w < b) { best = Some(w) }
            }
            let (w, kept) = kruskal(n, &edges);
            if let Some(b) = best { assert_eq!((w, kept.len()), (b, n - 1)) } else { assert!(kept.len() < n - 1) }
        });
    }
    #[test]
    fn max_flow_equals_min_cut() {
        crate::check(200, |r| {
            let n = 2 + r.below(5);
            let cap: Vec<Vec<u32>> = (0..n).map(|u| (0..n).map(|v| if u == v { 0 } else { r.below(8) as u32 }).collect()).collect();
            let cut = (0u32..1 << n).filter(|m| m & 1 == 1 && m >> (n - 1) & 1 == 0)
                .map(|m| (0..n).flat_map(|u| (0..n).map(move |v| (u, v))).filter(|(u, v)| m >> u & 1 == 1 && m >> v & 1 == 0).map(|(u, v)| cap[u][v]).sum::<u32>()).min().unwrap();
            assert_eq!(max_flow(&mut cap.clone(), 0, n - 1), cut);
        });
    }
}
