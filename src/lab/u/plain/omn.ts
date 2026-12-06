// Plain-language tool page: Omniscient, in three levels. Level 1 for anyone,
// level 2 the real output explained line by line, level 3 folded for experts.
import { header, footer, wire, g, cmd } from './shared.ts'
import { targets, defects, sources, familiesChart } from '../combo/charts.ts'
import { ansiToHtml } from '../../../omn/ansi.ts'
import { player, videoOf } from '../../videos.ts'
import request from '../../../omn/captures/request.ansi?raw'

const repo = 'https://github.com/devutils-org/omniscient'

// the real capture, with numbered marks placed on the lines the notes explain
const notes: [string, string, string][] = [
  ['300 requests served', 'The summary', 'The program answered 300 requests. A typical one took 2.18 ms; the slowest took 5.49 ms.'],
  ['its life by state', 'One line per request', 'The bar shows what the request was doing, from start to finish. The key at the bottom gives the colours: working on the processor, waiting for the network, waiting for the disk, or waiting for another part of the program (lock/sleep).'],
  ['disk 96.2%', 'In a word', 'The right-hand column says what each request spent most of its time on. Request a003 spent 96% of its time waiting for the disk: that is where to look.'],
  ['from its first byte in', 'Zoom on one request', 'Request a001 took 159 µs, from the moment it arrived to the moment it left.'],
  ['evidence', 'How it knows', 'Omniscient says what links each number to this request. Here, it is the network connection the request came in on.'],
  ['what sets it apart', 'What makes it different', 'Compared with the 299 others, this request waited 93 µs longer for the network.'],
]
let html = ansiToHtml(request)
notes.forEach(([s], i) => { const k = html.indexOf(s); if (k < 0) return; const at = html.lastIndexOf('\n', k) + 1; html = html.slice(0, at) + `<span class="mk" aria-hidden="true">${i + 1}</span>` + html.slice(at) })

const v = videoOf('omn')

document.body.innerHTML = `${header()}
<main id="main" class="tool">
  <nav class="crumbs" aria-label="Breadcrumb"><a href="/lab/u/plain/">Home</a> / <a href="/lab/u/plain/#questions">Why is my program slow?</a></nav>

  <section class="tool-hero">
    <div>
      <p class="tool-label">Omniscient</p>
      <h1>Find out why a program is slow.</h1>
      <p class="lede">Omniscient watches a program while it runs and shows where its time goes: working, or waiting for the disk, the network or another part of the program. For each number, it tells you how it knows.</p>
      <p class="hero-cta"><a class="btn" href="#start">Try it in three steps</a><a href="#see">See what it shows</a></p>
      <p class="facts-line">Free and open source. Linux only. It watches; it changes nothing.</p>
    </div>
    ${v ? `<figure class="video">${player(v)}<figcaption>Omniscient in ${v.length}, narrated, with captions.</figcaption></figure>` : ''}
  </section>

  <section class="when" aria-labelledby="when-t">
    <h2 id="when-t">Use it when</h2>
    <ul class="checks">
      <li>a command or a build takes longer than it should, and the processor isn’t even busy;</li>
      <li>a server answers quickly most of the time, but some ${g('request', 'requests')} are slow;</li>
      <li>you want to know if the slowness comes from your program, the disk or the network.</li>
    </ul>
  </section>

  <section class="explain" id="see" aria-labelledby="see-t">
    <h2 id="see-t">What you’ll see, explained</h2>
    <p class="lede-s">This is a real screen from Omniscient, in a ${g('terminal', 'terminal')}. The yellow numbers on the screen match the notes below it.</p>
    <figure class="screen">
      <div class="screen-scroll" tabindex="0" role="region" aria-label="Omniscient screen, scrolls sideways"><pre>${html}</pre></div>
      <figcaption>A test program answering 300 requests, recorded for Omniscient’s own tests. Times are in ${g('ms', 'milliseconds (ms) and microseconds (µs)')}.</figcaption>
    </figure>
    <ol class="notes">${notes.map(([, t, d]) => `<li><h3>${t}</h3><p>${d}</p></li>`).join('')}</ol>
  </section>

  <section class="diff" aria-labelledby="diff-t">
    <h2 id="diff-t">What makes it different</h2>
    <ul class="promises">
      <li><h3>It tells you how it knows</h3><p>Two events close in time are not proof that they are linked. Omniscient says which kind of evidence supports each link.</p></li>
      <li><h3>It tells you what it can’t see</h3><p>Not every computer allows every measurement. Omniscient lists what it can measure on yours, and the reason for anything it can’t.</p></li>
      <li><h3>It works on its own</h3><p>It reads directly from Linux. You don’t need to install other monitoring tools first.</p></li>
    </ul>
  </section>

  <section class="cant" aria-labelledby="cant-t">
    <h2 id="cant-t">What it can’t do</h2>
    <ul class="limits">
      <li>It can’t always tell which program used the graphics card. That depends on the card and its driver.</li>
      <li>It sees when a program writes a file, which is not the same as when the disk has finished saving it.</li>
      <li>Some measurements need extra permissions on your computer. Omniscient tells you which ones.</li>
      <li>It only runs on Linux.</li>
    </ul>
  </section>

  <section class="trust" aria-labelledby="tr-t">
    <h2 id="tr-t">Why you can trust it</h2>
    <p class="lede-s">Before its release, Omniscient was tested on 33 different setups of Linux, old and new. The tests found 27 bugs, and all were fixed.</p>
    <details class="deep">
      <summary>Show the test results</summary>
      <div class="deep-body">
        <p>Each test started its own ${g('distro', 'version of Linux')} with its own ${g('kernel', 'kernel')}, from 2018 to today.</p>
        ${targets()}
        ${defects()}
        <p>What Omniscient can measure depends on the computer. On Fedora it found 96 things it could measure; on Ubuntu 18.04, 36. For each one it couldn’t, it gave the reason, and those reasons matched a separate tool’s reading on all 21 setups where this was checked.</p>
        ${sources()}
      </div>
    </details>
  </section>

  <section class="start" id="start" aria-labelledby="st-t">
    <h2 id="st-t">Try it in three steps</h2>
    <ol class="steps">
      <li><h3>Install it</h3><p>Pick the download for your system in the <a href="${repo}/blob/main/docs/install.md">installation guide</a>.</p></li>
      <li><h3>See what your computer allows</h3><p>This lists what Omniscient can measure here, and why not for the rest.</p>${cmd('omn list')}</li>
      <li><h3>Watch your program</h3><p>Replace <code>./your-program</code> with the command you want to understand.</p>${cmd('omn top -- ./your-program')}</li>
    </ol>
  </section>

  <section class="experts" aria-labelledby="ex-t">
    <h2 id="ex-t">For experts</h2>
    <details class="deep">
      <summary>Technical details</summary>
      <div class="deep-body">
        <ul class="tech">
          <li>Sources: perf_event_open, eBPF, procfs, sysfs and netlink, read directly. No perf, bpftrace or bcc underneath.</li>
          <li>Evidence for each link: propagated identity, key, wake-up or timing.</li>
          <li>Runs can be recorded and replayed. Sessions are described in YAML, JSON or TOML.</li>
          <li>x86_64 archives for glibc 2.17+ and musl (Alpine). NVIDIA sources need dynamic loading, so the static build goes without them.</li>
          <li>Tested on Linux 4.15 to 7.2: 17 distro images, 5 variants, 3 emulated arm64 images, 8 rootless containers.</li>
        </ul>
        ${familiesChart()}
        <p><a href="${repo}">Source code and reference</a></p>
      </div>
    </details>
  </section>
</main>
${footer()}`
wire()
