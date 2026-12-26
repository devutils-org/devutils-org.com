// Aegis's landing page. Its figures come from the Aegis site
// (aegis.devutils-org.com, github.com/devutils-org/aegis-site): current
// default measured on 23 November 2026, Cyberpunk 2077 on 21 November, the EPYC
// run of 4 December, the i7-13700 of 10 December and the i7-12700 of 11 December (Aegis docs/paper/r1-results.md),
// the Steam Deck of 20–21
// November, the VM machines, the
// switch-all ranking, and its "What Aegis does not do better" and "Limits"
// sections. The scheduler's own repository is private.

import { icon } from '../html.ts'
import type { Page } from './types.ts'

export const AEGIS = 'https://aegis.devutils-org.com/'

export default {
  id: 'aegis',
  nav: [['Problem', '#problem'], ['How it works', '#how'], ['Machines', '#machines'], ['Costs', '#limits']],
  hero: {
    title: ['Your window stays smooth.', 'Even at full load.'],
    copy: 'Aegis is an experimental Linux CPU scheduler.<br />It lets the tasks that must respond go first, without slowing the rest.',
    primary: 'Read the measurements',
    site: [AEGIS, 'Open the Aegis site'],
  },
  sections: [
    {
      type: 'bars',
      id: 'problem',
      scene: 'problem',
      title: ['Start a build.', 'Typing turns sticky.'],
      text: 'Beside a kernel build, one keystroke in a hundred waits more than 4 ms. Linux’s scheduler, EEVDF, is fair: every task gets its share, so your editor waits in line behind the compile.',
      pairs: [
        { title: 'A keystroke beside a kernel build', note: 'worst wait of 99 in 100, lower is better', gain: '÷98', bars: [['EEVDF', '4.1 ms', 4091], ['Aegis', '42 µs', 41.6]] },
        { title: 'Worst wake-up on a full machine', note: '48 compute tasks, p99.9, lower is better', gain: '÷134', bars: [['EEVDF', '2,011 µs', 2011], ['Aegis', '15.0 µs', 15.0]] },
        { title: 'Cyberpunk 2077 beside 48 compute tasks', note: 'frames per second, higher is better', gain: '×2.9', bars: [['EEVDF', '25.7', 25.7], ['Aegis', '75.1', 75.1]] },
      ],
      fine: 'Bars to scale. Ryzen 9 3900X, against EEVDF. Across the whole campaign Aegis ranks first of nine schedulers: score 2.23, where EEVDF is 1.',
    },
    {
      type: 'prose',
      id: 'how',
      scene: 'how',
      title: ['It learns who is waiting,', 'then lets them go first.'],
      paragraphs: [
        'Aegis is an eBPF program loaded through <code>sched_ext</code>, the interface Linux 6.12 added to replace the scheduler without recompiling or rebooting. A Rust program drives it.',
        'For each task it follows the length of its CPU bursts, how often it wakes and how long it waits on I/O. That is enough to tell an interactive task from computation or I/O: 95% of classes are correct against ground truth.',
        'When an interactive task wakes up, it goes ahead of computation and can preempt it. Computation keeps long slices, and its cache.',
        'If Aegis stalls or crashes, the kernel ejects it and returns to EEVDF on its own.',
      ],
    },
    {
      type: 'table',
      id: 'machines',
      scene: 'machines',
      title: ['It holds on', 'other machines.'],
      text: 'How many times shorter the wait is than under EEVDF, and what saturated client/server throughput gives up in exchange.',
      head: ['Machine', 'System', 'Interactive', 'Worst wake-up', 'Client/server'],
      rows: [
        ['AMD Ryzen 9 3900X', 'Arch Linux', '÷98 beside a build', '÷134', '−2.5 to −4%'],
        ['AMD EPYC 8124P', 'Ubuntu 26.04, kernel 7.0', '÷67', '÷155', '−1.6%, −6.8% in partial mode'],
        ['Intel Core i7-13700', 'Ubuntu 26.04, kernel 7.0', '÷162', '10–27 µs, against 21 µs to 2.4 ms', '−2.4%'],
        ['Intel Core i7-12700', 'Fedora 41, kernel 6.17', '÷235', '÷131', '−3.4%'],
        ['Steam Deck', 'SteamOS, Valve kernel 7.2', '÷118', '÷83', '—'],
        ['Apple M1', 'Fedora 45, in a VM', '2.3–2.4 ms → 30–181 µs', '—', '—'],
      ],
      fine: 'Bare metal except the M1, which had 2 passes and is indicative only. The EPYC and both Intel machines ran 3 rounds each in December 2026, with the same binaries as the 3900X; the two Intel machines belong to 42 Paris. In VMs, Aegis also loads, runs and stops cleanly on every tested distribution kernel that has sched_ext (6 releases, 6.12 to 7.2, plus Fedora on arm64).',
    },
    {
      type: 'prose',
      id: 'limits',
      scene: 'limits',
      title: ['What it costs,', 'and what it needs.'],
      paragraphs: [
        'Aegis is research. Most campaigns ran on one Ryzen 9 3900X, with 2 to 10 rounds per scenario; differences inside the noise are reported as such, not as wins.',
      ],
      facts: [
        ['Throughput', '−3 to −4% on a saturated client/server, 95% confidence interval: the cost of going through sched_ext. The kernel version loses 1.7 to 3.2% on the real machine (5 rounds).'],
        ['Saturated ping-pong', '85 to 93% fewer round trips on the EPYC and both Intel machines. It is the one test where Aegis is far behind, and mostly sched_ext itself: lavd, rusty, flash and cosmos lose as much on the Intel machines.'],
        ['Median response', '0.5 to 3 µs later than EEVDF when all is well.'],
        ['Low load', 'A small, nearly idle server used 9% more energy per request; since November 19 the default is level with EEVDF (one campaign).'],
        ['Requires', 'Linux 6.12 or later with sched_ext, and root. A patch to the kernel’s own scheduler does without sched_ext; it has booted the real machine since 5 December and ran 5-round suites against stock Linux and BORE. BORE stays ahead on games and the busy desktop.'],
      ],
    },
    {
      type: 'start',
      scene: 'start',
      title: ['Every campaign.', 'Every chart.'],
      text: 'The ranking, gaming, servers, energy, the kernel version and the project phase by phase, with sources for every number.',
      small: 'Experimental: not for production machines · source code, scripts and paper on GitHub',
      actions: `<a class="primary" href="${AEGIS}">Open the Aegis site ${icon('arrow-up-right')}</a>
        <a class="secondary" href="https://hal.science/hal-05921149">Read the paper (HAL) ${icon('arrow-up-right')}</a>
        <a class="secondary" href="https://doi.org/10.5281/zenodo.25564604">Raw data (Zenodo) ${icon('arrow-up-right')}</a>
        <a class="secondary" href="/#tools">All tools</a>`,
    },
  ],
} satisfies Page
