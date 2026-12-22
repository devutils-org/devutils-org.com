// A lens view as HTML: the graph's frame (drawn by src/lens/client.ts), the
// stack seen through the lens, the specialties, the orientation questions,
// and how the page was made. Everything reads without JavaScript: the graph
// is the one part that needs it.

import { chip, journeySection, promptLink } from '../doc/render.ts'
import { expand, expander } from '../glossary/expand.ts'
import type { Lang } from '../i18n.ts'
import { esc } from '../html.ts'
import { layerOf, rails, stack } from '../stack/layers.ts'
import { colorOf, stackHtml } from '../stack/render.ts'
import type { Kind, LensConfig, LensData, LensNode } from './types.ts'

const html = String.raw
const fr = (lang: Lang) => lang === 'fr'
const pick = (t: readonly [string, string], lang: Lang) => t[fr(lang) ? 1 : 0]
const kindName = (k: Kind, lang: Lang, plural: boolean) => (fr(lang) ? k.fr : k.en)[plural ? 0 : 1]

const layerName = (id: string, lang: Lang) => pick(layerOf(id).name, lang)
const layerNum = (id: string) => {
  const i = stack.findIndex((l) => l.id === id)
  return i < 0 ? '' : String(i + 1).padStart(2, '0')
}
// the stack from the top, like the map's diagram, then the rails the lens uses
export const lensOrder = (d: LensData) => [...stack].reverse().map((l) => l.id).concat(rails.map((l) => l.id)).filter((id) => d.layers.some((l) => l.id === id))

const meter = (v: number, max = 3) => `<span class="sec-meter" aria-hidden="true">${Array.from({ length: max }, (_, i) => `<i${i < v ? ' class="on"' : ''}></i>`).join('')}</span>`

function common(lang: Lang) {
  const t = (en: string, french: string) => (fr(lang) ? french : en)
  return {
    t,
    level: ['', t('beginner', 'débutant'), t('intermediate', 'intermédiaire'), t('advanced', 'avancé')],
    weight: [t('almost absent', 'quasi absente'), t('marginal', 'marginale'), t('important', 'importante'), t('central', 'centrale')],
    needs: t('Needs', 'Prérequis'),
  }
}
type C = ReturnType<typeof common>

function graphSection(cfg: LensConfig, lang: Lang, c: C) {
  const w = cfg.words(lang), t = c.t
  return html`<section class="sec-chapter" id="graph" aria-labelledby="graph-title">
    <div class="sec-head">
      <h2 id="graph-title">${w.graphTitle}</h2>
      <p>${w.graphIntro}</p>
    </div>
    <div class="km">
      <figure class="km-graph">
        <figcaption class="sr">${w.graphCaption}</figcaption>
        <div class="km-bar" id="km-bar"></div>
        <div id="km-svg"><p class="km-wait">${t('The graph needs JavaScript. Every node is also listed by layer below.', 'Le graphe a besoin de JavaScript. Chaque nœud est aussi listé par couche plus bas.')} <a href="#layers">${t('Read the list', 'Lire la liste')}</a></p></div>
        <p class="km-help">${t('Hover: neighbours · click: card and prerequisites · drag: move · Ctrl + wheel or pinch: zoom · names appear as you zoom in', 'Survol : voisins · clic : fiche et prérequis · glisser : déplacer · Ctrl + molette ou pincer : zoom · les noms apparaissent en zoomant')}</p>
      </figure>
      <aside class="km-panel" id="km-panel" aria-live="polite"></aside>
    </div>
  </section>`
}

function nodeItem(cfg: LensConfig, n: LensNode, byId: Map<string, LensNode>, lang: Lang, c: C) {
  const kind = cfg.kinds.find((k) => k.key === n.type)!
  const deps = (n.deps ?? []).map((d) => byId.get(d)).filter((d): d is LensNode => !!d)
  return html`<li class="sec-node" id="n-${n.id}" style="--tc:${kind.color}">
    <h4><i aria-hidden="true"></i>${esc(n.label)} <small>${kindName(kind, lang, false)}${n.level ? ` · ${c.level[n.level]}` : ''}</small></h4>
    <p>${expand(n.desc, lang, cfg.view)}</p>
    ${deps.length ? `<p class="sec-deps"><b>${c.needs}</b> ${deps.map((d) => `<a href="#n-${d.id}">${esc(d.label)}</a>`).join(', ')}</p>` : ''}
  </li>`
}

function layersSection(cfg: LensConfig, d: LensData, lang: Lang, c: C) {
  const w = cfg.words(lang)
  const byId = new Map(d.nodes.map((n) => [n.id, n]))
  const spec = new Map(d.specs.map((s) => [s.id, s.label]))
  const rows = lensOrder(d).map((id) => {
    const l = d.layers.find((x) => x.id === id)!
    const nodes = d.nodes.filter((n) => n.layer === id)
    const x = expander(lang, cfg.view)
    const mix = cfg.kinds.map((k) => [k, nodes.filter((n) => n.type === k.key).length] as const).filter(([, n]) => n)
    return html`<li class="sec-layer" id="layer-${id}" style="--lc:${colorOf(id)}">
      <div class="sec-row">
        <span class="num">${layerNum(id) || '·'}</span>
        <h3>${layerName(id, lang)}</h3>
        <span class="sec-weight" title="${pick(cfg.discipline, lang)}">${meter(l.level)}<span>${c.weight[l.level]}</span></span>
      </div>
      <p class="sec-verdict">${x(l.verdict)}</p>
      <span class="sec-mix" aria-hidden="true">${mix.map(([k, n]) => `<i style="flex-grow:${n};background:${k.color}"></i>`).join('')}</span>
      <dl class="sec-sides">${cfg.sides.map((s) => `<div><dt>${pick(s.label, lang)}</dt><dd>${x(String(l[s.key] ?? ''))}</dd></div>`).join('')}</dl>
      ${l.disciplines.length ? `<p class="sec-tags">${l.disciplines.map((s) => `<a class="layer-tag" href="#spec-${s}">${esc(spec.get(s) ?? s)}</a>`).join('')}</p>` : ''}
      ${nodes.length ? html`<details class="sec-list">
        <summary>${mix.map(([k, n]) => `${n} ${kindName(k, lang, true).toLowerCase()}`).join(' · ')}</summary>
        <ul>${nodes.map((n) => nodeItem(cfg, n, byId, lang, c)).join('')}</ul>
      </details>` : ''}
    </li>`
  }).join('')
  return html`<section class="sec-chapter" id="layers" aria-labelledby="layers-title">
    <div class="sec-head">
      <h2 id="layers-title">${w.layersTitle}</h2>
      <p>${w.layersIntro}</p>
    </div>
    <ul class="sec-legend">${cfg.kinds.map((k) => `<li><i style="background:${k.color}"></i>${kindName(k, lang, true)}</li>`).join('')}</ul>
    <ol class="sec-layers">${rows}</ol>
  </section>`
}

function specsSection(cfg: LensConfig, d: LensData, lang: Lang, c: C) {
  const t = c.t
  const count = (id: string) => d.nodes.filter((n) => n.disc?.includes(id)).length
  const list = (items: string[], x: (s: string) => string, ordered = false) => `<${ordered ? 'ol' : 'ul'}>${items.map((i) => `<li>${x(i)}</li>`).join('')}</${ordered ? 'ol' : 'ul'}>`
  const cards = d.specs.map((s) => { const x = expander(lang, cfg.view); return html`<article class="sp-card" id="spec-${s.id}" aria-labelledby="spec-${s.id}-t">
    <h3 id="spec-${s.id}-t">${esc(s.label)}</h3>
    <p class="pitch">${x(s.pitch)}</p>
    <dl class="sp-meters">
      <div><dt>${t('Open to juniors', 'Accessible en junior')}</dt><dd>${meter(s.entry)} ${s.entry}/3</dd></div>
      <div><dt>${t('Job offers', 'Offres d’emploi')}</dt><dd>${meter(s.demand)} ${s.demand}/3</dd></div>
      <div><dt>${t('Low-level depth', 'Profondeur bas niveau')}</dt><dd>${meter(s.depth)} ${s.depth}/3</dd></div>
    </dl>
    <div class="sp-grid">
      <div class="wide"><h4>${t('Day to day', 'Au quotidien')}</h4><p>${x(s.day)}</p></div>
      <div><h4>${t('Who it suits', 'Pour qui')}</h4><p>${x(s.mindset)}</p></div>
      <div><h4>${t('Grounding to have', 'Bases à avoir')}</h4>${list(s.base, x)}</div>
      <div class="wide"><h4>${t('From the 42 common core', 'Depuis le tronc commun de 42')}</h4><p>${x(s.from42)}</p></div>
      ${s.projects42.length ? `<div><h4>${t('Related 42 projects', 'Projets 42 en rapport')}</h4><p class="sec-tags">${s.projects42.map((p) => `<span class="layer-tag">${esc(p)}</span>`).join('')}</p></div>` : ''}
      <div><h4>${t('Layers it works on', 'Couches touchées')}</h4><p class="sec-tags">${s.layers.map((l) => `<a class="layer-tag" href="#layer-${l}" style="--lc:${colorOf(l)}"><i aria-hidden="true"></i>${layerName(l, lang)}</a>`).join('')}</p></div>
      <div class="wide"><h4>${t('First steps', 'Premières étapes')}</h4>${list(s.start, x, true)}</div>
      <div><h4>${t('Where to train', 'Où s’entraîner')}</h4>${list(s.platforms, x)}</div>
      <div><h4>${t('Certifications', 'Certifications')}</h4>${list(s.certs, x)}</div>
      <div><h4>${t('Jobs', 'Postes')}</h4>${list(s.jobs, x)}</div>
      <div><h4>${t('Market', 'Marché')}</h4><p>${x(s.market)}</p></div>
      ${s.neighbors.length ? `<div class="wide"><h4>${t('Bridges', 'Passerelles')}</h4><p class="sec-tags">${s.neighbors.map((x) => `<a class="layer-tag" href="#spec-${x}">${esc(d.specs.find((y) => y.id === x)?.label ?? x)}</a>`).join('')}</p></div>` : ''}
    </div>
    ${s.see ? html`<p><a class="sec-btn" href="${fr(lang) ? '/fr' : ''}${s.see}">${t('Its own map: ', 'Sa carte à part : ')}${({ '/library/embedded/': t('Embedded & low level', 'Embarqué & bas niveau'), '/library/infra/': t('Infra & DevOps', 'Infra & DevOps') } as Record<string, string>)[s.see] ?? s.see}</a></p>` : ''}
    <p><button type="button" class="sec-btn" data-spec-map="${s.id}" hidden>${t(`See its ${count(s.id)} nodes on the graph`, `Voir ses ${count(s.id)} nœuds sur le graphe`)}</button></p>
  </article>` }).join('')
  return html`<section class="sec-chapter" id="specialties" aria-labelledby="specialties-title">
    <div class="sec-head">
      <h2 id="specialties-title">${pick(cfg.branches ?? ['Specialties', 'Spécialités'], lang)}</h2>
      <p>${cfg.words(lang).specsIntro}</p>
    </div>
    <div class="sp">
      <nav class="sp-list" aria-label="${pick(cfg.branches ?? ['Specialties', 'Spécialités'], lang)}"><ul>${d.specs.map((s) => `<li><a href="#spec-${s.id}" data-spec="${s.id}"><span>${esc(s.label)}</span><small>${count(s.id)}</small></a></li>`).join('')}</ul></nav>
      <div class="sp-cards">${cards}</div>
    </div>
  </section>`
}

function quizSection(d: LensData, c: C) {
  const t = c.t, g = d.guide
  return html`<section class="sec-chapter" id="orientation" aria-labelledby="orientation-title">
    <div class="sec-head">
      <h2 id="orientation-title">${t('Orientation', 'Orientation')}</h2>
      <p>${esc(g.intro)}</p>
    </div>
    <div class="qz">
      <form id="qz-form">${g.questions.map((q, i) => html`<fieldset>
        <legend>${i + 1}. ${esc(q.q)}</legend>
        <div class="opts">${q.answers.map((a, j) => `<label><input type="radio" name="q${i}" id="q${i}a${j}" value="${j}" />${esc(a.a)}</label>`).join('')}</div>
      </fieldset>`).join('')}</form>
      <aside class="qz-res" aria-live="polite">
        <h3>${t('Your branches', 'Tes branches')}</h3>
        <p id="qz-note">${t('Answer the questions: the ranking updates with every answer. It needs JavaScript.', 'Réponds aux questions : le classement se met à jour à chaque réponse. Il a besoin de JavaScript.')}</p>
        <ul class="bars" id="qz-bars"></ul>
        <p><button type="button" class="sec-btn" id="qz-reset" hidden>${t('Clear my answers', 'Effacer mes réponses')}</button></p>
      </aside>
    </div>
  </section>`
}

function madeSection(cfg: LensConfig, lang: Lang, c: C) {
  const w = cfg.words(lang), t = c.t
  return html`<section class="sec-chapter sec-made" id="how-made" aria-labelledby="how-made-title">
    <div class="sec-head">
      <h2 id="how-made-title">${t('How this page was made', 'Comment cette page a été faite')}</h2>
      <p>${w.madeIntro}</p>
    </div>
    <div class="made-grid${w.prompts.length ? '' : ' solo'}">
      <div>
        <h3>${t('Why', 'Pourquoi')}</h3>
        <p>${w.why}</p>
        <h3>${t('How', 'Comment')}</h3>
        <ol>${w.how.map((s) => `<li>${s}</li>`).join('')}</ol>
        <h3>${t('Limits', 'Limites')}</h3>
        <p>${w.limits}</p>
      </div>
      ${w.prompts.length ? html`<div>${w.prompts.map((p) => html`
        <h3>${p.title}</h3>
        <pre class="prompt" lang="${p.lang}">${esc(p.text)}</pre>
        ${p.translation ? html`<details class="prompt-tr"><summary>English translation</summary><pre class="prompt">${esc(p.translation)}</pre></details>` : ''}`).join('')}
      </div>` : ''}
    </div>
  </section>`
}

export function lensMain(cfg: LensConfig, d: LensData, lang: Lang) {
  const c = common(lang), w = cfg.words(lang)
  const concept = cfg.kinds[cfg.kinds.length - 1].key
  const nonC = d.nodes.filter((n) => n.type !== concept).length
  const figs = [
    [d.layers.length, w.figs.layers], [d.layers.filter((l) => l.level >= 2).length, w.figs.core],
    [nonC, w.figs.nodes], [d.nodes.length - nonC, w.figs.prereqs], [d.specs.length, w.figs.specs],
  ] as const
  return html`<p class="ai-note"><b>${c.t('Generated by AI', 'Généré par IA')}</b> ${w.aiNote} ${w.prompts.length ? `<a href="#how-made">${c.t('The prompt and the method', 'Le prompt et la méthode')}</a>` : `<a href="#how-made">${c.t('The method', 'La méthode')}</a> · ${promptLink(lang)}`}</p>
    <ul class="sec-figs">${figs.map(([n, l]) => `<li><b>${n}</b><span>${l}</span></li>`).join('')}</ul>
    ${d.journey ? journeySection(d.journey, w.journeyTitle ?? '', c.t('Nodes at work', 'Nœuds en jeu'), c.t('What to remember', 'Ce qu’il faut retenir'), (id) => { const n = d.nodes.find((x) => x.id === id); const k = cfg.kinds.find((x) => x.key === n?.type); return chip(`#n-${id}`, n?.label ?? id, k?.color ?? '#c9d1e8') }, lang, cfg.view) : ''}
    ${graphSection(cfg, lang, c)}
    ${layersSection(cfg, d, lang, c)}
    ${specsSection(cfg, d, lang, c)}
    ${quizSection(d, c)}
    ${madeSection(cfg, lang, c)}`
}

// the whole page: the library's frame around the lens
export function lensHtml(cfg: LensConfig, d: LensData, lang: Lang) {
  const w = cfg.words(lang)
  return stackHtml(cfg.view, lang, { title: w.title, lede: w.lede, main: lensMain(cfg, d, lang) })
}
