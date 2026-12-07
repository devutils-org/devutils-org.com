import { esc, icon } from '../html.ts'
import { SITE } from '../site.ts'
import { areas, eras, paths, labs } from './catalog.ts'
import { entryRoute, target, type Entry } from './load.ts'
import { globalNavigation } from '../navigation.ts'
import { editorialNote } from './editorial-note.ts'
import { verificationHtml } from './verification.ts'
import { labHtml } from './lab.ts'
import { discoveryFilters, searchHtml } from './discovery.ts'
import { pages as existingPages, route as existingRoute } from '../pages.ts'
import { markdown } from './markdown.ts'
import { articleToolsHtml } from '../reading.ts'
import { figurePeriod, figurePeriods } from './figures.ts'
import { libraryHome } from './home.ts'
import { legalLinks } from '../legal.ts'

export interface LibraryPage { route: string; title: string; description: string; locale: 'en' | 'fr'; body: string; toc?: { id: string; text: string; level: number }[]; entity?: string; kind?: Entry['type']; updated?: string; interactive?: boolean; noindex?: boolean }
export const sections = [
  ['library', 'Knowledge', 'Connaissances'], ['history', 'History', 'Histoire'], ['figures', 'Figures', 'Figures'], ['learn', 'Learning paths', 'Parcours'], ['labs', 'Labs', 'Labs'],
] as const
const slug = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/, '')
// Keep the full lesson title on the page; use its topic before the explanatory
// subtitle in search previews when the complete title would be unwieldy.
export function libraryTitle(page: Pick<LibraryPage, 'title'>) {
  const title = `${page.title} — devutils`
  return title.length > 65 ? `${page.title.split(/ — | : /)[0]} — devutils` : title
}
export function libraryPages(entries: Entry[]): LibraryPage[] {
  const published = entries.filter(e => e.status === 'published').sort((a,b) => entryRoute(a).localeCompare(entryRoute(b), 'en'))
  const result: LibraryPage[] = []
  for (const locale of ['en', 'fr'] as const) {
    const fr = locale === 'fr', prefix = fr ? '/fr' : ''
    const link = (e: Entry) => `<a href="${entryRoute(e)}"${e.locale !== locale ? ' lang="en"' : ''}>${esc(e.title)}${e.locale !== locale ? ' <small>English</small>' : ''}</a>`
    const available = (type?: Entry['type']) => published.filter(e => (!type || e.type === type) && target(published, e.id, locale) === e)
    const historyEvents = () => available('history').filter(e => e.history_kind !== 'chapter')
    const cards = (items: Entry[]) => `<div class="reading-cards">${items.map(e => `<article class="glass" data-record data-category="${esc(e.category ?? e.area ?? 'general')}" data-text="${esc(`${e.title} ${e.summary}`.toLowerCase())}">${link(e)}<p>${esc(e.summary)}</p></article>`).join('')}</div>`
    const map = `<p>${fr ? 'Carte éditoriale en anglais. Les titres cliquables ouvrent les articles publiés ; les autres thèmes sont prévus.' : 'An editorial map, not a required reading order. Linked titles open published articles; other topics are planned.'}</p><ol class="stack-map">${areas.map(([name, topics], i) => `<li class="glass" id="area-${slug(name)}"><span class="map-number">${String(i + 1).padStart(2, '0')}</span><div><h2>${esc(name)}</h2><p>${esc(topics)}</p>${available('concept').filter(e => e.area === slug(name)).map(e => `<p>${link(e)}</p>`).join('') || `<small>${fr ? 'Articles à venir' : 'Articles planned'}</small>`}</div></li>`).join('')}</ol>`
    for (const [section, en, french] of sections) {
      const title = section === 'library' ? (fr ? 'Bibliothèque informatique' : 'Computing library') : fr ? (section === 'figures' ? 'Figures de l’informatique' : section === 'labs' ? 'Laboratoires' : french) : en
      let description = '', body = ''
      if (section === 'library') {
        description = fr ? 'Comprendre l’informatique avec des cours, exercices et parcours sur les fondements, les circuits et leur histoire. Sources et limites à consulter.' : 'Learn computing through lessons, worked exercises and learning paths on foundations, circuits and their history, with sources and explicit limits.'
        body = libraryHome(available(), locale)
      } else if (section === 'history') {
        description = fr ? 'Les idées, les machines et leurs contextes, à partir de sources vérifiées.' : 'Ideas, machines and their contexts, grounded in checked sources.'
        body = `<a class="primary-link" href="${prefix}/history/timeline/">${fr ? 'Voir la chronologie' : 'Open the timeline'} ${icon('arrow-up-right')}</a><h2>${fr ? 'Les chapitres de l’histoire' : 'History chapters'}</h2><ol class="stack-map history-map">${eras.map((name, i) => {
          const chapter = available('history').find(e => e.history_kind === 'chapter' && e.id === `history.${slug(name)}`)
          const content = `<span class="map-number" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span><div><h3>${esc(chapter?.title ?? name)}${chapter && chapter.locale !== locale ? ' <small lang="en">English</small>' : ''}</h3>${chapter ? `<p>${esc(chapter.summary)}</p>` : `<small>${fr ? 'Chapitre prévu' : 'Chapter planned'}</small>`}</div>${chapter ? `<span class="history-card-arrow" aria-hidden="true">${icon('arrow-up-right')}</span>` : ''}`
          return `<li class="glass">${chapter ? `<a class="history-chapter-card" href="${entryRoute(chapter)}"${chapter.locale !== locale ? ' lang="en"' : ''}>${content}</a>` : `<div class="history-chapter-card">${content}</div>`}</li>`
        }).join('')}</ol><p>${fr ? 'Les périodes sont des repères éditoriaux, pas une chaîne de causalité. La chronologie reste sélective.' : 'These periods are editorial signposts, not a claim of one causal chain. The timeline remains selective.'}</p><h2>${fr ? 'Événements documentés' : 'Documented events'}</h2>${cards(historyEvents())}`
      } else if (section === 'figures') {
        description = fr ? 'Des philosophes de l’Antiquité à l’IA : les personnes, leurs contributions et leurs sources dans l’histoire de l’informatique.' : 'From ancient philosophers to AI: people, contributions and sources in the history of computing.'
        const figures = available('figure')
        const groups = figurePeriods.map(period => ({ ...period, items: figures.filter(e => figurePeriod(e) === period.id) })).filter(group => group.items.length)
        const ungrouped = figures.filter(e => !figurePeriod(e))
        body = `<p class="figure-intro">${fr ? `${figures.length} profils pour explorer la logique, le calcul, les machines et les logiciels, de l’Antiquité à l’informatique contemporaine.` : `${figures.length} profiles exploring logic, calculation, machines and software, from antiquity to contemporary computing.`}</p><p>${fr ? 'Les périodes se chevauchent et servent de repères de lecture. Les traditions et les équipes ont des histoires propres ; ce répertoire reste ouvert aux ajouts.' : 'Periods overlap and provide reading signposts. Traditions and teams have their own histories; this directory remains open to additions.'}</p><nav class="figure-period-nav" aria-label="${fr ? 'Périodes des figures' : 'Figure periods'}"><ul>${groups.map(group => `<li><a href="#figures-${group.id}">${esc(fr ? group.fr : group.en)} <small>(${group.items.length})</small></a></li>`).join('')}</ul></nav>${discoveryFilters(figures,false,fr)}${groups.map(group => `<section data-figure-period aria-labelledby="figures-${group.id}"><h2 id="figures-${group.id}">${esc(fr ? group.fr : group.en)}</h2><p class="figure-period-label">${esc(fr ? group.labelFr : group.label)}</p>${cards(group.items)}</section>`).join('')}${ungrouped.length ? `<section data-figure-period><h2>${fr ? 'Autres profils' : 'Further profiles'}</h2>${cards(ungrouped)}</section>` : ''}<h2>${fr ? 'Lire un profil' : 'How to read a profile'}</h2><p>${fr ? 'Chaque profil présente une contribution, son contexte et des sources. Les liens vers les chapitres historiques permettent d’approfondir les idées et les machines. Les profils non traduits sont signalés « English ».' : 'Each profile introduces a contribution, its context and sources. Follow the history chapters to explore the ideas and machines further.'}</p>`
      } else if (section === 'learn') {
        description = fr ? 'Des itinéraires envisagés pour apprendre en reliant les couches.' : 'Proposed routes through the layers, with clear starting points.'
        body = `<h2>${fr ? 'Parcours disponibles' : 'Available learning paths'}</h2>${cards(available('path'))}<p>${fr ? 'Les parcours plus longs ci-dessous sont prévus ; leurs étapes montrent le programme envisagé.' : 'The longer paths below are planned; their outlines show the intended curriculum.'}</p><div class="reading-cards">${paths.map(([name, steps]) => `<article class="glass"><small>${fr ? 'Parcours prévu' : 'Planned path'}</small><h2>${esc(name)}</h2><p>${esc(steps)}</p></article>`).join('')}</div><h2>${fr ? 'Un point de départ disponible' : 'An available starting point'}</h2>${cards(available('concept'))}`
      } else {
        description = fr ? 'Expérimenter les concepts avec des exercices reproductibles.' : 'Explore concepts through reproducible experiments.'
        body = `<h2>${fr ? 'Labs disponibles' : 'Available labs'}</h2>${cards(available('lab'))}<p>${fr ? 'Les prochains labs prolongeront le premier atelier de portes logiques. Leur objectif : manipuler un modèle, comparer le résultat attendu et comprendre ses limites.' : 'Further labs will build on the first gate workbench. Their purpose is to let you change a model, compare expected results and understand its limits.'}</p><ul class="scope-list">${labs.map(name => `<li>${esc(name)} <small>— ${fr ? 'prévu' : 'planned'}</small></li>`).join('')}</ul><h2>${fr ? 'Avant de manipuler' : 'Before experimenting'}</h2><p>${fr ? 'Commencez par les tables de vérité de l’article sur l’algèbre de Boole. Un futur simulateur devra distinguer ses résultats logiques des mesures d’un circuit physique.' : 'Start with the truth tables in the Boolean-algebra article. A future simulator must distinguish its logical results from measurements of a physical circuit.'}</p>${cards(available('concept'))}`
      }
      result.push({ route: `${prefix}/${section}/`, title, description, locale, body, interactive: section === 'figures' })
    }
    result.push({ route: `${prefix}/library/search/`, title: fr ? 'Recherche' : 'Search', description: fr ? 'Rechercher par mot, langue et section dans la bibliothèque.' : 'Search the library by word, language and section.', locale, body: searchHtml(fr, cards(available())), interactive: true, noindex: true })
    result.push({ route: `${prefix}/library/computing-stack/`, title: fr ? 'De la matière au logiciel' : 'The computing stack', description: fr ? 'Le sommaire complet : treize domaines reliés, de la physique aux applications.' : 'The full table of contents: thirteen connected areas, from physics to applications.', locale, body: map, toc: areas.map(([name]) => ({ id: `area-${slug(name)}`, text: name, level: 2 })) })
    result.push({ route: `${prefix}/history/timeline/`, title: fr ? 'Chronologie' : 'Timeline', description: fr ? 'Une chronologie sélective des événements documentés.' : 'A selective timeline of documented events.', locale, interactive: true, body: `${discoveryFilters(historyEvents(),true,fr)}<p>${fr ? 'Cette première chronologie affiche uniquement les événements sourcés et publiés. Elle grandira avec les articles.' : 'This first timeline includes only sourced, published events. It will grow with the articles.'}</p><ol class="timeline">${historyEvents().sort((a,b) => a.date_start!.localeCompare(b.date_start!)).map(e => `<li data-record data-category="${esc(e.category ?? e.area ?? 'general')}" data-start="${e.date_start!.slice(0,4)}" data-end="${(e.date_end ?? e.date_start)!.slice(0,4)}" data-text="${esc(`${e.title} ${e.summary}`.toLowerCase())}"><p class="eyebrow"><time>${esc(e.date_start!)}${e.date_end ? `–${esc(e.date_end)}` : ''}</time></p><h2>${link(e)}</h2><p>${esc(e.summary)}</p></li>`).join('')}</ol>` })
  }
  for (const e of published) {
    const parsed = markdown(e.body)
    const fr = e.locale === 'fr'
    const links = (ids: string[]) => ids.map(id => target(published, id, e.locale)!).map(t => `<li><a href="${entryRoute(t)}">${esc(t.title)}${t.locale !== e.locale ? (fr ? ' (anglais)' : ' (English)') : ''}</a></li>`).join('')
    const backlinks = published.filter(t => t.id !== e.id && [...t.related, ...t.prerequisites, ...(t.type === 'path' ? t.steps ?? [] : [])].includes(e.id) && target(published, t.id, e.locale) === t).map(t => t.id)
    const related = [...new Set([...e.related, ...backlinks])]
    const contract = e.type === 'path' ? `<section id="reading-steps"><h2>${fr ? 'Étapes de lecture' : 'Reading steps'}</h2><ol>${links(e.steps ?? [])}</ol></section>` : e.type === 'lab' ? `<section id="experiment"><h2>Reproduce the experiment</h2><h3>Requirements</h3><ul>${(e.requirements ?? []).map(t => `<li>${esc(t)}</li>`).join('')}</ul><h3>Steps</h3><ol>${(e.steps ?? []).map(t => `<li>${esc(t)}</li>`).join('')}</ol><h3>Expected results</h3><ul>${(e.expected_results ?? []).map(t => `<li>${esc(t)}</li>`).join('')}</ul></section>${e.widget === 'boolean-gates' ? labHtml() : ''}` : ''
    const historyChapters = eras.map(name => target(published, `history.${slug(name)}`, e.locale)).filter((chapter): chapter is Entry => chapter?.type === 'history' && chapter.history_kind === 'chapter')
    const chapterIndex = historyChapters.findIndex(chapter => chapter.id === e.id)
    const chapterNavigation = e.history_kind === 'chapter' && chapterIndex >= 0 ? `<nav class="history-chapter-nav" aria-label="History chapter navigation"><a href="${e.locale === 'fr' ? '/fr' : ''}/history/">History contents</a><ul>${chapterIndex > 0 ? `<li>Previous: ${links([historyChapters[chapterIndex - 1].id]).replace(/^<li>|<\/li>$/g, '')}</li>` : ''}${chapterIndex + 1 < historyChapters.length ? `<li>Next: ${links([historyChapters[chapterIndex + 1].id]).replace(/^<li>|<\/li>$/g, '')}</li>` : ''}</ul></nav>` : ''
    const body = `${chapterNavigation}${e.born ? `<p class="eyebrow">${esc(e.born)}${e.died ? ` — ${esc(e.died)}` : ''}</p>` : ''}${e.prerequisites.length ? `<section><h2>${fr ? 'Prérequis' : 'Prerequisites'}</h2><ul>${links(e.prerequisites)}</ul></section>` : ''}${parsed.html}${contract}${articleToolsHtml(e.id, e.locale)}${verificationHtml(e)}<section id="related"><h2>${fr ? 'Lectures associées' : 'Connected reading'}</h2><ul>${links(related)}</ul></section><section id="sources"><h2>Sources</h2><ol>${e.sources.map((s,i) => `<li id="source-${i+1}"><a href="${esc(s.url)}">${esc(s.title)}</a></li>`).join('')}</ol><p class="revision">${fr ? 'Publié par devutils · Mis à jour le' : 'Published by devutils · Updated'} <time datetime="${esc(e.updated)}">${esc(e.updated)}</time> · ${fr ? 'Texte explicatif original ; les sources conservent leurs conditions propres.' : 'Original explanatory text; sources retain their own terms.'}</p></section>`
    result.push({ route: entryRoute(e), title: e.title, description: e.summary, locale: e.locale, entity: e.id, kind: e.type, updated: e.updated, interactive: !!e.widget, body, toc: [...parsed.toc, ...(e.type === 'path' ? [{id:'reading-steps',text:fr ? 'Étapes de lecture' : 'Reading steps',level:2}] : e.type === 'lab' ? [{id:'experiment',text:'Reproduce the experiment',level:2},{id:'gate-title',text:'Workbench',level:2}] : []), ...(articleToolsHtml(e.id, e.locale) ? [{id:'in-practice-tools',text:fr ? 'En pratique sous Linux' : 'In practice on Linux',level:2}] : []), {id:'verification',text:fr ? 'Vérification' : 'Verification',level:2}, {id:'related',text:fr ? 'Lectures associées' : 'Connected reading',level:2}, {id:'sources',text:'Sources',level:2}] })
  }
  const routes = new Set<string>()
  for (const p of result) { if (routes.has(p.route)) throw new Error(`Duplicate generated route: ${p.route}`); routes.add(p.route) }
  // the new library's views (src/stack/) now hold /library/; the two are never
  // published together (src/features.test.ts)
  for (const p of result) if (existingPages.some(e => !e.view && existingRoute(e) === p.route)) throw new Error(`Generated route conflicts with existing site: ${p.route}`)
  return result
}
export function documentHtml(page: LibraryPage, pages: LibraryPage[], css = '/src/library/styles.css', baseCss = '/src/style.css', client = '/src/library/client.ts') {
  const fr = page.locale === 'fr', prefix = fr ? '/fr' : '', section = page.route.replace(/^\/fr/, '').split('/')[1]
  const sectionName = sections.find(s => s[0] === section)?.[fr ? 2 : 1] ?? 'Knowledge'
  const other = page.entity ? pages.find(p => p.entity === page.entity && p.locale !== page.locale) : pages.find(p => p.route === (fr ? page.route.slice(3) : `/fr${page.route}`))
  const alternate = other?.route ?? `${fr ? '' : '/fr'}/${section}/`
  const langLabel = other ? (fr ? 'English' : 'Français') : (fr ? 'English · section' : 'Français · article non traduit')
  const nav = sections.map(([id,en,french]) => `<a href="${prefix}/${id}/"${section === id ? ' aria-current="page"' : ''}>${fr ? french : en}</a>`).join('')
  const translated = other ? [page,other] : [page]
  const tocLinks = page.toc?.map(t => `<a href="#${t.id}"${t.level > 2 ? ' class="subheading"' : ''}>${esc(t.text)}</a>`).join('') ?? ''
  const mobileContents = tocLinks ? `<details class="reader-mobile-contents glass"><summary>${fr ? 'Sur cette page' : 'On this page'} <span aria-hidden="true">+</span></summary><nav aria-label="${fr ? 'Sommaire de l’article' : 'Article contents'}">${tocLinks}</nav></details>` : ''
  const structured = [
    {'@context':'https://schema.org','@type':page.kind === 'concept' ? 'TechArticle' : page.kind === 'history' ? 'Article' : page.kind === 'path' ? 'LearningResource' : 'WebPage', name:page.title,...(['concept','history'].includes(page.kind ?? '') ? {headline:page.title,image:[`${SITE}/og/main.png`],publisher:{'@type':'Organization',name:'devutils',url:`${SITE}/`}} : {}),description:page.description,url:`${SITE}${page.route}`,inLanguage:page.locale,...(page.updated ? {dateModified:page.updated} : {}),isPartOf:{'@type':'WebSite',name:'devutils',url:SITE}},
    {'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:[{name:'devutils',item:`${SITE}${prefix}/`},{name:sectionName,item:`${SITE}${prefix}/${section}/`},...(page.route !== `${prefix}/${section}/` ? [{name:page.title,item:`${SITE}${page.route}`}] : [])].map((p,i)=>({'@type':'ListItem',position:i+1,...p}))},
  ]
  return `<!doctype html><html lang="${page.locale}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(libraryTitle(page))}</title><meta name="description" content="${esc(page.description)}">${page.noindex ? '<meta name="robots" content="noindex,follow">' : ''}<meta name="theme-color" content="#050507"><link rel="icon" href="/favicon.svg"><link rel="canonical" href="${SITE}${page.route}">${translated.map(p=>`<link rel="alternate" hreflang="${p.locale}" href="${SITE}${p.route}">`).join('')}<link rel="alternate" hreflang="x-default" href="${SITE}${translated.find(p=>p.locale === 'en')?.route ?? page.route}"><script type="application/ld+json">${JSON.stringify(structured).replace(/</g, '\\u003c')}</script><meta property="og:title" content="${esc(libraryTitle(page))}"><meta property="og:description" content="${esc(page.description)}"><meta property="og:site_name" content="devutils"><meta property="og:locale" content="${fr ? 'fr_FR' : 'en_US'}"><meta property="og:type" content="${['concept','history'].includes(page.kind ?? '') ? 'article' : 'website'}">${page.updated && ['concept','history'].includes(page.kind ?? '') ? `<meta property="article:modified_time" content="${page.updated}">` : ''}<meta property="og:url" content="${SITE}${page.route}"><meta name="twitter:card" content="summary_large_image"><meta property="og:image" content="${SITE}/og/main.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="627"><link rel="stylesheet" href="${baseCss}"><link rel="stylesheet" href="${css}"></head><body class="reader-page${page.route === `${prefix}/library/` ? ' library-home' : ''}"><a class="skip" href="#main">${fr ? 'Aller au contenu' : 'Skip to content'}</a><header class="nav site-nav reader-header"><a class="logo brand" href="${prefix}/"><img class="logo-icon" src="/mark.svg" width="24" height="24" alt="">devutils</a>${globalNavigation(page.locale,'library')}<a class="lang-switch language" href="${alternate}" lang="${fr ? 'en' : 'fr'}">${langLabel}</a><a class="github" href="https://github.com/devutils-org">GitHub ${icon('arrow-up-right')}</a></header><div class="reader-layout"><aside class="reader-sidebar"><p class="eyebrow">${fr ? 'Explorer' : 'Explore'}</p><nav class="glass" aria-label="${fr ? 'Sections' : 'Sections'}">${nav}</nav><a class="stack-link" href="${prefix}/library/search/">${fr ? 'Rechercher' : 'Search'} ${icon('arrow-up-right')}</a><a class="stack-link" href="${prefix}/library/computing-stack/">${fr ? 'Sommaire complet' : 'Full computing stack'} ${icon('arrow-up-right')}</a><p class="sidebar-note">${fr ? 'De la matière au logiciel. Une bibliothèque en construction, article par article.' : 'From matter to software. A growing library, one sourced article at a time.'}</p></aside><main id="main" data-pagefind-body data-pagefind-filter="section:${section}"><nav class="breadcrumbs" aria-label="Breadcrumb"><a href="${prefix}/">devutils</a> / <a href="${prefix}/${section}/">${sectionName}</a>${page.route !== `${prefix}/${section}/` ? ` / <span>${esc(page.title)}</span>` : ''}</nav><div class="reading-heading"><div class="hero-grid" aria-hidden="true"></div><p class="eyebrow">${page.entity ? (fr ? 'Article de la bibliothèque' : 'The devutils collection') : (fr ? 'Bibliothèque devutils' : 'The devutils library')}</p><h1><span>${esc(page.title)}</span></h1><p class="lede">${esc(page.description)}</p></div>${mobileContents}${page.route === `${prefix}/library/` ? '' : editorialNote(page.locale,page.route,page.title)}<article>${page.body}</article>${page.route === `${prefix}/library/` ? editorialNote(page.locale,page.route,page.title) : ''}<footer><a href="${prefix}/">devutils</a><span>${fr ? 'Comprendre les couches. Relier les idées.' : 'Understand the layers. Connect the ideas.'}</span><a href="https://github.com/devutils-org/devutils-org.com">GitHub</a>${legalLinks(page.locale)}</footer></main>${page.toc?.length ? `<aside class="reader-toc"><nav class="glass" aria-label="${fr ? 'Sur cette page' : 'On this page'}"><p class="eyebrow">${fr ? 'Sur cette page' : 'On this page'}</p>${tocLinks}</nav></aside>` : ''}</div>${page.interactive ? `<script type="module" src="${client}"></script>` : ''}</body></html>`
}

export function aliasPages(entries: Entry[], pages: LibraryPage[]) {
  const occupied = new Set([...pages.map(p=>p.route), ...existingPages.map(existingRoute)])
  const aliases: {route:string; target:string; locale:string}[] = []
  for (const page of pages.filter(p => /^\/(fr\/)?library\//.test(p.route))) {
    const route = page.route.replace(/^\/(fr\/)?library\//, '/$1knowledge/')
    if (occupied.has(route)) throw new Error(`Conflicting alias: ${route}`)
    occupied.add(route); aliases.push({route, target:page.route, locale:page.locale})
  }
  for (const e of entries.filter(e=>e.status === 'published')) for (const alias of e.aliases ?? []) {
    if (occupied.has(alias)) throw new Error(`Conflicting alias: ${alias}`)
    occupied.add(alias); aliases.push({route:alias,target:entryRoute(e),locale:e.locale})
  }
  return aliases
}
export function aliasHtml(alias: {target:string; locale:string}) {
  return `<!doctype html><html lang="${alias.locale}"><head><meta charset="utf-8"><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0;url=${alias.target}"><link rel="canonical" href="${SITE}${alias.target}"><title>Page moved — devutils</title></head><body><p>Page moved: <a href="${alias.target}">Continue to the article</a>.</p></body></html>`
}
