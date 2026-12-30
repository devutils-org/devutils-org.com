// Where to start in the scientific foundations: the answer, how to go about it, the
// stages of the common trunk with their cards in order, then the ways that leave it.

import type { Lang } from '../i18n.ts'
import type { DocData, T } from '../doc/types.ts'
import { esc } from '../html.ts'
import { expander } from '../glossary/expand.ts'
import { docHref, docName, type DocPage } from '../doc/render.ts'
import { frame, heading, link, list, overview, overviewName, refs, type Entry } from '../doc/frame.ts'
import { table } from '../foundations/page.ts'
import { shelfHref, shelfPage } from '../library-shelf.ts'
import { stackHtml } from '../stack/render.ts'
import { mathematicsData } from '../mathematics/render.ts'
import { theoryData } from '../theory/render.ts'
import { algorithmsData } from '../algorithms/render.ts'
import { researchData } from '../research/render.ts'
import { formalData } from '../formal/render.ts'
import { npuData } from '../npu/render.ts'
import { STAGES, WAYS, wayId } from './content.ts'

const html = String.raw

export const SCIENCES: Record<string, (l: Lang) => DocData> = { mathematics: mathematicsData, 'theoretical-cs': theoryData, algorithms: algorithmsData, 'research-methodology': researchData, 'formal-methods': formalData }
const SOURCES: Record<string, (l: Lang) => DocData> = { ...SCIENCES, 'hardware/npu': npuData }

export function roadmapHtml(lang: Lang) {
  const i = lang === 'fr' ? 1 : 0
  const t = (en: string, fr: string) => (i ? fr : en), tx = (s: T) => s[i]
  const shelf = (page: string) => shelfPage(`library-${page.replace('/', '-')}`)
  const pageLink = (page: string) => link(shelfHref(shelf(page), lang), shelf(page).name[i])
  const total = Object.values(SCIENCES).reduce((n, d) => n + d('en').cards.length, 0)
  const trunk = STAGES.reduce((n, s) => n + s.cards.length, 0)

  // the cards of a stage, in order; the page is named when it is not the stage's own
  const cards = (refsOf: string[], main?: string) => {
    const x = expander(lang, main ?? 'mathematics')
    return html`<ol class="rm-cards">${refsOf.map((ref) => {
      const [page, id] = ref.split(':') as [DocPage, string]
      const line = SOURCES[page](lang).cards.find((c) => c.id === id)!.line
      return `<li>${link(docHref(page, id, lang), docName(page, id, lang))}${page === main ? '' : ` <small>${esc(shelf(page).name[i])}</small>`}<span>${x(line)}</span></li>`
    }).join('')}</ol>`
  }

  const first = overview(overviewName(lang), t('Where to start?', 'Par où commencer ?'),
    t(`With mathematics, but not all of it: ${STAGES[0].cards.length} cards are enough to go on to algorithms. After that the way goes from page to page, and comes back to mathematics when a stage needs it.`, `Par les mathématiques, mais pas toutes : ${STAGES[0].cards.length} fiches suffisent pour passer aux algorithmes. Ensuite, le chemin va d’une page à l’autre, et revient aux mathématiques quand une étape en a besoin.`), html`
    <h2 id="order">${t('One page after another, or a little of each?', 'Une page après l’autre, ou un peu de tout ?')}</h2>
    <p>${t(`Neither. Finishing mathematics first means ${mathematicsData('en').cards.length} cards before seeing what they are for. Picking here and there means landing on cards that need what has not been read yet. Here, each stage has one main page and borrows from the others only what it needs.`, `Ni l’un ni l’autre. Finir d’abord les mathématiques, c’est ${mathematicsData('en').cards.length} fiches avant de voir à quoi elles servent. Piocher un peu partout, c’est tomber sur des fiches qui demandent ce qu’on n’a pas encore lu. Ici, chaque étape a une page principale et n’emprunte aux autres que ce dont elle a besoin.`)}</p>
    <h2 id="stages">${t('The six stages', 'Les six étapes')}</h2>
    ${table([t('Stage', 'Étape'), t('Main page', 'Page principale'), t('Cards', 'Fiches')], STAGES.map((s, n) => [`${n + 1}. ${link(`#${s.id}`, tx(s.name))}`, pageLink(s.page), String(s.cards.length)]), 'rm-stages')}
    <p>${t(`That is ${trunk} cards out of ${total}, and it is enough to read the rest. The others can wait until <a href="#${wayId(0)}">an aim</a> calls for them. After stage 2, stages 5 and 6 may come before 3 and 4, for a reader more drawn to proofs than to measurements.`, `Cela fait ${trunk} fiches sur ${total}, et c’est assez pour aborder le reste. Les autres peuvent attendre qu’<a href="#${wayId(0)}">un but</a> les demande. Après l’étape 2, les étapes 5 et 6 peuvent passer avant la 3 et la 4, pour qui préfère les preuves aux mesures.`)}</p>`)

  const weeks = Math.ceil(trunk / 6)
  const method: Entry = {
    id: 'method', name: t('How to go about it', 'Comment s’y prendre'), body: html`${heading('method', t('How to go about it', 'Comment s’y prendre'), t('Slowly, one card at a time, coming back to the old ones.', 'Doucement, une fiche à la fois, en revenant sur les anciennes.'))}
    ${list([
      t('Read one card, close it, then do its exercises before looking at the answers.', 'Lire une fiche, la fermer, puis faire ses exercices avant de regarder les réponses.'),
      t('Before opening a new card, redo an exercise from a card read a few days earlier.', 'Avant d’ouvrir une nouvelle fiche, refaire un exercice d’une fiche lue quelques jours plus tôt.'),
      t('A card you already know: try its exercises. If they go well, skip it.', 'Une fiche déjà connue : essayer ses exercices. S’ils passent, la sauter.'),
      t('Stuck: each card names what it needs first. Go back to that one, then return.', 'Bloqué : chaque fiche nomme ce qu’elle demande avant. Revenir à celle-là, puis reprendre.'),
    ])}
    <p>${t(`At two cards a session and three sessions a week, the six stages take about ${weeks} weeks. That is arithmetic, not a promise: some cards will take a whole session.`, `À deux fiches par séance et trois séances par semaine, les six étapes prennent environ ${weeks} semaines. C’est une division, pas une promesse : certaines fiches prendront une séance entière.`)}</p>
    <p>${t('Testing oneself and spacing the sessions are the two techniques that a 2013 review of ten rated highest. Rereading came out among the least useful.', 'Se tester et espacer les séances sont les deux techniques les mieux notées par une revue de 2013, qui en comparait dix. Relire y figure parmi les moins utiles.')}</p>
    ${refs('Source', [link('https://doi.org/10.1177/1529100612453266', 'Dunlosky et al., Improving Students’ Learning With Effective Learning Techniques, 2013')], lang)}`,
  }

  const stages: Entry[] = STAGES.map((s, n) => ({
    id: s.id, name: `${n + 1}. ${tx(s.name)}`, body: html`${heading(s.id, `${n + 1}. ${esc(tx(s.name))}`, esc(tx(s.why)))}
      ${cards(s.cards, s.page)}
      <p class="rm-done"><b>${t('Go on when', 'Passer à la suite quand')}</b> ${esc(tx(s.done).replace(/^./, (c) => c.toLowerCase()))}</p>`,
  }))

  const ways: Entry[] = WAYS.map((w, n) => ({ id: wayId(n), name: tx(w.name), body: html`${heading(wayId(n), esc(tx(w.name)), esc(tx(w.why)))}${cards(w.cards)}` }))

  return stackHtml('roadmap', lang, frame({
    key: 'library-roadmap', flow: true,
    sections: [
      { entries: [first, method] },
      { name: t('The six stages', 'Les six étapes'), open: true, entries: stages },
      { name: t('Then, by aim', 'Ensuite, selon le but'), open: true, entries: ways },
    ],
  }, lang))
}
