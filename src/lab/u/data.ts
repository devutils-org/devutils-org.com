// Universe 8, Data story: a data-journalism long read, one chart per claim.
import './data.css'
import { page, tools, switcher } from './common.ts'

const BLUE = '#2257d6', ORANGE = '#d9531e', GREY = '#9aa0a6', LIGHT = '#e6e8eb', INK = '#16181d'

// 1. the 33 targets, as units
const groups = [
  { n: 17, label: 'distro images, each on its own kernel', c: BLUE },
  { n: 5, label: 'variants', c: '#6f93e8' },
  { n: 3, label: 'arm64 images', c: ORANGE },
  { n: 8, label: 'rootless containers', c: GREY },
]
const units = () => {
  let i = 0
  const cells = groups.flatMap((g) => Array.from({ length: g.n }, () => { const x = (i % 11) * 34, y = Math.floor(i / 11) * 34; i++; return `<rect x="${x}" y="${y}" width="28" height="28" rx="3" fill="${g.c}"/>` }))
  return `<svg viewBox="0 0 370 98" role="img" aria-labelledby="c1t"><title id="c1t">33 squares: 17 distro images, 5 variants, 3 arm64 images, 8 rootless containers</title>${cells.join('')}</svg>`
}

// 2. 27 defects, split
const defects = `<svg viewBox="0 0 600 64" role="img" aria-labelledby="c2t"><title id="c2t">27 defects: 13 in the tool, 14 in its tests</title>
  <rect x="0" y="8" width="${(13 / 27) * 600 - 2}" height="34" fill="${INK}"/><rect x="${(13 / 27) * 600}" y="8" width="${(14 / 27) * 600}" height="34" fill="${GREY}"/>
  <text x="10" y="31" fill="#fff" class="in">13 in the tool</text><text x="${(13 / 27) * 600 + 10}" y="31" fill="${INK}" class="in">14 in its tests</text></svg>`

// 3. sources usable, same binary
const sources = `<svg viewBox="0 0 600 130" role="img" aria-labelledby="c3t"><title id="c3t">Sources usable by the same Omniscient binary: 36 on Ubuntu 18.04, 96 on Fedora</title>
  <text x="0" y="30" class="lab">Ubuntu 18.04</text><rect x="130" y="12" width="${(36 / 96) * 440}" height="28" fill="${GREY}"/><text x="${130 + (36 / 96) * 440 + 8}" y="32" class="val">36</text>
  <text x="0" y="90" class="lab">Fedora</text><rect x="130" y="72" width="440" height="28" fill="${BLUE}"/><text x="${130 + 440 - 8}" y="92" class="val" fill="#fff" text-anchor="end">96</text></svg>`

// 4. memory: free against available
const W = 560, total = 15.5, sx = (v: number) => (v / total) * W
const memory = `<svg viewBox="0 0 600 170" role="img" aria-labelledby="c4t"><title id="c4t">Of 15.5 GiB, 1.1 GiB is free and 10.5 GiB is available</title>
  <text x="0" y="18" class="lab">What “free” shows</text>
  <rect x="0" y="28" width="${W}" height="30" fill="${LIGHT}"/><rect x="0" y="28" width="${sx(1.1)}" height="30" fill="${ORANGE}"/><text x="${sx(1.1) + 8}" y="49" class="val">1.1 GiB</text>
  <text x="0" y="98" class="lab">What your programs can still get</text>
  <rect x="0" y="108" width="${W}" height="30" fill="${LIGHT}"/><rect x="0" y="108" width="${sx(10.5)}" height="30" fill="${BLUE}"/><text x="${sx(10.5) - 8}" y="129" class="val" fill="#fff" text-anchor="end">10.5 GiB available</text>
  <text x="${W}" y="160" class="axis" text-anchor="end">15.5 GiB in total</text></svg>`

// 5. the ranking, log scale around EEVDF = 1
const rank: [string, number, number, number][] = [['Aegis', 2.23, 4.54, 1.09], ['flash', 1.05, 1.49, 0.75], ['EEVDF', 1, 1, 1], ['bpfland', 0.95, 1.42, 0.63], ['cosmos', 0.85, 1.1, 0.66], ['rustland', 0.63, 0.51, 0.78], ['lavd', 0.41, 0.32, 0.52], ['rusty', 0.4, 0.36, 0.45], ['p2dq', 0.39, 0.3, 0.51]]
const metric = ['Overall', 'Latency', 'Throughput']
function ranking(m: number) {
  const val = (r: (typeof rank)[number]) => r[m + 1] as number
  const rows = [...rank].sort((a, b) => val(b) - val(a))
  const x0 = 120, w = 440, lx = (v: number) => x0 + ((Math.log(v) - Math.log(0.25)) / (Math.log(5) - Math.log(0.25))) * w
  const ticks = [0.25, 0.5, 1, 2, 4]
  return `<svg viewBox="0 0 600 ${rows.length * 34 + 50}" role="img" aria-labelledby="c5t"><title id="c5t">${metric[m]} score of 9 schedulers, EEVDF = 1, log scale. ${rows.map((r) => `${r[0]} ${r[m + 1]}`).join(', ')}</title>
    ${ticks.map((t) => `<line x1="${lx(t)}" x2="${lx(t)}" y1="0" y2="${rows.length * 34}" stroke="${t === 1 ? INK : LIGHT}" stroke-width="${t === 1 ? 1.5 : 1}"/><text x="${lx(t)}" y="${rows.length * 34 + 22}" class="axis" text-anchor="middle">${t}×</text>`).join('')}
    ${rows.map((r, i) => { const y = i * 34 + 17, v = val(r), c = r[0] === 'Aegis' ? BLUE : r[0] === 'EEVDF' ? INK : GREY
      return `<text x="0" y="${y + 5}" class="lab${r[0] === 'Aegis' ? ' strong' : ''}">${r[0]}</text><line x1="${lx(1)}" x2="${lx(v)}" y1="${y}" y2="${y}" stroke="${c}" stroke-width="3"/><circle cx="${lx(v)}" cy="${y}" r="7" fill="${c}"/><text x="${lx(v) + (v >= 1 ? 14 : -14)}" y="${y + 5}" class="val" text-anchor="${v >= 1 ? 'start' : 'end'}">${v}</text>` }).join('')}
    <text x="${lx(1) + 6}" y="${rows.length * 34 + 42}" class="axis">EEVDF, Linux’s default = 1</text></svg>`
}

// 6. before and after, interactive latency (log scale, µs)
const lat: [string, number, number, string][] = [['p99, beside a kernel compile', 4300, 40, '÷106'], ['p99.9, 48 CPU-bound tasks', 2475, 18.9, '÷131']]
const ly = (v: number) => 20 + (1 - (Math.log10(v) - 1) / 3) * 200
const slope = `<svg viewBox="0 0 600 260" role="img" aria-labelledby="c6t"><title id="c6t">Wake-up latency, EEVDF then Aegis: p99 beside a kernel compile from 4.3 ms to 40 µs; p99.9 with 48 CPU-bound tasks from 2,475 to 18.9 µs</title>
  ${[10, 100, 1000, 10000].map((t) => `<line x1="150" x2="370" y1="${ly(t)}" y2="${ly(t)}" stroke="${LIGHT}"/><text x="140" y="${ly(t) + 4}" class="axis" text-anchor="end">${t >= 1000 ? t / 1000 + ' ms' : t + ' µs'}</text>`).join('')}
  <text x="180" y="252" class="lab" text-anchor="middle">EEVDF</text><text x="350" y="252" class="lab strong" text-anchor="middle">Aegis</text>
  ${lat.map(([name, a, b, r], i) => `<line x1="180" y1="${ly(a)}" x2="350" y2="${ly(b)}" stroke="${i ? ORANGE : BLUE}" stroke-width="3"/><circle cx="180" cy="${ly(a)}" r="6" fill="${i ? ORANGE : BLUE}"/><circle cx="350" cy="${ly(b)}" r="6" fill="${i ? ORANGE : BLUE}"/><text x="364" y="${ly(b) + (i ? 18 : -6)}" class="val">${r} <tspan class="axis">${name}</tspan></text>`).join('')}</svg>`

document.body.innerHTML = `
<a class="skip" href="#main">Skip to content</a>
<header class="top"><a class="mark" href="/lab/u/data/">devutils</a><nav aria-label="Main"><a href="/tools/">Tools</a><a href="/together/">How they fit</a><a href="/contributions/">Contributions</a><a href="https://github.com/devutils-org">GitHub</a></nav></header>
<main id="main">
  <header class="head">
    <h1>The numbers behind eight Linux tools</h1>
    <p class="dek">Every chart on this page uses figures the tools published, with the condition they were measured under. Where a figure comes from one machine, the chart says so.</p>
  </header>

  <article class="story">
    <section>
      <h2>Before its release, a kernel tool ran on 33 different Linux systems</h2>
      <p>Omniscient reads the kernel directly, so each kernel version and each C library can break it differently. Its releases were installed on these targets by distroproof, another tool from the set.</p>
      <figure>${units()}<figcaption><ul class="key">${groups.map((g) => `<li><span style="background:${g.c}"></span>${g.n} ${g.label}</li>`).join('')}</ul>Linux 4.15 to 7.2, glibc and musl.</figcaption></figure>
      <p>The runs found 27 defects. Slightly more than half were in the tests rather than in the tool, which is what a test matrix is for.</p>
      <figure>${defects}<figcaption>All 27 are fixed. Source: the together page.</figcaption></figure>
    </section>

    <section>
      <h2>The same binary sees almost three times more on one distro than on another</h2>
      <p>A measurement source is usable or it is not, depending on the kernel, its configuration and the permissions. Omniscient lists each one, and gives a reason for every refusal.</p>
      <figure>${sources}<figcaption>Sources Omniscient listed as usable, same binary. Source: the Omniscient page.</figcaption></figure>
    </section>

    <section>
      <h2>A laptop with 1.1 GiB “free” still had 10.5 GiB to give</h2>
      <p>“Free” counts memory nobody uses at all, not even as cache. Linux fills spare memory with cache and gives it back on demand, so the number to watch is “available”. ATFQ explains this with the machine’s own figures.</p>
      <figure>${memory}<figcaption>Real output of <code>atfq free</code> on a laptop. Cache: 7.5 GiB.</figcaption></figure>
    </section>

    <section>
      <h2>An experimental scheduler, ranked against eight others</h2>
      <p>Aegis is still in the lab. Against Linux’s default scheduler, EEVDF, and seven others from the sched_ext project, it scores first overall, mostly on latency. On throughput it is close to EEVDF.</p>
      <figure>
        <div class="tabs" role="tablist" aria-label="Score">${metric.map((m, i) => `<button type="button" role="tab" id="t${i}" aria-selected="${i === 0}" aria-controls="rank" tabindex="${i === 0 ? 0 : -1}">${m}</button>`).join('')}</div>
        <div id="rank" role="tabpanel" aria-labelledby="t0">${ranking(0)}</div>
        <figcaption>Frozen campaigns of 24 November 2026, three rounds, one machine. Higher is better.</figcaption>
      </figure>
      <p>The gains are largest where people notice them: an interactive task waking up while every core is busy.</p>
      <figure>${slope}<figcaption>Log scale. The cost: 3 to 4% of throughput on a saturated client/server load, and 0.5 to 3 µs more at the median.</figcaption></figure>
    </section>

    <section class="method">
      <h2>Method</h2>
      <p>Figures are copied from the tool pages and the together page, which link to their campaigns. Lab tools are labelled as such. The four released tools are <a href="${page('omn')}">Omniscient</a>, <a href="${page('atfq')}">ATFQ</a>, <a href="${page('distroproof')}">distroproof</a> and <a href="${page('xpac')}">xpac</a>; the others are ${tools.slice(4).map((t) => `<a href="${page(t.id)}">${t.name}</a>`).join(', ')}.</p>
    </section>
  </article>
</main>
<footer class="foot"><span>devutils</span><a href="https://github.com/devutils-org">github.com/devutils-org</a></footer>`

const tabs = [...document.querySelectorAll<HTMLButtonElement>('[role=tab]')]
const panel = document.getElementById('rank')!
const select = (i: number) => {
  tabs.forEach((t, j) => { t.setAttribute('aria-selected', String(i === j)); t.tabIndex = i === j ? 0 : -1 })
  panel.setAttribute('aria-labelledby', `t${i}`)
  panel.innerHTML = ranking(i)
}
tabs.forEach((t, i) => {
  t.addEventListener('click', () => select(i))
  t.addEventListener('keydown', (e) => {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
    if (d) { const n = (i + d + tabs.length) % tabs.length; select(n); tabs[n].focus() }
  })
})
switcher('data')
