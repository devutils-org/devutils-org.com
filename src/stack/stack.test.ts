import { test } from 'node:test'
import assert from 'node:assert/strict'
import { stack, rails, allLayers } from './layers.ts'
import { figures } from './figures.ts'
import { events } from './events.ts'
import { stackHtml } from './render.ts'
import { eventStories, lives } from './stories.ts'
import { LIBRARY_PUBLISHED, STACK_PUBLISHED } from '../features.ts'

test('the earlier and the new library never both claim /library/', () => {
  assert.ok(!(LIBRARY_PUBLISHED && STACK_PUBLISHED))
})

test('every layer, figure and event has an id of its own and both languages', () => {
  for (const list of [allLayers, figures, events] as { id: string }[][]) {
    const ids = list.map((x) => x.id)
    assert.equal(new Set(ids).size, ids.length)
  }
  for (const l of allLayers) {
    for (const t of [l.name, l.line, l.takes, l.gives, ...l.concepts.flat()]) assert.ok(t[0] && t[1], `${l.id}: a line is missing a language`)
    assert.ok(l.concepts.length >= 4, `${l.id}: too few ideas`)
  }
  for (const f of figures) assert.ok(f.gave[0] && f.gave[1], f.id)
  for (const e of events) assert.ok(e.title[0] && e.title[1] && e.line[0] && e.line[1], e.id)
  assert.equal(stack.length, 17)
  assert.equal(rails.length, 2)
})

test('every event and every person has its three paragraphs, in both languages', () => {
  for (const [list, stories] of [[events, eventStories], [figures, lives]] as const) {
    assert.deepEqual(Object.keys(stories).sort(), list.map((x) => x.id).sort())
    for (const [id, s] of Object.entries(stories)) for (const lang of ['en', 'fr'] as const) {
      assert.equal(s[lang].length, 3, id)
      for (const p of s[lang]) {
        assert.ok(p.length >= 80 && p.length <= 520, `${id} ${lang}: ${p.length} characters`)
        assert.doesNotMatch(p, /\s\(([A-Z][a-z]+ ){2,}[A-Za-z]+\)|—| {2}/, `${id} ${lang}: ${p}`)
      }
    }
  }
  for (const [id, s] of Object.entries(lives)) assert.match(s.source, /^https:\/\/en\.wikipedia\.org\/wiki\/\S+$/, id)
})

test('figures and events point to layers and people that exist', () => {
  const layers = new Set(allLayers.map((l) => l.id))
  const people = new Set(figures.map((f) => f.id))
  for (const f of figures) assert.ok(layers.has(f.layer), `${f.id}: no layer ${f.layer}`)
  for (const e of events) {
    assert.ok(layers.has(e.layer), `${e.id}: no layer ${e.layer}`)
    for (const id of e.figures) assert.ok(people.has(id), `${e.id}: no figure ${id}`)
    assert.match(e.source, /^https:\/\/en\.wikipedia\.org\/wiki\/\S+$/)
  }
  // in order, so the timeline reads forward
  assert.deepEqual(events.map((e) => e.year), [...events.map((e) => e.year)].sort((a, b) => a - b))
})

test('each view renders, and every in-page link has its target', () => {
  for (const lang of ['en', 'fr'] as const) {
    const pages = { map: stackHtml('map', lang).main, history: stackHtml('history', lang).main, figures: stackHtml('figures', lang).main }
    for (const [view, main] of Object.entries(pages)) {
      assert.match(main, /<h1 id="overview-name">/)
      const ids = new Set([...main.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]))
      for (const [, id] of main.matchAll(/href="#([^"]+)"/g)) assert.ok(ids.has(id), `${lang} ${view}: #${id} has no target`)
    }
    // links across the views land on an element of the other view
    for (const [, path, id] of pages.map.matchAll(/href="(\/(?:fr\/)?library\/(?:history|figures)\/)#([^"]+)"/g)) {
      const other = path.includes('history') ? pages.history : pages.figures
      assert.ok(other.includes(` id="${id}"`), `${lang}: ${path}#${id} has no target`)
    }
  }
})
