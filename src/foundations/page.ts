// A scientific foundations page at build time: its running example, the page's
// own articles when it has some, its cards, then what it lends to the other
// pages and the orders to read them in, laid out as a manual.

import type { Lang } from '../i18n.ts'
import type { DocConfig, DocData } from '../doc/types.ts'
import { docHref, docName, type DocPage } from '../doc/render.ts'
import { link } from '../doc/frame.ts'
import { manualMain, type Manual, type Own } from '../doc/manual.ts'
import { stackHtml, type View } from '../stack/render.ts'
import { BRIDGES, PATHS } from './list.ts'

const html = String.raw

export const table = (head: string[], rows: string[][], cls = '') => html`<div class="po-table ${cls}"><table><thead><tr>${head.map((h) => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map(([first, ...rest]) => `<tr><th scope="row">${first}</th>${rest.map((c, i) => `<td data-label="${head[i + 1]}"><div>${c}</div></td>`).join('')}</tr>`).join('')}</tbody></table></div>`

const refLink = (ref: string, lang: Lang) => {
  const [page, id] = ref.split(':') as [DocPage, string]
  return link(docHref(page, id, lang), docName(page, id, lang))
}

const between = (here: string) => (lang: Lang): Own[] => {
  const t = (en: string, fr: string) => (lang === 'fr' ? fr : en), i = lang === 'fr' ? 1 : 0
  const mine = BRIDGES.filter((b) => b.from.startsWith(`${here}:`) || b.to.startsWith(`${here}:`))
  return [
    {
      id: 'bridges', name: t('Where it leads', 'Où ça mène'), lead: t('What this page lends to the others, and what it borrows from them.', 'Ce que cette page prête aux autres, et ce qu’elle leur emprunte.'),
      body: table([t('Understand', 'Comprendre'), t('Before', 'Avant'), t('Because', 'Parce que')], mine.map((b) => [refLink(b.from, lang), refLink(b.to, lang), b.why[i]]), 'fx-bridges'),
    },
    {
      id: 'paths', name: t('Orders to read them in', 'Des ordres de lecture'), lead: t('Five ways across the five pages, for five aims. None is required: each article says what it needs.', 'Cinq traversées des cinq pages, pour cinq buts. Aucune n’est obligatoire : chaque article dit ce qu’il demande.'),
      body: PATHS.map((p, n) => `<section id="path-${n + 1}"><h3>${p.name[i]}</h3><ol>${p.steps.map((s) => `<li>${refLink(s, lang)}</li>`).join('')}</ol></section>`).join(''),
    },
  ]
}

// own: the articles proper to the page, between its running example and its cards
export function foundationHtml(view: View, cfg: DocConfig, data: DocData, lang: Lang, own?: Manual['before']) {
  return stackHtml(view, lang, manualMain(cfg, data, lang, {
    story: ['The running example', 'L’exemple suivi'],
    items: ['notions', 'notions'],
    before: own,
    after: { name: ['From one page to another', 'D’une page à l’autre'], items: between(cfg.page) },
    parts: [
      ['how', ['The idea', 'L’idée']],
      ['ideas', ['Step by step', 'Pas à pas']],
      ['statements', ['The exact statement', 'L’énoncé exact']],
      ['proof', ['Why it is true', 'Pourquoi c’est vrai']],
      ['worked', ['A worked example', 'Un exemple détaillé']],
      ['example', ['Program', 'Programme']],
      ['problem', ['In a real system', 'Dans un vrai système']],
      ['landmarks', ['Properties and costs', 'Propriétés et coûts']],
      ['limits', ['Limits', 'Limites']],
      ['belief', ['Common mistake', 'Erreur fréquente']],
      ['exercises', ['Exercises', 'Exercices']],
      ['practice', ['In practice', 'Dans la pratique']],
      ['related', ['Linked to', 'Lié à']],
      ['sources', ['Sources', 'Sources']],
      ['further', ['Further reading', 'Pour aller plus loin']],
    ],
  }))
}
