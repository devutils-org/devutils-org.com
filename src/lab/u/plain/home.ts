// Plain-language landing: start from the visitor's question, answer in everyday
// words first, keep the technical detail one click away.
import { header, footer, wire, g, cmd } from './shared.ts'
import { defects, targets } from '../combo/charts.ts'

const OMN = '/lab/u/plain/omn/'
const questions = [
  { tool: 'Omniscient', href: OMN, q: 'Why is my program slow?',
    a: `Omniscient watches a program while it runs and shows where its time goes: working, or waiting for the disk, the network or another part of the program.`,
    see: 'Each task, with a bar showing what it was doing, and how sure each number is.' },
  { tool: 'ATFQ', href: '/tools/atfq/', q: 'What does this number on my computer mean?',
    a: `Ask ATFQ about memory, swap or an error message. It answers in plain words, with your computer’s own figures, and points out the usual traps.`,
    see: 'A short answer first, then your figures, then the traps.' },
  { tool: 'distroproof', href: '/tools/distroproof/', q: 'Will my program work on other versions of Linux?',
    a: `distroproof starts other versions of Linux for you, runs your program on each, and when one fails, tells you what is different there.`,
    see: 'Pass or fail for each version, and the likely cause of a failure.' },
  { tool: 'xpac', href: '/tools/xpac/', q: 'What is installed on my computer, and why?',
    a: `xpac lists every piece of software installed, where it came from and what needs it. To clean up, it shows you the plan first and waits for your yes.`,
    see: 'Your software, sorted by where it came from.' },
]

const lab = [
  ['Aegis', '/tools/aegis/', 'When your computer is busy with a long job, the window you type in can stutter. Aegis is an experiment that gives that window priority.'],
  ['VMAnyware', '/tools/vmanyware/', 'Create the same test computer again and again on your own home server, with a preview before anything is created.'],
  ['Archi-Bench', '/tools/archi-bench/', 'Compare two ways of building the same web application, under the same conditions.'],
  ['UI-UX-Bench', '/tools/ui-ux-bench/', 'Give the same design briefs to different AI design tools and compare the results.'],
]

document.body.innerHTML = `${header()}
<main id="main">
  <section class="hero">
    <h1>Understand what your Linux computer is doing.</h1>
    <p class="lede">Small, free tools that each answer one question, in plain words. They also tell you how they know, and when they can’t.</p>
    <p class="hero-cta"><a class="btn" href="#questions">Find the tool for your question</a><a href="#example">See an example first</a></p>
  </section>

  <section class="questions" id="questions" aria-labelledby="q-t">
    <h2 id="q-t">What do you want to know?</h2>
    <ul class="qs">${questions.map((x) => `
      <li><article class="q">
        <h3><a href="${x.href}">${x.q}</a></h3>
        <p>${x.a}</p>
        <p class="see"><strong>You’ll see:</strong> ${x.see}</p>
        <p class="tool-name">The tool: <a href="${x.href}">${x.tool}</a></p>
      </article></li>`).join('')}</ul>
  </section>

  <section class="example" id="example" aria-labelledby="ex-t">
    <h2 id="ex-t">An example: is my memory full?</h2>
    <div class="ba">
      <div class="before">
        <h3>Without the tool</h3>
        <p>You type <code>free -h</code> in the ${g('terminal', 'terminal')}. It says <strong>1.1 GiB free</strong> out of 15.5. It looks like your memory is almost full.</p>
      </div>
      <div class="after">
        <h3>With ATFQ</h3>
        <p><strong>No, it isn’t.</strong> 10.5 GiB are still available. Linux fills spare memory with a ${g('cache', 'cache')} and gives it back as soon as a program needs it. The number to watch is “available”, not “free”.</p>
        ${cmd('atfq free --why', 'Ask it yourself')}
      </div>
    </div>
    <p class="note">Real answer from ATFQ on a laptop. It only reads; it never changes anything.</p>
  </section>

  <section class="trust" aria-labelledby="t-t">
    <h2 id="t-t">Why you can trust the answers</h2>
    <ul class="promises">
      <li><h3>They say how they know</h3><p>Each number comes with where it came from. You can check it.</p></li>
      <li><h3>They say when they can’t answer</h3><p>If something can’t be measured on your computer, the tool tells you why instead of guessing.</p></li>
      <li><h3>They don’t change your computer</h3><p>Three of the four only read. The fourth, xpac, shows its plan and waits for your yes.</p></li>
      <li><h3>They test each other</h3><p>Before its release, Omniscient was tested on 33 different setups of Linux. 27 bugs were found and fixed.</p></li>
    </ul>
    <details class="deep">
      <summary>Show the details of that testing</summary>
      <div class="deep-body">
        <p>distroproof, one of the tools, ran Omniscient on each ${g('distro', 'version of Linux')}, each one starting its own ${g('kernel', 'kernel')}. A bug in a test counts as much as a bug in the tool: both can hide a problem.</p>
        ${targets()}
        ${defects()}
        <p>The other direction works too: Omniscient watched ATFQ, xpac and envprobe while they ran, and confirmed they wrote no file. <a href="/together/">Read how the tools test each other</a>.</p>
      </div>
    </details>
  </section>

  <section class="lab" aria-labelledby="l-t">
    <h2 id="l-t">Still being built</h2>
    <p class="lede-s">Four more tools, open to look at but not finished. Their pages say what works and what is still to prove.</p>
    <ul>${lab.map(([n, h, t]) => `<li><a href="${h}">${n}</a><p>${t}</p></li>`).join('')}</ul>
  </section>
</main>
${footer()}`
wire()
