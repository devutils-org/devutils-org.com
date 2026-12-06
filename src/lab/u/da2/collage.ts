// Direction 8, Collage: an editorial cut-and-paste. Warm paper, a big serif that
// mixes upright capitals and italics, and cut-outs (the example, the charts)
// pasted over the words. Text sits in a narrow centred column, tied by a thread.
import './base.css'
import './collage.css'
import { isTool, tools, claims, omnClaims, claimCard, lab, g, cmd, requestBars, versionsMini, planMini, hatchDefs, screen, notes, omn, experts, wire, targets, defects, memory, slope, player, videoOf } from '../clear/content.ts'

const BASE = '/lab/u/collage/', OMN = `${BASE}omn/`
const head = `${hatchDefs}<a class="skip" href="#main">Skip to content</a>
<header class="top"><a class="mark" href="${BASE}">devutils<span aria-hidden="true"><i></i><i></i><i></i></span></a>
<nav aria-label="Main"><a href="${BASE}#tools">Tools</a><a href="/together/">How they are tested</a><a href="/contributions/">Contributions</a><a href="https://github.com/devutils-org">GitHub</a></nav></header>`
const foot = `<footer class="foot"><p class="foot-big">Free, open-source tools <em>for Linux.</em></p><a href="https://github.com/devutils-org">Find us on GitHub</a></footer>`
const idx = (i: number) => `<p class="idx" aria-hidden="true">[${String(i).padStart(2, '0')}]</p>`

function home() {
  const T = tools(OMN)
  const figs: Record<string, string> = { omn: requestBars(), atfq: memory(), distroproof: `<div class="drawing">${versionsMini()}</div>`, xpac: `<div class="drawing">${planMini()}</div>` }
  return `${head}<main id="main">
  <section class="hero" aria-labelledby="h1">
    <h1 id="h1"><span class="w1">Tools</span> <span class="w2">that show</span> <span class="w3">their</span> <span class="w4">work.</span></h1>
    <div class="cut c1" aria-hidden="true"><p class="mono">$ free -h</p><p class="old">1.1 GiB free</p></div>
    <div class="cut c2" aria-hidden="true"><p class="mono">atfq free --why</p><p class="new">10.5 GiB available</p></div>
    <div class="cut c3" aria-hidden="true"><i style="height:7%"></i><i style="height:68%"></i><i style="height:100%"></i></div>
    <span class="thread" aria-hidden="true"></span>
    <div class="col">
      ${idx(1)}
      <p class="lead">Each one answers a single question about your Linux computer, in plain words. And for every answer, it tells you how it knows.</p>
      <p>Take memory. Your ${g('terminal', 'terminal')} says 1.1 GiB free, which looks full. ATFQ says 10.5 GiB are available: Linux keeps spare memory busy as a ${g('cache', 'cache')} and gives it back when a program needs it.</p>
    </div>
  </section>

  <h2 class="sr" id="tools">The four tools</h2>
  ${T.map((t, i) => `
  <section class="spread s${i}" aria-labelledby="n-${t.id}">
    <h3 class="name" id="n-${t.id}"><a href="${t.href}">${t.name}</a></h3>
    <div class="paste">${figs[t.id]}</div>
    <div class="col">
      ${idx(i + 2)}
      <p class="ask">${t.ask}</p>
      <p class="tline">${t.line}</p>
      <p>${t.body}</p>
      ${cmd(t.c)}
    </div>
  </section>`).join('')}

  <section class="numbers" aria-labelledby="nb-t">
    <span class="thread" aria-hidden="true"></span>
    <div class="col">${idx(6)}<h2 id="nb-t">Don’t take <em>our word</em> for it.</h2><p>Every number opens to show how it was measured.</p></div>
    <ol class="claims">${claims(OMN).map((c, i) => claimCard(c, `k${i}`)).join('')}</ol>
  </section>

  <section class="loop" aria-labelledby="lp-t">
    <div class="col">${idx(7)}<h2 id="lp-t">The tools <em>check each other.</em></h2></div>
    <ol class="beads">
      <li><h3>First</h3><p>distroproof installs Omniscient on 33 setups of Linux, old and new, each starting its own ${g('kernel', 'kernel')}.</p><div class="paste p-l">${targets()}</div></li>
      <li><h3>Then</h3><p>The tests find 27 bugs. All are fixed before anyone downloads it.</p><div class="paste p-r">${defects()}</div></li>
      <li><h3>And back</h3><p>Omniscient watches ATFQ and xpac while they run. Neither writes a single file, which is exactly what they promise.</p></li>
    </ol>
    <p class="center"><a href="/together/">Read how the tools test each other</a></p>
  </section>

  <section class="grow" aria-labelledby="gr-t">
    <div class="col">${idx(8)}<h2 id="gr-t">Still <em>growing.</em></h2></div>
    <ul>${lab.map((l, i) => `<li${i === 0 ? ' class="first"' : ''}><h3><a href="${l.href}">${l.name}</a></h3><p>${l.body}</p>${i === 0 ? slope() : ''}<p class="soon">Not finished yet</p></li>`).join('')}</ul>
  </section>
</main>${foot}`
}

function tool() {
  const v = videoOf('omn')
  return `${head}<main id="main" class="tool">
  <section class="hero t-hero" aria-labelledby="t-h1">
    <p class="crumbs"><a href="${BASE}">Home</a> · <a href="${BASE}#tools">Tools</a></p>
    <h1 id="t-h1"><span class="w1">Omni</span><span class="w4">scient</span></h1>
    ${v ? `<figure class="cut video">${player(v)}<figcaption>A 1-minute tour, narrated, with captions.</figcaption></figure>` : ''}
    <span class="thread" aria-hidden="true"></span>
    <div class="col">
      ${idx(1)}
      <p class="ask">Why is my program slow?</p>
      <p class="lead">${omn.line}</p>
      <p>${omn.lede}</p>
      ${cmd('omn top -- ./your-program')}
      <p class="facts">Free · Open source · For Linux · It changes nothing · <a href="#start">Install</a></p>
    </div>
  </section>

  <section class="why" aria-labelledby="why-t">
    <div class="col">${idx(2)}<h2 id="why-t">Slow, <em>but slow how?</em></h2><p>Three ${g('request', 'requests')} to the same test server. Same program, three different reasons to be slow. Times in ${g('ms', 'milliseconds')}.</p></div>
    <div class="paste wide">${requestBars('big')}</div>
    <p class="pull">Each needs a different fix. <em>Omniscient tells you which.</em></p>
  </section>

  <section class="see" id="see" aria-labelledby="see-t">
    <div class="col">${idx(3)}<h2 id="see-t">The real screen, <em>explained.</em></h2><p>What you see in the ${g('terminal', 'terminal')}. The yellow numbers match the notes.</p></div>
    <div class="paste screen">${screen()}</div>
    <ol class="notes">${notes.map(([, t, d]) => `<li><h3>${t}</h3><p>${d}</p></li>`).join('')}</ol>
  </section>

  <section class="numbers" aria-labelledby="tr-t">
    <div class="col">${idx(4)}<h2 id="tr-t">Why you can <em>trust it.</em></h2></div>
    <ol class="claims four">${omnClaims.map((c, i) => claimCard(c, `k${i}`)).join('')}</ol>
  </section>

  <section class="cant" aria-labelledby="cant-t">
    <div class="col">${idx(5)}<h2 id="cant-t">What it <em>can’t</em> do.</h2><ul>${omn.limits.map((l) => `<li>${l}</li>`).join('')}</ul></div>
  </section>

  <section class="start" id="start" aria-labelledby="st-t">
    <div class="col">${idx(6)}<h2 id="st-t">Try it in <em>three steps.</em></h2></div>
    <ol class="steps">${omn.steps.map((s) => `<li><h3>${s.t}</h3><p>${s.d}</p>${s.c ? cmd(s.c) : ''}</li>`).join('')}</ol>
    <div class="col">${experts('For experts: the technical details')}</div>
  </section>
</main>${foot}`
}

document.body.innerHTML = isTool() ? tool() : home()
wire('collage')
