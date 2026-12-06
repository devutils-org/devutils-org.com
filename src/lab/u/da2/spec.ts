// Direction 7, Spec sheet: a precision product page. Deep blue-black, hairlines,
// bracketed mono labels, and objects explained by leader lines: the memory
// example as an annotated ring, each tool as a specification sheet.
import './base.css'
import './spec.css'
import { isTool, tools, claims, omnClaims, claimCard, lab, g, cmd, requestBars, versionsMini, planMini, hatchDefs, screen, notes, omn, experts, wire, targets, defects, memory, slope, player, videoOf } from '../clear/content.ts'

const BASE = '/lab/u/spec/', OMN = `${BASE}omn/`
const head = `${hatchDefs}<a class="skip" href="#main">Skip to content</a>
<header class="top"><nav aria-label="Main"><a href="${BASE}#tools"><span aria-hidden="true">[01]</span> Tools</a><a href="/together/"><span aria-hidden="true">[02]</span> How they are tested</a></nav><a class="mark" href="${BASE}">DEVUTILS</a><nav aria-label="More"><a href="/contributions/"><span aria-hidden="true">[03]</span> Contributions</a><a href="https://github.com/devutils-org"><span aria-hidden="true">[04]</span> GitHub</a></nav></header>`
const foot = `<footer class="foot"><p>DEVUTILS · Free, open-source tools for Linux</p><a href="https://github.com/devutils-org">github.com/devutils-org</a></footer>`
const n2 = (i: number) => String(i).padStart(2, '0')

// 15.5 GiB: about 5 in use, 9.4 kept as cache, 1.1 free (10.5 available = cache + free)
function ring() {
  const R = 120, C = 2 * Math.PI * R, seg = (v: number) => (v / 15.5) * C
  const parts: [number, string][] = [[5.0, 'r-used'], [9.4, 'r-cache'], [1.1, 'r-free']]
  let off = 0
  const arcs = parts.map(([v, k]) => { const a = `<circle r="${R}" cx="150" cy="150" class="${k}" stroke-dasharray="${seg(v) - 3} ${C}" stroke-dashoffset="${-off}"/>`; off += seg(v); return a }).join('')
  return `<svg viewBox="0 0 300 300" role="img" class="ring"><title>Memory of 15.5 GiB: about 5 in use, 9.4 kept as cache, 1.1 free. Available: 10.5.</title><g transform="rotate(-90 150 150)">${arcs}</g>
    <text x="150" y="140" text-anchor="middle" class="r-big">10.5</text><text x="150" y="172" text-anchor="middle" class="r-small">GiB AVAILABLE</text></svg>`
}

function home() {
  const T = tools(OMN)
  const figs: Record<string, string> = { omn: requestBars(), atfq: memory(), distroproof: `<div class="drawing">${versionsMini()}</div>`, xpac: `<div class="drawing">${planMini()}</div>` }
  return `${head}<main id="main">
  <section class="hero" aria-labelledby="h1">
    <h1 id="h1">Tools that show their work</h1>
    <p class="label center">Free · Open source · For Linux</p>
    <p class="lede">Each one answers a single question about your Linux computer, in plain words. And for every answer, it tells you how it knows.</p>
    <figure class="explode" aria-labelledby="ex-t">
      <figcaption class="label center" id="ex-t">Example · Is my memory full?</figcaption>
      <div class="ex-grid">
        <p class="ann l1"><span class="label">[+] 15.5 GiB</span><span>All the memory in this laptop.</span></p>
        <p class="ann l2"><span class="label">[+] About 5 GiB</span><span>In use by programs.</span></p>
        <div class="ex-obj">${ring()}</div>
        <p class="ann r1 warn"><span class="label">[+] 1.1 GiB free</span><span>What the ${g('terminal', 'terminal')} shows. It looks full.</span></p>
        <p class="ann r2"><span class="label">[+] 9.4 GiB ${g('cache', 'cache')}</span><span>Files kept ready. Linux gives this back the moment a program asks.</span></p>
      </div>
      <p class="verdict">Not full: <b>10.5 GiB available</b>. ATFQ tells you to watch “available”, not “free”.</p>
    </figure>
  </section>

  <section class="sheets" id="tools" aria-labelledby="tools-t">
    <p class="label"><span aria-hidden="true">[01]</span> The collection</p>
    <h2 id="tools-t">Four tools, one job each</h2>
    ${T.map((t, i) => `
    <article class="sheet" aria-labelledby="n-${t.id}">
      <p class="label sheet-no" aria-hidden="true">${n2(i + 1)} / 04</p>
      <h3 id="n-${t.id}"><a href="${t.href}">${t.name}</a></h3>
      <dl class="spec">
        <dt>Question</dt><dd class="q">${t.ask}</dd>
        <dt>Answer</dt><dd>${t.line}</dd>
        <dt>How</dt><dd>${t.body}</dd>
        <dt>Try</dt><dd>${cmd(t.c)}</dd>
      </dl>
      <figure class="plate"><div>${figs[t.id]}</div><figcaption class="label">Fig. ${n2(i + 1)} · ${t.name}</figcaption></figure>
    </article>`).join('')}
  </section>

  <section class="tol" aria-labelledby="tol-t">
    <p class="label"><span aria-hidden="true">[02]</span> Measured, not claimed</p>
    <h2 id="tol-t">Don’t take our word for it</h2>
    <p class="sub">Every number opens to show how it was measured.</p>
    <ol class="claims">${claims(OMN).map((c) => claimCard(c)).join('')}</ol>
  </section>

  <section class="axis-s" aria-labelledby="ax-t">
    <p class="label"><span aria-hidden="true">[03]</span> Quality control</p>
    <h2 id="ax-t">The tools check each other</h2>
    <ol class="axis">
      <li><span class="label">Step 01</span><h3>distroproof tests Omniscient</h3><p>On 33 setups of Linux, old and new, each starting its own ${g('kernel', 'kernel')}.</p></li>
      <li><span class="label">Step 02</span><h3>27 bugs found</h3><p>All fixed before anyone downloaded it.</p></li>
      <li><span class="label">Step 03</span><h3>Omniscient checks the others</h3><p>It watches ATFQ and xpac run. Neither writes a single file, as they promise.</p></li>
    </ol>
    <div class="ax-figs">${targets()}${defects()}</div>
    <p><a href="/together/">Read how the tools test each other →</a></p>
  </section>

  <section class="dev" aria-labelledby="dev-t">
    <p class="label"><span aria-hidden="true">[04]</span> In development</p>
    <h2 id="dev-t">Prototypes</h2>
    <ul>${lab.map((l, i) => `<li><span class="label" aria-hidden="true">P-${n2(i + 1)}</span><h3><a href="${l.href}">${l.name}</a></h3><p>${l.body}</p><span class="label status">Not finished</span>${i === 0 ? `<div class="dev-fig">${slope()}</div>` : ''}</li>`).join('')}</ul>
  </section>
</main>${foot}`
}

function tool() {
  const v = videoOf('omn')
  return `${head}<main id="main" class="tool">
  <section class="hero t-hero" aria-labelledby="t-h1">
    <p class="crumbs label center"><a href="${BASE}">Devutils</a> / <a href="${BASE}#tools">Tools</a> / Omniscient</p>
    <h1 id="t-h1">Omniscient</h1>
    <p class="label center">Why is my program slow?</p>
    <div class="t-grid">
      <div class="t-text"><p class="tline">${omn.line}</p><p class="lede">${omn.lede}</p>${cmd('omn top -- ./your-program')}</div>
      ${v ? `<figure class="video">${player(v)}<figcaption class="label">Fig. 00 · 1:09, narrated, with captions</figcaption></figure>` : ''}
      <dl class="spec t-spec"><dt>Price</dt><dd>Free</dd><dt>Code</dt><dd>Open source</dd><dt>System</dt><dd>Linux only</dd><dt>Effect</dt><dd>It watches. It changes nothing.</dd><dt>Install</dt><dd><a href="#start">Three steps</a></dd></dl>
    </div>
  </section>

  <section class="why" aria-labelledby="why-t">
    <p class="label"><span aria-hidden="true">[01]</span> The problem</p>
    <h2 id="why-t">Slow, but slow how?</h2>
    <p class="sub">Three ${g('request', 'requests')} to the same test server. Same program, three different reasons to be slow. Times in ${g('ms', 'milliseconds')}.</p>
    <figure class="plate wide"><div>${requestBars('big')}</div><figcaption class="label">Fig. 01 · Where each request spent its time</figcaption></figure>
    <p class="verdict">Each needs a different fix. <b>Omniscient tells you which.</b></p>
  </section>

  <section class="see" id="see" aria-labelledby="see-t">
    <p class="label"><span aria-hidden="true">[02]</span> Anatomy</p>
    <h2 id="see-t">The real screen, explained</h2>
    <p class="sub">What you see in the ${g('terminal', 'terminal')}. The yellow numbers match the notes.</p>
    <figure class="plate wide">${screen()}<figcaption class="label">Fig. 02 · omn, one request opened</figcaption></figure>
    <ol class="notes">${notes.map(([, t, d]) => `<li><h3>${t}</h3><p>${d}</p></li>`).join('')}</ol>
  </section>

  <section class="tol" aria-labelledby="tr-t">
    <p class="label"><span aria-hidden="true">[03]</span> Tested</p>
    <h2 id="tr-t">Why you can trust it</h2>
    <ol class="claims four">${omnClaims.map((c) => claimCard(c)).join('')}</ol>
  </section>

  <section class="cant" aria-labelledby="cant-t">
    <p class="label"><span aria-hidden="true">[04]</span> Limits</p>
    <h2 id="cant-t">What it can’t do</h2>
    <dl class="spec">${omn.limits.map((l, i) => `<dt>L-${n2(i + 1)}</dt><dd>${l}</dd>`).join('')}</dl>
  </section>

  <section class="start" id="start" aria-labelledby="st-t">
    <p class="label"><span aria-hidden="true">[05]</span> Setup</p>
    <h2 id="st-t">Try it in three steps</h2>
    <ol class="steps">${omn.steps.map((s, i) => `<li><span class="label" aria-hidden="true">[${n2(i + 1)}]</span><h3>${s.t}</h3><p>${s.d}</p>${s.c ? cmd(s.c) : ''}</li>`).join('')}</ol>
    ${experts()}
  </section>
</main>${foot}`
}

document.body.innerHTML = isTool() ? tool() : home()
wire('spec')
