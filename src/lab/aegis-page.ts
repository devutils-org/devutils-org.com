// The redesign prototype: Aegis's page, for variant B (/lab/aegis/tools/aegis/).
// Figures from src/toolpage/aegis.ts and the Aegis site (aegis.devutils-org.com):
// the ranking is the site's own (frozen campaigns of 24 November 2026,
// switch-all mode, 3 rounds, 12 common measures, EEVDF = 1).
import { nav, footer, svg, wire } from './shell.ts'
import { player, videoOf } from './videos.ts'

const SITE = 'https://aegis.devutils-org.com/'

const results = [
  { n: '÷106', label: 'Interactive latency', text: 'An interactive task beside a kernel compile: p99 from 4.3 ms to 40 µs.', gain: true },
  { n: '÷131', label: 'Worst wakeup', text: 'Saturated machine, 48 CPU-bound tasks: p99.9 from 2,475 to 18.9 µs.', gain: true },
  { n: '×2.9', label: 'A real game', text: 'Cyberpunk 2077 beside 48 CPU-bound tasks: 25.7 frames/s under EEVDF, 75.1 under Aegis.', gain: true },
  { n: '1st / 9', label: 'Ranking', text: 'Against 8 schedulers, Linux’s own included: score 2.23, EEVDF = 1.', gain: true },
  { n: '−3 to −4%', label: 'Throughput', text: 'Saturated client/server, 95% confidence interval: the cost of the sched_ext path. About 1% for the kernel version, in a VM.', gain: false },
  { n: '+0.5 to 3 µs', label: 'Median', text: 'When all is well, Aegis answers slightly later than EEVDF: the cost of going through eBPF.', gain: false },
]

const steps = [
  { title: 'Observe', code: 'eBPF counters', text: 'For each task: length of CPU bursts, wakeup frequency, I/O waits. A cost too small to measure.' },
  { title: 'Classify', code: 'integer rules', text: 'Interactive, CPU-bound or I/O. 93 to 99% of classes correct against ground truth.' },
  { title: 'Act', code: '250 µs timer', text: 'On wakeup, an interactive task goes ahead of computation and can preempt it. Computation keeps long slices and its cache.' },
  { title: 'Fall back', code: 'sched_ext', text: 'If Aegis stalls or crashes, the kernel ejects it and returns to EEVDF on its own.' },
]

// the Aegis site's ranking: overall, latency (6 measures), throughput (6 measures)
const ranking = [
  { s: 'Aegis', g: 2.23, lat: 4.54, thr: 1.09 },
  { s: 'flash', g: 1.05, lat: 1.49, thr: 0.75 },
  { s: 'EEVDF (Linux)', g: 1, lat: 1, thr: 1 },
  { s: 'bpfland', g: 0.95, lat: 1.42, thr: 0.63 },
  { s: 'cosmos', g: 0.85, lat: 1.1, thr: 0.66 },
  { s: 'rustland', g: 0.63, lat: 0.51, thr: 0.78 },
  { s: 'lavd', g: 0.41, lat: 0.32, thr: 0.52 },
  { s: 'rusty', g: 0.4, lat: 0.36, thr: 0.45 },
  { s: 'p2dq', g: 0.39, lat: 0.3, thr: 0.51 },
]
type Key = 'g' | 'lat' | 'thr'
const panels: { key: Key; name: string; sub: string }[] = [
  { key: 'g', name: 'Overall', sub: '12 measures' },
  { key: 'lat', name: 'Latency', sub: '6 response-time measures' },
  { key: 'thr', name: 'Throughput', sub: '6 work-done measures' },
]

const fmt = (v: number) => v.toLocaleString('en-US', { maximumSignificantDigits: 3 })

// diverging bars on a log axis centred on EEVDF = 1, as on the Aegis site
function chart(key: Key, name: string) {
  const W = 640, L = 132, R = 56, bh = 26, gap = 10, T = 8, n = ranking.length, H = T + n * (bh + gap) + 26
  const lo = Math.log10(0.25), hi = Math.log10(5)
  const x = (v: number) => L + (W - L - R) * (Math.log10(Math.min(Math.max(v, 0.25), 5)) - lo) / (hi - lo)
  const x1 = x(1)
  const rows = [...ranking].sort((a, b) => b[key] - a[key])
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${name} score of nine schedulers, relative to EEVDF">`
  for (const t of [0.25, 0.5, 1, 2, 4]) s += `<line x1="${x(t)}" x2="${x(t)}" y1="${T - 4}" y2="${H - 22}" class="tick"/><text x="${x(t)}" y="${H - 6}" text-anchor="middle" class="axis">${t === 1 ? 'EEVDF = 1' : '×' + fmt(t)}</text>`
  rows.forEach((o, k) => {
    const y = T + k * (bh + gap), v = o[key], xv = x(v), a = Math.min(xv, x1), w = Math.max(Math.abs(xv - x1), 2)
    const cls = o.s.startsWith('EEVDF') ? 'ref' : v >= 1 ? 'pos' : 'neg'
    const own = o.s === 'Aegis'
    s += `<text x="${L - 10}" y="${y + bh * 0.68}" text-anchor="end" class="name${own ? ' own' : ''}">${o.s}</text>`
    s += `<rect x="${a}" y="${y}" width="${w}" height="${bh}" rx="6" class="rk-bar ${cls}"/>`
    s += `<text x="${(v >= 1 ? xv : x1) + 8}" y="${y + bh * 0.68}" class="val${own ? ' own' : ''}">${fmt(v)}</text>`
  })
  s += `<line x1="${x1}" x2="${x1}" y1="${T - 6}" y2="${H - 22}" class="one"/></svg>`
  return s
}

export function renderAegis() {
  const v = videoOf('aegis')!
  document.body.innerHTML = `
  ${nav('tools')}
  <main id="main">
    <section class="hero tool-hero wrap">
      <div class="hero-copy">
        <a class="crumb" href="../">Tools</a>
        <p class="pill"><span class="dot" aria-hidden="true"></span>Experimental · sched_ext · eBPF · Rust</p>
        <h1>Interactive first.<br /><span>Even under load.</span></h1>
        <p class="lede">When a computer runs at full load, the window you are using stutters. Aegis is an experimental Linux CPU scheduler that recognizes what kind of program each task is and gives priority to whatever must respond quickly.</p>
        <div class="actions">
          <a class="btn primary" href="#results">See the results ${svg.arrow}</a>
          <a class="btn ghost" href="#how">How it works</a>
        </div>
      </div>
      <div class="hero-video">
        <div class="phone">${player(v)}</div>
        <p class="note">The ${v.length} explainer, narrated, with captions.</p>
      </div>
    </section>

    <section class="band" id="results" aria-labelledby="r-title">
      <div class="wrap">
        <div class="head rise">
          <h2 id="r-title">What it wins.<br /><span>And what it costs.</span></h2>
          <p>Measured on one machine against EEVDF, Linux’s default scheduler. Every figure is traced to a campaign on the Aegis site.</p>
        </div>
        <div class="kpis">
          ${results.map((r) => `
          <article class="kpi rise${r.gain ? '' : ' cost'}">
            <span class="kpi-tag">${r.gain ? 'Gain' : 'Cost'} · ${r.label}</span>
            <strong>${r.n}</strong>
            <p>${r.text}</p>
          </article>`).join('')}
        </div>
      </div>
    </section>

    <section class="band" aria-labelledby="p-title">
      <div class="wrap">
        <div class="head rise">
          <h2 id="p-title">A few cores.<br /><span>Hundreds of programs.</span></h2>
          <p>The scheduler decides, thousands of times per second, what runs where and for how long. Linux’s EEVDF is fair: everyone gets their share.</p>
        </div>
        <div class="cards three">
          <article class="card rise"><h3>Fairness is blind.</h3><p>It does not tell a text editor waiting for a keystroke apart from a compile that wants every core.</p></article>
          <article class="card rise"><h3>The stutter.</h3><p>Under load, the editor waits its turn behind the computation: a few milliseconds, enough to feel it.</p></article>
          <article class="card rise"><h3>The manual fix.</h3><p>Today you mark the heavy work by hand with <code>nice</code>. Almost nobody does.</p></article>
        </div>
      </div>
    </section>

    <section class="band" id="how" aria-labelledby="h-title">
      <div class="wrap">
        <div class="head rise">
          <h2 id="h-title">Observe, classify.<br /><span>Then act.</span></h2>
          <p>An eBPF program loaded through <code>sched_ext</code>, the interface Linux 6.12 added to replace the scheduler without recompiling or rebooting, driven by a Rust program.</p>
        </div>
        <ol class="steps">
          ${steps.map((s, i) => `<li class="rise"><span class="num" aria-hidden="true">${i + 1}</span><h3>${s.title}</h3><code>${s.code}</code><p>${s.text}</p></li>`).join('')}
        </ol>
      </div>
    </section>

    <section class="band" id="ranking" aria-labelledby="k-title">
      <div class="wrap">
        <div class="head rise">
          <h2 id="k-title">Nine schedulers.<br /><span>One ranking.</span></h2>
          <p>Every scheduler on the 12 common measures, relative to EEVDF. A score of 2 means twice as good: half the latency or twice the throughput. Each measure is capped at ×10 either way.</p>
        </div>
        <div class="rank rise">
          <div class="rank-top">
            <div class="seg" role="tablist" aria-label="Score">
              ${panels.map((p, i) => `<button type="button" role="tab" id="tab-${p.key}" aria-controls="panel-${p.key}" aria-selected="${i === 0}" tabindex="${i ? -1 : 0}">${p.name}</button>`).join('')}
            </div>
            <div class="legend"><span><i class="sw pos"></i>better than EEVDF</span><span><i class="sw neg"></i>worse</span></div>
          </div>
          ${panels.map((p, i) => `
          <div role="tabpanel" id="panel-${p.key}" aria-labelledby="tab-${p.key}"${i ? ' hidden' : ''}>
            <p class="rank-sub">${p.name} score · ${p.sub}</p>
            <div class="chart">${chart(p.key, p.name)}</div>
          </div>`).join('')}
          <details class="src">
            <summary>The same figures as a table, and their source</summary>
            <div class="table-wrap" tabindex="0" role="region" aria-label="Ranking table">
              <table>
                <thead><tr><th scope="col">Scheduler</th><th scope="col">Overall</th><th scope="col">Latency</th><th scope="col">Throughput</th></tr></thead>
                <tbody>${ranking.map((o) => `<tr><th scope="row">${o.s}</th><td>${fmt(o.g)}</td><td>${fmt(o.lat)}</td><td>${fmt(o.thr)}</td></tr>`).join('')}</tbody>
              </table>
            </div>
            <p class="note">Frozen campaigns of 24 November 2026, whole machine under each scheduler (switch-all mode), default options of the scx schedulers 1.1.4, 3 rounds, 0 failures in 432 runs. Remeasured on 4 December with the current default: 2.22. Overall score: geometric mean of the 12 ratios.</p>
          </details>
        </div>
      </div>
    </section>

    <section class="band" id="limits" aria-labelledby="l-title">
      <div class="wrap">
        <div class="head rise">
          <h2 id="l-title">An experiment.<br /><span>On one machine.</span></h2>
          <p>Aegis is research. The site lists what it does not do better and every condition its figures depend on.</p>
        </div>
        <div class="cards four">
          <article class="card rise"><small>One machine</small><h3>Ryzen 9 3900X, Linux only.</h3><p>Aegis needs sched_ext (kernel 6.12 or later) and root. Other kernels were tried in virtual machines only.</p></article>
          <article class="card rise"><small>Low load</small><h3>9% more energy per request.</h3><p>A small, nearly idle server uses more per request. An opt-in setting reduces the gap but costs a little under load.</p></article>
          <article class="card rise"><small>In the kernel</small><h3>A patch, tested in a VM.</h3><p>The same policy also exists as a patch to the Linux scheduler itself, without sched_ext. Measured in a virtual machine only.</p></article>
          <article class="card rise"><small>Noise</small><h3>Small gaps are not read.</h3><p>Campaigns run 2 to 10 rounds per scenario; differences inside the noise are reported as such, not as wins.</p></article>
        </div>
      </div>
    </section>

    <section class="end wrap" aria-labelledby="s-title">
      <h2 id="s-title">Every campaign.<br /><span>Every chart.</span></h2>
      <p>The ranking, gaming, servers, energy, the kernel version and the project phase by phase, in English and French, with sources for every number.</p>
      <div class="actions center">
        <a class="btn primary" href="${SITE}">Open the Aegis site ${svg.out}</a>
        <a class="btn ghost" href="../">All tools</a>
      </div>
      <p class="fine">Experimental: not for production machines · source repository private for now</p>
    </section>
  </main>
  ${footer()}`
  wire()
}
