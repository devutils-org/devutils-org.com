// A documentation page: an overview, the running story in chapters, the page's
// own articles, then one article per card, in the Library's frame
// (src/doc/frame.ts). The old anchors stay, so links from other pages hold.
// Where the running story is drawn, a chapter is its drawing with one card per
// step beside it (src/figures/figures.ts), and the articles lead to the step
// that lights their part.

import type { Lang } from '../i18n.ts'
import { esc, icon } from '../html.ts'
import { decode, decoded, expander as expanderOf, gloss } from '../glossary/expand.ts'
import { codeBlock, docHref, docName, KINDS, LEVELS, STATUS, type DocPage } from './render.ts'
import { layerOf } from '../stack/layers.ts'
import { COMPONENTS, componentHref } from '../components/list.ts'
import { frame, heading, indexSection, link, list as rows, overview, overviewName, part, refs as refsOf, type Section } from './frame.ts'
import type { Card, Code, DocConfig, DocData, Journey, T } from './types.ts'

const html = String.raw

// what an article can be made of; problem and role are the two readings of Card.focus
export type Part = 'problem' | 'role' | 'how' | 'statements' | 'proof' | 'worked' | 'example' | 'ideas' | 'limits' | 'belief' | 'exercises' | 'practice' | 'landmarks' | 'related' | 'sources' | 'further'

// an article of the page's own, beside its cards
export interface Own { id: string; name: string; lead: string; body: string }

export interface Manual {
  // what the cards are, in the plural
  items: T
  // the parts of an article, in reading order, and their headings
  parts: [Part, T][]
  // the running story: its name in the contents, and its heading on the overview when not the config's
  story: T
  storyTitle?: T
  // when not the config's
  title?: T
  lede?: T
  // a word under the heading of the cards
  intro?: T
  // the page's own articles, before or after its cards
  before?: { name: T; items: (lang: Lang) => Own[] }
  after?: { name: T; items: (lang: Lang) => Own[] }
  // the chapters are drawings, with their steps as cards
  drawn?: true
  // what the small label of a card (DocConfig.labels) says
  label?: T
  // more entries at the end of the contents and of the overview
  extra?: (lang: Lang) => { nav: string; overview: string }
}

// headings that say the same thing on every page
export const RELATED: [Part, T][] = [['related', ['Linked to', 'Lié à']], ['further', ['Further reading', 'Pour aller plus loin']]]

type Expander = () => (s: string) => string

// the chapters of a running story, and the list of them for the overview
export function chaptersOf(j: Journey, lang: Lang, o: { items: T; card: (id: string) => string; expand: Expander; drawn?: true; figures?: Record<string, string> }) {
  const t = (en: string, fr: string) => (lang === 'fr' ? fr : en)
  const name = o.items[lang === 'fr' ? 1 : 0]
  const label = name[0].toLocaleUpperCase(lang) + name.slice(1)
  const entries = j.phases.map((p, i) => {
    const x = o.expand()
    const steps = j.steps.filter((s) => s.phase === p.id)
    const learned = i === j.phases.length - 1 ? part('takeaways', t('What to remember', 'Ce qu’il faut retenir'), rows(j.takeaways.map(x))) : ''
    // a drawing also shown in an article gets ids of its own here: a hidden arrowhead would vanish from both
    const inside = (s: (typeof steps)[number]) => html`${s.tag ? `<p class="dm-when">${esc(s.tag)}</p>` : ''}
        <p>${x(s.body)}</p>
        ${s.figure ? o.figures![s.figure].replace(/\bfxa(\d+)/g, `fxa$1-${s.id}`) : ''}
        ${s.code ? code(s.code, x) : ''}
        ${refsOf(label, s.cards.map(o.card), lang)}`
    // the drawing's slot goes right after the h3 (src/figures/insert.ts)
    const body = o.drawn
      ? html`<div class="hw-phase"><h3 class="sr">${t('Step by step', 'Étape par étape')}</h3><ol class="hw-steps">${steps.map((s) => html`<li class="hw-step" id="step-${s.id}"><div><h4>${esc(s.title)}</h4>${inside(s)}</div></li>`).join('')}</ol></div>`
      : steps.map((s) => html`<section><h3 id="step-${s.id}">${esc(s.title)}</h3>${inside(s)}</section>`).join('')
    return { id: `phase-${p.id}`, name: p.name, drawn: o.drawn, body: heading(`phase-${p.id}`, esc(p.name)) + body + learned }
  })
  const contents = `<ol class="dm-chapters">${j.phases.map((p) => `<li>${link(`#phase-${p.id}`, p.name)}<span>${j.steps.filter((s) => s.phase === p.id).map((s) => `${esc(s.title)}.`).join(' ')}</span></li>`).join('')}</ol>`
  return { entries, contents }
}

// a long line scrolls in its frame, from the keyboard too
const code = (c: Code, x: (s: string) => string) => codeBlock(c, x).replace('<pre>', '<pre tabindex="0">')

export function manualMain(cfg: DocConfig, d: DocData, lang: Lang, words: Manual) {
  const t = (en: string, fr: string) => (lang === 'fr' ? fr : en)
  const pick = (x: T) => x[lang === 'fr' ? 1 : 0]
  const w = cfg.words(lang)
  const expand: Expander = () => (cfg.rich ?? ((x) => x))(expanderOf(lang, cfg.page), lang)
  const byId = new Map(d.cards.map((c) => [c.id, c]))
  const figures = cfg.figures?.(lang) ?? {}
  const { steps, scenario } = d.journey
  const families = cfg.families.map((f) => ({ f, cards: d.cards.filter((c) => c.family === f.id) })).filter((g) => g.cards.length)
  const cardId = (id: string) => `${cfg.prefix}-${id}`
  const cardLink = (id: string) => link(`#${cardId(id)}`, byId.get(id)!.name)
  const elsewhere = (ref: string) => { const [page, id] = ref.split(':') as [DocPage, string]; return link(docHref(page, id, lang), docName(page, id, lang)) }
  const list = (xs: string[], x: (s: string) => string) => rows(xs.map(x))
  const refs = (label: string, links: string[]) => refsOf(label, links, lang)

  const chapters = chaptersOf(d.journey, lang, { items: words.items, card: cardLink, expand, drawn: words.drawn, figures })
  const own = (o: Manual['before'], id: string) => ({ id, name: o && pick(o.name), items: o?.items(lang) ?? [] })
  const before = own(words.before, 'before'), after = own(words.after, 'after')
  const more = words.extra?.(lang)
  const x0 = expand()
  const ownIndex = (g: ReturnType<typeof own>) => (g.items.length ? `<h2 id="own-${g.id}">${g.name}</h2><div class="dm-index">${`<dl>${g.items.map((o) => `<div class="one"><dt>${link(`#${o.id}`, o.name)}</dt></div>`).join('')}</dl>`}</div>` : '')

  const first = overview(overviewName(lang), words.title ? pick(words.title) : w.title, x0(words.lede ? pick(words.lede) : w.lede), html`
    <h2 id="journey">${words.storyTitle ? pick(words.storyTitle) : w.journeyTitle}</h2>
    <p>${x0(scenario)}</p>
    ${chapters.contents}
    ${ownIndex(before)}
    <h2 id="catalog">${t(`The ${d.cards.length} ${words.items[0]}`, `Les ${d.cards.length} ${words.items[1]}`)}</h2>
    ${words.intro ? `<p>${pick(words.intro)}</p>` : ''}
    ${families.map(({ f, cards }) => indexSection(`fam-${f.id}`, pick(f.name), pick(f.line), cards.map((c) => [cardLink(c.id), x0(c.line)]))).join('')}
    ${ownIndex(after)}
    ${more?.overview ?? ''}`)

  const notion = (c: Card) => {
    const x = expand()
    // a common belief is written "belief → answer"
    const [belief, ...answer] = c.myth?.split(' → ') ?? []
    const rest = answer.join(' → ')
    const seen = steps.filter((s) => s.cards.includes(c.id)).map((s) => link(`#step-${s.id}`, s.title))
    const label = cfg.labels?.[c.id]
    const facts = [...(label && words.label ? [{ k: pick(words.label), v: label }] : []), ...c.numbers]
    const drawnAt = c.anatomy && COMPONENTS.find((k) => k.url === c.anatomy)
    const related = c.links.filter((id) => byId.has(id))
    const bodies: Record<Part, () => string> = {
      problem: () => `<p>${x(c.focus)}</p>`,
      role: () => `<p>${x(c.focus)}</p>${words.drawn ? refs(t('See it on the drawing', 'Le voir sur le schéma'), seen) : ''}`,
      how: () => c.what.map((p) => `<p>${x(p)}</p>`).join('')
        + (c.figure ? figures[c.figure] : '')
        + (c.table ? `<figure class="fx-table"><div tabindex="0"><table><thead><tr>${c.table.head.map((h) => `<th scope="col">${x(h)}</th>`).join('')}</tr></thead><tbody>${c.table.rows.map((r) => `<tr>${r.map((v) => `<td>${x(v)}</td>`).join('')}</tr>`).join('')}</tbody></table></div><figcaption>${x(c.table.caption)}</figcaption></figure>` : ''),
      statements: () => c.statements?.map((s) => `<div class="fx-st fx-${s.kind}"><p class="fx-kind"><b>${KINDS[s.kind][lang]}</b>${s.name ? ` ${x(s.name)}` : ''}</p><p>${x(s.text)}</p></div>`).join('') ?? '',
      proof: () => (c.proof ? `<p class="dm-when">${x(c.proof.title)}</p><ol>${c.proof.steps.map((s) => `<li>${x(s)}</li>`).join('')}</ol>` : ''),
      worked: () => (c.worked ? `<p class="dm-when">${x(c.worked.title)} (${STATUS[c.worked.status][lang]})</p><ol>${c.worked.steps.map((s) => `<li>${x(s)}</li>`).join('')}</ol>` : ''),
      example: () => (c.code ? code(c.code, x) : ''),
      ideas: () => (c.inside.length ? list(c.inside, x) : ''),
      limits: () => (c.avoid ? `<p>${x(c.avoid)}</p>` : ''),
      belief: () => (!c.myth ? '' : rest ? `<p class="dm-belief">${x(belief)}</p><p>${x(rest[0].toLocaleUpperCase(lang) + rest.slice(1))}</p>` : `<p>${x(c.myth)}</p>`),
      exercises: () => (c.exercises?.length ? `<ol class="fx-ex">${c.exercises.map((e) => `<li><p><small>${LEVELS[e.level - 1][lang]}</small> ${x(e.q)}</p><details><summary>${t('Answer', 'Correction')}</summary>${e.a.map((p) => `<p>${x(p)}</p>`).join('')}</details></li>`).join('')}</ol>` : ''),
      practice: () => (c.examples.length ? list(c.examples, x) : ''),
      landmarks: () => (facts.length ? `<dl class="dm-facts">${facts.map((n) => `<div><dt>${esc(n.k)}</dt><dd>${x(n.v)}</dd></div>`).join('')}</dl>` : ''),
      related: () => `${related.length ? `<ul class="dm-related">${related.map((id) => `<li>${cardLink(id)}<span>${x(byId.get(id)!.line)}</span></li>`).join('')}</ul>` : ''}
        ${words.drawn ? '' : refs(t('In the story', 'Dans le récit'), seen)}
        ${refs(t('Elsewhere in the Library', 'Ailleurs dans la Bibliothèque'), (c.xref ?? []).map(elsewhere))}
        ${refs(t('Layers of the stack', 'Couches de la pile'), c.layers.map((l) => link(`${lang === 'fr' ? '/fr' : ''}/library/#${l}`, pick(layerOf(l).name))))}`,
      sources: () => (c.sources?.length ? rows(c.sources.map((s) => link(esc(s.u), s.t))) : ''),
      further: () => (c.further.length ? list(c.further, x) : ''),
    }
    return html`${heading(cardId(c.id), esc(c.name), x(c.line), decoded(c.name, lang, cfg.page))}
      ${c.prereqs?.length ? `<div class="dm-first">${refs(t('Read first', 'À lire avant'), c.prereqs.map((r) => (r.includes(':') ? elsewhere(r) : cardLink(r))))}</div>` : ''}
      ${drawnAt ? `<p class="dm-anatomy"><a href="${componentHref(drawnAt, lang)}">${t('See the drawn anatomy: ', 'Voir l’anatomie dessinée : ')}${drawnAt.name[lang]} ${icon('arrow-right')}</a></p>` : ''}
      ${words.parts.map(([key, title]) => part(`${key}-${c.id}`, pick(title), bodies[key]())).join('')}`
  }

  const ownSection = (g: ReturnType<typeof own>): Section[] => (g.items.length ? [{ name: g.name, open: true, entries: g.items.map((o) => ({ id: o.id, name: o.name, body: heading(o.id, o.name, o.lead) + o.body })) }] : [])
  return frame({
    key: `library-${cfg.page.replace('/', '-')}`,
    end: more?.nav,
    sections: [
      { entries: [first] },
      { name: pick(words.story), open: true, entries: chapters.entries },
      ...ownSection(before),
      ...families.map(({ f, cards }) => ({ name: pick(f.name), entries: cards.map((c) => ({ id: cardId(c.id), name: c.name, gloss: gloss(c.name, lang, cfg.page), k: [c.id, ...decode(c.name, lang, cfg.page).flat()].join(' '), body: notion(c) })) })),
      ...ownSection(after),
    ],
  }, lang)
}
