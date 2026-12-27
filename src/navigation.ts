import type { Lang } from './i18n.ts'
import { STACK_PUBLISHED } from './features.ts'
import { tools, inLang } from './tools.ts'
import { pages, route } from './pages.ts'
import { COMPONENTS, GROUPS, componentHref } from './components/list.ts'
import { NAV_ICONS, navIcon } from './nav-icons.ts'
// the maker's own page, on its own subdomain: who builds devutils, beside what devutils is
export const PORTFOLIO = 'https://portfolio.devutils-org.com/'
export type SiteSection = 'tools' | 'library' | 'contributions' | 'blog' | 'about'
export function siteSection(key: string): SiteSection | undefined {
  if(key === 'main' || key === 'privacy') return undefined
  if(key.startsWith('library')) return 'library'
  if(key.startsWith('blog')) return 'blog'
  if(key.startsWith('contributions')) return 'contributions'
  if(key === 'about' || key === 'design') return 'about'
  return 'tools'
}

// a page of src/pages.ts in that language: its address, and its title cut in
// two at the dash ("RUG — Analysis, fixes…" → RUG, Analysis, fixes…)
function entry(key: string, lang: Lang) {
  const page = pages.find((p) => p.key === key && p.lang === lang)
  if (!page) throw new Error(`src/navigation.ts: no page ${key} in ${lang}`)
  const [name, rest = ''] = page.title.split(' — ')
  return { href: route(page), name, text: rest.replace(/ · devutils$/, '').replace(/^devutils$/, '') }
}

// The global navigation: each section is a link. A section whose own page does
// not list everything in it has a button beside the link, which opens its pages;
// the contributions and the blog list theirs on their page, and stay plain links. Without JavaScript the links still lead to each section.
// current is the key of the page itself: its entry is marked in the panel.
export function globalNavigation(lang: Lang='en', active?:SiteSection, current?: string) {
  const fr = lang === 'fr', prefix = fr ? '/fr' : ''
  const t = (en: string, french: string) => (fr ? french : en)
  const here = pages.find((p) => p.key === current && p.lang === lang)
  const mark = (href: string) => (here && route(here) === href ? ' aria-current="page"' : '')
  const item = (href: string, name: string, text = '') => `<a href="${href}"${mark(href)}><b>${name}</b>${text ? `<span>${text}</span>` : ''}</a>`
  const link = (key: SiteSection, href: string, label: string) => `<div class="nav-group nav-plain"><a class="nav-top" href="${href}"${key === active ? ' aria-current="true"' : ''}>${label}</a></div>`
  const group = (key: SiteSection, href: string, label: string, panel: string) => `<div class="nav-group"><a class="nav-top" href="${href}"${key === active ? ' aria-current="true"' : ''}>${label}</a><button class="nav-more" type="button" aria-expanded="false" aria-controls="nav-${key}" aria-label="${t(`${label}: all pages`, `${label} : toutes les pages`)}"><svg viewBox="0 0 24 24" width="12" height="12" aria-hidden="true" focusable="false"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2"/></svg></button><div class="nav-panel" id="nav-${key}">${panel}</div></div>`

  const toolItems = tools.map((tool) => {
    const page = pages.find((p) => p.key === tool.id && p.lang === lang)
    return page ? item(route(page), `<i style="--tc:${tool.color}" aria-hidden="true">${tool.glyph}</i>${tool.name}`, inLang(tool, lang).line) : ''
  }).join('')
  const together = entry('together', lang)
  const book = item('/tools/atfq/book/', navIcon(NAV_ICONS.book) + t('The ATFQ book', 'Le livre d’ATFQ'))
  const toolsPanel = `<div class="nav-cols">${toolItems}</div><div class="nav-foot">${item(`${prefix}/#tools`, navIcon(NAV_ICONS.tools) + t('All the tools', 'Tous les outils'))}${item(together.href, navIcon(NAV_ICONS.together) + t('How they work together', 'Comment ils se complètent'))}${book}</div>`

  // The library's pages by name alone: their number grows, and the panel has to
  // show them all at once. The components fill two columns beside the others.
  const librarySections: [string, string, [string, string, string][]][] = [
    ['Overview', 'Vue d’ensemble', [['library', 'Computing stack', 'Pile informatique'], ['library-story', 'The story', 'Le récit'], ['library-history', 'History', 'Histoire'], ['library-figures', 'Figures', 'Figures'], ['library-making-of', 'How it is made', 'Comment c’est fait']]],
    ['Documentation', 'Documentation', [['library-hardware', 'Hardware', 'Matériel'], ['library-architecture', 'Code architecture', 'Architecture du code'], ['library-system-architecture', 'System architecture', 'Architecture système'], ['library-testing', 'Testing', 'Tests'], ['library-performance', 'Performance', 'Performance']]],
    ['Scientific foundations', 'Fondements scientifiques', [['library-mathematics', 'Mathematics', 'Mathématiques'], ['library-theoretical-cs', 'Theoretical CS', 'Informatique théorique'], ['library-algorithms', 'Algorithms', 'Algorithmes'], ['library-research-methodology', 'Research method', 'Méthode de recherche'], ['library-formal-methods', 'Formal methods', 'Méthodes formelles']]],
    ['Trades', 'Métiers', [['library-security', 'Security', 'Sécurité'], ['library-embedded', 'Embedded', 'Embarqué'], ['library-systems', 'Systems engineering', 'Ingénierie système'], ['library-infra', 'Infra & DevOps', 'Infra & DevOps'], ['library-system-design', 'System design', 'System design'], ['library-ux', 'UX & design', 'UX & design'], ['library-product-owner', 'Product Owner', 'Product Owner'], ['library-ai', 'AI', 'IA']]],
  ]
  const section = (title: string, items: string, cls = '') => `<div class="nav-section${cls}"><p class="nav-h">${title}</p><div class="nav-list">${items}</div></div>`
  const [overview, documentation, foundations, trades] = librarySections.map(([en, french, views]) => section(t(en, french), views.map(([key, en, french]) => item(entry(key, lang).href, `${navIcon(NAV_ICONS[key])}${t(en, french)}`)).join('')))
  const components = section(t('Components', 'Composants'), GROUPS.map((g) => `<div><p>${g[lang]}</p>${COMPONENTS.filter((c) => c.group === g.id).map((c) => item(componentHref(c, lang), `${navIcon(c.icon)}${c.name[lang]}`)).join('')}</div>`).join(''), ' nav-components')
  const libraryPanel = `<div class="nav-sections"><div class="nav-stack">${overview}${documentation}</div><div class="nav-stack">${foundations}${trades}</div>${components}</div>`

  const design = entry('design', lang)
  const tile = (key: string) => `<i style="--tc:var(--cyan)" aria-hidden="true">${navIcon(NAV_ICONS[key])}</i>`
  const aboutPanel = `<div class="nav-cols nav-one">${item(entry('about', lang).href, tile('about') + t('About devutils', 'À propos de devutils'), t('Who makes it, and how the work is done.', 'Qui le fait, et comment le travail est fait.'))}${item(PORTFOLIO, tile('me') + t('About me', 'À propos de moi'), t('Who I am, what I build and how I learn.', 'Qui je suis, ce que je construis et comment j’apprends.'))}${item(design.href, tile('design') + design.name, design.text)}</div>`

  // On narrow screens the links live in a sheet opened by the menu button. It is
  // a popover, so it opens, closes on Escape or a tap outside, and stays in the
  // keyboard order without JavaScript (reader pages load none).
  const burger = `<button class="nav-burger" type="button" popovertarget="site-menu" aria-label="${t('Menu', 'Menu')}"><span></span><span></span><span></span></button>`
  const sheetFoot = `<div class="nav-sheet-foot"><a class="nav-sheet-github" href="https://github.com/devutils-org">GitHub<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" focusable="false"><path d="M7 17 17 7M8 7h9v9" fill="none" stroke="currentColor" stroke-width="2"/></svg></a></div>`
  return `${burger}<nav class="site-links" id="site-menu" popover aria-label="${t('Main navigation', 'Navigation principale')}">${[
    group('tools', `${prefix}/#tools`, t('Tools', 'Outils'), toolsPanel),
    STACK_PUBLISHED ? group('library', `${prefix}/library/`, t('Library', 'Bibliothèque'), libraryPanel) : '',
    link('contributions', `${prefix}/contributions/`, 'Contributions'),
    link('blog', `${prefix}/blog/`, 'Blog'),
    group('about', `${prefix}/about/`, t('About', 'À propos'), aboutPanel),
  ].join('')}${sheetFoot}</nav>`
}
