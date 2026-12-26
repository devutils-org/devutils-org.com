import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import type { DocConfig, DocData } from '../doc/types.ts'
import type { Lang } from '../i18n.ts'
import { BRIDGES, PATHS } from './list.ts'
import { tex } from './math.ts'
import { EVENT_CARDS, FIGURE_CARDS, NODE_CARDS } from './from.ts'
import { events } from '../stack/events.ts'
import { figures } from '../stack/figures.ts'
import { securityData } from '../security/render.ts'
import { systemsData } from '../systems/render.ts'
import { embeddedData } from '../embedded/render.ts'
import { aiData } from '../ai/render.ts'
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
import names from '../doc/names.json' with { type: 'json' }

const five: [DocConfig, (l: Lang) => DocData, (l: Lang) => Record<string, string>][] = [
  [mathematicsConfig, mathematicsData, mathematicsHtml], [theoryConfig, theoryData, theoryHtml], [algorithmsConfig, algorithmsData, algorithmsHtml], [researchConfig, researchData, researchHtml], [formalConfig, formalData, formalHtml],
]
const all = new Set(five.flatMap(([c, d]) => d('en').cards.map((k) => `${c.page}:${k.id}`)))
const known = (ref: string) => { const [page, id] = ref.split(':'); return id in ((names as Record<string, { en: Record<string, string> }>)[page]?.en ?? {}) }

for (const [cfg, data, render] of five) {
  const en = data('en'), fr = data('fr')

  test(`${cfg.page}: both languages carry the same statements, examples, exercises, drawings and sources`, () => {
    const shape = (d: DocData) => [d.cards.map((c) => [c.id, c.prereqs ?? [], c.statements?.map((s) => s.kind), c.proof?.steps.length, c.worked?.status, c.worked?.steps.length, c.table?.rows.length, c.figure, c.exercises?.map((e) => [e.level, e.a.length]), c.sources?.map((s) => s.u), c.code?.file, c.what.length, c.numbers.length, c.inside.length, c.examples.length]), d.journey.steps.map((s) => [s.id, s.figure, s.code?.file]), d.journey.takeaways.length]
    assert.deepEqual(shape(en), shape(fr))
  })

  test(`${cfg.page}: every card states, shows, limits, exercises and gives its sources`, () => {
    for (const f of cfg.families) assert.ok(en.cards.some((c) => c.family === f.id), `chapter ${f.id} is empty`)
    for (const c of en.cards) {
      assert.ok(c.statements?.length, `${c.id}: no statement`)
      assert.ok(c.worked || c.code, `${c.id}: no example`)
      assert.ok(c.avoid, `${c.id}: no limits`)
      assert.ok(c.exercises?.length && c.exercises.every((e) => e.q && e.a.length), `${c.id}: no exercise with its answer`)
      assert.ok(c.sources?.length && c.sources.every((s) => s.u.startsWith('https://')), `${c.id}: no source`)
    }
  })

  test(`${cfg.page}: drawings, files and links exist; a program shown is the one in its file`, () => {
    for (const lang of ['en', 'fr'] as const) {
      const d = data(lang), drawings = cfg.figures!(lang)
      const used = new Set([...d.cards, ...d.journey.steps].flatMap((c) => (c.figure ? [c.figure] : [])))
      for (const f of used) assert.ok(drawings[f], `${lang}: no drawing ${f}`)
      for (const f of Object.keys(drawings)) assert.ok(used.has(f), `${lang}: drawing ${f} is shown nowhere`)
      for (const c of [...d.cards, ...d.journey.steps]) if (c.code?.file) {
        const path = new URL(`../../public/${c.code.file}`, import.meta.url)
        assert.ok(existsSync(path), `${c.id}: no file ${c.code.file}`)
        const flat = (s: string) => s.replace(/\s+/g, ' ')
        const file = flat(readFileSync(path, 'utf8'))
        // an excerpt may skip lines: each block between blank lines is in the file, comments aside
        if (lang === 'en') for (const part of c.code.text.split(/\n\s*\n/)) assert.ok(file.includes(flat(part).trim()), `${c.id}: this part is not in ${c.code.file}:\n${part}`)
      }
      const out = Object.values(render(lang)).join('')
      assert.ok(!/\$\$?\\|<merror/.test(out), `${lang}: a formula was not converted`)
      for (const [, page, id] of out.matchAll(/href="(?:\/fr)?\/library\/([a-z/-]+)\/#[a-z]+-([^"]+)"/g)) if (page in names) assert.ok(known(`${page}:${id}`), `${lang}: link to ${page}:${id}, which does not exist`)
    }
  })
}

test('foundations: what to read first exists and never goes round in a circle', () => {
  const needs = new Map<string, string[]>(five.flatMap(([c, d]) => d('en').cards.map((k) => [`${c.page}:${k.id}`, (k.prereqs ?? []).map((p) => (p.includes(':') ? p : `${c.page}:${p}`))] as const)))
  const state = new Map<string, number>()
  const visit = (n: string, trail: string[]) => {
    if (state.get(n) === 2) return
    assert.notEqual(state.get(n), 1, `circle: ${[...trail, n].join(' → ')}`)
    state.set(n, 1)
    for (const p of needs.get(n) ?? []) { assert.ok(known(p), `${n}: no card ${p}`); visit(p, [...trail, n]) }
    state.set(n, 2)
  }
  for (const n of needs.keys()) visit(n, [])
})

test('foundations: the bridges and the reading orders name cards that exist', () => {
  for (const ref of [...BRIDGES.flatMap((b) => [b.from, b.to]), ...PATHS.flatMap((p) => p.steps)]) assert.ok(all.has(ref) || known(ref), ref)
})

test('foundations: the events, people and nodes that lead here exist, and so do their cards', () => {
  const ids = { event: new Set(events.map((e) => e.id)), figure: new Set(figures.map((f) => f.id)) }
  for (const [kind, map] of [['event', EVENT_CARDS], ['figure', FIGURE_CARDS]] as const) for (const [id, refs] of Object.entries(map)) { assert.ok(ids[kind].has(id), `no ${kind} ${id}`); for (const r of refs) assert.ok(all.has(r), `${id}: no card ${r}`) }
  const lenses: Record<string, (l: Lang) => { nodes: { id: string }[] }> = { security: securityData, systems: systemsData, embedded: embeddedData, ai: aiData }
  for (const [view, map] of Object.entries(NODE_CARDS)) { const nodes = new Set(lenses[view]('en').nodes.map((n) => n.id)); for (const [id, refs] of Object.entries(map)) { assert.ok(nodes.has(id), `${view}: no node ${id}`); for (const r of refs) assert.ok(all.has(r), `${id}: no card ${r}`) } }
})

test('foundations: a formula becomes MathML', () => {
  assert.match(tex('\\frac{1}{2}'), /<math>.*<mfrac>/)
})
