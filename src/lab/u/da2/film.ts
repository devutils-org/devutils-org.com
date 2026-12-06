// Direction 6, Film: a title sequence. Black and white, an extended display face
// that fills the width, subtitles for the example, chapters for the tools, the
// proofs as end credits and the loop as a storyboard.
import './base.css'
import './film.css'
import { isTool, tools, claims, omnClaims, claimCard, lab, g, cmd, requestBars, versionsMini, planMini, hatchDefs, screen, notes, omn, experts, wire, targets, defects, memory, slope, player, videoOf } from '../clear/content.ts'

const BASE = '/lab/u/film/', OMN = `${BASE}omn/`
const head = `${hatchDefs}<a class="skip" href="#main">Skip to content</a>
<header class="top"><nav aria-label="Main"><a href="${BASE}#tools">Tools</a><a href="/together/">How they are tested</a></nav><a class="mark" href="${BASE}">devutils</a><nav aria-label="More"><a href="/contributions/">Contributions</a><a href="https://github.com/devutils-org">GitHub</a></nav></header>`
const foot = `<footer class="foot"><p class="end" aria-hidden="true">devutils</p><div class="foot-row"><p>Free, open-source tools for Linux.</p><a href="https://github.com/devutils-org">( github.com/devutils-org )</a></div></footer>`
const tc = (i: number) => `00:0${i}:${String(12 + i * 17).padStart(2, '0')}`

function home() {
  const T = tools(OMN)
  const figs: Record<string, string> = { omn: requestBars(), atfq: memory(), distroproof: `<div class="drawing">${versionsMini()}</div>`, xpac: `<div class="drawing">${planMini()}</div>` }
  return `${head}<main id="main">
  <section class="hero" aria-labelledby="h1">
    <p class="giant" aria-hidden="true">devutils</p>
    <div class="hero-grid">
      <p class="label">A set of free tools for Linux</p>
      <h1 id="h1">Tools that show their work.</h1>
      <p class="lede">Each one answers a single question about your Linux computer, in plain words. And for every answer, it tells you how it knows.</p>
    </div>
    <figure class="scene" aria-labelledby="sc-t">
      <p class="label" id="sc-t">Scene 1 · Is my memory full?</p>
      <div class="still" aria-hidden="true"><span>1.1 GiB free</span></div>
      <p class="sub-line">— My ${g('terminal', 'terminal')} says 1.1 GiB free. Is my memory full?</p>
      <p class="sub-line ans">— No. 10.5 GiB are available.</p>
      <figcaption>ATFQ explains: Linux keeps spare memory busy as a ${g('cache', 'cache')} and gives it back when a program needs it.</figcaption>
    </figure>
  </section>

  <h2 class="sr" id="tools">The four tools</h2>
  ${T.map((t, i) => `
  <section class="chapter ${i % 2 ? 'flip' : ''}" aria-labelledby="n-${t.id}">
    <p class="label row"><span>Chapter 0${i + 1}</span><span aria-hidden="true">${tc(i)}</span></p>
    <h3 class="cname" id="n-${t.id}" style="--len:${Math.max(t.name.length, 5)}"><a href="${t.href}">${t.name}</a></h3>
    <div class="ch-grid">
      <p class="ask">${t.ask}</p>
      <div class="ch-text"><p class="tline">${t.line}</p><p>${t.body}</p>${cmd(t.c)}<p><a class="bracket" href="${t.href}">( About ${t.name} )</a></p></div>
      <div class="ch-fig">${figs[t.id]}</div>
    </div>
  </section>`).join('')}

  <section class="credits" aria-labelledby="cr-t">
    <p class="label">End credits</p>
    <h2 id="cr-t">Don’t take our word for it.</h2>
    <p class="sub">Every number opens to show how it was measured.</p>
    <ol class="claims">${claims(OMN).map((c) => claimCard(c)).join('')}</ol>
  </section>

  <section class="board" aria-labelledby="bd-t">
    <p class="label">Storyboard</p>
    <h2 id="bd-t">The tools check each other.</h2>
    <ol class="frames">
      <li><div class="frame" aria-hidden="true"><b>33</b></div><h3>distroproof tests Omniscient</h3><p>It installs Omniscient on 33 setups of Linux, each starting its own ${g('kernel', 'kernel')}.</p></li>
      <li><div class="frame" aria-hidden="true"><b>27</b></div><h3>The tests find bugs</h3><p>27 of them, all fixed before anyone downloaded it.</p></li>
      <li><div class="frame" aria-hidden="true"><b>0</b></div><h3>Omniscient checks the others</h3><p>It watches ATFQ and xpac run. Neither writes a single file, as they promise.</p></li>
    </ol>
    <div class="board-figs">${targets()}${defects()}</div>
    <p><a class="bracket" href="/together/">( Read how the tools test each other )</a></p>
  </section>

  <section class="soon" aria-labelledby="so-t">
    <p class="label">Coming soon</p>
    <h2 id="so-t">In the lab.</h2>
    <ul>${lab.map((l, i) => `<li class="${i === 0 ? 'first' : ''}"><p class="label">In production</p><h3><a href="${l.href}">${l.name}</a></h3><p>${l.body}</p>${i === 0 ? slope() : ''}</li>`).join('')}</ul>
  </section>
</main>${foot}`
}

function tool() {
  const v = videoOf('omn')
  return `${head}<main id="main" class="tool">
  <section class="hero t-hero" aria-labelledby="t-h1">
    <p class="crumbs label"><a href="${BASE}">devutils</a> / <a href="${BASE}#tools">Tools</a></p>
    <h1 class="giant" id="t-h1">Omniscient</h1>
    <div class="t-grid">
      <p class="label">Why is my program slow?</p>
      <div><p class="tline">${omn.line}</p><p class="lede">${omn.lede}</p>${cmd('omn top -- ./your-program')}<p class="label facts">Free · Open source · Linux · Changes nothing · <a href="#start">( Install )</a></p></div>
      ${v ? `<figure class="video">${player(v)}<figcaption class="label">Trailer · 1:09 · narrated, with captions</figcaption></figure>` : ''}
    </div>
  </section>

  <section class="chapter why" aria-labelledby="why-t">
    <p class="label row"><span>Scene 1</span><span aria-hidden="true">00:01:09</span></p>
    <h2 id="why-t">Slow, but slow how?</h2>
    <p class="sub">Three ${g('request', 'requests')} to the same test server. Same program, three different reasons to be slow. Times in ${g('ms', 'milliseconds')}.</p>
    ${requestBars('big')}
    <p class="sub-line ans">— Each needs a different fix. Omniscient tells you which.</p>
  </section>

  <section class="chapter see" id="see" aria-labelledby="see-t">
    <p class="label row"><span>Scene 2</span><span aria-hidden="true">00:02:46</span></p>
    <h2 id="see-t">The real screen, explained.</h2>
    <p class="sub">What you see in the ${g('terminal', 'terminal')}. The yellow numbers match the notes.</p>
    ${screen()}
    <ol class="notes">${notes.map(([, t, d]) => `<li><h3>${t}</h3><p>${d}</p></li>`).join('')}</ol>
  </section>

  <section class="credits" aria-labelledby="tr-t">
    <p class="label">Credits</p>
    <h2 id="tr-t">Why you can trust it.</h2>
    <ol class="claims">${omnClaims.map((c) => claimCard(c)).join('')}</ol>
  </section>

  <section class="chapter cant" aria-labelledby="cant-t">
    <p class="label row"><span>Disclaimer</span></p>
    <h2 id="cant-t">What it can’t do.</h2>
    <ul>${omn.limits.map((l) => `<li>${l}</li>`).join('')}</ul>
  </section>

  <section class="board" id="start" aria-labelledby="st-t">
    <p class="label">Storyboard</p>
    <h2 id="st-t">Try it in three steps.</h2>
    <ol class="frames steps">${omn.steps.map((s, i) => `<li><div class="frame" aria-hidden="true"><b>${i + 1}</b></div><h3>${s.t}</h3><p>${s.d}</p>${s.c ? cmd(s.c) : ''}</li>`).join('')}</ol>
    ${experts()}
  </section>
</main>${foot}`
}

document.body.innerHTML = isTool() ? tool() : home()
wire('film')
