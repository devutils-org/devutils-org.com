// Omniscient's landing page, on the same composition as the other tools'
// (src/toolpage/render.ts). The nine families open into their story, in a
// dialog; the terminal views are real snapshots from the view gallery
// (parts.ts, shared with the French page, page.fr.ts).

import { icon } from '../html.ts'
import { repoLink, toolOf } from '../toolpage/render.ts'
import { captures, example, familiesBody, wireFamilies } from './parts.ts'
import { chainResults } from '../toolpage/chain-results.ts'
import runs from '../toolpage/chain-runs.json' with { type: 'json' }
import type { Page } from '../toolpage/types.ts'

const omn = toolOf('omn')
const chain = chainResults(runs, {})
const more = (path: string, label: string) => repoLink(omn, path, label, 'inline-link')

export default {
  id: 'omn',
  footer: 'direct from the kernel, open to inspection.',
  licensePath: '#license',
  nav: [['Evidence', '#evidence'], ['Families', '#families'], ['Views', '#interface'], ['In practice', '#in-practice'], ['Portability', '#portability'], ['Docs', { repo: '/tree/main/docs' }]],
  hero: {
    title: ['Every number,', 'with its receipts.'],
    copy: 'Omniscient reads Linux straight from the kernel.<br />Each result says where it came from and how far to trust it.',
    primary: `Start observing <span>${icon('arrow-right')}</span>`,
  },
  sections: [
    {
      type: 'terminal',
      id: 'evidence',
      scene: 'evidence',
      title: ['A number isn’t enough.', 'Know where it came from.'],
      text: 'Monitoring tools give you a latency or a memory curve, rarely how it was measured or what was lost along the way. Omniscient prints those answers with the number.',
      tabs: [
        { name: 'Measured', label: 'omn cpu.ipc', text: example('cpu'), caption: 'The source that answered, how long it watched, why it stopped, and that no read was lost.' },
        { name: 'Degraded', label: 'omn io.bytes', text: example('io'), caption: 'This source sees less than the one you might expect, and says so: the whole system, per device.' },
        { name: 'Refused', label: 'omn gpu.job', text: example('gpu'), caption: 'The machine cannot serve this request. You get the reason, never a different number in its place.' },
      ],
      after: `<p class="after-terminal">A propagated identity and two events close in time are different kinds of evidence. Omniscient says which one supports a connection. ${more('/blob/main/REFERENCE.md#the-number-no-single-source-can-give', `Understand the evidence ${icon('arrow-up-right')}`)}</p>`,
    },
    {
      type: 'html',
      id: 'families',
      scene: 'families',
      title: ['From CPU to GPU,', 'one way to ask.'],
      text: 'Nine families, read directly from perf_event_open, eBPF, procfs, sysfs and netlink: no perf, bpftrace or bcc underneath. Open one for its question, its sources, a real run and its limits; <code>omn list</code> shows what your machine can serve.',
      body: familiesBody('en'),
      wire: wireFamilies,
    },
    {
      type: 'terminal',
      id: 'interface',
      class: 'interface',
      scene: 'interface',
      mark: { opacity: 0.55 },
      title: ['Record once.', 'Look from every side.'],
      text: 'Follow one request from arrival to reply, see the threads and devices that did the work, or find the busy call stacks, all from the same recorded run.',
      pre: 'tui',
      size: '120 × 40',
      tabs: [
        { name: 'Request', label: 'omn top / request', html: captures.request, caption: 'A request, in focus — what one request costs, from arrival to reply. Carry its context into the other views.' },
        { name: 'Lanes', label: 'omn top / lanes', html: captures.lanes, caption: 'Work across execution lanes — threads and devices side by side, in the same run.' },
        { name: 'Flame', label: 'omn top / flame', html: captures.flame, caption: 'Find the busy stack — which CPU call stacks consumed the time, on and off the CPU.' },
      ],
      fine: 'Snapshots of the <code>many-requests</code> fixture from the view gallery, drawn at 120×40 and held by <code>tests/view_snapshots.rs</code>. Colours mapped onto this page\'s palette.',
      after: `<div class="session-example">
      <div>
        <h3>Trace as code.</h3>
        <p>Keep a measurement in a session file and run it again later, or on another machine. YAML, JSON and TOML describe the same requests, and the program you launch is part of the request.</p>
        ${more('/tree/main/examples', `Browse the sessions ${icon('arrow-up-right')}`)}
      </div>
      <pre class="glass" tabindex="0" aria-label="Example session"><code><i># omn -f examples/mem-rss-run.yml</i>
name: resident memory of a launched program
requests:
  - label: rss
    source: mem.rss
    target:
      launch: [python3, -c, "..."]
    mode: poll@100ms
    emit: [timeline, summary]
    keys: [task, cgroup]</code></pre>
    </div>`,
    },
    { type: 'practice' },
    {
      type: 'prose',
      id: 'portability',
      scene: 'portability',
      title: ['17 distro images.', 'Every refusal explained.'],
      paragraphs: [
        'In October 2026 distroproof ran Omniscient from Linux 4.15 to 7.2, on glibc and musl, x86_64 and arm64, in VMs and rootless containers. The same binary found 36 usable sources on Ubuntu 18.04 and 96 on Fedora, with a reason for each one it refused.',
        `The campaign found 27 defects: 13 in the tool and 14 in its tests. At first, 158 source runs were listed usable but refused at start; after the fixes, none. <a class="inline-link" href="/tools/distroproof/#case-study">Explore the distroproof case study →</a>`,
      ],
      facts: [
        ['Detection', 'Real probes, not version numbers. They catch Debian’s perf policy, BPF maps charged to memlock on 5.10, lockdown restrictions and Alpine’s missing function tracer, and see RHEL’s backports.'],
        ['Archives', 'One for glibc 2.17 and later, one native to musl for Alpine. NVIDIA sources are missing from the static build: they need dynamic library loading.'],
        ['Against other tools', `The pairs against packaged perf, bpftrace and bcc run on the devutils chain: ${chain.summary.toLowerCase()} in the latest runs. <a class="inline-link" href="/together/#results">See the chain’s latest runs →</a>`],
        ['Emulated', `The arm64 images run on an x86_64 host. ${more('/blob/main/docs/distroproof.md', 'Read the findings and evidence →')}`],
      ],
    },
    {
      type: 'start',
      scene: 'start',
      title: ['See beyond', 'the surface.'],
      actions: `${repoLink(omn, '/blob/main/docs/install.md', `Install Omniscient <span>${icon('arrow-up-right')}</span>`, 'primary')}
        ${repoLink(omn, '/tree/main/docs', 'Read the docs', 'secondary')}`,
      small: 'x86_64 archives: glibc 2.17+ or musl · Rust 1.82+ to build · availability is probed per source',
    },
  ],
} satisfies Page
