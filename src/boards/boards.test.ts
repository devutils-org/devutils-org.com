import { test } from 'node:test'
import assert from 'node:assert/strict'
import type { Lang } from '../i18n.ts'
import type { DocData } from '../doc/types.ts'
import type { Roadmap } from './roadmap.ts'
import { refLink } from './roadmap.ts'
import { baremetalData } from '../baremetal/render.ts'
import { unoData } from '../uno/render.ts'
import { nucleoData } from '../nucleo/render.ts'
import { basysData } from '../basys/render.ts'
import { roadmap as uno } from '../uno/roadmap.ts'
import { roadmap as nucleo } from '../nucleo/roadmap.ts'
import { roadmap as basys } from '../basys/roadmap.ts'

const needs = new Map(baremetalData('en').cards.map((c) => [c.id, c.prereqs ?? []]))

test('bare-metal basics: what to read first exists, comes before, and never goes round in a circle', () => {
  const read = new Set<string>()
  for (let left = [...needs.keys()]; left.length;) {
    const ready = left.filter((id) => needs.get(id)!.every((p) => read.has(p)))
    assert.ok(ready.length, `stuck: ${left.join(', ')}`)
    ready.forEach((id) => read.add(id))
    left = left.filter((id) => !read.has(id))
  }
})

test('bare-metal basics: every card has an example, an exercise with its answer, and a source', () => {
  for (const c of baremetalData('fr').cards) {
    assert.ok(c.worked || c.code, `${c.id}: no example`)
    assert.ok(c.exercises?.length && c.exercises.every((e) => e.q && e.a.length), `${c.id}: no exercise`)
    assert.ok(c.sources?.length && c.sources.every((s) => s.u.startsWith('https://')), `${c.id}: no source`)
  }
})

for (const [name, r, data] of [['uno', uno, unoData], ['nucleo', nucleo, nucleoData], ['basys', basys, basysData]] as [string, Roadmap, (l: Lang) => DocData][]) {
  test(`${name}: the roadmap starts from nothing, and no step asks for a notion that was not read`, () => {
    const read = new Set<string>(), cards = new Set(data('en').cards.map((c) => c.id))
    assert.ok(r.steps.length >= 6, 'too few steps')
    for (const s of r.steps) {
      for (const ref of s.learn) {
        refLink(ref, 'fr')
        const [page, id] = ref.split(':')
        if (page !== 'bare-metal') continue
        assert.ok(needs.has(id), `${s.id}: no card ${id}`)
        for (const p of needs.get(id)!) assert.ok(read.has(p), `${s.id}: ${id} needs ${p}`)
        read.add(id)
      }
      for (const p of s.parts) assert.ok(cards.has(p), `${s.id}: no part ${p}`)
      assert.ok(s.todo.length && s.check.length && s.traps.length && s.docs.length, `${s.id}: a part is empty`)
      for (const d of s.docs) assert.ok(d.u.startsWith('https://'), `${s.id}: ${d.u}`)
      for (const pair of [s.name, s.goal, s.why, ...s.todo, ...s.check, ...s.traps, ...s.docs.map((d) => d.t)]) assert.ok(pair[0] && pair[1], `${s.id}: a language is missing`)
    }
  })
}
