import { test } from 'node:test'
import assert from 'node:assert/strict'
import { allLayers } from '../stack/layers.ts'
import { esc } from '../html.ts'
import type { Lang } from '../i18n.ts'
import names from './names.json' with { type: 'json' }
import type { DocConfig, DocData } from './types.ts'
import { DOC_PAGES, type DocPage } from './render.ts'
import { hardwareConfig } from '../hardware/config.ts'
import { hardwareData, hardwareHtml } from '../hardware/render.ts'
import { architectureConfig } from '../architecture/config.ts'
import { architectureData, architectureHtml } from '../architecture/render.ts'
import { testingConfig } from '../testing/config.ts'
import { testingData, testingHtml } from '../testing/render.ts'
import { performanceConfig } from '../performance/config.ts'
import { performanceData, performanceHtml } from '../performance/render.ts'
import { mathematicsConfig } from '../mathematics/config.ts'
import { mathematicsData, mathematicsHtml } from '../mathematics/render.ts'
import { theoryConfig } from '../theory/config.ts'
import { theoryData, theoryHtml } from '../theory/render.ts'
import { algorithmsConfig } from '../algorithms/config.ts'
import { algorithmsData, algorithmsHtml } from '../algorithms/render.ts'
import { researchConfig } from '../research/config.ts'
import { researchData, researchHtml } from '../research/render.ts'
import { formalConfig } from '../formal/config.ts'
import { formalData, formalHtml } from '../formal/render.ts'
import { sysarchConfig } from '../sysarch/config.ts'
import { sysarchData, sysarchHtml } from '../sysarch/render.ts'
import { productConfig } from '../product/config.ts'
import { productData, productHtml } from '../product/render.ts'
import { cpuConfig } from '../cpu/config.ts'
import { cpuData, cpuHtml } from '../cpu/render.ts'
import { ramConfig } from '../ram/config.ts'
import { ramData, ramHtml } from '../ram/render.ts'
import { ssdConfig } from '../ssd/config.ts'
import { ssdData, ssdHtml } from '../ssd/render.ts'
import { nicConfig } from '../nic/config.ts'
import { nicData, nicHtml } from '../nic/render.ts'
import { gpuConfig } from '../gpu/config.ts'
import { gpuData, gpuHtml } from '../gpu/render.ts'
import { motherboardConfig } from '../motherboard/config.ts'
import { motherboardData, motherboardHtml } from '../motherboard/render.ts'
import { displayConfig } from '../display/config.ts'
import { displayData, displayHtml } from '../display/render.ts'
import { psuConfig } from '../psu/config.ts'
import { psuData, psuHtml } from '../psu/render.ts'
import { wifiConfig } from '../wifi/config.ts'
import { wifiData, wifiHtml } from '../wifi/render.ts'
import { keyboardConfig } from '../keyboard/config.ts'
import { keyboardData, keyboardHtml } from '../keyboard/render.ts'
import { npuConfig } from '../npu/config.ts'
import { npuData, npuHtml } from '../npu/render.ts'
import { audioConfig } from '../audio/config.ts'
import { audioData, audioHtml } from '../audio/render.ts'
import { mouseConfig } from '../mouse/config.ts'
import { mouseData, mouseHtml } from '../mouse/render.ts'
import { hddConfig } from '../hdd/config.ts'
import { hddData, hddHtml } from '../hdd/render.ts'
import { coolingConfig } from '../cooling/config.ts'
import { coolingData, coolingHtml } from '../cooling/render.ts'
import { tpmConfig } from '../tpm/config.ts'
import { tpmData, tpmHtml } from '../tpm/render.ts'
import { cameraConfig } from '../camera/config.ts'
import { cameraData, cameraHtml } from '../camera/render.ts'
import { usbConfig } from '../usb/config.ts'
import { usbData, usbHtml } from '../usb/render.ts'
import { batteryConfig } from '../battery/config.ts'
import { batteryData, batteryHtml } from '../battery/render.ts'
import { touchConfig } from '../touch/config.ts'
import { touchData, touchHtml } from '../touch/render.ts'
import { gpsConfig } from '../gps/config.ts'
import { gpsData, gpsHtml } from '../gps/render.ts'
import { baremetalConfig } from '../baremetal/config.ts'
import { baremetalData, baremetalHtml } from '../baremetal/render.ts'
import { unoConfig } from '../uno/config.ts'
import { unoData, unoHtml } from '../uno/render.ts'
import { nucleoConfig } from '../nucleo/config.ts'
import { nucleoData, nucleoHtml } from '../nucleo/render.ts'
import { basysConfig } from '../basys/config.ts'
import { basysData, basysHtml } from '../basys/render.ts'

const pages: [DocConfig, (l: Lang) => DocData, (l: Lang) => Record<string, string>][] = [
  [hardwareConfig, hardwareData, hardwareHtml],
  [architectureConfig, architectureData, architectureHtml],
  [testingConfig, testingData, testingHtml],
  [performanceConfig, performanceData, performanceHtml],
  [mathematicsConfig, mathematicsData, mathematicsHtml],
  [theoryConfig, theoryData, theoryHtml],
  [algorithmsConfig, algorithmsData, algorithmsHtml],
  [researchConfig, researchData, researchHtml],
  [formalConfig, formalData, formalHtml],
  [sysarchConfig, sysarchData, sysarchHtml],
  [productConfig, productData, productHtml],
  [cpuConfig, cpuData, cpuHtml],
  [ramConfig, ramData, ramHtml],
  [ssdConfig, ssdData, ssdHtml],
  [nicConfig, nicData, nicHtml],
  [gpuConfig, gpuData, gpuHtml],
  [motherboardConfig, motherboardData, motherboardHtml],
  [displayConfig, displayData, displayHtml],
  [psuConfig, psuData, psuHtml],
  [wifiConfig, wifiData, wifiHtml],
  [keyboardConfig, keyboardData, keyboardHtml],
  [npuConfig, npuData, npuHtml],
  [audioConfig, audioData, audioHtml],
  [mouseConfig, mouseData, mouseHtml],
  [hddConfig, hddData, hddHtml],
  [coolingConfig, coolingData, coolingHtml],
  [tpmConfig, tpmData, tpmHtml],
  [cameraConfig, cameraData, cameraHtml],
  [usbConfig, usbData, usbHtml],
  [batteryConfig, batteryData, batteryHtml],
  [touchConfig, touchData, touchHtml],
  [gpsConfig, gpsData, gpsHtml],
  [baremetalConfig, baremetalData, baremetalHtml],
  [unoConfig, unoData, unoHtml],
  [nucleoConfig, nucleoData, nucleoHtml],
  [basysConfig, basysData, basysHtml],
]
const dataOf = Object.fromEntries(pages.map(([c, d]) => [c.page, d])) as Record<DocPage, (l: Lang) => DocData>

for (const [cfg, data, render] of pages) {
  const en = data('en'), fr = data('fr')
  const name = cfg.page

  test(`${name}: English and French hold the same cards, links, steps and layers`, () => {
    assert.deepEqual(en.cards.map((c) => [c.id, c.family, c.links, c.xref ?? [], c.layers]), fr.cards.map((c) => [c.id, c.family, c.links, c.xref ?? [], c.layers]))
    assert.deepEqual(en.journey.steps.map((s) => [s.id, s.phase, s.cards]), fr.journey.steps.map((s) => [s.id, s.phase, s.cards]))
    for (const c of [...en.cards, ...fr.cards]) assert.ok(c.name && c.line && c.what.length && c.focus, `${c.id}: a text is missing`)
  })

  test(`${name}: every link, step, label, other page and layer points to something that exists`, () => {
    const ids = new Set(en.cards.map((c) => c.id))
    const layers = new Set(allLayers.map((l) => l.id))
    const fams = new Set(cfg.families.map((f) => f.id))
    const phases = new Set(en.journey.phases.map((p) => p.id))
    assert.equal(ids.size, en.cards.length)
    assert.equal(DOC_PAGES[cfg.page], cfg.prefix)
    for (const c of en.cards) {
      assert.ok(fams.has(c.family), `${c.id}: family ${c.family}`)
      for (const l of c.links) assert.ok(ids.has(l), `${c.id}: no card ${l}`)
      for (const l of c.layers) assert.ok(layers.has(l), `${c.id}: no layer ${l}`)
      for (const x of c.xref ?? []) {
        const [page, id] = x.split(':') as [DocPage, string]
        assert.ok(dataOf[page]?.('en').cards.some((k) => k.id === id), `${c.id}: no card ${x}`)
      }
    }
    for (const s of en.journey.steps) {
      assert.ok(phases.has(s.phase), `${s.id}: phase ${s.phase}`)
      for (const h of s.cards) assert.ok(ids.has(h), `${s.id}: no card ${h}`)
    }
    for (const id of Object.keys(cfg.labels ?? {})) assert.ok(ids.has(id), `labels: no card ${id}`)
    for (const c of en.cards) if (c.anatomy) assert.ok(Object.values(DOC_PAGES).length && Object.keys(DOC_PAGES).includes(c.anatomy), `${c.id}: no page ${c.anatomy}`)
  })

  test(`${name}: renders in both languages, and every in-page link has its target`, () => {
    for (const lang of ['en', 'fr'] as const) {
      const { main } = render(lang)
      const ids = new Set([...main.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]))
      for (const [, id] of main.matchAll(/href="#([^"]+)"/g)) assert.ok(ids.has(id), `${lang}: #${id} has no target`)
      for (const c of data(lang).cards) if (c.code) assert.ok(main.includes(esc(c.code.text)), `${c.id}: code missing`)
    }
  })

  test(`${name}: the card names other pages use match the data (python3 scripts/doc-names.py)`, () => {
    for (const lang of ['en', 'fr'] as const) assert.deepEqual((names as Record<string, Record<Lang, unknown>>)[cfg.page][lang], Object.fromEntries(data(lang).cards.map((c) => [c.id, c.name])))
  })
}

test('the page on how the library is made says it is AI, shows the prompt and links to every component', async () => {
  const { makingHtml, PROMPT } = await import('../making/render.ts')
  const { COMPONENTS, componentHref } = await import('../components/list.ts')
  for (const lang of ['en', 'fr'] as const) {
    const { main } = makingHtml(lang)
    assert.match(main, lang === 'en' ? /generated by AI/ : /générées par IA/)
    assert.ok(main.includes(esc(PROMPT)))
    for (const c of COMPONENTS) assert.ok(main.includes(`href="${componentHref(c, lang)}"`), c.name[lang])
  }
})
