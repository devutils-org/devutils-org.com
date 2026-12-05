// The redesign prototype: the tools page (/lab/tools/).
import './lab.css'
import { ready, lab, page, repoUrl, touches } from './content.ts'
import { nav, footer, copyable, svg, wire } from './shell.ts'
import type { Tool } from '../tools.ts'

// Omniscient’s status is its field, not a stage: it ships releases.
const stage = (t: Tool) => (/\d/.test(t.status) || !ready.includes(t) ? t.status : 'Released')

const facts = (t: Tool) => t.statusNote.split(' · ').map((f) => `<li>${f}</li>`).join('')

const repo = (t: Tool) => t.repoPrivate
  ? '<span class="muted">Private repository</span>'
  : `<a class="text-link" href="${repoUrl(t)}">Repository ${svg.out}</a>`

const big = (t: Tool) => `
  <article class="tool rise" id="${t.id}" aria-labelledby="${t.id}-name">
    <header>
      <span class="verb">${svg.cube}${t.verb}</span>
      <span class="status ok">${stage(t)}</span>
    </header>
    <h3 id="${t.id}-name">${t.name}</h3>
    <p class="tool-line">${t.line}</p>
    <p>${t.body}</p>
    <ul class="facts">${facts(t)}</ul>
    ${t.command ? copyable(t.command, `Copy the ${t.name} command`) : ''}
    <footer>
      <a class="btn primary small" href="${page(t)}">Open ${t.name} ${svg.arrow}</a>
      ${repo(t)}
    </footer>
  </article>`

const small = (t: Tool) => `
  <article class="tool lab-tool rise" id="${t.id}" aria-labelledby="${t.id}-name">
    <header>
      <span class="verb">${svg.cube}${t.verb}</span>
      <span class="status">${t.status}</span>
    </header>
    <h3 id="${t.id}-name">${t.name}</h3>
    <p class="tool-line">${t.line}</p>
    <p>${t.body}</p>
    <ul class="facts">${facts(t)}</ul>
    <footer>
      <a class="btn ghost small" href="${page(t)}">Read the page ${svg.arrow}</a>
      ${repo(t)}
    </footer>
  </article>`

const jump = (ts: Tool[]) => ts.map((t) => `<a href="#${t.id}">${t.name}</a>`).join('')

const html = `
  ${nav('tools')}
  <main id="main">
    <section class="hero tools-hero wrap">
      <div class="hero-copy">
        <h1>Eight tools.<br /><span>Pick by the question.</span></h1>
        <p class="lede">Four you can install today, four still in the lab. Each one answers a single question about a Linux machine, and says how far its answer goes.</p>
        <div class="actions">
          <a class="btn primary" href="#ready">The four ready ${svg.arrow}</a>
          <a class="btn ghost" href="#compare">Compare them</a>
        </div>
      </div>
      <img class="hero-art" src="/iso/tools.svg" alt="The eight tools as stations on one platform" width="520" height="370" />
    </section>

    <nav class="jump" aria-label="Jump to a tool">
      <div class="wrap jump-row">
        <span>Ready</span>${jump(ready)}<i aria-hidden="true"></i><span>In the lab</span>${jump(lab)}
      </div>
    </nav>

    <section class="band" id="ready" aria-labelledby="r-title">
      <div class="wrap">
        <div class="head rise">
          <h2 id="r-title">Ready to install.<br /><span>Released and tested.</span></h2>
          <p>Public repositories under MIT / Apache-2.0, with versioned releases and the test matrices behind them.</p>
        </div>
        <div class="tools-grid">${ready.map(big).join('')}</div>
      </div>
    </section>

    <section class="band paper" id="lab" aria-labelledby="l-title">
      <div class="wrap">
        <div class="head rise">
          <h2 id="l-title">In the lab.<br /><span>Working, not finished.</span></h2>
          <p>Each page separates what is measured from what is still to prove. Some repositories stay private until then.</p>
        </div>
        <div class="tools-grid">${lab.map(small).join('')}</div>
      </div>
    </section>

    <section class="band" id="compare" aria-labelledby="t-title">
      <div class="wrap">
        <div class="head rise">
          <h2 id="t-title">Side by side.<br /><span>Before you run one.</span></h2>
          <p>What each tool does to the machine it runs on, its status and its licence, in one table.</p>
        </div>
        <div class="table-wrap rise" tabindex="0" role="region" aria-label="Comparison of the eight tools">
          <table>
            <thead><tr><th scope="col">Tool</th><th scope="col">Role</th><th scope="col">On your machine</th><th scope="col">Status</th><th scope="col">Licence</th></tr></thead>
            <tbody>
              ${[...ready, ...lab].map((t) => `<tr><th scope="row"><a href="${page(t)}">${t.name}</a></th><td>${t.verb}</td><td>${touches[t.id]}</td><td><span class="status${ready.includes(t) ? ' ok' : ''}">${stage(t)}</span></td><td>${t.license || '<span class="muted">Not published yet</span>'}</td></tr>`).join('')}
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <section class="end wrap" aria-labelledby="s-title">
      <h2 id="s-title">Independent tools.<br /><span>Checking each other.</span></h2>
      <p>distroproof tests Omniscient, Omniscient holds the others to their read-only promise, xpac installs the reference tools. See the chain that runs them together.</p>
      <div class="actions center">
        <a class="btn primary" href="/together/">How they fit ${svg.arrow}</a>
        <a class="btn ghost" href="/lab/">Back to the start</a>
      </div>
    </section>
  </main>
  ${footer()}`

document.body.innerHTML = html
wire()
