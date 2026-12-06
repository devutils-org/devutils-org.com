// Direction 3, Poster: full-bleed colour blocks, huge type, round stickers.
// Each tool gets its own colour and its own layout.
import './base.css'
import './poster.css'
import { isTool, tools, claims, omnClaims, claimCard, lab, g, cmd, requestBars, versionsMini, planMini, hatchDefs, screen, notes, omn, experts, wire, targets, defects, memory, slope, player, videoOf } from '../clear/content.ts'

const BASE = '/lab/u/poster/', OMN = `${BASE}omn/`
const head = (cls = '') => `${hatchDefs}<a class="skip" href="#main">Skip to content</a>
<header class="top ${cls}"><a class="mark" href="${BASE}">devutils</a>
<nav aria-label="Main"><a href="${BASE}#tools">Tools</a><a href="/together/">How they are tested</a><a href="/contributions/">Contributions</a><a href="https://github.com/devutils-org">GitHub</a></nav></header>`
const foot = `<footer class="foot"><p class="foot-big">Free. Open source. For Linux.</p><a href="https://github.com/devutils-org">github.com/devutils-org</a></footer>`

function home() {
  const T = tools(OMN)
  const figs: Record<string, string> = { omn: requestBars(), atfq: memory(), distroproof: `<div class="drawing">${versionsMini()}</div>`, xpac: `<div class="drawing">${planMini()}</div>` }
  const colours = ['cobalt', 'lemon', 'mint', 'ink']
  return `<div class="block tomato">${head()}
  <section class="hero wrap" aria-labelledby="h1">
    <h1 id="h1">Tools that show their work.</h1>
    <p class="sticker s-hero" aria-hidden="true">Plain words.<br>Real numbers.</p>
    <div class="hero-row">
      <p class="lede">Each one answers a single question about your Linux computer, in plain words. And for every answer, it tells you how it knows.</p>
      <div class="bubbles" aria-label="Example: is my memory full?">
        <p class="bubble b-old"><span>The ${g('terminal', 'terminal')} says</span><s>1.1 GiB free</s></p>
        <p class="bubble b-new"><span>ATFQ says</span>10.5 GiB available</p>
        <p class="bubble-why">Linux keeps spare memory busy as a ${g('cache', 'cache')}, and gives it back when a program needs it.</p>
      </div>
    </div>
  </section></div>
  <main id="main">
  <h2 class="sr" id="tools">The four tools</h2>
  ${T.map((t, i) => `
  <section class="block ${colours[i]} tool-b v${i}" aria-labelledby="n-${t.id}">
    <div class="wrap tb">
      <p class="sticker s-q">${t.ask}</p>
      <h3 id="n-${t.id}" class="tname"><a href="${t.href}">${t.name}</a></h3>
      <div class="tb-text"><p class="tline">${t.line}</p><p>${t.body}</p>${cmd(t.c)}<p class="more"><a href="${t.href}">More about ${t.name} →</a></p></div>
      <div class="tb-fig">${figs[t.id]}</div>
    </div>
  </section>`).join('')}

  <section class="block paper wall" aria-labelledby="wall-t">
    <div class="wrap">
      <h2 id="wall-t">Don’t take our word for it.</h2>
      <p class="sub">Tap a number to see how it was measured.</p>
      <ol class="claims">${claims(OMN).map((c, i) => claimCard(c, `c${i}`)).join('')}</ol>
    </div>
  </section>

  <section class="block lemon story" aria-labelledby="st-t">
    <div class="wrap">
      <h2 id="st-t">The tools check each other.</h2>
      <ol class="chain">
        <li><b>distroproof</b> installs Omniscient on 33 setups of Linux, each with its own ${g('kernel', 'kernel')}.</li>
        <li><b>27 bugs</b> found by the tests. All fixed before release.</li>
        <li><b>Omniscient</b> watches ATFQ and xpac run. Not one file written.</li>
      </ol>
      <div class="story-figs">${targets()}${defects()}</div>
      <p class="more"><a href="/together/">Read how the tools test each other →</a></p>
    </div>
  </section>

  <section class="block paper lab" aria-labelledby="lab-t">
    <div class="wrap">
      <h2 id="lab-t">Still cooking.</h2>
      <ul>${lab.map((l, i) => `<li class="l${i}"><h3><a href="${l.href}">${l.name}</a></h3><p>${l.body}</p>${i === 0 ? slope() : ''}</li>`).join('')}</ul>
    </div>
  </section>
  </main>${foot}`
}

function tool() {
  const v = videoOf('omn')
  return `<div class="block cobalt">${head()}
  <section class="t-hero wrap" aria-labelledby="t-h1">
    <p class="crumbs"><a href="${BASE}">devutils</a> / <a href="${BASE}#tools">Tools</a></p>
    <h1 class="giant" id="t-h1">Omniscient</h1>
    <div class="t-row">
      <div><p class="tline">${omn.line}</p><p class="lede">${omn.lede}</p>${cmd('omn top -- ./your-program')}<p class="facts">Free · Open source · Linux · It watches, it changes nothing · <a href="#start">Install</a></p></div>
      ${v ? `<figure class="video">${player(v)}<figcaption>1:09, narrated, with captions.</figcaption></figure>` : ''}
    </div>
  </section></div>
  <main id="main">
  <section class="block lemon why" aria-labelledby="why-t">
    <div class="wrap">
      <h2 id="why-t">Slow, but slow how?</h2>
      <p class="sub">Three ${g('request', 'requests')} to the same test server. Same program, three different reasons to be slow. Times in ${g('ms', 'milliseconds')}.</p>
      ${requestBars('big')}
      <p class="sticker s-punch">Each needs a different fix. Omniscient tells you which.</p>
    </div>
  </section>
  <section class="block ink see" aria-labelledby="see-t">
    <div class="wrap">
      <h2 id="see-t">The real screen, explained.</h2>
      <p class="sub">What you see in the ${g('terminal', 'terminal')}. The yellow numbers match the notes.</p>
      ${screen()}
      <ol class="notes">${notes.map(([, t, d]) => `<li><h3>${t}</h3><p>${d}</p></li>`).join('')}</ol>
    </div>
  </section>
  <section class="block paper wall" aria-labelledby="tr-t">
    <div class="wrap"><h2 id="tr-t">Why you can trust it.</h2><ol class="claims four">${omnClaims.map((c, i) => claimCard(c, `c${i}`)).join('')}</ol></div>
  </section>
  <section class="block tomato cant" aria-labelledby="cant-t">
    <div class="wrap"><h2 id="cant-t">What it can’t do.</h2><ul>${omn.limits.map((l) => `<li>${l}</li>`).join('')}</ul></div>
  </section>
  <section class="block paper start" id="start" aria-labelledby="go-t">
    <div class="wrap"><h2 id="go-t">Try it in three steps.</h2>
      <ol class="steps">${omn.steps.map((s) => `<li><h3>${s.t}</h3><p>${s.d}</p>${s.c ? cmd(s.c) : ''}</li>`).join('')}</ol>
      ${experts()}
    </div>
  </section>
  </main>${foot}`
}

document.body.innerHTML = isTool() ? tool() : home()
wire('poster')
