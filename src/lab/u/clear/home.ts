// Landing: tool name first, plain words, and sections that each have their own shape.
import { header, footer, wire, g, cmd, claimCard, OMN, requestBars, memoryMini, versionsMini, planMini, type Claim } from './shared.ts'
import { targets, defects, memory, slope, sources } from '../combo/charts.ts'

const tools = [
  { id: 'omn', name: 'Omniscient', href: OMN, fig: requestBars(), c: 'omn top -- ./your-program',
    line: 'Finds out why a program is slow.',
    body: 'It watches a program while it runs and shows where its time goes: working, or waiting for the disk, the network or another part of the program.' },
  { id: 'atfq', name: 'ATFQ', href: '/tools/atfq/', fig: memoryMini(), c: 'atfq free --why',
    line: 'Explains the numbers your computer shows.',
    body: 'Ask about memory, swap or an error message. It answers in plain words, with your computer’s own figures, and points out the usual traps.' },
  { id: 'distroproof', name: 'distroproof', href: '/tools/distroproof/', fig: versionsMini(), c: 'distroproof up',
    line: 'Checks your program on other versions of Linux.',
    body: 'It starts each version for you and runs your program on it. When one fails, it tells you what is different there.' },
  { id: 'xpac', name: 'xpac', href: '/tools/xpac/', fig: planMini(), c: 'xpac why apt:curl:amd64',
    line: 'Shows what is installed on your computer, and why.',
    body: 'Every piece of software, where it came from and what needs it. To clean up, it writes a plan and waits for your yes.' },
]

const claims: Claim[] = [
  { size: 'xl', n: '27', claim: 'bugs found in Omniscient before its release.', fig: defects(), tool: ['Omniscient', OMN],
    how: 'distroproof installed Omniscient on 33 different setups of Linux, old and new, and ran its tests on each.', more: '13 bugs were in the tool and 14 in its tests. A bug in a test matters too: it can hide a real problem. All were fixed.' },
  { size: 'l', n: '10.5', unit: 'GiB', claim: 'still available on a laptop where “free” says 1.1.', fig: memory(), tool: ['ATFQ', '/tools/atfq/'],
    how: 'Linux uses spare memory to keep files ready, and gives it back the moment a program asks.', more: 'ATFQ’s summary must match what Linux itself reports, to the byte, on every test machine.' },
  { size: 'l', n: '0', claim: 'files written by the tools that promise only to read.', tool: ['ATFQ', '/tools/atfq/'],
    how: 'Omniscient watched ATFQ, xpac and a helper tool while they ran, from the core of Linux.', more: 'None of them created, changed or removed a file. The check runs again every time the tools are tested together.' },
  { size: 'm', n: '65', claim: 'differences between two versions of Ubuntu. One of them broke the program.', tool: ['distroproof', '/tools/distroproof/'],
    how: 'distroproof compared Ubuntu 18.04, where the program failed, with 22.04, where it worked.', more: 'It pointed to the cause: a file the program reads from the kernel is missing on 18.04.' },
  { size: 'm', n: '96', claim: 'things Omniscient can measure on Fedora. Same program on an old Ubuntu: 36.', fig: sources(), tool: ['Omniscient', OMN],
    how: 'Each computer allows different measurements. Omniscient checks what yours allows.', more: 'For each thing it can’t measure, it says why. Those reasons matched a separate tool on all 21 setups where this was checked.' },
  { size: 'm', n: '106×', claim: 'shorter waits for the window you type in, during a big compile.', fig: slope(), tool: ['Aegis', '/tools/aegis/'],
    how: 'Aegis is an experiment that gives the window you use priority over long background jobs.', more: 'Measured on one machine. It costs 3 to 4% of speed on a fully loaded server. Still in the lab.' },
]

// how the tools check each other, drawn
const loop = `<svg viewBox="0 0 560 420" role="img"><title>distroproof installs Omniscient, ATFQ and xpac on many versions of Linux. Omniscient watches ATFQ and xpac run and checks they write no file.</title>
  <defs><marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto"><path d="M0 0 L10 5 L0 10z" class="ar"/></marker></defs>
  <g class="node"><rect x="190" y="10" width="180" height="64" rx="32"/><text x="280" y="49" text-anchor="middle">distroproof</text></g>
  <g class="node"><rect x="10" y="300" width="200" height="64" rx="32"/><text x="110" y="339" text-anchor="middle">Omniscient</text></g>
  <g class="node"><rect x="350" y="300" width="200" height="64" rx="32"/><text x="450" y="339" text-anchor="middle">ATFQ · xpac</text></g>
  <path d="M230 78 C 170 150, 130 220, 116 294" class="edge" marker-end="url(#ar)"/>
  <path d="M330 78 C 390 150, 430 220, 444 294" class="edge" marker-end="url(#ar)"/>
  <path d="M214 332 L 344 332" class="edge" marker-end="url(#ar)"/>
  <text x="44" y="170" class="edge-l">1 · installs it on</text><text x="44" y="192" class="edge-l">33 setups of Linux</text>
  <text x="400" y="170" class="edge-l">installs them on</text><text x="400" y="192" class="edge-l">every version</text>
  <text x="279" y="396" class="edge-l" text-anchor="middle">2 · watches them run:</text><text x="279" y="416" class="edge-l" text-anchor="middle">no file written</text></svg>`

const lab = [
  ['VMAnyware', '/tools/vmanyware/', 'Create the same test computer again and again on your home server, with a preview first.'],
  ['Archi-Bench', '/tools/archi-bench/', 'Compare two ways of building the same web application, under the same conditions.'],
  ['UI-UX-Bench', '/tools/ui-ux-bench/', 'Give the same design briefs to different AI design tools and compare the results.'],
]

document.body.innerHTML = `${header()}
<main id="main">
  <section class="hero wrap">
    <div class="hero-text">
      <p class="kicker">Free tools for Linux</p>
      <h1>Tools that show their work.</h1>
      <p class="lede">Each one answers a single question about your computer, in plain words. And for every answer, it tells you how it knows.</p>
    </div>
    <aside class="slip" aria-label="An example">
      <p class="slip-k">Example: is my memory full?</p>
      <p class="slip-q">The ${g('terminal', 'terminal')} says</p>
      <p class="slip-old"><s>1.1 GiB free</s></p>
      <p class="slip-q">ATFQ says</p>
      <p class="slip-new">10.5 GiB available</p>
      <p class="slip-why">Linux keeps spare memory busy as a ${g('cache', 'cache')}, and gives it back when a program needs it.</p>
    </aside>
  </section>

  <section class="ledger wrap" id="tools" aria-labelledby="tools-t">
    <h2 id="tools-t" class="side-title">Four tools,<br>four questions</h2>
    <ol class="rows">${tools.map((t, i) => `
      <li class="row">
        <span class="num" aria-hidden="true">0${i + 1}</span>
        <div class="row-name"><h3><a href="${t.href}">${t.name}</a></h3><p class="line">${t.line}</p></div>
        <div class="row-body"><p>${t.body}</p>${cmd(t.c)}<p class="more"><a href="${t.href}">More about ${t.name}</a></p></div>
        <figure class="row-fig fig-${t.id}">${t.fig}</figure>
      </li>`).join('')}</ol>
  </section>

  <section class="wall band dark" aria-labelledby="wall-t">
    <div class="wrap">
      <header class="wall-head"><h2 id="wall-t">Don’t take our word for it.</h2><p>Every number below opens to show how it was measured.</p></header>
      <ol class="claims">${claims.map(claimCard).join('')}</ol>
    </div>
  </section>

  <section class="story wrap" aria-labelledby="story-t">
    <div class="story-fig">${loop}</div>
    <div class="story-text">
      <h2 id="story-t">The tools check each other</h2>
      <ol class="beats">
        <li><h3>distroproof tests Omniscient</h3><p>Before its release, Omniscient was installed on 33 setups of Linux, each one starting its own ${g('kernel', 'kernel')}.</p>${targets()}</li>
        <li><h3>The tests find what was broken</h3><p>27 bugs, all fixed before anyone downloaded it.</p>${defects()}</li>
        <li><h3>Omniscient checks the others</h3><p>It watches ATFQ and xpac while they run. Neither writes a file, which is exactly what they promise.</p></li>
      </ol>
      <p class="more"><a href="/together/">Read how the tools test each other</a></p>
    </div>
  </section>

  <section class="bench band grid-paper" aria-labelledby="bench-t">
    <div class="wrap">
      <h2 id="bench-t">On the workbench</h2>
      <p class="lede-s">Four more tools, open to look at but not finished.</p>
      <div class="bench-grid">
        <article class="note big">
          <h3><a href="/tools/aegis/">Aegis</a></h3>
          <p>When your computer is busy with a long job, the window you type in can stutter. Aegis is an experiment that gives that window priority.</p>
          ${slope()}
        </article>
        ${lab.map(([n, h, t], i) => `<article class="note tilt-${i}"><h3><a href="${h}">${n}</a></h3><p>${t}</p></article>`).join('')}
      </div>
    </div>
  </section>
</main>
${footer()}`
wire()
