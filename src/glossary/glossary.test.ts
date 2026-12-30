import { test } from 'node:test'
import assert from 'node:assert/strict'
import glossary from './acronyms.json' with { type: 'json' }
import { decode, expander, gloss, NAMES, type Glossary } from './expand.ts'
import { securityData } from '../security/render.ts'
import { systemsData } from '../systems/render.ts'
import { sysdesignData } from '../sysdesign/render.ts'
import { uxData } from '../ux/render.ts'
import { productData } from '../product/render.ts'
import { aiData } from '../ai/render.ts'
import { embeddedData } from '../embedded/render.ts'
import { infraData } from '../infra/render.ts'
import { hardwareData } from '../hardware/render.ts'
import { architectureData } from '../architecture/render.ts'
import { testingData } from '../testing/render.ts'
import { performanceData } from '../performance/render.ts'
import { mathematicsData } from '../mathematics/render.ts'
import { theoryData } from '../theory/render.ts'
import { algorithmsData } from '../algorithms/render.ts'
import { researchData } from '../research/render.ts'
import { formalData } from '../formal/render.ts'
import { sysarchData } from '../sysarch/render.ts'
import { cpuData } from '../cpu/render.ts'
import { ramData } from '../ram/render.ts'
import { ssdData } from '../ssd/render.ts'
import { nicData } from '../nic/render.ts'
import { gpuData } from '../gpu/render.ts'
import { motherboardData } from '../motherboard/render.ts'
import { displayData } from '../display/render.ts'
import { psuData } from '../psu/render.ts'
import { wifiData } from '../wifi/render.ts'
import { keyboardData } from '../keyboard/render.ts'
import { npuData } from '../npu/render.ts'
import { audioData } from '../audio/render.ts'
import { mouseData } from '../mouse/render.ts'
import { hddData } from '../hdd/render.ts'
import { coolingData } from '../cooling/render.ts'
import { tpmData } from '../tpm/render.ts'
import { cameraData } from '../camera/render.ts'
import { usbData } from '../usb/render.ts'
import { batteryData } from '../battery/render.ts'
import { touchData } from '../touch/render.ts'
import { gpsData } from '../gps/render.ts'
import { baremetalData } from '../baremetal/render.ts'
import { unoData } from '../uno/render.ts'
import { nucleoData } from '../nucleo/render.ts'
import { basysData } from '../basys/render.ts'
import type { Lang } from '../i18n.ts'
import { stack, rails } from '../stack/layers.ts'
import { events } from '../stack/events.ts'
import { figures } from '../stack/figures.ts'
import { eventStories, lives } from '../stack/stories.ts'

const g = glossary as Glossary
const pages: Record<string, (l: Lang) => unknown> = { security: securityData, systems: systemsData, sysdesign: sysdesignData, ux: uxData, 'product-owner': productData, ai: aiData, embedded: embeddedData, infra: infraData, hardware: hardwareData, architecture: architectureData, testing: testingData, performance: performanceData, 'mathematics': mathematicsData, 'theoretical-cs': theoryData, 'algorithms': algorithmsData, 'research-methodology': researchData, 'formal-methods': formalData, 'system-architecture': sysarchData, 'hardware/cpu': cpuData, 'hardware/ram': ramData, 'hardware/ssd': ssdData, 'hardware/nic': nicData, 'hardware/gpu': gpuData, 'hardware/motherboard': motherboardData, 'hardware/display': displayData, 'hardware/psu': psuData, 'hardware/wifi': wifiData, 'hardware/keyboard': keyboardData, 'hardware/npu': npuData, 'hardware/audio': audioData, 'hardware/mouse': mouseData, 'hardware/hdd': hddData, 'hardware/cooling': coolingData, 'hardware/tpm': tpmData, 'hardware/camera': cameraData, 'hardware/usb': usbData, 'hardware/battery': batteryData, 'hardware/touch': touchData, 'hardware/gps': gpsData, 'bare-metal': baremetalData, 'boards/arduino-uno': unoData, 'boards/nucleo-f401re': nucleoData, 'boards/basys-3': basysData }
// the computing stack, its history and its figures: [en, fr] pairs, prose only
const side = (l: Lang) => (pair: readonly [string, string]) => pair[l === 'fr' ? 1 : 0]
const stackPages: Record<string, (l: Lang) => unknown> = {
  stack: (l) => [...stack, ...rails].map((y) => [y.line, y.takes, y.gives, ...y.concepts.flat()].map(side(l))),
  history: (l) => [events.map((e) => [e.title, e.line].map(side(l))), Object.values(eventStories).map((s) => s[l])],
  figures: (l) => [figures.map((f) => side(l)(f.gave)), Object.values(lives).map((s) => s[l])],
}
// fields that hold ids, not prose
const IDS = new Set(['id', 'deps', 'disc', 'layer', 'type', 'links', 'cards', 'family', 'phase', 'xref', 'layers', 'neighbors', 'counters', 'hw', 'see', 'points', 'tools', 'text', 'prereqs', 'u', 'figure', 'file', 'sources'])
const TOK = /(?<![\p{L}\p{N}_-])((?:[A-Z][A-Za-z0-9]*[A-Z][A-Za-z0-9]*)|(?:[a-z][A-Z]{2,}[A-Za-z0-9]*))(?![\p{L}\p{N}_-])/gu

function words(x: unknown, out: Set<string>) {
  if (typeof x === 'string') for (const [, t] of x.matchAll(TOK)) { if (t.length <= 10) out.add(/^[A-Z0-9]+s$/.test(t) && t.length > 2 ? t.slice(0, -1) : t) }
  else if (Array.isArray(x)) for (const i of x) words(i, out)
  // an id field holds a string or a list of strings; the same name on a list of objects (the cards of a page, the layers of a lens) is prose
  else if (x && typeof x === 'object') for (const [k, v] of Object.entries(x)) if (!IDS.has(k) || !(typeof v === 'string' || (Array.isArray(v) && v.every((i) => typeof i === 'string')))) words(v, out)
}

test('glossary: every word in capitals of the library is either an acronym spelled out or set aside on purpose', () => {
  const known = new Set([...Object.keys(g.terms), ...g.skip])
  const missing = new Set<string>()
  for (const data of [...Object.values(pages), ...Object.values(stackPages)]) for (const lang of ['en', 'fr'] as const) { const s = new Set<string>(); words(data(lang), s); for (const t of s) if (!known.has(t)) missing.add(t) }
  assert.deepEqual([...missing].sort(), [], 'add them to src/glossary/acronyms.json, in terms or in skip')
})

test('glossary: every entry has an expansion, and every page override names a page', () => {
  for (const [t, e] of Object.entries(g.terms)) {
    assert.ok(e.x, `${t}: no expansion`)
    for (const p of Object.keys(e.by ?? {})) assert.ok(p in pages || p in stackPages, `${t}: unknown page ${p}`)
  }
  for (const t of g.skip) assert.ok(!(t in g.terms), `${t} is both a term and skipped`)
})

test('glossary: every acronym shows its expansion on hover, never inside code, never in brackets', () => {
  const term = Object.keys(g.terms).find((t) => /^[A-Z]{3}$/.test(t) && !g.terms[t].by && !g.terms[t].fr)!
  const x = g.terms[term].x!
  const out = expander('en', 'security')(`${term} first, then ${term}s again, and \`${term}\` in code.`)
  assert.equal(out.split(`data-x="${x}"`).length - 1, 2)
  assert.match(out, new RegExp(`<abbr class="acr" tabindex="0" data-x="[^"]*" aria-label="[^"]*">${term}s</abbr> again`))
  assert.match(out, new RegExp(`<code>${term}</code>`))
  assert.ok(!out.includes(`(${x})`))
})

test('names: every code name is said in both languages, and only on pages that exist', () => {
  for (const [name, n] of Object.entries(NAMES)) {
    assert.ok(n.en && n.fr, name)
    for (const p of n.on ?? []) assert.ok(p in pages || p in stackPages, `${name}: unknown page ${p}`)
  }
})

test('names: a title made of codes says what it is, one that says it already is left alone', () => {
  assert.deepEqual(decode('CoWoS', 'fr', 'ai').map(([t]) => t), ['CoWoS'])
  assert.match(gloss('gRPC', 'fr', 'sysdesign')!, /appels entre services/)
  assert.equal(gloss('gRPC et ses messages', 'fr', 'sysdesign'), undefined)
  assert.deepEqual(decode('Board Support Package (BSP)', 'en', 'embedded'), [])
  assert.deepEqual(decode('CPU', 'en', 'hardware/cpu'), [])
})

// a name in capitals or digits that nobody explains is what a newcomer trips on
test('names: a card or a node whose name is only a code is explained', () => {
  const bare = /^[A-Za-z]*[A-Z0-9][A-Z0-9a-z.+-]*$/, missing: string[] = []
  for (const [page, data] of Object.entries(pages)) {
    const d = data('fr') as { cards?: { name: string }[]; nodes?: { label: string }[] }
    for (const name of [...(d.cards ?? []).map((c) => c.name), ...(d.nodes ?? []).map((n) => n.label)]) if (bare.test(name) && /[A-Z0-9].*[A-Z0-9]/.test(name) && page.split('/').at(-1) !== name.toLowerCase() && !decode(name, 'fr', page).length) missing.push(`${page}: ${name}`)
  }
  assert.deepEqual(missing, [], 'say what it is in src/glossary/names.json')
})
