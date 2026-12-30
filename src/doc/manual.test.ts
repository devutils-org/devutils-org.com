import { test } from 'node:test'
import assert from 'node:assert/strict'
import type { Lang } from '../i18n.ts'
import type { DocData } from './types.ts'
import { DOC_PAGES, type DocPage } from './render.ts'
import { READING, SHELVES } from '../library-shelf.ts'
import { COMPONENTS } from '../components/list.ts'
import { pages as site } from '../pages.ts'
import { keys, stackHtml, type View } from '../stack/render.ts'
import { events } from '../stack/events.ts'
import { figures } from '../stack/figures.ts'
import { allLayers } from '../stack/layers.ts'

const manuals = ['hardware', 'architecture', 'sysarch', 'testing', 'performance', 'product', 'mathematics', 'theory', 'algorithms', 'research', 'formal', 'baremetal', 'uno', 'nucleo', 'basys', ...COMPONENTS.map((c) => c.url.split('/')[1])]
const lenses = ['security', 'systems', 'sysdesign', 'ux', 'ai', 'embedded', 'infra']
const views = Object.keys(keys) as View[]

// every view of the Library: its markup, from its own module when it has one
async function mainOf(view: View, lang: Lang) {
  if (view === 'map' || view === 'history' || view === 'figures') return stackHtml(view, lang).main
  return ((await import(`../${view}/render.ts`)) as Record<string, (l: Lang) => { main: string }>)[`${view}Html`](lang).main
}
const dataOf = async (view: string, lang: Lang) => ((await import(`../${view}/render.ts`)) as Record<string, (l: Lang) => unknown>)[`${view}Data`](lang)

test('the shelf holds every page of the Library once, and the reading order goes through them all', () => {
  const published = [...new Set(site.filter((p) => p.key.startsWith('library')).map((p) => p.key))].sort()
  assert.deepEqual(READING.map((p) => p.key).sort(), published)
  assert.deepEqual(Object.values(keys).sort(), published)
  for (const p of [...SHELVES.flatMap((s) => s.pages), ...READING]) for (const t of [...p.name, ...p.line]) assert.ok(t, p.key)
})

test('every page of the Library loads the styles of the frame', () => {
  for (const p of site) if (p.key.startsWith('library')) assert.ok(p.css?.includes('/src/doc/manual.css'), p.key)
})

for (const view of views) test(`${view}: one frame, ids used once, contents that name every article, and links that land`, async () => {
  for (const lang of ['en', 'fr'] as const) {
    const main = await mainOf(view, lang)
    const all = [...main.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]), ids = new Set(all)
    assert.deepEqual(all.filter((id, i) => all.indexOf(id) !== i), [])
    assert.equal(main.match(/<h1/g)?.length, 1)
    for (const [, id] of main.matchAll(/href="#([^"]+)"/g)) assert.ok(ids.has(id), `${lang}: #${id} has no target`)
    const from = main.indexOf('<nav class="dm-list"'), contents = main.slice(from, main.indexOf('</nav>', from))
    const articles = [...main.matchAll(/<article class="dm-doc[^"]*" id="([^"]+)"/g)].map((m) => m[1])
    assert.deepEqual([...contents.matchAll(/href="#([^"]+)"/g)].map((m) => m[1]), articles)
    assert.doesNotMatch(main, />undefined<|="undefined|\[object Object/, lang)
    // a heading the right column lists needs an address of its own
    for (const m of main.matchAll(/<h[23](?![^>]*(?: id=|class="sr"))/g)) if (main.lastIndexOf('<article', m.index) > main.lastIndexOf('</article>', m.index)) assert.match(main.slice(main.lastIndexOf('<section', m.index), m.index), /^<section[^>]* id="[^"]+"[^>]*>$/, `${lang}: ${main.slice(m.index, m.index + 80)}`)
    // the way to the neighbours in the Library
    const at = READING.findIndex((p) => p.key === keys[view]), root = lang === 'fr' ? '/fr' : ''
    for (const [rel, to] of [['prev', READING[at - 1]], ['next', READING[at + 1]]] as const) if (to) {
      const file = site.find((p) => p.key === to.key && p.lang === 'en')!.file.replace(/index\.html$/, '')
      assert.ok(main.includes(`<a rel="${rel}" href="${root}/${file}">`), `${lang}: ${rel} ${to.key}`)
    }
  }
})

for (const view of manuals) test(`${view}: the anchors other pages use still exist`, async () => {
  const key = keys[view as View], page = (Object.keys(DOC_PAGES) as DocPage[]).find((p) => `library-${p.replace('/', '-')}` === key)!
  const d = await dataOf(view, 'fr') as DocData, main = await mainOf(view as View, 'fr')
  for (const id of ['journey', 'catalog', ...d.journey.phases.map((p) => `phase-${p.id}`), ...d.journey.steps.map((s) => `step-${s.id}`), ...d.cards.map((c) => `${DOC_PAGES[page]}-${c.id}`)]) assert.ok(main.includes(` id="${id}"`), id)
})

for (const view of lenses) test(`${view}: a layer, a node, a specialty, the graph and the questions keep their address`, async () => {
  const d = await dataOf(view, 'fr') as { layers: { id: string }[]; nodes: { id: string }[]; specs: { id: string }[] }, main = await mainOf(view as View, 'fr')
  for (const id of ['graph', 'layers', 'specialties', 'orientation', ...d.layers.map((l) => `layer-${l.id}`), ...d.nodes.map((n) => `n-${n.id}`), ...d.specs.map((s) => `spec-${s.id}`)]) assert.ok(main.includes(` id="${id}"`), id)
})

test('the map, the history and the figures have one article per layer, event and person', async () => {
  for (const [view, items] of [['map', allLayers], ['history', events], ['figures', figures]] as const) {
    const main = await mainOf(view, 'fr')
    for (const { id } of items) assert.match(main, new RegExp(`<article class="dm-doc" id="${id}"`))
  }
})

test('every drawn chapter holds the slot of its drawing, right before its steps', async () => {
  for (const view of ['hardware', 'embedded', 'infra', 'uno', 'nucleo', 'basys', ...COMPONENTS.map((c) => c.url.split('/')[1])]) {
    const main = await mainOf(view as View, 'fr')
    const chapters = main.split('<article class="dm-doc drawn wide" id="').slice(1)
    assert.ok(chapters.length >= 4, view)
    for (const c of chapters) assert.match(c.slice(0, c.indexOf('<li')), /<div class="hwf"[^>]*>.*<\/div><ol class="hw-steps">$/s, `${view} ${c.slice(0, 30)}`)
  }
})
