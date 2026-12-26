//! Ways of designing: greedy, dynamic programming, backtracking, approximation.

/// The largest number of tasks (start, end) that do not overlap: always take the one that ends first.
pub fn most_tasks(tasks: &[(u32, u32)]) -> usize {
    let mut by_end = tasks.to_vec();
    by_end.sort_by_key(|t| t.1);
    let (mut free, mut taken) = (0, 0);
    for (start, end) in by_end {
        if start >= free { taken += 1; free = end }
    }
    taken
}

/// The best total value within a time budget; each task (time, value) is taken once or not.
pub fn best_value(tasks: &[(usize, u32)], budget: usize) -> u32 {
    // best[t]: the best value with the tasks seen so far, in at most t units of time
    let mut best = vec![0; budget + 1];
    for &(time, value) in tasks {
        for t in (time..=budget).rev() {
            best[t] = best[t].max(best[t - time] + value);
        }
    }
    best[budget]
}

/// The largest value per unit of time first: fast, and sometimes wrong.
pub fn greedy_value(tasks: &[(usize, u32)], budget: usize) -> u32 {
    let mut sorted = tasks.to_vec();
    sorted.sort_by(|a, b| (b.1 as usize * a.0).cmp(&(a.1 as usize * b.0)));
    let (mut left, mut total) = (budget, 0);
    for (time, value) in sorted {
        if time <= left { left -= time; total += value }
    }
    total
}

/// Shortest finish time on m machines, exactly: every choice, minus the hopeless ones.
/// Gives (finish time, nodes visited).
pub fn best_makespan(tasks: &[u32], m: usize, prune: bool) -> (u32, u64) {
    fn go(tasks: &[u32], load: &mut [u32], best: &mut u32, visited: &mut u64, prune: bool) {
        *visited += 1;
        let now = *load.iter().max().unwrap();
        if prune && now >= *best { return } // cannot beat what is already found
        let Some((&t, rest)) = tasks.split_first() else { *best = now.min(*best); return };
        for i in 0..load.len() {
            if prune && load[..i].contains(&load[i]) { continue } // same as an earlier machine
            load[i] += t;
            go(rest, load, best, visited, prune);
            load[i] -= t; // step back, then try the next machine
        }
    }
    let (mut best, mut visited) = (u32::MAX, 0);
    go(tasks, &mut vec![0; m], &mut best, &mut visited, prune);
    (best, visited)
}

/// Each task to the machine that is free first, in the order given (Graham).
pub fn list_makespan(tasks: &[u32], m: usize) -> u32 {
    let mut load = vec![0; m];
    for t in tasks {
        *load.iter_mut().min().unwrap() += t;
    }
    load.into_iter().max().unwrap()
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn earliest_end_is_optimal() {
        crate::check(200, |r| {
            let tasks: Vec<_> = (0..r.below(10)).map(|_| { let s = r.below(15) as u32; (s, s + 1 + r.below(6) as u32) }).collect();
            let best = (0u32..1 << tasks.len()).filter(|m| {
                let mut v: Vec<_> = tasks.iter().enumerate().filter(|(i, _)| m >> i & 1 == 1).map(|t| *t.1).collect();
                v.sort();
                v.windows(2).all(|p| p[0].1 <= p[1].0)
            }).map(|m| m.count_ones() as usize).max().unwrap();
            assert_eq!(most_tasks(&tasks), best);
        });
    }
    #[test]
    fn dynamic_programming_is_optimal_and_greedy_is_not() {
        let tasks = [(3, 6), (4, 7), (5, 8)];
        assert_eq!((greedy_value(&tasks, 9), best_value(&tasks, 9)), (13, 15));
        crate::check(200, |r| {
            let tasks: Vec<_> = (0..r.below(10)).map(|_| (1 + r.below(8), r.below(20) as u32)).collect();
            let b = r.below(25);
            let best = (0u32..1 << tasks.len()).filter_map(|m| {
                let (t, v) = tasks.iter().enumerate().filter(|(i, _)| m >> i & 1 == 1).fold((0, 0), |a, (_, x)| (a.0 + x.0, a.1 + x.1));
                (t <= b).then_some(v)
            }).max().unwrap();
            assert_eq!(best_value(&tasks, b), best);
            assert!(greedy_value(&tasks, b) <= best);
        });
    }
    #[test]
    fn pruning_changes_the_work_and_not_the_answer() {
        let t = [7, 7, 6, 6, 5, 4, 4, 3, 3, 2];
        let (full, pruned) = (best_makespan(&t, 3, false), best_makespan(&t, 3, true));
        println!("10 tasks on 3 machines: all {full:?}, pruned {pruned:?}");
        assert_eq!(full.0, pruned.0);
        assert_eq!(full.1, (3u64.pow(11) - 1) / 2);
        assert!(pruned.1 < full.1 / 10);
    }
    #[test]
    fn list_scheduling_keeps_its_guarantee() {
        assert_eq!((list_makespan(&[1, 1, 1, 1, 1, 1, 3], 3), best_makespan(&[1, 1, 1, 1, 1, 1, 3], 3, true).0), (5, 3));
        crate::check(200, |r| {
            let (m, tasks) = (1 + r.below(4), (0..8).map(|_| 1 + r.below(9) as u32).collect::<Vec<_>>());
            let best = best_makespan(&tasks, m, true).0;
            // at most (2 - 1/m) times the best
            assert!(list_makespan(&tasks, m) * m as u32 <= (2 * m as u32 - 1) * best);
        });
    }
}
