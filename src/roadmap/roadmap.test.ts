import { test } from 'node:test'
import assert from 'node:assert/strict'
import { STAGES, WAYS } from './content.ts'
import { SCIENCES, roadmapHtml } from './render.ts'

const needs = new Map<string, string[]>(Object.entries(SCIENCES).flatMap(([page, data]) => data('en').cards.map((c) => [`${page}:${c.id}`, (c.prereqs ?? []).map((p) => (p.includes(':') ? p : `${page}:${p}`))] as const)))

// reads the cards in order and names the first thing that comes too early
function read(cards: string[], known: Set<string>, where: string) {
  for (const c of cards) {
    if (c.startsWith('hardware/')) continue
    assert.ok(needs.has(c), `${where}: no card ${c}`)
    assert.ok(!known.has(c), `${where}: ${c} was already read`)
    for (const p of needs.get(c)!) assert.ok(known.has(p), `${where}: ${c} needs ${p}`)
    known.add(c)
  }
  return known
}

test('roadmap: read in order, no card comes before what it needs', () => {
  const known = new Set<string>()
  for (const s of STAGES) read(s.cards, known, s.id)
  for (const w of WAYS) read(w.cards, new Set(known), w.name[0])
})

test('roadmap: a stage needs only the stages it names, so 5 and 6 may come before 3 and 4', () => {
  for (const s of STAGES) read(s.cards, new Set(STAGES.filter((o) => s.after.includes(o.id)).flatMap((o) => o.cards)), s.id)
  const at = (id: string) => STAGES.findIndex((s) => s.id === id)
  for (const s of STAGES) for (const a of s.after) assert.ok(at(a) >= 0 && at(a) < at(s.id), `${s.id} after ${a}`)
  for (const id of ['computable', 'check']) for (const a of ['chance', 'measure']) assert.ok(!STAGES[at(id)].after.includes(a))
})

test('roadmap: each stage is mostly read on its main page, and every card is linked', () => {
  for (const s of STAGES) { const own = s.cards.filter((c) => c.startsWith(`${s.page}:`)).length; assert.ok(own * 2 > s.cards.length, s.id) }
  for (const lang of ['en', 'fr'] as const) assert.equal(roadmapHtml(lang).main.match(/<ol class="rm-cards">|<li><a href="[^"]+\/library\/[^"]+#|<li><a href="\/library\/[^"]+#/g)!.filter((m) => m.startsWith('<li')).length, [...STAGES, ...WAYS].flatMap((s) => s.cards).length)
})
