// The redesign prototype: the landing page (/lab/).
import { demos, proof, crossings, promises, contributions, lab, ready, page } from './content.ts'
import { nav, footer, copyable, svg, wire } from './shell.ts'
import { opts, toolHref } from './shell.ts'
import { videos, player, poster, src, transcript } from './videos.ts'

const terminal = (label: string, html: string, wide = false) => `
  <figure class="term${wide ? ' wide' : ''}">
    <div class="term-bar"><span></span><span></span><span></span><b>${label}</b></div>
    <pre tabindex="0" aria-label="Terminal: ${label}">${html}</pre>
  </figure>`

const hero = () => {
  const d = demos[0]
  return `
  <section class="hero wrap">
    <div class="hero-copy">
      <p class="pill"><span class="dot" aria-hidden="true"></span>4 tools ready, 4 in the lab</p>
      <h1>Linux tools that<br /><span>show their work.</span></h1>
      <p class="lede">Measure a program, explain a number, test on twenty distros, reconcile your packages. Every answer says what was measured, how, and where it stops.</p>
      <div class="actions">
        <a class="btn primary" href="${opts.base}tools/">Browse the tools ${svg.arrow}</a>
        <a class="btn ghost" href="#questions">See them answer</a>
      </div>
    </div>
    <div class="hero-demo">
      ${terminal(d.label, d.html)}
      <p class="note">Real output of <code>atfq free</code> on a laptop: the short answer, then the machine’s own numbers.</p>
    </div>
  </section>`
}

const proofBar = () => `
  <section class="proof" aria-label="Measured so far">
    <div class="wrap proof-grid">
      ${proof.map((p) => `<div class="rise"><strong>${p.n}</strong><p>${p.text}</p></div>`).join('')}
    </div>
  </section>`


// Aegis first: the figures below are its own narration's.
const aegisFacts = [
  { n: '106×', text: 'shorter worst-case wait for the editor beside a kernel compile: 4.3 ms down to 40 µs' },
  { n: '+3%', text: 'the compile itself finishes faster, not slower' },
  { n: '1st', text: 'of 9 schedulers compared, Linux’s own included' },
]

const watch = () => {
  const [first] = videos
  return `
  <section class="band watch" id="watch" aria-labelledby="w-title">
    <div class="wrap watch-grid">
      <div class="watch-copy">
        <div class="rise">
          <h2 id="w-title">One minute per tool.<br /><span>Start with Aegis.</span></h2>
          <p class="lede">Aegis is a CPU scheduler for Linux, still experimental. Start a kernel build and your editor keeps its turn: here is what it measured.</p>
        </div>
        <dl class="watch-facts rise" data-facts="aegis">
          ${aegisFacts.map((f) => `<div><dt>${f.n}</dt><dd>${f.text}</dd></div>`).join('')}
        </dl>
        <p class="note rise" data-facts="aegis">The price, said in the video too: on saturated servers it gives up 3 to 4% of throughput.</p>
        <div class="rail rise" role="group" aria-label="The other videos">
          ${videos.map((v, i) => `
          <button type="button" class="rail-item" data-video="${v.id}" aria-pressed="${i === 0}">
            <img src="${poster(v.id)}" alt="" width="54" height="96" loading="lazy" />
            <span><strong>${v.name}</strong><small>${v.hook}</small><em>${v.length}</em></span>
          </button>`).join('')}
        </div>
      </div>
      <div class="watch-stage rise">
        <div class="phone">${player(first)}</div>
        <div class="watch-caption">
          <p><strong data-video-name>${first.name}</strong> · <span data-video-hook>${first.hook}</span></p>
          <a class="text-link" data-video-link href="${toolHref(first.id)}">Read the page ${svg.arrow}</a>
        </div>
        <details class="transcript"><summary>Read the narration</summary><p data-transcript>Loading…</p></details>
      </div>
    </div>
  </section>`
}

function wireWatch() {
  const stage = document.querySelector<HTMLElement>('.watch')
  if (!stage) return
  const video = stage.querySelector('video')!
  const text = stage.querySelector<HTMLElement>('[data-transcript]')!
  const details = stage.querySelector('details')!
  let current = videos[0].id
  const load = async () => { text.textContent = (await transcript(current)) || 'The narration is in the video’s captions.' }
  details.addEventListener('toggle', () => { if (details.open) load() })
  stage.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLButtonElement>('[data-video]')
    if (!b || b.dataset.video === current) return
    const v = videos.find((x) => x.id === b.dataset.video)!
    current = v.id
    for (const o of stage.querySelectorAll('[data-video]')) o.setAttribute('aria-pressed', String(o === b))
    video.pause()
    video.poster = poster(v.id)
    video.querySelector('source')!.src = src(v.id)
    video.setAttribute('aria-label', `${v.name} explainer, ${v.length}, narrated with captions`)
    video.load()
    video.play().catch(() => {})
    stage.querySelector('[data-video-name]')!.textContent = v.name
    stage.querySelector('[data-video-hook]')!.textContent = v.hook
    stage.querySelector<HTMLAnchorElement>('[data-video-link]')!.href = toolHref(v.id)
    for (const f of stage.querySelectorAll<HTMLElement>('[data-facts]')) f.hidden = f.dataset.facts !== v.id
    if (details.open) load()
  })
}

const questions = () => `
  <section class="band" id="questions" aria-labelledby="q-title">
    <div class="wrap">
      <div class="head rise">
        <h2 id="q-title">Bring a question.<br /><span>Leave with evidence.</span></h2>
        <p>Pick the situation you are in. Each one is answered by one tool, shown here with its real output.</p>
      </div>
      <div class="ask rise">
        <div class="ask-list" role="tablist" aria-orientation="vertical" aria-label="Situations">
          ${demos.map((d, i) => `
          <button type="button" role="tab" id="tab-${d.tool.id}" aria-controls="panel-${d.tool.id}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">
            <small>${d.situation}</small><strong>${d.question}</strong><em>${d.tool.name}</em>
          </button>`).join('')}
        </div>
        ${demos.map((d, i) => `
        <div class="ask-panel" role="tabpanel" id="panel-${d.tool.id}" aria-labelledby="tab-${d.tool.id}"${i ? ' hidden' : ''}>
          <div class="ask-top">
            <div><h3>${d.tool.name}</h3><p>${d.answer}</p></div>
            <a class="btn ghost small" href="${page(d.tool)}">Open ${d.tool.name} ${svg.arrow}</a>
          </div>
          ${terminal(d.label, d.html, d.wide)}
          <p class="note">${d.caption}</p>
          ${d.tool.command ? copyable(d.tool.command) : ''}
        </div>`).join('')}
      </div>
    </div>
  </section>`

const chain = () => `
  <section class="band paper" aria-labelledby="c-title">
    <div class="wrap">
      <div class="head rise">
        <h2 id="c-title">Independent tools.<br /><span>Checking each other.</span></h2>
        <p>No tool links against another. They meet through files: a JSON report, a TOML matrix, an exit code. Each crossing is a test that can fail.</p>
      </div>
      <img class="chain-art rise" src="/iso/chain.svg" alt="The chain: build, boot, provision, cross, judge" width="980" height="300" />
      <div class="cards three">
        ${crossings.map((c) => `
        <article class="card rise">
          <small>${c.from}</small>
          <h3>${c.title}</h3>
          <p>${c.text}</p>
        </article>`).join('')}
      </div>
      <a class="more" href="/together/">See all eight crossings and the chain ${svg.arrow}</a>
    </div>
  </section>`

const promise = () => `
  <section class="band" aria-labelledby="p-title">
    <div class="wrap split">
      <div class="head rise">
        <h2 id="p-title">Four promises.<br /><span>Kept by every tool.</span></h2>
        <p>The rules the tools share, so you can trust one after trying another.</p>
      </div>
      <ol class="promises">
        ${promises.map((p, i) => `<li class="rise"><span class="num" aria-hidden="true">${i + 1}</span><div><h3>${p.title}</h3><p>${p.text}</p></div></li>`).join('')}
      </ol>
    </div>
  </section>`

const labRow = () => `
  <section class="band paper" aria-labelledby="l-title">
    <div class="wrap">
      <div class="head rise">
        <h2 id="l-title">Four more in the lab.<br /><span>Shown with their limits.</span></h2>
        <p>Not ready to install yet. Each page says what works today and what is still to prove.</p>
      </div>
      <div class="cards four">
        ${lab.map((t) => `
        <a class="card link rise" href="${page(t)}">
          <span class="status">${t.status}</span>
          <h3>${t.name}</h3>
          <p>${t.line}</p>
          <small class="fact">${t.statusNote}</small>
          <span class="go">Read the page ${svg.arrow}</span>
        </a>`).join('')}
      </div>
    </div>
  </section>`

const elsewhere = () => `
  <section class="band" aria-labelledby="e-title">
    <div class="wrap">
      <div class="head rise">
        <h2 id="e-title">The same method.<br /><span>On other people’s code.</span></h2>
        <p>Observe first, measure the change, publish the limits. Applied to open-source projects, with every pull request linked.</p>
      </div>
      <div class="cards three">
        ${contributions.map((c) => `
        <a class="card link figure rise" href="/contributions/${c.slug}/">
          <small>${c.name} · ${c.kind}</small>
          <strong>${c.figure}</strong>
          <p>${c.text}</p>
          <span class="go">Read the record ${svg.arrow}</span>
        </a>`).join('')}
      </div>
    </div>
  </section>`

const start = () => `
  <section class="end wrap" aria-labelledby="s-title">
    <h2 id="s-title">Start with one question.<br /><span>Install one tool.</span></h2>
    <p>Every tool works on its own. ATFQ is the smallest step: it only reads, and it explains what it finds.</p>
    <div class="install">
      <pre tabindex="0"><code><span class="c">$</span> git clone https://github.com/devutils-org/atfq
<span class="c">$</span> cd atfq
<span class="c">$</span> cargo install --path .</code></pre>
      <button type="button" class="copy" data-copy="git clone https://github.com/devutils-org/atfq&#10;cd atfq&#10;cargo install --path ." aria-label="Copy the install commands">${svg.copy}</button>
    </div>
    <p class="fine">From source with a Rust toolchain. Signed static binaries are on <a href="${toolHref('atfq')}#start">ATFQ’s page</a>.</p>
    <div class="actions center">
      <a class="btn primary" href="${opts.base}tools/">Compare the ${ready.length + lab.length} tools ${svg.arrow}</a>
      <a class="btn ghost" href="${toolHref('atfq')}">ATFQ’s page</a>
    </div>
  </section>`

export function renderHome() {
document.body.innerHTML = `${nav('home')}<main id="main">${hero()}${proofBar()}${watch()}${questions()}${chain()}${promise()}${labRow()}${elsewhere()}${start()}</main>${footer()}`
wire()
wireWatch()
}
