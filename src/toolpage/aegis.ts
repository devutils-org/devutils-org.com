// A short page about Aegis, which has its own site. Facts from the Aegis site
// (github.com/devutils-org/aegis-site, exported from its measurement report).

import { icon } from '../html.ts'
import type { Page } from './types.ts'

export const AEGIS = 'https://aegis.devutils-org.com/'

export default {
  meta: {
    id: 'aegis',
    name: 'Aegis',
    line: 'An experimental Linux CPU scheduler.',
    color: '#ffb38f',
    repoUrl: 'https://github.com/devutils-org/aegis-site',
    license: '',
  },
  nav: [['The project', '#overview'], ['Its site', '#start']],
  hero: {
    title: ['A scheduler,', 'measured.'],
    copy: 'Aegis, an experimental Linux CPU scheduler.<br />sched_ext, eBPF and Rust.',
    primary: 'Open the Aegis site',
  },
  sections: [
    {
      type: 'intro',
      id: 'overview',
      scene: 'overview',
      eyebrow: 'RESEARCH / LINUX SCHEDULING',
      title: ['Which task runs next,', 'and on which CPU.'],
      text: 'Aegis replaces the kernel’s CPU scheduling policy with one loaded at run time through sched_ext, and compares it with EEVDF, the default Linux scheduler.',
      columns: [
        ['sched_ext and eBPF.', 'The policy is an eBPF program, driven from Rust, that the kernel loads through sched_ext while it runs.'],
        ['Measured against EEVDF.', 'Latency and throughput campaigns, with their run identifiers, medians and the decisions they led to.'],
        ['Its own site.', 'The measurements, the leads and the limits are published on a dedicated site, in English and French.'],
      ],
    },
    {
      type: 'start',
      scene: 'start',
      eyebrow: 'THE AEGIS SITE',
      title: ['Read the measurements', 'where they live.'],
      text: 'Every campaign, chart and decision is on the Aegis site.',
      small: 'Experimental: not for production machines',
      actions: `<a class="primary" href="${AEGIS}">Open the Aegis site ${icon('arrow-up-right')}</a>
        <a class="secondary" href="/tools/">All tools</a>`,
    },
  ],
  footer: 'An experimental Linux CPU scheduler',
} satisfies Page
