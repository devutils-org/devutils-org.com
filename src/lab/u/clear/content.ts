// Shared content for the plain-words art directions: the same words and numbers
// in every direction, so only the art direction changes between tests.
import { switcher } from '../common.ts'
import { targets, defects, memory, slope, sources, familiesChart, hatchDefs } from '../combo/charts.ts'
import { ansiToHtml } from '../../../omn/ansi.ts'
import request from '../../../omn/captures/request.ansi?raw'
export { targets, defects, memory, slope, sources, familiesChart, hatchDefs }
export { player, videoOf } from '../../videos.ts'

export const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] ?? c)
export const isTool = () => /\/omn\/?$/.test(location.pathname)
export const repo = 'https://github.com/devutils-org/omniscient'

const words: Record<string, string> = {
  distro: 'A version of Linux put together by a project, such as Ubuntu, Fedora or Debian.',
  kernel: 'The core of Linux, which runs programs and talks to the hardware.',
  terminal: 'The window where you type commands.',
  ms: 'A millisecond (ms) is a thousandth of a second. A microsecond (µs) is a millionth.',
  request: 'One job a program is asked to do, such as answering one visit to a website.',
  cache: 'Copies of files kept in memory so they open faster. Linux gives this memory back as soon as a program needs it.',
}
let gn = 0
/** a word that opens to its meaning, in place */
export const g = (key: keyof typeof words, label: string) => {
  const id = `gl${gn++}`
  return `<button type="button" class="g" data-toggle aria-expanded="false" aria-controls="${id}">${label}</button><span class="gdef" id="${id}" hidden> (${words[key]})</span>`
}
export const cmd = (c: string, cls = 'cmd') => `<p class="${cls}"><code tabindex="0">${esc(c)}</code><button type="button" data-copy="${esc(c)}" aria-label="Copy: ${esc(c)}">Copy</button></p>`

export type Tool = { id: string; name: string; href: string; c: string; line: string; body: string; ask: string }
export const tools = (omnHref: string): Tool[] => [
  { id: 'omn', name: 'Omniscient', href: omnHref, c: 'omn top -- ./your-program', ask: 'Why is my program slow?',
    line: 'Finds out why a program is slow.',
    body: 'It watches a program while it runs and shows where its time goes: working, or waiting for the disk, the network or another part of the program.' },
  { id: 'atfq', name: 'ATFQ', href: '/tools/atfq/', c: 'atfq free --why', ask: 'What does this number mean?',
    line: 'Explains the numbers your computer shows.',
    body: 'Ask about memory, swap or an error message. It answers in plain words, with your computer’s own figures, and points out the usual traps.' },
  { id: 'distroproof', name: 'distroproof', href: '/tools/distroproof/', c: 'distroproof up', ask: 'Will it work on other Linux?',
    line: 'Checks your program on other versions of Linux.',
    body: 'It starts each version for you and runs your program on it. When one fails, it tells you what is different there.' },
  { id: 'xpac', name: 'xpac', href: '/tools/xpac/', c: 'xpac why apt:curl:amd64', ask: 'What is installed, and why?',
    line: 'Shows what is installed on your computer, and why.',
    body: 'Every piece of software, where it came from and what needs it. To clean up, it writes a plan and waits for your yes.' },
]

export const lab = [
  { name: 'Aegis', href: '/tools/aegis/', body: 'When your computer is busy with a long job, the window you type in can stutter. Aegis is an experiment that gives that window priority.' },
  { name: 'VMAnyware', href: '/tools/vmanyware/', body: 'Create the same test computer again and again on your home server, with a preview first.' },
  { name: 'Archi-Bench', href: '/tools/archi-bench/', body: 'Compare two ways of building the same web application, under the same conditions.' },
  { name: 'UI-UX-Bench', href: '/tools/ui-ux-bench/', body: 'Give the same design briefs to different AI design tools and compare the results.' },
]

export type Claim = { n: string; unit?: string; claim: string; how: string; more: string; fig?: string; tool?: [string, string] }
export const claims = (omnHref: string): Claim[] => [
  { n: '27', claim: 'bugs found in Omniscient before its release.', fig: defects(), tool: ['Omniscient', omnHref],
    how: 'distroproof installed Omniscient on 33 different setups of Linux, old and new, and ran its tests on each.', more: '13 bugs were in the tool and 14 in its tests. A bug in a test matters too: it can hide a real problem. All were fixed.' },
  { n: '10.5', unit: 'GiB', claim: 'still available on a laptop where “free” says 1.1.', fig: memory(), tool: ['ATFQ', '/tools/atfq/'],
    how: 'Linux uses spare memory to keep files ready, and gives it back the moment a program asks.', more: 'ATFQ’s summary must match what Linux itself reports, to the byte, on every test machine.' },
  { n: '0', claim: 'files written by the tools that promise only to read.', tool: ['ATFQ', '/tools/atfq/'],
    how: 'Omniscient watched ATFQ, xpac and a helper tool while they ran, from the core of Linux.', more: 'None of them created, changed or removed a file. The check runs again every time the tools are tested together.' },
  { n: '65', claim: 'differences between two versions of Ubuntu. One of them broke the program.', tool: ['distroproof', '/tools/distroproof/'],
    how: 'distroproof compared Ubuntu 18.04, where the program failed, with 22.04, where it worked.', more: 'It pointed to the cause: a file the program reads from the kernel is missing on 18.04.' },
  { n: '96', claim: 'things Omniscient can measure on Fedora. Same program on an old Ubuntu: 36.', fig: sources(), tool: ['Omniscient', omnHref],
    how: 'Each computer allows different measurements. Omniscient checks what yours allows.', more: 'For each thing it can’t measure, it says why. Those reasons matched a separate tool on all 21 setups where this was checked.' },
  { n: '106×', claim: 'shorter waits for the window you type in, during a big compile.', fig: slope(), tool: ['Aegis', '/tools/aegis/'],
    how: 'Aegis is an experiment that gives the window you use priority over long background jobs.', more: 'Measured on one machine. It costs 3 to 4% of speed on a fully loaded server. Still in the lab.' },
]

export const omnClaims: Claim[] = [
  { n: '33', claim: 'setups of Linux it was tested on before its release, old and new.', fig: targets(),
    how: 'distroproof, another tool from the set, started each one with its own kernel and ran Omniscient’s tests there.', more: 'From Linux 4.15 to 7.2, on 17 versions of Linux, 5 variants, 3 for ARM processors and 8 containers.' },
  { n: '27', claim: 'bugs found by those tests. All fixed.', fig: defects(),
    how: '13 were in Omniscient itself, 14 in its tests.', more: 'A test that is wrong can hide a real problem, so those count too.' },
  { n: '96', claim: 'things it can measure on Fedora. On an old Ubuntu: 36.', fig: sources(),
    how: 'Each computer allows different measurements, depending on its version and settings.', more: 'Omniscient checks what yours allows, and for each thing it can’t measure, it says why.' },
  { n: '21', claim: 'setups where its reasons for not measuring were checked by a separate tool. They matched on every one.',
    how: 'envprobe, a separate tool, reads the same computer its own way.', more: 'When Omniscient says “I can’t measure this, because…”, the reason is not a guess.' },
]

/** a claim that opens to its evidence; the markup is the same, each direction styles it */
let cn = 0
export const claimCard = (c: Claim, cls = '') => {
  const i = cn++
  return `<li class="claim ${cls}">
    <button type="button" data-toggle data-label="How do we know?|Close" aria-expanded="false" aria-controls="r${i}" id="b${i}">
      <span class="n">${c.n}${c.unit ? `<small>${c.unit}</small>` : ''}</span>
      <span class="c">${c.claim}</span>
      <span class="ask">How do we know?</span>
    </button>
    <div class="receipt" id="r${i}" role="region" aria-labelledby="b${i}" hidden>
      <p>${c.how}</p><p>${c.more}</p>${c.fig ?? ''}
      ${c.tool ? `<p><a href="${c.tool[1]}">The ${c.tool[0]} page</a></p>` : ''}
    </div>
  </li>`
}

// three requests to the same test server, from Omniscient's recorded capture
export const reqs: [string, number, number, string, string][] = [
  ['a003', 5.0, 96.2, 'disk', 'waiting for the disk'],
  ['a002', 2.33, 89.0, 'lock', 'waiting for another part of the program'],
  ['a004', 2.21, 98.7, 'net', 'waiting for the network'],
]
export const requestBars = (cls = '') => `<ul class="rbars ${cls}">${reqs.map(([id, ms, pct, k, label]) => `
  <li><p><b>${id} · ${ms.toFixed(2)} ms</b> · ${Math.round(pct)}% ${label}</p><span class="rb" style="width:${((ms / 5.49) * 100).toFixed(1)}%" aria-hidden="true"><span class="st-${k}" style="width:${pct}%"></span></span></li>`).join('')}</ul>`

export const notes: [string, string, string][] = [
  ['300 requests served', 'The summary', 'The program answered 300 requests. A typical one took 2.18 ms; the slowest, 5.49 ms.'],
  ['its life by state', 'One line per request', 'The bar shows what the request was doing from start to finish. The colours: working, waiting for the network, waiting for the disk, or waiting for another part of the program (lock/sleep).'],
  ['disk 96.2%', 'In a word', 'The right-hand column sums it up. Request a003 spent 96% of its time waiting for the disk: that is where to look.'],
  ['from its first byte in', 'Zoom on one request', 'Request a001 took 159 µs, from the moment it arrived to the moment it left.'],
  ['evidence', 'How it knows', 'What links each number to this request. Here, the network connection the request came in on.'],
  ['what sets it apart', 'What makes it different', 'Compared with the 299 others, this one waited 93 µs longer for the network.'],
]
/** the real capture with numbered marks at the start of the lines the notes explain */
export function screen() {
  let h = ansiToHtml(request)
  notes.forEach(([s], i) => { const k = h.indexOf(s); if (k < 0) return; const at = h.lastIndexOf('\n', k) + 1; h = h.slice(0, at) + `<span class="mk" aria-hidden="true">${i + 1}</span>` + h.slice(at) })
  return `<div class="screen-scroll" tabindex="0" role="region" aria-label="Omniscient screen, scrolls sideways"><pre class="term">${h}</pre></div>`
}

export const omn = {
  line: 'Finds out why a program is slow.',
  lede: 'It watches a program while it runs and shows where its time goes: working, or waiting for the disk, the network or another part of the program. For each number, it tells you how it knows.',
  limits: [
    'Always tell which program used the graphics card. That depends on the card and its driver.',
    'Tell when the disk has finished saving a file. It sees when a program writes it, which comes earlier.',
    'Run on Windows or macOS. It is for Linux only.',
  ],
  steps: [
    { t: 'Install it', d: `Pick the download for your system in the <a href="${repo}/blob/main/docs/install.md">installation guide</a>.`, c: '' },
    { t: 'See what your computer allows', d: 'A list of what it can measure here, and why not for the rest.', c: 'omn list' },
    { t: 'Watch your program', d: 'Put your own command in place of <code>./your-program</code>.', c: 'omn top -- ./your-program' },
  ],
  tech: [
    'Sources: perf_event_open, eBPF, procfs, sysfs and netlink, read directly. No perf, bpftrace or bcc underneath.',
    'Evidence for each link: propagated identity, key, wake-up or timing.',
    'Runs can be recorded and replayed. Sessions are described in YAML, JSON or TOML.',
    'x86_64 archives for glibc 2.17+ and musl. NVIDIA sources need dynamic loading, so the static build goes without them.',
    'arm64 targets were emulated. eBPF sources need the matching capabilities.',
  ],
}
export const experts = (summary = 'For experts: technical details') => `<details class="deep"><summary>${summary}</summary><div class="deep-body"><ul class="tech">${omn.tech.map((t) => `<li>${t}</li>`).join('')}</ul>${familiesChart()}<p><a href="${repo}">Source code and reference</a></p></div></details>`

/** toggles, copy buttons and the lab switcher */
export function wire(current: string) {
  document.addEventListener('click', async (e) => {
    const t = e.target as Element
    const tg = t.closest<HTMLButtonElement>('[data-toggle]')
    if (tg) {
      const open = tg.getAttribute('aria-expanded') !== 'true'
      tg.setAttribute('aria-expanded', String(open))
      document.getElementById(tg.getAttribute('aria-controls')!)!.hidden = !open
      const lab = tg.dataset.label?.split('|'); const ask = tg.querySelector('.ask')
      if (lab && ask) ask.textContent = open ? lab[1] : lab[0]
      return
    }
    const cp = t.closest<HTMLButtonElement>('[data-copy]')
    if (cp) { try { await navigator.clipboard.writeText(cp.dataset.copy ?? ''); cp.textContent = 'Copied'; setTimeout(() => (cp.textContent = 'Copy'), 1400) } catch { /* no clipboard */ } }
  })
  switcher(current)
}

// two small drawings, for distroproof and xpac
const svg = (w: number, h: number, title: string, body: string) => `<svg viewBox="0 0 ${w} ${h}" role="img"><title>${title}</title>${body}</svg>`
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
