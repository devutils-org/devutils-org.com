// Plain words, varied composition: header, footer, glossary, claims, copy.
import './clear.css'
import { switcher } from '../common.ts'
import { hatchDefs } from '../combo/charts.ts'

export const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] ?? c)
export const OMN = '/lab/u/clear/omn/'

const words: Record<string, string> = {
  distro: 'A version of Linux put together by a project, such as Ubuntu, Fedora or Debian.',
  kernel: 'The core of Linux, which runs programs and talks to the hardware.',
  terminal: 'The window where you type commands.',
  ms: 'A millisecond (ms) is a thousandth of a second. A microsecond (µs) is a millionth.',
  request: 'One job a program is asked to do, such as answering one visit to a website.',
  cache: 'Copies of files kept in memory so they open faster. Linux gives this memory back as soon as a program needs it.',
}
let n = 0
export const g = (key: keyof typeof words, label: string) => {
  const id = `gl${n++}`
  return `<button type="button" class="g" aria-expanded="false" aria-controls="${id}">${label}</button><span class="gdef" id="${id}" hidden> (${words[key]})</span>`
}

export const header = () => `
<a class="skip" href="#main">Skip to content</a>
${hatchDefs}
<header class="top">
  <a class="mark" href="/lab/u/clear/">devutils</a>
  <nav aria-label="Main"><a href="/lab/u/clear/#tools">Tools</a><a href="/together/">How they are tested</a><a href="/contributions/">Contributions</a><a href="https://github.com/devutils-org">GitHub</a></nav>
</header>`

export const footer = () => `<footer class="foot"><p>devutils: free, open-source tools for Linux.</p><a href="https://github.com/devutils-org">github.com/devutils-org</a></footer>`

export const cmd = (c: string) => `<p class="cmd"><code tabindex="0">${esc(c)}</code><button type="button" data-copy="${esc(c)}" aria-label="Copy: ${esc(c)}">Copy</button></p>`

export type Claim = { n: string; unit?: string; claim: string; how: string; more: string; fig?: string; tool?: [string, string]; size?: 'xl' | 'l' | 'm' }
export const claimCard = (c: Claim, i: number) => `
  <li class="claim ${c.size ?? 'm'}">
    <button type="button" aria-expanded="false" aria-controls="r${i}" id="b${i}">
      <span class="n">${c.n}${c.unit ? `<small>${c.unit}</small>` : ''}</span>
      <span class="c">${c.claim}</span>
      <span class="ask">How do we know?</span>
    </button>
    <div class="receipt" id="r${i}" role="region" aria-labelledby="b${i}" hidden>
      <p>${c.how}</p><p>${c.more}</p>${c.fig ?? ''}
      ${c.tool ? `<p><a href="${c.tool[1]}">The ${c.tool[0]} page</a></p>` : ''}
    </div>
  </li>`

export function wire(current = 'clear') {
  document.addEventListener('click', async (e) => {
    const t = e.target as Element
    const gl = t.closest<HTMLButtonElement>('.g')
    if (gl) {
      const open = gl.getAttribute('aria-expanded') !== 'true'
      gl.setAttribute('aria-expanded', String(open))
      document.getElementById(gl.getAttribute('aria-controls')!)!.hidden = !open
      return
    }
    const cl = t.closest<HTMLButtonElement>('.claim > button')
    if (cl) {
      const open = cl.getAttribute('aria-expanded') !== 'true'
      cl.setAttribute('aria-expanded', String(open))
      cl.querySelector('.ask')!.textContent = open ? 'Close' : 'How do we know?'
      document.getElementById(cl.getAttribute('aria-controls')!)!.hidden = !open
      return
    }
    const cp = t.closest<HTMLButtonElement>('[data-copy]')
    if (cp) { try { await navigator.clipboard.writeText(cp.dataset.copy ?? ''); cp.textContent = 'Copied'; setTimeout(() => (cp.textContent = 'Copy'), 1400) } catch { /* no clipboard */ } }
  })
  switcher(current)
}

// small figures, one per tool, all from published numbers
const svg = (w: number, h: number, title: string, body: string) => `<svg viewBox="0 0 ${w} ${h}" role="img"><title>${title}</title>${body}</svg>`

// three requests to the same test server, from Omniscient's recorded capture
export const reqs: [string, number, number, string, string][] = [
  ['a003', 5.0, 96.2, 'disk', 'waiting for the disk'],
  ['a002', 2.33, 89.0, 'lock', 'waiting for another part of the program'],
  ['a004', 2.21, 98.7, 'net', 'waiting for the network'],
]
export const requestBars = (big = false) => `<ul class="rbars${big ? ' big' : ''}">${reqs.map(([id, ms, pct, k, label]) => `
  <li><p><b>${id} · ${ms.toFixed(2)} ms</b> · ${Math.round(pct)}% ${label}</p><span class="rb" style="width:${((ms / 5.49) * 100).toFixed(1)}%" aria-hidden="true"><span class="st-${k}" style="width:${pct}%"></span></span></li>`).join('')}</ul>`

export function memoryMini() {
  const W = 420, s = (v: number) => (v / 15.5) * W
  return svg(W, 112, 'Of 15.5 GiB, the free command shows 1.1 GiB free; 10.5 GiB is available',
    `<text x="0" y="14" class="t-lab">“free” says</text><rect x="0" y="22" width="${W}" height="20" class="k-track"/><rect x="0" y="22" width="${s(1.1)}" height="20" class="k-acc"/><text x="${s(1.1) + 8}" y="37" class="t-val">1.1 GiB</text>
     <text x="0" y="70" class="t-lab">ATFQ says</text><rect x="0" y="78" width="${W}" height="20" class="k-track"/><rect x="0" y="78" width="${s(10.5)}" height="20" class="k-main"/><text x="${s(10.5) - 8}" y="93" class="t-inv" text-anchor="end">10.5 GiB available</text>`)
}

export function versionsMini() {
  const box = (x: number, name: string, ok: boolean) => `<rect x="${x}" y="8" width="180" height="78" rx="4" class="${ok ? 'pen' : 'pen hatch'}"/><text x="${x + 14}" y="38" class="t-lab b">${name}</text><text x="${x + 14}" y="66" class="t-lab">${ok ? '✓ the program works' : '✗ the program fails'}</text>`
  return svg(420, 150, 'Ubuntu 22.04: the program works. Ubuntu 18.04: it fails. 65 differences; the one that matters is a missing kernel file.',
    `${box(0, 'Ubuntu 22.04', true)}${box(240, 'Ubuntu 18.04', false)}<path d="M186 47 L 234 47" class="pen dash"/>
     <text x="0" y="116" class="t-lab"><tspan class="b">65 differences.</tspan> The one that matters:</text><text x="0" y="140" class="t-lab">a file from the kernel is missing on 18.04.</text>`)
}

export function planMini() {
  const step = (x: number, a: string, b: string, k: string) => `<rect x="${x}" y="10" width="124" height="70" rx="4" class="pen ${k}"/><text x="${x + 62}" y="40" class="t-lab b" text-anchor="middle">${a}</text><text x="${x + 62}" y="62" class="t-lab" text-anchor="middle">${b}</text>`
  return svg(420, 140, 'xpac: it lists what is installed, writes a plan, and changes nothing until you say yes. Seven sources: APT, Pacman, RPM/DNF, Flatpak, Homebrew, apk, Portage.',
    `${step(0, 'List', 'what you have', 'wash-b')}<path d="M126 45 L 146 45" class="pen"/>${step(148, 'Plan', 'what would change', 'dash')}<path d="M274 45 L 294 45" class="pen"/>${step(296, 'Your yes', 'then it acts', 'wash-a')}
     <text x="0" y="112" class="t-lab">Works with APT, Pacman, RPM/DNF, Flatpak,</text><text x="0" y="134" class="t-lab">Homebrew, apk and Portage.</text>`)
}
