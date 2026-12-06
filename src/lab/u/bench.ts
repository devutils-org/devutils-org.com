// Universe 1, Bench: the tools as instruments on a test bench.
import './bench.css'
import { demos, lab, esc, page, repoUrl, switcher, copyButtons } from './common.ts'

// one reading per instrument, each from the tool's own published output
const readings: Record<string, { value: string; unit: string; caption: string; role: string }> = {
  atfq: { value: '10.5', unit: 'GiB', caption: 'available of 15.5 GiB', role: 'Memory explainer' },
  omn: { value: '159', unit: 'µs', caption: 'request a001, arrival to reply', role: 'Kernel observer' },
  distroproof: { value: '65', unit: 'diff', caption: 'ubuntu-18.04 against 22.04', role: 'Distro comparator' },
  xpac: { value: '300', unit: 's', caption: 'expiry set on a saved plan, in the README example', role: 'Package reconciler' },
}

const panel = (d: (typeof demos)[number], i: number) => {
  const r = readings[d.tool.id]
  return `
  <button type="button" class="inst" data-inst="${d.tool.id}" aria-pressed="${i === 0}" aria-controls="sheet">
    <span class="inst-head"><span class="maker">${d.tool.name}</span><span class="model">${r.role}</span></span>
    <span class="lcd" aria-hidden="true"><span class="lcd-val">${r.value}</span><span class="lcd-unit">${r.unit}</span></span>
    <span class="lcd-cap">${r.caption}</span>
    <span class="inst-foot"><span class="led" aria-hidden="true"></span><span class="sel-label">${i === 0 ? 'On the sheet' : 'Read the sheet'}</span><span class="knob" aria-hidden="true"></span></span>
  </button>`
}

const sheet = (d: (typeof demos)[number]) => `
  <div class="sheet-grid">
    <div class="sheet-copy">
      <p class="sheet-kicker">${esc(d.situation)}</p>
      <h2>${esc(d.question)}</h2>
      <p>${esc(d.answer)}</p>
      <dl class="spec">
        <div><dt>Instrument</dt><dd>${d.tool.name}</dd></div>
        <div><dt>Status</dt><dd>${d.tool.status}</dd></div>
        <div><dt>Tested on</dt><dd>${d.tool.statusNote}</dd></div>
        <div><dt>Licence</dt><dd>${d.tool.license}</dd></div>
      </dl>
      ${d.tool.command ? `<div class="probe"><code>${esc(d.tool.command)}</code><button type="button" data-copy="${esc(d.tool.command)}">Copy</button></div>` : ''}
      <p class="sheet-links"><a class="btn" href="${page(d.tool.id)}">Open the ${d.tool.name} page</a><a href="${repoUrl(d.tool)}">Source code</a></p>
    </div>
    <figure class="scope">
      <figcaption>${esc(d.label)}</figcaption>
      <pre tabindex="0" class="${d.wide ? 'wide' : ''}" aria-label="Real output: ${esc(d.label)}">${d.html}</pre>
      <p>${esc(d.caption)}</p>
    </figure>
  </div>`

const calibration = [
  ['Omniscient', 'distroproof, on 33 targets', '27 defects found, 13 in the tool and 14 in its tests. All fixed.'],
  ['xpac', 'distroproof, on 16 distro images', 'GNU and musl releases installed, root and lockdown included.'],
  ['ATFQ', '/proc/meminfo, in every guest', 'Its memory summary must match byte for byte.'],
  ['ATFQ, xpac, envprobe', 'Omniscient, from the kernel', 'No file created, renamed, removed or synced.'],
  ['This website', 'Omniscient, before and after', 'From 10 to 60 frames per second without GPU acceleration.'],
]

document.body.innerHTML = `
<a class="skip" href="#main">Skip to content</a>
<header class="top">
  <a class="mark" href="/lab/u/bench/">devutils</a>
  <nav aria-label="Main"><a href="/tools/">Tools</a><a href="/together/">How they fit</a><a href="/contributions/">Contributions</a><a href="https://github.com/devutils-org">GitHub</a></nav>
</header>
<main id="main">
  <section class="intro">
    <h1>Instruments for a Linux machine.</h1>
    <p>Four tools you can install today. Each measures one thing, and tells you how it got the reading and how far to trust it.</p>
  </section>

  <section class="bench" aria-label="The four instruments">
    <div class="rack">${demos.map(panel).join('')}</div>
    <div class="shelf" aria-hidden="true"></div>
  </section>

  <section class="sheet" id="sheet" aria-live="polite" aria-label="Spec sheet">${sheet(demos[0])}</section>

  <section class="cal" aria-labelledby="cal-title">
    <div class="cal-head">
      <h2 id="cal-title">Every instrument is checked by another.</h2>
      <p>The tools never link to each other. They meet through files and exit codes, and each crossing is a test that can fail. This is the calibration log.</p>
    </div>
    <div class="cert" role="region" aria-label="Calibration log" tabindex="0">
      <table>
        <thead><tr><th scope="col">Instrument</th><th scope="col">Checked by</th><th scope="col">Result</th></tr></thead>
        <tbody>${calibration.map(([a, b, c]) => `<tr><th scope="row">${a}</th><td>${b}</td><td>${c}</td></tr>`).join('')}</tbody>
      </table>
    </div>
    <a class="link" href="/together/">Read every crossing and the chain that runs them</a>
  </section>

  <section class="workshop" aria-labelledby="w-title">
    <h2 id="w-title">On the workbench, not yet on the bench.</h2>
    <p class="lede">Four more instruments, open and still being calibrated. Their pages separate what is measured from what is left to prove.</p>
    <ul>${lab.map((t) => `<li><a href="${page(t.id)}"><strong>${t.name}</strong><span>${t.line}</span><em>${t.status}</em></a></li>`).join('')}</ul>
  </section>
</main>
<footer class="foot"><span>devutils, open-source tools for Linux</span><a href="https://github.com/devutils-org">github.com/devutils-org</a></footer>`

const rack = document.querySelector('.rack')!
const sheetEl = document.getElementById('sheet')!
rack.addEventListener('click', (e) => {
  const b = (e.target as Element).closest<HTMLButtonElement>('[data-inst]')
  if (!b) return
  for (const o of rack.querySelectorAll<HTMLButtonElement>('[data-inst]')) {
    const on = o === b
    o.setAttribute('aria-pressed', String(on))
    o.querySelector('.sel-label')!.textContent = on ? 'On the sheet' : 'Read the sheet'
  }
  sheetEl.innerHTML = sheet(demos.find((d) => d.tool.id === b.dataset.inst)!)
  if (matchMedia('(max-width: 900px)').matches) sheetEl.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' })
})
copyButtons()
switcher('bench')
