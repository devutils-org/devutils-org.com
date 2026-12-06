// Direction 10, Scrapbook: things made by hand. Crumpled lime paper, kraft, a
// heavy condensed face, handwritten notes, tape, stickers and ticket stubs.
import './base.css'
import './scrap.css'
import { isTool, tools, claims, omnClaims, claimCard, lab, g, cmd, requestBars, versionsMini, planMini, hatchDefs, screen, notes, omn, experts, wire, targets, defects, memory, slope, player, videoOf } from '../clear/content.ts'

const BASE = '/lab/u/scrap/', OMN = `${BASE}omn/`
const head = `${hatchDefs}<a class="skip" href="#main">Skip to content</a>
<header class="top"><a class="mark" href="${BASE}">devutils</a>
<nav aria-label="Main"><a href="${BASE}#tools">Tools</a><a href="/together/">How they are tested</a><a href="/contributions/">Contributions</a><a href="https://github.com/devutils-org">GitHub</a></nav></header>`
const foot = `<footer class="foot paper dark"><p class="foot-big">Free. Open source. <span>For Linux.</span></p><a href="https://github.com/devutils-org">github.com/devutils-org</a></footer>`

function home() {
  const T = tools(OMN)
  const figs: Record<string, string> = { omn: requestBars(), atfq: memory(), distroproof: `<div class="drawing">${versionsMini()}</div>`, xpac: `<div class="drawing">${planMini()}</div>` }
  return `<div class="paper lime hero-wrap">${head}
  <section class="hero wrap" aria-labelledby="h1">
    <h1 id="h1">Tools that show their work.</h1>
    <p class="lede">Each one answers a single question about your Linux computer, in plain words. And for every answer, it tells you how it knows.</p>
    <div class="notes-pair" aria-label="Example: is my memory full?">
      <div class="note n-old taped"><p class="small">My ${g('terminal', 'terminal')} says</p><p class="big"><s>1.1 GiB free</s></p><p class="small">Is my memory full?</p></div>
      <div class="note n-new taped"><p class="small">ATFQ says</p><p class="big">10.5 GiB available</p><p class="small">Linux keeps spare memory busy as a ${g('cache', 'cache')} and gives it back when a program needs it.</p></div>
      <p class="hand" aria-hidden="true">← this one counts</p>
    </div>
  </section>
  <div class="arc" aria-hidden="true"></div></div>
  <main id="main">
  <section class="paper kraft tools-s" id="tools" aria-labelledby="tools-t">
    <div class="wrap">
      <h2 id="tools-t">Four tools, one job each.</h2>
      <div class="board">${T.map((t, i) => `
        <article class="item taped i${i}" aria-labelledby="n-${t.id}">
          <p class="sticker">${t.ask}</p>
          <h3 id="n-${t.id}"><a href="${t.href}">${t.name}</a></h3>
          <p class="tline">${t.line}</p>
          <p>${t.body}</p>
          <div class="item-fig">${figs[t.id]}</div>
          ${cmd(t.c)}
        </article>`).join('')}</div>
    </div>
  </section>

  <section class="paper orange stubs" aria-labelledby="st-t">
    <div class="wrap">
      <h2 id="st-t">Don’t take our word for it.</h2>
      <p class="sub">Tear off a ticket: each number opens to show how it was measured.</p>
      <ol class="claims">${claims(OMN).map((c) => claimCard(c)).join('')}</ol>
    </div>
  </section>

  <section class="paper dark loop" aria-labelledby="lp-t">
    <div class="wrap">
      <h2 id="lp-t">The tools check each other.</h2>
      <ol class="chain">
        <li class="note taped"><h3>1. distroproof tests Omniscient</h3><p>It installs Omniscient on 33 setups of Linux, each starting its own ${g('kernel', 'kernel')}.</p></li>
        <li class="note taped"><h3>2. The tests find bugs</h3><p>27 of them, all fixed before anyone downloaded it.</p></li>
        <li class="note taped"><h3>3. Omniscient checks the others</h3><p>It watches ATFQ and xpac run. Neither writes a single file, as they promise.</p></li>
      </ol>
      <div class="loop-figs">${targets()}${defects()}</div>
      <p><a href="/together/">Read how the tools test each other →</a></p>
    </div>
  </section>

  <section class="paper lime bench" aria-labelledby="bn-t">
    <div class="wrap">
      <h2 id="bn-t">Still on the workbench.</h2>
      <ul>${lab.map((l, i) => `<li class="note${i === 0 ? ' first' : ''}"><h3><a href="${l.href}">${l.name}</a></h3><p>${l.body}</p>${i === 0 ? slope() : ''}<p class="wip">Not finished yet</p></li>`).join('')}</ul>
    </div>
  </section>
  </main>${foot}`
}

function tool() {
  const v = videoOf('omn')
  return `<div class="paper lime hero-wrap">${head}
  <section class="t-hero wrap" aria-labelledby="t-h1">
    <p class="crumbs"><a href="${BASE}">devutils</a> / <a href="${BASE}#tools">Tools</a></p>
    <h1 id="t-h1">Omniscient</h1>
    <div class="t-row">
      <div><p class="sticker">Why is my program slow?</p><p class="tline">${omn.line}</p><p class="lede">${omn.lede}</p>${cmd('omn top -- ./your-program')}<p class="facts">Free · Open source · For Linux · It changes nothing · <a href="#start">Install</a></p></div>
      ${v ? `<figure class="video polaroid taped">${player(v)}<figcaption>1:09, narrated, with captions.</figcaption></figure>` : ''}
    </div>
  </section>
  <div class="arc" aria-hidden="true"></div></div>
  <main id="main">
  <section class="paper kraft why" aria-labelledby="why-t">
    <div class="wrap">
      <h2 id="why-t">Slow, but slow how?</h2>
      <p class="sub">Three ${g('request', 'requests')} to the same test server. Same program, three different reasons to be slow. Times in ${g('ms', 'milliseconds')}.</p>
      <div class="sheet taped">${requestBars('big')}</div>
      <p class="hand big-hand">Each needs a different fix. Omniscient tells you which.</p>
    </div>
  </section>

  <section class="paper dark see" id="see" aria-labelledby="see-t">
    <div class="wrap">
      <h2 id="see-t">The real screen, explained.</h2>
      <p class="sub">What you see in the ${g('terminal', 'terminal')}. The yellow numbers match the notes.</p>
      <div class="taped screen-t">${screen()}</div>
      <ol class="notes">${notes.map(([, t, d]) => `<li><h3>${t}</h3><p>${d}</p></li>`).join('')}</ol>
    </div>
  </section>

  <section class="paper orange stubs" aria-labelledby="tr-t">
    <div class="wrap"><h2 id="tr-t">Why you can trust it.</h2><ol class="claims four">${omnClaims.map((c) => claimCard(c)).join('')}</ol></div>
  </section>

  <section class="paper kraft cant" aria-labelledby="cant-t">
    <div class="wrap"><div class="note taped postit"><h2 id="cant-t">Heads up: what it can’t do</h2><ul>${omn.limits.map((l) => `<li>${l}</li>`).join('')}</ul></div></div>
  </section>

  <section class="paper lime start" id="start" aria-labelledby="go-t">
    <div class="wrap"><h2 id="go-t">Try it in three steps.</h2>
      <ol class="steps">${omn.steps.map((s) => `<li class="note taped"><h3>${s.t}</h3><p>${s.d}</p>${s.c ? cmd(s.c) : ''}</li>`).join('')}</ol>
      ${experts()}
    </div>
  </section>
  </main>${foot}`
}

document.body.innerHTML = isTool() ? tool() : home()
wire('scrap')
