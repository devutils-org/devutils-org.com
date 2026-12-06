// Aegis's landing page. Its figures come from the Aegis site
// (aegis.devutils-org.com, github.com/devutils-org/aegis-site): current
// default measured on 23 November 2026, Cyberpunk 2077 on 21 November, the
// switch-all ranking, and its "What Aegis does not do better" and "Limits"
// sections. The scheduler's own repository is private.

import { icon } from '../html.ts'
import type { Page } from './types.ts'

export const AEGIS = 'https://aegis.devutils-org.com/'

export default {
  id: 'aegis',
  nav: [['Problem', '#problem'], ['How it works', '#how'], ['Results', '#results'], ['Limits', '#limits']],
  hero: {
    title: ['Interactive first.', 'Even under load.'],
    copy: 'An experimental Linux CPU scheduler.<br />sched_ext, eBPF and Rust, measured against EEVDF.',
    primary: 'Read the measurements',
  },
  sections: [
    {
      type: 'intro',
      id: 'problem',
      scene: 'problem',
      eyebrow: 'THE PROBLEM / FAIR IS NOT RESPONSIVE',
      title: ['A few cores.', 'Hundreds of programs.'],
      text: 'The scheduler decides, thousands of times per second, what runs where and for how long. Linux’s EEVDF is fair: everyone gets their share.',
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
      text: 'Measured on one machine against EEVDF, Linux’s default scheduler. Every figure is traced to a campaign on the Aegis site.',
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
      type: 'receipts',
      id: 'limits',
      scene: 'limits',
      eyebrow: 'LIMITS',
      title: ['An experiment,', 'on one machine.'],
      text: 'Aegis is research. The site lists what it does not do better and every condition its figures depend on.',
      cards: [
        { label: 'ONE MACHINE', title: 'Ryzen 9 3900X, Linux only.', text: 'Aegis needs sched_ext (kernel 6.12 or later) and root. Other kernels were tried in virtual machines only.' },
        { label: 'LOW LOAD', title: '9% more energy per request.', text: 'A small, nearly idle server uses more per request. An opt-in setting reduces the gap but costs a little under load.' },
        { label: 'IN THE KERNEL', title: 'A patch, tested in a VM.', text: 'The same policy also exists as a patch to the Linux scheduler itself, without sched_ext. It has been measured in a virtual machine only.' },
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
