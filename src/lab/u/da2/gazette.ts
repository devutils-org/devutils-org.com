// Direction 2, Gazette: a newspaper feature. Masthead, columns, rules, a lead
// story with a drop cap, numbers in a box, a long read with a pull quote.
import './base.css'
import './gazette.css'
import { isTool, tools, claims, omnClaims, claimCard, lab, g, cmd, requestBars, versionsMini, planMini, hatchDefs, screen, notes, omn, experts, wire, targets, defects, memory, slope, player, videoOf } from '../clear/content.ts'

const BASE = '/lab/u/gazette/', OMN = `${BASE}omn/`
const head = `${hatchDefs}<a class="skip" href="#main">Skip to content</a>
<header class="mast">
  <p class="mast-top"><span>Free tools for Linux</span><span>Open source</span><span>Sunday 6 December 2026</span></p>
  <a class="mast-name" href="${BASE}">devutils</a>
  <nav aria-label="Main"><a href="${BASE}#tools">The tools</a><a href="/together/">How they are tested</a><a href="/contributions/">Contributions</a><a href="https://github.com/devutils-org">GitHub</a></nav>
</header>`
const foot = `<footer class="foot"><p>devutils · free, open-source tools for Linux · <a href="https://github.com/devutils-org">github.com/devutils-org</a></p></footer>`

function home() {
  const T = tools(OMN)
  const figs: Record<string, string> = { omn: requestBars(), atfq: '', distroproof: `<div class="drawing">${versionsMini()}</div>`, xpac: `<div class="drawing">${planMini()}</div>` }
  return `${head}<main id="main" class="paper">
  <section class="lead">
    <p class="kicker">The idea</p>
    <h1>Tools that show their work</h1>
    <p class="standfirst">Each one answers a single question about your Linux computer, in plain words. And for every answer, it tells you how it knows.</p>
    <div class="lead-body">
      <article class="story-a">
        <h2 class="hed">Your memory is not full</h2>
        <p class="drop">Type <code>free -h</code> in the ${g('terminal', 'terminal')} of a busy laptop and it reports 1.1 GiB free, out of 15.5. It looks as if the computer is about to run out.</p>
        <p>It isn’t. Ask ATFQ the same question and it answers that 10.5 GiB are still available. Linux fills spare memory with a ${g('cache', 'cache')}, and hands it back the moment a program asks.</p>
        <p>The number to watch is “available”, not “free”. ATFQ says so in one line, then shows the figures it read from your own computer.</p>
        ${cmd('atfq free --why')}
      </article>
      <figure class="lead-fig">${memory()}</figure>
    </div>
  </section>

  <section class="edition" id="tools" aria-labelledby="ed-t">
    <h2 class="rule-h" id="ed-t"><span>The four tools</span></h2>
    <div class="cols">${T.map((t) => `
      <article class="col">
        <p class="kicker">${t.ask}</p>
        <h3><a href="${t.href}">${t.name}</a></h3>
        <p class="deck">${t.line}</p>
        ${figs[t.id] ? `<div class="col-fig">${figs[t.id]}</div>` : ''}
        <p>${t.body}</p>
        ${cmd(t.c)}
        <p class="jump"><a href="${t.href}">Continued on the ${t.name} page →</a></p>
      </article>`).join('')}</div>
  </section>

  <section class="numbers" aria-labelledby="num-t">
    <h2 class="rule-h" id="num-t"><span>By the numbers</span></h2>
    <p class="note-s">Every figure opens to show how it was measured.</p>
    <ol class="claims">${claims(OMN).map((c) => claimCard(c)).join('')}</ol>
  </section>

  <section class="longread" aria-labelledby="lr-t">
    <h2 class="rule-h" id="lr-t"><span>The tools check each other</span></h2>
    <div class="lr-cols">
      <p class="drop">Before its release, Omniscient was installed on 33 different setups of Linux by distroproof, another tool from the set. Each setup started its own ${g('kernel', 'kernel')}, from 2018 to today.</p>
      ${targets()}
      <p>The tests found 27 bugs. Thirteen were in Omniscient itself, fourteen in its tests. All were fixed before anyone downloaded it.</p>
      <blockquote><p>“A bug in a test matters too: it can hide a real problem.”</p></blockquote>
      ${defects()}
      <p>Then the roles swap. Omniscient watches ATFQ and xpac while they run, from the core of Linux. Neither writes a single file, which is exactly what they promise.</p>
      <p><a href="/together/">Read the full account of how the tools test each other</a></p>
    </div>
  </section>

  <section class="classifieds" aria-labelledby="cl-t">
    <h2 class="rule-h" id="cl-t"><span>Coming soon</span></h2>
    <ul>${lab.map((l, i) => `<li${i === 0 ? ' class="big"' : ''}><h3><a href="${l.href}">${l.name}</a></h3><p>${l.body}</p>${i === 0 ? slope() : ''}<p class="tag">In the lab</p></li>`).join('')}</ul>
  </section>
</main>${foot}`
}

function tool() {
  const v = videoOf('omn')
  return `${head}<main id="main" class="paper tool">
  <section class="lead">
    <p class="kicker"><a href="${BASE}#tools">The tools</a> · Omniscient</p>
    <h1>Omniscient finds out why a program is slow</h1>
    <p class="standfirst">${omn.lede}</p>
    <p class="byline">Free and open source · Linux · It watches; it changes nothing · <a href="#start">How to install it</a></p>
  </section>

  <section class="feature">
    <figure class="hero-fig">
      ${requestBars('big')}
      <figcaption><b>Slow, but slow how?</b> Three ${g('request', 'requests')} to the same test server, recorded by Omniscient. Same program, three different reasons to be slow, and three different fixes. Times in ${g('ms', 'milliseconds')}.</figcaption>
    </figure>
    <aside class="factbox" aria-labelledby="fb-t">
      <h2 id="fb-t">Why you can trust it</h2>
      <ol class="claims">${omnClaims.map((c) => claimCard(c)).join('')}</ol>
    </aside>
  </section>

  <section class="see" aria-labelledby="see-t">
    <h2 class="rule-h" id="see-t"><span>The real screen, explained</span></h2>
    <p class="note-s">What you see in the ${g('terminal', 'terminal')}. The yellow numbers match the notes.</p>
    ${screen()}
    <ol class="notes">${notes.map(([, t, d]) => `<li><h3>${t}</h3><p>${d}</p></li>`).join('')}</ol>
  </section>

  <section class="twin">
    <div class="caveats" aria-labelledby="cv-t">
      <h2 id="cv-t">What it can’t do</h2>
      <ul>${omn.limits.map((l) => `<li>${l}</li>`).join('')}</ul>
    </div>
    <div class="howto" id="start" aria-labelledby="st-t">
      <h2 id="st-t">How to try it</h2>
      <ol>${omn.steps.map((s) => `<li><h3>${s.t}</h3><p>${s.d}</p>${s.c ? cmd(s.c) : ''}</li>`).join('')}</ol>
    </div>
    ${v ? `<figure class="video">${player(v)}<figcaption>Omniscient in 1:09, narrated, with captions.</figcaption></figure>` : ''}
  </section>
  <section class="expert-s">${experts()}</section>
</main>${foot}`
}

document.body.innerHTML = isTool() ? tool() : home()
wire('gazette')
