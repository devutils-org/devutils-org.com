// Omniscient, tool name first, plain words, each section its own shape.
import { header, footer, wire, g, cmd, claimCard, requestBars, type Claim } from './shared.ts'
import { targets, defects, sources, familiesChart } from '../combo/charts.ts'
import { ansiToHtml } from '../../../omn/ansi.ts'
import { player, videoOf } from '../../videos.ts'
import request from '../../../omn/captures/request.ansi?raw'

const repo = 'https://github.com/devutils-org/omniscient'

const notes: [string, string, string][] = [
  ['300 requests served', 'The summary', 'The program answered 300 requests. A typical one took 2.18 ms; the slowest, 5.49 ms.'],
  ['its life by state', 'One line per request', 'The bar shows what the request was doing from start to finish. The colours: working, waiting for the network, waiting for the disk, or waiting for another part of the program (lock/sleep).'],
  ['disk 96.2%', 'In a word', 'The right-hand column sums it up. Request a003 spent 96% of its time waiting for the disk: that is where to look.'],
  ['from its first byte in', 'Zoom on one request', 'Request a001 took 159 µs, from the moment it arrived to the moment it left.'],
  ['evidence', 'How it knows', 'What links each number to this request. Here, the network connection the request came in on.'],
  ['what sets it apart', 'What makes it different', 'Compared with the 299 others, this one waited 93 µs longer for the network.'],
]
let screen = ansiToHtml(request)
notes.forEach(([s], i) => { const k = screen.indexOf(s); if (k < 0) return; const at = screen.lastIndexOf('\n', k) + 1; screen = screen.slice(0, at) + `<span class="mk" aria-hidden="true">${i + 1}</span>` + screen.slice(at) })

const claims: Claim[] = [
  { size: 'l', n: '33', claim: 'setups of Linux it was tested on before its release, old and new.', fig: targets(),
    how: 'distroproof, another tool from the set, started each one with its own kernel and ran Omniscient’s tests there.', more: 'From Linux 4.15 to 7.2, on 17 versions of Linux, 5 variants, 3 for ARM processors and 8 containers.' },
  { size: 'l', n: '27', claim: 'bugs found by those tests. All fixed.', fig: defects(),
    how: '13 were in Omniscient itself, 14 in its tests.', more: 'A test that is wrong can hide a real problem, so those count too.' },
  { size: 'm', n: '96', claim: 'things it can measure on Fedora. On an old Ubuntu: 36.', fig: sources(),
    how: 'Each computer allows different measurements, depending on its version and settings.', more: 'Omniscient checks what yours allows, and for each thing it can’t measure, it says why.' },
  { size: 'm', n: '21', claim: 'setups where its reasons for not measuring were checked by a separate tool. They matched on every one.',
    how: 'envprobe, a separate tool, reads the same computer its own way.', more: 'When Omniscient says “I can’t measure this, because…”, the reason is not a guess.' },
]

const v = videoOf('omn')

document.body.innerHTML = `${header()}
<main id="main" class="tool">
  <section class="t-hero wrap">
    <nav class="crumbs" aria-label="Breadcrumb"><a href="/lab/u/clear/">devutils</a> / <a href="/lab/u/clear/#tools">Tools</a></nav>
    <h1 class="giant">Omniscient</h1>
    <div class="t-hero-grid">
      <div>
        <p class="t-line">Finds out why a program is slow.</p>
        <p class="lede">It watches a program while it runs and shows where its time goes: working, or waiting for the disk, the network or another part of the program. For each number, it tells you how it knows.</p>
        ${cmd('omn top -- ./your-program')}
        <p class="facts">Free and open source · Linux · It watches; it changes nothing · <a href="#start">Install</a></p>
      </div>
      ${v ? `<figure class="video">${player(v)}<figcaption>${v.length}, narrated, with captions.</figcaption></figure>` : ''}
    </div>
  </section>

  <section class="why band ochre" aria-labelledby="why-t">
    <div class="wrap">
      <h2 id="why-t">Slow, but slow how?</h2>
      <p class="lede-s">Three ${g('request', 'requests')} to the same test server, recorded by Omniscient. Same program, three different reasons to be slow.</p>
      <figure class="why-fig">${requestBars(true)}<figcaption>Bar length is time, up to 5.49 ms. The coloured part is what the request was mostly waiting for. Times in ${g('ms', 'milliseconds')}.</figcaption></figure>
      <p class="why-punch">Each one needs a different fix. Omniscient tells you which.</p>
    </div>
  </section>

  <section class="screen-sec band dark" id="see" aria-labelledby="see-t">
    <div class="wrap">
      <h2 id="see-t">The real screen, explained</h2>
      <p class="lede-s">What you see in the ${g('terminal', 'terminal')}. The yellow numbers match the notes.</p>
      <div class="screen-grid">
        <figure class="screen"><div class="screen-scroll" tabindex="0" role="region" aria-label="Omniscient screen, scrolls sideways"><pre>${screen}</pre></div></figure>
        <ol class="notes">${notes.map(([, t, d]) => `<li><h3>${t}</h3><p>${d}</p></li>`).join('')}</ol>
      </div>
    </div>
  </section>

  <section class="proof wrap" aria-labelledby="proof-t">
    <h2 id="proof-t" class="side-title">Why you<br>can trust it</h2>
    <ol class="claims light">${claims.map(claimCard).join('')}</ol>
  </section>

  <section class="cant band grid-paper" aria-labelledby="cant-t">
    <div class="wrap cant-grid">
      <h2 id="cant-t">What it can’t do</h2>
      <ul class="xs">
        <li>Always tell which program used the graphics card. That depends on the card and its driver.</li>
        <li>Tell when the disk has finished saving a file. It sees when a program writes it, which comes earlier.</li>
        <li>Run on Windows or macOS. It is for Linux only.</li>
      </ul>
    </div>
  </section>

  <section class="start wrap" id="start" aria-labelledby="st-t">
    <h2 id="st-t">Try it in three steps</h2>
    <ol class="track">
      <li><span class="dot" aria-hidden="true">1</span><h3>Install it</h3><p>Pick the download for your system in the <a href="${repo}/blob/main/docs/install.md">installation guide</a>.</p></li>
      <li><span class="dot" aria-hidden="true">2</span><h3>See what your computer allows</h3><p>A list of what it can measure here, and why not for the rest.</p>${cmd('omn list')}</li>
      <li><span class="dot" aria-hidden="true">3</span><h3>Watch your program</h3><p>Put your own command in place of <code>./your-program</code>.</p>${cmd('omn top -- ./your-program')}</li>
    </ol>
  </section>

  <section class="experts wrap" aria-labelledby="ex-t">
    <details class="deep">
      <summary><h2 id="ex-t">For experts: technical details</h2></summary>
      <div class="deep-body">
        <ul class="tech">
          <li>Sources: perf_event_open, eBPF, procfs, sysfs and netlink, read directly. No perf, bpftrace or bcc underneath.</li>
          <li>Evidence for each link: propagated identity, key, wake-up or timing.</li>
          <li>Runs can be recorded and replayed. Sessions are described in YAML, JSON or TOML.</li>
          <li>x86_64 archives for glibc 2.17+ and musl. NVIDIA sources need dynamic loading, so the static build goes without them.</li>
          <li>arm64 targets were emulated. eBPF sources need the matching capabilities.</li>
        </ul>
        ${familiesChart()}
        <p><a href="${repo}">Source code and reference</a></p>
      </div>
    </details>
  </section>
</main>
${footer()}`
wire()
