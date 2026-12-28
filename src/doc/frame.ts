// The frame of every page of the Library: the contents on the left, one article
// at a time in the middle, its headings on the right, the previous and the next
// one below it, and after the last article the next page of the Library.
// A page gives its sections and the body of each article; it says nothing of the
// frame. A page to be read in one go (flow) shows its articles one under another.
// Everything follows down the page without JavaScript (src/doc/manual-client.ts).

import type { Lang } from '../i18n.ts'
import { esc, icon } from '../html.ts'
import { READING, shelfHref, shelfPage } from '../library-shelf.ts'

const html = String.raw

export interface Entry {
  // the article's address
  id: string
  // its name in the contents and in the previous / next links
  name: string
  body: string
  // what it is, under a name that is only a code
  gloss?: string
  // a short mark at the end of its line in the contents: a year
  note?: string
  // more words the filter finds it by
  k?: string
  // it takes the whole width, without the list of its headings; drawn: a chapter that is a drawing
  wide?: true
  drawn?: true
}

export interface Section {
  // without a name, its entries stand on their own in the contents
  name?: string
  open?: true
  entries: Entry[]
}

export interface Frame {
  // the page's key in src/pages.ts
  key: string
  sections: Section[]
  // more groups at the end of the contents
  end?: string
  // what the filter of the contents says
  find?: string
  flow?: true
}

export const list = (xs: string[]) => `<ul>${xs.map((x) => `<li>${x}</li>`).join('')}</ul>`
export const link = (href: string, name: string) => `<a href="${href}">${esc(name)}</a>`
// a line of links after a label
export const refs = (label: string, links: string[], lang: Lang) => (links.length ? `<p class="dm-refs">${label}${lang === 'fr' ? ' : ' : ': '}${links.join(', ')}</p>` : '')
// names and what they are, one per line
export const index = (rows: [name: string, line: string][]) => `<dl>${rows.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`
export const indexSection = (id: string, name: string, line: string, rows: [string, string][]) => `<section class="dm-index" id="${id}"><h3>${name}</h3>${line ? `<p>${line}</p>` : ''}${index(rows)}</section>`
// one part of an article
export const part = (id: string, title: string, body: string) => (body ? `<section><h3 id="${id}">${title}</h3>${body}</section>` : '')
export const heading = (id: string, name: string, lead = '', codes = '') => `<h2 id="${id}-name" tabindex="-1">${name}</h2>${lead ? `<p class="dm-lead">${lead}</p>` : ''}${codes}`

export function frame(f: Frame, lang: Lang) {
  const i = lang === 'fr' ? 1 : 0
  const t = (en: string, fr: string) => (i ? fr : en)
  const order = f.sections.flatMap((s) => s.entries)
  const here = shelfPage(f.key), place = READING.indexOf(here)

  const way = (rel: 'prev' | 'next', href: string, label: string, name: string) => `<a rel="${rel}" href="${href}"><small>${label}</small>${esc(name)}</a>`
  // before the first article comes the page before, after the last one the page after
  const beside = (n: number, rel: 'prev' | 'next') => {
    const to = order[n], page = READING[place + (rel === 'prev' ? -1 : 1)]
    if (to && !f.flow) return way(rel, `#${to.id}`, rel === 'prev' ? t('Previous', 'Précédent') : t('Next', 'Suivant'), to.name)
    return page ? way(rel, shelfHref(page, lang), rel === 'prev' ? t('Previous page', 'Page précédente') : t('Next page', 'Page suivante'), page.name[i]) : ''
  }
  const pager = (n: number) => `<nav class="dm-pager" aria-label="${t('Previous and next', 'Précédent et suivant')}">${beside(n - 1, 'prev')}${beside(n + 1, 'next')}</nav>`

  const line = (e: Entry) => `<li${e.k ? ` data-k="${esc(e.k)}"` : ''}><a href="#${e.id}">${esc(e.name)}${e.gloss ? ` <em>${esc(e.gloss)}</em>` : ''}${e.note ? ` <small>${esc(e.note)}</small>` : ''}</a></li>`
  const parent = f.key.startsWith('library-hardware-') ? shelfPage('library-hardware') : null
  const home = `${shelfHref(shelfPage('library'), lang)}#pages`

  return html`<div class="dm${f.flow ? ' flow' : ''}">
    <div class="dm-side">
      <button class="dm-open" type="button" aria-expanded="false" aria-controls="dm-nav"><span>${t('Contents', 'Sommaire')}</span><b>${esc(order[0].name)}</b></button>
      <div class="dm-nav" id="dm-nav">
        <nav class="dm-trail" aria-label="${t('Breadcrumb', 'Fil d’Ariane')}"><a href="${home}">${t('Library', 'Bibliothèque')}</a>${parent ? `<a href="${shelfHref(parent, lang)}">${parent.name[i]}</a>` : ''}<b aria-current="page">${esc(here.name[i])}</b></nav>
        <label class="dm-find">${icon('search')}<span class="sr">${t('Filter the contents', 'Filtrer le sommaire')}</span><input type="search" placeholder="${f.find ?? t('Filter', 'Filtrer')}" autocomplete="off" spellcheck="false" /></label>
        <p class="dm-none" role="status"></p>
        <nav class="dm-list" aria-label="${t('Contents', 'Sommaire')}">
          ${f.sections.map((s) => (s.name ? `<details${s.open ? ' open' : ''}><summary>${s.name}</summary><ul>${s.entries.map(line).join('')}</ul></details>` : `<ul class="dm-top">${s.entries.map(line).join('')}</ul>`)).join('')}
          ${f.end ?? ''}
        </nav>
      </div>
    </div>
    <div class="dm-main">${order.map((e, n) => `<article class="dm-doc${e.drawn ? ' drawn wide' : e.wide ? ' wide' : ''}" id="${e.id}" aria-labelledby="${e.id}-name">${e.body}${f.flow ? '' : pager(n)}</article>`).join('')}${f.flow ? pager(0) : ''}</div>
    ${f.flow ? '' : `<nav class="dm-toc" aria-labelledby="dm-toc-name" hidden><p id="dm-toc-name">${t('On this page', 'Sur cette page')}</p><ul></ul></nav>`}
  </div>`
}

// the first article: the page's title and what it is about
export const overview = (name: string, title: string, lede: string, body: string): Entry => ({ id: 'overview', name, body: `<h1 id="overview-name">${title}</h1><p class="dm-lead">${lede}</p>${body}` })
export const overviewName = (lang: Lang) => (lang === 'fr' ? 'Vue d’ensemble' : 'Overview')
