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
  nav: [['Problem', '#problem'], ['How it works', '#how'], ['Results', '#results'], ['Machines', '#machines'], ['Limits', '#limits']],
  hero: {
    title: ['Your window stays smooth.', 'Even at full load.'],
    copy: 'Aegis is an experimental Linux CPU scheduler.<br />It lets the tasks that must respond go first, without slowing the rest.',
    primary: 'Read the measurements',
    site: [AEGIS, 'Open the Aegis site'],
  },
  sections: [
    {
      type: 'intro',
      id: 'problem',
      scene: 'problem',
      eyebrow: 'THE PROBLEM / FAIR IS NOT RESPONSIVE',
      title: ['Start a build.', 'Typing turns sticky.'],
      text: 'Beside a kernel build, one keystroke in a hundred waits more than 4 ms. Linux’s scheduler, EEVDF, is fair: every task gets its share, so your editor waits in line behind the compile.',
      columns: [
        ['Fairness is blind.', 'It does not tell a text editor waiting for a keystroke apart from a compile that wants every core.'],
        ['The stutter.', 'Under load, the editor waits its turn behind the computation: a few milliseconds, enough to feel it.'],
        ['The manual fix.', 'Today you mark the heavy work by hand with <code>nice</code>. Almost nobody does.'],
      ],
    },
    {
      type: 'flow',
      id: 'how',
      scene: 'how',
      eyebrow: 'HOW AEGIS DOES IT',
      title: ['Observe, classify,', 'then act.'],
      text: 'An eBPF program loaded through <code>sched_ext</code>, the interface Linux 6.12 added to replace the scheduler without recompiling or rebooting, driven by a Rust program.',
      steps: [
        { glyph: '◎', label: 'OBSERVE', title: 'Observe.', code: 'eBPF counters', text: 'For each task: length of CPU bursts, wakeup frequency, I/O waits. A cost too small to measure.' },
        { glyph: '▤', label: 'CLASSIFY', title: 'Classify.', code: 'integer rules', text: 'Interactive, CPU-bound or I/O. 93 to 99% of classes correct against ground truth.' },
        { glyph: '▶', label: 'ACT', title: 'Act.', code: '250 µs timer', text: 'On wakeup, an interactive task goes ahead of computation and can preempt it. Computation keeps long slices and its cache.' },
        { glyph: '◴', label: 'FALL BACK', title: 'Fall back.', code: 'sched_ext', text: 'If Aegis stalls or crashes, the kernel ejects it and returns to EEVDF on its own.' },
      ],
    },
    {
      type: 'cards',
      id: 'results',
      scene: 'results',
      eyebrow: 'RESULTS / CURRENT DEFAULT',
      title: ['What it wins,', 'and what it costs.'],
      text: 'Measured against EEVDF, Linux’s default scheduler, on a Ryzen 9 3900X. Every figure is traced to a campaign on the Aegis site.',
      cards: [
        { glyph: '÷', label: 'INTERACTIVE LATENCY', title: '÷106', text: 'An interactive task beside a kernel compile: p99 from 4.3 ms to 40 µs.', status: 'gain', tone: 'ok' },
        { glyph: '÷', label: 'WORST WAKEUP', title: '÷131', text: 'Saturated machine, 48 CPU-bound tasks: p99.9 from 2,475 to 18.9 µs.', status: 'gain', tone: 'ok' },
        { glyph: '×', label: 'A REAL GAME', title: '×2.9 FPS', text: 'Cyberpunk 2077 beside 48 CPU-bound tasks: 25.7 frames/s under EEVDF, 75.1 under Aegis.', status: 'gain', tone: 'ok' },
        { glyph: '◆', label: 'RANKING', title: '1st of 9', text: 'Against 8 schedulers, Linux’s own included: score 2.23, EEVDF = 1.', status: 'gain', tone: 'ok' },
        { glyph: '−', label: 'THROUGHPUT', title: '−3 to −4%', text: 'Saturated client/server throughput, 95% confidence interval: the cost of the sched_ext path. About 1% for the kernel version, in a virtual machine.', status: 'cost', tone: 'no' },
        { glyph: '+', label: 'MEDIAN', title: '+0.5 to 3 µs', text: 'When all is well, Aegis responds slightly later than EEVDF: the cost of going through eBPF.', status: 'cost', tone: 'no' },
      ],
    },
    {
      type: 'table',
      id: 'machines',
      scene: 'machines',
      eyebrow: 'MACHINES / WHERE IT WAS MEASURED',
      title: ['Five real machines.', 'Apple M1 and 15 kernels in VMs.'],
      text: 'The headline latencies were measured on a Ryzen 9 3900X, then held on an AMD EPYC with a different core and cache layout, on two hybrid Intel desktops with fast and slow cores mixed (i7-13700 and i7-12700, different distributions and kernels), and on a Steam Deck that ships its own sched_ext scheduler. Apple M1 and 15 distribution kernels were tried in virtual machines.',
      head: ['Machine', 'How', 'What it showed'],
      rows: [
        ['AMD Ryzen 9 3900X · 12 cores, 24 threads', 'Bare metal, Arch Linux', 'Every campaign on this page: the ranking, the game, the servers, energy.'],
        ['AMD EPYC 8124P · Zen 4c, 16 cores, 32 threads', 'Bare metal, Ubuntu 26.04, kernel 7.0', 'Worst wakeup ÷155 (2,499 → 16.1 µs), interactive ÷67 (984 → 14.8 µs); client/server −1.6% whole machine, −6.8% partial.'],
        ['Intel Core i7-13700 · hybrid, 8 P + 8 E cores, 24 threads', 'Bare metal, Ubuntu 26.04 from a USB stick, kernel 7.0', 'Lent by 42 Paris. Interactive ÷162 (987 → 6.1 µs) whole machine, ÷174 partial; worst wakeup 10–27 µs in every round, EEVDF 21 µs to 2.4 ms; client/server −2.4%.'],
        ['Intel Core i7-12700 · hybrid, 8 P + 4 E cores, 20 threads', 'Bare metal, Fedora 41 installed, kernel 6.17', 'At 42 Paris. Interactive ÷235 (2,520 → 10.7 µs) whole machine, ÷247 partial; worst wakeup ÷131 (3,079 → 23.5 µs); client/server −3.4%.'],
        ['Steam Deck · Zen 2, 4 cores, 8 threads', 'Bare metal, SteamOS, Valve kernel 7.2', 'Whole machine, against EEVDF and SteamOS’s own scx_lavd: interactive ÷118 (2,189 → 18.6 µs), worst wakeup ÷83; Witcher 3 under load +18% FPS with --gpu-fg-gfx. Nothing installed on SteamOS.'],
        ['Apple M1 · ARM, built natively, 4 vCPUs', 'VM (Lima), Fedora 45', 'Same measure: 2.3–2.4 ms → 30–181 µs. 2 passes, indicative.'],
        ['15 distribution kernels · 2 to 16 vCPUs', 'VMs with distroproof', 'Loads, runs and stops cleanly on every kernel with sched_ext, 6.12 to 7.3; three regressions found and fixed.'],
      ],
      fine: 'VM latencies are noisier than bare metal: they compare schedulers on the same machine, not machines with each other. The EPYC ran on 4 December 2026, the i7-13700 on 10 December and the i7-12700 on 11 December, 3 rounds each, with the same binaries as the 3900X campaigns; ping-pong under saturation is the one row where Aegis is far behind on all three (−93%, −89% and −85% round trips/s), mostly the cost of sched_ext itself: lavd, rusty, flash and cosmos lose as much on both Intel machines.',
    },
    {
      type: 'receipts',
      id: 'limits',
      scene: 'limits',
      eyebrow: 'LIMITS',
      title: ['An experiment,', 'with its conditions.'],
      text: 'Aegis is research. The site lists what it does not do better and every condition its figures depend on.',
      cards: [
        { label: 'MACHINES', title: 'Five on bare metal, Linux only.', text: 'Most campaigns ran on one Ryzen 9 3900X; an EPYC, two hybrid Intel desktops (i7-13700, i7-12700) and a Steam Deck confirmed the latencies. Apple M1 was tried in a VM only. Aegis needs sched_ext (kernel 6.12 or later) and root.' },
        { label: 'LOW LOAD', title: '9% more energy per request.', text: 'A small, nearly idle server uses more per request. An opt-in setting reduces the gap but costs a little under load.' },
        { label: 'IN THE KERNEL', title: 'A patch, new on real hardware.', text: 'The same policy also exists as a patch to the Linux scheduler itself, without sched_ext. The linux-aegis kernel has booted the real machine since 5 December; its measurements are still few.' },
        { label: 'NOISE', title: 'Small gaps are not read.', text: 'Campaigns run 2 to 10 rounds per scenario; differences inside the noise are reported as such, not as wins.' },
      ],
    },
    {
      type: 'start',
      scene: 'start',
      eyebrow: 'THE AEGIS SITE / ENGLISH AND FRENCH',
      title: ['Every campaign.', 'Every chart.'],
      text: 'The ranking, gaming, servers, energy, the kernel version and the project phase by phase, with sources for every number.',
      small: 'Experimental: not for production machines · source repository private for now',
      actions: `<a class="primary" href="${AEGIS}">Open the Aegis site ${icon('arrow-up-right')}</a>
        <a class="secondary" href="/#tools">All tools</a>`,
    },
  ],
} satisfies Page
