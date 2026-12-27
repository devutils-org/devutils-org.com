// The library's three views, as HTML: the map of the stack, the history in
// order, and the figures. Written at build time (src/prerender.ts) and, in
// the dev server, in the browser (src/stack/client.ts).

import type { Lang } from '../i18n.ts'
import { linkToolMentions } from '../mentions.ts'
import { legalLinks } from '../legal.ts'
import { esc, icon, spaced } from '../html.ts'
import { expander } from '../glossary/expand.ts'
import { globalNavigation } from '../navigation.ts'
import { pageOf, route, translation } from '../pages.ts'
import { words } from '../i18n.ts'
import { stack, rails, allLayers, layerOf, type Layer, type T } from './layers.ts'
import { figures, figureOf, yearLabel, type Figure } from './figures.ts'
import { events, periods, type Event } from './events.ts'
import { FOUNDATIONS } from '../foundations/list.ts'
import { EVENT_CARDS, FIGURE_CARDS } from '../foundations/from.ts'
import { docHref, docName, type DocPage } from '../doc/render.ts'
import { eventStories, lives, type Three } from './stories.ts'

export type View = 'map' | 'story' | 'history' | 'figures' | 'making' | 'security' | 'systems' | 'sysdesign' | 'ux' | 'product' | 'ai' | 'hardware' | 'embedded' | 'infra' | 'architecture' | 'testing' | 'performance' | 'mathematics' | 'theory' | 'algorithms' | 'research' | 'formal' | 'sysarch' | 'cpu' | 'ram' | 'ssd' | 'nic' | 'gpu' | 'motherboard' | 'display' | 'psu' | 'wifi' | 'keyboard' | 'npu' | 'audio' | 'mouse' | 'hdd' | 'cooling' | 'tpm' | 'camera' | 'usb' | 'battery' | 'touch' | 'gps'
// the views that bring their own title, lede and main
type Lens = 'story' | 'making' | 'security' | 'systems' | 'sysdesign' | 'ux' | 'product' | 'ai' | 'hardware' | 'embedded' | 'infra' | 'architecture' | 'testing' | 'performance' | 'mathematics' | 'theory' | 'algorithms' | 'research' | 'formal' | 'sysarch' | 'cpu' | 'ram' | 'ssd' | 'nic' | 'gpu' | 'motherboard' | 'display' | 'psu' | 'wifi' | 'keyboard' | 'npu' | 'audio' | 'mouse' | 'hdd' | 'cooling' | 'tpm' | 'camera' | 'usb' | 'battery' | 'touch' | 'gps'
const keys: Record<View, string> = { map: 'library', story: 'library-story', history: 'library-history', figures: 'library-figures', making: 'library-making-of', security: 'library-security', systems: 'library-systems', sysdesign: 'library-system-design', ux: 'library-ux', product: 'library-product-owner', ai: 'library-ai', hardware: 'library-hardware', embedded: 'library-embedded', infra: 'library-infra', architecture: 'library-architecture', testing: 'library-testing', performance: 'library-performance', mathematics: 'library-mathematics', theory: 'library-theoretical-cs', algorithms: 'library-algorithms', research: 'library-research-methodology', formal: 'library-formal-methods', sysarch: 'library-system-architecture', cpu: 'library-hardware-cpu', ram: 'library-hardware-ram', ssd: 'library-hardware-ssd', nic: 'library-hardware-nic', gpu: 'library-hardware-gpu', motherboard: 'library-hardware-motherboard', display: 'library-hardware-display', psu: 'library-hardware-psu', wifi: 'library-hardware-wifi', keyboard: 'library-hardware-keyboard', npu: 'library-hardware-npu', audio: 'library-hardware-audio', mouse: 'library-hardware-mouse', hdd: 'library-hardware-hdd', cooling: 'library-hardware-cooling', tpm: 'library-hardware-tpm', camera: 'library-hardware-camera', usb: 'library-hardware-usb', battery: 'library-hardware-battery', touch: 'library-hardware-touch', gps: 'library-hardware-gps' }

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
    views: { map: t('Computing stack', 'Pile informatique'), story: t('The story', 'Le récit'), history: t('History', 'Histoire'), figures: t('Figures', 'Figures'), making: t('How it is made', 'Comment c’est fait'), security: t('Security', 'Sécurité'), systems: t('Systems engineering', 'Ingénierie système'), sysdesign: t('System design', 'System design'), ux: t('UX & design', 'UX & design'), product: t('Product Owner', 'Product Owner'), ai: t('AI', 'IA'), hardware: t('Hardware', 'Matériel'), embedded: t('Embedded', 'Embarqué'), infra: t('Infra & DevOps', 'Infra & DevOps'), architecture: t('Code architecture', 'Architecture du code'), testing: t('Testing', 'Tests'), performance: t('Performance', 'Performance'), mathematics: t('Mathematics', 'Mathématiques'), theory: t('Theoretical CS', 'Informatique théorique'), algorithms: t('Algorithms', 'Algorithmes'), research: t('Research method', 'Méthode de recherche'), formal: t('Formal methods', 'Méthodes formelles'), sysarch: t('System architecture', 'Architecture système'), cpu: t('Anatomy of a CPU', 'Anatomie d’un CPU'), ram: t('Anatomy of RAM', 'Anatomie de la RAM'), ssd: t('Anatomy of an SSD', 'Anatomie d’un SSD'), nic: t('Anatomy of a network card', 'Anatomie d’une carte réseau'), gpu: t('Anatomy of a GPU', 'Anatomie d’un GPU'), motherboard: t('Anatomy of a motherboard', 'Anatomie d’une carte mère'), display: t('Anatomy of a display', 'Anatomie d’un écran'), psu: t('Anatomy of a power supply', 'Anatomie d’une alimentation'), wifi: t('Anatomy of a Wi-Fi chip', 'Anatomie d’une puce Wi-Fi'), keyboard: t('Anatomy of a keyboard', 'Anatomie d’un clavier'), npu: t('Anatomy of an AI accelerator', 'Anatomie d’un accélérateur IA'), audio: t('Anatomy of a sound card', 'Anatomie d’une carte son'), mouse: t('Anatomy of a mouse', 'Anatomie d’une souris'), hdd: t('Anatomy of a hard drive', 'Anatomie d’un disque dur'), cooling: t('Anatomy of a cooler', 'Anatomie d’un refroidissement'), tpm: t('Anatomy of a security chip', 'Anatomie d’une puce de sécurité'), camera: t('Anatomy of a camera', 'Anatomie d’une caméra'), usb: t('Anatomy of USB and Thunderbolt', 'Anatomie de l’USB et du Thunderbolt'), battery: t('Anatomy of a battery', 'Anatomie d’une batterie'), touch: t('Anatomy of a touchscreen', 'Anatomie d’un écran tactile'), gps: t('Anatomy of a GPS receiver', 'Anatomie d’un récepteur GPS') } satisfies Record<View, string>,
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

function layerTag(id: string, lang: Lang) {
  const layer = layerOf(id)
  return `<a class="layer-tag" href="${href('map', lang, id)}" style="--lc:${colorOf(id)}"><i aria-hidden="true"></i>${tx(layer.name, lang)}</a>`
}

// the cards of the scientific foundations that explain an event or a person's work
function deeper(refs: string[] | undefined, lang: Lang, w: ReturnType<typeof words2>) {
  if (!refs) return ''
  const link = (ref: string) => { const [page, id] = ref.split(':') as [DocPage, string]; return `<li><a href="${docHref(page, id, lang)}">${esc(docName(page, id, lang))}</a></li>` }
  return `<h4>${w.t('Understand it in depth', 'Le comprendre en profondeur')}</h4><ul class="ties">${refs.map(link).join('')}</ul>`
}

// the five pages under every layer, on the map
const foundationsBand = (lang: Lang, w: ReturnType<typeof words2>) => html`<nav class="found-band" aria-labelledby="found-title">
  <h2 id="found-title">${w.t('Scientific foundations', 'Fondements scientifiques')}</h2>
  <ul>${FOUNDATIONS.map((f) => `<li><a href="${lang === 'fr' ? '/fr' : ''}/library/${f.page}/"><b>${tx(f.name, lang)}</b><span>${tx(f.line, lang)}</span></a></li>`).join('')}</ul>
</nav>`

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

function layerSection(l: Layer, lang: Lang, w: ReturnType<typeof words2>) {
  const num = indexOf(l.id)
  // acronyms spelled out once per layer (src/glossary/expand.ts)
  const x = expander(lang, 'stack')
  return html`<section class="layer" id="${l.id}" style="--lc:${colorOf(l.id)}" aria-labelledby="${l.id}-title">
    <h2 id="${l.id}-title">${num ? `<span class="num">${num}</span>` : `<span class="num rail-mark" aria-hidden="true"></span>`}${tx(l.name, lang)}</h2>
    <p class="layer-line">${x(tx(l.line, lang))}</p>
    <dl class="between">
      <div><dt>${icon('arrow-down')} ${w.takes}</dt><dd>${x(tx(l.takes, lang))}</dd></div>
      <div><dt><span class="up">${icon('arrow-down')}</span> ${w.gives}</dt><dd>${x(tx(l.gives, lang))}</dd></div>
    </dl>
    <h3 class="sr">${w.ideas}</h3>
    <dl class="ideas">${l.concepts.map(([term, line]) => `<div><dt>${x(tx(term, lang))}</dt><dd>${x(tx(line, lang))}</dd></div>`).join('')}</dl>
    ${l.id === 'foundations' ? html`<ul class="to-security to-found">${FOUNDATIONS.map((f) => `<li><a href="${lang === 'fr' ? '/fr' : ''}/library/${f.page}/">${tx(f.name, lang)} ${icon('arrow-right')}</a></li>`).join('')}</ul>` : ''}
    ${l.id === 'security' ? html`<p class="to-security"><a href="${href('security', lang)}">${w.t('Security across the whole stack: attacks, flaws, defences, prerequisites and specialties, on one graph', 'La sécurité sur toute la pile : attaques, failles, défenses, prérequis et spécialités, sur un graphe')} ${icon('arrow-right')}</a></p>` : ''}
  </section>`
}

function mapMain(lang: Lang, w: ReturnType<typeof words2>) {
  return html`<div class="atlas">
    <aside class="atlas-side">${diagram(lang, w)}</aside>
    <div class="atlas-body">
      ${stack.map((l) => layerSection(l, lang, w)).join('')}
      <h2 class="beside">${w.beside}</h2>
      ${rails.map((l) => layerSection(l, lang, w)).join('')}
    </div>
  </div>
  ${foundationsBand(lang, w)}`
}

// three titled paragraphs, side by side when there is room
const story = (titles: Three, text: Three, x: (s: string) => string) =>
  `<div class="story">${text.map((p, i) => `<section><h4>${titles[i]}</h4><p>${x(p)}</p></section>`).join('')}</div>`

// ----- the history -----

function filters(lang: Lang, w: ReturnType<typeof words2>, used: Set<string>) {
  return `<div class="finder"><label><span class="sr">${w.filter}</span><select class="km-sel" id="event-layer"><option value="">${w.t('All layers', 'Toutes les couches')}</option>${allLayers.filter((l) => used.has(l.id)).map((l) => `<option value="${l.id}">${tx(l.name, lang)}</option>`).join('')}</select></label></div>`
}

function eventItem(e: Event, lang: Lang, w: ReturnType<typeof words2>) {
  const x = expander(lang, 'history')
  return html`<li class="event" id="${e.id}" data-layer="${e.layer}" data-year="${String(e.year).replace('-', '−')}" style="--lc:${colorOf(e.layer)}">
    <p class="year">${yearLabel(e.year, e.circa, lang)}</p>
    <div class="event-body">
      <h3>${x(tx(e.title, lang))}</h3>
      <p>${x(tx(e.line, lang))}</p>
      ${story([w.t('Before', 'Avant'), w.t('What happens', 'Ce qui se passe'), w.t('What it changes', 'Ce que ça change')], eventStories[e.id][lang], x)}
      ${e.figures.length ? `<h4>${w.people}</h4><ul class="ties">${e.figures.map((id) => `<li><a href="${href('figures', lang, id)}">${esc(figureOf(id).name)}</a> <span>${x(tx(figureOf(id).gave, lang))}</span></li>`).join('')}</ul>` : ''}
      ${deeper(EVENT_CARDS[e.id], lang, w)}
      <p class="meta">${layerTag(e.layer, lang)}<a class="src" href="${e.source}">${w.source} ${icon('arrow-up-right')}</a></p>
    </div>
  </li>`
}

// one period at a time, its events as a list and one of them open (src/stack/client.ts)
function historyMain(lang: Lang, w: ReturnType<typeof words2>) {
  const groups = periods.map((p, i) => ({ p, id: `period-${i + 1}`, list: events.filter((e) => e.year >= p.from && e.year <= p.to) })).filter((g) => g.list.length)
  const span = (p: (typeof periods)[number]) => Number.isFinite(p.from) ? `${p.from}–${Number.isFinite(p.to) ? p.to : ''}` : `${w.t('until', 'jusqu’à')} ${p.to + 1}`
  return html`<div class="reading">
    <div class="xp-tools"><nav class="jump" aria-label="${w.t('Periods', 'Périodes')}">${groups.map(({ p, id }) => `<a href="#${id}"><span>${tx(p.name, lang)}</span> <small>${span(p)}</small></a>`).join('')}</nav>
    ${filters(lang, w, new Set(events.map((e) => e.layer)))}</div>
    ${groups.map(({ p, id, list }) => html`<section class="period" id="${id}">
      <h2>${tx(p.name, lang)} <small>${span(p)}</small></h2>
      <ol class="timeline">${list.map((e) => eventItem(e, lang, w)).join('')}</ol>
    </section>`).join('')}
  </div>`
}

// ----- the figures -----

function figureItem(f: Figure, lang: Lang, w: ReturnType<typeof words2>) {
  const seen = events.filter((e) => e.figures.includes(f.id))
  const x = expander(lang, 'figures')
  return html`<li class="figure" id="${f.id}" data-year="${String(f.year).replace('-', '−')}" style="--lc:${colorOf(f.layer)}">
    <h3>${esc(f.name)} <small>${yearLabel(f.year, f.circa, lang)}</small></h3>
    <p>${x(tx(f.gave, lang))}</p>
    ${story([w.t('Path', 'Parcours'), w.t('Work', 'Travaux'), w.t('What remains', 'Ce qu’il en reste')], lives[f.id][lang], x)}
    ${seen.length ? `<h4>${w.milestones}</h4><ul class="ties">${seen.map((e) => `<li><a href="${href('history', lang, e.id)}">${tx(e.title, lang)}, ${yearLabel(e.year, e.circa, lang)}</a> <span>${x(tx(e.line, lang))}</span></li>`).join('')}</ul>` : ''}
    ${deeper(FIGURE_CARDS[f.id], lang, w)}
    <p class="meta"><a class="src" href="${lives[f.id].source}">${w.source} ${icon('arrow-up-right')}</a></p>
  </li>`
}

function figuresMain(lang: Lang, w: ReturnType<typeof words2>) {
  const groups = allLayers.map((l) => ({ l, list: figures.filter((f) => f.layer === l.id).sort((a, b) => a.year - b.year) })).filter((g) => g.list.length)
  return html`<div class="reading">
    <div class="xp-tools"><nav class="jump" aria-label="${w.layers}">${groups.map(({ l }) => `<a href="#layer-${l.id}" style="--lc:${colorOf(l.id)}"><i aria-hidden="true"></i><span>${tx(l.name, lang)}</span></a>`).join('')}</nav>
    <div class="finder">
      <label class="search-box"><span class="sr">${w.search}</span>${icon('search')}<input type="search" id="figure-search" placeholder="${w.search}" autocomplete="off" spellcheck="false" /></label>
    </div></div>
    <p class="none" id="figure-none" role="status" hidden>${w.none}</p>
    ${groups.map(({ l, list }) => html`<section class="figure-group" id="layer-${l.id}" style="--lc:${colorOf(l.id)}">
      <h2>${indexOf(l.id) ? `<span class="num">${indexOf(l.id)}</span>` : ''}${tx(l.name, lang)}</h2>
      <ol class="figure-list">${list.map((f) => figureItem(f, lang, w)).join('')}</ol>
    </section>`).join('')}
  </div>`
}

// ----- the frame -----

const intro: Record<Exclude<View, Lens>, (w: ReturnType<typeof words2>) => [string, string]> = {
  map: (w) => [w.t('The computing stack, on one map.', 'La pile informatique, sur une seule carte.'), w.t('Seventeen layers from physics to AI, and two that run beside them all. For each: what it does, what it relies on, what it gives the layer above, and who shaped it. A map, not a course.', 'Dix-sept couches de la physique à l’IA, et deux qui les longent toutes. Pour chacune : ce qu’elle fait, ce sur quoi elle repose, ce qu’elle donne à la couche du dessus, et qui l’a façonnée. Une carte, pas un cours.')],
  history: (w) => [w.t('How the stack was built, in order.', 'Comment la pile s’est construite, dans l’ordre.'), w.t('From the first formal logic to language models. Each event names its layer, its people and a source. To read it as a story: <a href="/library/from-aristotle-to-linus-torvalds/">from Aristotle to Linus Torvalds</a>.', 'De la première logique formelle aux modèles de langage. Chaque événement nomme sa couche, ses personnes et une source. Pour la lire comme un récit : <a href="/fr/library/from-aristotle-to-linus-torvalds/">d’Aristote à Linus Torvalds</a>.')],
  figures: (w) => [w.t('The people behind each layer.', 'Les personnes derrière chaque couche.'), w.t('Grouped by the layer they shaped, each with what they brought.', 'Rangées par couche, chacune avec ce qu’elle a apporté.')],
}

// a lens view (src/lens/render.ts) brings its own title, lede and main, so its data stays out of the other views' scripts
export function stackHtml(view: View, lang: Lang = 'en', lens?: { title: string; lede: string; main: string; trail?: string }) {
  const w = words2(lang)
  const here = pageOf(keys[view], lang)
  const other = translation(here)
  const lw = words[lang]
  const [title, lede] = lens ? [lens.title, lens.lede] : intro[view as Exclude<View, Lens>](w)
  return {
    nav: html`
    <div class="logo">
      <a class="crumb-home" href="${route(pageOf('main', lang))}" aria-label="${lw.home}"><img class="logo-icon" src="/mark.svg" alt="" /><span>devutils</span></a>
    </div>
    ${globalNavigation(lang, 'library', keys[view])}
    <a class="lang-switch" href="${route(other)}" hreflang="${other.lang}" lang="${other.lang}" title="${lw.other.title}">${lw.other.label}</a>
    <a class="github" href="https://github.com/devutils-org">GitHub <span>${icon('arrow-up-right')}</span></a>`,
    main: spaced(linkToolMentions(html`
    <header class="stack-head">
      ${lens?.trail ?? ''}<h1>${title}</h1>
      <p class="lede">${lede}</p>
    </header>
    ${view === 'map' ? mapMain(lang, w) : view === 'history' ? historyMain(lang, w) : lens ? lens.main : figuresMain(lang, w)}`, { lang }), lang),
    footer: html`
    <a class="logo" href="${route(pageOf('main', lang))}"><img class="logo-icon" src="/mark.svg" alt="" /> devutils</a>
    <span>${w.library} · ${w.views[view]}</span>
    <a href="https://github.com/devutils-org/devutils-org.com">MIT / Apache-2.0 ${icon('arrow-up-right')}</a>
    ${legalLinks(lang)}`,
  }
}
