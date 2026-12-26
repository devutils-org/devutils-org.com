//! Scheduling on one processor, tick by tick. Teaching models: no cost for a switch,
//! no blocking, durations known in advance by the simulator only.

#[derive(Clone, Copy, Debug)]
pub struct Job { pub arrives: u32, pub needs: u32 }

/// End time of each job, in order of arrival, without interruption.
pub fn fcfs(jobs: &[Job]) -> Vec<u32> {
    let mut now = 0;
    jobs.iter().map(|j| { now = now.max(j.arrives) + j.needs; now }).collect()
}

/// End time of each job when they take turns of `slice` ticks. Jobs sorted by arrival.
pub fn round_robin(jobs: &[Job], slice: u32) -> Vec<u32> {
    let mut left: Vec<u32> = jobs.iter().map(|j| j.needs).collect();
    let (mut end, mut now, mut next) = (vec![0; jobs.len()], 0, 0);
    let mut queue = std::collections::VecDeque::new();
    while next < jobs.len() || !queue.is_empty() {
        if queue.is_empty() { now = now.max(jobs[next].arrives) }
        while next < jobs.len() && jobs[next].arrives <= now { queue.push_back(next); next += 1 }
        let i = queue.pop_front().unwrap();
        let run = slice.min(left[i]);
        now += run;
        left[i] -= run;
        // those who arrived meanwhile go before the job that just ran
        while next < jobs.len() && jobs[next].arrives <= now { queue.push_back(next); next += 1 }
        if left[i] > 0 { queue.push_back(i) } else { end[i] = now }
    }
    end
}

/// A task that comes back every `period` ticks, needs `cost`, and must end before it comes back.
#[derive(Clone, Copy, Debug)]
pub struct Periodic { pub cost: u32, pub period: u32 }

/// The first missed deadline over `ticks`, if any. `edf`: nearest deadline first;
/// otherwise the shortest period always goes first (rate monotonic).
pub fn first_miss(tasks: &[Periodic], ticks: u32, edf: bool) -> Option<(u32, usize)> {
    let mut left = vec![0; tasks.len()];
    for now in 0..ticks {
        for (i, t) in tasks.iter().enumerate() {
            if now % t.period == 0 {
                if left[i] > 0 { return Some((now, i)) }
                left[i] = t.cost;
            }
        }
        let deadline = |i: usize| (now / tasks[i].period + 1) * tasks[i].period;
        let ready = (0..tasks.len()).filter(|&i| left[i] > 0);
        if let Some(i) = ready.min_by_key(|&i| if edf { deadline(i) } else { tasks[i].period }) { left[i] -= 1 }
    }
    None
}

/// Ticks received by each always-ready task, picking the smallest weighted time received.
pub fn fair_share(weights: &[u64], ticks: u32) -> Vec<u32> {
    let mut got = vec![0; weights.len()];
    let mut vtime = vec![0u64; weights.len()];
    for _ in 0..ticks {
        let i = (0..weights.len()).min_by_key(|&i| vtime[i]).unwrap();
        got[i] += 1;
        vtime[i] += 1_000_000 / weights[i];
    }
    got
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn a_long_job_first_makes_everyone_wait() {
        let jobs = [Job { arrives: 0, needs: 30 }, Job { arrives: 1, needs: 2 }, Job { arrives: 2, needs: 2 }];
        assert_eq!(fcfs(&jobs), [30, 32, 34]);
        assert_eq!(round_robin(&jobs, 2), [34, 4, 6]);
        crate::check(300, |r| {
            let mut at = 0;
            let jobs: Vec<_> = (0..1 + r.below(8)).map(|_| { at += r.below(6) as u32; Job { arrives: at, needs: 1 + r.below(9) as u32 } }).collect();
            // whoever goes first, the processor finishes the whole at the same time
            assert_eq!(fcfs(&jobs).iter().max(), round_robin(&jobs, 1 + r.below(4) as u32).iter().max());
        });
    }
    #[test]
    fn edf_meets_every_deadline_up_to_full_load() {
        let two = [Periodic { cost: 2, period: 5 }, Periodic { cost: 4, period: 7 }];
        assert_eq!(first_miss(&two, 35, true), None); // load 34/35
        assert_eq!(first_miss(&two, 35, false), Some((7, 1)));
        crate::check(500, |r| {
            let t: Vec<_> = (0..1 + r.below(4)).map(|_| { let p = [2, 3, 4, 5, 6, 8, 10, 12][r.below(8)]; Periodic { cost: 1 + r.below(p as usize) as u32, period: p } }).collect();
            // every period divides 120: load <= 1 if and only if no deadline is missed over 121 ticks
            let load: u32 = t.iter().map(|t| t.cost * 120 / t.period).sum();
            assert_eq!(first_miss(&t, 121, true).is_none(), load <= 120, "{t:?}");
        });
    }
    #[test]
    fn shares_follow_the_weights() {
        assert_eq!(fair_share(&[1024, 1024, 2048], 4000), [1000, 1000, 2000]);
        println!("nice 0 and nice 5, 1,000 ticks: {:?}", fair_share(&[1024, 335], 1000));
    }
}
