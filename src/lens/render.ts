// A lens view as HTML, in the Library's frame: an overview, the running story
// when it has one, the graph (drawn by src/lens/client.ts), one article per
// layer with everything that lives on it, one per specialty, and the questions
// that help to choose. Everything reads without JavaScript but the graph.

import { decode, decoded, expander } from '../glossary/expand.ts'
import type { Lang } from '../i18n.ts'
import { esc } from '../html.ts'
import { frame, heading, index, link, list, overview, overviewName, part, refs, type Entry, type Section } from '../doc/frame.ts'
import { chaptersOf } from '../doc/manual.ts'
import { layerOf, rails, stack } from '../stack/layers.ts'
import { keys, stackHtml } from '../stack/render.ts'
import type { Kind, LensConfig, LensData, LensNode } from './types.ts'

const html = String.raw
const pick = (t: readonly [string, string], lang: Lang) => t[lang === 'fr' ? 1 : 0]
const kindName = (k: Kind, lang: Lang, plural: boolean) => k[lang][plural ? 0 : 1]
const layerName = (id: string, lang: Lang) => pick(layerOf(id).name, lang)

// the layers from physics to AI, then the rails the lens uses
export const lensOrder = (d: LensData) => [...stack, ...rails].map((l) => l.id).filter((id) => d.layers.some((l) => l.id === id))

const meter = (v: number, max = 3) => `<span class="sec-meter" aria-hidden="true">${Array.from({ length: max }, (_, i) => `<i${i < v ? ' class="on"' : ''}></i>`).join('')}</span>`

function common(lang: Lang) {
  const t = (en: string, french: string) => (lang === 'fr' ? french : en)
  return {
    t,
    level: ['', t('beginner', 'débutant'), t('intermediate', 'intermédiaire'), t('advanced', 'avancé')],
    weight: [t('almost absent', 'quasi absente'), t('marginal', 'marginale'), t('important', 'importante'), t('central', 'centrale')],
    onGraph: t('See it on the graph', 'Voir sur le graphe'),
  }
}
type C = ReturnType<typeof common>

function graphBody(cfg: LensConfig, lang: Lang, { t }: C) {
  const w = cfg.words(lang)
  return html`${heading('graph', w.graphTitle)}
    <p>${w.graphIntro}</p>
    <div class="km">
      <figure class="km-graph">
        <figcaption class="sr">${w.graphCaption}</figcaption>
        <div class="km-bar" id="km-bar"></div>
        <div id="km-svg"><p class="km-wait">${t('The graph needs JavaScript. Every node is also listed on its layer.', 'Le graphe a besoin de JavaScript. Chaque nœud est aussi listé sur sa couche.')}</p></div>
        <p class="km-help">${t('Hover: neighbours · click: card and prerequisites · drag: move · Ctrl + wheel or pinch: zoom · names appear as you zoom in', 'Survol : voisins · clic : fiche et prérequis · glisser : déplacer · Ctrl + molette ou pincer : zoom · les noms apparaissent en zoomant')}</p>
      </figure>
      <aside class="km-panel" id="km-panel" aria-live="polite"></aside>
    </div>`
}

function layerBody(cfg: LensConfig, d: LensData, id: string, lang: Lang, c: C) {
  const l = d.layers.find((x) => x.id === id)!
  const x = expander(lang, cfg.view)
  const labels = new Map(d.nodes.map((n) => [n.id, n.label])), specs = new Map(d.specs.map((s) => [s.id, s.label]))
  // a name opens the whole card on the graph: its path of prerequisites, its tools, where to practise
  const node = (n: LensNode) => html`<div id="n-${n.id}" data-n="${esc(n.label)}" data-k="${esc(decode(n.label, lang, cfg.view).flat().join(' '))}">
    <dt><a href="#graph" data-map="node:${n.id}">${esc(n.label)}</a>${n.level ? ` <small>${c.level[n.level]}</small>` : ''}</dt>
    <dd>${decoded(n.label, lang, cfg.view)}${x(n.desc)}${refs(c.t('Know first', 'À connaître avant'), (n.deps ?? []).filter((y) => labels.has(y)).map((y) => link(`#n-${y}`, labels.get(y)!)), lang)}</dd></div>`
  const colon = lang === 'fr' ? ' : ' : ': '
  return html`${heading(`layer-${id}`, layerName(id, lang), x(l.verdict))}
    <p class="dm-when">${pick(cfg.discipline, lang)}${colon}${c.weight[l.level]} ${meter(l.level)}</p>
    ${cfg.sides.map((s) => part(`${s.key}-${id}`, pick(s.label, lang), `<p>${x(String(l[s.key] ?? ''))}</p>`)).join('')}
    ${cfg.kinds.map((k) => { const nodes = d.nodes.filter((n) => n.layer === id && n.type === k.key); return part(`kind-${k.key}-${id}`, `<i class="dm-kind" style="--tc:${k.color}" aria-hidden="true"></i>${kindName(k, lang, true)}`, nodes.length ? `<dl class="dm-nodes">${nodes.map(node).join('')}</dl>` : '') }).join('')}
    ${part(`more-${id}`, c.t('Around this layer', 'Autour de cette couche'), `${refs(pick(cfg.branches ?? ['Specialties', 'Spécialités'], lang), l.disciplines.map((s) => link(`#spec-${s}`, specs.get(s) ?? s)), lang)}
      <p class="dm-refs"><a href="#graph" data-map="layer:${id}">${c.onGraph}</a>, <a href="${lang === 'fr' ? '/fr' : ''}/library/#${id}">${c.t('what this layer is', 'ce qu’est cette couche')}</a></p>`)}`
}

function specBody(cfg: LensConfig, d: LensData, id: string, lang: Lang, c: C) {
  const { t } = c, s = d.specs.find((y) => y.id === id)!
  const x = expander(lang, cfg.view)
  const sect = (key: string, title: string, body: string) => part(`${key}-${id}`, title, body)
  const p = (text: string) => (text ? `<p>${x(text)}</p>` : '')
  const items = (xs: string[]) => (xs.length ? list(xs.map((y) => x(y))) : '')
  const rating = (label: string, v: number) => `<div><dt>${label}</dt><dd>${meter(v)} ${v}/3</dd></div>`
  const see: Record<string, string> = { '/library/embedded/': t('Embedded & low level', 'Embarqué & bas niveau'), '/library/infra/': t('Infra & DevOps', 'Infra & DevOps') }
  return html`${heading(`spec-${id}`, esc(s.label), x(s.pitch), decoded(s.label, lang, cfg.view))}
    ${s.see ? `<p class="dm-anatomy"><a href="${lang === 'fr' ? '/fr' : ''}${s.see}">${t('It has a page of its own: ', 'Elle a sa propre page : ')}${see[s.see] ?? s.see}</a></p>` : ''}
    ${sect('day', t('Day to day', 'Au quotidien'), p(s.day))}
    ${sect('suits', t('Who it suits', 'Pour qui'), p(s.mindset))}
    ${sect('market', t('Jobs and market', 'Postes et marché'), `${p(s.market)}${items(s.jobs)}<dl class="dm-facts">${rating(t('Open to juniors', 'Accessible en junior'), s.entry)}${rating(t('Job offers', 'Offres d’emploi'), s.demand)}${rating(t('Low-level depth', 'Profondeur bas niveau'), s.depth)}</dl>`)}
    ${sect('base', t('Grounding to have', 'Bases à avoir'), items(s.base))}
    ${sect('from42', t('From the 42 common core', 'Depuis le tronc commun de 42'), `${p(s.from42)}${refs(t('Related projects', 'Projets en rapport'), s.projects42.map(esc), lang)}`)}
    ${sect('start', t('First steps', 'Premières étapes'), `<ol>${s.start.map((y) => `<li>${x(y)}</li>`).join('')}</ol>`)}
    ${sect('train', t('Where to train', 'Où s’entraîner'), items(s.platforms))}
    ${sect('certs', t('Certifications', 'Certifications'), items(s.certs))}
    ${sect('around', t('Close to it', 'À côté'), `${refs(t('Bridges', 'Passerelles'), s.neighbors.map((y) => link(`#spec-${y}`, d.specs.find((z) => z.id === y)?.label ?? y)), lang)}
      ${refs(t('Layers it works on', 'Couches touchées'), s.layers.map((l) => link(`#layer-${l}`, layerName(l, lang))), lang)}
      <p class="dm-refs"><a href="#graph" data-map="spec:${id}">${c.onGraph}</a></p>`)}`
}

function quizBody(d: LensData, { t }: C) {
  const g = d.guide
  return html`${heading('orientation', t('Find your direction', 'Trouver sa voie'), esc(g.intro))}
    <div class="qz">
      <form id="qz-form">${g.questions.map((q, i) => html`<fieldset class="qz-q" id="qz-${i}">
        <legend>${esc(q.q)}</legend>
        <div class="opts">${q.answers.map((a, j) => `<label><input type="radio" name="q${i}" id="q${i}a${j}" value="${j}" />${esc(a.a)}</label>`).join('')}</div>
      </fieldset>`).join('')}</form>
      <aside class="qz-res" aria-live="polite">
        <h3 id="qz-title">${t('Your branches', 'Tes branches')}</h3>
        <p id="qz-note">${t('Answer the questions: the ranking updates with every answer. It needs JavaScript.', 'Réponds aux questions : le classement se met à jour à chaque réponse. Il a besoin de JavaScript.')}</p>
        <ul class="bars" id="qz-bars"></ul>
        <p><button type="button" class="sec-btn" id="qz-reset" hidden>${t('Clear my answers', 'Effacer mes réponses')}</button></p>
      </aside>
    </div>`
}

export function lensMain(cfg: LensConfig, d: LensData, lang: Lang, drawn?: true) {
  const c = common(lang), { t } = c, w = cfg.words(lang)
  const x = expander(lang, cfg.view)
  const labels = new Map(d.nodes.map((n) => [n.id, n.label]))
  const story = d.journey && chaptersOf(d.journey, lang, { items: ['notions', 'notions'], drawn, expand: () => expander(lang, cfg.view), card: (id) => link(`#n-${id}`, labels.get(id) ?? id) })
  const branches = pick(cfg.branches ?? ['Specialties', 'Spécialités'], lang)
  const order = lensOrder(d)

  const first = overview(overviewName(lang), w.title, x(w.lede), html`
    <p>${t(`To see how everything holds together, open <a href="#graph">the graph</a>. To find where to start, answer <a href="#orientation">${d.guide.questions.length} questions</a>.`, `Pour voir comment tout se tient, ouvrir <a href="#graph">le graphe</a>. Pour savoir par où commencer, répondre à <a href="#orientation">${d.guide.questions.length} questions</a>.`)}</p>
    ${story ? `<h2 id="journey">${w.journeyTitle}</h2><p>${x(d.journey!.scenario)}</p>${story.contents}` : ''}
    <h2 id="layers">${w.layersTitle}</h2>
    <p>${w.layersIntro}</p>
    <div class="dm-index weights">${index(order.map((id) => { const v = d.layers.find((l) => l.id === id)!.level; return [link(`#layer-${id}`, layerName(id, lang)), `${meter(v)} ${c.weight[v]}`] }))}</div>
    <h2 id="specialties">${branches}</h2>
    <p>${w.specsIntro}</p>
    <div class="dm-index">${index(d.specs.map((s) => [link(`#spec-${s.id}`, s.label), x(s.pitch)]))}</div>`)

  const alone = (id: string, name: string, body: string): Entry => ({ id, name, body, wide: true })
  const sections: Section[] = [
    { entries: [first, alone('graph', w.graphTitle, graphBody(cfg, lang, c))] },
    ...(story ? [{ name: w.journeyTitle, open: true as const, entries: story.entries }] : []),
    { name: t('Layers', 'Couches'), open: true, entries: order.map((id) => ({ id: `layer-${id}`, name: layerName(id, lang), k: id, body: layerBody(cfg, d, id, lang, c) })) },
    { name: branches, entries: d.specs.map((s) => ({ id: `spec-${s.id}`, name: s.label, k: s.id, body: specBody(cfg, d, s.id, lang, c) })) },
    { entries: [alone('orientation', t('Find your direction', 'Trouver sa voie'), quizBody(d, c))] },
  ]
  return frame({ key: keys[cfg.view], sections, find: t('Filter, or find a notion', 'Filtrer, ou chercher') }, lang)
}

export const lensHtml = (cfg: LensConfig, d: LensData, lang: Lang) => stackHtml(cfg.view, lang, lensMain(cfg, d, lang))
