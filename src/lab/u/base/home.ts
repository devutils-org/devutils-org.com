// The real home page, same structure and styles, with the plain-words text.
import { initPage } from '../../../page.ts'
import { ORG_URL, tools as siteTools } from '../../../tools.ts'
import { switcher } from '../common.ts'
import { tools, claims, lab, g, requestBars, versionsMini, planMini, hatchDefs, targets, defects, memory, slope } from '../clear/content.ts'
import { command, arrow, proof, wireGlossary } from './parts.ts'

const OMN = '/lab/u/base/omn/'
const T = tools(OMN)
const figs: Record<string, string> = { omn: requestBars(), atfq: memory(), distroproof: `<div class="drawing">${versionsMini()}</div>`, xpac: `<div class="drawing">${planMini()}</div>` }
const second = (a: string, b: string) => `${a}<br /><span class="second">${b}</span>`
// /lab/u/base-tools/: the four tools right under a short headline, before anything else
const quick = location.pathname.startsWith('/lab/u/base-tools')
const glyphOf = (id: string) => siteTools.find((x) => x.id === id)!
const quickTools = `<h2 class="sr">The four tools</h2><div class="quick-tools">${T.map((t, i) => `
      <article class="quick glass reveal" style="--tc:${glyphOf(t.id).color};--d:${i * 0.06}s">
        <div class="use-case-top"><span class="tool-glyph" aria-hidden="true">${glyphOf(t.id).glyph}</span><small>${t.ask}</small></div>
        <h3><a href="${t.href}">${t.name}</a></h3>
        <p>${t.line}</p>
        ${command(t.c)}
        <a class="quick-more" href="${t.href}">Explore ${t.name} ${arrow()}</a>
      </article>`).join('')}</div>`

document.querySelector('#main')!.innerHTML = `${hatchDefs}
  <section class="hero${quick ? ' hero-quick' : ''}" data-scene="hero">
    <div class="hero-grid" aria-hidden="true"></div>
    <h1>Tools that show<br /><span>their work.</span></h1>
    <p class="hero-copy">Each one answers a single question about your Linux computer, in plain words.<br />And for every answer, it tells you how it knows.</p>
    <p class="home-platform">Free and open source, for Linux.</p>
    ${quick ? quickTools : '<div class="stage" aria-hidden="true"><img class="stage-fallback" src="/mark.svg" alt="" /><div class="horizon"></div></div>'}
  </section>

  <section class="section overview" id="overview" aria-labelledby="overview-title">
    <div class="overview-heading"><p class="eyebrow">AN EXAMPLE / IS MY MEMORY FULL?</p><h2 id="overview-title">${second('1.1 GiB free.', '10.5 GiB available.')}</h2>
      <p>My ${g('terminal', 'terminal')} says 1.1 GiB free, which looks full. ATFQ says no: 10.5 GiB are available.</p></div>
    <dl class="overview-facts">
      <div><dt>What the terminal shows</dt><dd>1.1 GiB “free”. It looks like the memory is almost full.</dd></div>
      <div><dt>What your programs can still get</dt><dd>10.5 GiB “available”. That is the number to watch.</dd></div>
      <div><dt>Why the two differ</dt><dd>Linux keeps spare memory busy as a ${g('cache', 'cache')} and gives it back when a program needs it.</dd></div>
    </dl>
  </section>

${quick ? '' : `  <section class="section" id="flow" data-scene="flow">
    <div class="section-heading"><div><p class="eyebrow">FOUR TOOLS / ONE JOB EACH</p><h2>${second('Start with your question.', 'Each tool answers one.')}</h2></div><p>Each one answers a single question about your Linux computer, in plain words. And for every answer, it tells you how it knows.</p></div>
    <div class="use-case-grid" id="use-cases">${T.map((t, i) => {
      const tool = siteTools.find((x) => x.id === t.id)!
      return `<article class="use-case glass reveal" style="--tc:${tool.color};--d:${i * 0.06}s">
        <div class="use-case-top"><span class="tool-glyph" aria-hidden="true">${tool.glyph}</span><small>${t.name} · ${t.line}</small></div>
        <h3>${t.ask}</h3><p>${t.body}</p>
        <div class="inset">${figs[t.id]}</div>
        ${command(t.c)}
        <div class="use-case-footer"><a href="${t.href}">Explore ${t.name} ${arrow()}</a></div>
      </article>`
    }).join('')}</div>
  </section>`}

  <section class="section" id="proofs" data-scene="tools">
    <div class="section-heading"><div><p class="eyebrow">MEASURED, NOT CLAIMED</p><h2>${second('Don’t take our word for it.', 'Open any number.')}</h2></div><p>Every number opens to show how it was measured.</p></div>
    <div class="receipts">${claims(OMN).map((c, i) => proof(c, i, c.tool?.[0] ?? '')).join('')}</div>
  </section>

  <section class="section" id="together" data-scene="flow">
    <div class="section-heading"><div><p class="eyebrow">THE TOOLS CHECK EACH OTHER</p><h2>${second('Tested by each other.', 'Before anyone downloads them.')}</h2></div><p>distroproof tests Omniscient, and Omniscient checks the others.</p></div>
    <div class="family-grid">
      <article class="family-card glass reveal"><div><small>01 / FIRST</small></div><h3>distroproof tests Omniscient</h3><p>It installs Omniscient on 33 setups of Linux, old and new, each starting its own ${g('kernel', 'kernel')}.</p></article>
      <article class="family-card glass reveal" style="--d:.08s"><div><small>02 / THEN</small></div><h3>The tests find what was broken</h3><p>27 bugs, all fixed before anyone downloaded it.</p></article>
      <article class="family-card glass reveal" style="--d:.16s"><div><small>03 / AND BACK</small></div><h3>Omniscient checks the others</h3><p>It watches ATFQ and xpac while they run. Neither writes a single file, which is exactly what they promise.</p></article>
    </div>
    <div class="loop-figs"><div class="glass">${targets()}</div><div class="glass">${defects()}</div></div>
    <a class="inline-link" href="/together/">Read how the tools test each other →</a>
  </section>

  <section class="section" id="lab" data-scene="tools">
    <div class="section-heading"><div><p class="eyebrow">IN THE LAB</p><h2>${second('Coming next.', 'Not finished yet.')}</h2></div><p>Experiments and projects that are still being built.</p></div>
    <div class="family-grid">${lab.map((l, i) => `<article class="family-card glass reveal" style="--d:${(i % 3) * 0.08}s"><div><small>${String(i + 1).padStart(2, '0')} / LAB</small><span class="chip wip">Not finished yet</span></div><h3><a href="${l.href}">${l.name}</a></h3><p>${l.body}</p>${i === 0 ? slope() : ''}</article>`).join('')}</div>
  </section>

  <section class="section start" id="start" data-scene="start">
    <div class="stage stage-start" aria-hidden="true"><img class="stage-fallback" src="/mark.svg" alt="" /></div><p class="eyebrow">ONE QUESTION IS ENOUGH TO START</p><h2>${second('Pick your question.', 'Try the tool that answers it.')}</h2><p>Each tool is free and open source. Each page explains what it can and can’t do.</p>
    <div class="actions"><a class="primary" href="${quick ? '#main' : '#flow'}">See the four tools ${arrow('up-right')}</a><a class="secondary" href="/together/">How the tools test each other</a></div>
  </section>`

document.querySelectorAll<HTMLAnchorElement>('[data-org]').forEach((a) => (a.href = ORG_URL))
wireGlossary()
switcher(quick ? 'base-tools' : 'base')
await initPage({
  scenes: {
    hero: { opacity: 1 },
    flow: { fx: 0.9, fy: 0.7, size: 0.25, opacity: 0.85 },
    tools: { fx: 0.1, fy: 0.7, size: 0.25, opacity: 0.75 },
    start: { opacity: 1 },
  },
})
