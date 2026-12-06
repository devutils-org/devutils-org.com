// The combined direction's tool page: Omniscient. Facts from src/omn/page.ts,
// src/omn/families.ts and the together page; captures from the view gallery.
import { header, footer, claimCard, wire, esc, type Claim } from './shared.ts'
import { targets, defects, sources, familiesChart, refused, plates } from './charts.ts'
import { families } from '../../../omn/families.ts'
import { ansiToHtml } from '../../../omn/ansi.ts'
import { player, videoOf } from '../../videos.ts'
import request from '../../../omn/captures/request.ansi?raw'
import lanes from '../../../omn/captures/lanes.ansi?raw'
import flame from '../../../omn/captures/flame.ansi?raw'

const repo = 'https://github.com/devutils-org/omniscient'
const total = families.reduce((n, f) => n + f.sources, 0)
const cmd = 'omn top -- ./your-program'

const claims: Claim[] = [
  { n: `${total}`, claim: `measurement sources, in ${families.length} families.`, fig: familiesChart(),
    how: 'perf_event_open, eBPF, procfs, sysfs and netlink, read directly. No perf, bpftrace or bcc running underneath.', condition: 'Which ones a machine can serve depends on its kernel, its policy and its privileges. omn list says, with a reason for each refusal.' },
  { n: '33', claim: 'targets the installed releases were tested on.', fig: targets(),
    how: 'The installed releases were tested on each target with distroproof, in October 2026.', condition: 'The arm64 images are emulated on an x86_64 host.' },
  { n: '27', claim: 'defects found by those runs, then fixed.', fig: defects(),
    how: 'The campaign checked what Omniscient reported as available against what each guest actually allowed.', condition: '13 were in the tool and 14 in its tests.' },
  { n: '158', unit: '→ 0', claim: 'source runs listed usable but refused at start, before and after the fixes.', fig: refused(),
    how: 'A source listed as usable must start. The campaign counted the ones that did not.', condition: 'After the fixes, every refusal reason agreed with envprobe’s independent reading of the same guest, on all 21 targets.' },
  { n: '96', claim: 'sources usable on Fedora. The same binary finds 36 on Ubuntu 18.04.', fig: sources(),
    how: 'Real probes rather than version numbers: Debian’s perf policy, BPF maps charged to memlock on 5.10, lockdown, Alpine’s missing function tracer.', condition: 'RHEL backports are detected as features instead of ruled out by kernel age.' },
  { n: '4.15', unit: '→ 7.2', claim: 'the span of Linux kernels tested, glibc and musl.',
    how: 'Two release archives: glibc 2.17+, and a native musl archive for Alpine with a static engine.', condition: 'NVIDIA sources need dynamic library loading, so the static build goes without them.' },
]

const views = [
  { name: 'Request', html: ansiToHtml(request), caption: 'What one request costs, from arrival to reply.' },
  { name: 'Lanes', html: ansiToHtml(lanes), caption: 'Threads and devices side by side, in the same run.' },
  { name: 'Flame', html: ansiToHtml(flame), caption: 'Which CPU call stacks consumed the time, on and off the CPU.' },
]

const evidence = [
  ['Correlation, with receipts', 'A propagated identity and two events close in time are different kinds of evidence. Omniscient says which one supports a link: identity, key, wake-up or time.'],
  ['Honest boundaries', 'If a source cannot answer a question, the validator explains why, instead of answering a different one.'],
  ['Record, revisit', 'Save a run and replay it in the terminal. Change the view, keep the context.'],
]
const limits = [
  'GPU attribution depends on what the engine and the driver expose.',
  'A file write and the disk finishing it are separate measurements.',
  'eBPF sources need capabilities and suitable kernel settings.',
  'NVIDIA sources are unavailable in the static musl build.',
  'The arm64 test images were emulated, not run on arm64 hardware.',
]
const v = videoOf('omn')

document.body.innerHTML = `${header('')}
<main id="main" class="tool">
  <nav class="crumbs" aria-label="Breadcrumb"><a href="/lab/u/combo/">Home</a> <span aria-hidden="true">/</span> <a href="/lab/u/combo/#omn">Plate I, the slowing program</a></nav>
  <section class="tool-hero">
    <div>
      <h1>Omniscient</h1>
      <p class="dek">Linux observability, straight from the kernel. Every number says how it was obtained, what was lost and how far to trust it.</p>
      <p class="cmd big"><code tabindex="0">${esc(cmd)}</code><button type="button" data-copy="${esc(cmd)}" aria-label="Copy: ${esc(cmd)}">Copy</button></p>
      <p class="actions"><a class="btn" href="${repo}/blob/main/docs/install.md">Install Omniscient</a><a href="${repo}">Source code</a></p>
      <p class="fine">x86_64 archives for glibc 2.17+ or musl. Rust 1.82+ to build. Start with <code>omn list</code> to see what this machine can serve.</p>
    </div>
    ${v ? `<figure class="video">${player(v)}<figcaption>${v.name} explained in ${v.length}, narrated, captions burned in.</figcaption></figure>` : ''}
  </section>

  <ol class="claims" aria-label="Omniscient in six numbers">${claims.map(claimCard).join('')}</ol>

  <article class="entry" aria-labelledby="fg-t">
    <figure class="plate">${plates.omn}<figcaption><span class="pl">Plate I</span><ol><li>arrival</li><li>the long wait, where the time goes</li><li>reply</li></ol></figcaption></figure>
    <div class="text">
      <h2 id="fg-t">The slowing program</h2>
      <p class="also">Also seen as: a request that takes too long, a build that drags</p>
      <h3 class="sub">Recognise it</h3><p>It feels slow, but the processor is not always busy. The time goes somewhere you cannot see: the disk, the network, a lock, another thread.</p>
      <h3 class="sub">Identify it with Omniscient</h3><p>Follow one request from arrival to reply, across threads and devices. Profiles, counters and events share one model, with their limits kept visible.</p>
      <h3 class="sub">What it cannot tell you</h3><ul class="limits">${limits.map((l) => `<li>${l}</li>`).join('')}</ul>
    </div>
  </article>

  <section class="views" aria-labelledby="views-t">
    <header class="sec-head"><h2 id="views-t">One run, three views</h2><p>Snapshots of the many-requests fixture from the view gallery, drawn at 120×40 and held by the test suite.</p></header>
    <div class="tabs" role="tablist" aria-label="Views">${views.map((x, i) => `<button type="button" role="tab" id="v${i}" aria-selected="${i === 0}" aria-controls="view" tabindex="${i === 0 ? 0 : -1}">${x.name}</button>`).join('')}</div>
    <div id="view" role="tabpanel" aria-labelledby="v0"><figure class="term"><pre tabindex="0">${views[0].html}</pre><figcaption>${views[0].caption}</figcaption></figure></div>
  </section>

  <section class="evidence" aria-labelledby="ev-t">
    <header class="sec-head"><h2 id="ev-t">A plausible number is not enough</h2><p>Omniscient keeps what produced a number beside it.</p></header>
    <dl>${evidence.map(([t, d]) => `<div><dt>${t}</dt><dd>${d}</dd></div>`).join('')}</dl>
    <figure class="term small"><pre tabindex="0" aria-label="A refused request">scope: package
target: process
↳ request refused</pre><figcaption>A request the source cannot answer is refused, with the reason.</figcaption></figure>
  </section>

  <section class="start" aria-labelledby="st-t">
    <h2 id="st-t">Ask your machine first</h2>
    <p>See what this machine can measure, and why not, before you measure anything.</p>
    <p class="cmd big"><code tabindex="0">omn list</code><button type="button" data-copy="omn list" aria-label="Copy: omn list">Copy</button></p>
    <p class="actions"><a class="btn" href="${repo}/blob/main/docs/install.md">Install Omniscient</a><a href="/tools/distroproof/#case-study">The distroproof case study</a></p>
  </section>
</main>
${footer()}`

wire('combo', (i) => {
  const f = document.getElementById('view')!
  f.innerHTML = `<figure class="term"><pre tabindex="0">${views[i].html}</pre><figcaption>${views[i].caption}</figcaption></figure>`
})
