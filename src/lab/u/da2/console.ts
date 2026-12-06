// Direction 1, Console: a dark terminal world. Windows in a bento grid, claims
// as a log, the tools' checks as a pipeline.
import './base.css'
import './console.css'
import { isTool, tools, claims, omnClaims, claimCard, lab, g, cmd, requestBars, versionsMini, planMini, hatchDefs, screen, notes, omn, experts, wire, targets, defects, memory, slope, player, videoOf } from '../clear/content.ts'

const BASE = '/lab/u/console/', OMN = `${BASE}omn/`
const head = `${hatchDefs}<a class="skip" href="#main">Skip to content</a>
<header class="top"><a class="mark" href="${BASE}"><span aria-hidden="true">~/</span>devutils</a>
<nav aria-label="Main"><a href="${BASE}#tools">tools</a><a href="/together/">how they are tested</a><a href="/contributions/">contributions</a><a href="https://github.com/devutils-org">github</a></nav></header>`
const foot = `<footer class="foot"><span>devutils · free, open-source tools for Linux</span><a href="https://github.com/devutils-org">github.com/devutils-org</a></footer>`
const win = (title: string, body: string, cls = '') => `<div class="win ${cls}"><p class="bar" aria-hidden="true"><span>${title}</span></p><div class="win-b">${body}</div></div>`

function home() {
  const T = tools(OMN)
  const figs: Record<string, string> = { omn: requestBars(), atfq: memory(), distroproof: `<div class="drawing">${versionsMini()}</div>`, xpac: `<div class="drawing">${planMini()}</div>` }
  return `${head}<main id="main">
  <section class="hero wrap">
    <div>
      <p class="prompt" aria-hidden="true">$ what is my computer doing?</p>
      <h1>Tools that show <em>their work.</em></h1>
      <p class="lede">Each one answers a single question about your Linux computer, in plain words. And for every answer, it tells you how it knows.</p>
    </div>
    ${win('example · is my memory full?', `
      <p class="q">&gt; free -h</p><p class="old">1.1 GiB free <span>← looks full</span></p>
      <p class="q">&gt; atfq free --why</p><p class="new">No. 10.5 GiB available.</p>
      <p class="why">Linux keeps spare memory busy as a ${g('cache', 'cache')} and gives it back when a program needs it.</p>`, 'ex')}
  </section>

  <section class="tools wrap" id="tools" aria-labelledby="tools-t">
    <h2 id="tools-t"><span aria-hidden="true">01 /</span> Four tools</h2>
    <div class="bento">${T.map((t, i) => `
      <article class="tile t${i}" aria-labelledby="n-${t.id}">
        <p class="bar" aria-hidden="true"><span>${t.ask}</span></p>
        <div class="win-b">
          <h3 id="n-${t.id}"><a href="${t.href}">${t.name}</a></h3>
          <p class="line">${t.line}</p>
          <p class="body">${t.body}</p>
          ${figs[t.id] ? `<div class="tile-fig">${figs[t.id]}</div>` : ''}
          ${cmd(t.c)}
        </div>
      </article>`).join('')}</div>
  </section>

  <section class="log wrap" aria-labelledby="log-t">
    <h2 id="log-t"><span aria-hidden="true">02 /</span> Don’t take our word for it</h2>
    <p class="sub">Every number opens to show how it was measured.</p>
    <ol class="claims">${claims(OMN).map((c) => claimCard(c)).join('')}</ol>
  </section>

  <section class="pipe wrap" aria-labelledby="pipe-t">
    <h2 id="pipe-t"><span aria-hidden="true">03 /</span> The tools check each other</h2>
    <ol class="flow">
      <li><b>distroproof</b><span>installs Omniscient on 33 setups of Linux, each with its own ${g('kernel', 'kernel')}</span></li>
      <li><b>Omniscient</b><span>its tests run there: 27 bugs found, all fixed before release</span></li>
      <li><b>ATFQ · xpac</b><span>Omniscient watches them run: no file written, as they promise</span></li>
    </ol>
    <div class="pipe-figs">${targets()}${defects()}</div>
    <p><a href="/together/">Read how the tools test each other</a></p>
  </section>

  <section class="wip wrap" aria-labelledby="wip-t">
    <h2 id="wip-t"><span aria-hidden="true">04 /</span> Still in progress</h2>
    <ul>${lab.map((l, i) => `<li${i === 0 ? ' class="first"' : ''}><span class="badge">wip</span><a href="${l.href}">${l.name}</a><p>${l.body}</p>${i === 0 ? slope() : ''}</li>`).join('')}</ul>
  </section>
</main>${foot}`
}

function tool() {
  const v = videoOf('omn')
  return `${head}<main id="main" class="tool">
  <section class="t-hero wrap">
    <p class="crumbs"><a href="${BASE}">devutils</a> / <a href="${BASE}#tools">tools</a> / omniscient</p>
    <div class="t-grid">
      <div>
        <h1><span class="dollar" aria-hidden="true">$</span> omniscient</h1>
        <p class="line">${omn.line}</p>
        <p class="lede">${omn.lede}</p>
        ${cmd('omn top -- ./your-program')}
        <p class="facts">free · open source · linux · watches, changes nothing · <a href="#start">install</a></p>
      </div>
      ${v ? win('video · 1:09', `<figure class="video">${player(v)}<figcaption>Narrated, with captions.</figcaption></figure>`, 'vid') : ''}
    </div>
  </section>

  <section class="wrap why" aria-labelledby="why-t">
    <h2 id="why-t"><span aria-hidden="true">01 /</span> Slow, but slow how?</h2>
    ${win('3 requests · same test server', `<p class="sub">Same program, three different reasons to be slow. Times in ${g('ms', 'milliseconds')}.</p>${requestBars('big')}<p class="punch">Each needs a different fix. Omniscient tells you which.</p>`)}
  </section>

  <section class="wrap see" aria-labelledby="see-t">
    <h2 id="see-t"><span aria-hidden="true">02 /</span> The real screen, explained</h2>
    <p class="sub">What you see in the ${g('terminal', 'terminal')}. The yellow numbers match the notes.</p>
    <div class="see-grid">${screen()}<ol class="notes">${notes.map(([, t, d]) => `<li><h3>${t}</h3><p>${d}</p></li>`).join('')}</ol></div>
  </section>

  <section class="wrap log" aria-labelledby="tr-t">
    <h2 id="tr-t"><span aria-hidden="true">03 /</span> Why you can trust it</h2>
    <ol class="claims">${omnClaims.map((c) => claimCard(c)).join('')}</ol>
  </section>

  <section class="wrap cant" aria-labelledby="cant-t">
    <h2 id="cant-t"><span aria-hidden="true">04 /</span> What it can’t do</h2>
    <ul class="err">${omn.limits.map((l) => `<li><span aria-hidden="true">✗ </span>${l}</li>`).join('')}</ul>
  </section>

  <section class="wrap start" id="start" aria-labelledby="st-t">
    <h2 id="st-t"><span aria-hidden="true">05 /</span> Try it in three steps</h2>
    <ol class="steps">${omn.steps.map((s) => `<li><h3>${s.t}</h3><p>${s.d}</p>${s.c ? cmd(s.c) : ''}</li>`).join('')}</ol>
  </section>
  <section class="wrap">${experts()}</section>
</main>${foot}`
}

document.body.innerHTML = isTool() ? tool() : home()
wire('console')
