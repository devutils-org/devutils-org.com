// The hardware view as HTML: the journey of one request, the anatomy of a
// computer, and one card per component. It all reads without JavaScript; the
// script only opens a card when a link leads to it (src/hardware/client.ts).

import en from './data.en.json' with { type: 'json' }
import fr from './data.fr.json' with { type: 'json' }
import type { Lang } from '../i18n.ts'
import { esc } from '../html.ts'
import { layerOf } from '../stack/layers.ts'
import { colorOf, stackHtml } from '../stack/render.ts'
import { ANATOMY, FAMILIES, hardwareWords } from './config.ts'
import type { Card, HardwareData } from './types.ts'

const html = String.raw
export const hardwareData = (lang: Lang) => (lang === 'fr' ? fr : en) as unknown as HardwareData
const pick = (t: readonly [string, string], lang: Lang) => t[lang === 'fr' ? 1 : 0]

function cardLink(c: Card | undefined, id: string, extra = '') {
  const fam = FAMILIES.find((f) => f.id === c?.family)
  return `<a class="hw-chip" href="#hw-${id}" style="--fc:${fam?.color ?? '#c9d1e8'}"><i aria-hidden="true"></i>${esc(c?.name ?? id)}${extra ? ` <small>${esc(extra)}</small>` : ''}</a>`
}
const layerTags = (ids: string[], lang: Lang) => ids.map((l) => `<a class="layer-tag" href="${lang === 'fr' ? '/fr' : ''}/library/#${l}" style="--lc:${colorOf(l)}"><i aria-hidden="true"></i>${pick(layerOf(l).name, lang)}</a>`).join('')

export function hardwareMain(lang: Lang) {
  const d = hardwareData(lang), w = hardwareWords(lang), t = w.t
  const byId = new Map(d.cards.map((c) => [c.id, c]))
  const j = d.journey

  const journey = html`<section class="sec-chapter" id="journey" aria-labelledby="journey-title">
    <div class="sec-head"><h2 id="journey-title">${w.journeyTitle}</h2><p>${esc(j.scenario)}</p></div>
    <nav class="hw-phases" aria-label="${w.journeyTitle}">${j.phases.map((p, i) => `<a href="#phase-${p.id}"><b>${i + 1}</b>${esc(p.name)}</a>`).join('')}</nav>
    ${j.phases.map((p, i) => {
      const steps = j.steps.filter((s) => s.phase === p.id)
      if (!steps.length) return ''
      return html`<div class="hw-phase" id="phase-${p.id}">
        <h3><span>${i + 1}</span>${esc(p.name)}</h3>
        <ol class="hw-steps">${steps.map((s) => html`<li class="hw-step" id="step-${s.id}">
          <span class="hw-num" aria-hidden="true">${j.steps.indexOf(s) + 1}</span>
          <div>
            <h4>${esc(s.title)} <small class="hw-time">${esc(s.time)}</small></h4>
            <p>${esc(s.body)}</p>
            ${s.hw.length ? `<p class="hw-chips"><span class="sr">${w.hw} :</span>${s.hw.map((id) => cardLink(byId.get(id), id)).join('')}</p>` : ''}
          </div>
        </li>`).join('')}</ol>
      </div>`
    }).join('')}
    <div class="hw-takeaways"><h3>${w.takeaways}</h3><ul>${j.takeaways.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>
  </section>`

  const anatomy = html`<section class="sec-chapter" id="anatomy" aria-labelledby="anatomy-title">
    <div class="sec-head"><h2 id="anatomy-title">${w.anatomyTitle}</h2><p>${w.anatomyIntro}</p></div>
    <div class="hw-anatomy">${ANATOMY.map((z, i) => html`<div class="hw-zone hw-zone-${i}">
      <h3>${pick(z.zone, lang)}</h3>
      <p>${pick(z.note, lang)}</p>
      <p class="hw-chips">${z.parts.filter(([id]) => byId.has(id)).map(([id, bus]) => cardLink(byId.get(id), id, bus)).join('')}</p>
    </div>`).join('')}</div>
  </section>`

  const list = (xs: string[]) => `<ul>${xs.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`
  const card = (c: Card) => html`<details class="hw-card" id="hw-${c.id}">
    <summary><b>${esc(c.name)}</b><span>${esc(c.line)}</span></summary>
    <div class="hw-body">
      <div class="hw-what">${c.what.map((p) => `<p>${esc(p)}</p>`).join('')}
        <p class="hw-req"><b>${w.inRequest}</b> ${esc(c.inRequest)}</p>
        ${c.myth ? `<p class="hw-myth"><b>${w.myth}</b> ${esc(c.myth)}</p>` : ''}
      </div>
      <div class="hw-side">
        ${c.numbers.length ? `<h4>${w.numbers}</h4><dl class="hw-nums">${c.numbers.map((n) => `<div><dt>${esc(n.k)}</dt><dd>${esc(n.v)}</dd></div>`).join('')}</dl>` : ''}
        ${c.inside.length ? `<h4>${w.inside}</h4>${list(c.inside)}` : ''}
        ${c.links.length ? `<h4>${w.links}</h4><p class="hw-chips">${c.links.filter((id) => byId.has(id)).map((id) => cardLink(byId.get(id), id)).join('')}</p>` : ''}
        ${c.layers.length ? `<h4>${w.layers}</h4><p class="sec-tags">${layerTags(c.layers, lang)}</p>` : ''}
        ${c.examples.length ? `<h4>${w.examples}</h4>${list(c.examples)}` : ''}
        ${c.further.length ? `<h4>${w.further}</h4>${list(c.further)}` : ''}
      </div>
    </div>
  </details>`

  const catalog = html`<section class="sec-chapter" id="catalog" aria-labelledby="catalog-title">
    <div class="sec-head"><h2 id="catalog-title">${w.catalogTitle}</h2><p>${w.catalogIntro}</p></div>
    <nav class="hw-fams" aria-label="${w.catalogTitle}">${FAMILIES.map((f) => `<a href="#fam-${f.id}" style="--fc:${f.color}"><i aria-hidden="true"></i>${pick(f.name, lang)} <small>${d.cards.filter((c) => c.family === f.id).length}</small></a>`).join('')}
      <button type="button" class="sec-btn small" id="hw-toggle" hidden data-open="${w.openAll}" data-close="${w.closeAll}">${w.openAll}</button></nav>
    ${FAMILIES.map((f) => {
      const cards = d.cards.filter((c) => c.family === f.id)
      return cards.length ? html`<div class="hw-family" id="fam-${f.id}" style="--fc:${f.color}">
        <h3>${pick(f.name, lang)}</h3><p class="hw-famline">${pick(f.line, lang)}</p>
        ${cards.map(card).join('')}
      </div>` : ''
    }).join('')}
  </section>`

  const made = html`<section class="sec-chapter sec-made" id="how-made" aria-labelledby="how-made-title">
    <div class="sec-head"><h2 id="how-made-title">${t('How this page was made', 'Comment cette page a été faite')}</h2><p>${w.madeIntro}</p></div>
    <div class="made-grid">
      <div>
        <h3>${t('Why', 'Pourquoi')}</h3><p>${w.why}</p>
        <h3>${t('How', 'Comment')}</h3><ol>${w.how.map((s) => `<li>${s}</li>`).join('')}</ol>
        <h3>${t('Limits', 'Limites')}</h3><p>${w.limits}</p>
      </div>
      <div>
        <h3>${t('The prompt', 'Le prompt')}</h3>
        <p>${t('This page has no prompt of its own. It follows the prompt of the Security view, whose idea was applied to the other views of this library, here to the hardware behind an ordinary request.', 'Cette page n’a pas de prompt à elle. Elle part du prompt de la vue Sécurité, dont l’idée a été appliquée aux autres vues de cette bibliothèque, ici au matériel qui se cache derrière une requête banale.')}</p>
        <p><a class="sec-btn" href="${lang === 'fr' ? '/fr' : ''}/library/security/#how-made">${t('Read the prompt on the Security view', 'Lire le prompt sur la vue Sécurité')}</a></p>
      </div>
    </div>
  </section>`

  const figs = [[d.cards.length, w.figs.cards], [FAMILIES.filter((f) => d.cards.some((c) => c.family === f.id)).length, w.figs.families], [j.steps.length, w.figs.steps]] as const
  return html`<p class="ai-note"><b>${t('Generated by AI', 'Généré par IA')}</b> ${w.aiNote} <a href="#how-made">${t('The method', 'La méthode')}</a></p>
    <ul class="sec-figs">${figs.map(([n, l]) => `<li><b>${n}</b><span>${l}</span></li>`).join('')}</ul>
    ${journey}${anatomy}${catalog}${made}`
}

export function hardwareHtml(lang: Lang) {
  const w = hardwareWords(lang)
  return stackHtml('hardware', lang, { title: w.title, lede: w.lede, main: hardwareMain(lang) })
}
