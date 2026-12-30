// The library's three views, as HTML: the map of the stack, the history in
// order, and the figures. Written at build time (src/prerender.ts) and, in
// the dev server, in the browser (src/stack/client.ts).

import type { Lang } from '../i18n.ts'
import { linkToolMentions } from '../mentions.ts'
import { legalLinks } from '../legal.ts'
import { esc, icon, spaced } from '../html.ts'
import { decode, decoded, expander } from '../glossary/expand.ts'
import { globalNavigation } from '../navigation.ts'
import { pageOf, route, translation } from '../pages.ts'
import { words } from '../i18n.ts'
import { stack, rails, allLayers, layerOf, type Layer, type T } from './layers.ts'
import { figures, figureOf, yearLabel, type Figure } from './figures.ts'
import { events, periods, type Event } from './events.ts'
import { FOUNDATIONS } from '../foundations/list.ts'
import { EVENT_CARDS, FIGURE_CARDS } from '../foundations/from.ts'
import { docHref, docName, type DocPage } from '../doc/render.ts'
import { frame, heading, index, indexSection, link, list, overview, overviewName, part, refs } from '../doc/frame.ts'
import { SHELVES, shelfHref, shelfPage, type ShelfPage } from '../library-shelf.ts'
import { COMPONENTS } from '../components/list.ts'
import { eventStories, lives, type Three } from './stories.ts'

export type View = 'map' | 'story' | 'history' | 'figures' | 'making' | 'security' | 'systems' | 'sysdesign' | 'ux' | 'product' | 'ai' | 'hardware' | 'embedded' | 'infra' | 'architecture' | 'testing' | 'performance' | 'roadmap' | 'mathematics' | 'theory' | 'algorithms' | 'research' | 'formal' | 'sysarch' | 'cpu' | 'ram' | 'ssd' | 'nic' | 'gpu' | 'motherboard' | 'display' | 'psu' | 'wifi' | 'keyboard' | 'npu' | 'audio' | 'mouse' | 'hdd' | 'cooling' | 'tpm' | 'camera' | 'usb' | 'battery' | 'touch' | 'gps' | 'baremetal' | 'uno' | 'nucleo' | 'basys'
// the views that bring their own title, lede and main
type Lens = 'story' | 'making' | 'security' | 'systems' | 'sysdesign' | 'ux' | 'product' | 'ai' | 'hardware' | 'embedded' | 'infra' | 'architecture' | 'testing' | 'performance' | 'roadmap' | 'mathematics' | 'theory' | 'algorithms' | 'research' | 'formal' | 'sysarch' | 'cpu' | 'ram' | 'ssd' | 'nic' | 'gpu' | 'motherboard' | 'display' | 'psu' | 'wifi' | 'keyboard' | 'npu' | 'audio' | 'mouse' | 'hdd' | 'cooling' | 'tpm' | 'camera' | 'usb' | 'battery' | 'touch' | 'gps' | 'baremetal' | 'uno' | 'nucleo' | 'basys'
export const keys: Record<View, string> = { map: 'library', story: 'library-story', history: 'library-history', figures: 'library-figures', making: 'library-making-of', security: 'library-security', systems: 'library-systems', sysdesign: 'library-system-design', ux: 'library-ux', product: 'library-product-owner', ai: 'library-ai', hardware: 'library-hardware', embedded: 'library-embedded', infra: 'library-infra', architecture: 'library-architecture', testing: 'library-testing', performance: 'library-performance', roadmap: 'library-roadmap', mathematics: 'library-mathematics', theory: 'library-theoretical-cs', algorithms: 'library-algorithms', research: 'library-research-methodology', formal: 'library-formal-methods', sysarch: 'library-system-architecture', cpu: 'library-hardware-cpu', ram: 'library-hardware-ram', ssd: 'library-hardware-ssd', nic: 'library-hardware-nic', gpu: 'library-hardware-gpu', motherboard: 'library-hardware-motherboard', display: 'library-hardware-display', psu: 'library-hardware-psu', wifi: 'library-hardware-wifi', keyboard: 'library-hardware-keyboard', npu: 'library-hardware-npu', audio: 'library-hardware-audio', mouse: 'library-hardware-mouse', hdd: 'library-hardware-hdd', cooling: 'library-hardware-cooling', tpm: 'library-hardware-tpm', camera: 'library-hardware-camera', usb: 'library-hardware-usb', battery: 'library-hardware-battery', touch: 'library-hardware-touch', gps: 'library-hardware-gps', baremetal: 'library-bare-metal', uno: 'library-boards-arduino-uno', nucleo: 'library-boards-nucleo-f401re', basys: 'library-boards-basys-3' }

const html = String.raw

// the light of the brand, ice to violet, from the bottom of the stack to the top
const ramp = ['#9cf5ff', '#8fdcff', '#96b9ff', '#aea0ff', '#c38aff']
function mix(a: string, b: string, t: number) {
  const n = (h: string, i: number) => parseInt(h.slice(1 + i * 2, 3 + i * 2), 16)
  return `#${[0, 1, 2].map((i) => Math.round(n(a, i) + (n(b, i) - n(a, i)) * t).toString(16).padStart(2, '0')).join('')}`
}
export function colorOf(id: string) {
  if (id === 'foundations') return '#e6fbff'
  if (id === 'security') return '#9fe8c2'
  const i = stack.findIndex((l) => l.id === id)
  const x = (i / (stack.length - 1)) * (ramp.length - 1)
  const k = Math.min(Math.floor(x), ramp.length - 2)
  return mix(ramp[k], ramp[k + 1], x - k)
}

const indexOf = (id: string) => {
  const i = stack.findIndex((l) => l.id === id)
  return i < 0 ? '' : String(i + 1).padStart(2, '0')
}

function words2(lang: Lang) {
  const fr = lang === 'fr'
  const t = (en: string, french: string) => (fr ? french : en)
  return {
    t,
    library: t('Library', 'Bibliothèque'),
    views: { map: t('Computing stack', 'Pile informatique'), story: t('The story', 'Le récit'), history: t('History', 'Histoire'), figures: t('Figures', 'Figures'), making: t('How it is made', 'Comment c’est fait'), security: t('Security', 'Sécurité'), systems: t('Systems engineering', 'Ingénierie système'), sysdesign: t('System design', 'System design'), ux: t('UX & design', 'UX & design'), product: t('Product Owner', 'Product Owner'), ai: t('AI', 'IA'), hardware: t('Hardware', 'Matériel'), embedded: t('Embedded', 'Embarqué'), infra: t('Infra & DevOps', 'Infra & DevOps'), architecture: t('Code architecture', 'Architecture du code'), testing: t('Testing', 'Tests'), performance: t('Performance', 'Performance'), roadmap: t('Where to start', 'Par où commencer'), mathematics: t('Mathematics', 'Mathématiques'), theory: t('Theoretical CS', 'Informatique théorique'), algorithms: t('Algorithms', 'Algorithmes'), research: t('Research method', 'Méthode de recherche'), formal: t('Formal methods', 'Méthodes formelles'), sysarch: t('System architecture', 'Architecture système'), cpu: t('Anatomy of a CPU', 'Anatomie d’un CPU'), ram: t('Anatomy of RAM', 'Anatomie de la RAM'), ssd: t('Anatomy of an SSD', 'Anatomie d’un SSD'), nic: t('Anatomy of a network card', 'Anatomie d’une carte réseau'), gpu: t('Anatomy of a GPU', 'Anatomie d’un GPU'), motherboard: t('Anatomy of a motherboard', 'Anatomie d’une carte mère'), display: t('Anatomy of a display', 'Anatomie d’un écran'), psu: t('Anatomy of a power supply', 'Anatomie d’une alimentation'), wifi: t('Anatomy of a Wi-Fi chip', 'Anatomie d’une puce Wi-Fi'), keyboard: t('Anatomy of a keyboard', 'Anatomie d’un clavier'), npu: t('Anatomy of an AI accelerator', 'Anatomie d’un accélérateur IA'), audio: t('Anatomy of a sound card', 'Anatomie d’une carte son'), mouse: t('Anatomy of a mouse', 'Anatomie d’une souris'), hdd: t('Anatomy of a hard drive', 'Anatomie d’un disque dur'), cooling: t('Anatomy of a cooler', 'Anatomie d’un refroidissement'), tpm: t('Anatomy of a security chip', 'Anatomie d’une puce de sécurité'), camera: t('Anatomy of a camera', 'Anatomie d’une caméra'), usb: t('Anatomy of USB and Thunderbolt', 'Anatomie de l’USB et du Thunderbolt'), battery: t('Anatomy of a battery', 'Anatomie d’une batterie'), touch: t('Anatomy of a touchscreen', 'Anatomie d’un écran tactile'), gps: t('Anatomy of a GPS receiver', 'Anatomie d’un récepteur GPS'), baremetal: t('Bare-metal basics', 'Bases du bare-metal'), uno: t('Arduino Uno R3', 'Arduino Uno R3'), nucleo: t('NUCLEO-F401RE', 'NUCLEO-F401RE'), basys: t('Basys 3', 'Basys 3') } satisfies Record<View, string>,
    layers: t('Layers', 'Couches'),
    takes: t('Takes', 'Reçoit'),
    gives: t('Gives', 'Donne'),
    ideas: t('Key ideas', 'Idées clés'),
    milestones: t('Milestones', 'Jalons'),
    people: t('People', 'Personnes'),
    source: t('Source', 'Source'),
    all: t('All', 'Toutes'),
    filter: t('Show a layer', 'Afficher une couche'),
    search: t('Find a person', 'Chercher une personne'),
    beside: t('Beside every layer', 'À côté de chaque couche'),
    none: t('Nobody matches.', 'Personne ne correspond.'),
  }
}

const tx = (text: T, lang: Lang) => text[lang === 'fr' ? 1 : 0]
const href = (view: View, lang: Lang, hash = '') => `${route(pageOf(keys[view], lang))}${hash ? `#${hash}` : ''}`

// the articles of the scientific foundations that explain an event or a person's work
function deeper(id: string, cards: string[] | undefined, lang: Lang, w: ReturnType<typeof words2>) {
  return part(`deeper-${id}`, w.t('Understand it in depth', 'Le comprendre en profondeur'), (cards ? list(cards.map((ref) => { const [page, card] = ref.split(':') as [DocPage, string]; return link(docHref(page, card, lang), docName(page, card, lang)) })) : ''))
}

// ----- the map -----

function diagram(lang: Lang, w: ReturnType<typeof words2>) {
  const slab = (l: Layer) => `<li><a href="#${l.id}" style="--lc:${colorOf(l.id)}"><b>${indexOf(l.id)}</b><span>${tx(l.name, lang)}</span></a></li>`
  const rail = (l: Layer) => `<li><a class="rail" href="#${l.id}" style="--lc:${colorOf(l.id)}"><i aria-hidden="true"></i><span>${tx(l.name, lang)}</span></a></li>`
  return html`<nav class="diagram" aria-label="${w.layers}">
    <ol reversed>${[...stack].reverse().map(slab).join('')}</ol>
    <p class="rails-label" aria-hidden="true">${w.beside}</p>
    <ul class="rails">${rails.map(rail).join('')}</ul>
  </nav>`
}

function layerBody(l: Layer, lang: Lang, w: ReturnType<typeof words2>) {
  // acronyms spelled out once per layer (src/glossary/expand.ts)
  const x = expander(lang, 'stack')
  const root = lang === 'fr' ? '/fr' : ''
  const born = events.filter((e) => e.layer === l.id).map((e) => link(href('history', lang, e.id), tx(e.title, lang)))
  const people = figures.filter((f) => f.layer === l.id).sort((a, b) => a.year - b.year).map((f) => link(href('figures', lang, f.id), f.name))
  return html`${heading(l.id, tx(l.name, lang), x(tx(l.line, lang)))}
    <dl class="dm-facts">
      <div><dt>${w.takes}</dt><dd>${x(tx(l.takes, lang))}</dd></div>
      <div><dt>${w.gives}</dt><dd>${x(tx(l.gives, lang))}</dd></div>
    </dl>
    ${part(`ideas-${l.id}`, w.ideas, `<div class="dm-index">${index(l.concepts.map(([term, line]) => [x(tx(term, lang)), x(tx(line, lang))]))}</div>`)}
    ${part(`history-${l.id}`, w.t('How it came about', 'Comment elle s’est faite'), (born.length ? `<p>${w.milestones}</p>${list(born)}` : '') + refs(w.people, people, lang))}
    ${l.id === 'foundations' ? part('foundations-pages', w.t('To study them', 'Pour les étudier'), `<ul class="dm-related">${FOUNDATIONS.map((f) => `<li><a href="${root}/library/${f.page}/">${tx(f.name, lang)}</a><span>${tx(f.line, lang)}</span></li>`).join('')}</ul>`) : ''}
    ${l.id === 'security' ? part('security-page', w.t('The whole map', 'La carte complète'), `<p><a href="${href('security', lang)}">${w.t('Security across the whole stack: attacks, flaws, defences, prerequisites and specialties, on one graph', 'La sécurité sur toute la pile : attaques, failles, défenses, prérequis et spécialités, sur un graphe')}</a></p>`) : ''}`
}

function mapMain(lang: Lang, w: ReturnType<typeof words2>, title: string, lede: string) {
  const entry = (l: Layer) => ({ id: l.id, name: tx(l.name, lang), k: l.id, note: indexOf(l.id), body: layerBody(l, lang, w) })
  const shelf = (id: string, name: string, pages: readonly ShelfPage[]) => indexSection(`shelf-${id}`, name, '', pages.map((p) => [link(shelfHref(p, lang), tx(p.name, lang)), tx(p.line, lang)]))
  return frame({
    key: keys.map,
    sections: [
      { entries: [overview(overviewName(lang), title, lede, html`
        ${diagram(lang, w)}
        <h2 id="pages">${w.t('All the pages of the Library', 'Toutes les pages de la Bibliothèque')}</h2>
        ${SHELVES.map((s) => shelf(s.id, tx(s.name, lang), s.pages.filter((p) => p.key !== 'library'))).join('')}
        ${shelf('components', w.t('Components, drawn from the inside', 'Composants, dessinés de l’intérieur'), COMPONENTS.map((c) => shelfPage(c.key)))}`)] },
      { name: w.layers, open: true, entries: stack.map(entry) },
      { name: w.beside, open: true, entries: rails.map(entry) },
    ],
  }, lang)
}

// three titled paragraphs
const story = (id: string, titles: Three, text: Three, x: (s: string) => string) => text.map((p, i) => part(`${id}-${i + 1}`, titles[i], `<p>${x(p)}</p>`)).join('')
const ties = (rows: [link: string, line: string][]) => (rows.length ? `<ul class="dm-related">${rows.map(([a, b]) => `<li>${a}<span>${b}</span></li>`).join('')}</ul>` : '')
const source = (url: string, w: ReturnType<typeof words2>) => `<p class="dm-refs dm-source"><a href="${url}">${w.source} ${icon('arrow-up-right')}</a></p>`

// ----- the history: one period after the other, one article per event -----

function eventBody(e: Event, lang: Lang, w: ReturnType<typeof words2>) {
  const x = expander(lang, 'history')
  return html`${heading(e.id, x(tx(e.title, lang)))}
    <p class="dm-year">${yearLabel(e.year, e.circa, lang)}, ${link(href('map', lang, e.layer), tx(layerOf(e.layer).name, lang))}</p>
    <p class="dm-lead">${x(tx(e.line, lang))}</p>
    ${decoded(tx(e.title, lang), lang, 'history')}
    ${story(e.id, [w.t('Before', 'Avant'), w.t('What happens', 'Ce qui se passe'), w.t('What it changes', 'Ce que ça change')], eventStories[e.id][lang], x)}
    ${part(`people-${e.id}`, w.people, ties(e.figures.map((id) => [link(href('figures', lang, id), figureOf(id).name), x(tx(figureOf(id).gave, lang))])))}
    ${deeper(e.id, EVENT_CARDS[e.id], lang, w)}
    ${source(e.source, w)}`
}

function historyMain(lang: Lang, w: ReturnType<typeof words2>, title: string, lede: string) {
  const groups = periods.map((p, i) => ({ p, id: `period-${i + 1}`, list: events.filter((e) => e.year >= p.from && e.year <= p.to) })).filter((g) => g.list.length)
  const span = (p: (typeof periods)[number]) => Number.isFinite(p.from) ? `${p.from}–${Number.isFinite(p.to) ? p.to : ''}` : `${w.t('until', 'jusqu’à')} ${p.to + 1}`
  const year = (e: Event) => yearLabel(e.year, e.circa, lang)
  return frame({
    key: keys.history,
    find: w.t('Event, person, layer', 'Titre, nom, couche'),
    sections: [
      { entries: [overview(overviewName(lang), title, lede, groups.map(({ p, id, list }) => indexSection(id, tx(p.name, lang), span(p), list.map((e) => [`<small>${year(e)}</small> ${link(`#${e.id}`, tx(e.title, lang))}`, expander(lang, 'history')(tx(e.line, lang))]))).join(''))] },
      ...groups.map(({ p, list }, i) => ({
        name: tx(p.name, lang), open: i === 0 ? true as const : undefined,
        entries: list.map((e) => ({ id: e.id, name: tx(e.title, lang), note: String(e.year).replace('-', '−'), k: `${tx(layerOf(e.layer).name, lang)} ${e.figures.map((id) => figureOf(id).name).join(' ')} ${decode(tx(e.title, lang), lang, 'history').flat().join(' ')}`, body: eventBody(e, lang, w) })),
      })),
    ],
  }, lang)
}

// ----- the figures: one layer after the other, one article per person -----

function figureBody(f: Figure, lang: Lang, w: ReturnType<typeof words2>) {
  const seen = events.filter((e) => e.figures.includes(f.id))
  const x = expander(lang, 'figures')
  return html`${heading(f.id, esc(f.name))}
    <p class="dm-year">${yearLabel(f.year, f.circa, lang)}, ${link(href('map', lang, f.layer), tx(layerOf(f.layer).name, lang))}</p>
    <p class="dm-lead">${x(tx(f.gave, lang))}</p>
    ${story(f.id, [w.t('Path', 'Parcours'), w.t('Work', 'Travaux'), w.t('What remains', 'Ce qu’il en reste')], lives[f.id][lang], x)}
    ${part(`events-${f.id}`, w.milestones, ties(seen.map((e) => [`${link(href('history', lang, e.id), tx(e.title, lang))}, ${yearLabel(e.year, e.circa, lang)}`, x(tx(e.line, lang))])))}
    ${deeper(f.id, FIGURE_CARDS[f.id], lang, w)}
    ${source(lives[f.id].source, w)}`
}

function figuresMain(lang: Lang, w: ReturnType<typeof words2>, title: string, lede: string) {
  const groups = allLayers.map((l) => ({ l, list: figures.filter((f) => f.layer === l.id).sort((a, b) => a.year - b.year) })).filter((g) => g.list.length)
  const known = (f: Figure) => events.filter((e) => e.figures.includes(f.id)).map((e) => tx(e.title, lang)).join(' ')
  return frame({
    key: keys.figures,
    find: w.t('Name or work', 'Nom ou travaux'),
    sections: [
      { entries: [overview(overviewName(lang), title, lede, groups.map(({ l, list }) => indexSection(`layer-${l.id}`, tx(l.name, lang), '', list.map((f) => [link(`#${f.id}`, f.name), expander(lang, 'figures')(tx(f.gave, lang))]))).join(''))] },
      ...groups.map(({ l, list }, i) => ({
        name: tx(l.name, lang), open: i === 0 ? true as const : undefined,
        entries: list.map((f) => ({ id: f.id, name: f.name, note: String(f.year).replace('-', '−'), k: `${known(f)} ${tx(f.gave, lang)}`, body: figureBody(f, lang, w) })),
      })),
    ],
  }, lang)
}

// ----- the frame -----

const intro: Record<Exclude<View, Lens>, (w: ReturnType<typeof words2>) => [string, string]> = {
  map: (w) => [w.t('The computing stack, on one map.', 'La pile informatique, sur une seule carte.'), w.t('Seventeen layers from physics to AI, and two that run beside them all. For each: what it does, what it relies on, what it gives the layer above, and who shaped it. A map, not a course.', 'Dix-sept couches de la physique à l’IA, et deux qui les longent toutes. Pour chacune : ce qu’elle fait, ce sur quoi elle repose, ce qu’elle donne à la couche du dessus, et qui l’a façonnée. Une carte, pas un cours.')],
  history: (w) => [w.t('How the stack was built, in order.', 'Comment la pile s’est construite, dans l’ordre.'), w.t('From the first formal logic to language models. Each event names its layer, its people and a source. To read it as a story: <a href="/library/from-aristotle-to-linus-torvalds/">from Aristotle to Linus Torvalds</a>.', 'De la première logique formelle aux modèles de langage. Chaque événement nomme sa couche, ses personnes et une source. Pour la lire comme un récit : <a href="/fr/library/from-aristotle-to-linus-torvalds/">d’Aristote à Linus Torvalds</a>.')],
  figures: (w) => [w.t('The people behind each layer.', 'Les personnes derrière chaque couche.'), w.t('Grouped by the layer they shaped, each with what they brought.', 'Rangées par couche, chacune avec ce qu’elle a apporté.')],
}

// main: what a page of its own brings (its overview holds its title), so that its data stays out of the other views' scripts
export function stackHtml(view: View, lang: Lang = 'en', main?: string) {
  const w = words2(lang)
  const here = pageOf(keys[view], lang)
  const other = translation(here)
  const lw = words[lang]
  const own = { map: mapMain, history: historyMain, figures: figuresMain }
  const body = main ?? own[view as Exclude<View, Lens>](lang, w, ...intro[view as Exclude<View, Lens>](w))
  return {
    nav: html`
    <div class="logo">
      <a class="crumb-home" href="${route(pageOf('main', lang))}" aria-label="${lw.home}"><img class="logo-icon" src="/mark.svg" alt="" /><span>devutils</span></a>
    </div>
    ${globalNavigation(lang, 'library', keys[view])}
    <a class="lang-switch" href="${route(other)}" hreflang="${other.lang}" lang="${other.lang}" title="${lw.other.title}">${lw.other.label}</a>
    <a class="github" href="https://github.com/devutils-org">GitHub <span>${icon('arrow-up-right')}</span></a>`,
    main: spaced(linkToolMentions(body, { lang }), lang),
    footer: html`
    <a class="logo" href="${route(pageOf('main', lang))}"><img class="logo-icon" src="/mark.svg" alt="" /> devutils</a>
    <span>${w.library} · ${w.views[view]}</span>
    <a href="https://github.com/devutils-org/devutils-org.com">MIT / Apache-2.0 ${icon('arrow-up-right')}</a>
    ${legalLinks(lang)}`,
  }
}
