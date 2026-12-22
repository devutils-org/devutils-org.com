import type { Lang } from './i18n.ts'
import { STACK_PUBLISHED } from './features.ts'
import { tools, inLang } from './tools.ts'
import { pages, route } from './pages.ts'
import { COMPONENTS, componentHref } from './components/list.ts'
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

// The global navigation: each section is a link, and beside it a button that
// opens every page of that section, so none is reachable only from the foot
// of another page. Without JavaScript the links still lead to each section.
// current is the key of the page itself: its entry is marked in the panel.
export function globalNavigation(lang: Lang='en', active?:SiteSection, current?: string) {
  const fr = lang === 'fr', prefix = fr ? '/fr' : ''
  const t = (en: string, french: string) => (fr ? french : en)
  const here = pages.find((p) => p.key === current && p.lang === lang)
  const mark = (href: string) => (here && route(here) === href ? ' aria-current="page"' : '')
  const item = (href: string, name: string, text = '') => `<a href="${href}"${mark(href)}><b>${name}</b>${text ? `<span>${text}</span>` : ''}</a>`
  const group = (key: SiteSection, href: string, label: string, panel: string) => `<div class="nav-group"><a class="nav-top" href="${href}"${key === active ? ' aria-current="true"' : ''}>${label}</a><button class="nav-more" type="button" aria-expanded="false" aria-controls="nav-${key}" aria-label="${t(`${label}: all pages`, `${label} : toutes les pages`)}"><svg viewBox="0 0 24 24" width="12" height="12" aria-hidden="true" focusable="false"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2"/></svg></button><div class="nav-panel" id="nav-${key}">${panel}</div></div>`

  const toolItems = tools.map((tool) => {
    const page = pages.find((p) => p.key === tool.id && p.lang === lang)
    return page ? item(route(page), `<i style="--tc:${tool.color}" aria-hidden="true">${tool.glyph}</i>${tool.name}`, inLang(tool, lang).line) : ''
  }).join('')
  const together = entry('together', lang)
  const book = item('/tools/atfq/book/', t('The ATFQ book', 'Le livre d’ATFQ'), t('122 cards on how Linux works, to read in the browser.', '122 fiches sur le fonctionnement de Linux, en anglais.'))
  const toolsPanel = `<div class="nav-cols">${toolItems}</div><div class="nav-foot">${item(`${prefix}/#tools`, t('All the tools', 'Tous les outils'), t('Every tool on one page.', 'Tous les outils sur une page.'))}${item(together.href, together.name, together.text)}${book}</div>`

  const contributions = ['contributions-rug', 'contributions-zml', 'contributions-kyber'].map((k) => entry(k, lang))
  const contributionsPanel = `${item(entry('contributions', lang).href, t('All contributions', 'Toutes les contributions'), t('Fixes proposed to other projects, with their evidence.', 'Correctifs proposés à d’autres projets, avec leurs preuves.'))}${contributions.map((c) => item(c.href, c.name, c.text)).join('')}`

  const minishell = entry('blog-minishell', lang)
  const blogPanel = `${item(entry('blog', lang).href, t('All posts', 'Tous les articles'), t('Notes from building.', 'Carnet de développement.'))}${item(minishell.href, minishell.name, minishell.text)}`

  // the columns: the whole stack, the documentation pages, the components (below), then the maps of trades from the lowest layers to the highest
  const librarySections: [string, string, [string, string, string][]][] = [
    ['Overview', 'Vue d’ensemble', [['library', 'Computing stack', 'Pile informatique'], ['library-history', 'History', 'Histoire'], ['library-figures', 'Figures', 'Figures'], ['library-making-of', 'How it is made', 'Comment c’est fait']]],
    ['Documentation', 'Documentation', [['library-hardware', 'Hardware', 'Matériel'], ['library-architecture', 'Code architecture', 'Architecture du code'], ['library-system-architecture', 'System architecture', 'Architecture système'], ['library-testing', 'Testing', 'Tests']]],
    ['Maps of the trades', 'Cartes des métiers', [['library-security', 'Security', 'Sécurité'], ['library-embedded', 'Embedded', 'Embarqué'], ['library-systems', 'Systems engineering', 'Ingénierie système'], ['library-infra', 'Infra & DevOps', 'Infra & DevOps'], ['library-system-design', 'System design', 'System design'], ['library-ux', 'UX & design', 'UX & design'], ['library-ai', 'AI', 'IA']]],
  ]
  // the trades and the components say what they are; the other pages get a line of explanation
  const line = (key: string) => key === 'library' ? t('Seventeen layers, from physics to AI.', 'Dix-sept couches, de la physique à l’IA.') : entry(key, lang).text
  const section = (title: string, items: string, cls = '') => `<div${cls ? ` class="${cls}"` : ''}><p class="nav-h">${title}</p>${items}</div>`
  const [overview, documentation, trades] = librarySections.map(([en, french, views], i) => section(t(en, french), views.map(([key, en, french]) => item(entry(key, lang).href, t(en, french), i === 2 ? '' : line(key))).join(''), i === 2 ? 'nav-short' : ''))
  // the components drawn level by level: as many as src/components/list.ts holds, the panel scrolls
  const components = section(t('Components', 'Composants'), COMPONENTS.map((c) => item(componentHref(c, lang), `<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path d="${c.icon}" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round"/></svg>${c.name[lang]}`)).join(''), 'nav-short nav-components')
  const libraryPanel = `<div class="nav-sections">${overview}${documentation}${components}${trades}</div>`

  const design = entry('design', lang)
  const aboutPanel = `${item(entry('about', lang).href, t('About devutils', 'À propos de devutils'), t('Who makes it, and how the work is done.', 'Qui le fait, et comment le travail est fait.'))}${item(PORTFOLIO, t('About me', 'À propos de moi'), t('Who I am, what I build and how I learn.', 'Qui je suis, ce que je construis et comment j’apprends.'))}${item(design.href, design.name, design.text)}`

  // On narrow screens the links live in a sheet opened by the menu button. It is
  // a popover, so it opens, closes on Escape or a tap outside, and stays in the
  // keyboard order without JavaScript (reader pages load none).
  const burger = `<button class="nav-burger" type="button" popovertarget="site-menu" aria-label="${t('Menu', 'Menu')}"><span></span><span></span><span></span></button>`
  const sheetFoot = `<div class="nav-sheet-foot"><a class="nav-sheet-github" href="https://github.com/devutils-org">GitHub<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" focusable="false"><path d="M7 17 17 7M8 7h9v9" fill="none" stroke="currentColor" stroke-width="2"/></svg></a></div>`
  return `${burger}<nav class="site-links" id="site-menu" popover aria-label="${t('Main navigation', 'Navigation principale')}">${[
    group('tools', `${prefix}/#tools`, t('Tools', 'Outils'), toolsPanel),
    STACK_PUBLISHED ? group('library', `${prefix}/library/`, t('Library', 'Bibliothèque'), libraryPanel) : '',
    group('contributions', `${prefix}/contributions/`, 'Contributions', contributionsPanel),
    group('blog', `${prefix}/blog/`, 'Blog', blogPanel),
    group('about', `${prefix}/about/`, t('About', 'À propos'), aboutPanel),
  ].join('')}${sheetFoot}</nav>`
}
