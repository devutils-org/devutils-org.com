// Charts and plates for the combined direction (Proof + Field guide + Data story).
// Colours come from CSS classes, so both skins restyle them:
//   k-main (main series), k-acc (the accent), k-mute (secondary), k-track (empty)
//   t-lab, t-val, t-axis, t-inv (text on a filled bar)
import { families } from '../../../omn/families.ts'

const svg = (w: number, h: number, title: string, body: string) =>
  `<svg viewBox="0 0 ${w} ${h}" role="img"><title>${title}</title>${body}</svg>`

// 33 targets, as units
const groups = [
  { n: 17, label: 'distro images, each on its own kernel', k: 'k-main' },
  { n: 5, label: 'variants', k: 'k-main o6' },
  { n: 3, label: 'arm64 images, emulated', k: 'k-acc' },
  { n: 8, label: 'rootless containers', k: 'k-mute' },
]
export function targets() {
  let i = 0
  const cells = groups.flatMap((g) => Array.from({ length: g.n }, () => { const x = (i % 11) * 34, y = Math.floor(i / 11) * 34; i++; return `<rect x="${x}" y="${y}" width="28" height="28" rx="2" class="${g.k}"/>` }))
  return `<figure class="fig">${svg(370, 98, '33 targets: 17 distro images, 5 variants, 3 arm64 images, 8 rootless containers', cells.join(''))}
    <figcaption><ul class="key">${groups.map((g) => `<li><i class="${g.k}"></i>${g.n} ${g.label}</li>`).join('')}</ul>Linux 4.15 to 7.2, glibc and musl.</figcaption></figure>`
}

export function defects() {
  const a = (13 / 27) * 600
  return `<figure class="fig">${svg(600, 50, '27 defects: 13 in the tool, 14 in its tests',
    `<rect x="0" y="6" width="${a - 2}" height="34" class="k-main"/><rect x="${a}" y="6" width="${600 - a}" height="34" class="k-mute"/>
     <text x="10" y="29" class="t-inv">13 in the tool</text><text x="${a + 10}" y="29" class="t-lab">14 in its tests</text>`)}
    <figcaption>All fixed before the release.</figcaption></figure>`
}

export function sources() {
  const s = (v: number) => (v / 96) * 430
  return `<figure class="fig">${svg(600, 110, 'Sources usable by the same binary: 36 on Ubuntu 18.04, 96 on Fedora',
    `<text x="0" y="27" class="t-lab">Ubuntu 18.04</text><rect x="140" y="8" width="${s(36)}" height="28" class="k-mute"/><text x="${140 + s(36) + 8}" y="28" class="t-val">36</text>
     <text x="0" y="83" class="t-lab">Fedora</text><rect x="140" y="64" width="${s(96)}" height="28" class="k-main"/><text x="${140 + s(96) - 8}" y="84" class="t-inv" text-anchor="end">96</text>`)}
    <figcaption>Same binary. Each refusal comes with its reason.</figcaption></figure>`
}

export function memory() {
  const W = 560, sx = (v: number) => (v / 15.5) * W
  return `<figure class="fig">${svg(600, 150, 'Of 15.5 GiB, 1.1 GiB is free and 10.5 GiB is available',
    `<text x="0" y="16" class="t-lab">What “free” shows</text>
     <rect x="0" y="24" width="${W}" height="28" class="k-track"/><rect x="0" y="24" width="${sx(1.1)}" height="28" class="k-acc"/><text x="${sx(1.1) + 8}" y="44" class="t-val">1.1 GiB</text>
     <text x="0" y="86" class="t-lab">What your programs can still get</text>
     <rect x="0" y="94" width="${W}" height="28" class="k-track"/><rect x="0" y="94" width="${sx(10.5)}" height="28" class="k-main"/><text x="${sx(10.5) - 8}" y="114" class="t-inv" text-anchor="end">10.5 GiB available</text>
     <text x="${W}" y="145" class="t-axis" text-anchor="end">15.5 GiB in total</text>`)}
    <figcaption>Real output of <code>atfq free</code> on a laptop.</figcaption></figure>`
}

export function slope() {
  const lat: [string, number, number, string][] = [['p99, beside a kernel compile', 4300, 40, '÷106'], ['p99.9, 48 CPU-bound tasks', 2475, 18.9, '÷131']]
  const ly = (v: number) => 16 + (1 - (Math.log10(v) - 1) / 3) * 190
  return `<figure class="fig">${svg(600, 240, 'Wake-up latency, EEVDF then Aegis: p99 from 4.3 ms to 40 µs; p99.9 from 2,475 to 18.9 µs',
    `${[10, 100, 1000, 10000].map((t) => `<line x1="110" x2="330" y1="${ly(t)}" y2="${ly(t)}" class="grid"/><text x="100" y="${ly(t) + 4}" class="t-axis" text-anchor="end">${t >= 1000 ? t / 1000 + ' ms' : t + ' µs'}</text>`).join('')}
     <text x="140" y="234" class="t-lab" text-anchor="middle">EEVDF</text><text x="310" y="234" class="t-lab b" text-anchor="middle">Aegis</text>
     ${lat.map(([name, a, b, r], i) => `<line x1="140" y1="${ly(a)}" x2="310" y2="${ly(b)}" class="ln ${i ? 'k-mute-s' : 'k-main-s'}"/><circle cx="140" cy="${ly(a)}" r="6" class="${i ? 'k-mute' : 'k-main'}"/><circle cx="310" cy="${ly(b)}" r="6" class="${i ? 'k-mute' : 'k-main'}"/><text x="324" y="${ly(b) + (i ? 18 : -6)}" class="t-val">${r} <tspan class="t-axis">${name}</tspan></text>`).join('')}`)}
    <figcaption>Log scale. One machine, against EEVDF, Linux’s default.</figcaption></figure>`
}

export const rank: [string, number, number, number][] = [['Aegis', 2.23, 4.54, 1.09], ['flash', 1.05, 1.49, 0.75], ['EEVDF', 1, 1, 1], ['bpfland', 0.95, 1.42, 0.63], ['cosmos', 0.85, 1.1, 0.66], ['rustland', 0.63, 0.51, 0.78], ['lavd', 0.41, 0.32, 0.52], ['rusty', 0.4, 0.36, 0.45], ['p2dq', 0.39, 0.3, 0.51]]
export const metric = ['Overall', 'Latency', 'Throughput']
export function ranking(m: number) {
  const val = (r: (typeof rank)[number]) => r[m + 1] as number
  const rows = [...rank].sort((a, b) => val(b) - val(a))
  const x0 = 110, w = 440, lx = (v: number) => x0 + ((Math.log(v) - Math.log(0.25)) / (Math.log(5) - Math.log(0.25))) * w
  return svg(600, rows.length * 34 + 50, `${metric[m]} score of 9 schedulers, EEVDF = 1, log scale. ${rows.map((r) => `${r[0]} ${val(r)}`).join(', ')}`,
    `${[0.25, 0.5, 1, 2, 4].map((t) => `<line x1="${lx(t)}" x2="${lx(t)}" y1="0" y2="${rows.length * 34}" class="${t === 1 ? 'ref' : 'grid'}"/><text x="${lx(t)}" y="${rows.length * 34 + 22}" class="t-axis" text-anchor="middle">${t}×</text>`).join('')}
     ${rows.map((r, i) => { const y = i * 34 + 17, v = val(r), k = r[0] === 'Aegis' ? 'k-acc' : r[0] === 'EEVDF' ? 'k-main' : 'k-mute'
       return `<text x="0" y="${y + 5}" class="t-lab${r[0] === 'Aegis' ? ' b' : ''}">${r[0]}</text><line x1="${lx(1)}" x2="${lx(v)}" y1="${y}" y2="${y}" class="ln ${k}-s"/><circle cx="${lx(v)}" cy="${y}" r="7" class="${k}"/><text x="${lx(v) + (v >= 1 ? 14 : -14)}" y="${y + 5}" class="t-val" text-anchor="${v >= 1 ? 'start' : 'end'}">${v}</text>` }).join('')}
     <text x="${lx(1) + 6}" y="${rows.length * 34 + 44}" class="t-axis">EEVDF, Linux’s default = 1</text>`)
}

export function familiesChart() {
  const max = Math.max(...families.map((f) => f.sources))
  const rows = [...families].sort((a, b) => b.sources - a.sources)
  return `<figure class="fig">${svg(600, rows.length * 30 + 6, `Omniscient sources per family: ${rows.map((f) => `${f.name} ${f.sources}`).join(', ')}`,
    rows.map((f, i) => `<text x="0" y="${i * 30 + 20}" class="t-lab">${f.name}</text><rect x="150" y="${i * 30 + 4}" width="${(f.sources / max) * 400}" height="22" class="${i === 0 ? 'k-main' : 'k-mute'}"/><text x="${150 + (f.sources / max) * 400 + 8}" y="${i * 30 + 20}" class="t-val">${f.sources}</text>`).join(''))}
    <figcaption>${families.reduce((n, f) => n + f.sources, 0)} sources in ${families.length} families.</figcaption></figure>`
}

export function refused() {
  return `<figure class="fig">${svg(600, 110, 'Source runs listed usable but refused at start: 158 before the fixes, 0 after',
    `<text x="0" y="27" class="t-lab">Before the fixes</text><rect x="160" y="8" width="400" height="28" class="k-acc"/><text x="552" y="28" class="t-inv" text-anchor="end">158</text>
     <text x="0" y="83" class="t-lab">After</text><line x1="160" y1="64" x2="160" y2="92" class="ref"/><text x="170" y="84" class="t-val">0</text>`)}
    <figcaption>Source runs listed as usable but refused when they started.</figcaption></figure>`
}

// field-guide plates: line drawings with numbered callouts
const S = 'class="pen"'
const call = (x: number, y: number, n: number) => `<g class="callout"><circle cx="${x}" cy="${y}" r="13"/><text x="${x}" y="${y + 5}" text-anchor="middle">${n}</text></g>`
export const plates: Record<string, string> = {
  omn: `<svg viewBox="0 0 420 280" role="img"><title>Drawing: one request on a timeline, mostly waiting</title>
    <line x1="30" y1="220" x2="390" y2="220" ${S}/>${[60, 120, 180, 240, 300, 360].map((x) => `<line x1="${x}" y1="214" x2="${x}" y2="226" ${S}/>`).join('')}
    <rect x="60" y="140" width="34" height="40" class="pen wash-a"/><rect x="94" y="140" width="190" height="40" class="pen hatch"/><rect x="284" y="140" width="46" height="40" class="pen wash-b"/>
    <path d="M60 110 C 120 70, 260 70, 330 110" class="pen dash"/>${call(77, 102, 1)}${call(189, 64, 2)}${call(307, 102, 3)}</svg>`,
  atfq: `<svg viewBox="0 0 420 280" role="img"><title>Drawing: a memory gauge with free, cache and available marked</title>
    <path d="M70 220 A 140 140 0 0 1 350 220" ${S}/><path d="M70 220 A 140 140 0 0 1 98 136" class="arc-a"/><path d="M98 136 A 140 140 0 0 1 300 118" class="arc-b"/>
    <line x1="210" y1="220" x2="118" y2="122" class="pen thick"/><circle cx="210" cy="220" r="9" class="pen wash-a"/>${call(70, 110, 1)}${call(210, 60, 2)}${call(350, 110, 3)}</svg>`,
  distroproof: `<svg viewBox="0 0 420 280" role="img"><title>Drawing: two machines side by side, one missing a part</title>
    <rect x="40" y="60" width="150" height="170" rx="6" ${S}/><rect x="230" y="60" width="150" height="170" rx="6" ${S}/>
    ${[90, 130, 170].map((y) => `<rect x="60" y="${y}" width="110" height="24" class="pen wash-b"/><rect x="250" y="${y}" width="110" height="24" class="pen wash-b"/>`).join('')}
    <rect x="250" y="130" width="110" height="24" class="pen gap"/><path d="M170 142 L 250 142" class="pen dash"/>${call(115, 38, 1)}${call(305, 38, 2)}${call(398, 142, 3)}</svg>`,
  xpac: `<svg viewBox="0 0 420 280" role="img"><title>Drawing: package boxes linked by dependency lines</title>
    <rect x="50" y="50" width="90" height="56" class="pen wash-a"/><rect x="170" y="140" width="90" height="56" class="pen wash-b"/><rect x="290" y="50" width="90" height="56" class="pen dash"/><rect x="60" y="190" width="80" height="50" class="pen wash-b"/>
    <path d="M95 106 C 95 140, 170 140, 190 140" ${S}/><path d="M100 190 C 120 170, 160 180, 175 190" ${S}/>${call(95, 28, 1)}${call(215, 226, 2)}${call(335, 28, 3)}</svg>`,
  aegis: `<svg viewBox="0 0 420 280" role="img"><title>Drawing: an editor window beside many busy processor cores</title>
    <rect x="30" y="50" width="170" height="130" rx="6" ${S}/><line x1="30" y1="74" x2="200" y2="74" ${S}/><line x1="52" y1="102" x2="140" y2="102" ${S}/><line x1="52" y1="126" x2="110" y2="126" ${S}/><line x1="114" y1="118" x2="114" y2="134" class="pen thick"/>
    ${Array.from({ length: 12 }, (_, i) => `<rect x="${236 + (i % 4) * 40}" y="${60 + Math.floor(i / 4) * 40}" width="30" height="30" class="pen ${i === 5 ? 'wash-a' : 'hatch'}"/>`).join('')}
    ${call(114, 200, 1)}${call(311, 40, 2)}${call(371, 220, 3)}</svg>`,
}
export const hatchDefs = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><pattern id="hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" class="hatch-bg"/><line x1="0" y1="0" x2="0" y2="7" class="hatch-ln"/></pattern></defs></svg>`
