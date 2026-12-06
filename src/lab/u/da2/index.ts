// Direction 9, Index: a Swiss archive. Light grey, a twelve-column grid, tiny
// mono labels, one big statement, white info cards. The tools are an index with
// numbered plates, the proofs a catalogue of cards.
import './base.css'
import './index.css'
import { isTool, tools, claims, omnClaims, claimCard, lab, g, cmd, requestBars, versionsMini, planMini, hatchDefs, screen, notes, omn, experts, wire, targets, defects, memory, slope, player, videoOf } from '../clear/content.ts'

const BASE = '/lab/u/index/', OMN = `${BASE}omn/`
const head = `${hatchDefs}<a class="skip" href="#main">Skip to content</a>
<header class="top">
  <div class="info"><a class="mark" href="${BASE}">devutils</a><p>Free, open-source tools for Linux</p></div>
  <nav aria-label="Main"><a href="${BASE}#tools">Tools</a><a href="/together/">How they are tested</a><a href="/contributions/">Contributions</a><a href="https://github.com/devutils-org">GitHub</a></nav>
  <p class="tag">Plain words.<br>Real numbers.</p>
  <p class="tag r">4 tools<br>4 in the lab</p>
</header>`
const foot = `<footer class="foot"><p>devutils</p><p>Free, open-source tools for Linux</p><a href="https://github.com/devutils-org">github.com/devutils-org</a><a href="#main">Back to top ↑</a></footer>`
const n2 = (i: number) => String(i).padStart(2, '0')

function home() {
  const T = tools(OMN)
  const figs: Record<string, string> = { omn: requestBars(), atfq: memory(), distroproof: `<div class="drawing">${versionsMini()}</div>`, xpac: `<div class="drawing">${planMini()}</div>` }
  return `${head}<main id="main">
  <section class="hero g12" aria-labelledby="h1">
    <h1 id="h1">Tools that show their work.</h1>
    <div class="card ex">
      <p class="lab">Example · memory</p>
      <p class="q">My ${g('terminal', 'terminal')} says 1.1 GiB free. Is my memory full?</p>
      <p class="a">No. 10.5 GiB are available.</p>
      <p class="why">Linux keeps spare memory busy as a ${g('cache', 'cache')} and gives it back when a program needs it. Watch “available”, not “free”.</p>
    </div>
    <p class="lede">Each one answers a single question about your Linux computer, in plain words. And for every answer, it tells you how it knows.</p>
  </section>

  <section class="idx" id="tools" aria-labelledby="tools-t">
    <div class="head g12"><p class="lab">01</p><h2 id="tools-t">Index of tools</h2><p class="lab r">4 entries</p></div>
    <div class="table" role="list">
      <p class="row th" aria-hidden="true"><span>No.</span><span>Name</span><span>Question</span><span>What it does</span><span>Try</span></p>
      ${T.map((t, i) => `<div class="row" role="listitem" aria-labelledby="n-${t.id}"><span class="no" aria-hidden="true">${n2(i + 1)}</span><h3 id="n-${t.id}"><a href="${t.href}">${t.name}</a></h3><p class="q">${t.ask}</p><p>${t.line} ${t.body}</p>${cmd(t.c)}</div>`).join('')}
    </div>
    <div class="plates">${T.map((t, i) => `<figure class="plate p${i}">${figs[t.id]}<figcaption class="lab">Fig. ${n2(i + 1)} — ${t.name}</figcaption></figure>`).join('')}</div>
  </section>

  <section class="cat" aria-labelledby="cat-t">
    <div class="head g12"><p class="lab">02</p><h2 id="cat-t">Don’t take our word for it</h2><p class="lab r">Open any number to see how it was measured</p></div>
    <ol class="claims">${claims(OMN).map((c) => claimCard(c)).join('')}</ol>
  </section>

  <section class="proc" aria-labelledby="pr-t">
    <div class="head g12"><p class="lab">03</p><h2 id="pr-t">The tools check each other</h2><p class="lab r"><a href="/together/">Read how →</a></p></div>
    <ol class="g12 steps3">
      <li><span class="big" aria-hidden="true">1</span><h3>distroproof tests Omniscient</h3><p>It installs Omniscient on 33 setups of Linux, old and new, each starting its own ${g('kernel', 'kernel')}.</p></li>
      <li><span class="big" aria-hidden="true">2</span><h3>The tests find what was broken</h3><p>27 bugs, all fixed before anyone downloaded it.</p></li>
      <li><span class="big" aria-hidden="true">3</span><h3>Omniscient checks the others</h3><p>It watches ATFQ and xpac while they run. Neither writes a single file, as they promise.</p></li>
    </ol>
    <div class="g12 pfigs"><div class="pf1">${targets()}</div><div class="pf2">${defects()}</div></div>
  </section>

  <section class="labx" aria-labelledby="lx-t">
    <div class="head g12"><p class="lab">04</p><h2 id="lx-t">In the lab</h2><p class="lab r">Not finished yet</p></div>
    <ul>${lab.map((l, i) => `<li><span class="no" aria-hidden="true">L${n2(i + 1)}</span><h3><a href="${l.href}">${l.name}</a></h3><p>${l.body}</p><span class="state">In progress</span>${i === 0 ? `<div class="lx-fig">${slope()}</div>` : ''}</li>`).join('')}</ul>
  </section>
</main>${foot}`
}

function tool() {
  const v = videoOf('omn')
  return `${head}<main id="main" class="tool">
  <section class="hero t-hero g12" aria-labelledby="t-h1">
    <p class="crumbs lab"><a href="${BASE}">Index</a> / <a href="${BASE}#tools">Tools</a> / 01</p>
    <h1 id="t-h1">Omniscient</h1>
    <div class="t-text"><p class="q">Why is my program slow?</p><p class="tline">${omn.line}</p><p>${omn.lede}</p>${cmd('omn top -- ./your-program')}</div>
    <dl class="card kv"><dt>Price</dt><dd>Free</dd><dt>Code</dt><dd>Open source</dd><dt>System</dt><dd>Linux</dd><dt>Effect</dt><dd>Watches, changes nothing</dd><dt>Install</dt><dd><a href="#start">Three steps</a></dd></dl>
    ${v ? `<figure class="plate vid">${player(v)}<figcaption class="lab">Fig. 00 — 1:09, narrated, with captions</figcaption></figure>` : ''}
  </section>

  <section class="why" aria-labelledby="why-t">
    <div class="head g12"><p class="lab">01</p><h2 id="why-t">Slow, but slow how?</h2><p class="lab r">Times in ${g('ms', 'milliseconds')}</p></div>
    <div class="g12 why-b"><p class="sub">Three ${g('request', 'requests')} to the same test server. Same program, three different reasons to be slow.</p><div class="plate rq">${requestBars('big')}</div><p class="punch">Each needs a different fix. Omniscient tells you which.</p></div>
  </section>

  <section class="see" id="see" aria-labelledby="see-t">
    <div class="head g12"><p class="lab">02</p><h2 id="see-t">The real screen, explained</h2><p class="lab r">The yellow numbers match the notes</p></div>
    <p class="sub">What you see in the ${g('terminal', 'terminal')}.</p>
    <figure class="plate">${screen()}<figcaption class="lab">Fig. 01 — one request opened</figcaption></figure>
    <ol class="notes">${notes.map(([, t, d]) => `<li><h3>${t}</h3><p>${d}</p></li>`).join('')}</ol>
  </section>

  <section class="cat" aria-labelledby="tr-t">
    <div class="head g12"><p class="lab">03</p><h2 id="tr-t">Why you can trust it</h2><p class="lab r">4 entries</p></div>
    <ol class="claims four">${omnClaims.map((c) => claimCard(c)).join('')}</ol>
  </section>

  <section class="cant" aria-labelledby="cant-t">
    <div class="head g12"><p class="lab">04</p><h2 id="cant-t">What it can’t do</h2><p class="lab r">3 limits</p></div>
    <ul class="table">${omn.limits.map((l, i) => `<li class="row lim"><span class="no" aria-hidden="true">${n2(i + 1)}</span><p>${l}</p></li>`).join('')}</ul>
  </section>

  <section class="start" id="start" aria-labelledby="st-t">
    <div class="head g12"><p class="lab">05</p><h2 id="st-t">Try it in three steps</h2><p class="lab r">3 steps</p></div>
    <ol class="g12 steps3">${omn.steps.map((s, i) => `<li><span class="big" aria-hidden="true">${i + 1}</span><h3>${s.t}</h3><p>${s.d}</p>${s.c ? cmd(s.c) : ''}</li>`).join('')}</ol>
    ${experts()}
  </section>
</main>${foot}`
}

document.body.innerHTML = isTool() ? tool() : home()
wire('index')
