// Direction 5, Friendly: warm and soft for people who don't live in a terminal.
// Centred hero with a conversation, pastel cards, an accordion of proofs, a timeline.
import './base.css'
import './friendly.css'
import { isTool, tools, claims, omnClaims, claimCard, lab, g, cmd, requestBars, versionsMini, planMini, hatchDefs, screen, notes, omn, experts, wire, targets, defects, memory, slope, player, videoOf } from '../clear/content.ts'

const BASE = '/lab/u/friendly/', OMN = `${BASE}omn/`
const head = `${hatchDefs}<a class="skip" href="#main">Skip to content</a>
<header class="top"><a class="mark" href="${BASE}"><span class="dot" aria-hidden="true"></span>devutils</a>
<nav aria-label="Main"><a href="${BASE}#tools">Tools</a><a href="/together/">How they are tested</a><a href="/contributions/">Contributions</a><a href="https://github.com/devutils-org">GitHub</a></nav></header>`
const foot = `<footer class="foot"><p>devutils makes free, open-source tools for Linux.</p><a href="https://github.com/devutils-org">Find us on GitHub</a></footer>`

function home() {
  const T = tools(OMN)
  const figs: Record<string, string> = { omn: requestBars(), atfq: memory(), distroproof: `<div class="drawing">${versionsMini()}</div>`, xpac: `<div class="drawing">${planMini()}</div>` }
  return `${head}<main id="main">
  <section class="hero">
    <i class="blob b1" aria-hidden="true"></i><i class="blob b2" aria-hidden="true"></i>
    <h1>Tools that show their work.</h1>
    <p class="lede">Each one answers a single question about your Linux computer, in plain words. And for every answer, it tells you how it knows.</p>
    <div class="chat" aria-label="Example conversation">
      <p class="msg me">My ${g('terminal', 'terminal')} says <b>1.1 GiB free</b>. Is my memory full?</p>
      <p class="msg them"><span class="who">ATFQ</span><b class="ans">No. 10.5 GiB are available.</b> Linux keeps spare memory busy as a ${g('cache', 'cache')} and gives it back when a program needs it. Watch “available”, not “free”.</p>
    </div>
    <p><a class="btn" href="#tools">Meet the tools</a></p>
  </section>

  <section class="wrap tools" id="tools" aria-labelledby="tools-t">
    <h2 id="tools-t">Four tools, each with one job</h2>
    <div class="cards">${T.map((t, i) => `
      <article class="card p${i}" aria-labelledby="n-${t.id}">
        <p class="chip">${t.ask}</p>
        <h3 id="n-${t.id}"><a href="${t.href}">${t.name}</a></h3>
        <p class="tline">${t.line}</p>
        <p>${t.body}</p>
        <div class="inset">${figs[t.id]}</div>
        ${cmd(t.c)}
      </article>`).join('')}</div>
  </section>

  <section class="wrap faq" aria-labelledby="faq-t">
    <h2 id="faq-t">Don’t take our word for it</h2>
    <p class="sub">Open any number to see how it was measured.</p>
    <ol class="claims">${claims(OMN).map((c) => claimCard(c)).join('')}</ol>
  </section>

  <section class="wrap timeline-s" aria-labelledby="tl-t">
    <h2 id="tl-t">The tools check each other</h2>
    <ol class="timeline">
      <li><span class="when">First</span><h3>distroproof tests Omniscient</h3><p>It installs Omniscient on 33 setups of Linux, old and new, each starting its own ${g('kernel', 'kernel')}.</p>${targets()}</li>
      <li><span class="when">Then</span><h3>The tests find what was broken</h3><p>27 bugs, all fixed before anyone downloaded it.</p>${defects()}</li>
      <li><span class="when">And back</span><h3>Omniscient checks the others</h3><p>It watches ATFQ and xpac while they run. Neither writes a single file, which is exactly what they promise.</p></li>
    </ol>
    <p class="center"><a href="/together/">Read how the tools test each other</a></p>
  </section>

  <section class="wrap next" aria-labelledby="nx-t">
    <h2 id="nx-t">Coming next</h2>
    <ul>${lab.map((l, i) => `<li class="${i === 0 ? 'big' : ''}"><h3><a href="${l.href}">${l.name}</a></h3><p>${l.body}</p>${i === 0 ? slope() : ''}<p class="soon">Not finished yet</p></li>`).join('')}</ul>
  </section>
</main>${foot}`
}

function tool() {
  const v = videoOf('omn')
  return `${head}<main id="main" class="tool">
  <section class="wrap t-hero">
    <p class="crumbs"><a href="${BASE}">Home</a> › <a href="${BASE}#tools">Tools</a> › Omniscient</p>
    <div class="t-card">
      <div>
        <p class="chip">Why is my program slow?</p>
        <h1>Omniscient</h1>
        <p class="tline">${omn.line}</p>
        <p class="lede">${omn.lede}</p>
        <ul class="pills"><li>Free</li><li>Open source</li><li>For Linux</li><li>Changes nothing</li></ul>
        <p class="cta"><a class="btn" href="#start">Try it</a><a href="#see">See what it shows</a></p>
      </div>
      ${v ? `<figure class="video">${player(v)}<figcaption>A 1-minute tour, narrated, with captions.</figcaption></figure>` : ''}
    </div>
  </section>

  <section class="wrap why" aria-labelledby="why-t">
    <h2 id="why-t">Slow, but slow how?</h2>
    <p class="sub">Three ${g('request', 'requests')} to the same test server. Same program, three different reasons to be slow. Times in ${g('ms', 'milliseconds')}.</p>
    <div class="why-card">${requestBars('big')}</div>
    <p class="punch">Each one needs a different fix. Omniscient tells you which.</p>
  </section>

  <section class="wrap see" id="see" aria-labelledby="see-t">
    <h2 id="see-t">The real screen, explained</h2>
    <p class="sub">What you see in the ${g('terminal', 'terminal')}. The yellow numbers match the notes.</p>
    <div class="screen-card">${screen()}</div>
    <ol class="notes">${notes.map(([, t, d]) => `<li><h3>${t}</h3><p>${d}</p></li>`).join('')}</ol>
  </section>

  <section class="wrap faq" aria-labelledby="tr-t">
    <h2 id="tr-t">Why you can trust it</h2>
    <ol class="claims">${omnClaims.map((c) => claimCard(c)).join('')}</ol>
  </section>

  <section class="wrap good" aria-labelledby="cant-t">
    <div class="good-card"><h2 id="cant-t">Good to know: what it can’t do</h2><ul>${omn.limits.map((l) => `<li>${l}</li>`).join('')}</ul></div>
  </section>

  <section class="wrap start" id="start" aria-labelledby="st-t">
    <h2 id="st-t">Try it in three steps</h2>
    <ol class="steps">${omn.steps.map((s) => `<li><h3>${s.t}</h3><p>${s.d}</p>${s.c ? cmd(s.c) : ''}</li>`).join('')}</ol>
    ${experts('For experts: the technical details')}
  </section>
</main>${foot}`
}

document.body.innerHTML = isTool() ? tool() : home()
wire('friendly')
