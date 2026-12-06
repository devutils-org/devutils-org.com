// Universe 9, Zine: two riso inks overprinting, halftones, typewritten notes.
import './zine.css'
import { page, lab, switcher } from './common.ts'
import { contributions } from '../content.ts'

const twice = (t: string, cls = '') => `<span class="ov ${cls}"><span class="ov-pink" aria-hidden="true">${t}</span><span class="ov-blue">${t}</span></span>`

const four = [
  { id: 'atfq', name: 'ATFQ', q: 'What does this number mean?', note: 'answers with your machine’s own numbers. reads /proc and /sys, writes nothing.', tilt: -2 },
  { id: 'omn', name: 'Omniscient', q: 'Where did the time go?', note: 'reads the kernel directly. every number says how it was obtained, and what it lost.', tilt: 1.5 },
  { id: 'distroproof', name: 'distroproof', q: 'Will it run on that distro?', note: 'boots real VMs, one kernel each. a failure is compared to the closest pass.', tilt: -1 },
  { id: 'xpac', name: 'xpac', q: 'What is installed, and why?', note: 'reads 7 package providers. changes nothing without a plan you read first.', tilt: 2 },
]

document.body.innerHTML = `
<a class="skip" href="#main">Skip to content</a>
<header class="top"><a class="mark" href="/lab/u/zine/">devutils</a><nav aria-label="Main"><a href="/tools/">Tools</a><a href="/together/">How they fit</a><a href="/contributions/">Contributions</a><a href="https://github.com/devutils-org">GitHub</a></nav></header>
<main id="main">
  <section class="cover">
    <div class="blob b1" aria-hidden="true"></div><div class="blob b2" aria-hidden="true"></div>
    <h1>${twice('Small tools')}<br />${twice('for a big', 'indent')}<br />${twice('kernel.')}</h1>
    <p class="type">Eight Linux tools, made in the open. Each one answers one question and shows how it got the answer.</p>
  </section>

  <section class="inside" aria-labelledby="in-t">
    <h2 id="in-t">${twice('Inside')}</h2>
    <ul class="cuts">${four.map((t) => `
      <li style="--tilt:${t.tilt}deg"><a href="${page(t.id)}">
        <span class="tape" aria-hidden="true"></span>
        <span class="q">${t.q}</span>
        <strong>${t.name}</strong>
        <span class="note">${t.note}</span>
      </a></li>`).join('')}</ul>
  </section>

  <section class="loop" aria-labelledby="loop-t">
    <div class="loop-text">
      <h2 id="loop-t">${twice('They check each other')}</h2>
      <p class="type">no tool links to another. they meet through files and exit codes, and each crossing is a test that can fail.</p>
      <ul class="facts">
        <li><b>27</b> defects distroproof found in Omniscient, on 33 targets. all fixed.</li>
        <li><b>0</b> files written by ATFQ, xpac and envprobe, watched by Omniscient from the kernel.</li>
        <li><b>16</b> distro images xpac’s releases are installed on.</li>
      </ul>
      <a class="hand" href="/together/">how the chain runs</a>
    </div>
    <svg class="ring" viewBox="0 0 360 360" role="img" aria-labelledby="ring-t"><title id="ring-t">distroproof tests Omniscient, Omniscient watches ATFQ and xpac, distroproof installs xpac</title>
      <circle cx="180" cy="180" r="130" class="r-pink"/><circle cx="184" cy="176" r="130" class="r-blue"/>
      <g class="node"><circle cx="180" cy="50" r="48"/><text x="180" y="56">distroproof</text></g>
      <g class="node"><circle cx="300" cy="230" r="46"/><text x="300" y="236">Omniscient</text></g>
      <g class="node"><circle cx="60" cy="230" r="42"/><text x="60" y="236">xpac</text></g>
      <g class="node"><circle cx="180" cy="320" r="34"/><text x="180" y="326">ATFQ</text></g>
    </svg>
  </section>

  <section class="mat" aria-labelledby="mat-t">
    <h2 id="mat-t">${twice('Still on the cutting mat')}</h2>
    <p class="type">four more, in the open, not finished. their pages say what is measured and what is not.</p>
    <ol class="lab">${lab.map((t) => `<li><a href="${page(t.id)}"><strong>${t.name}</strong> <span>${t.line}</span> <em>${t.status.toLowerCase()}</em></a></li>`).join('')}</ol>
  </section>

  <section class="else" aria-labelledby="else-t">
    <h2 id="else-t">${twice('Meanwhile, upstream')}</h2>
    <ul>${contributions.map((c) => `<li><a href="/contributions/${c.slug}/"><span class="fig">${c.figure}</span><span class="who"><strong>${c.name}</strong> ${c.kind}</span><span class="what">${c.text}</span></a></li>`).join('')}</ul>
  </section>

  <section class="back">
    <p class="type">all of it is on github, MIT / Apache-2.0.</p>
    <a class="big" href="https://github.com/devutils-org">${twice('github.com/devutils-org')}</a>
  </section>
</main>`
switcher('zine')
