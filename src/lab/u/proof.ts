// Universe 4, Proof: a poster of claims, each one turns over to show how it is known.
import './proof.css'
import { tools, esc, page, switcher } from './common.ts'

type Claim = { n: string; unit?: string; claim: string; how: string; condition: string; tool: string; cmd?: string; lab?: boolean }

const claims: Claim[] = [
  {
    n: '27', claim: 'defects found in Omniscient before its release.', tool: 'omn',
    how: 'distroproof ran Omniscient’s test suite on 33 targets: 17 distro images on their own kernels, 5 variants, 3 arm64 images and 8 rootless containers.',
    condition: '13 were in the tool, 14 in its tests. All are fixed.',
  },
  {
    n: '0', claim: 'files written by the tools that promise to only read.', tool: 'atfq',
    how: 'Omniscient followed every process ATFQ, xpac and envprobe started, from the kernel, during the cross-tool chain.',
    condition: 'None created, renamed, removed or synced a file. The check runs again with each chain.',
  },
  {
    n: '10.5', unit: 'GiB', claim: 'available, on a laptop where “free” shows 1.1.', tool: 'atfq', cmd: 'atfq free --why',
    how: 'ATFQ reads /proc/meminfo and explains the two columns: free is memory nobody uses, available is what programs can still get.',
    condition: 'In every test guest, its summary must match /proc/meminfo byte for byte.',
  },
  {
    n: '65', claim: 'differences between Ubuntu 18.04 and 22.04 that can change how a program runs.', tool: 'distroproof', cmd: 'distroproof up',
    how: 'distroproof boots each target on its own kernel and runs envprobe, then compares the reports.',
    condition: 'It names the likely cause of the failure: /sys/kernel/btf/vmlinux is missing on 18.04.',
  },
  {
    n: '16', claim: 'distro images xpac’s releases are installed on.', tool: 'xpac',
    how: 'The GNU and musl builds are installed by distroproof on every image, root and lockdown included.',
    condition: 'Package changes still need a plan you read and confirm; a saved plan carries an expiry and is checked again before it runs.',
  },
  {
    n: '÷106', claim: 'the p99 latency of an interactive task beside a kernel compile.', tool: 'aegis', lab: true,
    how: 'From 4.3 ms under EEVDF, Linux’s default scheduler, to 40 µs under Aegis.',
    condition: 'One machine. Experimental. On a saturated client/server load, throughput drops 3 to 4%.',
  },
]

const card = (c: Claim, i: number) => `
  <li class="claim${c.lab ? ' is-lab' : ''}">
    <button type="button" aria-expanded="false" aria-controls="r${i}" id="b${i}">
      <span class="n">${c.n}${c.unit ? `<small>${c.unit}</small>` : ''}</span>
      <span class="c">${c.claim}</span>
      <span class="ask">How is this known?</span>
    </button>
    <div class="receipt" id="r${i}" role="region" aria-labelledby="b${i}" hidden>
      <dl>
        <div><dt>How</dt><dd>${c.how}</dd></div>
        <div><dt>Condition</dt><dd>${c.condition}</dd></div>
        <div><dt>Tool</dt><dd><a href="${page(c.tool)}">${tools.find((t) => t.id === c.tool)!.name}</a>${c.lab ? ', lab work' : ''}${c.cmd ? `, <code>${esc(c.cmd)}</code>` : ''}</dd></div>
      </dl>
    </div>
  </li>`

document.body.innerHTML = `
<a class="skip" href="#main">Skip to content</a>
<header class="top">
  <a class="mark" href="/lab/u/proof/">devutils</a>
  <nav aria-label="Main"><a href="/tools/">Tools</a><a href="/together/">How they fit</a><a href="/contributions/">Contributions</a><a href="https://github.com/devutils-org">GitHub</a></nav>
</header>
<main id="main">
  <section class="head">
    <h1>Check it.</h1>
    <p>Linux tools that give the answer and how it was obtained. This page works the same way: every number on it opens to its evidence.</p>
  </section>
  <ol class="claims">${claims.map(card).join('')}</ol>

  <section class="rule" aria-labelledby="rule-title">
    <h2 id="rule-title">The rule the tools follow</h2>
    <ol>
      <li><p><strong>A number comes with its source.</strong> Omniscient says how each value was obtained, what was lost and how far to trust it.</p></li>
      <li><p><strong>A refusal names its reason.</strong> A missing probe or a denied value says why, so you or another tool can check it.</p></li>
      <li><p><strong>Nothing changes without a plan.</strong> xpac shows what it will do, and waits for a yes.</p></li>
    </ol>
  </section>

  <section class="list" aria-labelledby="list-title">
    <h2 id="list-title">Eight tools</h2>
    <div class="scroll" role="region" aria-label="The eight tools" tabindex="0"><table>
      <thead><tr><th scope="col">Tool</th><th scope="col">Answers</th><th scope="col">State</th></tr></thead>
      <tbody>${tools.map((t, i) => `<tr${i > 3 ? ' class="wip"' : ''}><th scope="row"><a href="${page(t.id)}">${t.name}</a></th><td>${t.line}</td><td>${t.status}</td></tr>`).join('')}</tbody>
    </table></div>
  </section>
</main>
<footer class="foot"><span>devutils</span><a href="https://github.com/devutils-org">github.com/devutils-org</a></footer>`

document.querySelector('.claims')!.addEventListener('click', (e) => {
  const b = (e.target as Element).closest<HTMLButtonElement>('button[aria-expanded]')
  if (!b) return
  const open = b.getAttribute('aria-expanded') !== 'true'
  b.setAttribute('aria-expanded', String(open))
  b.querySelector('.ask')!.textContent = open ? 'Close the evidence' : 'How is this known?'
  document.getElementById(b.getAttribute('aria-controls')!)!.hidden = !open
})
switcher('proof')
