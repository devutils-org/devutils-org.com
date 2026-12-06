// The combined direction's landing: Proof's claims that open to their evidence,
// Field guide's entries by symptom, Data story's charts as the evidence.
import { header, footer, claimCard, wire, esc, type Claim } from './shared.ts'
import { targets, defects, sources, memory, slope, ranking, metric, plates } from './charts.ts'
import { tools } from '../../../tools.ts'

const OMN = '/lab/u/combo/omn/'
const claims: Claim[] = [
  { n: '27', claim: 'defects found in Omniscient before its release.', fig: defects(), tool: ['Omniscient', OMN],
    how: 'distroproof ran Omniscient’s test suite on 33 targets: distro images on their own kernels, variants, arm64 images and containers.', condition: '13 in the tool, 14 in its tests. All fixed.' },
  { n: '0', claim: 'files written by the tools that promise to only read.', tool: ['ATFQ', '/tools/atfq/'],
    how: 'Omniscient followed every process ATFQ, xpac and envprobe started, from the kernel, during the cross-tool chain.', condition: 'None created, renamed, removed or synced a file. The check runs again with each chain.' },
  { n: '10.5', unit: 'GiB', claim: 'available, on a laptop where “free” shows 1.1.', fig: memory(), tool: ['ATFQ', '/tools/atfq/'],
    how: 'ATFQ reads /proc/meminfo and explains the two columns: free is memory nobody uses, available is what programs can still get.', condition: 'In every test guest, its summary must match /proc/meminfo byte for byte.' },
  { n: '96', claim: 'measurement sources usable on Fedora. The same binary finds 36 on Ubuntu 18.04.', fig: sources(), tool: ['Omniscient', OMN],
    how: 'Omniscient probes what each kernel, policy and set of privileges allows, and lists every source as usable or refused.', condition: 'Every refusal reason agreed with envprobe’s independent reading, on all 21 targets checked.' },
  { n: '65', claim: 'differences between Ubuntu 18.04 and 22.04 that can change how a program runs.', tool: ['distroproof', '/tools/distroproof/'],
    how: 'distroproof boots each target on its own kernel, runs envprobe, and compares a failing target to the closest passing one.', condition: 'It names the likely cause: /sys/kernel/btf/vmlinux is missing on 18.04.' },
  { n: '÷106', claim: 'the p99 latency of an interactive task beside a kernel compile.', fig: slope(), tool: ['Aegis', '/tools/aegis/'], lab: true,
    how: 'From 4.3 ms under EEVDF, Linux’s default scheduler, to 40 µs under Aegis.', condition: 'One machine. Experimental. On a saturated client/server load, throughput drops 3 to 4%.' },
]

const entries = [
  { id: 'omn', plate: 'I', name: 'The slowing program', also: 'a request that takes too long, a build that drags', href: OMN, tool: 'Omniscient', cmd: 'omn top -- ./your-program',
    key: ['arrival', 'the long wait, where the time goes', 'reply'],
    recognise: 'It feels slow, but the processor is not always busy. The time goes somewhere you cannot see: the disk, the network, a lock, another thread.',
    see: 'One request followed from arrival to reply, across threads and devices, with how each number was obtained.',
    cannot: 'GPU attribution depends on the engine and the driver. A file write and the disk finishing it are separate measurements.' },
  { id: 'atfq', plate: 'II', name: 'The puzzling number', also: 'free memory near zero, a load average, swap in use', href: '/tools/atfq/', tool: 'ATFQ', cmd: 'atfq free --why',
    key: ['free: memory nobody uses, not even as cache', 'cache, given back when needed', 'available: what programs can still get'],
    recognise: 'A tool reports a number and you cannot tell whether it is a problem. Usually the number is right and its name misleads.',
    see: 'The short answer first, then this machine’s own numbers and the pitfalls.',
    cannot: 'It describes this machine, read from /proc and /sys, not Linux in general.' },
  { id: 'distroproof', plate: 'III', name: 'The program that fails elsewhere', also: 'works on my machine, breaks on an older Ubuntu', href: '/tools/distroproof/', tool: 'distroproof', cmd: 'distroproof up',
    key: ['the target that fails', 'the closest target that passes', 'the difference that explains it'],
    recognise: 'Same binary, different result. Between two distributions, dozens of things differ: the C library, the kernel’s features, its policies.',
    see: 'Each target booted on its own kernel, and a failure compared to the closest pass.',
    cannot: 'It boots real virtual machines: the host needs QEMU, and KVM to be fast.' },
  { id: 'xpac', plate: 'IV', name: 'The cluttered machine', also: 'packages nobody remembers installing', href: '/tools/xpac/', tool: 'xpac', cmd: 'xpac list --provider apt --json',
    key: ['what you asked for', 'what came with it', 'what nobody can account for'],
    recognise: 'Years of installs across APT, Flatpak, Homebrew and others. Some you asked for, some came as dependencies, some nobody can explain.',
    see: 'Each package with its provider and why it is there, then a plan you read before anything changes.',
    cannot: 'Dependencies come from each provider’s own metadata, without one graph across providers.' },
  { id: 'aegis', plate: 'V', name: 'The stuttering window', also: 'typing lags while a compile runs', href: '/tools/aegis/', tool: 'Aegis', cmd: '', lab: true,
    key: ['the editor, waiting to wake up', 'the compile, holding every core', 'the core the editor gets back'],
    recognise: 'Every core is busy with a long job and the window you are using hesitates. The processor is shared fairly, so the editor waits its turn.',
    see: 'An experimental scheduler that wakes interactive tasks first. Ranked first of nine on one machine.',
    cannot: 'One machine, experimental, and 3 to 4% of throughput on a saturated server.' },
]

const entry = (e: (typeof entries)[number], i: number) => `
  <article class="entry${i % 2 ? ' flip' : ''}" id="${e.id}" aria-labelledby="${e.id}-name">
    <figure class="plate">${plates[e.id]}<figcaption><span class="pl">Plate ${e.plate}</span><ol>${e.key.map((k) => `<li>${k}</li>`).join('')}</ol></figcaption></figure>
    <div class="text">
      <h3 id="${e.id}-name">${e.name}</h3>
      <p class="also">Also seen as: ${e.also}</p>
      <h4>Recognise it</h4><p>${e.recognise}</p>
      <h4>Identify it with ${e.tool}${e.lab ? ' <span class="lab">experimental</span>' : ''}</h4><p>${e.see}</p>
      ${e.cmd ? `<p class="cmd"><code tabindex="0">${esc(e.cmd)}</code><button type="button" data-copy="${esc(e.cmd)}" aria-label="Copy: ${esc(e.cmd)}">Copy</button></p>` : ''}
      <h4>What it cannot tell you</h4><p>${e.cannot}</p>
      <p class="more"><a href="${e.href}">The ${e.tool} page</a></p>
    </div>
  </article>`

document.body.innerHTML = `${header('/lab/u/combo/')}
<main id="main">
  <section class="hero">
    <h1>Check it.</h1>
    <div class="hero-side">
      <p class="dek">Linux tools that answer one question each, and show how they got the answer. Every number on this page opens to its evidence.</p>
      <nav class="toc" aria-label="What are you seeing?"><p>What are you seeing?</p><ol>${entries.map((e) => `<li><a href="#${e.id}"><span class="nm">${e.name}</span><span class="dots" aria-hidden="true"></span><span class="tl">${e.tool}</span></a></li>`).join('')}</ol></nav>
    </div>
  </section>

  <ol class="claims" aria-label="Six claims and their evidence">${claims.map(claimCard).join('')}</ol>

  <section class="guide" aria-labelledby="guide-t">
    <header class="sec-head"><h2 id="guide-t">A field guide to your machine</h2><p>Five things you can observe on a Linux computer, how to recognise each, the tool that identifies it, and the limit that tool publishes.</p></header>
    ${entries.map(entry).join('')}
  </section>

  <section class="read" aria-labelledby="read-t">
    <header class="sec-head"><h2 id="read-t">How the numbers were checked</h2><p>The tools never link to each other. They meet through files and exit codes, and each crossing is a test that can fail.</p></header>
    <div class="read-body">
      <p>Before its release, Omniscient was installed on 33 different Linux systems by distroproof, another tool from the set. It reads the kernel directly, so each kernel version and each C library can break it in its own way.</p>
      ${targets()}
      <p>Omniscient returns the favour. During the chain, it follows every process ATFQ, xpac and envprobe start, from the kernel. None of them wrote a file, which is what their read-only promise says.</p>
      <p>The lab tools are measured the same way, and published with their costs. Aegis, an experimental scheduler, was ranked against Linux’s default and seven other sched_ext schedulers.</p>
      <figure class="fig">
        <div class="tabs" role="tablist" aria-label="Score">${metric.map((m, i) => `<button type="button" role="tab" id="t${i}" aria-selected="${i === 0}" aria-controls="rank" tabindex="${i === 0 ? 0 : -1}">${m}</button>`).join('')}</div>
        <div id="rank" role="tabpanel" aria-labelledby="t0">${ranking(0)}</div>
        <figcaption>Frozen campaigns of 24 November 2026, three rounds, one machine. Higher is better.</figcaption>
      </figure>
      <p><a href="/together/">Read every crossing and the chain that runs them</a></p>
    </div>
  </section>

  <section class="index" aria-labelledby="index-t">
    <h2 id="index-t">Eight tools</h2>
    <div class="scroll" role="region" aria-label="The eight tools" tabindex="0"><table>
      <thead><tr><th scope="col">Tool</th><th scope="col">Answers</th><th scope="col">State</th></tr></thead>
      <tbody>${tools.map((t, i) => `<tr${i > 3 ? ' class="wip"' : ''}><th scope="row"><a href="${t.id === 'omn' ? OMN : `/tools/${t.id}/`}">${t.name}</a></th><td>${t.line}</td><td>${i > 3 ? t.status : 'Released'}</td></tr>`).join('')}</tbody>
    </table></div>
  </section>
</main>
${footer()}`

wire('combo', (i) => { document.getElementById('rank')!.innerHTML = ranking(i) })
