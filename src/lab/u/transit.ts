// Universe 5, Transit: the machine drawn as a transit map. Lines are parts of
// the system, stations are questions, the tools are the interchanges.
import './transit.css'
import { tools, esc, page, switcher } from './common.ts'

type P = [number, number]
const lines: { id: string; name: string; color: string; pts: P[] }[] = [
  { id: 'cpu', name: 'Processor', color: '#d22b2b', pts: [[60, 140], [400, 140], [400, 540]] },
  { id: 'mem', name: 'Memory', color: '#1d5fbf', pts: [[60, 320], [620, 320]] },
  { id: 'files', name: 'Files and packages', color: '#1a8a4a', pts: [[400, 320], [540, 460], [990, 460]] },
  { id: 'distro', name: 'Distributions', color: '#6e3fa3', pts: [[620, 320], [760, 180], [1000, 180]] },
  { id: 'kernel', name: 'Kernel and libc', color: '#b07a00', pts: [[760, 60], [760, 460]] },
]

const hubs: Record<string, P> = { aegis: [400, 140], omn: [400, 320], atfq: [620, 320], distroproof: [760, 180], xpac: [760, 460] }

// label side: r(ight), l(eft), t(op), b(ottom)
const stations: { x: number; y: number; q: string; tool: string; side: 'r' | 'l' | 't' | 'b'; line: string }[] = [
  { x: 60, y: 140, q: 'Where does the time go?', tool: 'omn', side: 't', line: 'cpu' },
  { x: 230, y: 140, q: 'A window stutters during a compile', tool: 'aegis', side: 'b', line: 'cpu' },
  { x: 400, y: 540, q: 'Which stack answers faster?', tool: 'archi-bench', side: 'r', line: 'cpu' },
  { x: 60, y: 320, q: '“free” memory near zero', tool: 'atfq', side: 'b', line: 'mem' },
  { x: 230, y: 320, q: 'Is a little swap a problem?', tool: 'atfq', side: 't', line: 'mem' },
  { x: 620, y: 460, q: 'Which files did it write?', tool: 'omn', side: 'b', line: 'files' },
  { x: 990, y: 460, q: 'Packages nobody remembers', tool: 'xpac', side: 'b', line: 'files' },
  { x: 690, y: 250, q: 'Works here, fails there', tool: 'distroproof', side: 'l', line: 'distro' },
  { x: 1000, y: 180, q: 'A clean test machine', tool: 'vmanyware', side: 't', line: 'distro' },
  { x: 760, y: 60, q: 'What can change a program here?', tool: 'distroproof', side: 'r', line: 'kernel' },
  { x: 760, y: 330, q: 'Does the install hold on 16 distros?', tool: 'xpac', side: 'r', line: 'kernel' },
]

// what each tool answers, in the tool pages' own facts
const answers: Record<string, string> = {
  omn: 'Follows one request from arrival to reply across threads and devices, and says how each number was obtained. It also watches which files a process touches: that is how the read-only tools are checked.',
  atfq: 'Gives the short answer first, then your machine’s own numbers: 10.5 GiB available of 15.5 GiB on a laptop where “free” shows 1.1. It only reads.',
  distroproof: 'Boots each target on its own kernel and compares what envprobe sees. Between Ubuntu 18.04 and 22.04: 65 significant differences, and the likely cause named.',
  xpac: 'Lists each package with its provider and why it is there, then shows a plan that expires before anything changes. Its releases are installed on 16 distro images.',
  aegis: 'Beside a kernel compile, the editor’s p99 latency drops from 4.3 ms to 40 µs. One machine, experimental, at a 3 to 4% throughput cost on a saturated server.',
  vmanyware: 'Creates reproducible machines on your own Proxmox homelab, with a preview before anything is created. In development.',
  'archi-bench': 'Runs complete stacks, from browser to data, under the same conditions. A prototype.',
}

const tool = (id: string) => tools.find((t) => t.id === id)!
const lineOf = (id: string) => lines.find((l) => l.id === id)!

function label(s: (typeof stations)[number], i: number) {
  const dx = s.side === 'r' ? 16 : s.side === 'l' ? -16 : 0
  const dy = s.side === 'b' ? 34 : s.side === 't' ? -18 : 5
  const anchor = s.side === 'r' ? 'start' : s.side === 'l' ? 'end' : s.x < 120 ? 'start' : s.x > 880 ? 'end' : 'middle'
  const ax = s.side === 't' || s.side === 'b' ? (s.x < 120 ? s.x - 8 : s.x > 880 ? s.x + 8 : s.x) : s.x + dx
  return `<g class="st" data-i="${i}" role="button" tabindex="0" aria-label="${esc(s.q)}, answered by ${tool(s.tool).name}">
    <circle cx="${s.x}" cy="${s.y}" r="9" class="dot" style="--c:${lineOf(s.line).color}"/>
    <text x="${ax}" y="${s.y + dy}" text-anchor="${anchor}">${esc(s.q)}</text></g>`
}

const hub = (id: string) => {
  const [x, y] = hubs[id]
  const name = tool(id).name
  const w = name.length * 10.5 + 34
  return `<g class="hub" data-tool="${id}" role="button" tabindex="0" aria-label="${name}, interchange">
    <rect x="${x - w / 2}" y="${y - 17}" width="${w}" height="34" rx="17"/>
    <text x="${x}" y="${y + 6}" text-anchor="middle">${name}</text></g>`
}

const map = `<svg viewBox="0 0 1020 600" class="map" aria-labelledby="map-title">
  <title id="map-title">Map of a Linux machine: five lines, eleven questions, five tools at the interchanges</title>
  ${lines.map((l) => `<polyline points="${l.pts.map((p) => p.join(',')).join(' ')}" stroke="${l.color}" class="line"/>`).join('')}
  ${stations.map(label).join('')}
  ${Object.keys(hubs).map(hub).join('')}
</svg>`

document.body.innerHTML = `
<a class="skip" href="#main">Skip to content</a>
<header class="top">
  <a class="mark" href="/lab/u/transit/"><span class="roundel" aria-hidden="true"></span>devutils</a>
  <nav aria-label="Main"><a href="/tools/">Tools</a><a href="/together/">How they fit</a><a href="/contributions/">Contributions</a><a href="https://github.com/devutils-org">GitHub</a></nav>
</header>
<main id="main">
  <section class="intro">
    <h1>Start from your question.</h1>
    <p>A map of a Linux machine. Each station is something you might want to know; the interchanges are the tools that answer. Choose a station.</p>
  </section>
  <section class="board" aria-label="The map">
    <div class="map-wrap" tabindex="-1">${map}</div>
    <p class="map-hint">Scroll the map sideways, or pick from the list of stations below.</p>
    <ul class="legend" aria-label="Lines">${lines.map((l) => `<li><span style="background:${l.color}"></span>${l.name}</li>`).join('')}<li><span class="ix"></span>Interchange: a tool</li></ul>
  </section>
  <section class="info" id="info" aria-live="polite"></section>

  <section class="stops" aria-labelledby="stops-title">
    <h2 id="stops-title">All stations</h2>
    <ul>${stations.map((s, i) => `<li><button type="button" data-i="${i}"><span class="bar" style="background:${lineOf(s.line).color}" aria-hidden="true"></span><span class="q">${esc(s.q)}</span><span class="t">${tool(s.tool).name}</span></button></li>`).join('')}</ul>
  </section>

  <section class="network" aria-labelledby="net-title">
    <h2 id="net-title">How the network was tested</h2>
    <p>The tools never link to each other: one tool’s output is another’s input, and each crossing is a test that can fail. distroproof ran Omniscient on 33 targets and found 27 defects, all fixed. Omniscient watched ATFQ, xpac and envprobe from the kernel: none wrote a file.</p>
    <a href="/together/">See every crossing</a>
  </section>
</main>
<footer class="foot"><span>devutils</span><span>UI-UX-Bench, the eighth tool, compares AI design tools and has no station on this map.</span><a href="https://github.com/devutils-org">github.com/devutils-org</a></footer>`

const info = document.getElementById('info')!
function show(toolId: string, q?: string) {
  const t = tool(toolId)
  info.innerHTML = `
    <div class="sign"><span class="roundel" aria-hidden="true"></span><h2>${t.name}</h2><span class="state">${t.status}</span></div>
    <div class="info-body">
      ${q ? `<p class="from">From the station “${esc(q)}”</p>` : ''}
      <p class="ans">${answers[toolId] ?? esc(t.body)}</p>
      ${t.command ? `<p class="cmd"><code>${esc(t.command)}</code></p>` : ''}
      <a class="go" href="${page(toolId)}">Go to the ${t.name} page</a>
    </div>`
  document.querySelectorAll('.hub').forEach((h) => h.classList.toggle('on', (h as HTMLElement).dataset.tool === toolId))
}
function pick(i: number) {
  const s = stations[i]
  document.querySelectorAll('.st').forEach((g) => g.classList.toggle('on', (g as HTMLElement).dataset.i === String(i)))
  document.querySelectorAll('.stops button').forEach((b) => b.setAttribute('aria-pressed', String((b as HTMLElement).dataset.i === String(i))))
  show(s.tool, s.q)
}
const act = (el: Element | null) => {
  const st = el?.closest<HTMLElement>('[data-i]')
  if (st) { pick(+st.dataset.i!); if (st.tagName === 'BUTTON') info.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); return }
  const h = el?.closest<HTMLElement>('.hub')
  if (h) { document.querySelectorAll('.st').forEach((g) => g.classList.remove('on')); show(h.dataset.tool!) }
}
document.addEventListener('click', (e) => act(e.target as Element))
document.querySelector('.map')!.addEventListener('keydown', (e) => {
  const k = (e as KeyboardEvent).key
  if (k === 'Enter' || k === ' ') { e.preventDefault(); act(e.target as Element) }
})
pick(1)
switcher('transit')
