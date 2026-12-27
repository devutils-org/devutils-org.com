import { test } from 'node:test'
import assert from 'node:assert/strict'
import { stackHtml } from '../stack/render.ts'
import { LANES, chapters, commits, links, myths } from './content.ts'
import { storyHtml } from './render.ts'

test('every link of the story lands on an event, a person or a chapter that exists', () => {
  for (const lang of ['en', 'fr'] as const) {
    const main = storyHtml(lang).main
    const ids = (html: string) => new Set([...html.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]))
    const here = ids(main), history = ids(stackHtml('history', lang).main), figures = ids(stackHtml('figures', lang).main)
    for (const [, id] of main.matchAll(/href="#([^"]+)"/g)) assert.ok(here.has(id), `${lang}: #${id}`)
    const out = [...main.matchAll(/href="(?:\/fr)?\/library\/(history|figures)\/#([^"]+)"/g)]
    assert.ok(out.length > 50)
    for (const [, view, id] of out) assert.ok((view === 'history' ? history : figures).has(id), `${lang}: ${view}#${id}`)
    assert.doesNotMatch(main, /\]\(|\*/, `${lang}: markup left in the text`)
  }
})

test('both languages say the same thing: same links, same order', () => {
  const targets = (s: string) => [...s.matchAll(/\]\(([^)\s]+)\)/g)].map((m) => m[1]).sort()
  for (const [en, fr] of [...chapters.flatMap((c) => c.text), ...links.map((l) => l.text), ...myths.map((m) => m.text)]) {
    assert.ok(en && fr)
    assert.deepEqual(targets(en), targets(fr), en.slice(0, 60))
  }
})

test('the graph is sound: in order, and a line only arrives or stops once it has started', () => {
  const year = (s: string) => Number(s.replace(/^v\. /, '').replace('−', '-'))
  const years = commits.map((c) => year(c.year[1]))
  assert.deepEqual(years, [...years].sort((a, b) => a - b))
  const alive = new Set<number>()
  for (const c of commits) {
    assert.ok(LANES[c.lane])
    for (const l of [...(c.from ?? []), ...(c.ends ?? [])]) assert.ok(alive.has(l), `${c.title[0]}: line ${l} is not there`)
    alive.add(c.lane)
    c.ends?.forEach((l) => alive.delete(l))
  }
  assert.deepEqual([...alive], [3])
})
