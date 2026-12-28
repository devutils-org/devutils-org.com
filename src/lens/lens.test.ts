import { test } from 'node:test'
import assert from 'node:assert/strict'
import { allLayers } from '../stack/layers.ts'
import { securityData, securityHtml } from '../security/render.ts'
import { systemsData, systemsHtml, START } from '../systems/render.ts'
import { sysdesignData, sysdesignHtml, START as SD_START } from '../sysdesign/render.ts'
import { uxData, uxHtml, START as UX_START } from '../ux/render.ts'
import { aiData, aiHtml, START as AI_START } from '../ai/render.ts'
import { embeddedData, embeddedHtml, START as EMB_START } from '../embedded/render.ts'
import { infraData, infraHtml, START as INFRA_START } from '../infra/render.ts'
import { hardwareData } from '../hardware/render.ts'
import type { Lang } from '../i18n.ts'
import type { LensData } from './types.ts'
import { pages } from '../pages.ts'

const lenses: [string, (l: Lang) => LensData, (l: Lang) => Record<string, string>][] = [
  ['security', securityData, securityHtml],
  ['systems', systemsData, systemsHtml],
  ['sysdesign', sysdesignData, sysdesignHtml],
  ['ux', uxData, uxHtml],
  ['ai', aiData, aiHtml],
  ['embedded', embeddedData, embeddedHtml],
  ['infra', infraData, infraHtml],
]

for (const [name, data, render] of lenses) {
const en = data('en'), fr = data('fr')

test(`${name}: the English and French data hold the same nodes, links and specialties`, () => {
  assert.deepEqual(en.nodes.map((n) => n.id), fr.nodes.map((n) => n.id))
  for (const [i, a] of en.nodes.entries()) {
    const b = fr.nodes[i]
    for (const k of ['layer', 'type', 'disc', 'deps', 'counters', 'level'] as const) assert.deepEqual(a[k], b[k], `${a.id}.${k}`)
    assert.ok(a.label && a.desc && b.label && b.desc, `${a.id}: a text is missing`)
  }
  assert.deepEqual(en.specs.map((s) => s.id), fr.specs.map((s) => s.id))
  assert.deepEqual(en.layers.map((l) => [l.id, l.level]), fr.layers.map((l) => [l.id, l.level]))
  assert.equal(en.guide.questions.length, fr.guide.questions.length)
})

test(`${name}: every node sits on a layer of the library, and its links point to nodes that exist, without a cycle`, () => {
  const layers = new Set(allLayers.map((l) => l.id))
  const ids = new Set(en.nodes.map((n) => n.id))
  const specs = new Set(en.specs.map((s) => s.id))
  assert.equal(ids.size, en.nodes.length)
  for (const l of en.layers) assert.ok(layers.has(l.id), `no layer ${l.id}`)
  for (const n of en.nodes) {
    assert.ok(layers.has(n.layer), `${n.id}: no layer ${n.layer}`)
    for (const d of [...(n.deps ?? []), ...(n.counters ?? [])]) assert.ok(ids.has(d), `${n.id}: no node ${d}`)
    for (const s of n.disc ?? []) assert.ok(specs.has(s), `${n.id}: no specialty ${s}`)
  }
  const deps = new Map(en.nodes.map((n) => [n.id, n.deps ?? []]))
  const state = new Map<string, number>()
  const visit = (id: string): void => {
    state.set(id, 1)
    for (const d of deps.get(id)!) {
      assert.notEqual(state.get(d), 1, `prerequisite cycle through ${id} → ${d}`)
      if (!state.get(d)) visit(d)
    }
    state.set(id, 2)
  }
  for (const id of ids) if (!state.get(id)) visit(id)
})

test(`${name}: the view renders in both languages, and every in-page link has its target`, () => {
  for (const lang of ['en', 'fr'] as const) {
    const { main } = render(lang)
    assert.match(main, /<h1 id="overview-name">/)
    const ids = new Set([...main.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]))
    for (const [, id] of main.matchAll(/href="#([^"]+)"/g)) assert.ok(ids.has(id), `${lang}: #${id} has no target`)
  }
})
}

test('systems: the graph starts on a node that exists', () => {
  assert.ok(systemsData('en').nodes.some((n) => n.id === START))
})

test('sysdesign: the graph starts on a node that exists', () => {
  assert.ok(sysdesignData('en').nodes.some((n) => n.id === SD_START))
})

test('ux: the graph starts on a node that exists', () => {
  assert.ok(uxData('en').nodes.some((n) => n.id === UX_START))
})

test('ai: the graph starts on a node that exists', () => {
  assert.ok(aiData('en').nodes.some((n) => n.id === AI_START))
})

test('embedded: the graph starts on a node that exists, and its Hardware links point to cards that exist', () => {
  assert.ok(embeddedData('en').nodes.some((n) => n.id === EMB_START))
  const cards = new Set(hardwareData('en').cards.map((c) => c.id))
  for (const lang of ['en', 'fr'] as const) for (const n of embeddedData(lang).nodes) for (const h of n.hw ?? []) assert.ok(cards.has(h), `${n.id}: no Hardware card ${h}`)
})


test('infra: the graph starts on a node that exists, and every journey step names nodes that exist, the same in both languages', () => {
  assert.ok(infraData('en').nodes.some((n) => n.id === INFRA_START))
  const ids = new Set(infraData('en').nodes.map((n) => n.id))
  const j = infraData('en').journey!, jf = infraData('fr').journey!
  assert.ok(j.steps.length > 10)
  assert.deepEqual(j.steps.map((s) => [s.id, s.phase, s.cards]), jf.steps.map((s) => [s.id, s.phase, s.cards]))
  for (const s of j.steps) for (const c of s.cards) assert.ok(ids.has(c), `${s.id}: no node ${c}`)
})

test('every link from a specialty card to another view of the library points to a page that exists', () => {
  for (const [, data] of lenses) for (const s of data('en').specs) if (s.see) assert.ok(pages.some((p) => `/${p.file.replace(/index\.html$/, '')}` === s.see), s.see)
})
