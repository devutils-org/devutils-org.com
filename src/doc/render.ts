// A documentation page as HTML: the running story and one card per notion.
// It all reads without JavaScript; the script shows one card at a time
// (src/doc/explorer.ts). data-v is the view of the card a block belongs to.

import type { Lang } from '../i18n.ts'
import { esc } from '../html.ts'
import { layerOf } from '../stack/layers.ts'
import { colorOf } from '../stack/render.ts'
import names from './names.json' with { type: 'json' }
import { expander as expanderOf } from '../glossary/expand.ts'
import type { Card, Code, DocConfig, DocData, Journey } from './types.ts'

const html = String.raw
const pick = (t: readonly [string, string], lang: Lang) => t[lang === 'fr' ? 1 : 0]
const root = (lang: Lang) => (lang === 'fr' ? '/fr' : '')

// where each doc page lives, and the prefix of its card anchors
export const DOC_PAGES = { 'mathematics': 'math', 'theoretical-cs': 'tcs', 'algorithms': 'algo', 'research-methodology': 'res', 'formal-methods': 'fm', hardware: 'hw', architecture: 'card', testing: 'card', performance: 'perf', 'system-architecture': 'card', 'product-owner': 'po', 'hardware/cpu': 'cpu', 'hardware/ram': 'ram', 'hardware/ssd': 'ssd', 'hardware/nic': 'nic', 'hardware/gpu': 'gpu', 'hardware/motherboard': 'motherboard', 'hardware/display': 'display', 'hardware/psu': 'psu', 'hardware/wifi': 'wifi', 'hardware/keyboard': 'keyboard', 'hardware/npu': 'npu', 'hardware/audio': 'audio', 'hardware/mouse': 'mouse', 'hardware/hdd': 'hdd', 'hardware/cooling': 'cooling', 'hardware/tpm': 'tpm', 'hardware/camera': 'camera', 'hardware/usb': 'usb', 'hardware/battery': 'battery', 'hardware/touch': 'touch', 'hardware/gps': 'gps' } as const
export type DocPage = keyof typeof DOC_PAGES
export const docHref = (page: DocPage, id: string, lang: Lang) => `${root(lang)}/library/${page}/#${DOC_PAGES[page]}-${id}`
export const docName = (page: DocPage, id: string, lang: Lang) => ((names as Record<string, Record<Lang, unknown>>)[page][lang] as Record<string, string>)[id] ?? id

// what a statement is worth, where an example comes from, how hard an exercise is
const KINDS = { definition: { en: 'Definition', fr: 'Définition' }, theorem: { en: 'Theorem', fr: 'Théorème' }, assumption: { en: 'Assumption', fr: 'Hypothèse' }, empirical: { en: 'Observed', fr: 'Observé' }, approximation: { en: 'Approximation', fr: 'Approximation' }, thesis: { en: 'Thesis, not a theorem', fr: 'Thèse, pas un théorème' }, open: { en: 'Open question', fr: 'Question ouverte' }, rule: { en: 'Rule', fr: 'Règle' } }
const STATUS = { computed: { en: 'worked out by hand', fr: 'calculé à la main' }, run: { en: 'output of a program that was run', fr: 'sortie d’un programme exécuté' }, simulated: { en: 'simulated numbers', fr: 'chiffres simulés' }, illustrative: { en: 'invented numbers', fr: 'chiffres inventés' } }
const LEVELS = [{ en: 'Apply', fr: 'Appliquer' }, { en: 'Combine', fr: 'Combiner' }, { en: 'Prove or build', fr: 'Prouver ou construire' }]

export const chip = (href: string, name: string, color: string, extra = '') =>
  `<a class="hw-chip" href="${href}" style="--fc:${color}"><i aria-hidden="true"></i>${esc(name)}${extra ? ` <small>${esc(extra)}</small>` : ''}</a>`
export const layerTags = (ids: string[], lang: Lang) => ids.map((l) => `<a class="layer-tag" href="${root(lang)}/library/#${l}" style="--lc:${colorOf(l)}"><i aria-hidden="true"></i>${pick(layerOf(l).name, lang)}</a>`).join('')
// text with `inline code` in backticks, as the agents wrote it
export const codeBlock = (c: Code, x: (s: string) => string) => html`<figure class="hw-code"><figcaption><span>${x(c.caption)}</span>${c.file ? ` <a href="/${c.file}" download>${c.file.split('/').pop()}</a>` : ''}</figcaption><pre><code class="language-ts">${esc(c.text)}</code></pre></figure>`

// the running story: phases, numbered steps, the cards at work in each, what to remember
// a drawing also shown in a card gets ids of its own here: a hidden arrowhead would vanish from both
// page: the glossary page key, for acronyms (src/glossary/expand.ts)
export function journeySection(j: Journey, title: string, chipsLabel: string, takeaways: string, toChip: (id: string) => string, lang: Lang, page: string, rich: DocConfig['rich'] = (x) => x, figures: Record<string, string> = {}) {
  const expander = (l: Lang, p: string) => rich(expanderOf(l, p), l)
  const expand = (s: string, l: Lang, p: string) => expander(l, p)(s)
  return html`<section class="sec-chapter" id="journey" aria-labelledby="journey-title">
    <div class="sec-head"><h2 id="journey-title">${title}</h2><p>${expand(j.scenario, lang, page)}</p></div>
    <nav class="hw-phases" aria-label="${title}">${j.phases.map((p, i) => `<a href="#phase-${p.id}"><b>${i + 1}</b><span>${esc(p.name)}</span></a>`).join('')}</nav>
    ${j.phases.map((p, i) => {
      const steps = j.steps.filter((s) => s.phase === p.id)
      if (!steps.length) return ''
      return html`<div class="hw-phase" id="phase-${p.id}">
        <h3><span>${i + 1}</span>${esc(p.name)}</h3>
        <ol class="hw-steps">${steps.map((s) => { const x = expander(lang, page); return html`<li class="hw-step" id="step-${s.id}">
          <span class="hw-num" aria-hidden="true">${j.steps.indexOf(s) + 1}</span>
          <div>
            <h4>${esc(s.title)} ${s.tag ? `<small class="hw-time">${esc(s.tag)}</small>` : ''}</h4>
            <p>${x(s.body)}</p>
            ${s.figure ? figures[s.figure].replace(/\bfxa(\d+)/g, `fxa$1-${s.id}`) : ''}
            ${s.code ? codeBlock(s.code, x) : ''}
            ${s.cards.length ? `<p class="hw-chips"><span class="sr">${chipsLabel} :</span>${s.cards.map(toChip).join('')}</p>` : ''}
          </div>
        </li>` }).join('')}</ol>
      </div>`
    }).join('')}
    <div class="hw-takeaways"><h3>${takeaways}</h3><ul>${j.takeaways.map((x) => `<li>${expand(x, lang, page)}</li>`).join('')}</ul></div>
  </section>`
}

export function docMain(cfg: DocConfig, d: DocData, lang: Lang) {
  const w = cfg.words(lang)
  const t = (en: string, fr: string) => (lang === 'fr' ? fr : en)
  const byId = new Map(d.cards.map((c) => [c.id, c]))
  const color = (id: string) => cfg.families.find((f) => f.id === byId.get(id)?.family)?.color ?? '#c9d1e8'
  const cardChip = (id: string, extra = '') => chip(`#${cfg.prefix}-${id}`, byId.get(id)?.name ?? id, color(id), extra)
  const xrefChip = (ref: string) => {
    const [page, id] = ref.split(':') as [DocPage, string]
    return chip(docHref(page, id, lang), docName(page, id, lang), '#c9d1e8')
  }
  const list = (xs: string[], x: (s: string) => string) => `<ul>${xs.map((s) => `<li>${x(s)}</li>`).join('')}</ul>`

  const rich = cfg.rich ?? ((x) => x)
  const figures = cfg.figures?.(lang) ?? {}
  // a card to read first: of this page, or of another
  const firstChip = (ref: string) => (ref.includes(':') ? xrefChip(ref) : cardChip(ref))
  const card = (c: Card) => { const x = rich(expanderOf(lang, cfg.page), lang); return html`<details class="hw-card" id="${cfg.prefix}-${c.id}">
    <summary><b>${esc(c.name)}${cfg.labels?.[c.id] ? ` <small>${esc(cfg.labels[c.id])}</small>` : ''}</b><span>${x(c.line)}</span></summary>
    <div class="hw-body">
      <div class="hw-what">${c.prereqs?.length ? `<p class="fx-first" data-v="how"><span>${t('Read first', 'À lire avant')}</span>${c.prereqs.map(firstChip).join('')}</p>` : ''}${c.anatomy ? `<p data-v="how"><a class="sec-btn small hw-anatomy-link" href="${root(lang)}/library/${c.anatomy}/">${t('See its anatomy, drawn level by level', 'Voir son anatomie, dessinée niveau par niveau')} <span aria-hidden="true">→</span></a></p>` : ''}${c.what.map((p) => `<p data-v="how">${x(p)}</p>`).join('')}
        ${c.figure ? `<div data-v="how">${figures[c.figure]}</div>` : ''}
        ${c.table ? `<figure class="fx-table" data-v="how"><div tabindex="0"><table><thead><tr>${c.table.head.map((h) => `<th scope="col">${x(h)}</th>`).join('')}</tr></thead><tbody>${c.table.rows.map((r) => `<tr>${r.map((v) => `<td>${x(v)}</td>`).join('')}</tr>`).join('')}</tbody></table></div><figcaption>${x(c.table.caption)}</figcaption></figure>` : ''}
        <p class="hw-req" data-v="how"><b>${w.focus}</b> ${x(c.focus)}</p>
        ${c.statements?.map((s) => `<div class="fx-st fx-${s.kind}" data-v="formal"><p class="fx-kind"><b>${KINDS[s.kind][lang]}</b>${s.name ? ` ${x(s.name)}` : ''}</p><p>${x(s.text)}</p></div>`).join('') ?? ''}
        ${c.proof ? `<div class="fx-proof" data-v="formal"><h4>${x(c.proof.title)}</h4><ol>${c.proof.steps.map((s) => `<li>${x(s)}</li>`).join('')}</ol></div>` : ''}
        ${c.worked ? `<div class="fx-worked" data-v="code"><h4>${x(c.worked.title)} <small>${STATUS[c.worked.status][lang]}</small></h4><ol>${c.worked.steps.map((s) => `<li>${x(s)}</li>`).join('')}</ol></div>` : ''}
        ${c.code ? `<div data-v="code">${codeBlock(c.code, x)}</div>` : ''}
        ${c.avoid ? `<p class="hw-avoid" data-v="facts"><b>${w.avoid}</b> ${x(c.avoid)}</p>` : ''}
        ${c.myth ? `<p class="hw-myth" data-v="facts"><b>${w.myth}</b> ${x(c.myth)}</p>` : ''}
        ${c.exercises?.length ? `<ol class="fx-ex" data-v="practice">${c.exercises.map((e) => `<li><p><small>${LEVELS[e.level - 1][lang]}</small> ${x(e.q)}</p><details><summary>${t('Answer', 'Correction')}</summary>${e.a.map((p) => `<p>${x(p)}</p>`).join('')}</details></li>`).join('')}</ol>` : ''}
      </div>
      <div class="hw-side">
        ${c.numbers.length ? `<div data-v="facts"><h4>${w.numbers}</h4><dl class="hw-nums">${c.numbers.map((n) => `<div><dt>${esc(n.k)}</dt><dd>${x(n.v)}</dd></div>`).join('')}</dl></div>` : ''}
        ${c.inside.length ? `<div data-v="links"><h4>${w.inside}</h4>${list(c.inside, x)}</div>` : ''}
        ${c.links.length ? `<div data-v="links"><h4>${w.links}</h4><p class="hw-chips">${c.links.filter((id) => byId.has(id)).map((id) => cardChip(id)).join('')}</p></div>` : ''}
        ${c.xref?.length ? `<div data-v="links"><h4>${w.xref}</h4><p class="hw-chips">${c.xref.map(xrefChip).join('')}</p></div>` : ''}
        ${c.layers.length ? `<div data-v="links"><h4>${w.layers}</h4><p class="sec-tags">${layerTags(c.layers, lang)}</p></div>` : ''}
        ${c.examples.length ? `<div data-v="links"><h4>${w.examples}</h4>${list(c.examples, x)}</div>` : ''}
        ${c.sources?.length ? `<div class="fx-sources" data-v="links"><h4>Sources</h4><ul>${c.sources.map((s) => `<li><a href="${esc(s.u)}">${esc(s.t)}</a></li>`).join('')}</ul></div>` : ''}
        ${c.further.length ? `<div data-v="links"><h4>${w.further}</h4>${list(c.further, x)}</div>` : ''}
      </div>
    </div>
  </details>` }

  const catalog = html`<section class="sec-chapter" id="catalog" aria-labelledby="catalog-title">
    <div class="sec-head"><h2 id="catalog-title">${w.catalogTitle}</h2><p>${w.catalogIntro}</p></div>
    <nav class="hw-fams" aria-label="${w.catalogTitle}">${cfg.families.map((f) => `<a href="#fam-${f.id}" style="--fc:${f.color}"><i aria-hidden="true"></i><span>${pick(f.name, lang)}</span></a>`).join('')}</nav>
    ${cfg.families.map((f) => {
      const cards = d.cards.filter((c) => c.family === f.id)
      return cards.length ? html`<div class="hw-family" id="fam-${f.id}" style="--fc:${f.color}">
        <h3>${pick(f.name, lang)}</h3><p class="hw-famline">${pick(f.line, lang)}</p>
        ${cards.map(card).join('')}
      </div>` : ''
    }).join('')}
  </section>`

  return html`${journeySection(d.journey, w.journeyTitle, w.chips, w.takeaways, (id) => cardChip(id), lang, cfg.page, cfg.rich, figures)}${catalog}`
}
