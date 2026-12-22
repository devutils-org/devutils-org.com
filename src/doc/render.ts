// A documentation page as HTML: the running story, the map of zones and one
// card per notion. It all reads without JavaScript; the script only opens a
// card when a link leads to it (src/doc/client.ts).

import type { Lang } from '../i18n.ts'
import { esc } from '../html.ts'
import { layerOf } from '../stack/layers.ts'
import { colorOf } from '../stack/render.ts'
import names from './names.json' with { type: 'json' }
import { expand, expander } from '../glossary/expand.ts'
import type { Card, Code, DocConfig, DocData, Journey } from './types.ts'

const html = String.raw
const pick = (t: readonly [string, string], lang: Lang) => t[lang === 'fr' ? 1 : 0]
const root = (lang: Lang) => (lang === 'fr' ? '/fr' : '')

// the pages without a prompt of their own point to the Security view's, as an example
export const promptLink = (lang: Lang) => `<a href="${lang === 'fr' ? '/fr' : ''}/library/security/#how-made">${lang === 'fr' ? 'Un exemple de prompt, sur la vue Sécurité' : 'An example prompt, on the Security view'}</a>`

// where each doc page lives, and the prefix of its card anchors
export const DOC_PAGES = { hardware: 'hw', architecture: 'card', testing: 'card', 'system-architecture': 'card', 'hardware/cpu': 'cpu', 'hardware/ram': 'ram', 'hardware/ssd': 'ssd', 'hardware/nic': 'nic', 'hardware/gpu': 'gpu', 'hardware/motherboard': 'motherboard', 'hardware/display': 'display', 'hardware/psu': 'psu', 'hardware/wifi': 'wifi', 'hardware/keyboard': 'keyboard', 'hardware/npu': 'npu' } as const
export type DocPage = keyof typeof DOC_PAGES
export const docHref = (page: DocPage, id: string, lang: Lang) => `${root(lang)}/library/${page}/#${DOC_PAGES[page]}-${id}`
export const docName = (page: DocPage, id: string, lang: Lang) => (names[page][lang] as Record<string, string>)[id] ?? id

export const chip = (href: string, name: string, color: string, extra = '') =>
  `<a class="hw-chip" href="${href}" style="--fc:${color}"><i aria-hidden="true"></i>${esc(name)}${extra ? ` <small>${esc(extra)}</small>` : ''}</a>`
export const layerTags = (ids: string[], lang: Lang) => ids.map((l) => `<a class="layer-tag" href="${root(lang)}/library/#${l}" style="--lc:${colorOf(l)}"><i aria-hidden="true"></i>${pick(layerOf(l).name, lang)}</a>`).join('')
// text with `inline code` in backticks, as the agents wrote it
export const codeBlock = (c: Code, x: (s: string) => string) => html`<figure class="hw-code"><figcaption>${x(c.caption)}</figcaption><pre><code class="language-ts">${esc(c.text)}</code></pre></figure>`

// the running story: phases, numbered steps, the cards at work in each, what to remember
// page: the glossary page key, for acronyms (src/glossary/expand.ts)
export function journeySection(j: Journey, title: string, chipsLabel: string, takeaways: string, toChip: (id: string) => string, lang: Lang, page: string) {
  return html`<section class="sec-chapter" id="journey" aria-labelledby="journey-title">
    <div class="sec-head"><h2 id="journey-title">${title}</h2><p>${expand(j.scenario, lang, page)}</p></div>
    <nav class="hw-phases" aria-label="${title}">${j.phases.map((p, i) => `<a href="#phase-${p.id}"><b>${i + 1}</b>${esc(p.name)}</a>`).join('')}</nav>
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

  const map = cfg.zones.length ? html`<section class="sec-chapter" id="map" aria-labelledby="map-title">
    <div class="sec-head"><h2 id="map-title">${w.mapTitle}</h2><p>${w.mapIntro}</p></div>
    <div class="hw-anatomy">${cfg.zones.map((z) => html`<div class="hw-zone${z.wide ? ' wide' : ''}">
      <h3>${pick(z.zone, lang)}</h3>
      <p>${pick(z.note, lang)}</p>
      <p class="hw-chips">${z.parts.filter(([id]) => byId.has(id)).map(([id, label]) => cardChip(id, label)).join('')}</p>
    </div>`).join('')}</div>
  </section>` : ''

  const card = (c: Card) => { const x = expander(lang, cfg.page, [c.name, ...c.what, c.line].join(' ')); return html`<details class="hw-card" id="${cfg.prefix}-${c.id}">
    <summary><b>${esc(c.name)}</b><span>${x(c.line)}</span></summary>
    <div class="hw-body">
      <div class="hw-what">${c.anatomy ? `<p><a class="sec-btn small hw-anatomy-link" href="${root(lang)}/library/${c.anatomy}/">${t('See its anatomy, drawn level by level', 'Voir son anatomie, dessinée niveau par niveau')} <span aria-hidden="true">→</span></a></p>` : ''}${c.what.map((p) => `<p>${x(p)}</p>`).join('')}
        <p class="hw-req"><b>${w.focus}</b> ${x(c.focus)}</p>
        ${c.code ? codeBlock(c.code, x) : ''}
        ${c.avoid ? `<p class="hw-avoid"><b>${w.avoid}</b> ${x(c.avoid)}</p>` : ''}
        ${c.myth ? `<p class="hw-myth"><b>${w.myth}</b> ${x(c.myth)}</p>` : ''}
      </div>
      <div class="hw-side">
        ${c.numbers.length ? `<h4>${w.numbers}</h4><dl class="hw-nums">${c.numbers.map((n) => `<div><dt>${esc(n.k)}</dt><dd>${x(n.v)}</dd></div>`).join('')}</dl>` : ''}
        ${c.inside.length ? `<h4>${w.inside}</h4>${list(c.inside, x)}` : ''}
        ${c.links.length ? `<h4>${w.links}</h4><p class="hw-chips">${c.links.filter((id) => byId.has(id)).map((id) => cardChip(id)).join('')}</p>` : ''}
        ${c.xref?.length ? `<h4>${w.xref}</h4><p class="hw-chips">${c.xref.map(xrefChip).join('')}</p>` : ''}
        ${c.layers.length ? `<h4>${w.layers}</h4><p class="sec-tags">${layerTags(c.layers, lang)}</p>` : ''}
        ${c.examples.length ? `<h4>${w.examples}</h4>${list(c.examples, x)}` : ''}
        ${c.further.length ? `<h4>${w.further}</h4>${list(c.further, x)}` : ''}
      </div>
    </div>
  </details>` }

  const catalog = html`<section class="sec-chapter" id="catalog" aria-labelledby="catalog-title">
    <div class="sec-head"><h2 id="catalog-title">${w.catalogTitle}</h2><p>${w.catalogIntro}</p></div>
    <nav class="hw-fams" aria-label="${w.catalogTitle}">${cfg.families.map((f) => `<a href="#fam-${f.id}" style="--fc:${f.color}"><i aria-hidden="true"></i>${pick(f.name, lang)} <small>${d.cards.filter((c) => c.family === f.id).length}</small></a>`).join('')}
      <button type="button" class="sec-btn small" id="hw-toggle" hidden data-open="${w.openAll}" data-close="${w.closeAll}">${w.openAll}</button></nav>
    ${cfg.families.map((f) => {
      const cards = d.cards.filter((c) => c.family === f.id)
      return cards.length ? html`<div class="hw-family" id="fam-${f.id}" style="--fc:${f.color}">
        <h3>${pick(f.name, lang)}</h3><p class="hw-famline">${pick(f.line, lang)}</p>
        ${cards.map(card).join('')}
      </div>` : ''
    }).join('')}
  </section>`

  const made = html`<section class="sec-chapter sec-made" id="how-made" aria-labelledby="how-made-title">
    <div class="sec-head"><h2 id="how-made-title">${t('How this page was made', 'Comment cette page a été faite')}</h2><p>${w.madeIntro}</p></div>
    <div class="made-grid solo">
      <div>
        <h3>${t('Why', 'Pourquoi')}</h3><p>${w.why}</p>
        <h3>${t('How', 'Comment')}</h3><ol>${w.how.map((s) => `<li>${s}</li>`).join('')}</ol>
        <h3>${t('Limits', 'Limites')}</h3><p>${w.limits}</p>
      </div>
    </div>
  </section>`

  const figs = [[d.cards.length, w.figs.cards], [cfg.families.filter((f) => d.cards.some((c) => c.family === f.id)).length, w.figs.families], [d.journey.steps.length, w.figs.steps]] as const
  return html`<p class="ai-note"><b>${t('Generated by AI', 'Généré par IA')}</b> ${w.aiNote} <a href="#how-made">${t('The method', 'La méthode')}</a> · ${promptLink(lang)}</p>
    <ul class="sec-figs">${figs.map(([n, l]) => `<li><b>${n}</b><span>${l}</span></li>`).join('')}</ul>
    ${journeySection(d.journey, w.journeyTitle, w.chips, w.takeaways, (id) => cardChip(id), lang, cfg.page)}${map}${catalog}${made}`
}
