// Direction 4, Panel: a measuring instrument. Aluminium front panels with screws,
// LCD readouts, modules in a rack, patch cables between the tools.
import './base.css'
import './panel.css'
import { isTool, tools, claims, omnClaims, claimCard, lab, g, cmd, requestBars, versionsMini, planMini, hatchDefs, screen, notes, omn, experts, wire, targets, defects, memory, slope, player, videoOf } from '../clear/content.ts'

const BASE = '/lab/u/panel/', OMN = `${BASE}omn/`
const head = `${hatchDefs}<a class="skip" href="#main">Skip to content</a>
<header class="top"><a class="mark" href="${BASE}"><span class="pled" aria-hidden="true"></span>devutils</a>
<nav aria-label="Main"><a href="${BASE}#tools">Tools</a><a href="/together/">How they are tested</a><a href="/contributions/">Contributions</a><a href="https://github.com/devutils-org">GitHub</a></nav></header>`
const foot = `<footer class="foot"><span>devutils · free, open-source tools for Linux</span><a href="https://github.com/devutils-org">github.com/devutils-org</a></footer>`
const screws = '<i class="screw tl" aria-hidden="true"></i><i class="screw tr" aria-hidden="true"></i><i class="screw bl" aria-hidden="true"></i><i class="screw br" aria-hidden="true"></i>'

// a needle gauge: of 15.5 GiB, 1.1 free, 10.5 available
const gauge = () => {
  const R = 120, cx = 150, cy = 150
  const xy = (v: number, r = R) => { const a = Math.PI * (1 - v / 15.5); return [cx + r * Math.cos(a), cy - r * Math.sin(a)].map((n) => n.toFixed(1)) }
  const line = (v: number, r1: number, r2: number, cls: string) => { const [x1, y1] = xy(v, r1), [x2, y2] = xy(v, r2); return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="${cls}"/>` }
  const [ax, ay] = xy(0), [bx, by] = xy(15.5), [ox, oy] = xy(10.5)
  return `<svg viewBox="0 0 300 180" role="img"><title>A gauge from 0 to 15.5 GiB: free 1.1 GiB, available 10.5 GiB</title>
    <path d="M ${ax} ${ay} A ${R} ${R} 0 0 1 ${bx} ${by}" class="g-arc"/><path d="M ${ax} ${ay} A ${R} ${R} 0 0 1 ${ox} ${oy}" class="g-ok"/>
    ${[0, 2, 4, 6, 8, 10, 12, 14, 15.5].map((v) => line(v, R - 4, R + 8, 'g-tick')).join('')}
    ${line(1.1, 0, R - 22, 'g-free')}${line(10.5, 0, R - 10, 'g-needle')}<circle cx="${cx}" cy="${cy}" r="9" class="g-hub"/>
    <text x="30" y="176" class="g-l">0</text><text x="270" y="176" class="g-l" text-anchor="end">15.5 GiB</text></svg>`
}

function home() {
  const T = tools(OMN)
  const figs: Record<string, string> = { omn: requestBars('led'), atfq: memory(), distroproof: `<div class="drawing">${versionsMini()}</div>`, xpac: `<div class="drawing">${planMini()}</div>` }
  return `${head}<main id="main">
  <section class="wrap hero">
    <div class="face">${screws}
      <div class="face-text">
        <p class="label">Instruments for a Linux computer</p>
        <h1>Tools that show their work.</h1>
        <p class="lede">Each one answers a single question about your computer, in plain words. And for every answer, it tells you how it knows.</p>
      </div>
      <div class="face-meter" aria-label="Example: is my memory full?">
        <p class="label">Example · is my memory full?</p>
        <div class="lcd"><p class="lcd-s">the ${g('terminal', 'terminal')} says <s>1.1 GiB free</s></p><p class="lcd-big">10.5 GiB</p><p class="lcd-s">available, says ATFQ</p></div>
        <div class="gauge">${gauge()}</div>
        <p class="meter-why">Linux keeps spare memory busy as a ${g('cache', 'cache')}, and gives it back when a program needs it.</p>
      </div>
    </div>
  </section>

  <section class="wrap rack-s" id="tools" aria-labelledby="tools-t">
    <h2 id="tools-t"><span class="label">Rack</span> Four tools, one question each</h2>
    <div class="rack">${T.map((t, i) => `
      <article class="module m${i}" aria-labelledby="n-${t.id}">${screws}
        <p class="knob" aria-hidden="true">${i + 1}</p>
        <p class="label">${t.ask}</p>
        <h3 id="n-${t.id}"><a href="${t.href}">${t.name}</a></h3>
        <p class="tline">${t.line}</p>
        <div class="lcd small">${figs[t.id]}</div>
        <p class="body">${t.body}</p>
        ${cmd(t.c)}
      </article>`).join('')}</div>
  </section>

  <section class="wrap meters-s" aria-labelledby="m-t">
    <h2 id="m-t"><span class="label">Readouts</span> Don’t take our word for it</h2>
    <p class="sub">Press a readout to see how it was measured.</p>
    <ol class="claims">${claims(OMN).map((c) => claimCard(c)).join('')}</ol>
  </section>

  <section class="wrap patch-s" aria-labelledby="p-t">
    <h2 id="p-t"><span class="label">Wiring</span> The tools check each other</h2>
    <div class="patch">
      <svg viewBox="0 0 900 220" role="img" class="cables"><title>distroproof is wired to Omniscient and to ATFQ and xpac; Omniscient is wired to ATFQ and xpac</title>
        ${[[150, 'distroproof'], [450, 'Omniscient'], [750, 'ATFQ · xpac']].map(([x, n]) => `<g class="jack"><circle cx="${x}" cy="160" r="22"/><circle cx="${x}" cy="160" r="9" class="hole"/><text x="${x}" y="212" text-anchor="middle">${n}</text></g>`).join('')}
        <path d="M150 140 C 180 20, 420 20, 450 140" class="cable c1"/><path d="M150 140 C 200 -40, 700 -40, 750 140" class="cable c2"/><path d="M450 140 C 480 60, 720 60, 750 140" class="cable c3"/>
      </svg>
      <ol class="legend">
        <li><b class="w1">orange</b> distroproof installs Omniscient on 33 setups of Linux, each with its own ${g('kernel', 'kernel')}. 27 bugs found, all fixed.</li>
        <li><b class="w2">blue</b> distroproof installs ATFQ and xpac on every version too.</li>
        <li><b class="w3">white</b> Omniscient watches ATFQ and xpac run: not one file written.</li>
      </ol>
    </div>
    <div class="patch-figs">${targets()}${defects()}</div>
    <p><a href="/together/">Read how the tools test each other</a></p>
  </section>

  <section class="wrap proto" aria-labelledby="pr-t">
    <h2 id="pr-t"><span class="label">Bench</span> Prototypes</h2>
    <ul>${lab.map((l, i) => `<li${i === 0 ? ' class="big"' : ''}><p class="tape" aria-hidden="true"></p><h3><a href="${l.href}">${l.name}</a></h3><p>${l.body}</p>${i === 0 ? slope() : ''}</li>`).join('')}</ul>
  </section>
</main>${foot}`
}

function tool() {
  const v = videoOf('omn')
  return `${head}<main id="main" class="tool">
  <section class="wrap">
    <p class="crumbs"><a href="${BASE}">devutils</a> / <a href="${BASE}#tools">Tools</a></p>
    <div class="face t-face">${screws}
      <div class="face-text">
        <p class="label">Module 1 · Why is my program slow?</p>
        <h1>Omniscient</h1>
        <p class="tline">${omn.line}</p>
        <p class="lede">${omn.lede}</p>
        ${cmd('omn top -- ./your-program')}
        <p class="facts">Free · Open source · Linux · It watches, it changes nothing · <a href="#start">Install</a></p>
      </div>
      ${v ? `<figure class="video lcd">${player(v)}<figcaption>1:09, narrated, with captions.</figcaption></figure>` : ''}
    </div>
  </section>

  <section class="wrap why" aria-labelledby="why-t">
    <h2 id="why-t"><span class="label">Meter</span> Slow, but slow how?</h2>
    <p class="sub">Three ${g('request', 'requests')} to the same test server. Same program, three different reasons to be slow. Times in ${g('ms', 'milliseconds')}.</p>
    <div class="lcd wide">${requestBars('big led')}</div>
    <p class="punch">Each needs a different fix. Omniscient tells you which.</p>
  </section>

  <section class="wrap see" aria-labelledby="see-t">
    <h2 id="see-t"><span class="label">Display</span> The real screen, explained</h2>
    <p class="sub">What you see in the ${g('terminal', 'terminal')}. The yellow numbers match the notes.</p>
    <div class="see-grid"><div class="bezel">${screen()}</div><ol class="notes">${notes.map(([, t, d]) => `<li><h3>${t}</h3><p>${d}</p></li>`).join('')}</ol></div>
  </section>

  <section class="wrap meters-s" aria-labelledby="tr-t">
    <h2 id="tr-t"><span class="label">Readouts</span> Why you can trust it</h2>
    <ol class="claims four">${omnClaims.map((c) => claimCard(c)).join('')}</ol>
  </section>

  <section class="wrap cant" aria-labelledby="cant-t">
    <div class="warning"><h2 id="cant-t">What it can’t do</h2><ul>${omn.limits.map((l) => `<li>${l}</li>`).join('')}</ul></div>
  </section>

  <section class="wrap start" id="start" aria-labelledby="st-t">
    <h2 id="st-t"><span class="label">Setup</span> Try it in three steps</h2>
    <ol class="switches">${omn.steps.map((s, i) => `<li><span class="sw" aria-hidden="true">${i + 1}</span><h3>${s.t}</h3><p>${s.d}</p>${s.c ? cmd(s.c) : ''}</li>`).join('')}</ol>
    ${experts()}
  </section>
</main>${foot}`
}

document.body.innerHTML = isTool() ? tool() : home()
wire('panel')
