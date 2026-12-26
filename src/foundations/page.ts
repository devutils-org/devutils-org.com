// A scientific foundations page at build time: its running example and its cards through
// the doc page renderer, the page's own sections between them, then the way to the other
// four pages.

import type { Lang } from '../i18n.ts'
import type { DocConfig, DocData } from '../doc/types.ts'
import { chip, docHref, docMain, docName, type DocPage } from '../doc/render.ts'
import { stackHtml, type View } from '../stack/render.ts'
import { BRIDGES, FOUNDATIONS, PATHS } from './list.ts'

const html = String.raw

// a section of the page, in the shape of the library's others
export const section = (id: string, title: string, intro: string, body: string) => html`<section class="sec-chapter" id="${id}" aria-labelledby="${id}-title">
  <div class="sec-head"><h2 id="${id}-title">${title}</h2><p>${intro}</p></div>
  ${body}
</section>`

export const table = (head: string[], rows: string[][], cls = '') => html`<div class="po-table ${cls}"><table><thead><tr>${head.map((h) => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map(([first, ...rest]) => `<tr><th scope="row">${first}</th>${rest.map((c, i) => `<td data-label="${head[i + 1]}"><div>${c}</div></td>`).join('')}</tr>`).join('')}</tbody></table></div>`

const refChip = (ref: string, lang: Lang) => {
  const [page, id] = ref.split(':') as [DocPage, string]
  const n = FOUNDATIONS.findIndex((f) => f.page === page)
  return chip(docHref(page, id, lang), docName(page, id, lang), ['#a9abff', '#82e9ff', '#5fe0b5', '#f2c46d', '#ff8fab'][n] ?? '#c9d1e8')
}

export function foundationsFoot(here: string, lang: Lang) {
  const t = (en: string, fr: string) => (lang === 'fr' ? fr : en), i = lang === 'fr' ? 1 : 0
  const root = lang === 'fr' ? '/fr' : ''
  const mine = BRIDGES.filter((b) => b.from.startsWith(`${here}:`) || b.to.startsWith(`${here}:`))
  return section('bridges', t('Where it leads', 'Où ça mène'), t('What this page lends to the others, and what it borrows from them.', 'Ce que cette page prête aux autres, et ce qu’elle leur emprunte.'),
    table([t('Understand', 'Comprendre'), t('Before', 'Avant'), t('Because', 'Parce que')], mine.map((b) => [refChip(b.from, lang), refChip(b.to, lang), b.why[i]]), 'fx-bridges'))
    + section('paths', t('Orders to read them in', 'Des ordres de lecture'), t('Five ways across the five pages, for five aims. None is required: each card says what it needs.', 'Cinq traversées des cinq pages, pour cinq buts. Aucune n’est obligatoire : chaque fiche dit ce qu’elle demande.'),
      `<dl class="fx-paths">${PATHS.map((p) => `<div><dt>${p.name[i]}</dt><dd><ol>${p.steps.map((s) => `<li>${refChip(s, lang)}</li>`).join('')}</ol></dd></div>`).join('')}</dl>
      <nav class="cmp-foot" aria-label="${t('Scientific foundations', 'Fondements scientifiques')}"><ul>${FOUNDATIONS.filter((f) => f.page !== here).map((f) => `<li><a href="${root}/library/${f.page}/"><b>${f.name[i]}</b><span>${f.line[i]}</span></a></li>`).join('')}</ul></nav>`)
}

// own: the sections proper to the page, between its running example and its cards
export function foundationHtml(view: View, cfg: DocConfig, data: DocData, lang: Lang, own = '') {
  const w = cfg.words(lang)
  const doc = docMain(cfg, data, lang)
  const at = doc.indexOf('<section class="sec-chapter" id="catalog"')
  return stackHtml(view, lang, { title: w.title, lede: w.lede, main: doc.slice(0, at) + own + doc.slice(at) + foundationsFoot(cfg.page, lang) })
}

// the labels of a card's parts, the same on the five pages; a page gives its titles
export function foundationWords(lang: Lang, own: { title: string; lede: string; journeyTitle: string; catalogTitle: string; catalogIntro: string }) {
  const t = (en: string, fr: string) => (lang === 'fr' ? fr : en)
  return {
    ...own,
    focus: t('In a real system', 'Dans un vrai système'),
    avoid: t('Limits', 'Limites'),
    code: t('Program', 'Programme'),
    inside: t('Step by step', 'Pas à pas'),
    numbers: t('Properties and costs', 'Propriétés et coûts'),
    links: t('Linked to', 'Lié à'),
    xref: t('Elsewhere in the library', 'Ailleurs dans la bibliothèque'),
    layers: t('Layers of the stack', 'Couches de la pile'),
    examples: t('In real life', 'En vrai'),
    myth: t('Common mistake', 'Erreur fréquente'),
    further: t('To go further', 'Pour aller plus loin'),
    chips: t('Notions at work', 'Notions en jeu'),
    takeaways: t('What to remember', 'Ce qu’il faut retenir'),
  }
}
