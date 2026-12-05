// The redesign prototype: Omniscient's page, for variant A (/lab/tools/omn/).
// Facts from src/omn/page.ts and src/omn/families.ts; captures from the view
// gallery; the explainer video from devutils-videos.
import { byId, repoUrl } from './content.ts'
import { nav, footer, copyable, svg, wire } from './shell.ts'
import { player, videoOf } from './videos.ts'
import { families } from '../omn/families.ts'
import { ansiToHtml } from '../omn/ansi.ts'
import request from '../omn/captures/request.ansi?raw'
import lanes from '../omn/captures/lanes.ansi?raw'
import flame from '../omn/captures/flame.ansi?raw'

const omn = byId('omn')
const repo = repoUrl(omn)
const sources = families.reduce((n, f) => n + f.sources, 0)

const views = [
  { id: 'request', name: 'Request', label: 'omn top / request', html: ansiToHtml(request), caption: 'What one request costs, from arrival to reply. Carry its focus into the other views.' },
  { id: 'lanes', name: 'Lanes', label: 'omn top / lanes', html: ansiToHtml(lanes), caption: 'Threads and devices side by side, in the same run.' },
  { id: 'flame', name: 'Flame', label: 'omn top / flame', html: ansiToHtml(flame), caption: 'Which CPU call stacks consumed the time, on and off the CPU.' },
]

const proof = [
  { n: `${sources}`, text: `sources in ${families.length} families, from CPU counters to GPU, power and runtimes` },
  { n: '33', text: 'targets the installed releases ran on: 17 distro images, 5 variants, 3 arm64, 8 containers' },
  { n: '4.15–7.2', text: 'the span of Linux kernels tested, glibc and musl' },
  { n: '27 → 0', text: 'defects found by distroproof, then fixed: 13 in the tool, 14 in its tests' },
]

const evidence = [
  { title: 'Correlation, with receipts.', text: 'A propagated identity and two events close in time are different kinds of evidence. Omniscient says which one supports the link.' },
  { title: 'Direct by design.', text: 'eBPF, perf_event_open, procfs, sysfs and netlink. No perf, bpftrace or bcc running underneath.' },
  { title: 'Record. Revisit.', text: 'Save a run and replay it in the terminal. Change the view, keep the context.' },
  { title: 'Honest boundaries.', text: 'If a source cannot answer a question, the validator explains why, instead of answering a different one.' },
]

const term = (label: string, html: string, cls = '') => `
  <figure class="term ${cls}">
    <div class="term-bar"><span></span><span></span><span></span><b>${label}</b></div>
    <pre tabindex="0" aria-label="Terminal: ${label}">${html}</pre>
  </figure>`

export function renderOmn() {
  const v = videoOf('omn')!
  document.body.innerHTML = `
  ${nav('tools')}
  <main id="main">
    <section class="hero tool-hero wrap">
      <div class="hero-copy">
        <a class="crumb" href="../">Tools</a>
        <h1>A number<br />isn’t enough.<br /><span>Omniscient shows<br />where it came from.</span></h1>
        <p class="lede">Observe a program or a whole Linux machine, from the kernel up: CPU, memory, scheduler, disk, network, GPU and power. Every number says how it was obtained, what was lost and how far to trust it.</p>
        <div class="actions">
          <a class="btn primary" href="#start">Start observing ${svg.arrow}</a>
          <a class="btn ghost" href="#views">See the terminal</a>
        </div>
        <ul class="facts hero-facts"><li>${omn.status}</li><li>${omn.license}</li><li>No perf, bpftrace or bcc underneath</li></ul>
      </div>
      <div class="hero-video">
        <div class="phone">${player(v)}</div>
        <p class="note">The ${v.length} explainer, narrated, with captions.</p>
      </div>
    </section>

    <section class="proof" aria-label="Measured so far">
      <div class="wrap proof-grid">${proof.map((p) => `<div class="rise"><strong>${p.n}</strong><p>${p.text}</p></div>`).join('')}</div>
    </section>

    <section class="band" id="views" aria-labelledby="v-title">
      <div class="wrap">
        <div class="head rise">
          <h2 id="v-title">Same run.<br /><span>Three ways to read it.</span></h2>
          <p>Select a request and carry its focus across views. Real snapshots of the <code>many-requests</code> fixture, drawn at 120×40 and held by the test suite.</p>
        </div>
        <div class="views rise">
          <div class="tabs" role="tablist" aria-label="Terminal views">
            ${views.map((t, i) => `<button type="button" role="tab" id="tab-${t.id}" aria-controls="panel-${t.id}" aria-selected="${i === 0}" tabindex="${i ? -1 : 0}">${t.name}</button>`).join('')}
          </div>
          ${views.map((t, i) => `<div role="tabpanel" id="panel-${t.id}" aria-labelledby="tab-${t.id}"${i ? ' hidden' : ''}>${term(t.label, t.html, 'wide big')}<p class="note">${t.caption}</p></div>`).join('')}
        </div>
      </div>
    </section>

    <section class="band paper" id="families" aria-labelledby="f-title">
      <div class="wrap">
        <div class="head rise">
          <h2 id="f-title">Nine families.<br /><span>One vocabulary.</span></h2>
          <p>Choose the part of the system you want to understand. Profiles, counters and events share one model, with their limits kept visible.</p>
        </div>
        <div class="cards three">
          ${families.map((f) => `
          <article class="card rise">
            <small>${f.sources} sources</small>
            <h3>${f.name}</h3>
            <p>${f.text}</p>
          </article>`).join('')}
        </div>
        <a class="more" href="/tools/omn/#families">Read each family’s story, with a real run and its limit ${svg.arrow}</a>
      </div>
    </section>

    <section class="band" aria-labelledby="e-title">
      <div class="wrap split">
        <div class="head rise">
          <h2 id="e-title">Visibility is good.<br /><span>Knowing why is better.</span></h2>
          <p>A plausible number is not enough. Know what produced it, what was lost and what supports its attribution.</p>
          <figure class="term refusal-term rise">
            <div class="term-bar"><span></span><span></span><span></span><b>a refused request</b></div>
            <pre>scope: package
<span class="d">target: process</span>
<span class="y">↳ request refused</span></pre>
          </figure>
        </div>
        <ol class="promises">
          ${evidence.map((e, i) => `<li class="rise"><span class="num" aria-hidden="true">${i + 1}</span><div><h3>${e.title}</h3><p>${e.text}</p></div></li>`).join('')}
        </ol>
      </div>
    </section>

    <section class="band paper" aria-labelledby="p-title">
      <div class="wrap">
        <div class="head rise">
          <h2 id="p-title">Different kernels.<br /><span>Explicit limits.</span></h2>
          <p>The same binary, tested with distroproof in October 2026. What a machine can serve depends on its kernel, its policy and its privileges: Omniscient probes it and says why.</p>
        </div>
        <div class="compare rise">
          <div><strong>36</strong><span>sources usable on Ubuntu 18.04</span></div>
          <div class="compare-to" aria-hidden="true">${svg.arrow}</div>
          <div><strong>96</strong><span>on Fedora, same binary</span></div>
          <p>Each refusal comes with its reason, and every reason agreed with envprobe’s independent reading of the same guest, on all 21 targets. Before the fixes, 158 source runs were listed usable but refused at start. After, none.</p>
        </div>
        <div class="cards three">
          <article class="card rise"><h3>Features, not version numbers.</h3><p>Real probes catch Debian’s perf policy, BPF maps charged to memlock on 5.10, lockdown and Alpine’s missing function tracer. RHEL backports count as features.</p></article>
          <article class="card rise"><h3>Two release archives.</h3><p>glibc 2.17+, and a native musl archive for Alpine with a static engine. NVIDIA sources need dynamic loading, so the static build goes without.</p></article>
          <article class="card rise"><h3>What remains open.</h3><p>Reference pairs against perf, bpftrace, bcc and other witnesses run on the devutils chain. The arm64 images are emulated on an x86_64 host.</p></article>
        </div>
        <a class="more" href="/tools/distroproof/#case-study">Read the distroproof case study ${svg.arrow}</a>
      </div>
    </section>

    <section class="band" aria-labelledby="c-title">
      <div class="wrap split">
        <div class="head rise">
          <h2 id="c-title">Trace as code.<br /><span>Keep the investigation.</span></h2>
          <p>Prototype a measurement in the shell, then keep it in a session file. YAML, JSON and TOML describe the same requests. Launching the program makes it both the target and the clock.</p>
          <a class="more" href="${repo}/tree/main/examples">Browse the example sessions ${svg.out}</a>
        </div>
        <div class="install session rise">
          <pre tabindex="0" aria-label="Example session"><code><span class="d"># omn -f examples/mem-rss-run.yml</span>
name: resident memory of a launched program
requests:
  - label: rss
    source: mem.rss
    target:
      launch: [python3, -c, "..."]
    mode: poll@100ms
    emit: [timeline, summary]
    keys: [task, cgroup]</code></pre>
        </div>
      </div>
    </section>

    <section class="end wrap" id="start" aria-labelledby="s-title">
      <h2 id="s-title">Ask your machine<br /><span>a better question.</span></h2>
      <p>Choose the release for your C library or build from source, then run <code>omn list</code> to see what this machine can serve.</p>
      <div class="start-cmd">${copyable(omn.command ?? '', 'Copy the Omniscient command')}</div>
      <div class="actions center">
        <a class="btn primary" href="${repo}/blob/main/docs/install.md">Install Omniscient ${svg.out}</a>
        <a class="btn ghost" href="${repo}">The repository</a>
      </div>
      <p class="fine">x86_64 archives: glibc 2.17+ or musl · Rust 1.82+ to build · eBPF sources need capabilities and suitable kernel settings</p>
    </section>
  </main>
  ${footer()}`
  wire()
}
