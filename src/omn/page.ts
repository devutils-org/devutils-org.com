// Omniscient's landing page, on the same composition as the other tools'
// (src/toolpage/render.ts). The nine families open into their story, in a
// dialog; the terminal views are real snapshots from the view gallery
// (parts.ts, shared with the French page, page.fr.ts).

import { icon } from '../html.ts'
import { repoLink, toolOf } from '../toolpage/render.ts'
import { captures, familiesBody, wireFamilies } from './parts.ts'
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
  nav: [['Why', '#overview'], ['Families', '#families'], ['Evidence', '#evidence'], ['Views', '#interface'], ['In practice', '#in-practice'], ['Portability', '#portability'], ['Docs', { repo: '/tree/main/docs' }]],
  hero: {
    title: ['Every number,', 'with its receipts.'],
    copy: 'Omniscient reads Linux straight from the kernel.<br />Each result says where it came from and how far to trust it.',
    primary: `Start observing <span>${icon('arrow-right')}</span>`,
  },
  sections: [
    {
      type: 'intro',
      id: 'overview',
      scene: 'intro',
      mark: { opacity: 0.65 },
      eyebrow: 'WHY OMNISCIENT',
      title: ['A number isn’t enough.', 'Know where it came from.'],
      text: 'Monitoring tools give you a latency, a CPU share, a memory curve. They rarely say how it was measured, what was lost along the way, or why two tools disagree. Omniscient puts those answers next to the number.',
      columns: [
        ['Straight from the kernel.', 'perf_event_open, eBPF, procfs, sysfs and netlink, read directly. No perf, bpftrace or bcc underneath.'],
        ['Receipts on every result.', 'Each result names its source and its method, and says what was lost: <code>no loss: every read succeeded</code> is part of the output.'],
        ['A clear no when it must.', 'Run <code>omn list</code> to see what this machine can serve. When a source can’t answer, Omniscient says why instead of answering a different question.'],
      ],
    },
    {
      type: 'html',
      id: 'families',
      scene: 'families',
      eyebrow: 'NINE FAMILIES / ONE MODEL',
      title: ['From CPU to GPU,', 'one way to ask.'],
      text: 'CPU, memory, scheduler, storage, network, GPU, processes, power and runtimes share one model. Open a family to see the question it answers, its sources, a real run and its limits.',
      body: familiesBody('en'),
      wire: wireFamilies,
    },
    {
      type: 'html',
      id: 'evidence',
      class: 'evidence',
      scene: 'evidence',
      eyebrow: 'BUILT FOR EVIDENCE',
      title: ['Trust a number', 'for the right reasons.'],
      text: 'Know what produced a result, what was lost, and what links it to the work you care about.',
      body: `<div class="bento">
      <article class="bento-big">
        <div class="evidence-scale"><span>IDENTITY</span><i></i><span>KEY</span><i></i><span>WAKEUP</span><i></i><span>TEMPORAL</span></div>
        <h3>Correlation, with receipts.</h3>
        <p>A propagated identity and two events close in time are different kinds of evidence. Omniscient tells you which one supports the connection.</p>
        ${more('/blob/main/REFERENCE.md#the-number-no-single-source-can-give', `Understand the evidence ${icon('arrow-up-right')}`)}
      </article>
      <article>
        <div class="mini-symbol">no loss:<br /><span>every read succeeded</span></div>
        <h3>Losses, reported.</h3>
        <p>Failed reads and late ticks are counted and printed with the result, so a clean run is visibly clean.</p>
      </article>
      <article>
        <div class="mini-symbol">◴ <span>→</span> ◷</div>
        <h3>Record. Revisit.</h3>
        <p>Save a run and replay it in the terminal. Change the view, keep the context.</p>
      </article>
      <article class="refusal">
        <code>scope: package<br /><span>target: process</span><br />↳ request refused</code>
        <h3>Honest boundaries.</h3>
        <p>When a source can’t answer, the validator explains why, instead of answering a different question.</p>
      </article>
    </div>`,
    },
    {
      type: 'terminal',
      id: 'interface',
      class: 'interface',
      scene: 'interface',
      mark: { opacity: 0.55 },
      eyebrow: 'ONE RECORDING / THREE VIEWS',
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
        <p class="eyebrow">REPRODUCIBLE INVESTIGATIONS</p>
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
    {
      type: 'flow',
      id: 'workflow',
      scene: 'workflow',
      mark: { opacity: 0.8 },
      eyebrow: 'A PLANNED SCENARIO / SUZANNE',
      title: ['One request.', 'Every layer in view.'],
      text: 'Ask an engine to render Suzanne in 3D and save the result. Follow each handoff across the machine.',
      steps: [
        { glyph: '↙\uFE0E', label: 'NETWORK', title: 'Receive.', code: 'HTTP → render request', text: 'Mark the request boundary and propagate its identity into downstream work.' },
        { glyph: '⌘', label: 'CPU', title: 'Prepare.', code: 'Suzanne → draw commands', text: 'Inspect execution, scheduler delays and the threads preparing Suzanne.' },
        { glyph: '◇', label: 'GPU', title: 'Render.', code: 'geometry → frame', text: 'Inspect rendering activity through the backend the device and engine expose.' },
        { glyph: '▱', label: 'DISK', title: 'Persist.', code: 'frame → suzanne.png', text: 'Follow suzanne.png to write(); durable block-device completion is a separate measurement.' },
      ],
      fine: 'Planned Linux capture scenario · this sequence is illustrative. One host; GPU attribution depends on the engine and driver. File writes and durable device completion are distinct.',
    },
    { type: 'practice' },
    {
      type: 'html',
      id: 'portability',
      scene: 'portability',
      mark: { opacity: 0.6 },
      eyebrow: 'TESTED WITH DISTROPROOF / OCTOBER 2026',
      title: ['17 distro images.', 'Every refusal explained.'],
      text: 'Tested with distroproof from Linux 4.15 to 7.2, on glibc and musl, x86_64 and arm64, in VMs and rootless containers. The same binary found 36 usable sources on Ubuntu 18.04 and 96 on Fedora, with a reason for each one it refused.',
      body: `<div class="bento">
      <article class="bento-big">
        <h3>Availability checked against reality.</h3>
        <p>The campaign found 27 defects: 13 in the tool and 14 in its tests. Initially, 158 source runs were listed usable but refused at start. After the fixes, none did. Every refusal reason agreed with envprobe’s independent reading of the same guest across all 21 targets.</p>
        <a class="inline-link" href="/tools/distroproof/#case-study">Explore the distroproof case study →</a>
      </article>
      <article>
        <h3>Features, beyond version numbers.</h3>
        <p>Real probes catch Debian’s perf policy, BPF maps charged to memlock on 5.10, lockdown restrictions and Alpine’s missing function tracer. RHEL backports are detected as features rather than ruled out by kernel age.</p>
      </article>
      <article>
        <h3>Two release archives.</h3>
        <p>The glibc archive targets glibc 2.17+. Alpine has a native musl archive with a static engine and a musl preload shim. NVIDIA sources are unavailable in the static build because they need dynamic library loading.</p>
      </article>
      <article class="refusal">
        <h3>What remains open.</h3>
        <p>The reference pairs against distro-packaged perf, bpftrace, bcc and other witnesses run on the devutils chain: ${chain.summary.toLowerCase()} in the latest runs. A pair skips, with its reason, where a distribution lacks the witness or the witness does not load. The arm64 images are emulated on an x86_64 host.</p>
        <a class="inline-link" href="/together/#results">See the chain’s latest runs →</a>
        ${more('/blob/main/docs/distroproof.md', 'Read the findings and evidence →')}
      </article>
    </div>`,
    },
    {
      type: 'start',
      scene: 'start',
      eyebrow: 'GET STARTED / OPEN SOURCE',
      title: ['See beyond', 'the surface.'],
      text: 'Download the archive for your C library, run <code>omn list</code> to see what this machine can serve, then point <code>omn top</code> at your program. eBPF sources need capabilities and suitable kernel settings.',
      command: omn.command ?? undefined,
      actions: `${repoLink(omn, '/blob/main/docs/install.md', `Install Omniscient <span>${icon('arrow-up-right')}</span>`, 'primary')}
        ${repoLink(omn, '/tree/main/docs', 'Read the docs', 'secondary')}`,
      small: 'x86_64 archives: glibc 2.17+ or musl · Rust 1.82+ to build · availability is probed per source',
    },
  ],
} satisfies Page
