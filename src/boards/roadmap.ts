// The roadmap of a development board, from nothing known to a program of one's own:
// what a step is, and how it is laid out. Each board gives its steps in
// src/<board>/roadmap.ts. A step says what to see, what to read first and what to
// do; it never gives the solution.

import type { Lang } from '../i18n.ts'
import type { T } from '../doc/types.ts'
import type { Own } from '../doc/manual.ts'
import { esc } from '../html.ts'
import { expander } from '../glossary/expand.ts'
import { DOC_PAGES, docHref, docName, type DocPage } from '../doc/render.ts'
import { link, list, part, refs } from '../doc/frame.ts'
import { table } from '../foundations/page.ts'
import { embeddedData } from '../embedded/render.ts'

export interface Step {
  id: string
  name: T
  // what can be seen on the board, or on the computer, once it is done
  goal: T
  // why it comes now
  why: T
  // what to read first, in order: "page:id" of a documentation page, or "embedded:id" for a node of the Embedded map
  learn: string[]
  // cards of the board's own page
  parts: string[]
  todo: T[]
  // how to know that it works
  check: T[]
  traps: T[]
  docs: { t: T; u: string }[]
}

export interface Roadmap {
  repo: string
  // before the first step: what this path is, in one paragraph
  intro: T
  // what to have on the desk, and what to install
  needs: T[]
  tools: T[]
  steps: Step[]
  // where to go afterwards
  after: T[]
}

const isDoc = (page: string): page is DocPage => page in DOC_PAGES

export function refLink(ref: string, lang: Lang) {
  const [page, id] = ref.split(':')
  if (isDoc(page)) return link(docHref(page, id, lang), docName(page, id, lang))
  const node = page === 'embedded' && (embeddedData(lang) as unknown as { nodes: { id: string; label: string }[] }).nodes.find((n) => n.id === id)
  if (!node) throw new Error(`roadmap: no ${ref}`)
  return link(`${lang === 'fr' ? '/fr' : ''}/library/embedded/#n-${id}`, node.label)
}

// the articles of the roadmap: its first page, then one per step
export const roadmapItems = (page: DocPage, r: Roadmap) => (lang: Lang): Own[] => {
  const i = lang === 'fr' ? 1 : 0
  const t = (en: string, fr: string) => (i ? fr : en)
  const own = (id: string) => link(`#${DOC_PAGES[page]}-${id}`, docName(page, id, lang))
  return [
    (() => {
      const x = expander(lang, page), said = (xs: T[]) => list(xs.map((s) => x(s[i])))
      return {
        id: 'roadmap', name: t('Where to start', 'Par où commencer'), lead: x(r.intro[i]),
        body: table([t('Step', 'Étape'), t('What you get', 'Ce qu’on obtient')], r.steps.map((s, n) => [`${n + 1}. ${link(`#road-${s.id}`, s.name[i])}`, x(s.goal[i])]), 'bd-steps')
          + part('road-needs', t('On the desk', 'Sur la table'), said(r.needs))
          + part('road-tools', t('On the computer', 'Sur l’ordinateur'), said(r.tools))
          + part('road-after', t('And then', 'Et après'), said(r.after))
          + refs(t('The exercises are in', 'Les exercices sont dans'), [link(r.repo, r.repo.replace('https://github.com/', ''))], lang),
      }
    })(),
    ...r.steps.map((s, n) => {
      const x = expander(lang, page), said = (xs: T[]) => list(xs.map((v) => x(v[i])))
      return {
        id: `road-${s.id}`, name: `${n + 1}. ${esc(s.name[i])}`, lead: x(s.goal[i]),
        body: `<p class="bd-why">${x(s.why[i])}</p>`
          + part(`road-${s.id}-learn`, t('Read first', 'À lire avant'), s.learn.length ? `<ol>${s.learn.map((l) => `<li>${refLink(l, lang)}</li>`).join('')}</ol>` : '')
          + part(`road-${s.id}-parts`, t('On this board', 'Sur cette carte'), s.parts.length ? `<ul>${s.parts.map((p) => `<li>${own(p)}</li>`).join('')}</ul>` : '')
          + part(`road-${s.id}-todo`, t('To do', 'À faire'), `<ol>${s.todo.map((v) => `<li>${x(v[i])}</li>`).join('')}</ol>`)
          + part(`road-${s.id}-check`, t('It works when', 'Ça marche quand'), said(s.check))
          + part(`road-${s.id}-traps`, t('What goes wrong', 'Ce qui coince'), said(s.traps))
          + part(`road-${s.id}-docs`, t('In the manuals', 'Dans les manuels'), s.docs.length ? list(s.docs.map((d) => link(esc(d.u), d.t[i]))) : ''),
      }
    }),
  ]
}
